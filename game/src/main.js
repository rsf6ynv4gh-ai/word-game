// main.js — boots Lexicon Lab: creates the game state, renders it, and
// binds mouse and keyboard controls. With ?shot=… it renders a fixed
// moment of a run for screenshots instead.

import { createGame } from './gameState.js';
import { renderApp } from './renderBoard.js';
import { bindControls } from './inputControls.js';
import { shotState } from './shotStates.js';

const root = document.getElementById('app');
const shot = new URLSearchParams(location.search).get('shot');
const state = shot ? shotState(shot) : createGame();

function rerender() {
  renderApp(root, state);
}

bindControls(root, state, rerender);
rerender();
