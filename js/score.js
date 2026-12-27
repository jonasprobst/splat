/**
 * Scoring rules (pure functions).
 * Being right counts most. A quick answer earns extra on a smooth scale,
 * so there is always something left to improve. It is never shown as a timer.
 */

export const HIT_POINTS = 100;
export const WRONG_POINTS = 50;

/** Deductions stop here, so a round can never cost more than its hit earns. */
const MAX_DEDUCTIONS = HIT_POINTS / WRONG_POINTS;

const MAX_SPEED_BONUS = 100;
/** Up to here the full bonus: nobody can hear, find and tap a fly any faster. */
const FULL_BONUS_MS = 500;
/** The higher, the slower the bonus fades (2 s: +69, 4 s: +42, 8 s: +15). */
const BONUS_FADE_MS = 4000;

/** Points for hitting the right fly. The bonus needs a round without wrong taps. */
export function hitPoints(wrongTaps, elapsedMs) {
  return HIT_POINTS + (wrongTaps > 0 ? 0 : speedBonus(elapsedMs));
}

function speedBonus(elapsedMs) {
  const late = Math.max(0, elapsedMs - FULL_BONUS_MS);
  return Math.round(MAX_SPEED_BONUS * Math.exp(-late / BONUS_FADE_MS));
}

/** Points lost for the nth wrong tap of a round (1-based). */
export function wrongPenalty(wrongTaps) {
  return wrongTaps <= MAX_DEDUCTIONS ? WRONG_POINTS : 0;
}
