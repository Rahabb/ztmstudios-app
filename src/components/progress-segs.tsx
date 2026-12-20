import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

/** The five-part order progress bar. `at` is the current stage index, `done` fills every part. */
export function ProgressSegs({ at, done, big }: { at: number; done?: boolean; big?: boolean }) {
  return (
    <View style={styles.row} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 5, now: done ? 5 : at + 1 }}>
      {[0, 1, 2, 3, 4].map((i) => (done || i < at ? <View key={i} style={[styles.seg, big && styles.big, styles.on]} /> : i === at ? <Pulse key={i} big={big} /> : <View key={i} style={[styles.seg, big && styles.big]} />))}
    </View>
  );
}

function Pulse({ big }: { big?: boolean }) {
  const o = useState(() => new Animated.Value(1))[0];
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([Animated.timing(o, { toValue: 0.35, duration: 700, useNativeDriver: true }), Animated.timing(o, { toValue: 1, duration: 700, useNativeDriver: true })]));
    loop.start();
    return () => loop.stop();
  }, [o]);
  return <Animated.View style={[styles.seg, big && styles.big, styles.on, { opacity: o }]} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 5 },
  seg: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.fill2 },
  big: { height: 6 },
  on: { backgroundColor: colors.go },
});
