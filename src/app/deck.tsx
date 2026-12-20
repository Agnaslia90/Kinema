import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { Screen } from '@/components/screen';
import { Body, Button, ScreenHeader, Shadowed } from '@/components/ui';
import { decks } from '@/data/decks';
import { canStartGame, gameModes, hasEnoughCards, playableCards, type GameMode } from '@/game/logic';
import { useT, type StringKey } from '@/i18n';
import { useStore } from '@/store';
import { border, colors, fonts, radius } from '@/theme';

const ROUND_OPTIONS = [1, 2, 3, 4, 5];
const SECOND_OPTIONS = [45, 60, 90];
const MODE_TEXT: Record<GameMode, { name: StringKey; hint: StringKey }> = {
  describe: { name: 'mode.describe', hint: 'mode.describeHint' },
  mime: { name: 'mode.mime', hint: 'mode.mimeHint' },
  oneWord: { name: 'mode.oneWord', hint: 'mode.oneWordHint' },
  hum: { name: 'mode.hum', hint: 'mode.humHint' },
};

export default function DeckScreen() {
  const { t } = useT();
  const deckId = useStore((s) => s.deckId);
  const setDeck = useStore((s) => s.setDeck);
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const startGame = useStore((s) => s.startGame);
  const players = useStore((s) => s.players);
  const teams = useStore((s) => s.teams);
  const playMode = useStore((s) => s.playMode);
  const enoughPlayers = canStartGame(players.length, playMode === 'teams' ? teams : null);
  const deck = decks.find((d) => d.id === deckId);
  const enoughCards = !!deck && hasEnoughCards(deck.cards, settings.mode);
  const canStart = enoughPlayers && enoughCards;

  const start = () => {
    startGame();
    router.replace('/turn');
  };

  return (
    <Screen nav="decks" header={<ScreenHeader title={t('deck.title')} subtitle={t('deck.subtitle')} />}>
      <ScrollView contentContainerStyle={{ gap: 8, paddingBottom: 12 }} style={{ flex: 1 }}>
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
          // Locked decks, and decks with too few cards for the mode, can't be picked.
          const off = d.locked || !hasEnoughCards(d.cards, settings.mode);
          return (
            <Shadowed key={d.id} style={off && { boxShadow: 'none' }}>
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected, disabled: off }}
                accessibilityHint={d.locked ? t('deck.lockedLabel') : undefined}
                disabled={off}
                onPress={() => setDeck(d.id)}
                style={[styles.deck, selected && !off && styles.deckOn, off && styles.deckLocked]}>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.deckName}>{t(d.nameKey)}</Text>
                  <Text style={styles.deckMeta}>
                    {d.locked
                      ? t('deck.locked')
                      : off
                        ? t('deck.fewCards')
                        : t('deck.cards', { count: playableCards(d.cards, settings.mode).length })}
                  </Text>
                </View>
                {d.locked && (
                  <View style={styles.lock}>
                    <Svg width={15} height={15} viewBox="0 0 24 24" fill="none">
                      <Rect x={5} y={11} width={14} height={10} rx={2} stroke={colors.textMuted} strokeWidth={2.2} />
                      <Path d="M8 11V8a4 4 0 018 0v3" stroke={colors.textMuted} strokeWidth={2.2} strokeLinecap="round" />
                    </Svg>
                  </View>
                )}
              </Pressable>
            </Shadowed>
          );
        })}

        <Text style={styles.label}>{t('deck.rounds')}</Text>
        <Body style={{ fontSize: 12, marginTop: -6 }}>{t('deck.roundsHint')}</Body>
        <Options values={ROUND_OPTIONS} value={settings.rounds} onChange={(rounds) => setSettings({ rounds })} />

        <Text style={styles.label}>{t('deck.seconds')}</Text>
        <Options
          values={SECOND_OPTIONS}
          value={settings.turnSeconds}
          onChange={(turnSeconds) => setSettings({ turnSeconds })}
        />
        <Body style={styles.credits}>{t('deck.tmdb')}</Body>
      </ScrollView>
      <Button label={t('deck.start')} onPress={start} disabled={!canStart} style={{ marginTop: 4 }} />
      {!canStart && (
        <Body style={styles.needTwo}>
          {!enoughCards ? t('deck.pickDeck') : players.length < 2 ? t('setup.needTwo') : t('setup.needTeams')}
        </Body>
      )}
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
  credits: { fontSize: 11, lineHeight: 15, textAlign: 'center', marginTop: 10, opacity: 0.8 },
  deck: {
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  deckOn: { backgroundColor: colors.yellow, borderColor: colors.lilac },
  deckLocked: { backgroundColor: colors.cardSoft, borderColor: colors.line },
  lock: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deckName: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  deckMeta: { fontFamily: fonts.medium, fontSize: 11, color: colors.inkMuted },
  label: { fontFamily: fonts.bold, fontSize: 13, color: colors.text, marginTop: 8 },
  options: { flexDirection: 'row', gap: 8 },
  option: {
    flex: 1,
    minHeight: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionOn: { backgroundColor: colors.cyan, borderColor: colors.lilac },
  optionText: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  modes: { gap: 6 },
  mode: {
    minHeight: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.cardBorder,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 1,
    justifyContent: 'center',
  },
  modeName: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  modeHint: { fontFamily: fonts.body, fontSize: 11, color: colors.textMuted },
  needTwo: { textAlign: 'center', fontSize: 12, marginTop: 8 },
});
