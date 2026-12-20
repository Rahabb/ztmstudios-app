import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from 'expo-router/js-tabs';

import { Icon, type IconName } from '@/components/icon';
import { Text } from '@/components/text';
import { colors } from '@/theme';

export const TABS: { name: string; label: string; icon: IconName }[] = [
  { name: 'index', label: 'Home', icon: 'home' },
  { name: 'orders', label: 'Orders', icon: 'orders' },
  { name: 'grow', label: 'Grow', icon: 'grow' },
  { name: 'inbox', label: 'Inbox', icon: 'inbox' },
  { name: 'account', label: 'Account', icon: 'user' },
];

/** Five labelled tabs. A green dot marks a tab that needs the client. */
export function TabBar({ state, navigateToTab, dots = {} }: BottomTabBarProps & { dots?: Record<string, boolean> }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: 6 + insets.bottom }]} accessibilityRole="tablist">
      {state.routes.map((route, i) => {
        const tab = TABS.find((t) => t.name === route.name);
        if (!tab) return null;
        const on = state.index === i;
        return (
          <Pressable
            key={route.key}
            testID={`tab-${tab.label}`}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            accessibilityState={{ selected: on }}
            onPress={() => { if (!on) navigateToTab(route.key); }}
            style={styles.tab}>
            <Icon name={tab.icon} color={on ? colors.ink : colors.ink3} />
            <Text style={[styles.label, { color: on ? colors.ink : colors.ink3 }]}>{tab.label}</Text>
            {dots[tab.name] ? <View style={styles.dot} testID={`dot-${tab.label}`} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingTop: 6, paddingHorizontal: 8, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.bg },
  tab: { flex: 1, minWidth: 0, alignItems: 'center', gap: 3, paddingTop: 6, paddingBottom: 4 },
  label: { fontSize: 11, fontWeight: '600' },
  dot: { position: 'absolute', top: 4, left: '50%', marginLeft: 8, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.go, borderWidth: 2, borderColor: colors.bg },
});
