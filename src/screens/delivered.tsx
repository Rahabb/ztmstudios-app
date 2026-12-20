import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon, PlayGlyph } from '@/components/icon';
import { firstPic } from '@/components/order-bits';
import { Pic } from '@/components/pic';
import { Body, Foot, NavHeader, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { SAMPLE_LEN } from '@/data/catalog';
import { startOrder } from '@/lib/order-nav';
import { saveFilm } from '@/lib/save-film';
import { findOrder, markSaved } from '@/store/actions';
import { useStore } from '@/store/store';
import { colors, radius } from '@/theme';
import { short, tc } from '@/utils/format';

export function Delivered({ id }: { id: string }) {
  const o = useStore((s) => findOrder(s, id));
  const [busy, setBusy] = useState<'v' | 'w' | null>(null);
  if (!o) return <Redirect href="/" />;

  async function save(k: 'v' | 'w') {
    if (!o || o.files[k] || busy) return;
    setBusy(k);
    try {
      const url = o.finalUrls?.[k];
      if (url) await saveFilm(url);
      else await new Promise((r) => setTimeout(r, 1100)); // sample film: nothing to download
      markSaved(o.id, k);
    } catch {
      Alert.alert('Could not save the film', 'Allow ZTM Studios to add to your Photos in Settings, then try again.');
    } finally {
      setBusy(null);
    }
  }

  const file = (k: 'v' | 'w', t: string, s: string) => {
    const saved = !!o.files[k];
    return (
      <Pressable accessibilityRole="button" testID={`save-${k}`} onPress={() => { void save(k); }} style={styles.file}>
        <View style={{ flex: 1 }}>
          <Text variant="bold">{t}</Text>
          <Text variant="small">{busy === k ? 'Saving…' : saved ? 'Saved to your phone' : s}</Text>
        </View>
        <View style={[styles.ring, saved && { backgroundColor: colors.go }]}>
          {busy === k ? <ActivityIndicator color={colors.white} size="small" /> : <Icon name={saved ? 'check' : 'down'} size={20} color={colors.white} />}
        </View>
      </Pressable>
    );
  };

  return (
    <Screen>
      <NavHeader title="Delivered" sub={short(o.addr)} />
      <Body>
        <View style={{ gap: 6 }}>
          <Text variant="h1">Your film is ready</Text>
          <Text variant="sub">Save both cuts and post them today.</Text>
        </View>
        <View style={styles.shot}>
          <Pic pic={firstPic(o)} style={StyleSheet.absoluteFill} />
          <Pressable accessibilityRole="button" testID="replay" onPress={() => router.push({ pathname: '/order/[id]/replay', params: { id: o.id } })} style={styles.playp}>
            <PlayGlyph size={14} /><Text style={{ fontWeight: '700', fontSize: 14 }}>Play · {tc(SAMPLE_LEN)}</Text>
          </Pressable>
        </View>
        <View style={{ gap: 10 }}>
          {file('v', 'Vertical 9:16', 'For Reels, TikTok and Shorts')}
          {file('w', 'Wide 16:9', 'For YouTube, your site and the listing')}
        </View>
      </Body>
      <Foot><Button title="Order another film" onPress={() => startOrder()} /></Foot>
    </Screen>
  );
}

const styles = StyleSheet.create({
  shot: { height: 204, borderRadius: radius.cardLg, overflow: 'hidden', backgroundColor: colors.fill },
  playp: { position: 'absolute', left: 14, bottom: 14, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingLeft: 13, paddingRight: 16, borderRadius: 999, backgroundColor: colors.white },
  file: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 16, borderRadius: radius.card, backgroundColor: colors.fill },
  ring: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
});
