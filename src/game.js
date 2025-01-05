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
