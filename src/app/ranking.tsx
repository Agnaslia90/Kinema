import { Redirect, router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Avatar, Button, Screen, Shadowed, Title } from '@/components/ui';
import { awards, ranking, type RankingRow } from '@/game/logic';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { border, colors, fonts, radius } from '@/theme';

const PODIUM = [
  { place: 2, height: 100, bar: colors.card, text: colors.ink },
  { place: 1, height: 136, bar: colors.yellow, text: colors.ink },
  { place: 3, height: 72, bar: colors.pink, text: colors.text },
];

export default function RankingScreen() {
  const { t } = useT();
  const game = useStore((s) => s.game);
  const startGame = useStore((s) => s.startGame);
  const clearGame = useStore((s) => s.clearGame);
  if (!game) return <Redirect href="/" />;

  const rows = ranking(game);
  const a = awards(game);
  const nameOf = (id: string) => game.players.find((p) => p.id === id)?.name ?? '';
  // Podium slots by position (1st, 2nd, 3rd); ties keep their shared place number.
  const top: (RankingRow | undefined)[] = [rows[1], rows[0], rows[2]];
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
    router.replace('/');
  };

  return (
    <Screen>
      <Text style={styles.over}>{t('rank.over')}</Text>
      <Title style={{ textAlign: 'center', fontSize: 28 }}>{t('rank.title')}</Title>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 18, paddingVertical: 16 }}>
        <View style={styles.podium}>
          {top.map((row, i) =>
            row ? (
              <View key={row.player.id} style={styles.podiumCol}>
                <Avatar name={row.player.name} color={row.player.color} size={i === 1 ? 62 : 50} />
                <Text style={styles.podiumName} numberOfLines={1}>{row.player.name}</Text>
                <Text style={styles.points}>{t('rank.points', { points: row.points })}</Text>
                <Shadowed offset={4} borderRadius={12} style={{ alignSelf: 'stretch' }}>
                  <View style={[styles.bar, { height: PODIUM[i].height, backgroundColor: PODIUM[i].bar }]}>
                    <Text style={[styles.barText, { color: PODIUM[i].text }]}>{row.place}</Text>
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

      <View style={{ flexDirection: 'row', gap: 14 }}>
        <Button label={t('rank.newGame')} variant="secondary" onPress={newGame} style={{ flex: 1 }} />
        <Button label={t('rank.rematch')} onPress={rematch} style={{ flex: 1 }} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
    paddingTop: 8,
  },
  barText: { fontFamily: fonts.bold, fontSize: 30 },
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
  restPlace: { width: 20, textAlign: 'center', fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  restName: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.ink },
  restPoints: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  awardsLabel: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  awards: { flexDirection: 'row', gap: 8 },
  award: { borderWidth: border, borderColor: colors.ink, borderRadius: 12, padding: 10, gap: 2, flexGrow: 1 },
  awardTitle: { fontFamily: fonts.medium, fontSize: 12, color: colors.ink },
  awardWho: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
  awardDetail: { fontFamily: fonts.bold, fontSize: 12, color: colors.ink },
});
