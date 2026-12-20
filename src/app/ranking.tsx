import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Avatar, Body, Button, ScreenHeader, Shadowed, Title } from '@/components/ui';
import { awards, isInProgress, isLeader, ranking } from '@/game/logic';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { border, colors, fonts, radius } from '@/theme';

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
      <ScreenHeader
        title={live ? t('rank.liveTitle') : t('rank.title')}
        top={<Text style={styles.over}>{heading}</Text>}
        center
      />

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 18, paddingBottom: 16 }}>
        <View style={{ gap: 10 }}>
          {rows.map((row) => {
            const leader = isLeader(row);
            return (
              <Shadowed key={row.player.id} offset={leader ? 4 : 3} borderRadius={radius.md}>
                <View style={[styles.row, leader && styles.rowLeader]}>
                  <View style={[styles.place, leader && styles.placeLeader]}>
                    <Text style={styles.placeText}>{row.place}</Text>
                  </View>
                  <Avatar name={row.player.name} color={row.player.color} size={40} />
                  <Text style={styles.name} numberOfLines={1}>
                    {row.player.name}
                  </Text>
                  <Text style={styles.points}>{t('rank.points', { points: row.points })}</Text>
                </View>
              </Shadowed>
            );
          })}
        </View>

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
  over: { fontFamily: fonts.bold, fontSize: 14, letterSpacing: 1.4, color: colors.text },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.ink,
    borderRadius: radius.md,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  rowLeader: { backgroundColor: colors.yellow },
  place: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: colors.ink,
    backgroundColor: colors.cardSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeLeader: { backgroundColor: colors.card },
  placeText: { fontFamily: fonts.display, fontSize: 14, lineHeight: 18, color: colors.ink },
  name: { flex: 1, fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  points: { fontFamily: fonts.bold, fontSize: 16, color: colors.ink },
  awardsLabel: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  awards: { flexDirection: 'row', gap: 8 },
  award: { borderWidth: border, borderColor: colors.ink, borderRadius: 12, padding: 10, gap: 2, flexGrow: 1 },
  awardTitle: { fontFamily: fonts.medium, fontSize: 12, color: colors.ink },
  awardWho: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  awardDetail: { fontFamily: fonts.bold, fontSize: 12, color: colors.ink },
});
