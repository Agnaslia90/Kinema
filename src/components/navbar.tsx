import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { isInProgress } from '@/game/logic';
import { useT, type StringKey } from '@/i18n';
import { useStore } from '@/store';
import { border, colors, fonts, radius } from '@/theme';
import { Body, Button, Shadowed, Sheet, Title } from './ui';

export type NavTab = 'home' | 'decks' | 'ranking';

const TABS: { key: NavTab; label: StringKey; href: Href; leavesGame: boolean }[] = [
  { key: 'home', label: 'nav.home', href: '/', leavesGame: true },
  { key: 'decks', label: 'nav.decks', href: '/deck', leavesGame: true },
  { key: 'ranking', label: 'nav.ranking', href: '/ranking', leavesGame: false },
];

export function NavBar({ active }: { active: NavTab | null }) {
  const { t } = useT();
  const leaveGame = useStore((s) => s.clearGame);
  const [pending, setPending] = useState<Href | null>(null);

  const go = (tab: (typeof TABS)[number]) => {
    if (tab.key === active) return;
    if (tab.leavesGame && isInProgress(useStore.getState().game)) {
      setPending(tab.href);
      return;
    }
    router.navigate(tab.href);
  };

  const confirmLeave = () => {
    const href = pending;
    setPending(null);
    leaveGame();
    if (href) router.dismissTo(href);
  };

  return (
    <>
      <Shadowed style={{ marginTop: 10 }}>
        <View style={styles.bar} accessibilityRole="tablist">
          {TABS.map((tab) => {
            const on = tab.key === active;
            return (
              <Pressable
                key={tab.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: on }}
                accessibilityLabel={t(tab.label)}
                onPress={() => go(tab)}
                style={[styles.tab, on && styles.tabOn]}>
                <TabIcon tab={tab.key} />
                <Text style={styles.label}>{t(tab.label)}</Text>
              </Pressable>
            );
          })}
        </View>
      </Shadowed>

      <Sheet visible={pending !== null} onClose={() => setPending(null)}>
        <Title style={styles.sheetTitle}>{t('leave.title')}</Title>
        <Body style={styles.sheetBody}>{t('leave.body')}</Body>
        <Button label={t('leave.stay')} variant="secondary" onPress={() => setPending(null)} />
        <Button label={t('leave.confirm')} onPress={confirmLeave} />
      </Sheet>
    </>
  );
}

function TabIcon({ tab }: { tab: NavTab }) {
  const stroke = { stroke: colors.ink, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
      {tab === 'home' && <Path d="M3 11l9-7 9 7v9a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z" {...stroke} />}
      {tab === 'decks' && (
        <>
          <Rect x={7} y={3} width={13} height={17} rx={2} {...stroke} />
          <Path d="M4 7v12a2 2 0 002 2h9" {...stroke} />
        </>
      )}
      {tab === 'ranking' && <Path d="M4 21v-7h5v7M9 21V8h6v13M15 21v-10h5v10M2 21h20" {...stroke} />}
    </Svg>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
  },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 10 },
  tabOn: { backgroundColor: colors.lilacSoft },
  label: { fontFamily: fonts.bold, fontSize: 10, color: colors.ink },
  sheetTitle: { color: colors.ink, fontSize: 20, lineHeight: 26, textAlign: 'center' },
  sheetBody: { color: colors.inkMuted, textAlign: 'center' },
});
