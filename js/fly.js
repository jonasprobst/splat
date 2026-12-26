/**
 * Fly component: creation, positioning, animations, and interaction.
 */

import { shuffleArray } from './syllables.js';

/**
 * Create a fly DOM element.
 * Returns the element (not yet added to DOM).
 */
export function createFly(syllable, onClick) {
  const fly = document.createElement('div');
  fly.className = 'fly fly--idle';
  fly.dataset.syllable = syllable;

  const body = document.createElement('div');
  body.className = 'fly__body';

  const img = document.createElement('img');
  img.className = 'fly__image';
  img.src = 'img/fly.svg';
  img.alt = '';
  img.draggable = false;

  const splatImg = document.createElement('img');
  splatImg.className = 'fly__splat-image';
  splatImg.src = 'img/fly-splat.svg';
  splatImg.alt = '';
  splatImg.draggable = false;

  const text = document.createElement('span');
  text.className = 'fly__syllable' + (syllable.length === 1 ? ' fly__syllable--letter' : '');
  text.textContent = syllable;

  body.appendChild(img);
  body.appendChild(splatImg);
  body.appendChild(text);
  fly.appendChild(body);

  fly.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    onClick(syllable, fly);
  });

  return fly;
}

/**
 * Position flies within a container without overlap.
 * Uses the grid with the roomiest cells, plus jitter inside each cell.
 */
export function positionFlies(flyElements, container) {
  const width = container.clientWidth;
  const height = container.clientHeight;
  const flySize = flyElements[0]?.querySelector('.fly__body')?.offsetWidth || 90;
  const { cols, rows } = chooseGrid(flyElements.length, width, height);
  const cellW = width / cols;
  const cellH = height / rows;
  const jitter = cellSize => (Math.random() - 0.5) * Math.max(0, cellSize - flySize - 16);

  const cells = shuffleArray(Array.from({ length: cols * rows }, (_, i) => i));

  flyElements.forEach((fly, i) => {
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

/** Move every fly to another fly's place. Resolves when they have landed. */
export async function swapFlies(container) {
  const flies = shuffleArray([...container.querySelectorAll('.fly')]);
  const places = flies.map(fly => ({ left: fly.style.left, top: fly.style.top }));
  flies.forEach((fly, i) => Object.assign(fly.style, places[(i + 1) % places.length]));
  await new Promise(resolve => setTimeout(resolve, 700));
}

/** Float points up from a fly. */
export function showPoints(flyEl, points) {
  const el = document.createElement('span');
  el.className = `points ${points > 0 ? 'points--plus' : 'points--minus'}`;
  el.textContent = points > 0 ? `+${points}` : `−${-points}`;
  flyEl.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

/**
 * Animate a fly being splatted, in gold for a first try.
 * Returns a Promise that resolves when animation completes.
 */
export function animateSplat(flyEl, golden) {
  return new Promise(resolve => {
    flyEl.classList.remove('fly--idle');
    flyEl.classList.add('fly--splat');
    flyEl.classList.toggle('fly--golden', golden);
    setTimeout(resolve, 500);
  });
}

/** Shake a wrongly tapped fly. It stays in the game. */
export function animateWrong(flyEl) {
  return new Promise(resolve => {
    flyEl.classList.add('fly--wrong');
    setTimeout(() => {
      flyEl.classList.remove('fly--wrong');
      resolve();
    }, 450);
  });
}

/** Fade out remaining flies between rounds. */
export function fadeOutFlies(container) {
  return new Promise(resolve => {
    const flies = container.querySelectorAll('.fly:not(.fly--splat)');
    flies.forEach(f => f.classList.add('fly--fade-out'));
    setTimeout(resolve, 350);
  });
}

/** Remove all fly elements from container. */
export function clearFlies(container) {
  container.querySelectorAll('.fly').forEach(f => f.remove());
}
