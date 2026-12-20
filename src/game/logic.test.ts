import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  hasEnoughCards,
  assignTeams,
  canStartGame,
  playableCards,
  switchTeam,
  syncTeams,
  teamRanking,
  type Teams,
  autoGuesserId,
  awards,
  createGame,
  currentDescriberId,
  currentRound,
  drawCard,
  endTurn,
  guesserIds,
  isInProgress,
  isLeader,
  markCorrect,
  markPass,
  ranking,
  resumeAfterPause,
  scores,
  totalTurns,
  upcomingDescriberIds,
  withDefaults,
  type Player,
} from './logic.ts';

const players: Player[] = [
  { id: 'a', name: 'Laura', color: '#3EE6E0' },
  { id: 'b', name: 'Marcos', color: '#FFD23F' },
  { id: 'c', name: 'Nerea', color: '#A78BF0' },
];
const noShuffle = () => 0.999999; // Fisher-Yates with this keeps the original order

function newGame() {
  return createGame(players, { rounds: 2, turnSeconds: 60, mode: 'describe' }, ['c1', 'c2', 'c3', 'c4'], noShuffle);
}

test('needs at least two players', () => {
  assert.throws(() => createGame([players[0]], { rounds: 1, turnSeconds: 60, mode: 'describe' }, ['c1']));
});

test('turn order cycles through players for each round', () => {
  let g = newGame();
  assert.equal(totalTurns(g), 6);
  const seen: string[] = [];
  while (!g.finished) {
    seen.push(currentDescriberId(g));
    g = endTurn(g);
  }
  assert.deepEqual(seen, ['a', 'b', 'c', 'a', 'b', 'c']);
});

test('settings saved before game modes existed default to describe', () => {
  assert.deepEqual(withDefaults({ rounds: 2, turnSeconds: 45 }), { rounds: 2, turnSeconds: 45, mode: 'describe' });
  assert.equal(withDefaults(undefined).mode, 'describe');
  assert.equal(withDefaults({ mode: 'mime' }).mode, 'mime');
});

test('a game is in progress until its last turn ends', () => {
  let g = createGame(players.slice(0, 2), { rounds: 1, turnSeconds: 60, mode: 'describe' }, ['c1'], noShuffle);
  assert.equal(isInProgress(null), false);
  assert.equal(isInProgress(g), true);
  g = endTurn(endTurn(g));
  assert.equal(isInProgress(g), false);
});

test('round number and upcoming players', () => {
  let g = newGame();
  assert.equal(currentRound(g), 1);
  assert.deepEqual(upcomingDescriberIds(g, 3), ['b', 'c', 'a']);
  g = endTurn(endTurn(endTurn(g)));
  assert.equal(currentRound(g), 2);
  assert.deepEqual(upcomingDescriberIds(g, 5), ['b', 'c']);
});

test('describer and guesser both score on a correct card', () => {
  let g = drawCard(newGame(), 1000, noShuffle);
  g = markCorrect(g, 'b', 3000);
  assert.deepEqual(scores(g), { a: 1, b: 1, c: 0 });
  assert.equal(g.events[0].ms, 2000);
});

test('the describer cannot be the guesser', () => {
  let g = drawCard(newGame(), 0, noShuffle);
  g = markCorrect(g, 'a', 10);
  assert.equal(g.events.length, 0);
});

test('a pass scores nothing and the card on screen at the end goes back to the deck', () => {
  let g = drawCard(newGame(), 0, noShuffle);
  g = markPass(g, 100);
  g = drawCard(g, 100, noShuffle);
  const onScreen = g.currentCardId;
  g = endTurn(g);
  assert.deepEqual(scores(g), { a: 0, b: 0, c: 0 });
  assert.equal(g.deck[g.deck.length - 1], onScreen);
});

test('time spent paused does not count for the card on screen', () => {
  let g = drawCard(newGame(), 1000, noShuffle);
  g = resumeAfterPause(g, 30000);
  g = markCorrect(g, 'b', 33000);
  assert.equal(g.events[0].ms, 2000);
});

test('deck refills from used cards when it runs out', () => {
  let g = createGame(players, { rounds: 1, turnSeconds: 60, mode: 'describe' }, ['c1'], noShuffle);
  g = markPass(drawCard(g, 0, noShuffle), 5);
  g = drawCard(g, 5, noShuffle);
  assert.equal(g.currentCardId, 'c1');
});

test('ranking shares places on ties', () => {
  let g = drawCard(newGame(), 0, noShuffle);
  g = markCorrect(g, 'b', 10); // a:1 b:1
  const r = ranking(g);
  assert.deepEqual(r.map((row) => [row.player.id, row.points, row.place]), [
    ['a', 1, 1],
    ['b', 1, 1],
    ['c', 0, 3],
  ]);
});

test('guessers are everyone but the describer', () => {
  const g = newGame();
  assert.deepEqual(guesserIds(g), ['b', 'c']);
  assert.equal(autoGuesserId(g), null);
  assert.deepEqual(guesserIds(endTurn(g)), ['a', 'c']);
});

test('with two players the guesser is picked automatically', () => {
  const g = createGame(players.slice(0, 2), { rounds: 1, turnSeconds: 60, mode: 'describe' }, ['c1'], noShuffle);
  assert.equal(autoGuesserId(g), 'b');
  assert.equal(autoGuesserId(endTurn(g)), 'a');
});

test('the leader has first place and points; nobody leads at 0-0', () => {
  let g = newGame();
  assert.deepEqual(ranking(g).map(isLeader), [false, false, false]);
  g = markCorrect(drawCard(g, 0, noShuffle), 'b', 10); // a:1 b:1 c:0
  assert.deepEqual(
    ranking(g).map((row) => [row.player.id, isLeader(row)]),
    [['a', true], ['b', true], ['c', false]],
  );
});

test('awards: streak, fastest guess and most passes', () => {
  let g = newGame();
  g = markCorrect(drawCard(g, 0, noShuffle), 'b', 4000);
  g = markCorrect(drawCard(g, 4000, noShuffle), 'c', 5000);
  g = markCorrect(drawCard(g, 5000, noShuffle), 'b', 9000);
  g = endTurn(g);
  g = markPass(drawCard(g, 0, noShuffle), 10);
  g = markPass(drawCard(g, 10, noShuffle), 20);
  const a = awards(g);
  assert.deepEqual(a.streak, { playerId: 'a', count: 3 });
  assert.deepEqual(a.fastest, { playerId: 'c', ms: 1000 });
  assert.deepEqual(a.passes, { playerId: 'b', count: 2 });
});

test('decks: well-formed bilingual cards with unique ids', async () => {
  const { classics, genres } = await import('../data/classics.ts');
  const { spanish } = await import('../data/spanish.ts');
  assert.ok(classics.length >= 100, `only ${classics.length} classics`);
  assert.ok(spanish.length >= 50, `only ${spanish.length} Spanish films`);
  const all = [...classics, ...spanish];
  assert.equal(new Set(all.map((c) => c.id)).size, all.length, 'duplicate ids');
  for (const lang of ['es', 'en'] as const) {
    const titles = all.map((c) => c.title[lang].toLowerCase());
    assert.equal(new Set(titles).size, titles.length, `duplicate ${lang} titles`);
  }
  for (const c of all) {
    assert.ok(c.year >= 1900 && c.year <= 2026, `${c.id}: year`);
    assert.ok(['easy', 'medium', 'hard'].includes(c.difficulty), `${c.id}: difficulty`);
    assert.ok((genres as readonly string[]).includes(c.genre), `${c.id}: genre`);
    for (const lang of ['es', 'en'] as const) {
      assert.ok(c.title[lang].trim(), `${c.id}: ${lang} title`);
      const words = c.forbidden[lang].map((w) => w.trim().toLowerCase());
      assert.equal(words.length, 4, `${c.id}: ${lang} needs 4 words`);
      assert.equal(new Set(words).size, 4, `${c.id}: repeated ${lang} word`);
      assert.ok(words.every(Boolean), `${c.id}: empty ${lang} word`);
    }
  }
});

test('format fills names and picks singular or plural', async () => {
  const { format } = await import('../i18n/strings.ts');
  assert.equal(format('{name}: {n} {n|punto|puntos}', { name: 'Ana', n: 1 }), 'Ana: 1 punto');
  assert.equal(format('{n} {n|punto|puntos}', { n: 3 }), '3 puntos');
  assert.equal(format('{n} {n|punto|puntos}', { n: 0 }), '0 puntos');
});

test('hum mode only plays cards with a well-known tune', () => {
  const cards = [{ id: 'a', hum: true }, { id: 'b' }, { id: 'c', hum: true }];
  assert.deepEqual(playableCards(cards, 'hum').map((c) => c.id), ['a', 'c']);
  assert.equal(playableCards(cards, 'describe').length, 3);
});

const five: Player[] = [
  ...players,
  { id: 'd', name: 'Irene', color: '#E0196F' },
  { id: 'e', name: 'Pablo', color: '#F29E4C' },
];
const fiveTeams: Teams = [['a', 'b', 'c'], ['d', 'e']];

function teamGame() {
  return createGame(five, { rounds: 1, turnSeconds: 60, mode: 'describe' }, ['c1', 'c2', 'c3'], noShuffle, fiveTeams);
}

test('teams are dealt at random with sizes one apart at most', () => {
  const teams = assignTeams(['a', 'b', 'c', 'd', 'e']);
  assert.deepEqual([...teams[0], ...teams[1]].sort(), ['a', 'b', 'c', 'd', 'e']);
  assert.ok(Math.abs(teams[0].length - teams[1].length) <= 1);
});

test('teams follow the player list and players can switch team', () => {
  assert.deepEqual(syncTeams([['a', 'x'], ['b', 'd']], ['a', 'b', 'c', 'd']), [['a', 'c'], ['b', 'd']]);
  assert.deepEqual(switchTeam([['a', 'b'], ['c']], 'b'), [['a'], ['c', 'b']]);
});

test('each team needs two players to start', () => {
  assert.equal(canStartGame(3, null), true);
  assert.equal(canStartGame(3, [['a', 'b'], ['c']]), false);
  assert.equal(canStartGame(4, [['a', 'b'], ['c', 'd']]), true);
  assert.throws(() => createGame(players, { rounds: 1, turnSeconds: 60, mode: 'describe' }, ['c1'], noShuffle, [['a', 'b'], ['c']]));
});

test('teams alternate and the smaller team repeats a describer within a round', () => {
  let g = teamGame();
  const seen: string[] = [];
  while (!g.finished) {
    seen.push(currentDescriberId(g));
    g = endTurn(g);
  }
  assert.deepEqual(seen, ['d', 'a', 'e', 'b', 'd', 'c']);
});

test('in team play only teammates guess and the point goes to the team', () => {
  let g = drawCard(teamGame(), 0, noShuffle); // d describes
  assert.deepEqual(guesserIds(g), ['e']);
  g = markCorrect(g, null, 10);
  g = endTurn(g); // a describes
  assert.deepEqual(guesserIds(g), ['b', 'c']);
  g = markCorrect(drawCard(g, 0, noShuffle), null, 10);
  g = markCorrect(drawCard(g, 0, noShuffle), null, 10);
  assert.deepEqual(
    teamRanking(g).map((r) => [r.team, r.points, r.place]),
    [[0, 2, 1], [1, 1, 2]],
  );
});

test('a deck needs ten playable cards for a mode', () => {
  const cards = Array.from({ length: 12 }, (_, i) => ({ hum: i < 9 }));
  assert.equal(hasEnoughCards(cards, 'describe'), true);
  assert.equal(hasEnoughCards(cards, 'hum'), false);
});
