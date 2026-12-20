import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/text';
import { colors, radius } from '@/theme';

export type PillKind = 'plain' | 'go' | 'act' | 'warn';

export function Pill({ label, kind = 'plain' }: { label: string; kind?: PillKind }) {
  const c = KINDS[kind];
  return (
    <View style={[styles.pill, { backgroundColor: c.bg }]}>
      <Text style={[styles.t, { color: c.fg }]}>{label}</Text>
    </View>
  );
}

const KINDS: Record<PillKind, { bg: string; fg: string }> = {
  plain: { bg: colors.fill, fg: colors.ink2 },
  go: { bg: colors.goBg, fg: colors.go },
  act: { bg: colors.go, fg: colors.white },
  warn: { bg: colors.warnBg, fg: colors.warn },
};

const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderRadius: radius.pill },
  t: { fontSize: 12, fontWeight: '700' },
});
