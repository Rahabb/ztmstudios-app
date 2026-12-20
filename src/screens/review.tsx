import { Redirect, router } from 'expo-router';
import { useRef, useState } from 'react';
import { View } from 'react-native';

import { showBanner } from '@/components/banner';
import { Button } from '@/components/button';
import { Chip, Chips } from '@/components/chip';
import { Field } from '@/components/field';
import { FilmPlayer, type PlayerHandle } from '@/components/film-player';
import { Icon } from '@/components/icon';
import { Pill } from '@/components/pill';
import { Foot, NavHeader, Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { Text } from '@/components/text';
import { CHANGE_OPTIONS } from '@/data/catalog';
import { advance, approve, findOrder, requestChange } from '@/store/actions';
import { getState, useStore } from '@/store/store';
import { colors } from '@/theme';
import { capFor } from '@/utils/caption';
import { short, tc } from '@/utils/format';

/** Draft review: watch, then approve, or ask for a change pinned to the paused second. */
export function Review({ id }: { id: string }) {
  const o = useStore((s) => findOrder(s, id));
  const player = useRef<PlayerHandle>(null);
  const [t, setT] = useState(0);
  const [approving, setApproving] = useState(false);
  const [sheet, setSheet] = useState<null | string>(null);
  const [picks, setPicks] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [hint, setHint] = useState(false);
  if (!o) return <Redirect href="/" />;
  const c = capFor(o, o.pkg);

  function onApprove() {
    if (!o) return;
    setApproving(true);
    setTimeout(() => {
      approve(o.id);
      router.replace({ pathname: '/order/[id]/delivered', params: { id: o.id } });
    }, 700);
  }

  function openChange() {
    player.current?.pause();
    setPicks([]);
    setNote('');
    setHint(false);
    setSheet(tc(player.current?.time() ?? t));
  }

  function sendChange() {
    if (!o || !sheet) return;
    if (!picks.length && !note.trim()) { setHint(true); return; }
    requestChange(o.id, { at: sheet, picks, note: note.trim() });
    setSheet(null);
    router.back();
    if (o.sample) sampleNewDraft();
  }

  return (
    <Screen dark>
      <NavHeader title={`Draft ${o.draftNo}`} sub={short(o.addr)} dark />
      <View style={{ flex: 1, paddingHorizontal: 20, paddingVertical: 10 }}>
        <FilmPlayer ref={player} url={o.draftUrl} slides={o.photos} eyebrow={c.ey} title={c.st} onTime={setT} />
      </View>
      <Foot dark>
        <Button kind="darkPrimary" title={approving ? 'Approved' : 'Approve this film'} testID="approve" disabled={approving} icon={<Icon name="check" size={20} color={approving ? colors.ink3 : colors.ink} />} onPress={onApprove} />
        <Button kind="darkAlt" title={`Ask for a change at ${tc(t)}`} testID="ask-change" onPress={openChange} />
      </Foot>
      <Sheet open={!!sheet} onClose={() => setSheet(null)}>
        <View style={{ gap: 6 }}>
          <Pill label={`Pinned at ${sheet ?? ''}`} />
          <Text variant="h2">What should change?</Text>
        </View>
        <Chips>{CHANGE_OPTIONS.map((x) => <Chip key={x} label={x} selected={picks.includes(x)} onPress={() => setPicks((p) => (p.includes(x) ? p.filter((y) => y !== x) : [...p, x]))} />)}</Chips>
        <Field label="In your words. Optional" testID="change-note" multiline placeholder={hint ? 'Tap a choice above or write a note' : 'Hold this shot a little longer'} value={note} onChangeText={setNote} autoFocus={hint} />
        <Button title="Send to ZTM" testID="send-change" onPress={sendChange} />
        <Button kind="plain" title="Cancel" onPress={() => setSheet(null)} />
      </Sheet>
    </Screen>
  );
}

/** The sample order shows what happens next: a new draft arrives a moment later. */
export function sampleNewDraft(delay = 3000) {
  setTimeout(() => {
    const s = getState().sample;
    if (!s || s.stage !== 'revisions') return;
    advance('sample');
    const n = getState().sample?.draftNo ?? 2;
    if (getState().notif) showBanner({ title: `Draft ${n} is ready`, text: 'Your changes are in. Tap to watch 12 Wrenfield Lane.', onPress: () => router.push({ pathname: '/order/[id]/review', params: { id: 'sample' } }) });
  }, delay);
}
