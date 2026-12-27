/**
 * The fly on the title screen: roams between the free spots and can be splatted for fun.
 */

import { createFly, flyTo, landWhereItIs, animateSplat, clearFlies } from './fly.js';

const SPOT_TRIES = 30;
/** Now and then a golden splat, as a surprise. */
const GOLD_CHANCE = 0.25;

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const between = (min, max) => min + Math.random() * (max - min);

/** Set up the fly once. onSplat is called when it is hit. Returns start() and stop(). */
export function initTitleFly(layer, onSplat) {
  // Counts up on every start and stop, so an old flight ends by itself
  let run = 0;

  const stop = () => {
    run++;
    clearFlies(layer);
  };

  const start = async () => {
    stop();
    const current = run;
    await wait(400);
    while (current === run) await liveOnce(layer, onSplat, () => current === run);
  };

  return { start, stop };
}

/** One fly: comes in, roams until it is splatted, fades away. */
async function liveOnce(layer, onSplat, isActive) {
  let splat = null;
  const fly = createFly('', () => {
    if (splat) return;
    landWhereItIs(fly);
    onSplat();
    splat = animateSplat(fly, Math.random() < GOLD_CHANCE);
  });
  layer.append(fly);
  Object.assign(fly.style, { left: `${Math.random() < 0.5 ? -200 : layer.clientWidth + 60}px`, top: `${between(0, layer.clientHeight * 0.6)}px` });

  while (isActive() && !splat) {
    await flyTo(fly, freeSpot(layer, fly.offsetWidth));
    // Short naps, checked often so a hit is noticed at once
    for (let nap = between(5, 16); nap > 0 && isActive() && !splat; nap--) await wait(100);
  }

  await splat;
  if (!isActive()) return;
  await fly.animate({ opacity: [1, 0] }, { duration: 500, delay: 500, fill: 'forwards' }).finished.catch(() => {});
  fly.remove();
  await wait(between(500, 1200));
}

/** A random place where the fly covers neither the logo nor a button. */
function freeSpot(layer, size) {
  const area = layer.getBoundingClientRect();
  const taken = [...layer.parentElement.querySelectorAll('.title__logo, .title button')]
    .map(el => el.getBoundingClientRect())
    .filter(rect => rect.width);
  const covered = ({ x, y }) => taken.reduce((sum, rect) => {
    const width = Math.min(x + size * 1.15, rect.right - area.left) - Math.max(x - size * 0.15, rect.left - area.left);
    const height = Math.min(y + size, rect.bottom - area.top) - Math.max(y, rect.top - area.top);
    return sum + Math.max(0, width) * Math.max(0, height);
  }, 0);

  const spots = Array.from({ length: SPOT_TRIES }, () => ({
    x: between(size * 0.2, area.width - size * 1.2),
    y: between(size * 0.2, area.height - size * 1.2)
  })).map(spot => ({ ...spot, covered: covered(spot) }));
  return spots.reduce((best, spot) => (spot.covered < best.covered ? spot : best));
}
