import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Body, Button, Screen, Shadowed, Title } from '@/components/ui';
import { decks } from '@/data/classics';
import { useT } from '@/i18n';
import { useStore } from '@/store';
import { border, colors, fonts, radius } from '@/theme';

const ROUND_OPTIONS = [1, 2, 3, 4, 5];
const SECOND_OPTIONS = [45, 60, 90];

export default function DeckScreen() {
  const { t } = useT();
  const deckId = useStore((s) => s.deckId);
  const setDeck = useStore((s) => s.setDeck);
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const startGame = useStore((s) => s.startGame);

  const start = () => {
    startGame();
    router.replace('/turn');
  };

  return (
    <Screen decor="b">
      <Title style={{ marginBottom: 16 }}>{t('deck.title')}</Title>
      <ScrollView contentContainerStyle={{ gap: 12, paddingBottom: 12 }} style={{ flex: 1 }}>
        {decks.map((d) => {
          const selected = d.id === deckId;
          return (
            <Shadowed key={d.id} offset={4} shadowColor={selected ? colors.cyan : 'transparent'}>
              <Pressable
                accessibilityRole="radio"
                accessibilityState={{ selected, disabled: d.locked }}
                disabled={d.locked}
                onPress={() => setDeck(d.id)}
                style={[styles.deck, selected && styles.deckOn, d.locked && { opacity: 0.55 }]}>
                <Text style={styles.deckName}>{t(d.nameKey)}</Text>
                <Text style={styles.deckMeta}>
                  {d.locked ? t('deck.locked') : t('deck.cards', { count: d.cards.length })}
                </Text>
              </Pressable>
            </Shadowed>
          );
        })}

        <Text style={styles.label}>{t('deck.rounds')}</Text>
        <Body style={{ fontSize: 13, marginTop: -6 }}>{t('deck.roundsHint')}</Body>
        <Options values={ROUND_OPTIONS} value={settings.rounds} onChange={(rounds) => setSettings({ rounds })} />

        <Text style={styles.label}>{t('deck.seconds')}</Text>
        <Options
          values={SECOND_OPTIONS}
          value={settings.turnSeconds}
          onChange={(turnSeconds) => setSettings({ turnSeconds })}
        />
      </ScrollView>
      <View style={styles.footer}>
        <Button label={t('deck.back')} variant="secondary" onPress={() => router.back()} style={{ flex: 1 }} />
        <Button label={t('deck.start')} onPress={start} style={{ flex: 1.4 }} />
      </View>
    </Screen>
  );
}

function Options({ values, value, onChange }: { values: number[]; value: number; onChange: (v: number) => void }) {
  return (
    <View style={styles.options} accessibilityRole="radiogroup">
      {values.map((v) => (
        <Pressable
          key={v}
          accessibilityRole="radio"
          accessibilityState={{ selected: v === value }}
          onPress={() => onChange(v)}
          style={[styles.option, v === value && styles.optionOn]}>
          <Text style={[styles.optionText, v === value && { color: colors.ink }]}>{v}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  deck: {
    backgroundColor: colors.card,
    borderWidth: border,
    borderColor: colors.ink,
    borderRadius: radius.md,
    padding: 14,
    gap: 2,
  },
  deckOn: { backgroundColor: colors.yellow },
  deckName: { fontFamily: fonts.bold, fontSize: 17, color: colors.ink },
  deckMeta: { fontFamily: fonts.medium, fontSize: 13, color: colors.inkMuted },
  label: { fontFamily: fonts.bold, fontSize: 15, color: colors.text, marginTop: 10 },
  options: { flexDirection: 'row', gap: 10 },
  option: {
    flex: 1,
    minHeight: 48,
    borderRadius: radius.sm,
    borderWidth: border,
    borderColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionOn: { backgroundColor: colors.cyan, borderColor: colors.ink },
  optionText: { fontFamily: fonts.bold, fontSize: 17, color: colors.text },
  footer: { flexDirection: 'row', gap: 14 },
});
