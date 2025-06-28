// Drawing the game on the page. These functions read the game and update
// the page; they never change the game itself.

import { DIFFICULTIES, LIMITS, maxMines, minesLeft } from './game.js';
import { formatTime, formatFinishTime } from './timer.js';

const boardEl = document.getElementById('board');
const minesLeftEl = document.getElementById('mines-left');
const statusEl = document.getElementById('status');
const timerEl = document.getElementById('timer');

const MINE = '💣';
const FLAG = '🚩';
const WRONG_FLAG = '❌';
const LONG_PRESS_MS = 400;

// Creates one square per cell. Called for every new game, since the size can change.
export function buildBoard(game) {
  boardEl.style.setProperty('--cols', game.width);
  boardEl.style.setProperty('--rows', game.height);
  boardEl.replaceChildren();
  for (let index = 0; index < game.cells.length; index++) {
    const square = document.createElement('button');
    square.type = 'button';
    square.dataset.index = index;
    boardEl.append(square);
  }
}

// Left click (or tap) reveals, right click (or a long press on a touch screen) flags.
// Set up once; the handlers get the index of the square.
export function attachBoardEvents({ onReveal, onFlag }) {
  let pressTimer = null;
  let longPressed = false; // a long press flagged, so swallow the click that follows

  const indexOf = (event) => {
    const square = event.target.closest('.square');
    return square ? Number(square.dataset.index) : null;
  };

  boardEl.addEventListener('click', (event) => {
    const index = indexOf(event);
    if (longPressed) longPressed = false;
    else if (index !== null) onReveal(index);
  });

  boardEl.addEventListener('contextmenu', (event) => {
    event.preventDefault();
    const index = indexOf(event);
    // Some phones also fire contextmenu on a long press: don't flag twice.
    if (index === null || longPressed) return;
    clearTimeout(pressTimer);
    onFlag(index);
  });

  boardEl.addEventListener('pointerdown', (event) => {
    longPressed = false;
    if (event.pointerType !== 'touch') return;
    const index = indexOf(event);
    if (index === null) return;
    pressTimer = setTimeout(() => {
      longPressed = true;
      onFlag(index);
    }, LONG_PRESS_MS);
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
    boardEl.addEventListener(type, () => clearTimeout(pressTimer));
  }
}

// After a loss every mine is shown, the one that went off is highlighted
// and flags on squares without a mine are crossed out.
export function renderBoard(game) {
  const lost = game.state === 'lost';
  boardEl.classList.toggle('over', game.state === 'won' || lost);
  game.cells.forEach((cell, index) => {
    const square = boardEl.children[index];
    square.className = 'square';
    square.textContent = '';
    if (index === game.exploded) square.classList.add('exploded');
    if (lost && cell.flagged && !cell.mine) {
      square.classList.add('wrong');
      square.textContent = WRONG_FLAG;
    } else if (lost && cell.mine && !cell.flagged) {
      square.classList.add('open');
      square.textContent = MINE;
    } else if (cell.revealed) {
      square.classList.add('open');
      if (cell.mine) square.textContent = MINE;
      else if (cell.adjacent > 0) {
        square.textContent = cell.adjacent;
        square.classList.add(`n${cell.adjacent}`);
      }
    } else if (cell.flagged) {
      square.classList.add('flagged');
      square.textContent = FLAG;
    }
    square.setAttribute('aria-label', `${squareName(game, index)}: ${describe(cell, lost)}`);
  });
}

// "row 3, column 5", for screen readers.
function squareName(game, index) {
  return `row ${Math.floor(index / game.width) + 1}, column ${(index % game.width) + 1}`;
}

function describe(cell, lost) {
  if (lost && cell.flagged && !cell.mine) return 'wrongly flagged';
  if (lost && cell.mine && !cell.flagged) return 'mine';
  if (!cell.revealed) return cell.flagged ? 'flagged' : 'hidden';
  if (cell.mine) return 'mine';
  return cell.adjacent > 0 ? String(cell.adjacent) : 'empty';
}

export function renderMinesLeft(game) {
  minesLeftEl.textContent = `${FLAG} ${minesLeft(game)}`;
}

export function statusText(game, stopwatch) {
  switch (game.state) {
    case 'ready':
      return 'Click any square to start. The first click is always safe.';
    case 'won':
      return `You cleared the minefield in ${formatFinishTime(stopwatch.elapsedMs())}!`;
    case 'lost':
      return 'Boom! You hit a mine.';
    default:
      return 'Right-click or long-press a square to flag a mine.';
  }
}

export function renderStatus(game, stopwatch) {
  statusEl.textContent = statusText(game, stopwatch);
  statusEl.dataset.state = game.state;
}

// Reads the difficulty form as { width, height, mines }. Custom sizes are
// pulled back inside the limits, whatever was typed.
export function readSettings(form) {
  const data = new FormData(form);
  const level = data.get('level');
  if (level !== 'custom') return DIFFICULTIES[level] ?? DIFFICULTIES.beginner;
  const width = clamp(data.get('width'), LIMITS.minWidth, LIMITS.maxWidth);
  const height = clamp(data.get('height'), LIMITS.minHeight, LIMITS.maxHeight);
  const mines = clamp(data.get('mines'), LIMITS.minMines, maxMines(width, height));
  return { width, height, mines };
}

function clamp(text, min, max) {
  const value = Math.round(Number(text));
  return Number.isFinite(value) && text !== '' ? Math.min(max, Math.max(min, value)) : min;
}

export function renderTimer(stopwatch) {
  timerEl.textContent = `⏱ ${formatTime(stopwatch.elapsedMs())}`;
}
