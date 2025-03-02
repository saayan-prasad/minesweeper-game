// Minesweeper rules. Nothing here touches the page, so it can be tested with `node --test`.

// Every board, custom ones included, must fit these limits: big enough to play,
// small enough to draw, and with room for the first click's safe area.
export const LIMITS = { minWidth: 5, maxWidth: 30, minHeight: 5, maxHeight: 24, minMines: 1 };

export function maxMines(width, height) {
  return width * height - 9;
}

// Throws a RangeError if a board's size or mine count is outside the limits.
export function checkSize(width, height, mines) {
  const within = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
  if (!within(width, LIMITS.minWidth, LIMITS.maxWidth)) {
    throw new RangeError(`Width must be a whole number from ${LIMITS.minWidth} to ${LIMITS.maxWidth}`);
  }
  if (!within(height, LIMITS.minHeight, LIMITS.maxHeight)) {
    throw new RangeError(`Height must be a whole number from ${LIMITS.minHeight} to ${LIMITS.maxHeight}`);
  }
  if (!within(mines, LIMITS.minMines, maxMines(width, height))) {
    throw new RangeError(`Mines must be a whole number from ${LIMITS.minMines} to ${maxMines(width, height)}`);
  }
}

// The standard board sizes.
export const DIFFICULTIES = {
  beginner: { width: 9, height: 9, mines: 10 },
  intermediate: { width: 16, height: 16, mines: 40 },
  expert: { width: 30, height: 16, mines: 99 },
};

// A game is a plain object. Every action returns a new one and never changes the old one.
//   width, height: the size of the board
//   mineCount:     how many mines it hides
//   cells:         width * height squares, row by row, each
//                  { mine, adjacent, revealed, flagged }
//   state:         'ready' until the first square is revealed (that is when the
//                  mines are laid), then 'playing', and finally 'won' once every
//                  safe square is revealed or 'lost' once a mine is hit
//   exploded:      index of the mine that was hit, or null
export function createGame(width, height, mineCount) {
  checkSize(width, height, mineCount);
  const cells = Array.from({ length: width * height }, () => ({
    mine: false,
    adjacent: 0,
    revealed: false,
    flagged: false,
  }));
  return { width, height, mineCount, cells, state: 'ready', exploded: null };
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

function isOver(game) {
  return game.state === 'won' || game.state === 'lost';
}

// Reveals the square at `index`. The first reveal of a game lays the mines.
// Flagged and already revealed squares are left alone.
export function reveal(game, index, random = Math.random) {
  const cell = game.cells[index];
  if (isOver(game) || cell.revealed || cell.flagged) return game;
  if (game.state === 'ready') game = { ...placeMines(game, index, random), state: 'playing' };
  return checkForWin(openSquares(game, [index]));
}

// Clicking a revealed number whose mines are all flagged reveals the rest of
// its neighbours in one go. A wrong flag means one of them is a mine.
export function chord(game, index) {
  const cell = game.cells[index];
  if (game.state !== 'playing' || !cell.revealed || cell.adjacent === 0) return game;
  const around = neighbours(game, index);
  const flags = around.filter((n) => game.cells[n].flagged).length;
  if (flags !== cell.adjacent) return game;
  return checkForWin(openSquares(game, around));
}

// The game is won when the only hidden squares left are the mines,
// which then all get flagged.
function checkForWin(game) {
  if (game.state !== 'playing') return game;
  const hidden = game.cells.filter((cell) => !cell.revealed).length;
  if (hidden !== game.mineCount) return game;
  const cells = game.cells.map((cell) => (cell.mine ? { ...cell, flagged: true } : cell));
  return { ...game, cells, state: 'won' };
}

// Opens the given squares. A square with no mines around it also opens its
// neighbours, so whole empty areas open at once. Hitting a mine loses the game.
function openSquares(game, indexes) {
  const cells = game.cells.map((cell) => ({ ...cell }));
  const toOpen = [...indexes];
  while (toOpen.length > 0) {
    const index = toOpen.pop();
    const cell = cells[index];
    if (cell.revealed || cell.flagged) continue;
    cell.revealed = true;
    if (cell.mine) return { ...game, cells, state: 'lost', exploded: index };
    if (cell.adjacent === 0) toOpen.push(...neighbours(game, index));
  }
  return { ...game, cells };
}

// Puts a flag on a hidden square, or takes it off again. Flags mark suspected
// mines, and a flagged square cannot be revealed until the flag is removed.
export function toggleFlag(game, index) {
  const cell = game.cells[index];
  if (isOver(game) || cell.revealed) return game;
  const cells = game.cells.slice();
  cells[index] = { ...cell, flagged: !cell.flagged };
  return { ...game, cells };
}

// Mines minus flags placed: what the mine counter shows. Can go below zero
// if more squares are flagged than there are mines.
export function minesLeft(game) {
  return game.mineCount - game.cells.filter((cell) => cell.flagged).length;
}
