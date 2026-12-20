import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Text } from '@/components/text';
import { colors } from '@/theme';

/** A settings-style row: icon, label, chevron (or a custom right side). */
export function ListRow({ icon, label, onPress, right, danger, last }: { icon: IconName; label: string; onPress?: () => void; right?: ReactNode; danger?: boolean; last?: boolean }) {
  const c = danger ? colors.bad : colors.ink;
  const inner = (
    <>
      <Icon name={icon} size={22} color={c} />
      <Text style={[styles.label, { color: c }]}>{label}</Text>
      {right ?? <Icon name="next" size={18} color={colors.ink3} />}
    </>
  );
  if (!onPress) return <View style={[styles.row, last && styles.last]}>{inner}</View>;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.row, last && styles.last]}>
      {inner}
    </Pressable>
  );
}

export function GroupLabel({ children }: { children: string }) {
  return <Text style={styles.grp}>{children}</Text>;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 56, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.line },
  last: { borderBottomWidth: 0 },
  label: { flex: 1, fontSize: 16, fontWeight: '500' },
  grp: { fontSize: 13, fontWeight: '700', color: colors.ink2, marginBottom: -8 },
});
