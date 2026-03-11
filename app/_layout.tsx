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
    if (!isReady || hasOnboarded === null) return;

    const inTabsGroup = segments[0] === '(tabs)';
    
    if (hasOnboarded === false && inTabsGroup) {
      router.replace('/onboarding');
    } else if (hasOnboarded === true && segments[0] === 'onboarding') {
      router.replace('/(tabs)');
    }

    // Hide splash screen once we know the route
    const hideSplash = async () => {
      await SplashScreen.hideAsync();
    };
    hideSplash();

  }, [isReady, hasOnboarded, segments]);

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
