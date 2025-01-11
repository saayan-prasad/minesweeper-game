// Minesweeper rules. Nothing here touches the page, so it can be tested with `node --test`.

// A game is a plain object. Every action returns a new one and never changes the old one.
//   width, height: the size of the board
//   mineCount:     how many mines it hides
//   cells:         width * height squares, row by row, each
//                  { mine, adjacent, revealed, flagged }
//   state:         'ready' until the first square is revealed
export function createGame(width, height, mineCount) {
  const cells = Array.from({ length: width * height }, () => ({
    mine: false,
    adjacent: 0,
    revealed: false,
    flagged: false,
  }));
  return { width, height, mineCount, cells, state: 'ready' };
}

// The up to eight squares touching the square at `index`.
export function neighbours(game, index) {
  const { width, height } = game;
  const row = Math.floor(index / width);
  const col = index % width;
  const result = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const r = row + dr;
      const c = col + dc;
      if ((dr !== 0 || dc !== 0) && r >= 0 && r < height && c >= 0 && c < width) result.push(r * width + c);
    }
  }
  return result;
}

// Puts mines on exactly the given squares and counts, for every square,
// how many of its neighbours are mines.
export function layMines(game, mineIndexes) {
  const cells = game.cells.map((cell) => ({ ...cell, mine: false }));
  for (const index of mineIndexes) cells[index].mine = true;
  cells.forEach((cell, index) => {
    cell.adjacent = neighbours(game, index).filter((n) => cells[n].mine).length;
  });
  return { ...game, cells };
}

// Lays the mines at random, keeping the first square clicked and its neighbours
// clear so the first click always opens up some space. `random` returns numbers
// in [0, 1) like Math.random; tests pass a predictable one.
export function placeMines(game, firstIndex, random = Math.random) {
  const safe = new Set([firstIndex, ...neighbours(game, firstIndex)]);
  const candidates = game.cells.map((_, index) => index).filter((index) => !safe.has(index));
  if (candidates.length < game.mineCount) throw new RangeError('Not enough room for the mines');

  // A partial Fisher-Yates shuffle: the first mineCount candidates end up a fair random pick.
  for (let i = 0; i < game.mineCount; i++) {
    const j = i + Math.floor(random() * (candidates.length - i));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  return layMines(game, candidates.slice(0, game.mineCount));
}
