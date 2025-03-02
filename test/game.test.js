import test from 'node:test';
import assert from 'node:assert/strict';
import { DIFFICULTIES, LIMITS, chord, createGame, layMines, maxMines, minesLeft, neighbours, placeMines, reveal, toggleFlag } from '../src/game.js';

// Which squares are revealed, as rows of 'o' (open) and '.' (hidden).
function opened(game) {
  const symbols = game.cells.map((cell) => (cell.revealed ? 'o' : '.'));
  return Array.from({ length: game.height }, (_, row) => symbols.slice(row * game.width, (row + 1) * game.width).join(''));
}

// Builds a game in play from strings, one per row: * = mine, . = safe square.
function gameFrom(rows) {
  const mines = [...rows.join('')].flatMap((ch, index) => (ch === '*' ? [index] : []));
  return { ...layMines(createGame(rows[0].length, rows.length, mines.length), mines), state: 'playing' };
}

// Each square's count as a row of digits, with * for mines.
function counts(game) {
  const symbols = game.cells.map((cell) => (cell.mine ? '*' : String(cell.adjacent)));
  return Array.from({ length: game.height }, (_, row) => symbols.slice(row * game.width, (row + 1) * game.width).join(''));
}

// A predictable stand-in for Math.random, so tests can repeat the same "random" boards.
function seededRandom(seed) {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
}

test('a new game has a hidden square for every position and no mines yet', () => {
  const game = createGame(9, 6, 10);
  assert.equal(game.cells.length, 54);
  assert.ok(game.cells.every((cell) => !cell.mine && !cell.revealed && !cell.flagged));
  assert.equal(game.mineCount, 10);
  assert.equal(game.state, 'ready');
});

test('corner, edge and middle squares have 3, 5 and 8 neighbours', () => {
  const game = createGame(5, 5, 1);
  assert.deepEqual(neighbours(game, 0), [1, 5, 6]);
  assert.equal(neighbours(game, 2).length, 5);
  assert.deepEqual(neighbours(game, 12), [6, 7, 8, 11, 13, 16, 17, 18]);
});

test('layMines puts mines on exactly the given squares', () => {
  const game = layMines(createGame(5, 5, 2), [3, 20]);
  assert.deepEqual(game.cells.flatMap((cell, index) => (cell.mine ? [index] : [])), [3, 20]);
});

test('random mines are the right number and never touch the first click', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const width = 9;
    const first = seed % 81;
    const game = placeMines(createGame(width, 9, 10), first, seededRandom(seed));
    const mines = game.cells.filter((cell) => cell.mine).length;
    assert.equal(mines, 10);
    for (const index of [first, ...neighbours(game, first)]) assert.equal(game.cells[index].mine, false);
  }
});

test('the same random numbers give the same board', () => {
  const a = placeMines(createGame(9, 9, 10), 40, seededRandom(7));
  const b = placeMines(createGame(9, 9, 10), 40, seededRandom(7));
  assert.deepEqual(a.cells, b.cells);
});

test('a board can be packed with mines everywhere except the safe area', () => {
  const game = placeMines(createGame(5, 5, 16), 12, seededRandom(3));
  assert.equal(game.cells.filter((cell) => cell.mine).length, 16);
  assert.throws(() => placeMines(createGame(5, 5, 17), 12, seededRandom(3)), RangeError);
});

test('every square counts the mines around it', () => {
  const game = gameFrom([
    '*....',
    '.....',
    '..*..',
    '.***.',
    '.....',
  ]);
  assert.deepEqual(counts(game), [
    '*1000',
    '12110',
    '13*31',
    '1***1',
    '12321',
  ]);
});

test('the first reveal lays the mines and is always safe', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const game = reveal(createGame(9, 9, 10), 40, seededRandom(seed));
    assert.equal(game.state, 'playing');
    assert.equal(game.cells.filter((cell) => cell.mine).length, 10);
    assert.equal(game.cells[40].revealed, true);
  }
});

test('revealing a numbered square shows just that square', () => {
  const game = reveal(gameFrom(['*....', '.....', '.....', '.....', '....*']), 1);
  assert.equal(game.cells[1].revealed, true);
  assert.equal(game.cells.filter((cell) => cell.revealed).length, 1);
  assert.equal(game.state, 'playing');
});

test('revealing a mine loses', () => {
  const game = reveal(gameFrom(['*....', '.....', '.....', '.....', '....*']), 0);
  assert.equal(game.state, 'lost');
  assert.equal(game.exploded, 0);
});

test('nothing more can be revealed once the game is lost', () => {
  const lost = reveal(gameFrom(['*....', '.....', '.....', '.....', '....*']), 0);
  assert.equal(reveal(lost, 1), lost);
});

test('revealing leaves the original game unchanged', () => {
  const before = gameFrom(['*....', '.....', '.....', '.....', '....*']);
  reveal(before, 1);
  assert.equal(before.cells[1].revealed, false);
});

test('revealing a square with no mines around it opens the whole empty area', () => {
  const game = reveal(gameFrom([
    '.....',
    '.....',
    '...**',
    '...*.',
    '...*.',
  ]), 0);
  assert.deepEqual(opened(game), [
    'ooooo',
    'ooooo',
    'ooo..',
    'ooo..',
    'ooo..',
  ]);
});

const TWO_CORNERS = ['*....', '.....', '.....', '.....', '....*'];

test('a flag goes on and comes off again', () => {
  const flagged = toggleFlag(gameFrom(TWO_CORNERS), 0);
  assert.equal(flagged.cells[0].flagged, true);
  assert.equal(toggleFlag(flagged, 0).cells[0].flagged, false);
});

test('a flagged square cannot be revealed', () => {
  const flagged = toggleFlag(gameFrom(TWO_CORNERS), 0);
  const game = reveal(flagged, 0);
  assert.equal(game.state, 'playing');
  assert.equal(game.cells[0].revealed, false);
});

test('flags can be placed before the first click without laying the mines', () => {
  const game = toggleFlag(createGame(9, 9, 10), 4);
  assert.equal(game.state, 'ready');
  assert.equal(reveal(game, 4), game);
});

test('revealed squares cannot be flagged', () => {
  const game = reveal(gameFrom(TWO_CORNERS), 1);
  assert.equal(toggleFlag(game, 1).cells[1].flagged, false);
});

test('an empty area opening around a flag leaves the flag alone', () => {
  const game = reveal(toggleFlag(gameFrom(['.....', '.....', '.....', '.....', '....*']), 2), 0);
  assert.equal(game.cells[2].flagged, true);
  assert.equal(game.cells[2].revealed, false);
  assert.equal(game.cells[3].revealed, true);
});

test('revealing every safe square wins', () => {
  let game = gameFrom(['*....', '.....', '.....', '.....', '.....']);
  game = reveal(game, 1);
  game = reveal(game, 5);
  assert.equal(game.state, 'playing');
  game = reveal(game, 24); // opens everything else
  assert.equal(game.state, 'won');
});

test('flags are not needed to win, and every mine is flagged once you do', () => {
  const game = reveal(gameFrom(['.....', '.....', '.....', '.....', '....*']), 0);
  assert.equal(game.state, 'won');
  assert.equal(game.cells[24].flagged, true);
  assert.equal(minesLeft(game), 0);
});

test('nothing changes after a win', () => {
  const won = reveal(gameFrom(['.....', '.....', '.....', '.....', '....*']), 0);
  assert.equal(toggleFlag(won, 24), won);
  assert.equal(reveal(won, 24), won);
});

// The 2 at row 1, column 1 touches the mines at row 0, columns 0 and 2.
const CHORD = ['*.*..', '.....', '.....', '.....', '.....'];

test('chording a number with all its flags placed reveals its other neighbours', () => {
  let game = reveal(gameFrom(CHORD), 6);
  game = toggleFlag(toggleFlag(game, 0), 2);
  game = chord(game, 6);
  assert.equal(game.state, 'won');
  assert.equal(game.cells[1].revealed, true);
  assert.equal(game.cells[0].revealed, false);
});

test('chording does nothing until the right number of flags is placed', () => {
  let game = reveal(gameFrom(CHORD), 6);
  game = toggleFlag(game, 0);
  assert.equal(chord(game, 6), game);
});

test('chording with a wrong flag sets off the mine it missed', () => {
  let game = reveal(gameFrom(CHORD), 6);
  game = toggleFlag(toggleFlag(game, 0), 1);
  game = chord(game, 6);
  assert.equal(game.state, 'lost');
  assert.equal(game.exploded, 2);
});

test('chording a hidden or empty square does nothing', () => {
  const game = reveal(gameFrom(CHORD), 6);
  assert.equal(chord(game, 7), game);
  const opened = reveal(game, 24);
  assert.equal(chord(opened, 24), opened);
});

test('the mine counter is mines minus flags, and can go negative', () => {
  let game = gameFrom(TWO_CORNERS);
  assert.equal(minesLeft(game), 2);
  game = toggleFlag(game, 0);
  assert.equal(minesLeft(game), 1);
  game = toggleFlag(toggleFlag(game, 3), 7);
  assert.equal(minesLeft(game), -1);
});

test('every standard difficulty can be played from any first click', () => {
  for (const { width, height, mines } of Object.values(DIFFICULTIES)) {
    for (const first of [0, width - 1, Math.floor((width * height) / 2), width * height - 1]) {
      const game = reveal(createGame(width, height, mines), first, seededRandom(first + 1));
      assert.equal(game.cells.filter((cell) => cell.mine).length, mines);
      assert.notEqual(game.state, 'lost');
    }
  }
});

test('boards must be between 5x5 and 30x24', () => {
  assert.doesNotThrow(() => createGame(LIMITS.minWidth, LIMITS.minHeight, 1));
  assert.doesNotThrow(() => createGame(LIMITS.maxWidth, LIMITS.maxHeight, 1));
  for (const [width, height] of [[4, 9], [31, 9], [9, 4], [9, 25], [9.5, 9], [NaN, 9], [9, Infinity]]) {
    assert.throws(() => createGame(width, height, 1), RangeError, `${width} x ${height}`);
  }
});

test('a board needs at least one mine and room for a safe first click', () => {
  assert.equal(maxMines(9, 9), 72);
  assert.doesNotThrow(() => createGame(9, 9, 72));
  assert.throws(() => createGame(9, 9, 73), RangeError);
  assert.throws(() => createGame(9, 9, 0), RangeError);
  assert.throws(() => createGame(9, 9, 2.5), RangeError);
});

test('the most crowded board allowed is still playable', () => {
  const { maxWidth: width, maxHeight: height } = LIMITS;
  const game = reveal(createGame(width, height, maxMines(width, height)), 0, seededRandom(1));
  assert.equal(game.state, 'playing');
});
