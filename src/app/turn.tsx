import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Avatar, Body, Button, Card, Chip } from '@/components/ui';
import { currentDescriberId, currentRound, teamOf, upcomingDescriberIds, type GameMode } from '@/game/logic';
import { useHardwareBack } from '@/hooks/use-hardware-back';
import { useT, type StringKey } from '@/i18n';
import { useStore } from '@/store';
import { border, colors, fonts, radius, teamColors } from '@/theme';

const MODE_CHIP: Record<GameMode, StringKey> = {
  describe: 'turn.mode',
  mime: 'turn.modeMime',
  oneWord: 'turn.modeOneWord',
  hum: 'turn.modeHum',
};

export default function TurnScreen() {
  const { t } = useT();
  const game = useStore((s) => s.game);
  const startTurn = useStore((s) => s.startTurn);
  useHardwareBack();

  const describer = game?.players.find((p) => p.id === currentDescriberId(game));

  if (!game || !describer) return <Redirect href="/" />;

  const next = upcomingDescriberIds(game, 3)
    .map((id) => game.players.find((p) => p.id === id))
    .filter((p) => p !== undefined);

  const team = teamOf(game, describer.id);

  const ready = () => {
    startTurn();
    router.replace('/play');
  };

  return (
    <Screen
      nav={null}
      header={
        <View style={styles.top}>
          <Text style={styles.round}>
            {t('turn.round', { round: currentRound(game), rounds: game.settings.rounds })}
          </Text>
          <Chip label={t(MODE_CHIP[game.settings.mode])} />
        </View>
      }>
      <Card style={{ flex: 1, marginBottom: 14 }}>
        <View style={styles.center}>
          <Text style={styles.itsTurn}>{t('turn.itsTurn')}</Text>
          <Avatar name={describer.name} color={describer.color} size={96} />
          <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit>
            {describer.name}
          </Text>
          {team !== null && (
            <View style={[styles.team, { backgroundColor: teamColors[team] }]}>
              <Text style={styles.teamText}>{t('team.name', { n: team + 1 })}</Text>
            </View>
          )}
          <Body style={styles.hint}>{t('turn.passPhone', { name: describer.name })}</Body>
        </View>
      </Card>

      {next.length > 0 && (
        <View style={{ gap: 6, marginBottom: 12 }}>
          <Text style={styles.nextLabel}>{t('turn.next')}</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {next.map((p, i) => (
              <View key={`${p.id}-${i}`} style={styles.nextChip}>
                <Avatar name={p.name} color={p.color} size={24} />
                <Text style={styles.nextName}>{p.name}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <Button label={t('turn.ready')} onPress={ready} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 40 },
  round: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, color: colors.ink },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 20, paddingHorizontal: 20 },
  itsTurn: { fontFamily: fonts.display, fontSize: 17, lineHeight: 22, color: colors.pink },
  name: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 38,
    color: colors.ink,
    maxWidth: '100%',
  },
  hint: { textAlign: 'center', maxWidth: 240 },
  team: { borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 4, marginTop: -4 },
  teamText: { fontFamily: fonts.bold, fontSize: 12, color: colors.ink },
  nextLabel: { fontFamily: fonts.bold, fontSize: 12, color: colors.text },
  nextChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.cardBorder,
    borderRadius: radius.pill,
    paddingVertical: 3,
    paddingLeft: 3,
    paddingRight: 12,
  },
  nextName: { fontFamily: fonts.medium, fontSize: 12, color: colors.ink },
});
