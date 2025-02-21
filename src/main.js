// Entry point: wires the game rules to the page.

import { DIFFICULTIES, chord, createGame, reveal, toggleFlag } from './game.js';
import { attachBoardEvents, buildBoard, readSettings, renderBoard, renderMinesLeft, renderStatus } from './ui.js';

const difficultyDialog = document.getElementById('difficulty-dialog');
const difficultyForm = document.getElementById('difficulty-form');

let settings = DIFFICULTIES.beginner;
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
  game = createGame(settings.width, settings.height, settings.mines);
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
document.getElementById('difficulty').addEventListener('click', () => difficultyDialog.showModal());
difficultyForm.addEventListener('submit', (event) => {
  // The dialog closes by itself; only Start changes the board.
  if (event.submitter?.value !== 'start') return;
  settings = readSettings(difficultyForm);
  newGame();
});
newGame();
