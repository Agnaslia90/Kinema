import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { decks } from '@/data/classics';
import {
  assignTeams,
  createGame,
  playableCards,
  switchTeam,
  syncTeams,
  drawCard,
  endTurn,
  markCorrect,
  markPass,
  resumeAfterPause,
  type GameState,
  type Player,
  defaultSettings,
  type Settings,
  type Teams,
  withDefaults,
} from '@/game/logic';
import type { Lang } from '@/i18n/strings';
import { avatarColors } from '@/theme';

function deviceLang(): Lang {
  return getLocales()[0]?.languageCode === 'es' ? 'es' : 'en';
}

let idCounter = 0;
export type PlayMode = 'solo' | 'teams';

function newId(): string {
  idCounter += 1;
  return `${Date.now().toString(36)}-${idCounter}`;
}

type Store = {
  lang: Lang;
  players: Player[];
  settings: Settings;
  deckId: string;
  playMode: PlayMode;
  /** Kept in step with `players` (see `syncTeams`); only used in team play. */
  teams: Teams;
  game: GameState | null;
  /** The last finished game, shown in the ranking tab when no game is on. */
  lastGame: GameState | null;

  setLang: (lang: Lang) => void;
  addPlayer: (name: string) => void;
  removePlayer: (id: string) => void;
  cyclePlayerColor: (id: string) => void;
  setSettings: (settings: Partial<Settings>) => void;
  setDeck: (deckId: string) => void;
  setPlayMode: (mode: PlayMode) => void;
  shuffleTeams: () => void;
  switchPlayerTeam: (id: string) => void;

  startGame: () => void;
  startTurn: () => void;
  correct: (guesserId: string | null) => void;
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
      playMode: 'solo',
      teams: [[], []],
      game: null,
      lastGame: null,

      setLang: (lang) => set({ lang }),
      addPlayer: (name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const players = get().players;
        const color = avatarColors[players.length % avatarColors.length].bg;
        const next = [...players, { id: newId(), name: trimmed, color }];
        set({ players: next, teams: syncTeams(get().teams, next.map((p) => p.id)) });
      },
      removePlayer: (id) => {
        const next = get().players.filter((p) => p.id !== id);
        set({ players: next, teams: syncTeams(get().teams, next.map((p) => p.id)) });
      },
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
      setPlayMode: (playMode) => {
        const ids = get().players.map((p) => p.id);
        const teams = syncTeams(get().teams, ids);
        // First time in team play: deal everyone at random.
        const empty = get().teams[0].length + get().teams[1].length === 0;
        set({ playMode, teams: playMode === 'teams' && empty ? assignTeams(ids) : teams });
      },
      shuffleTeams: () => set({ teams: assignTeams(get().players.map((p) => p.id)) }),
      switchPlayerTeam: (id) => set({ teams: switchTeam(get().teams, id) }),

      startGame: () => {
        const { players, settings, deckId, playMode } = get();
        const deck = decks.find((d) => d.id === deckId) ?? decks[0];
        const cardIds = playableCards(deck.cards, settings.mode).map((c) => c.id);
        const teams = playMode === 'teams' ? syncTeams(get().teams, players.map((p) => p.id)) : null;
        set({ game: createGame(players, settings, cardIds, Math.random, teams) });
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
      partialize: ({ lang, players, settings, deckId, playMode, teams, lastGame }) => ({
        lang,
        players,
        settings,
        deckId,
        playMode,
        teams,
        lastGame,
      }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<Store> | undefined;
        return { ...current, ...saved, settings: withDefaults(saved?.settings) };
      },
    },
  ),
);
