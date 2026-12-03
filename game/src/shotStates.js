// shotStates.js — deterministic screen states for the maker's screenshots.
// Opening the page with ?shot=start, ?shot=play or ?shot=end renders that
// exact moment of a real run, so screenshots are honest browser renders.

import { createGame, startRun, typeLetter, serveWord } from './gameState.js';

function playMidRoundState() {
  const state = createGame();
  startRun(state);
  // Solve round 1, then sit mid-round-2 with a word built and one failed
  // serve on record, so the screenshot shows tiles, checklist and feedback.
  for (const letter of 'EERIE') typeLetter(state, letter);
  serveWord(state);
  for (const letter of 'SIGNAL') typeLetter(state, letter);
  serveWord(state); // real word, but it has no R, so the recipe fails
  state.picked = [];
  for (const letter of 'GARDE') typeLetter(state, letter);
  return state;
}

function endState() {
  const state = createGame();
  startRun(state);
  for (const word of ['EERIE', 'GARDEN', 'LEVEL', 'PIZZA', 'DECODED']) {
    for (const letter of word) typeLetter(state, letter);
    serveWord(state);
  }
  return state;
}

export function shotState(name) {
  if (name === 'play') return playMidRoundState();
  if (name === 'end') return endState();
  return createGame();
}
