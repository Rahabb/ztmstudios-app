import { Redirect } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { inputStyle } from '@/components/field';
import { Icon } from '@/components/icon';
import { NavHeader, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { findOrder, sendMessage } from '@/store/actions';
import { useStore } from '@/store/store';
import type { Msg } from '@/store/types';
import { colors, space } from '@/theme';
import { clock, fmtDay, short } from '@/utils/format';

/** One chat per order with the ZTM team. */
export function Chat({ id }: { id: string }) {
  const o = useStore((s) => findOrder(s, id));
  const [v, setV] = useState('');
  const scroll = useRef<ScrollViewInstance>(null);
  const insets = useSafeAreaInsets();
  if (!o) return <Redirect href="/" />;

  function send() {
    if (!o || !sendMessage(o.id, v)) return;
    setV('');
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
  }

  return (
    <Screen>
      <NavHeader title="ZTM Studios" sub={short(o.addr)} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scroll} style={{ flex: 1 }} contentContainerStyle={styles.msgs} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })} keyboardShouldPersistTaps="handled">
          <Bubble m={{ id: 'hello', me: false, t: 'Hello from ZTM Studios. Ask us anything about this film and we will answer here.', at: o.created }} day />
          {o.msgs.map((m) => <Bubble key={m.id} m={m} />)}
        </ScrollView>
        <View style={[styles.send, { paddingBottom: 12 + insets.bottom }]}>
          <TextInput testID="msg" accessibilityLabel="Message" placeholder="Message" placeholderTextColor={colors.ink3} value={v} onChangeText={setV} onSubmitEditing={send} returnKeyType="send" style={[inputStyle, styles.in]} />
          <Pressable accessibilityRole="button" accessibilityLabel="Send message" testID="send-msg" onPress={send} style={styles.btn}>
            <Icon name="up" size={20} color={colors.white} strokeWidth={2.4} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Bubble({ m, day }: { m: Msg; day?: boolean }) {
  return (
    <View style={[styles.msg, m.me && styles.me]}>
      <View style={[styles.bub, m.me && styles.bubMe]}>
        <Text style={[styles.bubT, m.me && { color: colors.white }]}>{m.t}</Text>
      </View>
      <Text style={styles.at}>{m.me ? 'You' : 'ZTM Studios'} · {day ? fmtDay(m.at) : clock(m.at)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  msgs: { gap: 10, paddingTop: 12, paddingHorizontal: space.page, paddingBottom: 20 },
  msg: { maxWidth: '82%', gap: 3, alignSelf: 'flex-start' },
  me: { alignSelf: 'flex-end', alignItems: 'flex-end' },
  bub: { paddingVertical: 11, paddingHorizontal: 14, borderTopLeftRadius: 20, borderTopRightRadius: 20, borderBottomRightRadius: 20, borderBottomLeftRadius: 6, backgroundColor: colors.fill },
  bubMe: { backgroundColor: colors.ink, borderBottomLeftRadius: 20, borderBottomRightRadius: 6 },
  bubT: { fontSize: 16, lineHeight: 21.6 },
  at: { fontSize: 11, color: colors.ink3, paddingHorizontal: 6 },
  send: { flexDirection: 'row', gap: 10, alignItems: 'center', paddingTop: 10, paddingHorizontal: 14, borderTopWidth: 1, borderTopColor: colors.line },
  in: { flex: 1, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 18, fontSize: 16 },
  btn: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
});
