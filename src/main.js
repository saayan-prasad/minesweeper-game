// Entry point: wires the game rules to the page.

import { createGame } from './game.js';
import { buildBoard, renderBoard } from './ui.js';

const game = createGame(9, 9, 10);

buildBoard(game);
renderBoard(game);
