// renderBoard.js — draws the whole screen from game state: header, recipe
// card with its live checklist, the tile rack, feedback and the how-to-play
// panel that stays visible so the rules are always on screen.

import { ROUNDS } from './wordData.js';
import { recipeChecklist } from './recipeRules.js';
import { currentRound, pickedWord, finalGrade } from './gameState.js';

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

function renderHeader(state) {
  return `
    <header class="topbar">
      <div class="title-block">
        <h1>Lexicon Lab</h1>
        <p class="tagline">A word-recipe game: cook real words that fit each round's linguistic recipe.</p>
      </div>
      <div class="score-chip">
        <div class="score-value">${state.score}</div>
        <div class="score-label">Score</div>
      </div>
    </header>`;
}

function renderHowToPlay() {
  return `
    <section class="panel howto-panel" aria-label="How to play">
      <h2>How to play</h2>
      <p><strong>The twist:</strong> you do not guess a hidden word. Each round gives a
      <em>recipe</em> — a set of wordplay rules such as “starts with a vowel and hides a
      double letter” — plus a rack of letter tiles. Any real dictionary word you build
      from the tiles that satisfies every line of the recipe wins the round.</p>
      <h3>Controls</h3>
      <ul>
        <li>Click tiles, or type letters on the keyboard, to build your word.</li>
        <li><kbd>Enter</kbd> serves the word, <kbd>Backspace</kbd> removes the last tile,
        <kbd>Esc</kbd> clears the word.</li>
        <li>Hint reveals a fitting word's first letter, then the word itself, for points.</li>
        <li>Skip ends the round for 0 points and shows one word that fit.</li>
      </ul>
      <h3>Scoring</h3>
      <ul>
        <li>100 points per solved round, +10 per letter, +10 per rare letter (J, Q, X, Z).</li>
        <li>Each failed serve costs 15 points, each hint level costs 25.</li>
        <li>Five rounds, then a final grade from D to S.</li>
      </ul>
    </section>`;
}

function renderProgress(state) {
  const dots = ROUNDS.map((_, index) => {
    const cls = index < state.results.length ? 'done' : index === state.roundIndex ? 'current' : '';
    return `<span class="dot ${cls}"></span>`;
  }).join('');
  return `<div class="progress" aria-label="Round progress">${dots}</div>`;
}

function renderChecklist(state) {
  const word = pickedWord(state);
  const items = recipeChecklist(state.roundIndex, word).map((check) => {
    if (check.pass === null) return `<li class="idle"><span class="mark">○</span>${escapeHtml(check.label)}</li>`;
    return check.pass
      ? `<li class="pass"><span class="mark">✓</span>${escapeHtml(check.label)}</li>`
      : `<li class="fail"><span class="mark">✗</span>${escapeHtml(check.label)}</li>`;
  }).join('');
  return `<ul class="checklist">${items}</ul>`;
}

function renderSlots(state) {
  const word = pickedWord(state);
  const slots = [];
  const count = Math.max(word.length, 5);
  for (let i = 0; i < count; i++) {
    slots.push(word[i]
      ? `<span class="slot filled">${escapeHtml(word[i])}</span>`
      : '<span class="slot empty">·</span>');
  }
  return `<div class="word-slots" aria-label="Your word">${slots.join('')}</div>`;
}

function renderRack(state) {
  const rack = currentRound(state).rack;
  const tiles = [...rack].map((letter, index) => {
    const used = state.picked.includes(index);
    return `<button class="tile${used ? ' used' : ''}" data-tile="${index}" ${used ? 'disabled' : ''}>${escapeHtml(letter)}</button>`;
  }).join('');
  return `<div class="rack" aria-label="Letter tiles">${tiles}</div>`;
}

function renderFeedback(state) {
  if (!state.feedback) return '';
  return `<div class="feedback ${state.feedback.kind}" role="status">${escapeHtml(state.feedback.text)}</div>`;
}

function renderStartScreen(state) {
  return `
    ${renderHeader(state)}
    <div class="layout">
      ${renderHowToPlay()}
      <section class="panel">
        <h2>Five recipes, one rack of tiles at a time</h2>
        <p>Each round deals ten letter tiles and a recipe. Build any dictionary word from
        the tiles that ticks every line of the recipe. The checklist updates live as you
        pick tiles, so you always see which rule you are missing.</p>
        <p>Round 1 asks for a word of at least 5 letters that starts with a vowel and
        contains a double letter. Later rounds hide palindromes, demand rare letters and
        finish with a word that ends where it began.</p>
        <div class="controls">
          <button class="action" data-action="start">Start the lab</button>
        </div>
        ${renderFeedback(state)}
      </section>
    </div>`;
}

function renderPlayScreen(state) {
  const round = currentRound(state);
  return `
    ${renderHeader(state)}
    <div class="layout">
      <div>
        <section class="panel">
          ${renderProgress(state)}
          <div class="recipe-card">
            <div class="round-label">Round ${state.roundIndex + 1} of ${ROUNDS.length} — recipe</div>
            <p class="recipe-text">${escapeHtml(round.recipe)}</p>
            <p class="recipe-flavor">${escapeHtml(round.flavor)}</p>
          </div>
          <h3>Recipe checklist</h3>
          ${renderChecklist(state)}
          <p>Failed serves this round: ${state.failedAttempts}</p>
        </section>
        <div style="height:16px"></div>
        ${renderHowToPlay()}
      </div>
      <section class="panel">
        <h2>Your word</h2>
        ${renderSlots(state)}
        <h3>Letter tiles</h3>
        ${renderRack(state)}
        <div class="controls">
          <button class="action" data-action="serve">Serve Word</button>
          <button class="action secondary" data-action="backspace">Remove Last</button>
          <button class="action secondary" data-action="clear">Clear</button>
          <button class="action teal" data-action="hint">Hint</button>
          <button class="action secondary" data-action="skip">Skip Round</button>
        </div>
        ${renderFeedback(state)}
      </section>
    </div>`;
}

function renderEndScreen(state) {
  const rows = state.results.map((result) => `
    <tr><td>Round ${result.round}</td><td>${escapeHtml(result.word)}</td><td>${result.points}</td></tr>`).join('');
  return `
    ${renderHeader(state)}
    <div class="layout">
      ${renderHowToPlay()}
      <section class="panel end-screen">
        <h2>Lab report</h2>
        <div class="grade">${finalGrade(state)}</div>
        <p class="final-score">Final score: ${state.score}</p>
        <table>
          <tr><th>Round</th><th>Word served</th><th>Points</th></tr>
          ${rows}
        </table>
        <div class="controls" style="justify-content:center">
          <button class="action" data-action="start">Play Again</button>
        </div>
        ${renderFeedback(state)}
      </section>
    </div>`;
}

export function renderApp(root, state) {
  if (state.phase === 'start') root.innerHTML = renderStartScreen(state);
  else if (state.phase === 'end') root.innerHTML = renderEndScreen(state);
  else root.innerHTML = renderPlayScreen(state);
}
