import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Text } from '@/components/text';
import { colors, radius } from '@/theme';

export type ButtonKind = 'primary' | 'alt' | 'go' | 'plain' | 'lime' | 'darkPrimary' | 'darkAlt' | 'danger';

type Props = {
  title: string;
  onPress?: () => void;
  kind?: ButtonKind;
  disabled?: boolean;
  busy?: boolean;
  icon?: ReactNode;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** The one main button style: full width, 54pt tall, near-black by default. */
export function Button({ title, onPress, kind = 'primary', disabled, busy, icon, compact, style, testID }: Props) {
  const k = KINDS[kind];
  const off = disabled || busy;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      disabled={off}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        compact && styles.compact,
        { backgroundColor: disabled ? (kind.startsWith('dark') ? colors.darkRaised : colors.fill2) : k.bg },
        kind === 'plain' && styles.plain,
        pressed && !off && styles.pressed,
        style,
      ]}>
      {busy ? <ActivityIndicator color={k.fg} size="small" /> : icon ? <View>{icon}</View> : null}
      <Text style={[styles.title, compact && styles.titleCompact, kind === 'plain' && styles.titlePlain, { color: disabled ? (kind.startsWith('dark') ? colors.ink3 : colors.disabledText) : k.fg }]}>{title}</Text>
    </Pressable>
  );
}

const KINDS: Record<ButtonKind, { bg: string; fg: string }> = {
  primary: { bg: colors.ink, fg: colors.white },
  alt: { bg: colors.fill, fg: colors.ink },
  go: { bg: colors.go, fg: colors.white },
  plain: { bg: 'transparent', fg: colors.ink },
  lime: { bg: colors.lime, fg: colors.ink },
  darkPrimary: { bg: colors.white, fg: colors.ink },
  darkAlt: { bg: colors.darkRaised, fg: colors.white },
  danger: { bg: 'transparent', fg: colors.bad },
};

const styles = StyleSheet.create({
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%', minHeight: 54, paddingHorizontal: 18, borderRadius: radius.button },
  compact: { minHeight: 46, borderRadius: 12, paddingHorizontal: 10 },
  plain: { minHeight: 46 },
  pressed: { transform: [{ scale: 0.985 }] },
  title: { fontSize: 17, fontWeight: '600', textAlign: 'center' },
  titleCompact: { fontSize: 15 },
  titlePlain: { fontSize: 15 },
});
