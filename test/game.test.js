import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame } from '../src/game.js';

test('a new game has a hidden square for every position and no mines yet', () => {
  const game = createGame(9, 6, 10);
  assert.equal(game.cells.length, 54);
  assert.ok(game.cells.every((cell) => !cell.mine && !cell.revealed && !cell.flagged));
  assert.equal(game.mineCount, 10);
  assert.equal(game.state, 'ready');
});
