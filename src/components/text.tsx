import { Text as RNText, type TextProps, StyleSheet } from 'react-native';

import { colors, font, type } from '@/theme';

type Variant = 'body' | 'h1' | 'h2' | 'caps' | 'sub' | 'small' | 'label' | 'bold';

export function Text({ variant = 'body', style, ...rest }: TextProps & { variant?: Variant }) {
  return <RNText {...rest} style={[styles.base, styles[variant], style]} />;
}

const styles = StyleSheet.create({
  base: { color: colors.ink, fontFamily: font.family },
  body: type.body,
  h1: type.h1,
  h2: type.h2,
  caps: type.caps,
  sub: type.sub,
  small: type.small,
  label: type.label,
  bold: { fontSize: 16, fontWeight: '600' },
});
