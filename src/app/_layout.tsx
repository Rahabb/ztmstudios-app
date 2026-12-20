import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BannerProvider } from '@/components/banner';
import { hydrate } from '@/store/store';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

const navTheme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.bg, card: colors.bg, text: colors.ink, primary: colors.ink, border: colors.line } };
const dark = { contentStyle: { backgroundColor: colors.dark } };

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    hydrate().finally(() => {
      setReady(true);
      SplashScreen.hideAsync().catch(() => {});
    });
  }, []);
  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <ThemeProvider value={navTheme}>
        <BannerProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
            <Stack.Screen name="watch/[id]" options={dark} />
            <Stack.Screen name="order/[id]/review" options={dark} />
            <Stack.Screen name="order/[id]/replay" options={dark} />
            <Stack.Screen name="sent/[id]" options={{ gestureEnabled: false }} />
          </Stack>
        </BannerProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
