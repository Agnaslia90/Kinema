import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { PermanentMarker_400Regular } from '@expo-google-fonts/permanent-marker/400Regular';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    PermanentMarker_400Regular,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
  });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          // New screens slide in from the right. iOS: native push without the
          // shadow (cleaner on the dark background); Android: the same slide.
          animation: Platform.select({ ios: 'simple_push', default: 'ios_from_right' }),
          // The game moves forward with router.replace, which would otherwise
          // animate like going back.
          animationTypeForReplace: 'push',
        }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="deck" />
        {/* During a game, swiping back would skip the turn flow. */}
        <Stack.Screen name="turn" options={{ gestureEnabled: false }} />
        <Stack.Screen name="play" options={{ gestureEnabled: false }} />
        <Stack.Screen name="turn-end" options={{ gestureEnabled: false }} />
        <Stack.Screen name="ranking" options={{ gestureEnabled: false }} />
      </Stack>
    </>
  );
}
