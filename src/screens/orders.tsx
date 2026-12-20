import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { GroupLabel } from '@/components/list-row';
import { DraftCard, OrderRow } from '@/components/order-bits';
import { Body, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { resumeOrder, startOrder } from '@/lib/order-nav';
import { useStore } from '@/store/store';
import { colors } from '@/theme';
import { isOpen } from '@/utils/format';

export function Orders() {
  const orders = useStore((s) => s.orders);
  const draft = useStore((s) => s.draft);
  const sample = useStore((s) => s.sample);
  const os = orders.slice().reverse();
  const active = os.filter(isOpen);
  const done = os.filter((o) => !isOpen(o));
  return (
    <Screen>
      <Body>
        <Text variant="h1" style={{ paddingTop: 10 }}>Orders</Text>
        {draft ? <DraftCard d={draft} onPress={resumeOrder} /> : null}
        {active.length ? (
          <View style={styles.sec}><GroupLabel>In progress</GroupLabel><View>{active.map((o, i) => <OrderRow key={o.id} o={o} last={i === active.length - 1} />)}</View></View>
        ) : null}
        {done.length ? (
          <View style={styles.sec}><GroupLabel>Delivered</GroupLabel><View>{done.map((o, i) => <OrderRow key={o.id} o={o} last={i === done.length - 1} />)}</View></View>
        ) : null}
        {!os.length ? (
          <>
            {!draft ? (
              <>
                <Empty icon="orders" title="No orders yet" text="Your films show up here, with where each one stands." />
                <Button title="Start an order" onPress={() => startOrder()} />
              </>
            ) : null}
            {sample ? <View style={styles.sec}><GroupLabel>Sample</GroupLabel><OrderRow o={sample} last /></View> : null}
          </>
        ) : null}
      </Body>
    </Screen>
  );
}

export function Empty({ icon, title, text }: { icon: 'orders' | 'inbox'; title: string; text: string }) {
  return (
    <View style={styles.empty}>
      <View style={styles.ring}><Icon name={icon} size={30} /></View>
      <Text variant="h2" style={{ textAlign: 'center' }}>{title}</Text>
      <Text variant="sub" style={{ textAlign: 'center' }}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sec: { gap: 12 },
  empty: { alignItems: 'center', gap: 10, paddingTop: 36, paddingHorizontal: 10, paddingBottom: 8 },
  ring: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.fill, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
});
