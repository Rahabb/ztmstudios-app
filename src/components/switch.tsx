import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

import { colors } from '@/theme';

/** The prototype's green switch. */
export function Switch({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  const x = useState(() => new Animated.Value(value ? 20 : 0))[0];
  useEffect(() => {
    Animated.timing(x, { toValue: value ? 20 : 0, duration: 200, useNativeDriver: true }).start();
  }, [value, x]);
  return (
    <Pressable accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value }} onPress={() => onChange(!value)} style={[styles.sw, value && styles.on]}>
      <Animated.View style={[styles.knob, { transform: [{ translateX: x }] }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  sw: { width: 52, height: 32, borderRadius: 999, backgroundColor: colors.fill2 },
  on: { backgroundColor: colors.go },
  knob: { position: 'absolute', left: 3, top: 3, width: 26, height: 26, borderRadius: 13, backgroundColor: colors.white, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 2 },
});
