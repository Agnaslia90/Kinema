import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Avatar, Body, Button, Screen, Shadowed, Title } from '@/components/ui';
import { APP_NAME } from '@/config';
import { useT, type Lang } from '@/i18n';
import { useStore } from '@/store';
import { border, colors, fonts, radius } from '@/theme';

export default function PlayersScreen() {
  const { t, lang } = useT();
  const players = useStore((s) => s.players);
  const addPlayer = useStore((s) => s.addPlayer);
  const removePlayer = useStore((s) => s.removePlayer);
  const cycleColor = useStore((s) => s.cyclePlayerColor);
  const setLang = useStore((s) => s.setLang);
  const [name, setName] = useState('');

  const submit = () => {
    addPlayer(name);
    setName('');
  };

  return (
    <Screen nav="home">
      <View style={styles.header}>
        <Shadowed offset={3} borderRadius={radius.sm} style={{ transform: [{ rotate: '-3deg' }] }}>
          <View style={styles.logo}>
            <Text style={styles.logoText}>{APP_NAME}</Text>
          </View>
        </Shadowed>
        <View style={styles.langSwitch} accessibilityRole="radiogroup" accessibilityLabel={t('setup.language')}>
          {(['es', 'en'] as Lang[]).map((l) => (
            <Pressable
              key={l}
              accessibilityRole="radio"
              accessibilityState={{ selected: lang === l }}
              onPress={() => setLang(l)}
              style={[styles.langOption, lang === l && styles.langOptionOn]}>
              <Text style={[styles.langText, lang === l && { color: colors.ink }]}>{l.toUpperCase()}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Title style={styles.title}>{t('setup.title')}</Title>
      <Body>{t('setup.subtitle')}</Body>

      <View style={styles.modeSwitch}>
        <View style={[styles.mode, styles.modeOn]}>
          <Text style={[styles.modeText, { color: colors.ink }]}>{t('setup.individual')}</Text>
        </View>
        <View style={styles.mode} accessibilityState={{ disabled: true }}>
          <Text style={styles.modeText}>{t('setup.teams')}</Text>
          <Text style={styles.soon}>{t('setup.teamsSoon')}</Text>
        </View>
      </View>

      <ScrollView style={styles.list} contentContainerStyle={{ gap: 12, paddingBottom: 8 }} keyboardShouldPersistTaps="handled">
        {players.map((p) => (
          <Shadowed key={p.id} offset={4}>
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
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('setup.remove', { name: p.name })}
                onPress={() => removePlayer(p.id)}
                style={styles.remove}>
                <Svg width={20} height={20} viewBox="0 0 24 24">
                  <Path d="M6 6l12 12M18 6L6 18" stroke={colors.ink} strokeWidth={2.5} strokeLinecap="round" />
                </Svg>
              </Pressable>
            </View>
          </Shadowed>
        ))}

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
            <Svg width={22} height={22} viewBox="0 0 24 24">
              <Path d="M12 5v14M5 12h14" stroke={colors.ink} strokeWidth={2.8} strokeLinecap="round" />
            </Svg>
          </Pressable>
        </View>
      </ScrollView>

      <View style={{ gap: 10 }}>
        <Body style={styles.count}>
          {players.length < 2 ? t('setup.needTwo') : t('setup.count', { count: players.length })}
        </Body>
        <Button label={t('setup.next')} disabled={players.length < 2} onPress={() => router.push('/deck')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  logo: {
    backgroundColor: colors.lilac,
    borderWidth: border,
    borderColor: colors.ink,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 2,
  },
  logoText: { fontFamily: fonts.display, fontSize: 18, color: colors.ink },
  langSwitch: { flexDirection: 'row', borderWidth: 2, borderColor: colors.text, borderRadius: radius.pill, overflow: 'hidden' },
  langOption: { minWidth: 44, minHeight: 36, alignItems: 'center', justifyContent: 'center' },
  langOptionOn: { backgroundColor: colors.text },
  langText: { fontFamily: fonts.bold, fontSize: 13, color: colors.text },
  title: { marginBottom: 4 },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.ink,
    borderRadius: radius.md,
    padding: 4,
    marginTop: 16,
    marginBottom: 16,
  },
  mode: { flex: 1, minHeight: 44, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  modeOn: { backgroundColor: colors.cyan },
  modeText: { fontFamily: fonts.bold, fontSize: 15, color: colors.inkMuted },
  soon: { fontFamily: fonts.medium, fontSize: 11, color: colors.inkMuted },
  list: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.ink,
    borderRadius: radius.md,
    paddingVertical: 6,
    paddingLeft: 10,
    paddingRight: 4,
  },
  rowName: { flex: 1, fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  remove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: border,
    borderStyle: 'dashed',
    borderColor: colors.text,
    borderRadius: radius.md,
    padding: 6,
    paddingLeft: 14,
  },
  input: { flex: 1, minHeight: 44, fontFamily: fonts.medium, fontSize: 17, color: colors.text },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.cyan,
    borderWidth: border,
    borderColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: { textAlign: 'center', fontSize: 13 },
});
