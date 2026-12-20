import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Thumb } from '@/components/order-bits';
import { Body, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { Empty } from '@/screens/orders';
import { useStore } from '@/store/store';
import { colors } from '@/theme';
import { short } from '@/utils/format';

export function Inbox() {
  const orders = useStore((s) => s.orders);
  const sample = useStore((s) => s.sample);
  const os = orders.slice().reverse();
  if (sample && sample.msgs.length) os.push(sample);
  return (
    <Screen>
      <Body>
        <Text variant="h1" style={{ paddingTop: 10 }}>Inbox</Text>
        {!os.length ? (
          <Empty icon="inbox" title="No messages yet" text="Each order gets its own chat with the ZTM team. It opens here once you send one." />
        ) : (
          <View>
            {os.map((o, i) => {
              const m = o.msgs[o.msgs.length - 1];
              return (
                <Pressable key={o.id} accessibilityRole="button" testID={`inbox-row-${o.id}`} onPress={() => router.push({ pathname: '/order/[id]/chat', params: { id: o.id } })} style={[styles.orow, i === os.length - 1 && { borderBottomWidth: 0 }]}>
                  <Thumb o={o} size={64} />
                  <View style={styles.tx}>
                    <Text numberOfLines={1} style={styles.b}>{short(o.addr)}</Text>
                    <Text numberOfLines={1} variant="small">{m ? `${m.me ? 'You: ' : ''}${m.t}` : 'ZTM Studios: Ask us anything about this film.'}</Text>
                  </View>
                  <Icon name="next" size={20} color={colors.ink3} />
                </Pressable>
              );
            })}
          </View>
        )}
      </Body>
    </Screen>
  );
}

const styles = StyleSheet.create({
  orow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  tx: { flex: 1, minWidth: 0, gap: 3 },
  b: { fontSize: 16, fontWeight: '600' },
});
