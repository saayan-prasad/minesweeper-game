// Entry point: wires the game rules to the page.

import { chord, createGame, reveal, toggleFlag } from './game.js';
import { attachBoardEvents, buildBoard, renderBoard, renderMinesLeft, renderStatus } from './ui.js';

let game;

// Clicking a hidden square reveals it; clicking a revealed number chords.
function onReveal(index) {
  game = game.cells[index].revealed ? chord(game, index) : reveal(game, index);
  render();
}

function onFlag(index) {
  game = toggleFlag(game, index);
  render();
}

function newGame() {
  game = createGame(9, 9, 10);
  buildBoard(game);
  render();
}

function render() {
  renderBoard(game);
  renderMinesLeft(game);
  renderStatus(game);
}

attachBoardEvents({ onReveal, onFlag });
document.getElementById('new-game').addEventListener('click', newGame);
newGame();
