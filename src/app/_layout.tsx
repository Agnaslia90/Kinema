import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { setAudioModeAsync } from 'expo-audio';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();
// The time's up beep plays even with the phone on silent, over any music.
void setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' }).catch(() => {});

export default function RootLayout() {
  const [loaded, error] = useFonts({
    BricolageGrotesque_800ExtraBold,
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
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.lilac },
          animation: 'none',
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
