import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { CircleButton, Body, NavHeader, Screen } from '@/components/screen';
import { Icon, PlayGlyph } from '@/components/icon';
import { firstPic, headline, OrderPill, OrderSegs } from '@/components/order-bits';
import { Pic } from '@/components/pic';
import { Pill } from '@/components/pill';
import { Text } from '@/components/text';
import { LABELS, LATEST, STAGES, TIMELINE_NOTES, pkg } from '@/data/catalog';
import { findOrder } from '@/store/actions';
import { useStore } from '@/store/store';
import type { Order as OrderT } from '@/store/types';
import { colors, radius } from '@/theme';
import { city, dueText, fmtDay, short, stageIndex } from '@/utils/format';
import { gradient } from '@/utils/gradient';

const chat = (id: string) => router.push({ pathname: '/order/[id]/chat', params: { id } });

export function Order({ id }: { id: string }) {
  const o = useStore((s) => findOrder(s, id));
  if (!o) return <Redirect href="/" />;
  const a = stageIndex(o.stage);
  const nf = o.photoCount || o.photos.length;

  return (
    <Screen>
      <NavHeader title={o.sample ? 'Sample order' : 'Order'} sub={short(o.addr)} right={<CircleButton icon="inbox" label="Message ZTM Studios" onPress={() => chat(o.id)} testID="nav-chat" />} />
      <Body>
        <View style={{ gap: 10 }}>
          <OrderPill o={o} />
          <Text variant="h1" testID="order-headline">{headline(o)}</Text>
          <Text variant="sub">{LATEST[o.stage]}</Text>
          <View style={{ marginTop: 6 }}><OrderSegs o={o} big /></View>
          <View style={styles.lbls}><Text style={styles.lbl}>Received</Text><Text style={styles.lbl}>Delivered</Text></View>
        </View>
        {o.stage === 'draft' ? <Button kind="go" title="Watch the draft" testID="review" icon={<PlayGlyph size={20} color={colors.white} />} onPress={() => router.push({ pathname: '/order/[id]/review', params: { id: o.id } })} /> : null}
        {o.stage === 'delivered' ? <Button title="Download your film" testID="open-delivered" icon={<Icon name="down" size={20} color={colors.white} />} onPress={() => router.push({ pathname: '/order/[id]/delivered', params: { id: o.id } })} /> : null}

        <View style={styles.shot}>
          <Pic pic={firstPic(o)} style={StyleSheet.absoluteFill} />
          <View style={styles.cap}>
            <Text style={styles.capB}>{short(o.addr)}</Text>
            <Text style={styles.capS}>{[city(o.addr), pkg(o.pkg).name].filter(Boolean).join(' · ')}</Text>
          </View>
        </View>

        <View style={{ gap: 12 }}>
          <Text variant="h2">Progress</Text>
          <View>
            {STAGES.map((s, i) => {
              const done = i < a || o.stage === 'delivered';
              const now = i === a && !done;
              const t = lastTime(o, s);
              let n = t && (done || now) ? fmtDay(t) : TIMELINE_NOTES[i];
              if (i === 3 && o.stage === 'delivered' && !o.changes.length) n = 'None needed';
              if (i === 1 && (done || now) && !t) n = 'Started';
              return (
                <View key={s} style={styles.tlRow}>
                  <View style={styles.rail}>
                    <View style={[styles.bx, done && styles.bxDone, now && styles.bxNow]}>{done ? <Icon name="check" size={12} color={colors.white} strokeWidth={3.4} /> : null}</View>
                    {i < 4 ? <View style={[styles.ln, done && { backgroundColor: colors.go }]} /> : null}
                  </View>
                  <View style={styles.tx}>
                    <Text style={[styles.tlB, (done || now) && styles.tlOn]}>{LABELS[i]}</Text>
                    <Text variant="small" style={{ textAlign: 'right' }}>{n}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View style={{ gap: 12 }}>
          <Text variant="h2">Details</Text>
          <View style={styles.kvs}>
            <KV k="Film" v={pkg(o.pkg).name} />
            <KV k="Needed by" v={dueText(o)} />
            <KV k="Photos" v={String(nf)} />
            <View style={[styles.kv, { borderBottomWidth: 0 }]}>
              <Text style={styles.kvK}>Invoice, by email</Text>
              {o.stage === 'received' ? <Pill label="On its way" /> : o.stage === 'invoiced' ? <Pill kind="warn" label="Waiting for payment" /> : <Pill kind="go" label="Paid" />}
            </View>
          </View>
        </View>

        <Button kind="alt" title="Message ZTM Studios" icon={<Icon name="inbox" size={20} />} onPress={() => chat(o.id)} testID="chat" />
      </Body>
    </Screen>
  );
}

function lastTime(o: OrderT, s: string) {
  for (let i = o.log.length - 1; i >= 0; i--) if (o.log[i].s === s) return o.log[i].t;
  return null;
}

function KV({ k, v }: { k: string; v: string }) {
  return <View style={styles.kv}><Text style={styles.kvK}>{k}</Text><Text style={styles.kvV}>{v}</Text></View>;
}

const styles = StyleSheet.create({
  lbls: { flexDirection: 'row', justifyContent: 'space-between' },
  lbl: { fontSize: 12, color: colors.ink2, fontWeight: '500' },
  shot: { height: 168, borderRadius: radius.cardLg, overflow: 'hidden', backgroundColor: colors.fill },
  cap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 34, paddingHorizontal: 16, paddingBottom: 14, ...gradient('linear-gradient(to top, rgba(0,0,0,0.62), rgba(0,0,0,0))') },
  capB: { fontSize: 17, fontWeight: '600', color: colors.white },
  capS: { fontSize: 13, color: colors.white, opacity: 0.9 },
  tlRow: { flexDirection: 'row', gap: 14, minHeight: 44 },
  rail: { width: 20, alignItems: 'center' },
  bx: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.dropBorder, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  bxDone: { backgroundColor: colors.go, borderColor: colors.go },
  bxNow: { borderColor: colors.go, borderWidth: 6 },
  ln: { flex: 1, width: 2, backgroundColor: colors.fill2, marginVertical: 2 },
  tx: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingBottom: 14 },
  tlB: { fontSize: 15, fontWeight: '500', color: colors.ink3 },
  tlOn: { color: colors.ink, fontWeight: '600' },
  kvs: { borderRadius: radius.card, borderWidth: 1, borderColor: colors.line },
  kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 14, paddingVertical: 13, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.line },
  kvK: { fontSize: 15, color: colors.ink2 },
  kvV: { fontSize: 15, fontWeight: '600', textAlign: 'right', flexShrink: 1 },
});
