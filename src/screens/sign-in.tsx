import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';

import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { Body, Foot, NavHeader, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { requestCode, verifyCode } from '@/lib/auth';
import { finishOrder } from '@/lib/order-nav';
import { setAfter, setProfile, signedIn } from '@/store/actions';
import { getState, useStore } from '@/store/store';
import { colors } from '@/theme';
import { validEmail } from '@/utils/format';

export function SignIn() {
  const after = useStore((s) => s.after);
  const email = useStore((s) => s.email);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const send = after === 'send';

  async function go() {
    if (!validEmail(email)) return;
    setBusy(true);
    setErr('');
    try {
      await requestCode(email);
      router.push('/code');
    } catch {
      setErr('We could not send the code. Check the address and try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <NavHeader />
      <Body>
        <Text variant="h1">{send ? 'Where should we send your price?' : 'What is your email?'}</Text>
        <Text variant="sub">{send ? 'Enter your email to send this order. We email you a 6-digit code, so there is no password.' : 'We email you a 6-digit code. There is no password to remember.'}</Text>
        <Field label="Work email" testID="email" keyboardType="email-address" inputMode="email" autoComplete="email" autoCapitalize="none" autoCorrect={false} placeholder="you@brokerage.com" value={email} onChangeText={(v) => setProfile({ email: v.trim() })} onSubmitEditing={go} returnKeyType="go" />
        {err ? <Text variant="small" style={{ color: colors.bad }}>{err}</Text> : null}
      </Body>
      <Foot><Button title="Continue" testID="code-btn" disabled={!validEmail(email)} busy={busy} onPress={go} /></Foot>
    </Screen>
  );
}

export function Code() {
  const email = useStore((s) => s.email);
  const [v, setV] = useState('');
  const [state, setStateMsg] = useState<'idle' | 'checking' | 'bad' | 'resent'>('idle');
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);
  useEffect(() => { const t = setTimeout(() => input.current?.focus(), 300); return () => clearTimeout(t); }, []);

  async function onChange(raw: string) {
    const code = raw.replace(/\D/g, '').slice(0, 6);
    setV(code);
    if (code.length < 6) return;
    input.current?.blur();
    setStateMsg('checking');
    const ok = await verifyCode(email, code).catch(() => false);
    if (!ok) { setStateMsg('bad'); setV(''); return; }
    signedIn(email);
    const after = getState().after;
    setAfter(null);
    if (after === 'send' && getState().draft) finishOrder();
    else { router.dismissAll(); router.navigate('/'); }
  }

  return (
    <Screen>
      <NavHeader />
      <Body>
        <Text variant="h1">Enter the 6-digit code</Text>
        <Text variant="sub">We sent it to {email}.</Text>
        <View>
          <View style={styles.cells} pointerEvents="none">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <View key={i} style={[styles.cell, i === Math.min(v.length, 5) && state !== 'checking' && styles.cur]}>
                <Text style={styles.cellT}>{v[i] ?? ''}</Text>
              </View>
            ))}
          </View>
          <TextInput ref={input} testID="otp" accessibilityLabel="6-digit code" value={v} onChangeText={onChange} keyboardType="number-pad" inputMode="numeric" autoComplete="one-time-code" textContentType="oneTimeCode" maxLength={6} style={styles.hidden} caretHidden />
        </View>
        <View style={styles.msg}>
          {state === 'checking' ? <ActivityIndicator size="small" color={colors.ink2} /> : null}
          <Text variant="small" style={state === 'bad' ? { color: colors.bad } : undefined}>
            {state === 'checking' ? 'Checking…' : state === 'bad' ? 'That code did not work. Try again or get a new one.' : state === 'resent' ? 'A new code is on its way.' : __DEV__ ? 'Development build: any six digits work.' : 'It can take a minute to arrive.'}
          </Text>
        </View>
      </Body>
      <Foot noBorder>
        <Button kind="plain" title="Send a new code" onPress={() => { requestCode(email).catch(() => {}); setStateMsg('resent'); }} />
      </Foot>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cells: { flexDirection: 'row', gap: 8 },
  cell: { flex: 1, height: 60, borderRadius: 12, backgroundColor: colors.fill, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  cur: { borderColor: colors.ink, backgroundColor: colors.white },
  cellT: { fontSize: 24, fontWeight: '700' },
  hidden: { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', opacity: 0, fontSize: 16 },
  msg: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
