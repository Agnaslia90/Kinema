// Pure game logic for Kinema. No React, no storage: easy to test.

export type Player = {
  id: string;
  name: string;
  color: string;
};

/**
 * describe: talk, but not the forbidden words.
 * mime: gestures only, no talking.
 * oneWord: a single word per card.
 * hum: hum the soundtrack, no words. Only uses cards with a well-known tune.
 */
export type GameMode = 'describe' | 'mime' | 'oneWord' | 'hum';
export const gameModes: GameMode[] = ['describe', 'mime', 'oneWord', 'hum'];

/** The cards of a deck that can be played in a mode. */
export function playableCards<T extends { hum?: boolean }>(cards: T[], mode: GameMode): T[] {
  return mode === 'hum' ? cards.filter((c) => c.hum) : cards;
}

export type Settings = {
  rounds: number; // how many times each player describes
  turnSeconds: number;
  mode: GameMode;
};

export const defaultSettings: Settings = { rounds: 3, turnSeconds: 60, mode: 'describe' };

/** Fills in settings saved by older versions, which had no game mode. */
export function withDefaults(settings: Partial<Settings> | undefined): Settings {
  return { ...defaultSettings, ...settings };
}

export type TurnEvent = {
  turn: number;
  describerId: string;
  cardId: string;
  result: 'correct' | 'pass';
  guesserId?: string;
  ms: number; // time from card shown to answer
};

export type GameState = {
  players: Player[];
  order: string[]; // player ids, describing order
  settings: Settings;
  deck: string[]; // card ids still to draw, in order
  turn: number; // 0-based, across all rounds
  currentCardId: string | null;
  cardShownAt: number;
  events: TurnEvent[];
  finished: boolean;
};

export type Rng = () => number;

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function createGame(
  players: Player[],
  settings: Settings,
  cardIds: string[],
  rng: Rng = Math.random,
): GameState {
  if (players.length < 2) throw new Error('At least 2 players are needed');
  return {
    players,
    order: shuffle(players.map((p) => p.id), rng),
    settings,
    deck: shuffle(cardIds, rng),
    turn: 0,
    currentCardId: null,
    cardShownAt: 0,
    events: [],
    finished: false,
  };
}

/** Leaving now would lose the game: it has started and is not over. */
export function isInProgress(state: GameState | null): state is GameState {
  return state !== null && !state.finished;
}

export function totalTurns(state: GameState): number {
  return state.order.length * state.settings.rounds;
}

export function currentDescriberId(state: GameState): string {
  return state.order[state.turn % state.order.length];
}

export function currentRound(state: GameState): number {
  return Math.floor(state.turn / state.order.length) + 1;
}

export function upcomingDescriberIds(state: GameState, count: number): string[] {
  const ids: string[] = [];
  for (let t = state.turn + 1; t < totalTurns(state) && ids.length < count; t++) {
    ids.push(state.order[t % state.order.length]);
  }
  return ids;
}

/** Shows the next card. Reshuffles used cards back in if the deck runs out. */
export function drawCard(state: GameState, now: number, rng: Rng = Math.random): GameState {
  let deck = state.deck;
  if (deck.length === 0) {
    const used = Array.from(new Set(state.events.map((e) => e.cardId)));
    deck = shuffle(used, rng);
  }
  const [next, ...rest] = deck;
  return { ...state, deck: rest, currentCardId: next ?? null, cardShownAt: now };
}

/** A pause doesn't count towards how long the current card took. */
export function resumeAfterPause(state: GameState, pausedMs: number): GameState {
  if (!state.currentCardId) return state;
  return { ...state, cardShownAt: state.cardShownAt + Math.max(0, pausedMs) };
}

function answer(
  state: GameState,
  result: TurnEvent['result'],
  now: number,
  guesserId?: string,
): GameState {
  if (!state.currentCardId || state.finished) return state;
  const event: TurnEvent = {
    turn: state.turn,
    describerId: currentDescriberId(state),
    cardId: state.currentCardId,
    result,
    guesserId,
    ms: Math.max(0, now - state.cardShownAt),
  };
  return { ...state, events: [...state.events, event], currentCardId: null };
}

/** Everyone who can guess this turn: all players except the describer. */
export function guesserIds(state: GameState): string[] {
  const describer = currentDescriberId(state);
  return state.order.filter((id) => id !== describer);
}

/** With a single possible guesser there is nothing to ask: it is them. */
export function autoGuesserId(state: GameState): string | null {
  const ids = guesserIds(state);
  return ids.length === 1 ? ids[0] : null;
}

export function markCorrect(state: GameState, guesserId: string, now: number): GameState {
  if (guesserId === currentDescriberId(state)) return state;
  return answer(state, 'correct', now, guesserId);
}

export function markPass(state: GameState, now: number): GameState {
  return answer(state, 'pass', now);
}

/** The card on screen when time runs out goes back to the bottom of the deck. */
export function endTurn(state: GameState): GameState {
  const deck = state.currentCardId ? [...state.deck, state.currentCardId] : state.deck;
  const turn = state.turn + 1;
  return {
    ...state,
    deck,
    currentCardId: null,
    turn,
    finished: turn >= totalTurns(state),
  };
}

export function turnEvents(state: GameState, turn: number): TurnEvent[] {
  return state.events.filter((e) => e.turn === turn);
}

/** Both the describer and the guesser score one point per correct card. */
export function scores(state: GameState): Record<string, number> {
  const out: Record<string, number> = Object.fromEntries(state.players.map((p) => [p.id, 0]));
  for (const e of state.events) {
    if (e.result !== 'correct') continue;
    out[e.describerId] = (out[e.describerId] ?? 0) + 1;
    if (e.guesserId) out[e.guesserId] = (out[e.guesserId] ?? 0) + 1;
  }
  return out;
}

export type RankingRow = { player: Player; points: number; place: number };

/** Sorted by points; tied players share a place. */
export function ranking(state: GameState): RankingRow[] {
  const s = scores(state);
  const sorted = [...state.players].sort((a, b) => s[b.id] - s[a.id]);
  const rows: RankingRow[] = [];
  sorted.forEach((player, i) => {
    const points = s[player.id];
    const place = i > 0 && rows[i - 1].points === points ? rows[i - 1].place : i + 1;
    rows.push({ player, points, place });
  });
  return rows;
}

/** Leading means first place with at least one point: nobody leads at 0-0. */
export function isLeader(row: RankingRow): boolean {
  return row.place === 1 && row.points > 0;
}

export type Awards = {
  streak?: { playerId: string; count: number };
  fastest?: { playerId: string; ms: number };
  passes?: { playerId: string; count: number };
};

export function awards(state: GameState): Awards {
  const result: Awards = {};

  // Longest run of correct cards within one describer's turn.
  let run = 0;
  let prevTurn = -1;
  for (const e of state.events) {
    if (e.turn !== prevTurn) run = 0;
    prevTurn = e.turn;
    run = e.result === 'correct' ? run + 1 : 0;
    if (run > 1 && (!result.streak || run > result.streak.count)) {
      result.streak = { playerId: e.describerId, count: run };
    }
  }

  for (const e of state.events) {
    if (e.result === 'correct' && e.guesserId && (!result.fastest || e.ms < result.fastest.ms)) {
      result.fastest = { playerId: e.guesserId, ms: e.ms };
    }
  }

  const passCount: Record<string, number> = {};
  for (const e of state.events) {
    if (e.result === 'pass') passCount[e.describerId] = (passCount[e.describerId] ?? 0) + 1;
  }
  for (const [playerId, count] of Object.entries(passCount)) {
    if (!result.passes || count > result.passes.count) result.passes = { playerId, count };
  }
  return result;
}
