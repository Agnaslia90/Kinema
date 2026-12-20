import type { ReactNode } from 'react';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Screen } from '@/components/screen';
import { Avatar, Body, Button, ScreenHeader, Shadowed, Title } from '@/components/ui';
import { awards, isInProgress, isLeader, ranking, teamRanking } from '@/game/logic';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { border, colors, fonts, radius, teamColors } from '@/theme';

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
      <Screen nav="ranking" header={<ScreenHeader title={t('nav.ranking')} subtitle={t('rank.subtitle')} />}>
        <View style={styles.empty}>
          <Title style={{ textAlign: 'center' }}>{t('rank.emptyTitle')}</Title>
          <Body style={{ textAlign: 'center' }}>{t('rank.emptyBody')}</Body>
        </View>
      </Screen>
    );
  }

  const nameOf = (id: string) => game.players.find((p) => p.id === id)?.name ?? '';
  // Teams and players are shown with the same row.
  const rows: { key: string; place: number; points: number; name: string; detail?: string; avatar: ReactNode }[] =
    game.teams
      ? teamRanking(game).map((row) => ({
          key: `team-${row.team}`,
          place: row.place,
          points: row.points,
          name: t('team.name', { n: row.team + 1 }),
          detail: row.playerIds.map(nameOf).join(', '),
          avatar: (
            <View style={[styles.teamBadge, { backgroundColor: teamColors[row.team] }]}>
              <Text style={styles.teamBadgeText}>{row.team + 1}</Text>
            </View>
          ),
        }))
      : ranking(game).map((row) => ({
          key: row.player.id,
          place: row.place,
          points: row.points,
          name: row.player.name,
          avatar: <Avatar name={row.player.name} color={row.player.color} size={34} />,
        }));
  const leaders = rows.filter(isLeader);
  const banner =
    leaders.length > 1
      ? t('rank.tie')
      : leaders.length === 1
        ? t(live ? 'rank.leading' : 'rank.won', { name: leaders[0].name })
        : null;
  // Awards are about single players, so team games have none.
  const a = live || game.teams ? {} : awards(game);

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
    <Screen
      nav="ranking"
      header={
        <ScreenHeader
          title={live ? t('rank.liveTitle') : t('rank.title')}
          subtitle={t(game.teams ? 'rank.teamSubtitle' : 'rank.subtitle')}
          top={
            <View style={styles.overPill}>
              <Text style={styles.over}>{heading}</Text>
            </View>
          }
        />
      }>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 16, paddingBottom: 14 }}>
        {banner && (
          <View style={styles.banner}>
            <View style={styles.bannerBadge}>
              <Text style={styles.bannerBadgeText}>1º</Text>
            </View>
            <Text style={styles.bannerText}>{banner}</Text>
          </View>
        )}
        <View style={{ gap: 8 }}>
          {rows.map((row) => {
            const leader = isLeader(row);
            return (
              <Shadowed key={row.key}>
                <View style={styles.row}>
                  <View style={styles.place}>
                    <Text style={styles.placeText}>{row.place}</Text>
                  </View>
                  {row.avatar}
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name} numberOfLines={1}>
                      {row.name}
                    </Text>
                    <Text style={styles.points} numberOfLines={1}>
                      {t('rank.points', { points: row.points })}
                      {row.detail && ` · ${row.detail}`}
                    </Text>
                  </View>
                  {leader && (
                    <View style={styles.crown}>
                      <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" style={{ transform: [{ rotate: '-45deg' }] }}>
                        <Path
                          d="M4 18h16M5 15l-1-9 5 4 3-6 3 6 5-4-1 9z"
                          stroke={colors.ink}
                          strokeWidth={2}
                          strokeLinejoin="round"
                        />
                      </Svg>
                    </View>
                  )}
                </View>
              </Shadowed>
            );
          })}
        </View>

        {awardCards.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text style={styles.awardsLabel}>{t('rank.awards')}</Text>
            <View style={styles.awards}>
              {awardCards.map((c) => (
                <Shadowed key={c.title} borderRadius={12} style={{ flex: 1 }}>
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
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button label={t('rank.newGame')} variant="secondary" onPress={newGame} style={{ flex: 1 }} />
          <Button label={t('rank.rematch')} onPress={rematch} style={{ flex: 1 }} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { flex: 1, justifyContent: 'center', gap: 8, paddingHorizontal: 12 },
  overPill: { backgroundColor: 'rgba(255, 253, 248, 0.35)', borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 4 },
  over: { fontFamily: fonts.bold, fontSize: 11, letterSpacing: 1.2, color: colors.ink },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.orange,
    borderRadius: radius.md,
    padding: 10,
  },
  bannerBadge: {
    backgroundColor: 'rgba(255, 253, 248, 0.4)',
    borderRadius: radius.sm,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  bannerBadgeText: { fontFamily: fonts.display, fontSize: 17, lineHeight: 24, color: colors.ink },
  bannerText: { flex: 1, fontFamily: fonts.bold, fontSize: 13, color: colors.ink },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  place: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: border,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeText: { fontFamily: fonts.bold, fontSize: 11, color: colors.textMuted },
  name: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  points: { fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted },
  teamBadge: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  teamBadgeText: { fontFamily: fonts.display, fontSize: 15, lineHeight: 20, color: colors.ink },
  crown: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: colors.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '45deg' }],
  },
  awardsLabel: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  awards: { flexDirection: 'row', gap: 8 },
  award: { borderRadius: 12, padding: 10, gap: 2, flexGrow: 1 },
  awardTitle: { fontFamily: fonts.medium, fontSize: 11, color: colors.ink },
  awardWho: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  awardDetail: { fontFamily: fonts.bold, fontSize: 11, color: colors.ink },
});
