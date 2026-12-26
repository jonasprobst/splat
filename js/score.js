/**
 * Scoring rules (pure functions).
 * Being right counts most. A quick answer earns a small extra, never shown as a timer.
 */

export const HIT_POINTS = 100;
export const WRONG_POINTS = 50;

/** Deductions stop here, so a round can never cost more than its hit earns. */
const MAX_DEDUCTIONS = HIT_POINTS / WRONG_POINTS;

const SPEED_BONUS = [
  { withinMs: 3000, points: 50 },
  { withinMs: 6000, points: 25 }
];

/** Points for hitting the right fly. The bonus needs a round without wrong taps. */
export function hitPoints(wrongTaps, elapsedMs) {
  if (wrongTaps > 0) return HIT_POINTS;
  const bonus = SPEED_BONUS.find(({ withinMs }) => elapsedMs <= withinMs);
  return HIT_POINTS + (bonus?.points ?? 0);
}

/** Points lost for the nth wrong tap of a round (1-based). */
export function wrongPenalty(wrongTaps) {
  return wrongTaps <= MAX_DEDUCTIONS ? WRONG_POINTS : 0;
}
