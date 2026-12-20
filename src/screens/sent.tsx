import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Body, Foot, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { colors } from '@/theme';

export function Sent({ id }: { id: string }) {
  return (
    <Screen>
      <Body contentStyle={{ paddingTop: 56 }}>
        <View style={styles.ok}><Icon name="check" size={36} color={colors.white} strokeWidth={2.6} /></View>
        <View style={{ gap: 8 }}>
          <Text variant="h1">Order sent</Text>
          <Text variant="sub">We have it. Here is what happens next.</Text>
        </View>
        <View style={{ gap: 14 }}>
          <Step n={1} t="We email your price" d="Usually the same day." />
          <Step n={2} t="You pay the invoice" d="From the link in that email." />
          <Step n={3} t="We make your film" d="You follow every step here." />
        </View>
      </Body>
      <Foot>
        <Button title="Track this order" testID="track-new" onPress={() => router.replace({ pathname: '/order/[id]', params: { id } })} />
        <Button kind="plain" title="Back to home" onPress={() => router.dismissTo('/')} />
      </Foot>
    </Screen>
  );
}

function Step({ n, t, d }: { n: number; t: string; d: string }) {
  return (
    <View style={styles.how}>
      <View style={styles.num}><Text style={styles.numT}>{n}</Text></View>
      <View style={{ flex: 1, gap: 1 }}><Text style={{ fontSize: 15, fontWeight: '600' }}>{t}</Text><Text variant="small">{d}</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  ok: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.go, alignItems: 'center', justifyContent: 'center' },
  how: { flexDirection: 'row', gap: 14, alignItems: 'flex-start' },
  num: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  numT: { color: colors.white, fontWeight: '700', fontSize: 14 },
});
