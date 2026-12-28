/**
 * Shared UI helpers: screen transitions, confetti, round counter.
 */

const CONFETTI_COLORS = ['#704a96', '#a98bc9', '#7fa531', '#b5d06a', '#ffc21a', '#e2a10a'];
const PIECES_PER_SHOT = 45;
const SECOND_SHOT_MS = 350;

const screens = {};
let secondShot = null;

/** Initialize screen references. */
export function initScreens() {
  document.querySelectorAll('.screen').forEach(el => {
    screens[el.id] = el;
  });
}

/** Show a screen by ID, hiding all others. */
export function showScreen(screenId) {
  for (const [id, el] of Object.entries(screens)) {
    el.classList.toggle('screen--active', id === screenId);
  }
}

/** Update the round counter display. */
export function updateRoundCounter(current, total) {
  const el = document.getElementById('round-counter');
  if (el) el.textContent = `${current} / ${total}`;
}

/** Update the running score. */
export function updateScore(score) {
  document.getElementById('score').textContent = Math.max(0, score);
}

/** Pulse the speaker button while the syllable plays. */
export function setListening(listening) {
  document.getElementById('btn-replay').classList.toggle('btn--listening', listening);
}

/** Fill the victory screen. */
export function showResult(score, best, isRecord) {
  document.getElementById('victory-icon').src = `img/${isRecord ? 'trophy' : 'star'}.webp`;
  document.getElementById('victory-message').textContent = isRecord ? 'Neuer Rekord!' : 'Super!';
  document.getElementById('victory-score').textContent = score;
  document.getElementById('victory-best-score').textContent = best;
  document.getElementById('victory-best').hidden = isRecord || best === 0;
  showScreen('screen-victory');
}

/** Two confetti cannons shoot from the lower corners. Calls onShot with each one. */
export function fireConfetti(container, onShot) {
  clearConfetti(container);
  const shoot = (side) => {
    onShot();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) shootConfetti(container, side);
  };
  shoot('left');
  secondShot = setTimeout(shoot, SECOND_SHOT_MS, 'right');
}

/** Clay pieces fly up and across the screen, then tumble down. */
function shootConfetti(container, side) {
  const { clientWidth: width, clientHeight: height } = container;
  const inwards = side === 'left' ? 1 : -1;

  for (let i = 0; i < PIECES_PER_SHOT; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    piece.style[side] = '0';
    piece.style.setProperty('--size', `${8 + Math.random() * 12}px`);
    piece.style.backgroundColor = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    container.appendChild(piece);

    const across = inwards * width * (0.05 + Math.random() * 0.85);
    const up = -height * (0.45 + Math.random() * 0.55);
    const turn = Math.random() * 1080 - 540;
    piece.animate([
      { transform: 'none', easing: 'cubic-bezier(0.1, 0.8, 0.4, 1)' },
      { transform: `translate(${across * 0.8}px, ${up}px) rotate(${turn * 0.5}deg)`, offset: 0.3, easing: 'cubic-bezier(0.5, 0, 0.9, 0.7)' },
      { transform: `translate(${across}px, 60px) rotate(${turn}deg)` }
    ], { duration: 2600 + Math.random() * 2000, fill: 'both' }).onfinish = () => piece.remove();
  }
}

/** Remove all confetti and stop the cannons. */
export function clearConfetti(container) {
  clearTimeout(secondShot);
  container.innerHTML = '';
}
