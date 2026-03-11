import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme } from '@/hooks/use-color-scheme';

SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const segments = useSegments();
  const [isReady, setIsReady] = useState(false);
  const [hasOnboarded, setHasOnboarded] = useState<boolean | null>(null);

  // Read onboarding state on mount
  useEffect(() => {
    async function checkOnboarding() {
      try {
        const stored = await AsyncStorage.getItem('@has_onboarded');
        setHasOnboarded(stored === 'true');
      } catch (e) {
        setHasOnboarded(false);
      } finally {
        setIsReady(true);
      }
    }
    checkOnboarding();
  }, []);

  useEffect(() => {
    if (!isReady) return;

    async function navigate() {
      // Always re-read from storage so we pick up changes made in onboarding.tsx
      let onboarded = hasOnboarded;
      try {
        const stored = await AsyncStorage.getItem('@has_onboarded');
        onboarded = stored === 'true';
        if (onboarded !== hasOnboarded) setHasOnboarded(onboarded);
      } catch {}

      const inTabsGroup = segments[0] === '(tabs)';
      const inOnboarding = segments[0] === 'onboarding';

      if (!onboarded && inTabsGroup) {
        router.replace('/onboarding');
      } else if (onboarded && inOnboarding) {
        router.replace('/(tabs)');
      }

      await SplashScreen.hideAsync();
    }
    navigate();
  }, [isReady, segments]);

  if (!isReady) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
