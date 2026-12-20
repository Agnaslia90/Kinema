import { Redirect, router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Avatar, Button, Card, ScreenHeader } from '@/components/ui';
import { cardsById } from '@/data/classics';
import { ranking, teamOf, teamRanking, turnEvents } from '@/game/logic';
import { useHardwareBack } from '@/hooks/use-hardware-back';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { colors, fonts, teamColors } from '@/theme';

export default function TurnEndScreen() {
  const { t, lang } = useT();
  const game = useStore((s) => s.game);
  useHardwareBack();
  if (!game || game.turn === 0) return <Redirect href="/" />;

  const lastTurn = game.turn - 1;
  const events = turnEvents(game, lastTurn);
  const describer = game.players.find((p) => p.id === events[0]?.describerId)
    ?? game.players.find((p) => p.id === game.order[lastTurn % game.order.length])!;
  const guessed = events.filter((e) => e.result === 'correct');
  const passed = events.filter((e) => e.result === 'pass');
  const team = teamOf(game, describer.id);
  const nameOf = (id?: string) => game.players.find((p) => p.id === id)?.name ?? '';

  const next = () => router.replace(game.finished ? '/ranking' : '/turn');

  return (
    <Screen
      nav={null}
      header={
        <View style={styles.who}>
          <ScreenHeader title={t('end.timeUp')} center />
          <Avatar name={describer.name} color={describer.color} size={40} outlined />
          <Text style={styles.summary}>
            {team === null
              ? t('end.summary', { name: describer.name, count: guessed.length })
              : t('end.teamSummary', { name: describer.name, count: guessed.length, team: t('team.name', { n: team + 1 }) })}
          </Text>
        </View>
      }>
      <Card style={{ flex: 1, marginBottom: 14 }}>
        <ScrollView contentContainerStyle={{ padding: 18, gap: 6 }}>
          <Text style={styles.section}>{t('end.guessed')}</Text>
          {guessed.length === 0 && <Text style={styles.item}>{t('end.none')}</Text>}
          {guessed.map((e, i) => (
            <Text key={`${e.cardId}-${i}`} style={styles.item}>
              ✓ {cardsById[e.cardId].title[lang]}
              {e.guesserId && <Text style={styles.by}>  ·  {nameOf(e.guesserId)}</Text>}
            </Text>
          ))}
          <Text style={[styles.section, { marginTop: 12 }]}>{t('end.passed')}</Text>
          {passed.length === 0 && <Text style={styles.item}>{t('end.none')}</Text>}
          {passed.map((e, i) => (
            <Text key={`${e.cardId}-${i}`} style={[styles.item, { color: colors.inkMuted }]}>
              × {cardsById[e.cardId].title[lang]}
            </Text>
          ))}
          <Text style={[styles.section, { marginTop: 12 }]}>{t('end.scores')}</Text>
          {teamRanking(game).map((row) => (
            <View key={row.team} style={styles.scoreRow}>
              <Text style={styles.scorePlace}>{row.place}</Text>
              <View style={[styles.teamDot, { backgroundColor: teamColors[row.team] }]} />
              <Text style={styles.scoreName} numberOfLines={1}>
                {t('team.name', { n: row.team + 1 })}
                <Text style={styles.by}>  ·  {row.playerIds.map(nameOf).join(', ')}</Text>
              </Text>
              <Text style={styles.scorePoints}>{t('rank.points', { points: row.points })}</Text>
            </View>
          ))}
          {!game.teams && ranking(game).map((row) => (
            <View key={row.player.id} style={styles.scoreRow}>
              <Text style={styles.scorePlace}>{row.place}</Text>
              <Avatar name={row.player.name} color={row.player.color} size={24} />
              <Text style={styles.scoreName} numberOfLines={1}>{row.player.name}</Text>
              <Text style={styles.scorePoints}>{t('rank.points', { points: row.points })}</Text>
            </View>
          ))}
        </ScrollView>
      </Card>

      <Button label={game.finished ? t('end.results') : t('end.next')} onPress={next} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  who: { alignItems: 'center', gap: 8 },
  summary: { fontFamily: fonts.bold, fontSize: 13, color: colors.onBandMuted, textAlign: 'center' },
  section: { fontFamily: fonts.display, fontSize: 15, lineHeight: 20, color: colors.pink },
  item: { fontFamily: fonts.medium, fontSize: 13, color: colors.ink },
  by: { fontFamily: fonts.body, fontSize: 12, color: colors.textMuted },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  scorePlace: { width: 16, textAlign: 'center', fontFamily: fonts.display, fontSize: 13, color: colors.ink },
  scoreName: { flex: 1, fontFamily: fonts.medium, fontSize: 13, color: colors.ink },
  teamDot: { width: 24, height: 24, borderRadius: 12 },
  scorePoints: { fontFamily: fonts.bold, fontSize: 13, color: colors.ink },
});
