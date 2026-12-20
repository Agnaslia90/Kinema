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

/** Below this, a deck repeats cards too soon to be fun in that mode. */
export const MIN_PLAYABLE_CARDS = 10;

export function hasEnoughCards(cards: { hum?: boolean }[], mode: GameMode): boolean {
  return playableCards(cards, mode).length >= MIN_PLAYABLE_CARDS;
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

/** Two teams of player ids. Each team needs at least two players so someone can guess. */
export type Teams = [string[], string[]];
export type TeamIndex = 0 | 1;

/** Deals players into two teams at random; sizes differ by one at most. */
export function assignTeams(playerIds: string[], rng: Rng = Math.random): Teams {
  const teams: Teams = [[], []];
  shuffle(playerIds, rng).forEach((id, i) => teams[i % 2].push(id));
  return teams;
}

/** Keeps the teams in step with the player list: drops removed players, adds new ones to the smaller team. */
export function syncTeams(teams: Teams, playerIds: string[]): Teams {
  const next: Teams = [
    teams[0].filter((id) => playerIds.includes(id)),
    teams[1].filter((id) => playerIds.includes(id)),
  ];
  for (const id of playerIds) {
    if (next[0].includes(id) || next[1].includes(id)) continue;
    next[next[0].length <= next[1].length ? 0 : 1].push(id);
  }
  return next;
}

/** Moves a player to the other team. */
export function switchTeam(teams: Teams, playerId: string): Teams {
  const from: TeamIndex = teams[0].includes(playerId) ? 0 : 1;
  const next: Teams = [teams[0].filter((id) => id !== playerId), teams[1].filter((id) => id !== playerId)];
  next[from === 0 ? 1 : 0].push(playerId);
  return next;
}

export function canStartGame(playerCount: number, teams: Teams | null): boolean {
  if (playerCount < 2) return false;
  return teams === null || (teams[0].length >= 2 && teams[1].length >= 2);
}

/**
 * Teams take turns, and each team rotates its describer. A round lasts until
 * everyone in the bigger team has described, so in the smaller team someone repeats.
 */
function teamOrder(teams: Teams, rng: Rng): string[] {
  const [first, second] = rng() < 0.5 ? [teams[0], teams[1]] : [teams[1], teams[0]];
  const a = shuffle(first, rng);
  const b = shuffle(second, rng);
  const order: string[] = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) order.push(a[i % a.length], b[i % b.length]);
  return order;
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
  /** Null (or missing, in games saved before teams existed) for individual play. */
  teams?: Teams | null;
  order: string[]; // player ids, describing order; in team play a player can appear twice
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
  teams: Teams | null = null,
): GameState {
  if (!canStartGame(players.length, teams)) throw new Error('Not enough players');
  return {
    players,
    teams,
    order: teams ? teamOrder(teams, rng) : shuffle(players.map((p) => p.id), rng),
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

/** The team a player is in, or null in individual play. */
export function teamOf(state: GameState, playerId: string): TeamIndex | null {
  if (!state.teams) return null;
  return state.teams[0].includes(playerId) ? 0 : 1;
}

/** Everyone who can guess this turn: the describer's teammates, or all other players. */
export function guesserIds(state: GameState): string[] {
  const describer = currentDescriberId(state);
  const team = teamOf(state, describer);
  const pool = team === null ? state.players.map((p) => p.id) : state.teams![team];
  return pool.filter((id) => id !== describer);
}

/** With a single possible guesser there is nothing to ask: it is them. */
export function autoGuesserId(state: GameState): string | null {
  const ids = guesserIds(state);
  return ids.length === 1 ? ids[0] : null;
}

/** In team play the point is the team's, so who guessed is not needed. */
export function markCorrect(state: GameState, guesserId: string | null, now: number): GameState {
  if (guesserId === currentDescriberId(state)) return state;
  return answer(state, 'correct', now, guesserId ?? undefined);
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
export function isLeader(row: { place: number; points: number }): boolean {
  return row.place === 1 && row.points > 0;
}

export type TeamRankingRow = { team: TeamIndex; playerIds: string[]; points: number; place: number };

/** One point per correct card for the describer's team, sorted by points. */
export function teamRanking(state: GameState): TeamRankingRow[] {
  if (!state.teams) return [];
  const points = [0, 0];
  for (const e of state.events) {
    if (e.result === 'correct') points[teamOf(state, e.describerId)!] += 1;
  }
  const rows: TeamRankingRow[] = ([0, 1] as TeamIndex[])
    .map((team) => ({ team, playerIds: state.teams![team], points: points[team], place: 1 }))
    .sort((a, b) => b.points - a.points);
  if (rows[1].points < rows[0].points) rows[1].place = 2;
  return rows;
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
