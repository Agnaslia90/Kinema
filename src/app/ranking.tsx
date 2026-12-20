import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Avatar, Body, Button, Screen, Shadowed, Title } from '@/components/ui';
import { awards, isInProgress, podium, ranking } from '@/game/logic';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { border, colors, fonts, radius } from '@/theme';

// Step looks by place: tied players share a step.
const STEPS = {
  1: { height: 136, bar: colors.yellow, text: colors.ink },
  2: { height: 100, bar: colors.card, text: colors.ink },
  3: { height: 72, bar: colors.pink, text: colors.onAccent },
} as const;

export default function RankingScreen() {
  const { t } = useT();
  const current = useStore((s) => s.game);
  const lastGame = useStore((s) => s.lastGame);
  const startGame = useStore((s) => s.startGame);
  const clearGame = useStore((s) => s.clearGame);
  const live = isInProgress(current);
  const game = current ?? lastGame;

  if (!game) {
    return (
      <Screen nav="ranking">
        <View style={styles.empty}>
          <Title style={{ textAlign: 'center' }}>{t('rank.emptyTitle')}</Title>
          <Body style={{ textAlign: 'center' }}>{t('rank.emptyBody')}</Body>
        </View>
      </Screen>
    );
  }

  const rows = ranking(game);
  const a = live ? {} : awards(game);
  const nameOf = (id: string) => game.players.find((p) => p.id === id)?.name ?? '';
  const top = podium(rows);
  const rest = rows.slice(3);

  const awardCards = [
    a.streak && { title: t('rank.streak'), who: nameOf(a.streak.playerId), detail: t('rank.streakDetail', { count: a.streak.count }), color: colors.cyan },
    a.fastest && { title: t('rank.fastest'), who: nameOf(a.fastest.playerId), detail: t('rank.fastestDetail', { seconds: Math.max(1, Math.round(a.fastest.ms / 1000)) }), color: colors.yellow },
    a.passes && { title: t('rank.passes'), who: nameOf(a.passes.playerId), detail: t('rank.passesDetail', { count: a.passes.count }), color: colors.lilac },
  ].filter((x) => !!x);

  const rematch = () => {
    startGame();
    router.replace('/turn');
  };
  const newGame = () => {
    clearGame();
    router.dismissTo('/');
  };
  const heading = live ? t('rank.live') : current ? t('rank.over') : t('rank.last');

  return (
    <Screen nav="ranking">
      <Text style={styles.over}>{heading}</Text>
      <Title style={{ textAlign: 'center', fontSize: 24 }}>{live ? t('rank.liveTitle') : t('rank.title')}</Title>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 18, paddingVertical: 16 }}>
        <View style={styles.podium}>
          {top.map((col, i) =>
            col ? (
              <View key={col.row.player.id} style={styles.podiumCol}>
                <Avatar name={col.row.player.name} color={col.row.player.color} size={col.step === 1 ? 56 : 46} />
                <Text style={styles.podiumName} numberOfLines={1}>{col.row.player.name}</Text>
                <Text style={styles.points}>{t('rank.points', { points: col.row.points })}</Text>
                <Shadowed offset={4} borderRadius={12} style={{ alignSelf: 'stretch' }}>
                  <View style={[styles.bar, { height: STEPS[col.step].height, backgroundColor: STEPS[col.step].bar }]}>
                    <Text style={[styles.barText, { color: STEPS[col.step].text }]}>{col.row.place}</Text>
                  </View>
                </Shadowed>
              </View>
            ) : (
              <View key={`empty-${i}`} style={styles.podiumCol} />
            ),
          )}
        </View>

        {rest.map((row) => (
          <View key={row.player.id} style={styles.restRow}>
            <Text style={styles.restPlace}>{row.place}</Text>
            <Avatar name={row.player.name} color={row.player.color} size={32} />
            <Text style={styles.restName} numberOfLines={1}>{row.player.name}</Text>
            <Text style={styles.restPoints}>{t('rank.points', { points: row.points })}</Text>
          </View>
        ))}

        {awardCards.length > 0 && (
          <View style={{ gap: 10 }}>
            <Text style={styles.awardsLabel}>{t('rank.awards')}</Text>
            <View style={styles.awards}>
              {awardCards.map((c) => (
                <Shadowed key={c.title} offset={3} borderRadius={12} style={{ flex: 1 }}>
                  <View style={[styles.award, { backgroundColor: c.color }]}>
                    <Text style={styles.awardTitle}>{c.title}</Text>
                    <Text style={styles.awardWho} numberOfLines={1}>{c.who}</Text>
                    <Text style={styles.awardDetail}>{c.detail}</Text>
                  </View>
                </Shadowed>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {live ? (
        <Button label={t('rank.backToGame')} onPress={() => router.back()} />
      ) : (
        <View style={{ flexDirection: 'row', gap: 14 }}>
          <Button label={t('rank.newGame')} variant="secondary" onPress={newGame} style={{ flex: 1 }} />
          <Button label={t('rank.rematch')} onPress={rematch} style={{ flex: 1 }} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, justifyContent: 'center', gap: 10, paddingHorizontal: 12 },
  over: { fontFamily: fonts.bold, fontSize: 14, letterSpacing: 1.4, color: colors.text, textAlign: 'center', marginTop: 4 },
  podium: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  podiumCol: { flex: 1, alignItems: 'center', gap: 4 },
  podiumName: { fontFamily: fonts.bold, fontSize: 15, color: colors.text, maxWidth: '100%' },
  points: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted, marginBottom: 4 },
  bar: {
    borderWidth: border,
    borderColor: colors.ink,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    alignItems: 'center',
    paddingTop: 10,
  },
  barText: { fontFamily: fonts.display, fontSize: 28 },
  restRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.ink,
    borderRadius: radius.sm + 2,
    paddingVertical: 6,
    paddingLeft: 10,
    paddingRight: 14,
  },
  restPlace: { width: 22, textAlign: 'center', fontFamily: fonts.display, fontSize: 15, color: colors.ink },
  restName: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  restPoints: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  awardsLabel: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  awards: { flexDirection: 'row', gap: 8 },
  award: { borderWidth: border, borderColor: colors.ink, borderRadius: 12, padding: 10, gap: 2, flexGrow: 1 },
  awardTitle: { fontFamily: fonts.medium, fontSize: 12, color: colors.ink },
  awardWho: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  awardDetail: { fontFamily: fonts.bold, fontSize: 12, color: colors.ink },
});
