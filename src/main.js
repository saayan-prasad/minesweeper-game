// Entry point: wires the game rules to the page.

import { chord, createGame, reveal, toggleFlag } from './game.js';
import { attachBoardEvents, buildBoard, renderBoard } from './ui.js';

let game = createGame(9, 9, 10);

// Clicking a hidden square reveals it; clicking a revealed number chords.
function onReveal(index) {
  game = game.cells[index].revealed ? chord(game, index) : reveal(game, index);
  renderBoard(game);
}

function onFlag(index) {
  game = toggleFlag(game, index);
  renderBoard(game);
}

attachBoardEvents({ onReveal, onFlag });
buildBoard(game);
renderBoard(game);
