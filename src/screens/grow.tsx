import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Body, Screen } from '@/components/screen';
import { Text } from '@/components/text';
import { colors } from '@/theme';

/** Grow (post scheduling and Autopilot) is phase 2. Until then the tab says what is coming. */
export function Grow() {
  return (
    <Screen>
      <Body>
        <Text variant="h1" style={{ paddingTop: 10 }}>Grow</Text>
        <View style={styles.dk}>
          <Text style={styles.small}>Coming soon</Text>
          <Text style={styles.t}>Post your films without leaving the app</Text>
          <Text style={styles.small}>Soon you can schedule a delivered film to your channels, and let Autopilot draft your routine emails and follow-ups.</Text>
        </View>
        <View style={{ gap: 16 }}>
          <Row icon="cal" title="Schedule posts" text="Pick a film, a caption, the channels and a time. It goes out on its own." />
          <Row icon="bolt" title="Autopilot" text="Replies to common emails and follow-ups, drafted in your voice. You approve each one." />
        </View>
      </Body>
    </Screen>
  );
}

function Row({ icon, title, text }: { icon: 'cal' | 'bolt'; title: string; text: string }) {
  return (
    <View style={styles.row}>
      <View style={styles.bx}><Icon name={icon} size={22} /></View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="bold">{title}</Text>
        <Text variant="small">{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dk: { borderRadius: 20, backgroundColor: colors.dark, padding: 18, gap: 10 },
  t: { fontSize: 20, lineHeight: 23, fontWeight: '800', letterSpacing: -0.2, textTransform: 'uppercase', color: colors.white },
  small: { fontSize: 13, lineHeight: 17.5, color: colors.darkCardSub },
  row: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  bx: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.fill, alignItems: 'center', justifyContent: 'center' },
});
