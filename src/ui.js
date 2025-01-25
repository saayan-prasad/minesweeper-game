// Drawing the game on the page. These functions read the game and update
// the page; they never change the game itself.

const boardEl = document.getElementById('board');

const MINE = '💣';

// Creates one square per cell. Called for every new game, since the size can change.
export function buildBoard(game) {
  boardEl.style.setProperty('--cols', game.width);
  boardEl.replaceChildren();
  for (let index = 0; index < game.cells.length; index++) {
    const square = document.createElement('button');
    square.type = 'button';
    square.dataset.index = index;
    boardEl.append(square);
  }
}

export function renderBoard(game) {
  game.cells.forEach((cell, index) => {
    const square = boardEl.children[index];
    square.className = 'square';
    square.textContent = '';
    if (cell.revealed) {
      square.classList.add('open');
      if (cell.mine) square.textContent = MINE;
      else if (cell.adjacent > 0) square.textContent = cell.adjacent;
    }
    square.setAttribute('aria-label', `${squareName(game, index)}: ${describe(cell)}`);
  });
}

// "row 3, column 5", for screen readers.
function squareName(game, index) {
  return `row ${Math.floor(index / game.width) + 1}, column ${(index % game.width) + 1}`;
}

function describe(cell) {
  if (!cell.revealed) return 'hidden';
  if (cell.mine) return 'mine';
  return cell.adjacent > 0 ? String(cell.adjacent) : 'empty';
}
