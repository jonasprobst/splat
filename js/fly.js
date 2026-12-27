/**
 * Fly component: pictures, positioning, flight paths and splats.
 */

import { shuffleArray } from './syllables.js';

const FONT = "700 100px 'Andika'";
/** Text size and widest text, as a share of the fly size, so it stays on the belly. */
const TEXT = { letterSize: 0.42, syllableSize: 0.32, width: 0.47, longWidth: 0.54 };

/** Splat pictures: width as a share of the fly size, and the point (in %) that sits on the fly. */
const SPLATS = [
  { name: '1', width: 1.22, x: 50, y: 52 },             // squashed flat
  { name: '2', width: 1.02, x: 50, y: 42, runs: true }, // runs down
  { name: '3', width: 1.85, x: 26, y: 55 }              // flung sideways
];
const SPLAT_MARGIN = 6;
/** A running splat grows down by this share of its height. */
const RUN_LENGTH = 0.1;
const DROPS = 12;

const prefersCalm = matchMedia('(prefers-reduced-motion: reduce)');
const measure = document.createElement('canvas').getContext('2d');
const fontReady = document.fonts.load(FONT).catch(() => {});

let lastSplat = null;

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const between = (min, max) => min + Math.random() * (max - min);
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const placeOf = fly => ({ x: parseFloat(fly.style.left), y: parseFloat(fly.style.top) });

/** Load the splats early, so the first one does not appear late. */
export function preloadSplats() {
  for (const { name } of SPLATS) {
    new Image().src = splatPath(name, false);
    new Image().src = splatPath(name, true);
  }
}

const splatPath = (name, golden) => `img/splat-${golden ? 'gold-' : ''}${name}.webp`;

/** Wings and body as HTML. Fills the element around it. */
function flyPicture() {
  const img = (file, className) => `<img class="${className}" src="img/${file}.webp" alt="" draggable="false">`;
  return `
    <span class="fly__wings">
      ${img('fly-wing', 'fly__wing fly__wing--left')}
      ${img('fly-wing', 'fly__wing')}
    </span>
    <span class="fly__character">
      ${img('fly-body', 'fly__face')}
      ${img('fly-giggle', 'fly__face fly__face--giggle')}
    </span>`;
}

/**
 * Create a fly DOM element.
 * Returns the element (not yet added to DOM).
 */
export function createFly(syllable, onClick) {
  const fly = document.createElement('div');
  fly.className = 'fly';
  fly.dataset.syllable = syllable;

  const body = document.createElement('div');
  body.className = 'fly__body';
  body.style.setProperty('--fly-delay', `${between(-3, 0)}s`);
  body.innerHTML = flyPicture();

  const text = document.createElement('span');
  text.className = 'fly__syllable';
  text.textContent = syllable;
  fitText(text);
  fontReady.then(() => fitText(text));

  body.querySelector('.fly__character').append(text);
  fly.append(body);

  fly.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    onClick(syllable, fly);
  });

  return fly;
}

/** Largest size at which the text still fits on the belly. */
function fitText(el) {
  const text = el.textContent;
  measure.font = FONT;
  const widthPerSize = measure.measureText(text).width / 100;
  const size = text.length === 1 ? TEXT.letterSize : TEXT.syllableSize;
  const maxWidth = text.length > 3 ? TEXT.longWidth : TEXT.width;
  el.style.fontSize = `calc(var(--fly-size) * ${Math.min(size, maxWidth / widthPerSize).toFixed(3)})`;
}

/**
 * Position flies within a container without overlap.
 * Uses the grid with the roomiest cells, plus jitter inside each cell.
 */
export function positionFlies(flies, container) {
  const width = container.clientWidth;
  const height = container.clientHeight;
  const flySize = flies[0].offsetWidth;
  const { cols, rows } = chooseGrid(flies.length, width, height);
  const cellW = width / cols;
  const cellH = height / rows;
  // Wings reach a little beyond the fly
  const jitter = cellSize => (Math.random() - 0.5) * Math.max(0, cellSize - flySize * 1.25);

  const cells = shuffleArray(Array.from({ length: cols * rows }, (_, i) => i));

  flies.forEach((fly, i) => {
    const col = cells[i] % cols;
    const row = Math.floor(cells[i] / cols);
    fly.style.left = `${(col + 0.5) * cellW - flySize / 2 + jitter(cellW)}px`;
    fly.style.top = `${(row + 0.5) * cellH - flySize / 2 + jitter(cellH)}px`;
  });
}

/** Grid that fits all flies and has the largest possible smallest cell side. */
function chooseGrid(count, width, height) {
  const grids = Array.from({ length: count }, (_, i) => ({ cols: i + 1, rows: Math.ceil(count / (i + 1)) }));
  const cellSide = ({ cols, rows }) => Math.min(width / cols, height / rows);
  return grids.reduce((best, grid) => (cellSide(grid) > cellSide(best) ? grid : best));
}

/* === Flight === */

/** Fly along points (offsets from the resting place), leaning into the movement. */
function travel(fly, points, duration, easing) {
  const frames = points.map((point, i) => {
    const next = points[Math.min(i + 1, points.length - 1)];
    const lean = clamp((next.x - point.x) / 6, -22, 22);
    return { transform: `translate(${point.x}px, ${point.y}px) rotate(${lean}deg)` };
  });
  return fly.animate(frames, { duration, easing, fill: 'backwards' }).finished.catch(() => {});
}

/** Smooth curve through a few points (Catmull-Rom spline). */
function curve(points, steps) {
  const last = points.length - 1;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps * last;
    const k = Math.min(Math.floor(t), last - 1);
    const f = t - k;
    const [a, b, c, d] = [-1, 0, 1, 2].map(offset => points[clamp(k + offset, 0, last)]);
    const blend = axis => 0.5 * (2 * b[axis]
      + (c[axis] - a[axis]) * f
      + (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * f ** 2
      + (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * f ** 3);
    return { x: blend('x'), y: blend('y') };
  });
}

/** One fly takes a bow through the air to a new place. */
export async function flyTo(fly, place) {
  const from = placeOf(fly);
  Object.assign(fly.style, { left: `${place.x}px`, top: `${place.y}px` });
  if (prefersCalm.matches) return;

  const start = { x: from.x - place.x, y: from.y - place.y };
  const distance = Math.hypot(start.x, start.y);
  const bend = between(-0.35, 0.35);
  const middle = { x: start.x / 2 - start.y * bend, y: start.y / 2 + start.x * bend };
  await travel(fly, curve([start, middle, { x: 0, y: 0 }], 24), 500 + distance * 3, 'ease-in-out');
}

/** Stop a flight in mid-air. */
export function landWhereItIs(fly) {
  const now = fly.getBoundingClientRect();
  const area = fly.parentElement.getBoundingClientRect();
  fly.getAnimations().forEach(animation => animation.cancel());
  Object.assign(fly.style, {
    left: `${now.left + now.width / 2 - area.left - fly.offsetWidth / 2}px`,
    top: `${now.top + now.height / 2 - area.top - fly.offsetHeight / 2}px`
  });
}

/** All flies come in from the sides. Resolves when they are in place. */
export async function flyIn(container) {
  if (prefersCalm.matches) return;
  const { clientWidth: width, clientHeight: height } = container;

  await Promise.all([...container.querySelectorAll('.fly')].map(fly => {
    const { x, y } = placeOf(fly);
    const startX = (Math.random() < 0.5 ? -200 : width + 60) - x;
    const path = [
      { x: startX, y: between(0, height * 0.8) - y },
      { x: startX * 0.4, y: between(-90, -50) },
      { x: 0, y: 0 }
    ];
    return travel(fly, curve(path, 24), between(650, 850), 'ease-out');
  }));
}

/** All flies gather, circle once and land in another fly's place. */
export async function swapFlies(container) {
  const flies = shuffleArray([...container.querySelectorAll('.fly')]);
  const from = flies.map(placeOf);
  const to = from.map((_, i) => from[(i + 1) % from.length]);
  flies.forEach((fly, i) => Object.assign(fly.style, { left: `${to[i].x}px`, top: `${to[i].y}px` }));
  if (prefersCalm.matches) return wait(300);

  const size = flies[0].offsetWidth;
  const center = { x: (container.clientWidth - size) / 2, y: (container.clientHeight - size) / 2 };
  const radius = { x: Math.min(center.x * 0.75, size * 1.7), y: Math.min(center.y * 0.75, size * 1.5) };
  const angles = circleAngles(from, center);

  container.classList.add('game__area--swarming');
  await Promise.all(flies.map((fly, i) => {
    const circle = [0.9, 2.3, 3.8, 5.2].map(turn => ({
      x: center.x + Math.cos(angles[i] + turn) * radius.x,
      y: center.y + Math.sin(angles[i] + turn) * radius.y
    }));
    const path = [from[i], ...circle, to[i]].map(({ x, y }) => ({ x: x - to[i].x, y: y - to[i].y }));
    return travel(fly, curve(path, 36), 1150, 'ease-in-out');
  }));
  container.classList.remove('game__area--swarming');
}

/** Evenly spaced angles in the order the flies already have, so none hides behind another. */
function circleAngles(places, center) {
  const angleOf = ({ x, y }) => Math.atan2(y - center.y, x - center.x);
  const order = places.map((_, i) => i).sort((a, b) => angleOf(places[a]) - angleOf(places[b]));
  const first = angleOf(places[order[0]]);
  const angles = [];
  order.forEach((index, rank) => { angles[index] = first + rank * 2 * Math.PI / places.length; });
  return angles;
}

/** The remaining flies buzz off to the nearest side. */
export async function flyAway(container) {
  const flies = [...container.querySelectorAll('.fly:not(.fly--splat)')];
  if (prefersCalm.matches) {
    flies.forEach(fly => { fly.style.opacity = 0; });
    return wait(200);
  }

  await Promise.all(flies.map(fly => {
    const { x, y } = placeOf(fly);
    const side = x + fly.offsetWidth / 2 < container.clientWidth / 2 ? -1 : 1;
    const outX = side < 0 ? -x - 220 : container.clientWidth - x + 220;
    return fly.animate([
      { transform: 'none' },
      { transform: `translate(${-side * 25}px, 14px)`, offset: 0.25 },
      { transform: `translate(${outX}px, ${-y * 0.5 - 60}px) rotate(${side * 20}deg)` }
    ], { duration: between(420, 540), easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
  }));
}

/* === Reactions === */

/** Float points up from a fly. */
export function showPoints(flyEl, points) {
  const el = document.createElement('span');
  el.className = `points ${points > 0 ? 'points--plus' : 'points--minus'}`;
  el.textContent = points > 0 ? `+${points}` : `−${-points}`;
  flyEl.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

/** Let a wrongly tapped fly giggle, or stop it. It stays in the game. */
export function setGiggling(flyEl, giggling) {
  flyEl.classList.toggle('fly--giggle', giggling);
}

/** The fly grows and wobbles while it speaks, the others hold still. */
export function setTalking(flyEl, talking) {
  flyEl.classList.toggle('fly--talk', talking);
}

/** Splat a fly, in gold for a first try. Resolves when the splat has been seen. */
export async function animateSplat(flyEl, golden) {
  flyEl.classList.add('fly--splat');
  addSplat(flyEl, golden);
  if (!prefersCalm.matches) {
    sprayDrops(flyEl, golden);
    flyEl.parentElement.animate(
      [0, 5, -4, 2, 0].map(x => ({ transform: `translate(${x}px, ${-x / 2}px)` })), 180
    );
  }
  await wait(650);
}

function addSplat(flyEl, golden) {
  const splat = shuffleArray(SPLATS.filter(other => other !== lastSplat))[0];
  lastSplat = splat;
  const { name, width, x, y, runs } = splat;

  // Mirrored on the right, so the long side always points into the screen
  const onRight = placeOf(flyEl).x + flyEl.offsetWidth / 2 > flyEl.parentElement.clientWidth / 2;
  const tilt = runs ? between(-3, 3) : between(-10, 10);

  const box = document.createElement('div');
  box.className = `splat${runs ? ' splat--runs' : ''}`;
  box.style.width = `${width * 100}%`;
  box.style.transform = `translate(${onRight ? x - 100 : -x}%, ${-y}%)`;

  const turned = document.createElement('div');
  turned.style.transform = `scaleX(${onRight ? -1 : 1}) rotate(${tilt}deg)`;

  const img = document.createElement('img');
  img.className = 'splat__image';
  img.src = splatPath(name, golden);
  img.alt = '';
  img.style.transformOrigin = `${x}% ${runs ? 20 : y}%`;

  turned.append(img);
  box.append(turned);
  flyEl.querySelector('.fly__body').append(box);
  keepOnScreen(box, runs ? RUN_LENGTH : 0);
}

/** Nudge a splat inwards if it would be cut off at the edge of the screen. */
function keepOnScreen(box, growth) {
  const splat = box.getBoundingClientRect();
  const screen = box.closest('.screen').getBoundingClientRect();
  const over = (inner, outer) => Math.max(0, inner - outer + SPLAT_MARGIN);
  box.style.marginLeft = `${over(screen.left, splat.left) - over(splat.right, screen.right)}px`;
  box.style.marginTop = `${over(screen.top, splat.top) - over(splat.bottom + splat.height * growth, screen.bottom)}px`;
}

function sprayDrops(flyEl, golden) {
  const reach = flyEl.offsetWidth;
  for (let i = 0; i < DROPS; i++) {
    const star = golden && i % 3 === 0;
    const drop = document.createElement('span');
    drop.className = `drop${golden ? ' drop--gold' : ''}${star ? ' drop--star' : ''}`;
    drop.style.width = drop.style.height = `${star ? 16 : between(4, 13)}px`;
    flyEl.append(drop);

    const angle = i / DROPS * Math.PI * 2 + between(0, 0.4);
    const distance = reach * between(0.55, 1.1);
    const x = Math.cos(angle) * distance;
    const y = Math.sin(angle) * distance;
    drop.animate([
      { transform: 'translate(-50%, -50%) scale(0.4)', opacity: 1 },
      { transform: `translate(${x}px, ${y}px) rotate(${star ? 160 : 0}deg)`, opacity: 1, offset: 0.55, easing: 'ease-in' },
      { transform: `translate(${x * 1.08}px, ${y + 46}px) scale(0.3)`, opacity: 0 }
    ], { duration: between(650, 950), easing: 'cubic-bezier(.1,.8,.4,1)', fill: 'forwards' });
  }
}

/** Remove all fly elements from container. */
export function clearFlies(container) {
  container.querySelectorAll('.fly').forEach(f => f.remove());
}
