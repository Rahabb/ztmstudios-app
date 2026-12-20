import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon, PlayGlyph } from '@/components/icon';
import { Pic } from '@/components/pic';
import { Pill } from '@/components/pill';
import { ProgressSegs } from '@/components/progress-segs';
import { Text } from '@/components/text';
import { HEAD, LABELS, pkg } from '@/data/catalog';
import type { Draft, Order, Pic as PicT } from '@/store/types';
import { colors, radius, shadow } from '@/theme';
import { short, stageIndex } from '@/utils/format';

export const firstPic = (o: Pick<Order, 'photos' | 'pkg'>): PicT => (o.photos?.length ? o.photos[0] : { k: 'scene', id: o.pkg || 'listing' });
export const headline = (o: Order) => (o.stage === 'draft' && o.draftNo > 1 ? `Draft ${o.draftNo} is ready` : HEAD[o.stage]);

export function Thumb({ o, size = 56 }: { o: Pick<Order, 'photos' | 'pkg'>; size?: number }) {
  return <Pic pic={firstPic(o)} style={{ width: size, height: size, borderRadius: 12 }} />;
}

export function OrderPill({ o }: { o: Order }) {
  if (o.stage === 'draft') return <Pill kind="act" label="Needs you" />;
  if (o.stage === 'invoiced') return <Pill kind="warn" label="Invoice to pay" />;
  if (o.stage === 'delivered') return <Pill label="Delivered" />;
  return <Pill kind="go" label={LABELS[stageIndex(o.stage)]} />;
}

export function OrderSegs({ o, big }: { o: Order; big?: boolean }) {
  return <ProgressSegs at={stageIndex(o.stage)} done={o.stage === 'delivered'} big={big} />;
}

export const openOrder = (id: string) => router.push({ pathname: '/order/[id]', params: { id } });
export const openReview = (id: string) => router.push({ pathname: '/order/[id]/review', params: { id } });

export function OrderRow({ o, last }: { o: Order; last?: boolean }) {
  return (
    <Pressable accessibilityRole="button" testID={`order-row-${o.id}`} onPress={() => openOrder(o.id)} style={[styles.orow, last && styles.last]}>
      <Thumb o={o} size={64} />
      <View style={styles.tx}>
        <Text numberOfLines={1} style={styles.b}>{short(o.addr)}</Text>
        <Text numberOfLines={1} variant="small">{pkg(o.pkg).name}{o.sample ? ' · Sample order' : ''}</Text>
        <OrderPill o={o} />
      </View>
      <Icon name="next" size={20} color={colors.ink3} />
    </Pressable>
  );
}

/** The card on Home for an order in progress. */
export function LiveCard({ o }: { o: Order }) {
  return (
    <Pressable accessibilityRole="button" testID={`live-${o.id}`} onPress={() => openOrder(o.id)} style={[styles.live, shadow.card]}>
      <View style={styles.lt}>
        <Thumb o={o} />
        <View style={[styles.tx, { gap: 3 }]}>
          <OrderPill o={o} />
          <Text style={styles.lb}>{headline(o)}</Text>
          <Text variant="small">{short(o.addr)} · {pkg(o.pkg).name}</Text>
        </View>
        <Icon name="next" size={20} color={colors.ink3} />
      </View>
      <OrderSegs o={o} />
      {o.stage === 'draft' ? <Button kind="go" title="Watch and approve" icon={<PlayGlyph size={20} color={colors.white} />} onPress={() => openReview(o.id)} testID="watch-approve" /> : null}
    </Pressable>
  );
}

const STEP_N = { address: 1, photos: 2, film: 3, when: 4 } as const;

export function DraftCard({ d, onPress }: { d: Draft; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" testID="draft-card" onPress={onPress} style={[styles.live, shadow.card]}>
      <View style={styles.lt}>
        <View style={styles.plus}><Icon name="plus" /></View>
        <View style={[styles.tx, { gap: 3 }]}>
          <Pill label="Not sent yet" />
          <Text style={styles.lb}>Finish your order</Text>
          <Text variant="small">{d.addr ? `${short(d.addr)} · ` : ''}Step {STEP_N[d.step] ?? 1} of 4</Text>
        </View>
        <Icon name="next" size={20} color={colors.ink3} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  orow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  last: { borderBottomWidth: 0 },
  tx: { flex: 1, minWidth: 0, gap: 3 },
  b: { fontSize: 16, fontWeight: '600' },
  live: { gap: 14, padding: 16, borderRadius: radius.cardLg, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.line },
  lt: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  lb: { fontSize: 17, fontWeight: '600', letterSpacing: -0.2 },
  plus: { width: 56, height: 56, borderRadius: 12, backgroundColor: colors.fill, alignItems: 'center', justifyContent: 'center' },
});
