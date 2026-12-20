import * as Haptics from 'expo-haptics';
import { Redirect, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Screen } from '@/components/screen';
import { Avatar, Body, Button, Card, Shadowed, Sheet, Title } from '@/components/ui';
import { cardsById, deckOfCard } from '@/data/classics';
import { autoGuesserId, currentDescriberId, turnEvents, type GameMode } from '@/game/logic';
import { useHardwareBack } from '@/hooks/use-hardware-back';
import { useT, type StringKey } from '@/i18n';
import { useStore } from '@/store';
import { border, colors, fonts } from '@/theme';

const WORD_COLORS = [colors.cyan, colors.yellow, colors.pink, colors.lilac];
const RING = 2 * Math.PI * 26;

/** What the card shows instead of the forbidden words, for modes without them. */
const NO_WORDS: Record<Exclude<GameMode, 'describe'>, { title: StringKey; rule: StringKey; icon: string }> = {
  mime: {
    title: 'play.mimeTitle',
    rule: 'play.mimeRule',
    icon: 'M8 13V5.5a1.5 1.5 0 013 0V12m0-6.5v-1a1.5 1.5 0 013 0V12m0-5.5a1.5 1.5 0 013 0V12m0-3.5a1.5 1.5 0 013 0V15a7 7 0 01-7 7h-1.2a7 7 0 01-5.6-2.8L3.6 15.4a1.6 1.6 0 012.5-2L8 15',
  },
  oneWord: {
    title: 'play.oneWordTitle',
    rule: 'play.oneWordRule',
    icon: 'M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12zM11 9l2-1v8',
  },
};

/** Long single words (e.g. "Supercalifragilístico") get a smaller size so they don't break mid-word. */
function wordFontSize(word: string) {
  const longest = Math.max(...word.split(' ').map((part) => part.length));
  if (longest > 17) return 12;
  if (longest > 13) return 13.5;
  return 15;
}

export default function PlayScreen() {
  const { t, lang } = useT();
  const game = useStore((s) => s.game);
  const correct = useStore((s) => s.correct);
  const pass = useStore((s) => s.pass);
  const finishTurn = useStore((s) => s.finishTurn);
  const [guesserId, setGuesserId] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [left, setLeft] = useState(game?.settings.turnSeconds ?? 60);
  const [paused, setPaused] = useState(false);
  const ended = useRef(false);
  // Time already played before the current run, and when the current run began.
  const clock = useRef({ played: 0, runningSince: null as number | null, pausedAt: 0 });

  useEffect(() => {
    const total = useStore.getState().game?.settings.turnSeconds ?? 60;
    clock.current.runningSince = Date.now();
    const id = setInterval(() => {
      const { played, runningSince } = clock.current;
      const elapsed = played + (runningSince === null ? 0 : Date.now() - runningSince);
      const remaining = Math.max(0, total - Math.floor(elapsed / 1000));
      setLeft(remaining);
      if (remaining === 0 && !ended.current) {
        ended.current = true;
        clearInterval(id);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        useStore.getState().finishTurn();
        router.replace('/turn-end');
      }
    }, 250);
    return () => clearInterval(id);
  }, []);

  const pause = () => {
    const c = clock.current;
    if (c.runningSince !== null) c.played += Date.now() - c.runningSince;
    c.runningSince = null;
    c.pausedAt = Date.now();
    setPaused(true);
  };
  // Android back opens the pause menu instead of leaving the game.
  useHardwareBack(pause);

  if (!game || !game.currentCardId) return <Redirect href="/" />;

  const card = cardsById[game.currentCardId];
  const mode = game.settings.mode;
  const describer = game.players.find((p) => p.id === currentDescriberId(game))!;
  const guessers = game.players.filter((p) => p.id !== describer.id);
  const events = turnEvents(game, game.turn);
  const nCorrect = events.filter((e) => e.result === 'correct').length;
  const nPassed = events.length - nCorrect;
  const total = game.settings.turnSeconds;
  const deck = deckOfCard(card.id);
  const cardMeta = [deck && t(deck.shortKey), t(`difficulty.${card.difficulty}`)].filter(Boolean).join(' · ');

  const score = (id: string) => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    correct(id);
    setGuesserId(null);
    setPicking(false);
  };
  // Always active: scores straight away if we know who guessed, else asks.
  const onCorrect = () => {
    const id = guesserId ?? autoGuesserId(game);
    if (id) score(id);
    else setPicking(true);
  };
  const onPass = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    pass();
    setGuesserId(null);
  };
  const resume = () => {
    const now = Date.now();
    useStore.getState().resume(now - clock.current.pausedAt);
    clock.current.runningSince = now;
    setPaused(false);
  };
  const leave = () => {
    ended.current = true;
    router.dismissTo('/');
    useStore.getState().clearGame();
  };
  const endNow = () => {
    setPaused(false);
    if (ended.current) return;
    ended.current = true;
    finishTurn();
    router.replace('/turn-end');
  };

  return (
    <Screen>
      <View style={styles.top}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          <Avatar name={describer.name} color={describer.color} size={38} />
          <View style={{ flex: 1 }}>
            <Text style={styles.describer} numberOfLines={1}>
              {t('play.describes', { name: describer.name })}
            </Text>
            <Body style={{ fontSize: 13 }}>{t('play.tally', { correct: nCorrect, passed: nPassed })}</Body>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('play.pause')}
          onPress={pause}
          hitSlop={6}
          style={styles.pauseButton}>
          <Svg width={18} height={18} viewBox="0 0 24 24">
            <Path d="M8 5v14M16 5v14" stroke={colors.ink} strokeWidth={3.2} strokeLinecap="round" />
          </Svg>
        </Pressable>
        <Shadowed offset={3} borderRadius={36}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('play.secondsLeft', { seconds: left })}. ${t('play.end')}`}
          onLongPress={endNow}
          style={styles.timer}>
          <Svg width={66} height={66} viewBox="0 0 66 66" style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
            <Circle cx={33} cy={33} r={26} stroke={colors.cardSoft} strokeWidth={7} fill="none" />
            <Circle
              cx={33}
              cy={33}
              r={26}
              stroke={colors.pink}
              strokeWidth={7}
              fill="none"
              strokeDasharray={`${RING}`}
              strokeDashoffset={RING * (1 - left / total)}
            />
          </Svg>
          <Text style={styles.timerText}>{left}</Text>
        </Pressable>
        </Shadowed>
      </View>

      <Card style={{ flex: 1, marginVertical: 16 }}>
        <View style={styles.cardBody}>
          <View style={styles.cardTop}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{t('play.movie')}</Text>
            </View>
            <Text style={styles.meta}>{cardMeta}</Text>
          </View>
          <View style={{ gap: 6 }}>
            <Text style={styles.movie} adjustsFontSizeToFit numberOfLines={3}>
              {card.title[lang]}
            </Text>
            <Text style={styles.year}>{card.year}</Text>
          </View>
          <Svg width="100%" height={12} viewBox="0 0 300 12" preserveAspectRatio="none">
            <Path
              d={`M0 10${Array.from({ length: 15 }, () => ' l10 -8 l10 8').join('')}`}
              stroke={colors.cyan}
              strokeWidth={3}
              fill="none"
              strokeLinejoin="round"
            />
          </Svg>
          {mode === 'describe' ? (
            <>
              <Text style={styles.forbiddenLabel}>{t('play.forbidden')}</Text>
              <View style={styles.words}>
                {card.forbidden[lang].map((w, i) => (
                  <Shadowed key={w} offset={3} borderRadius={12} style={styles.wordCell}>
                    <View style={[styles.word, { backgroundColor: WORD_COLORS[i] }]}>
                      <Text
                        numberOfLines={2}
                        style={[
                          styles.wordText,
                          { fontSize: wordFontSize(w) },
                          WORD_COLORS[i] === colors.pink && { color: colors.onAccent },
                        ]}>
                        {w}
                      </Text>
                    </View>
                  </Shadowed>
                ))}
              </View>
            </>
          ) : (
            <View style={styles.noWords}>
              <Svg width={56} height={56} viewBox="0 0 24 24" fill="none">
                <Path
                  d={NO_WORDS[mode].icon}
                  stroke={colors.ink}
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
              <Text style={styles.noWordsTitle}>{t(NO_WORDS[mode].title)}</Text>
            </View>
          )}
          <View style={{ flex: 1 }} />
          <View style={styles.rule}>
            <Text style={styles.ruleText}>{mode === 'describe' ? t('play.rule') : t(NO_WORDS[mode].rule)}</Text>
          </View>
        </View>
      </Card>

      <Text style={styles.whoLabel}>{t('play.whoGuessed')}</Text>
      <View style={styles.guessers} accessibilityRole="radiogroup">
        {guessers.map((p) => (
          <Pressable
            key={p.id}
            accessibilityRole="radio"
            accessibilityLabel={p.name}
            accessibilityState={{ selected: guesserId === p.id }}
            onPress={() => setGuesserId(guesserId === p.id ? null : p.id)}
            hitSlop={4}>
            <Avatar name={p.name} color={p.color} size={44} selected={guesserId === p.id} />
          </Pressable>
        ))}
      </View>

      <View style={styles.actions}>
        <Button label={t('play.pass')} variant="secondary" onPress={onPass} style={{ flex: 1 }} />
        <Button label={t('play.correct')} onPress={onCorrect} style={{ flex: 1 }} />
      </View>

      <Sheet visible={picking} onClose={() => setPicking(false)}>
        <Title style={styles.sheetTitle}>{t('play.pickGuesser')}</Title>
        <View style={styles.sheetGrid} accessibilityRole="radiogroup">
          {guessers.map((p) => (
            <Pressable
              key={p.id}
              accessibilityRole="button"
              accessibilityLabel={p.name}
              onPress={() => score(p.id)}
              style={styles.sheetOption}>
              <Avatar name={p.name} color={p.color} size={64} />
              <Text style={styles.sheetName} numberOfLines={1}>
                {p.name}
              </Text>
            </Pressable>
          ))}
        </View>
        <Button label={t('play.cancel')} variant="secondary" onPress={() => setPicking(false)} />
      </Sheet>

      <Sheet visible={paused} onClose={resume}>
        <Title style={styles.sheetTitle}>{t('play.pause')}</Title>
        <Button label={t('play.resume')} onPress={resume} />
        <Button label={t('play.end')} variant="secondary" onPress={endNow} />
        <Button label={t('play.leave')} variant="secondary" onPress={leave} />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  describer: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  timer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerText: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, color: colors.ink, includeFontPadding: false },
  cardBody: { flex: 1, paddingVertical: 24, paddingHorizontal: 22, gap: 16 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tag: {
    backgroundColor: colors.lilac,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  tagText: { fontFamily: fonts.display, fontSize: 13, lineHeight: 18, color: colors.ink },
  meta: { fontFamily: fonts.bold, fontSize: 13, color: colors.inkMuted, flexShrink: 1, textAlign: 'right' },
  year: { fontFamily: fonts.bold, fontSize: 18, color: colors.inkMuted },
  movie: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 38,
    color: colors.ink,
  },
  noWords: { alignItems: 'center', gap: 8, paddingVertical: 12 },
  noWordsTitle: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, color: colors.ink },
  forbiddenLabel: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  words: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 9, columnGap: 9 },
  wordCell: { width: '48%', flexGrow: 1 },
  word: {
    borderWidth: border,
    borderColor: colors.ink,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    // Fills the cell so both chips in a row match; minHeight keeps it from collapsing.
    flex: 1,
    minHeight: 44,
  },
  wordText: { fontFamily: fonts.bold, color: colors.ink, textAlign: 'center' },
  rule: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.ink,
    borderRadius: 12,
    backgroundColor: colors.cardSoft,
    padding: 10,
  },
  ruleText: { fontFamily: fonts.body, fontSize: 14, color: colors.ink },
  whoLabel: { fontFamily: fonts.bold, fontSize: 13, color: colors.text, marginBottom: 10 },
  guessers: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 12, marginLeft: -7 },
  actions: { flexDirection: 'row', gap: 14 },
  pauseButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetTitle: { color: colors.ink, fontSize: 26, textAlign: 'center' },
  sheetGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 16 },
  sheetOption: { width: 84, alignItems: 'center', gap: 6, paddingVertical: 4 },
  sheetName: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink, maxWidth: '100%' },
});

