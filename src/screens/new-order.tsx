import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Chip, Chips } from '@/components/chip';
import { DateField } from '@/components/date-field';
import { Field } from '@/components/field';
import { Icon } from '@/components/icon';
import { Pic, scene } from '@/components/pic';
import { Body, Foot, Screen, StepHeader } from '@/components/screen';
import { Text } from '@/components/text';
import { FILM_PICS, PKGS, SAMPLE_ADDRESSES, TYPES, pkg } from '@/data/catalog';
import { STEP_ROUTES, stepBack } from '@/lib/order-nav';
import { addressReady, newDraft, setAfter, updateDraft } from '@/store/actions';
import { getState, useStore } from '@/store/store';
import type { Draft, DraftStep } from '@/store/types';
import { colors, radius } from '@/theme';
import { city, fmtDue, iso, plusDays, short } from '@/utils/format';

function useDraft(): Draft {
  return useStore((s) => s.draft) ?? newDraft();
}

function Step({ n, step, children, foot }: { n: number; step: DraftStep; children: React.ReactNode; foot: React.ReactNode }) {
  return (
    <Screen>
      <StepHeader n={n} onBack={() => stepBack(step)} onSaveExit={() => { updateDraft({ step }); router.dismissTo('/'); }} />
      <Body>{children}</Body>
      <Foot>{foot}</Foot>
    </Screen>
  );
}

function go(step: DraftStep) {
  updateDraft({ step });
  router.push(STEP_ROUTES[step]);
}

/* ----- 1. Address and property type ----- */
export function StepAddress() {
  const d = useDraft();
  const q = d.addr.trim().toLowerCase();
  const sugs = d.addrPicked ? [] : SAMPLE_ADDRESSES.filter((a) => !q || a.toLowerCase().includes(q)).slice(0, 3);
  const useTyped = !d.addrPicked && !sugs.length && q.length >= 5;
  return (
    <Step n={1} step="address" foot={<Button title="Next" testID="o1-next" disabled={!addressReady(d)} onPress={() => go('photos')} />}>
      <Text variant="h1">Where is the listing?</Text>
      <Field label="Address" hideLabel icon="search" testID="addr" autoComplete="street-address" autoCorrect={false} placeholder="Search for the address" value={d.addr} onChangeText={(v) => updateDraft({ addr: v, addrPicked: false })} />
      <View style={{ marginTop: -8 }}>
        {sugs.map((a) => (
          <Pressable key={a} accessibilityRole="button" testID="sug" onPress={() => updateDraft({ addr: a, addrPicked: true })} style={styles.sug}>
            <View style={styles.sugI}><Icon name="pin" size={19} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.sugT}>{short(a)}</Text>
              <Text variant="small">{city(a)}{q ? '' : ' · Sample address'}</Text>
            </View>
          </Pressable>
        ))}
        {useTyped ? (
          <Pressable accessibilityRole="button" testID="sug" onPress={() => updateDraft({ addr: d.addr.trim(), addrPicked: true })} style={styles.sug}>
            <View style={styles.sugI}><Icon name="pin" size={19} /></View>
            <Text style={[styles.sugT, { flex: 1 }]}>Use “{d.addr.trim()}”</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={{ gap: 8 }}>
        <Text variant="label">What kind of property?</Text>
        <Chips>{TYPES.map((t) => <Chip key={t} label={t} selected={d.type === t} onPress={() => updateDraft({ type: t })} />)}</Chips>
      </View>
    </Step>
  );
}

/* ----- 2. Photos, floor plan, logo ----- */
export function StepPhotos() {
  const d = useDraft();
  const [busy, setBusy] = useState(false);
  const n = d.photoCount;
  const shown = d.photos.slice(0, n > 5 ? 4 : 5);

  async function addPhotos() {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, quality: 0.85, orderedSelection: true });
    if (r.canceled || !r.assets.length) return;
    setBusy(true);
    const cur = (getState().draft ?? d).photos.filter((p) => p.k === 'img');
    const add = r.assets.map((a) => ({ k: 'img' as const, uri: a.uri }));
    const photos = [...cur, ...add];
    updateDraft({ photos, photoCount: photos.length });
    setBusy(false);
  }
  async function addPlan() {
    const r = await DocumentPicker.getDocumentAsync({ type: ['image/*', 'application/pdf'], copyToCacheDirectory: true });
    if (!r.canceled && r.assets[0]) updateDraft({ plan: r.assets[0].name, planUri: r.assets[0].uri });
  }
  async function addLogo() {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    if (!r.canceled && r.assets[0]) updateDraft({ logo: { k: 'img', uri: r.assets[0].uri } });
  }

  return (
    <Step n={2} step="photos" foot={<Button title={n ? 'Next' : 'Skip for now'} testID="o2-next" onPress={() => go('film')} />}>
      <View style={{ gap: 6 }}>
        <Text variant="h1">Add your photos</Text>
        <Text variant="sub">Phone photos are fine. We do the rest.</Text>
      </View>
      {n ? (
        <>
          <View style={styles.grid} testID="photo-grid">
            {shown.map((p, i) => <Pic key={i} pic={p} style={styles.cell} />)}
            {n > 5 ? <View style={[styles.cell, styles.more]}><Text style={{ fontWeight: '700', fontSize: 18 }}>+{n - 4}</Text></View> : null}
            <Pressable accessibilityRole="button" onPress={addPhotos} style={[styles.cell, styles.add]}>
              <Icon name="plus" />
              <Text style={{ fontSize: 13, fontWeight: '600' }}>Add more</Text>
            </Pressable>
          </View>
          <Text variant="small">{busy ? 'Adding…' : `${n} ${n === 1 ? 'photo' : 'photos'} added`}</Text>
        </>
      ) : (
        <Pressable accessibilityRole="button" testID="add-photos" onPress={addPhotos} style={styles.drop}>
          <View style={styles.dropRing}>{busy ? <ActivityIndicator color={colors.white} /> : <Icon name="img" color={colors.white} />}</View>
          <Text style={{ fontSize: 17, fontWeight: '600' }}>{busy ? 'Adding…' : 'Add photos'}</Text>
          <Text variant="small">Choose from your phone. 10 to 20 works best.</Text>
        </Pressable>
      )}
      {!n ? <Button kind="alt" title="Use sample photos" testID="sample-photos" onPress={() => updateDraft({ photos: FILM_PICS.listing.map(scene), photoCount: 3 })} /> : null}
      <View>
        <XRow icon="plan" title="Floor plan" sub={d.plan || 'Optional'} done={!!d.plan} onPress={addPlan} />
        <XRow icon="star" title="Your logo" sub={d.logo ? 'Added. It closes your film' : 'Optional. It closes your film'} done={!!d.logo} onPress={addLogo} last />
      </View>
    </Step>
  );
}

function XRow({ icon, title, sub, done, onPress, last }: { icon: 'plan' | 'star'; title: string; sub: string; done: boolean; onPress: () => void; last?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.xrow, last && { borderBottomWidth: 0 }]}>
      <View style={[styles.xbx, done && { backgroundColor: colors.goBg }]}><Icon name={done ? 'check' : icon} size={22} color={done ? colors.go : colors.ink} /></View>
      <View style={{ flex: 1 }}>
        <Text variant="bold">{title}</Text>
        <Text variant="small" numberOfLines={1}>{sub}</Text>
      </View>
      <View style={styles.xem}><Text style={{ fontWeight: '600', fontSize: 14 }}>{done ? 'Change' : 'Add'}</Text></View>
    </Pressable>
  );
}

/* ----- 3. Film type ----- */
export function StepFilm() {
  const d = useDraft();
  return (
    <Step n={3} step="film" foot={<Button title="Next" testID="o3-next" disabled={!d.pkg} onPress={() => go('when')} />}>
      <View style={{ gap: 6 }}>
        <Text variant="h1">Choose your film</Text>
        <Text variant="sub">Every film comes vertical and wide.</Text>
      </View>
      <View style={{ gap: 10 }}>
        {PKGS.map((k) => {
          const on = d.pkg === k.id;
          return (
            <Pressable key={k.id} accessibilityRole="radio" accessibilityState={{ selected: on }} testID={`opt-${k.id}`} onPress={() => updateDraft({ pkg: k.id })} style={[styles.opt, on && { borderColor: colors.ink }]}>
              <Pic pic={scene(k.id)} style={styles.optTh} />
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Text variant="bold">{k.name}</Text>
                <Text variant="small">{k.desc}</Text>
                <Text variant="small" style={{ color: colors.ink, fontWeight: '600' }}>{k.price}</Text>
              </View>
              <View style={[styles.rad, on && styles.radOn]}>{on ? <Icon name="check" size={14} color={colors.white} strokeWidth={3} /> : null}</View>
            </Pressable>
          );
        })}
      </View>
    </Step>
  );
}

/* ----- 4. Timing, notes and send ----- */
export function StepWhen({ onSend }: { onSend: () => void }) {
  const d = useDraft();
  const signedIn = useStore((s) => s.signedIn);
  const [sending, setSending] = useState(false);
  const a = iso(plusDays(4));
  const b = iso(plusDays(8));
  const chips: [string, string][] = [['none', 'No rush'], [a, fmtDue(a + 'T12:00:00')], [b, fmtDue(b + 'T12:00:00')], ['pick', 'Pick a date']];
  const files = (d.photoCount ? `${d.photoCount} ${d.photoCount === 1 ? 'photo' : 'photos'}` : 'No photos yet') + (d.plan ? ', plan' : '') + (d.logo ? ', logo' : '');

  function send() {
    if (!signedIn) {
      setAfter('send');
      router.push('/signin');
      return;
    }
    setSending(true);
    onSend();
  }

  return (
    <Step
      n={4}
      step="when"
      foot={
        <>
          <Button kind="go" title={sending ? 'Sending' : 'Send order'} busy={sending} testID="send-order" onPress={send} />
          <Text style={styles.note}>{signedIn ? 'No payment now. We email your price to confirm first.' : 'No payment now. Next we ask for your email, to send your price.'}</Text>
        </>
      }>
      <Text variant="h1">When do you need it?</Text>
      <Chips>{chips.map(([v, l]) => <Chip key={v} label={l} selected={d.due === v} onPress={() => updateDraft({ due: v })} />)}</Chips>
      {d.due === 'pick' ? <DateField label="Needed by" value={d.dueDate} min={new Date()} onChange={(v) => updateDraft({ dueDate: v })} /> : null}
      <Field label="Anything we should know? Optional" testID="notes" multiline placeholder="The view from the terrace is the selling point" value={d.notes} onChangeText={(v) => updateDraft({ notes: v })} />
      <View style={{ gap: 10 }}>
        <Text variant="h2">Your order</Text>
        <View style={styles.sum}>
          <SumRow label="Property" value={short(d.addr) || 'Not set'} to="address" />
          <SumRow label="Files" value={files} to="photos" />
          <SumRow label="Film" value={d.pkg ? pkg(d.pkg).name : 'Not set'} to="film" last />
        </View>
      </View>
    </Step>
  );
}

function SumRow({ label, value, to, last }: { label: string; value: string; to: DraftStep; last?: boolean }) {
  return (
    <Pressable accessibilityRole="button" testID={`edit-${to}`} onPress={() => router.dismissTo(STEP_ROUTES[to])} style={[styles.sumRow, last && { borderBottomWidth: 0 }]}>
      <Text variant="small" style={{ width: 74 }}>{label}</Text>
      <Text numberOfLines={1} style={{ flex: 1, fontWeight: '600', fontSize: 15 }}>{value}</Text>
      <Icon name="next" size={16} color={colors.ink3} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sug: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: colors.line },
  sugI: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.fill, alignItems: 'center', justifyContent: 'center' },
  sugT: { fontSize: 16, fontWeight: '500' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { width: '31.6%', height: 104, borderRadius: 12, overflow: 'hidden', backgroundColor: colors.fill },
  more: { alignItems: 'center', justifyContent: 'center' },
  add: { alignItems: 'center', justifyContent: 'center', gap: 4 },
  drop: { alignItems: 'center', gap: 6, paddingVertical: 28, paddingHorizontal: 16, borderRadius: radius.cardLg, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.dropBorder },
  dropRing: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  xrow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  xbx: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.fill, alignItems: 'center', justifyContent: 'center' },
  xem: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: 999, backgroundColor: colors.fill },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: radius.card, borderWidth: 2, borderColor: colors.line },
  optTh: { width: 72, height: 72, borderRadius: 12 },
  rad: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: colors.radio, alignItems: 'center', justifyContent: 'center' },
  radOn: { borderColor: colors.ink, backgroundColor: colors.ink },
  note: { fontSize: 13, color: colors.ink2, textAlign: 'center' },
  sum: { borderRadius: radius.card, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  sumRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: colors.line },
});
