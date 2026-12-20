import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Field } from '@/components/field';
import { ListRow } from '@/components/list-row';
import { Body, Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { Switch } from '@/components/switch';
import { Text } from '@/components/text';
import { POLICY_URLS } from '@/data/catalog';
import { deleteAccount, setAfter, setProfile, signOut } from '@/store/actions';
import { useStore } from '@/store/store';
import { colors, radius } from '@/theme';

export function Account() {
  const s = useStore((x) => x);
  const [askDelete, setAskDelete] = useState(false);

  const legal = (
    <>
      <ListRow icon="help" label="Help" onPress={() => WebBrowser.openBrowserAsync(POLICY_URLS.Help)} />
      <ListRow icon="lock" label="Privacy policy" onPress={() => WebBrowser.openBrowserAsync(POLICY_URLS['Privacy policy'])} />
      <ListRow icon="doc" label="Terms" onPress={() => WebBrowser.openBrowserAsync(POLICY_URLS.Terms)} last={!s.signedIn} />
    </>
  );

  if (!s.signedIn) {
    return (
      <Screen>
        <Body>
          <Text variant="h1" style={{ paddingTop: 10 }}>Account</Text>
          <View style={styles.card}>
            <Text variant="h2">Sign in when you are ready</Text>
            <Text variant="sub" style={{ fontSize: 15 }}>You only need an account to send an order and follow it. Until then, look around freely.</Text>
            <Button title="Sign in with email" testID="signin" onPress={() => { setAfter('home'); router.push('/signin'); }} />
          </View>
          <View>{legal}</View>
        </Body>
      </Screen>
    );
  }

  const initial = (s.name || s.email || 'Z').trim().charAt(0).toUpperCase();
  return (
    <Screen>
      <Body>
        <Text variant="h1" style={{ paddingTop: 10 }}>Account</Text>
        <View style={styles.who}>
          <View style={styles.avatar}><Text style={styles.ini}>{initial}</Text></View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text testID="who-name" style={styles.whoB}>{s.name || 'Your name'}</Text>
            <Text variant="small">{s.email}</Text>
          </View>
        </View>
        <Field label="Name" testID="name" autoComplete="name" placeholder="Your name" value={s.name} onChangeText={(v) => setProfile({ name: v })} />
        <Field label="Brokerage" testID="brokerage" autoComplete="organization" placeholder="Your brokerage" value={s.brokerage} onChangeText={(v) => setProfile({ brokerage: v })} />
        <View>
          <ListRow icon="bell" label="Order updates on my phone" right={<Switch label="Order updates on my phone" value={s.notif} onChange={(v) => setProfile({ notif: v })} />} />
          {legal}
          <ListRow icon="out" label="Sign out" onPress={() => { signOut(); router.navigate('/'); }} />
          <ListRow icon="trash" label="Delete account" danger onPress={() => setAskDelete(true)} last />
        </View>
      </Body>
      <Sheet open={askDelete} onClose={() => setAskDelete(false)}>
        <Text variant="h2">Delete your account?</Text>
        <Text variant="sub">This removes your account and every order in it. It can’t be undone.</Text>
        <Button title="Keep my account" onPress={() => setAskDelete(false)} />
        <Button kind="danger" title="Delete everything" testID="do-delete" onPress={() => { setAskDelete(false); deleteAccount(); router.navigate('/'); }} />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.cardLg, backgroundColor: colors.fill, padding: 18, gap: 12 },
  who: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  ini: { fontSize: 24, fontWeight: '700', color: colors.white },
  whoB: { fontSize: 20, fontWeight: '600', letterSpacing: -0.2 },
});
