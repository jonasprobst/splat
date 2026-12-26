/**
 * Game logic: round management, fly interaction, scoring, win condition.
 */

import { buildPool, pickRoundSyllables, randomFlyCount } from './syllables.js';
import { speak } from './speech.js';
import { hitPoints, wrongPenalty } from './score.js';
import { playSplat, playBuzz } from './sound.js';
import {
  createFly, positionFlies, animateSplat, animateWrong, swapFlies, fadeOutFlies, clearFlies, showPoints
} from './fly.js';
import { updateRoundCounter, updateScore, setListening } from './ui.js';

const TOTAL_ROUNDS = 10;
/** Never leave the flies locked for longer than this if a sound fails to end. */
const MAX_SPEAK_MS = 3000;

let state = null;

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const gameArea = () => document.getElementById('game-area');

/** Start a new game session. Calls onFinish(score) after the last round. */
export function startGame(settings, onFinish) {
  state = {
    pool: buildPool(settings.consonants, settings.vowels),
    caseMode: settings.caseMode,
    onFinish,
    currentRound: 0,
    score: 0,
    correctSyllable: null,
    wrongTaps: 0,
    acceptTaps: false,
    heardAt: null
  };

  updateScore(0);
  nextRound();
}

/** Advance to the next round. */
async function nextRound() {
  state.currentRound++;
  clearFlies(gameArea());

  if (state.currentRound > TOTAL_ROUNDS) {
    state.onFinish(Math.max(0, state.score));
    return;
  }

  updateRoundCounter(state.currentRound, TOTAL_ROUNDS);

  const { correct, all } = pickRoundSyllables(state.pool, randomFlyCount(), state.caseMode);
  state.correctSyllable = correct;
  state.wrongTaps = 0;

  // Add to DOM first (so we can measure sizes for positioning)
  const flies = all.map(syllable => createFly(syllable, handleFlyTap));
  gameArea().append(...flies);
  positionFlies(flies, gameArea());

  await wait(400);
  await playTarget();
  state.acceptTaps = true;
}

/** Say the target syllable. The hidden bonus clock starts once it has been heard. */
async function playTarget() {
  const round = state.currentRound;
  state.heardAt = null;
  setListening(true);
  const finished = await say(state.correctSyllable);
  if (!finished || round !== state.currentRound) return;
  setListening(false);
  state.heardAt = performance.now();
}

/** Speak with a time limit. Resolves false if a newer request took over. */
function say(syllable) {
  return Promise.race([speak(syllable), wait(MAX_SPEAK_MS).then(() => true)]);
}

/** Handle a fly being tapped. */
function handleFlyTap(syllable, flyEl) {
  if (!state?.acceptTaps) return;
  state.acceptTaps = false;

  if (syllable === state.correctSyllable) {
    handleHit(flyEl);
  } else {
    handleWrong(syllable, flyEl);
  }
}

/** Right fly: splat, points, next round. A first try splats golden. */
async function handleHit(flyEl) {
  const elapsed = state.heardAt === null ? 0 : performance.now() - state.heardAt;
  const points = hitPoints(state.wrongTaps, elapsed);
  state.score += points;

  playSplat();
  showPoints(flyEl, points);
  updateScore(state.score);
  await animateSplat(flyEl, state.wrongTaps === 0);
  await fadeOutFlies(gameArea());
  await wait(600);
  nextRound();
}

/** Wrong fly: it says its own syllable, all flies swap places, then the target repeats. */
async function handleWrong(syllable, flyEl) {
  state.wrongTaps++;
  const penalty = wrongPenalty(state.wrongTaps);
  state.score -= penalty;

  playBuzz();
  if (penalty) showPoints(flyEl, -penalty);
  updateScore(state.score);
  await animateWrong(flyEl);
  await say(syllable);
  await swapFlies(gameArea());
  await playTarget();
  state.acceptTaps = true;
}

/** Handle replay button — re-speak current syllable. Never costs points. */
export function replaySyllable() {
  if (state?.acceptTaps) playTarget();
}
