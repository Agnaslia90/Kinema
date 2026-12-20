import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Screen } from '@/components/screen';
import { Avatar, Body, Button, ScreenHeader, Shadowed } from '@/components/ui';
import { canStartGame, type Player } from '@/game/logic';
import { useT, type Lang } from '@/i18n';
import { useStore } from '@/store';
import { border, colors, fonts, radius, shadow, teamColors } from '@/theme';

export default function PlayersScreen() {
  const { t, lang } = useT();
  const players = useStore((s) => s.players);
  const addPlayer = useStore((s) => s.addPlayer);
  const removePlayer = useStore((s) => s.removePlayer);
  const cycleColor = useStore((s) => s.cyclePlayerColor);
  const setLang = useStore((s) => s.setLang);
  const playMode = useStore((s) => s.playMode);
  const setPlayMode = useStore((s) => s.setPlayMode);
  const teams = useStore((s) => s.teams);
  const shuffleTeams = useStore((s) => s.shuffleTeams);
  const switchPlayerTeam = useStore((s) => s.switchPlayerTeam);
  const [name, setName] = useState('');
  const inTeams = playMode === 'teams';
  const canStart = canStartGame(players.length, inTeams ? teams : null);
  const status =
    players.length < 2
      ? t('setup.needTwo')
      : !canStart
        ? t('setup.needTeams')
        : t(inTeams ? 'setup.teamsCount' : 'setup.count', { count: players.length });

  const row = (p: Player, onSwitch?: () => void) => (
    <Shadowed key={p.id}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('setup.changeColor', { name: p.name })}
          onPress={() => cycleColor(p.id)}
          hitSlop={6}>
          <Avatar name={p.name} color={p.color} />
        </Pressable>
        <Text style={styles.rowName} numberOfLines={1}>
          {p.name}
        </Text>
        {onSwitch && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('setup.switchTeam', { name: p.name })}
            onPress={onSwitch}
            style={styles.remove}>
            <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
              <Path
                d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"
                stroke={colors.ink}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('setup.remove', { name: p.name })}
          onPress={() => removePlayer(p.id)}
          style={styles.remove}>
          <Svg width={16} height={16} viewBox="0 0 24 24">
            <Path d="M6 6l12 12M18 6L6 18" stroke={colors.textMuted} strokeWidth={2.4} strokeLinecap="round" />
          </Svg>
        </Pressable>
      </View>
    </Shadowed>
  );

  const submit = () => {
    addPlayer(name);
    setName('');
  };

  return (
    <Screen
      nav="home"
      header={
        <ScreenHeader
          title={t('setup.title')}
          subtitle={t('setup.subtitle')}
          top={
            <>
              <View />
              <View style={styles.langSwitch} accessibilityRole="radiogroup" accessibilityLabel={t('setup.language')}>
          {(['es', 'en'] as Lang[]).map((l) => (
            <Pressable
              key={l}
              accessibilityRole="radio"
              accessibilityState={{ selected: lang === l }}
              onPress={() => setLang(l)}
              style={[styles.langOption, lang === l && styles.langOptionOn]}>
              <Text style={styles.langText}>{l.toUpperCase()}</Text>
            </Pressable>
          ))}
              </View>
            </>
          }
        />
      }>

      <View style={styles.modeSwitch} accessibilityRole="radiogroup">
        {(['solo', 'teams'] as const).map((m) => (
          <Pressable
            key={m}
            accessibilityRole="radio"
            accessibilityState={{ selected: playMode === m }}
            onPress={() => setPlayMode(m)}
            style={[styles.mode, playMode === m && styles.modeOn]}>
            <Text style={[styles.modeText, playMode === m && { color: colors.ink }]}>
              {t(m === 'solo' ? 'setup.individual' : 'setup.teams')}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView style={styles.list} contentContainerStyle={{ gap: 8, paddingBottom: 8 }} keyboardShouldPersistTaps="handled">
        {inTeams ? (
          <>
            {teams.map((ids, team) => (
              <View key={team} style={{ gap: 8 }}>
                <View style={styles.teamHead}>
                  <View style={[styles.teamDot, { backgroundColor: teamColors[team] }]} />
                  <Text style={styles.teamName}>{t('team.name', { n: team + 1 })}</Text>
                  <Text style={styles.teamCount}>{ids.length}</Text>
                </View>
                {ids
                  .map((id) => players.find((p) => p.id === id))
                  .filter((p) => p !== undefined)
                  .map((p) => row(p, () => switchPlayerTeam(p.id)))}
              </View>
            ))}
            <View style={styles.teamTools}>
              <Body style={{ flex: 1, fontSize: 12 }}>{t('setup.teamsHint')}</Body>
              <Pressable accessibilityRole="button" onPress={shuffleTeams} style={styles.shuffle}>
                <Text style={styles.shuffleText}>{t('setup.shuffleTeams')}</Text>
              </Pressable>
            </View>
          </>
        ) : (
          players.map((p) => row(p))
        )}

        <View style={styles.addRow}>
          <TextInput
            value={name}
            onChangeText={setName}
            onSubmitEditing={submit}
            placeholder={t('setup.namePlaceholder')}
            placeholderTextColor={colors.textMuted}
            returnKeyType="done"
            submitBehavior="submit"
            maxLength={16}
            style={styles.input}
            accessibilityLabel={t('setup.namePlaceholder')}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('setup.add')}
            onPress={submit}
            style={styles.addButton}>
            <Svg width={18} height={18} viewBox="0 0 24 24">
              <Path d="M12 5v14M5 12h14" stroke={colors.ink} strokeWidth={2.6} strokeLinecap="round" />
            </Svg>
          </Pressable>
        </View>
      </ScrollView>

      <View style={{ gap: 8 }}>
        <Body style={styles.count}>{status}</Body>
        <Button label={t('setup.next')} disabled={!canStart} onPress={() => router.push('/deck')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  langSwitch: { flexDirection: 'row', backgroundColor: 'rgba(255, 253, 248, 0.3)', borderRadius: radius.pill, padding: 3 },
  langOption: { minWidth: 40, minHeight: 30, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  langOptionOn: { backgroundColor: colors.card },
  langText: { fontFamily: fonts.bold, fontSize: 12, color: colors.ink },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: colors.cardSoft,
    borderRadius: radius.md,
    padding: 3,
    marginBottom: 14,
  },
  mode: { flex: 1, minHeight: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  modeOn: { backgroundColor: colors.card, boxShadow: shadow, borderWidth: border, borderColor: colors.cardBorder },
  modeText: { fontFamily: fonts.bold, fontSize: 13, color: colors.inkMuted },
  teamHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  teamDot: { width: 12, height: 12, borderRadius: 6 },
  teamName: { flex: 1, fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  teamCount: { fontFamily: fonts.bold, fontSize: 12, color: colors.textMuted },
  teamTools: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  shuffle: {
    borderRadius: radius.sm,
    borderWidth: border,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
    paddingHorizontal: 12,
    minHeight: 36,
    justifyContent: 'center',
  },
  shuffleText: { fontFamily: fonts.bold, fontSize: 12, color: colors.ink },
  list: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
    paddingVertical: 6,
    paddingLeft: 8,
    paddingRight: 2,
  },
  rowName: { flex: 1, fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
  remove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: border,
    borderStyle: 'dashed',
    borderColor: colors.lilac,
    borderRadius: radius.md,
    padding: 5,
    paddingLeft: 12,
  },
  input: { flex: 1, minHeight: 38, fontFamily: fonts.medium, fontSize: 14, color: colors.text },
  addButton: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    backgroundColor: colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: { textAlign: 'center', fontSize: 12 },
});
