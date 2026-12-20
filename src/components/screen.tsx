import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius } from '@/theme';
import { NavBar, type NavTab } from './navbar';

// Lives apart from ui.tsx because NavBar itself is built from ui.tsx pieces.

/** Full-screen page: a lilac band with `header`, and a cream sheet over it with the content. */
export function Screen({
  header,
  children,
  nav,
}: {
  header: ReactNode;
  children: ReactNode;
  /** Shows the bottom bar; `null` shows it with no tab highlighted. */
  nav?: NavTab | null;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <View style={[styles.band, { paddingTop: insets.top + 8 }]}>{header}</View>
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.dot} />
        {children}
        {nav !== undefined && <NavBar active={nav} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.lilac },
  band: { paddingHorizontal: 20, paddingBottom: 16 },
  sheet: {
    flex: 1,
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingTop: 18,
    paddingHorizontal: 16,
  },
  dot: {
    position: 'absolute',
    top: 8,
    alignSelf: 'center',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.lilac,
  },
});
