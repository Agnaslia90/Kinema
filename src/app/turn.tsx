import * as Speech from 'expo-speech';
import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Avatar, Body, Button, Card, Chip, Screen } from '@/components/ui';
import { currentDescriberId, currentRound, upcomingDescriberIds } from '@/game/logic';
import { speechLanguage, useT } from '@/i18n';
import { useStore } from '@/store';
import { border, colors, fonts, radius } from '@/theme';

export default function TurnScreen() {
  const { t, lang } = useT();
  const game = useStore((s) => s.game);
  const startTurn = useStore((s) => s.startTurn);

  const describer = game?.players.find((p) => p.id === currentDescriberId(game));

  const announce = () => {
    if (!describer) return;
    Speech.stop();
    Speech.speak(t('turn.speech', { name: describer.name }), { language: speechLanguage[lang] });
  };

  // Stop talking if the player leaves the screen mid-sentence.
  useEffect(() => () => void Speech.stop(), []);

  if (!game || !describer) return <Redirect href="/" />;

  const next = upcomingDescriberIds(game, 3)
    .map((id) => game.players.find((p) => p.id === id))
    .filter((p) => p !== undefined);

  const ready = () => {
    Speech.stop();
    startTurn();
    router.replace('/play');
  };

  return (
    <Screen decor="b" nav={null}>
      <View style={styles.top}>
        <Text style={styles.round}>
          {t('turn.round', { round: currentRound(game), rounds: game.settings.rounds })}
        </Text>
        <Chip label={t('turn.mode')} />
      </View>

      <Card style={{ flex: 1, marginVertical: 16 }}>
        <View style={styles.stripes}>
          {[colors.cyan, colors.yellow, colors.pink, colors.lilac].map((c) => (
            <View key={c} style={{ flex: 1, backgroundColor: c }} />
          ))}
        </View>
        <View style={styles.center}>
          <Text style={styles.itsTurn}>{t('turn.itsTurn')}</Text>
          <View style={styles.bigAvatar}>
            <View style={styles.bigAvatarShadow} />
            <Avatar name={describer.name} color={describer.color} size={150} />
          </View>
          <Text style={styles.name} numberOfLines={1} adjustsFontSizeToFit>
            {describer.name}
          </Text>
          <Body style={styles.hint}>{t('turn.passPhone', { name: describer.name })}</Body>
          <Pressable accessibilityRole="button" onPress={announce} style={styles.speak}>
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <Path d="M11 5L6 9H3v6h3l5 4V5z" stroke={colors.ink} strokeWidth={2.4} strokeLinejoin="round" />
              <Path d="M15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13" stroke={colors.ink} strokeWidth={2.4} strokeLinecap="round" />
            </Svg>
            <Text style={styles.speakText}>{t('turn.announce')}</Text>
          </Pressable>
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
  stripes: { flexDirection: 'row', height: 16, borderBottomWidth: border, borderBottomColor: colors.ink },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingVertical: 24, paddingHorizontal: 20 },
  itsTurn: { fontFamily: fonts.display, fontSize: 20, color: colors.pink },
  bigAvatar: { width: 156, height: 156 },
  bigAvatarShadow: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: colors.cyan,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 46,
    lineHeight: 52,
    color: colors.ink,
    maxWidth: '100%',
    transform: [{ rotate: '-2deg' }],
  },
  hint: { textAlign: 'center', color: colors.inkMuted, maxWidth: 260 },
  speak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 16,
    borderWidth: border,
    borderColor: colors.ink,
    borderRadius: 12,
    backgroundColor: colors.cardSoft,
  },
  speakText: { fontFamily: fonts.bold, fontSize: 15, color: colors.ink },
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
