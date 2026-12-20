import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { Icon } from '@/components/icon';
import { Text } from '@/components/text';
import { colors, space } from '@/theme';

/** A full screen with safe-area top padding. `dark` is for the player screens. */
export function Screen({ children, dark, edgeTop = true, style }: { children: ReactNode; dark?: boolean; edgeTop?: boolean; style?: StyleProp<ViewStyle> }) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.screen, { paddingTop: edgeTop ? insets.top : 0 }, dark && styles.dark, style]}>{children}</View>;
}

/** The scrolling body: 20pt sides, 20pt gaps between blocks. */
export function Body({ children, flush, style, contentStyle, ...rest }: ScrollViewProps & { children: ReactNode; flush?: boolean; contentStyle?: StyleProp<ViewStyle> }) {
  return (
    <ScrollView style={[styles.bodyWrap, style]} contentContainerStyle={[flush ? styles.flush : styles.body, contentStyle]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" {...rest}>
      {children}
    </ScrollView>
  );
}

/** The pinned bottom area that holds the one main button. */
export function Foot({ children, dark, noBorder }: { children: ReactNode; dark?: boolean; noBorder?: boolean }) {
  const insets = useSafeAreaInsets();
  return <View style={[styles.foot, { paddingBottom: 14 + insets.bottom }, dark && styles.footDark, noBorder && styles.noBorder]}>{children}</View>;
}

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export function CircleButton({ icon, label, onPress, dark, testID }: { icon: 'back' | 'inbox' | 'close'; label: string; onPress: () => void; dark?: boolean; testID?: string }) {
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={[styles.cbtn, dark && styles.cbtnDark]} hitSlop={6}>
      <Icon name={icon} size={20} color={dark ? colors.white : colors.ink} />
    </Pressable>
  );
}

/** Back button, centred title and subtitle, optional right button. */
export function NavHeader({ title, sub, right, dark, onBack = goBack }: { title?: string; sub?: string; right?: ReactNode; dark?: boolean; onBack?: () => void }) {
  return (
    <View style={styles.nav}>
      <CircleButton icon="back" label="Back" onPress={onBack} dark={dark} testID="back" />
      <View style={styles.ht}>
        {title ? <Text numberOfLines={1} style={[styles.htB, dark && { color: colors.white }]}>{title}</Text> : null}
        {sub ? <Text numberOfLines={1} style={[styles.htS, dark && { color: colors.darkSub }]}>{sub}</Text> : null}
      </View>
      {right ?? <View style={styles.sp} />}
    </View>
  );
}

/** Header for the 4 order steps: back, "Step n of 4", Save and exit, and the 4-part bar. */
export function StepHeader({ n, onSaveExit, onBack = goBack }: { n: number; onSaveExit: () => void; onBack?: () => void }) {
  return (
    <View>
      <View style={styles.nav}>
        <CircleButton icon="back" label="Back" onPress={onBack} testID="back" />
        <View style={styles.ht}>
          <Text style={styles.htB}>Step {n} of 4</Text>
        </View>
        <Pressable accessibilityRole="button" onPress={onSaveExit} style={styles.tlink} testID="save-exit">
          <Text style={styles.tlinkT}>Save and exit</Text>
        </Pressable>
      </View>
      <View style={styles.steps}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={[styles.step, i <= n && styles.stepOn]} />
        ))}
      </View>
    </View>
  );
}

export function Section({ title, children, gap = space.sec, caps = true }: { title?: string; children: ReactNode; gap?: number; caps?: boolean }) {
  return (
    <View style={{ gap }}>
      {title ? <Text variant={caps ? 'caps' : 'h2'}>{title}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  dark: { backgroundColor: colors.dark },
  bodyWrap: { flex: 1 },
  body: { paddingTop: 8, paddingHorizontal: space.page, paddingBottom: 28, gap: space.gap },
  flush: { paddingBottom: 0 },
  foot: { gap: 8, paddingTop: 12, paddingHorizontal: space.page, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.bg },
  footDark: { backgroundColor: colors.dark, borderTopColor: colors.darkRaised },
  noBorder: { borderTopWidth: 0 },
  nav: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56, paddingVertical: 8, paddingHorizontal: 12 },
  ht: { flex: 1, minWidth: 0, alignItems: 'center' },
  htB: { fontSize: 16, fontWeight: '600' },
  htS: { fontSize: 12, color: colors.ink2 },
  sp: { width: 40 },
  cbtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.fill, alignItems: 'center', justifyContent: 'center' },
  cbtnDark: { backgroundColor: colors.darkRaised },
  tlink: { paddingVertical: 10, paddingHorizontal: 8 },
  tlinkT: { fontWeight: '600', fontSize: 15 },
  steps: { flexDirection: 'row', gap: 6, paddingHorizontal: space.page, paddingBottom: 6 },
  step: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.fill2 },
  stepOn: { backgroundColor: colors.ink },
});
