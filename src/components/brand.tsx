import { StyleSheet } from 'react-native';

import { Text } from '@/components/text';
import { colors } from '@/theme';

export function Brand({ size = 19, light }: { size?: number; light?: boolean }) {
  return (
    <Text accessibilityRole="header" accessibilityLabel="ZTM Studios" style={[styles.brand, { fontSize: size }, light && { color: colors.white }]}>
      <Text style={[styles.b, { fontSize: size }, light && { color: colors.white }]}>ZTM</Text> Studios
    </Text>
  );
}

const styles = StyleSheet.create({
  brand: { fontWeight: '500', letterSpacing: -0.4 },
  b: { fontWeight: '800' },
});
