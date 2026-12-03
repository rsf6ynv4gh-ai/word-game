// recipeRules.js — the linguistic checks behind each round's recipe.
// Every check returns a label plus pass/fail so the player sees exactly
// which part of the recipe a word satisfied.

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
const RARE_LETTERS = new Set(['J', 'Q', 'X', 'Z']);

export function startsWithVowel(word) {
  return VOWELS.has(word[0]);
}

export function hasDoubleLetter(word) {
  for (let i = 1; i < word.length; i++) {
    if (word[i] === word[i - 1]) return true;
  }
  return false;
}

export function hasNoRepeatedLetter(word) {
  return new Set(word).size === word.length;
}

export function containsLetter(word, letter) {
  return word.includes(letter);
}

export function hasInnerPalindrome(word) {
  for (let i = 0; i + 2 < word.length; i++) {
    if (word[i] === word[i + 2]) return true;
  }
  return false;
}

export function usesRareLetter(word) {
  return [...word].some((letter) => RARE_LETTERS.has(letter));
}

export function startsAndEndsSame(word) {
  return word.length > 1 && word[0] === word[word.length - 1];
}

// Can the word be built from the rack's tiles, counting duplicates?
export function fitsRack(word, rack) {
  const available = new Map();
  for (const letter of rack) available.set(letter, (available.get(letter) ?? 0) + 1);
  for (const letter of word) {
    const left = available.get(letter) ?? 0;
    if (left === 0) return false;
    available.set(letter, left - 1);
  }
  return true;
}

// The checklist shown to the player for the current round.
export function recipeChecklist(roundIndex, word) {
  const checks = [];
  const add = (label, pass) => checks.push({ label, pass: word ? pass : null });

  if (roundIndex === 0) {
    add('At least 5 letters', word.length >= 5);
    add('Starts with a vowel', startsWithVowel(word));
    add('Contains a double letter', hasDoubleLetter(word));
  } else if (roundIndex === 1) {
    add('At least 6 letters', word.length >= 6);
    add('No letter used twice', hasNoRepeatedLetter(word));
    add('Contains the letter R', containsLetter(word, 'R'));
  } else if (roundIndex === 2) {
    add('At least 5 letters', word.length >= 5);
    add('Hides a 3-letter palindrome inside', hasInnerPalindrome(word));
  } else if (roundIndex === 3) {
    add('At least 5 letters', word.length >= 5);
    add('Uses a rare letter (J, Q, X or Z)', usesRareLetter(word));
  } else {
    add('At least 7 letters', word.length >= 7);
    add('First and last letters match', startsAndEndsSame(word));
  }
  return checks;
}

export function recipeSatisfied(roundIndex, word) {
  return recipeChecklist(roundIndex, word).every((check) => check.pass === true);
}
