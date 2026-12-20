import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { decks } from '@/data/classics';
import {
  createGame,
  playableCards,
  drawCard,
  endTurn,
  markCorrect,
  markPass,
  resumeAfterPause,
  type GameState,
  type Player,
  defaultSettings,
  type Settings,
  withDefaults,
} from '@/game/logic';
import type { Lang } from '@/i18n/strings';
import { avatarColors } from '@/theme';

function deviceLang(): Lang {
  return getLocales()[0]?.languageCode === 'es' ? 'es' : 'en';
}

let idCounter = 0;
function newId(): string {
  idCounter += 1;
  return `${Date.now().toString(36)}-${idCounter}`;
}

type Store = {
  lang: Lang;
  players: Player[];
  settings: Settings;
  deckId: string;
  game: GameState | null;
  /** The last finished game, shown in the ranking tab when no game is on. */
  lastGame: GameState | null;

  setLang: (lang: Lang) => void;
  addPlayer: (name: string) => void;
  removePlayer: (id: string) => void;
  cyclePlayerColor: (id: string) => void;
  setSettings: (settings: Partial<Settings>) => void;
  setDeck: (deckId: string) => void;

  startGame: () => void;
  startTurn: () => void;
  correct: (guesserId: string) => void;
  pass: () => void;
  finishTurn: () => void;
  resume: (pausedMs: number) => void;
  clearGame: () => void;
};

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      lang: deviceLang(),
      players: [],
      settings: defaultSettings,
      deckId: 'classics',
      game: null,
      lastGame: null,

      setLang: (lang) => set({ lang }),
      addPlayer: (name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const players = get().players;
        const color = avatarColors[players.length % avatarColors.length].bg;
        set({ players: [...players, { id: newId(), name: trimmed, color }] });
      },
      removePlayer: (id) => set({ players: get().players.filter((p) => p.id !== id) }),
      cyclePlayerColor: (id) =>
        set({
          players: get().players.map((p) => {
            if (p.id !== id) return p;
            const i = avatarColors.findIndex((c) => c.bg === p.color);
            return { ...p, color: avatarColors[(i + 1) % avatarColors.length].bg };
          }),
        }),
      setSettings: (settings) => set({ settings: { ...get().settings, ...settings } }),
      setDeck: (deckId) => set({ deckId }),

      startGame: () => {
        const { players, settings, deckId } = get();
        const deck = decks.find((d) => d.id === deckId) ?? decks[0];
        set({ game: createGame(players, settings, playableCards(deck.cards, settings.mode).map((c) => c.id)) });
      },
      startTurn: () => {
        const game = get().game;
        if (game) set({ game: drawCard(game, Date.now()) });
      },
      correct: (guesserId) => {
        const game = get().game;
        if (!game) return;
        set({ game: drawCard(markCorrect(game, guesserId, Date.now()), Date.now()) });
      },
      pass: () => {
        const game = get().game;
        if (!game) return;
        set({ game: drawCard(markPass(game, Date.now()), Date.now()) });
      },
      finishTurn: () => {
        const game = get().game;
        if (!game) return;
        const next = endTurn(game);
        set(next.finished ? { game: next, lastGame: next } : { game: next });
      },
      resume: (pausedMs) => {
        const game = get().game;
        if (game) set({ game: resumeAfterPause(game, pausedMs) });
      },
      clearGame: () => set({ game: null }),
    }),
    {
      name: 'kinema',
      storage: createJSONStorage(() => AsyncStorage),
      // A game in progress is not restored after closing the app.
      partialize: ({ lang, players, settings, deckId, lastGame }) => ({ lang, players, settings, deckId, lastGame }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<Store> | undefined;
        return { ...current, ...saved, settings: withDefaults(saved?.settings) };
      },
    },
  ),
);
