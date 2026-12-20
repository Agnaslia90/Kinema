import { Redirect, router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { Avatar, Body, Button, Card, Chip } from '@/components/ui';
import { currentDescriberId, currentRound, upcomingDescriberIds, type GameMode } from '@/game/logic';
import { useHardwareBack } from '@/hooks/use-hardware-back';
import { useT, type StringKey } from '@/i18n';
import { useStore } from '@/store';
import { colors, fonts, radius } from '@/theme';

const MODE_CHIP: Record<GameMode, StringKey> = {
  describe: 'turn.mode',
  mime: 'turn.modeMime',
  oneWord: 'turn.modeOneWord',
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

  const ready = () => {
    startTurn();
    router.replace('/play');
  };

  return (
    <Screen nav={null}>
      <View style={styles.top}>
        <Text style={styles.round}>
          {t('turn.round', { round: currentRound(game), rounds: game.settings.rounds })}
        </Text>
        <Chip label={t(MODE_CHIP[game.settings.mode])} />
      </View>

      <Card style={{ flex: 1, marginVertical: 16 }}>
        <View style={styles.center}>
          <Text style={styles.itsTurn}>{t('turn.itsTurn')}</Text>
          <View style={styles.bigAvatar}>
            <View style={styles.bigAvatarShadow} />
            <Avatar name={describer.name} color={describer.color} size={120} />
          </View>
          <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit>
            {describer.name}
          </Text>
          <Body style={styles.hint}>{t('turn.passPhone', { name: describer.name })}</Body>
        </View>
      </Card>

      {next.length > 0 && (
        <View style={{ gap: 8, marginBottom: 14 }}>
          <Text style={styles.nextLabel}>{t('turn.next')}</Text>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            {next.map((p, i) => (
              <View key={`${p.id}-${i}`} style={styles.nextChip}>
                <Avatar name={p.name} color={p.color} size={28} />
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
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  round: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingVertical: 24, paddingHorizontal: 20 },
  itsTurn: { fontFamily: fonts.display, fontSize: 20, lineHeight: 26, color: colors.pink },
  bigAvatar: { width: 126, height: 126 },
  bigAvatarShadow: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: colors.shadow,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 38,
    lineHeight: 48,
    color: colors.ink,
    maxWidth: '100%',
  },
  hint: { textAlign: 'center', color: colors.inkMuted, maxWidth: 260 },
  nextLabel: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  nextChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.card,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: radius.pill,
    paddingVertical: 3,
    paddingLeft: 3,
    paddingRight: 12,
  },
  nextName: { fontFamily: fonts.medium, fontSize: 13, color: colors.ink },
});
