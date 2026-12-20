import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { Redirect, router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Poster, posterUrl } from '@/components/poster';
import { Screen } from '@/components/screen';
import { Avatar, Body, Button, Card, Sheet, Title } from '@/components/ui';
import { cardsById, deckOfCard } from '@/data/decks';
import { autoGuesserId, currentDescriberId, guesserIds, teamOf, turnEvents, type GameMode } from '@/game/logic';
import { useHardwareBack } from '@/hooks/use-hardware-back';
import { useT, type StringKey } from '@/i18n';
import { useStore } from '@/store';
import { colors, fonts, radius } from '@/theme';

const WORD_COLORS = [colors.cyan, colors.yellow, colors.pink, colors.lilac];
const RING = 2 * Math.PI * 26;
const TIME_UP_MS = 1600;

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
  hum: {
    title: 'play.humTitle',
    rule: 'play.humRule',
    icon: 'M9 18V5l12-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zM21 16a3 3 0 11-6 0 3 3 0 016 0z',
  },
};

/** Long single words (e.g. "Supercalifragilístico") get a smaller size so they don't break mid-word. */
function wordFontSize(word: string) {
  const longest = Math.max(...word.split(' ').map((part) => part.length));
  if (longest > 17) return 11;
  if (longest > 13) return 12.5;
  return 14;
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
  const [timeUp, setTimeUp] = useState(false);
  const player = useAudioPlayer(require('@/assets/sounds/time-up.wav'));
  const beep = useRef(player);
  useEffect(() => {
    beep.current = player;
  }, [player]);
  // Time already played before the current run, and when the current run began.
  const clock = useRef({ played: 0, runningSince: null as number | null, pausedAt: 0 });

  useEffect(() => {
    const total = useStore.getState().game?.settings.turnSeconds ?? 60;
    clock.current.runningSince = Date.now();
    let timeUpTimer: ReturnType<typeof setTimeout> | undefined;
    const id = setInterval(() => {
      const { played, runningSince } = clock.current;
      const elapsed = played + (runningSince === null ? 0 : Date.now() - runningSince);
      const remaining = Math.max(0, total - Math.floor(elapsed / 1000));
      setLeft(remaining);
      if (remaining === 0 && !ended.current) {
        ended.current = true;
        clearInterval(id);
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
        beep.current.seekTo(0);
        beep.current.play();
        // Shows "Time's up!" for a moment before the turn summary.
        setTimeUp(true);
        timeUpTimer = setTimeout(() => {
          useStore.getState().finishTurn();
          router.replace('/turn-end');
        }, TIME_UP_MS);
      }
    }, 250);
    return () => {
      clearInterval(id);
      clearTimeout(timeUpTimer);
    };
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

  // Loads the next posters ahead, so they don't pop in after the card.
  const upcoming = game?.deck.slice(0, 3).join(',') ?? '';
  useEffect(() => {
    const urls = upcoming.split(',').flatMap((id) => posterUrl(id, lang) ?? []);
    if (urls.length) void Image.prefetch(urls).catch(() => {});
  }, [upcoming, lang]);

  if (!game || !game.currentCardId) return <Redirect href="/" />;

  const card = cardsById[game.currentCardId];
  const mode = game.settings.mode;
  const describer = game.players.find((p) => p.id === currentDescriberId(game))!;
  const team = teamOf(game, describer.id);
  const guessers = game.players.filter((p) => guesserIds(game).includes(p.id));
  const events = turnEvents(game, game.turn);
  const nCorrect = events.filter((e) => e.result === 'correct').length;
  const nPassed = events.length - nCorrect;
  const total = game.settings.turnSeconds;
  const deck = deckOfCard(card.id);
  const cardMeta = [deck && t(deck.shortKey), t(`difficulty.${card.difficulty}`)].filter(Boolean).join(' · ');

  const score = (id: string | null) => {
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    correct(id);
    setGuesserId(null);
    setPicking(false);
  };
  // Always active: scores straight away if we know who guessed, else asks.
  // In team play the point is the team's, so nobody is asked.
  const onCorrect = () => {
    if (team !== null) return score(null);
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
    <Screen
      header={
      <View style={styles.top}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          <Avatar name={describer.name} color={describer.color} size={34} outlined />
          <View style={{ flex: 1 }}>
            <Text style={styles.describer} numberOfLines={1}>
              {t('play.describes', { name: describer.name })}
            </Text>
            <Body style={styles.tally}>
              {team !== null && `${t('team.name', { n: team + 1 })} · `}
              {t('play.tally', { correct: nCorrect, passed: nPassed })}
            </Body>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('play.pause')}
          onPress={pause}
          hitSlop={6}
          style={styles.pauseButton}>
          <Svg width={14} height={14} viewBox="0 0 24 24">
            <Path d="M8 5v14M16 5v14" stroke={colors.ink} strokeWidth={3.4} strokeLinecap="round" />
          </Svg>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('play.secondsLeft', { seconds: left })}. ${t('play.end')}`}
          onLongPress={endNow}
          style={styles.timer}>
          <Svg width={52} height={52} viewBox="0 0 52 52" style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
            <Circle cx={26} cy={26} r={21} stroke={colors.cardSoft} strokeWidth={5} fill="none" />
            <Circle
              cx={26}
              cy={26}
              r={21}
              stroke={colors.pink}
              strokeWidth={5}
              fill="none"
              strokeDasharray={`${RING}`}
              strokeDashoffset={RING * (1 - left / total)}
            />
          </Svg>
          <Text style={styles.timerText}>{left}</Text>
        </Pressable>
      </View>
      }>
      <Card style={{ flex: 1, marginBottom: 12 }}>
        <View style={styles.cardBody}>
          <View style={styles.cardTop}>
            <View style={styles.tag}>
              <Text style={styles.tagText}>{t('play.movie')}</Text>
            </View>
            <Text style={styles.meta}>{cardMeta}</Text>
          </View>
          <View style={styles.titleRow}>
            <Poster card={card} width={104} />
            <Text style={styles.movie} adjustsFontSizeToFit numberOfLines={4}>
              {card.title[lang]}
            </Text>
          </View>
          {mode === 'describe' ? (
            <>
              <Text style={styles.forbiddenLabel}>{t('play.forbidden')}</Text>
              <View style={styles.words}>
                {card.forbidden[lang].map((w, i) => (
                  <View key={w} style={styles.wordCell}>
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
                  </View>
                ))}
              </View>
            </>
          ) : (
            <View style={styles.noWords}>
              <Svg width={44} height={44} viewBox="0 0 24 24" fill="none">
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

      {team === null && (
        <>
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
            <Avatar name={p.name} color={p.color} size={40} selected={guesserId === p.id} />
          </Pressable>
        ))}
      </View>
        </>
      )}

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
              <Avatar name={p.name} color={p.color} size={56} />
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
      <Modal visible={timeUp} transparent animationType="none" statusBarTranslucent>
        <View style={styles.timeUpBackdrop} accessibilityLiveRegion="assertive">
          <View style={styles.timeUpCard}>
            <Svg width={44} height={44} viewBox="0 0 24 24" fill="none">
              <Path
                d="M12 21a8 8 0 100-16 8 8 0 000 16zM12 9v4l2.5 2M10 2h4M18.5 5.5l1.5-1.5"
                stroke={colors.ink}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
            <Text style={styles.timeUpText}>{t('end.timeUp')}</Text>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  timeUpBackdrop: { flex: 1, backgroundColor: 'rgba(18, 14, 42, 0.55)', alignItems: 'center', justifyContent: 'center' },
  timeUpCard: {
    backgroundColor: colors.yellow,
    borderRadius: radius.lg,
    paddingVertical: 28,
    paddingHorizontal: 40,
    alignItems: 'center',
    gap: 10,
    transform: [{ rotate: '-3deg' }],
  },
  timeUpText: { fontFamily: fonts.display, fontSize: 38, lineHeight: 46, color: colors.ink },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  describer: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  tally: { fontSize: 12, color: colors.onBandMuted },
  timer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerText: { fontFamily: fonts.display, fontSize: 17, lineHeight: 22, color: colors.ink, includeFontPadding: false },
  cardBody: { flex: 1, paddingVertical: 18, paddingHorizontal: 18, gap: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tag: { backgroundColor: colors.lilacSoft, borderRadius: 7, paddingHorizontal: 8, paddingVertical: 2 },
  tagText: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 16, color: colors.ink },
  meta: { fontFamily: fonts.medium, fontSize: 11, color: colors.textMuted, flexShrink: 1, textAlign: 'right' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  movie: {
    flex: 1,
    fontFamily: fonts.display,
    fontSize: 24,
    lineHeight: 30,
    color: colors.ink,
  },
  noWords: { alignItems: 'center', gap: 6, paddingVertical: 12 },
  noWordsTitle: { fontFamily: fonts.display, fontSize: 18, lineHeight: 24, color: colors.ink },
  forbiddenLabel: { fontFamily: fonts.bold, fontSize: 12, color: colors.ink, marginTop: 4 },
  words: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, columnGap: 8 },
  wordCell: { width: '48%', flexGrow: 1 },
  word: {
    borderRadius: 12,
    paddingVertical: 9,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    // Fills the cell so both chips in a row match; minHeight keeps it from collapsing.
    flex: 1,
    minHeight: 40,
  },
  wordText: { fontFamily: fonts.bold, color: colors.ink, textAlign: 'center' },
  rule: { borderRadius: 12, backgroundColor: colors.bg, padding: 10 },
  ruleText: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
  whoLabel: { fontFamily: fonts.bold, fontSize: 12, color: colors.text, marginBottom: 6 },
  guessers: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, marginBottom: 10, marginLeft: -6 },
  actions: { flexDirection: 'row', gap: 10 },
  pauseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 253, 248, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetTitle: { color: colors.ink, fontSize: 20, lineHeight: 26, textAlign: 'center' },
  sheetGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 14 },
  sheetOption: { width: 76, alignItems: 'center', gap: 6, paddingVertical: 4 },
  sheetName: { fontFamily: fonts.bold, fontSize: 13, color: colors.ink, maxWidth: '100%' },
});
