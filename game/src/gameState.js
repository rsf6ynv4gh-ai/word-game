// gameState.js — one run of Lexicon Lab: five recipe rounds, scoring,
// hints and the final grade. Pure state transitions, no DOM access.

import { ROUNDS, DICTIONARY } from './wordData.js';
import { fitsRack, recipeSatisfied } from './recipeRules.js';

export const HINT_COST = 25;
export const FAILED_ATTEMPT_COST = 15;

export function createGame() {
  return {
    phase: 'start', // start | play | end
    roundIndex: 0,
    picked: [], // rack tile indexes, in the order the player chose them
    score: 0,
    failedAttempts: 0,
    hintLevel: 0, // 0 none, 1 first letter shown, 2 full solution shown
    feedback: null, // { kind: 'good' | 'bad' | 'neutral', text }
    results: [], // { round, word, points } per finished round
    lastWord: '',
  };
}

export function currentRound(state) {
  return ROUNDS[state.roundIndex];
}

export function pickedWord(state) {
  const rack = currentRound(state).rack;
  return state.picked.map((index) => rack[index]).join('');
}

export function startRun(state) {
  state.phase = 'play';
  state.roundIndex = 0;
  state.picked = [];
  state.score = 0;
  state.failedAttempts = 0;
  state.hintLevel = 0;
  state.results = [];
  state.lastWord = '';
  state.feedback = {
    kind: 'neutral',
    text: 'Round 1: build a word from the tiles that fits the recipe, then press Serve Word.',
  };
  return state;
}

export function pickTile(state, tileIndex) {
  if (state.phase !== 'play') return state;
  if (state.picked.includes(tileIndex)) return state;
  state.picked.push(tileIndex);
  return state;
}

export function unpickLastTile(state) {
  state.picked.pop();
  return state;
}

export function clearPicked(state) {
  state.picked = [];
  return state;
}

export function typeLetter(state, letter) {
  const rack = currentRound(state).rack;
  const wanted = letter.toUpperCase();
  for (let i = 0; i < rack.length; i++) {
    if (rack[i] === wanted && !state.picked.includes(i)) {
      state.picked.push(i);
      return state;
    }
  }
  return state;
}

function roundPoints(state, word) {
  const rareBonus = [...word].filter((letter) => 'JQXZ'.includes(letter)).length * 10;
  const raw = 100 + word.length * 10 + rareBonus
    - state.failedAttempts * FAILED_ATTEMPT_COST
    - state.hintLevel * HINT_COST;
  return Math.max(10, raw);
}

function finishRound(state, word, points, note) {
  state.results.push({ round: state.roundIndex + 1, word, points });
  state.score += points;
  state.lastWord = word;
  if (state.roundIndex >= ROUNDS.length - 1) {
    state.phase = 'end';
    state.feedback = { kind: 'good', text: note };
  } else {
    state.roundIndex += 1;
    state.picked = [];
    state.failedAttempts = 0;
    state.hintLevel = 0;
    state.feedback = { kind: 'good', text: note };
  }
  return state;
}

export function serveWord(state) {
  if (state.phase !== 'play') return state;
  const word = pickedWord(state);
  const round = currentRound(state);

  if (word.length < 3) {
    state.feedback = { kind: 'bad', text: 'Pick at least 3 tiles before serving a word.' };
    return state;
  }
  if (!fitsRack(word, round.rack)) {
    state.failedAttempts += 1;
    state.feedback = { kind: 'bad', text: `"${word}" uses letters that are not on the rack.` };
    return state;
  }
  if (!DICTIONARY.has(word)) {
    state.failedAttempts += 1;
    state.feedback = { kind: 'bad', text: `"${word}" is not in the lab dictionary. Try another combination.` };
    return state;
  }
  if (!recipeSatisfied(state.roundIndex, word)) {
    state.failedAttempts += 1;
    state.feedback = {
      kind: 'bad',
      text: `"${word}" is a real word, but it misses part of the recipe. Check the list on the left.`,
    };
    return state;
  }

  const points = roundPoints(state, word);
  return finishRound(state, word, points, `"${word}" fits the recipe. +${points} points.`);
}

export function skipRound(state) {
  if (state.phase !== 'play') return state;
  const solution = currentRound(state).solution;
  return finishRound(state, '—', 0, `Skipped. One word that fit was "${solution}".`);
}

export function useHint(state) {
  if (state.phase !== 'play') return state;
  const solution = currentRound(state).solution;
  if (state.hintLevel === 0) {
    state.hintLevel = 1;
    state.feedback = {
      kind: 'neutral',
      text: `Hint: one fitting word starts with "${solution[0]}". (−${HINT_COST} points on this round)`,
    };
  } else if (state.hintLevel === 1) {
    state.hintLevel = 2;
    state.feedback = {
      kind: 'neutral',
      text: `Hint: "${solution}" fits this recipe. Build it from the tiles. (−${HINT_COST} more points)`,
    };
  }
  return state;
}

export function finalGrade(state) {
  const solved = state.results.filter((result) => result.points > 0).length;
  if (solved === ROUNDS.length && state.score >= 650) return 'S';
  if (solved === ROUNDS.length) return 'A';
  if (solved >= 4) return 'B';
  if (solved >= 3) return 'C';
  return 'D';
}
