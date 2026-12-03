// inputControls.js — mouse and keyboard input: tile clicks, action buttons,
// letter typing, Enter to serve, Backspace to undo, Escape to clear.

import {
  startRun, pickTile, unpickLastTile, clearPicked, typeLetter,
  serveWord, skipRound, useHint,
} from './gameState.js';

export function bindControls(root, state, rerender) {
  root.addEventListener('click', (event) => {
    const tile = event.target.closest('[data-tile]');
    if (tile) {
      pickTile(state, Number(tile.dataset.tile));
      rerender();
      return;
    }
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const action = button.dataset.action;
    if (action === 'start') startRun(state);
    else if (action === 'serve') serveWord(state);
    else if (action === 'backspace') unpickLastTile(state);
    else if (action === 'clear') clearPicked(state);
    else if (action === 'hint') useHint(state);
    else if (action === 'skip') skipRound(state);
    rerender();
  });

  document.addEventListener('keydown', (event) => {
    if (state.phase === 'start' && event.key === 'Enter') {
      startRun(state);
      rerender();
      return;
    }
    if (state.phase !== 'play') return;
    if (event.key === 'Enter') serveWord(state);
    else if (event.key === 'Backspace') unpickLastTile(state);
    else if (event.key === 'Escape') clearPicked(state);
    else if (/^[a-zA-Z]$/.test(event.key)) typeLetter(state, event.key);
    else return;
    event.preventDefault();
    rerender();
  });
}
