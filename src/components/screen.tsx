import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme';
import { NavBar, type NavTab } from './navbar';

// Lives apart from ui.tsx because NavBar itself is built from ui.tsx pieces.

/** Full-screen page with safe-area padding. */
export function Screen({
  children,
  nav,
}: {
  children: ReactNode;
  /** Shows the bottom bar; `null` shows it with no tab highlighted. */
  nav?: NavTab | null;
}) {
  return (
    <View style={styles.screen}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        {children}
        {nav !== undefined && <NavBar active={nav} />}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, overflow: 'hidden' },
  safe: { flex: 1, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
});
