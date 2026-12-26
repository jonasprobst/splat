/**
 * What the flies carry: syllables from consonant + vowel combinations, or single letters.
 */

export const CONSONANTS = [
  'B', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M',
  'N', 'P', 'Qu', 'R', 'S', 'Sch', 'St', 'T', 'W', 'Z'
];

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

/** Letters with one clear sound of their own (letters mode). */
export const LETTERS = [
  'A', 'E', 'I', 'O', 'U',
  'B', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'Sch', 'T', 'W', 'Z'
];

export const MODES = {
  letters: 'letters',
  syllables: 'syllables'
};

/** Letters whose sounds are too close to tell apart for beginners. */
const SOUND_ALIKES = { B: 'P', P: 'B', D: 'T', T: 'D', G: 'K', K: 'G', M: 'N', N: 'M' };

export const CASE_MODES = {
  upper: 'upper',
  lower: 'lower',
  capitalize: 'capitalize'
};

/** Combinations that are not natural German syllables. */
const EXCLUDED_SYLLABLES = new Set(['QuU']);

/** Build all possible CV syllables from selected consonants and vowels. */
export function buildPool(selectedConsonants, selectedVowels) {
  const pool = [];
  for (const c of selectedConsonants) {
    for (const v of selectedVowels) {
      const syllable = c + v;
      if (!EXCLUDED_SYLLABLES.has(syllable)) pool.push(syllable);
    }
  }
  return pool;
}

/** Everything that can appear in a game with these settings. */
export function buildGamePool(settings) {
  return settings.mode === MODES.letters
    ? [...settings.letters]
    : buildPool(settings.consonants, settings.vowels);
}

/** Path of the recording for a letter or syllable, in any letter case. */
export function clipPath(text) {
  const name = text.toLowerCase();
  const isLetter = LETTERS.some(letter => letter.toLowerCase() === name);
  return `sounds/${isLetter ? 'letters' : 'syllables'}/${name}.mp3`;
}

/** Apply case mode to a syllable. Handles digraphs correctly. */
export function applyCase(syllable, caseMode) {
  switch (caseMode) {
    case CASE_MODES.upper:
      return syllable.toUpperCase();
    case CASE_MODES.lower:
      return syllable.toLowerCase();
    case CASE_MODES.capitalize:
      // First letter uppercase, rest lowercase
      return syllable.charAt(0).toUpperCase() + syllable.slice(1).toLowerCase();
    default:
      return syllable;
  }
}

/** Fisher-Yates shuffle (returns new array). */
export function shuffleArray(arr) {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Pick syllables or letters for one round.
 * A letter never competes with one that sounds almost the same.
 * Returns { correct, all } where all includes correct + distractors, shuffled.
 * Fly count is reduced if pool is too small.
 */
export function pickRoundSyllables(pool, desiredFlyCount, caseMode) {
  const [correct, ...others] = shuffleArray(pool);
  const distractors = others.filter(item => item !== SOUND_ALIKES[correct]);
  const picked = [correct, ...distractors.slice(0, desiredFlyCount - 1)];

  return {
    correct: applyCase(correct, caseMode),
    all: shuffleArray(picked).map(s => applyCase(s, caseMode))
  };
}

/** Get a random fly count between 4 and 6. */
export function randomFlyCount() {
  return 4 + Math.floor(Math.random() * 3); // 4, 5, or 6
}
