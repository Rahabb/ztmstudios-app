import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/text';
import { colors, shadow } from '@/theme';

type B = { title: string; text: string; onPress?: () => void };
const Ctx = createContext<(b: B) => void>(() => {});
let globalShow: ((b: B) => void) | null = null;

/** Show a banner from outside a component (for example after a timer). */
export function showBanner(b: B) {
  globalShow?.(b);
}

/** In-app notification banner (also used when a push arrives while the app is open). */
export function BannerProvider({ children }: { children: ReactNode }) {
  const [b, setB] = useState<B | null>(null);
  const y = useState(() => new Animated.Value(-160))[0];
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const hide = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    Animated.timing(y, { toValue: -160, duration: 300, useNativeDriver: true }).start(() => setB(null));
  }, [y]);

  const show = useCallback((n: B) => {
    if (timer.current) clearTimeout(timer.current);
    setB(n);
    Animated.timing(y, { toValue: 0, duration: 400, useNativeDriver: true }).start();
    timer.current = setTimeout(hide, 5200);
  }, [y, hide]);

  useEffect(() => {
    globalShow = show;
    return () => { globalShow = null; if (timer.current) clearTimeout(timer.current); };
  }, [show]);

  return (
    <Ctx.Provider value={show}>
      {children}
      {b ? (
        <Animated.View style={[styles.wrap, { top: insets.top + 10, transform: [{ translateY: y }] }]}>
          <Pressable testID="banner" accessibilityRole="button" onPress={() => { hide(); b.onPress?.(); }} style={[styles.push, shadow.push]}>
            <View style={styles.m}><Text style={styles.mT}>Z</Text></View>
            <View style={styles.tx}>
              <Text style={styles.title}>{b.title}</Text>
              <Text style={styles.text}>{b.text}</Text>
            </View>
          </Pressable>
        </Animated.View>
      ) : null}
    </Ctx.Provider>
  );
}

export const useBanner = () => useContext(Ctx);

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 10, right: 10, zIndex: 40 },
  push: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.97)' },
  m: { width: 40, height: 40, borderRadius: 11, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  mT: { color: colors.white, fontWeight: '800', fontSize: 18 },
  tx: { flex: 1, minWidth: 0 },
  title: { fontSize: 15, fontWeight: '600' },
  text: { fontSize: 14, color: colors.ink2, lineHeight: 18 },
});
