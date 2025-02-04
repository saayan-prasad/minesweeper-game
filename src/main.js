// Entry point: wires the game rules to the page.

import { chord, createGame, reveal, toggleFlag } from './game.js';
import { attachBoardEvents, buildBoard, renderBoard, renderMinesLeft } from './ui.js';

let game = createGame(9, 9, 10);

// Clicking a hidden square reveals it; clicking a revealed number chords.
function onReveal(index) {
  game = game.cells[index].revealed ? chord(game, index) : reveal(game, index);
  render();
}

function onFlag(index) {
  game = toggleFlag(game, index);
  render();
}

function render() {
  renderBoard(game);
  renderMinesLeft(game);
}

attachBoardEvents({ onReveal, onFlag });
buildBoard(game);
render();
