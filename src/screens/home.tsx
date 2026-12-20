import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Brand } from '@/components/brand';
import { Icon, PlayGlyph, type IconName } from '@/components/icon';
import { DraftCard, LiveCard } from '@/components/order-bits';
import { Pic, scene } from '@/components/pic';
import { Pill } from '@/components/pill';
import { Body, Screen, Section } from '@/components/screen';
import { Text } from '@/components/text';
import { LABELS, PKGS, SAMPLE_LEN } from '@/data/catalog';
import type { ArtId } from '@/data/art-types';
import { resumeOrder, startOrder } from '@/lib/order-nav';
import { sampleOrder } from '@/store/actions';
import { useStore } from '@/store/store';
import { colors, radius, space } from '@/theme';
import { gradient } from '@/utils/gradient';
import { isOpen, short, stageIndex, tc } from '@/utils/format';

export function Home() {
  const orders = useStore((s) => s.orders);
  const draft = useStore((s) => s.draft);
  const signedIn = useStore((s) => s.signedIn);
  const name = useStore((s) => s.name);
  const email = useStore((s) => s.email);
  const sample = useStore((s) => s.sample);
  useEffect(() => { sampleOrder(); }, []);

  const live = orders.slice().reverse().filter(isOpen);
  const initial = (name || email || 'Z').trim().charAt(0).toUpperCase();

  return (
    <Screen>
      <Body>
        <View style={styles.hdr}>
          <Brand />
          <Pressable accessibilityRole="button" accessibilityLabel="Account" onPress={() => router.navigate('/account')} style={styles.avatar}>
            {signedIn ? <Text style={styles.ini}>{initial}</Text> : <Icon name="user" size={20} />}
          </Pressable>
        </View>

        <View style={{ gap: 14 }}>
          <Text variant="h1">Your listing, on film. Ordered in two minutes.</Text>
          <Pressable accessibilityRole="button" testID="search" onPress={() => (draft ? resumeOrder() : startOrder())} style={styles.search}>
            <Icon name="pin" size={22} />
            <Text numberOfLines={1} style={styles.searchT}>{draft?.addr ? short(draft.addr) : 'Enter the listing address'}</Text>
            <View style={styles.go}><Icon name="arrow" size={20} color={colors.white} /></View>
          </Pressable>
        </View>

        {live.map((o) => <LiveCard key={o.id} o={o} />)}
        {draft ? <DraftCard d={draft} onPress={resumeOrder} /> : null}

        <View style={styles.cats}>
          {PKGS.map((p) => (
            <Pressable key={p.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/film/[id]', params: { id: p.id } })} style={styles.cat}>
              <Icon name={p.icon} size={26} />
              <Text style={styles.catT}>{p.cat}</Text>
            </Pressable>
          ))}
        </View>

        <Section title="Films we make">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.hscroll} contentContainerStyle={styles.hscrollIn} snapToInterval={290} decelerationRate="fast">
            {PKGS.map((p) => (
              <Pressable key={p.id} accessibilityRole="button" testID={`film-card-${p.id}`} onPress={() => router.push({ pathname: '/film/[id]', params: { id: p.id } })} style={styles.fcard}>
                <View style={styles.ph}>
                  <Pic pic={scene(p.id)} style={StyleSheet.absoluteFill} />
                  <View style={styles.ov}>
                    <Text style={styles.ovB}>{p.name}</Text>
                    <View style={styles.ovChip}><PlayGlyph size={11} /><Text style={styles.chipT}>{tc(SAMPLE_LEN)}</Text></View>
                  </View>
                </View>
                <View style={styles.ft}>
                  <Text variant="small" style={{ flex: 1 }}>{p.desc}</Text>
                  <Text variant="small">{p.price}</Text>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </Section>

        <Section title="Do more with your films">
          <View style={styles.tools}>
            <Tool icon="cal" name="Schedule posts" desc="Send films to Instagram, TikTok and more." />
            <Tool icon="bolt" name="Autopilot" desc="Routine emails and follow-ups, drafted for you." />
          </View>
        </Section>

        {!orders.length && sample ? (
          <Section title="See how an order goes">
            <Pressable accessibilityRole="button" testID="sample-card" onPress={() => router.push({ pathname: '/order/[id]', params: { id: 'sample' } })} style={{ gap: 4 }}>
              <View style={[styles.ph, { marginBottom: 6 }]}>
                <Pic pic={scene('interior')} style={StyleSheet.absoluteFill} />
                <View style={styles.badge}><Text style={styles.chipT}>{sample.stage === 'draft' && sample.draftNo === 1 ? 'Sample order · Draft ready' : `Sample order · ${LABELS[stageIndex(sample.stage)]}`}</Text></View>
              </View>
              <Text variant="bold">Follow a sample order</Text>
              <Text variant="small">Track it, watch the draft, approve it and save the film.</Text>
            </Pressable>
          </Section>
        ) : null}

        <Section title="How it works">
          <View style={styles.stepsr}>
            <StepCard n={1} art="interior" t="Send photos" d="Four short steps, from your phone." />
            <StepCard n={2} art="build" t="We make it" d="Price confirmed first, by email." />
            <StepCard n={3} art="listing" t="Post it" d="Approve it, then download both cuts." />
          </View>
        </Section>
      </Body>
    </Screen>
  );
}

function Tool({ icon, name, desc }: { icon: IconName; name: string; desc: string }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.navigate('/grow')} style={styles.tool}>
      <View style={styles.tr}><Icon name={icon} /><Pill label="Coming soon" /></View>
      <Text style={styles.toolB}>{name}</Text>
      <Text variant="small" style={{ fontSize: 12.5 }}>{desc}</Text>
    </Pressable>
  );
}

function StepCard({ n, art, t, d }: { n: number; art: ArtId; t: string; d: string }) {
  return (
    <View style={styles.stepc}>
      <View style={styles.stepIm}>
        <Pic pic={scene(art)} style={StyleSheet.absoluteFill} />
        <View style={styles.stepN}><Text style={styles.stepNT}>{n}</Text></View>
      </View>
      <Text style={styles.stepT}>{t}</Text>
      <Text variant="small" style={{ fontSize: 12 }}>{d}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hdr: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6 },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.fill, alignItems: 'center', justifyContent: 'center' },
  ini: { fontWeight: '700', fontSize: 15 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 58, paddingLeft: 18, paddingRight: 8, borderRadius: radius.pill, backgroundColor: colors.fill },
  searchT: { flex: 1, fontSize: 16, fontWeight: '500', color: colors.ink2 },
  go: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  cats: { flexDirection: 'row', gap: 10 },
  cat: { flex: 1, alignItems: 'center', gap: 8, paddingTop: 14, paddingBottom: 12, paddingHorizontal: 6, borderRadius: radius.card, backgroundColor: colors.fill },
  catT: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  hscroll: { marginHorizontal: -space.page },
  hscrollIn: { paddingHorizontal: space.page, gap: 14 },
  fcard: { width: 276, gap: 4 },
  ph: { height: 172, borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.fill, marginBottom: 6 },
  ov: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingTop: 44, paddingHorizontal: 12, paddingBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: 8, ...gradient('linear-gradient(to top, rgba(0,0,0,0.72), rgba(0,0,0,0))') },
  ovB: { flex: 1, fontSize: 20, lineHeight: 21, fontWeight: '800', textTransform: 'uppercase', letterSpacing: -0.2, color: colors.white },
  ovChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingVertical: 5, paddingLeft: 8, paddingRight: 10, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.94)' },
  chipT: { fontSize: 12, fontWeight: '700' },
  ft: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, alignItems: 'baseline' },
  tools: { flexDirection: 'row', gap: 10 },
  tool: { flex: 1, minWidth: 0, gap: 3, padding: 14, borderRadius: radius.card, backgroundColor: colors.fill },
  tr: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  toolB: { fontSize: 15, fontWeight: '600' },
  badge: { position: 'absolute', left: 10, bottom: 10, paddingVertical: 6, paddingHorizontal: 11, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.94)' },
  stepsr: { flexDirection: 'row', gap: 10 },
  stepc: { flex: 1, minWidth: 0, gap: 3 },
  stepIm: { height: 84, borderRadius: 14, overflow: 'hidden', backgroundColor: colors.fill, marginBottom: 5 },
  stepN: { position: 'absolute', left: 7, top: 7, width: 24, height: 24, borderRadius: 12, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  stepNT: { fontWeight: '800', fontSize: 13 },
  stepT: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.12 },
});
