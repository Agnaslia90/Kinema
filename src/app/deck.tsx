import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { Screen } from '@/components/screen';
import { Body, Button, ScreenHeader, Shadowed } from '@/components/ui';
import { decks } from '@/data/classics';
import { gameModes, type GameMode } from '@/game/logic';
import { useT, type StringKey } from '@/i18n';
import { useStore } from '@/store';
import { border, colors, fonts, radius } from '@/theme';

const ROUND_OPTIONS = [1, 2, 3, 4, 5];
const SECOND_OPTIONS = [45, 60, 90];
const MODE_TEXT: Record<GameMode, { name: StringKey; hint: StringKey }> = {
  describe: { name: 'mode.describe', hint: 'mode.describeHint' },
  mime: { name: 'mode.mime', hint: 'mode.mimeHint' },
  oneWord: { name: 'mode.oneWord', hint: 'mode.oneWordHint' },
};

export default function DeckScreen() {
  const { t } = useT();
  const deckId = useStore((s) => s.deckId);
  const setDeck = useStore((s) => s.setDeck);
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const startGame = useStore((s) => s.startGame);
  const players = useStore((s) => s.players);

  const start = () => {
    startGame();
    router.replace('/turn');
  };

  return (
    <Screen nav="decks">
      <ScreenHeader title={t('deck.title')} />
      <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 12 }} style={{ flex: 1 }}>
        <Text style={[styles.label, { marginTop: 0 }]}>{t('mode.label')}</Text>
        <View style={styles.modes} accessibilityRole="radiogroup">
          {gameModes.map((mode) => {
            const on = mode === settings.mode;
            return (
              <Pressable
                key={mode}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityHint={t(MODE_TEXT[mode].hint)}
                onPress={() => setSettings({ mode })}
                style={[styles.mode, on && styles.optionOn]}>
                <Text style={[styles.modeName, on && { color: colors.ink }]}>{t(MODE_TEXT[mode].name)}</Text>
                <Text style={[styles.modeHint, on && { color: colors.ink }]}>{t(MODE_TEXT[mode].hint)}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>{t('deck.label')}</Text>
        {decks.map((d) => {
          const selected = d.id === deckId;
          return (
            <Shadowed key={d.id} offset={4} shadowColor={selected ? colors.cyan : 'transparent'}>
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected, disabled: d.locked }}
                accessibilityHint={d.locked ? t('deck.lockedLabel') : undefined}
                disabled={d.locked}
                onPress={() => setDeck(d.id)}
                style={[styles.deck, selected && styles.deckOn, d.locked && styles.deckLocked]}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.deckName}>{t(d.nameKey)}</Text>
                  <Text style={styles.deckMeta}>
                    {d.locked ? t('deck.locked') : t('deck.cards', { count: d.cards.length })}
                  </Text>
                </View>
                {d.locked && (
                  <View style={styles.lock}>
                    <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
                      <Rect x={5} y={11} width={14} height={10} rx={2} stroke={colors.ink} strokeWidth={2.4} />
                      <Path d="M8 11V8a4 4 0 018 0v3" stroke={colors.ink} strokeWidth={2.4} strokeLinecap="round" />
                    </Svg>
                  </View>
                )}
              </Pressable>
            </Shadowed>
          );
        })}

        <Text style={styles.label}>{t('deck.rounds')}</Text>
        <Body style={{ fontSize: 13, marginTop: -6 }}>{t('deck.roundsHint')}</Body>
        <Options values={ROUND_OPTIONS} value={settings.rounds} onChange={(rounds) => setSettings({ rounds })} />

        <Text style={styles.label}>{t('deck.seconds')}</Text>
        <Options
          values={SECOND_OPTIONS}
          value={settings.turnSeconds}
          onChange={(turnSeconds) => setSettings({ turnSeconds })}
        />
      </ScrollView>
      <Button label={t('deck.start')} onPress={start} disabled={players.length < 2} />
      {players.length < 2 && <Body style={styles.needTwo}>{t('setup.needTwo')}</Body>}
    </Screen>
  );
}

function Options({ values, value, onChange }: { values: number[]; value: number; onChange: (v: number) => void }) {
  return (
    <View style={styles.options} accessibilityRole="radiogroup">
      {values.map((v) => (
        <Pressable
          key={v}
          accessibilityRole="radio"
          accessibilityState={{ selected: v === value }}
          onPress={() => onChange(v)}
          style={[styles.option, v === value && styles.optionOn]}>
          <Text style={[styles.optionText, v === value && { color: colors.ink }]}>{v}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  deck: {
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.ink,
    borderRadius: radius.md,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deckOn: { backgroundColor: colors.yellow },
  deckLocked: { backgroundColor: colors.cardSoft },
  lock: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.lilac,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deckName: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  deckMeta: { fontFamily: fonts.medium, fontSize: 12, color: colors.inkMuted },
  label: { fontFamily: fonts.bold, fontSize: 14, color: colors.text, marginTop: 10 },
  options: { flexDirection: 'row', gap: 10 },
  option: {
    flex: 1,
    minHeight: 42,
    borderRadius: radius.sm,
    borderWidth: border,
    borderColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionOn: { backgroundColor: colors.cyan, borderColor: colors.ink },
  optionText: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  modes: { gap: 8 },
  mode: {
    minHeight: 52,
    borderRadius: radius.sm,
    borderWidth: border,
    borderColor: colors.text,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 2,
    justifyContent: 'center',
  },
  modeName: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  modeHint: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
  needTwo: { textAlign: 'center', fontSize: 13, marginTop: 8 },
});
