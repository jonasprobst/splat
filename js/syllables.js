/**
 * What the flies carry: syllables from consonant + vowel combinations, or single letters.
 */

export const CONSONANTS = [
  'B', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M',
  'N', 'P', 'Qu', 'R', 'S', 'Sch', 'St', 'T', 'W', 'Z'
];

export const VOWELS = ['A', 'E', 'I', 'O', 'U'];

/**
 * New letters per stage (letters mode), in the order of the Kieler Leseaufbau:
 * long vowels and sounds that can be stretched first, short stop sounds later.
 */
export const LETTER_STAGES = [
  ['A', 'E', 'I', 'O', 'U', 'M', 'R', 'S'],
  ['N', 'F', 'L'],
  ['H', 'W', 'Z'],
  ['P', 'T', 'K'],
  ['B', 'D', 'G', 'Sch', 'J']
];

/** Letters with one clear sound of their own, easiest first. */
export const LETTERS = LETTER_STAGES.flat();

/** All letters known at a stage (1-based): its new ones plus those of the stages before. */
export function lettersUpToStage(stage) {
  return LETTER_STAGES.slice(0, stage).flat();
}

/** New consonants per stage (syllables mode): the same steps as the letters, always with all vowels. */
export const CONSONANT_STAGES = [
  ...LETTER_STAGES.map(stage => stage.filter(letter => !VOWELS.includes(letter))),
  ['Qu', 'St']
];

/** All consonants known at a stage (1-based). */
export function consonantsUpToStage(stage) {
  return CONSONANT_STAGES.slice(0, stage).flat();
}

/** The syllable stage (1-based) that matches a selection exactly, or 0 for a custom selection. */
export function matchingSyllableStage(consonants, vowels) {
  if (vowels.length !== VOWELS.length) return 0;
  return CONSONANT_STAGES.findIndex((_, i) => isSameSelection(consonantsUpToStage(i + 1), consonants)) + 1;
}

function isSameSelection(a, b) {
  return a.length === b.length && a.every(item => b.includes(item));
}

/** The letter stage (1-based) that matches a selection exactly, or 0 for a custom selection. */
export function matchingStage(letters) {
  return LETTER_STAGES.findIndex((_, i) => isSameSelection(lettersUpToStage(i + 1), letters)) + 1;
}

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

/** Do two letters or syllables sound almost the same (B/P, BA/PA)? */
function soundsAlike(a, b) {
  const [startA, startB] = [a, b].map(text => text.replace(/[AEIOU]$/, ''));
  return SOUND_ALIKES[startA] === startB && a.slice(startA.length) === b.slice(startB.length);
}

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

/** Only the last syllable stage is meant to train sounds that are hard to tell apart (BA/PA). */
export function allowsSimilar(settings) {
  return settings.mode === MODES.syllables
    && matchingSyllableStage(settings.consonants, settings.vowels) === CONSONANT_STAGES.length;
}

/** Path of the recording for a letter or syllable, in any letter case, optionally in the fly's voice. */
export function clipPath(text, byFly = false) {
  const name = text.toLowerCase();
  const isLetter = LETTERS.some(letter => letter.toLowerCase() === name);
  return `sounds/${byFly ? 'fly/' : ''}${isLetter ? 'letters' : 'syllables'}/${name}.mp3`;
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
 * Without allowSimilar, no letter or syllable competes with one that sounds almost the same.
 * Returns { correct, all } where all includes correct + distractors, shuffled.
 * Fly count is reduced if pool is too small.
 */
export function pickRoundSyllables(pool, desiredFlyCount, caseMode, allowSimilar) {
  const [correct, ...others] = shuffleArray(pool);
  const distractors = others.filter(item => allowSimilar || !soundsAlike(item, correct));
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
