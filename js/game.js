/**
 * Game logic: round management, fly interaction, scoring, win condition.
 */

import { buildGamePool, allowsSimilar, pickRoundSyllables, randomFlyCount } from './syllables.js';
import { speak } from './speech.js';
import { hitPoints, wrongPenalty } from './score.js';
import { playSplat, playGiggle, playSwarm, playDing, startHum, stopHum, duckHum } from './sound.js';
import {
  createFly, positionFlies, flyIn, swapFlies, flyAway, clearFlies, animateSplat, setGiggling, setTalking,
  showPoints, preloadSplats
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
    pool: buildGamePool(settings),
    caseMode: settings.caseMode,
    allowSimilar: allowsSimilar(settings),
    onFinish,
    currentRound: 0,
    score: 0,
    correctSyllable: null,
    wrongTaps: 0,
    acceptTaps: false,
    heardAt: null,
    thinkingMs: 0
  };

  preloadSplats();
  startHum();
  updateScore(0);
  nextRound();
}

/** Advance to the next round. */
async function nextRound() {
  state.currentRound++;
  clearFlies(gameArea());

  if (state.currentRound > TOTAL_ROUNDS) {
    stopHum();
    state.onFinish(Math.max(0, state.score));
    return;
  }

  updateRoundCounter(state.currentRound, TOTAL_ROUNDS);

  const { correct, all } = pickRoundSyllables(
    state.pool, randomFlyCount(), state.caseMode, state.allowSimilar
  );
  state.correctSyllable = correct;
  state.wrongTaps = 0;
  state.heardAt = null;
  state.thinkingMs = 0;

  // Add to DOM first (so we can measure sizes for positioning)
  const flies = all.map(syllable => createFly(syllable, handleFlyTap));
  gameArea().append(...flies);
  positionFlies(flies, gameArea());

  playSwarm(0.35);
  await flyIn(gameArea());
  await giveTask();
  state.acceptTaps = true;
}

/** A ding always means: now comes the syllable to find. */
async function giveTask() {
  duckHum(true);
  setListening(true);
  await playDing();
  await playTarget();
}

/**
 * Say the target syllable. The hidden bonus clock runs only after it has been heard.
 * A replay pauses the clock: listening again costs nothing, but does not win time back either.
 */
async function playTarget() {
  const round = state.currentRound;
  state.thinkingMs = thinkingTime();
  state.heardAt = null;
  setListening(true);
  const finished = await say(state.correctSyllable);
  if (!finished || round !== state.currentRound) return;
  setListening(false);
  state.heardAt = performance.now();
}

/** Time the player had to answer in this round, without the time spent listening. */
function thinkingTime() {
  return state.thinkingMs + (state.heardAt === null ? 0 : performance.now() - state.heardAt);
}

/** Speak with a time limit. Resolves false if a newer request took over. */
async function say(syllable, options) {
  duckHum(true);
  const finished = await Promise.race([speak(syllable, options), wait(MAX_SPEAK_MS).then(() => true)]);
  if (finished) duckHum(false);
  return finished;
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
  const points = hitPoints(state.wrongTaps, thinkingTime());
  state.score += points;

  playSplat();
  showPoints(flyEl, points);
  updateScore(state.score);
  await animateSplat(flyEl, state.wrongTaps === 0);
  await flyAway(gameArea());
  await wait(250);
  nextRound();
}

/** Wrong fly: it giggles and says its own syllable, all flies swap places, then the target repeats. */
async function handleWrong(syllable, flyEl) {
  state.wrongTaps++;
  const penalty = wrongPenalty(state.wrongTaps);
  state.score -= penalty;

  playGiggle();
  setGiggling(flyEl, true);
  if (penalty) showPoints(flyEl, -penalty);
  updateScore(state.score);
  await wait(950);
  setTalking(flyEl, true);
  await say(syllable, { byFly: true });
  setTalking(flyEl, false);
  await wait(150);
  playSwarm();
  setTimeout(() => setGiggling(flyEl, false), 500);
  await swapFlies(gameArea());
  await wait(300);
  await giveTask();
  state.acceptTaps = true;
}

/** Handle replay button — re-speak current syllable. Never costs points. */
export function replaySyllable() {
  if (state?.acceptTaps) playTarget();
}
