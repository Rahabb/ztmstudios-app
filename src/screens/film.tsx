import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Icon, PlayGlyph } from '@/components/icon';
import { Pic, scene } from '@/components/pic';
import { Pill } from '@/components/pill';
import { Body, CircleButton, Foot, goBack, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { pkg, SAMPLE_LEN } from '@/data/catalog';
import { startOrder } from '@/lib/order-nav';
import { colors, space } from '@/theme';
import { tc } from '@/utils/format';

export function Film({ id }: { id: string }) {
  const k = pkg(id);
  const insets = useSafeAreaInsets();
  return (
    <Screen edgeTop={false}>
      <Body flush>
        <View style={[styles.hero, { height: 280 + insets.top }]}>
          <Pic pic={scene(k.id)} style={StyleSheet.absoluteFill} />
          <View style={[styles.back, { top: insets.top + 10 }]}><CircleButton icon="back" label="Back" onPress={goBack} testID="back" /></View>
          <Pressable accessibilityRole="button" testID="watch-film" onPress={() => router.push({ pathname: '/watch/[id]', params: { id: k.id } })} style={styles.playp}>
            <PlayGlyph size={14} />
            <Text style={styles.playT}>Play sample · {tc(SAMPLE_LEN)}</Text>
          </Pressable>
        </View>
        <View style={styles.pad}>
          <View style={{ gap: 8 }}>
            <Text variant="h1">{k.name}</Text>
            <Text variant="sub">{k.desc}</Text>
          </View>
          <View style={styles.meta}>
            <Pill label={k.price} /><Pill label="Vertical and wide" /><Pill label="Draft to review" />
          </View>
          <View style={{ gap: 12 }}>
            <Text variant="h2">What you get</Text>
            <View style={{ gap: 12 }}>
              {['A vertical cut for Reels and a wide cut for YouTube', 'A draft you watch and approve in the app', 'Your price confirmed by email before work starts'].map((t) => (
                <View key={t} style={styles.tick}><Icon name="check" size={20} color={colors.go} /><Text style={{ flex: 1, fontSize: 15 }}>{t}</Text></View>
              ))}
            </View>
          </View>
        </View>
      </Body>
      <Foot><Button title="Order this film" testID="order-film" onPress={() => startOrder(k.id)} /></Foot>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.fill },
  back: { position: 'absolute', left: 12, borderRadius: 20, backgroundColor: colors.white, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 5, shadowOffset: { width: 0, height: 2 }, elevation: 3 },
  playp: { position: 'absolute', left: 16, bottom: 16, flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingLeft: 13, paddingRight: 16, borderRadius: 999, backgroundColor: colors.white },
  playT: { fontWeight: '700', fontSize: 14 },
  pad: { padding: space.page, paddingBottom: 28, gap: space.gap },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tick: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
});
