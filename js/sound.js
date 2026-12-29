/**
 * Sound effects and background hum, played from the audio files in /sounds/.
 */

const SOUND_FILES = {
  splat: 'sounds/splat.mp3',
  giggle: 'sounds/giggle.mp3',
  swarm: 'sounds/swarm.mp3',
  ding: 'sounds/ding.mp3',
  hum: 'sounds/hum.mp3',
  victory: 'sounds/victory.mp3',
  record: 'sounds/record.mp3',
  confetti: 'sounds/confetti.mp3'
};

/**
 * All effects stay clearly below the voice: the syllable matters most.
 * The swarm is the same buzz as the hum, so it only swells a little above it.
 */
const VOLUME = {
  splat: 0.42,
  giggle: 0.3,
  swarm: 0.08,
  ding: 0.45,
  victory: 0.42,
  record: 0.35,
  confetti: 0.4
};

/** The hum wanders between these volumes, like flies coming closer and going away. */
const HUM_VOLUME = { min: 0.03, max: 0.12 };
/** Part of hum.mp3 that loops without a seam (the file has 0.3 s extra at both ends). */
const HUM_LOOP = { start: 0.2, end: 16.2 };

let soundEnabled = true;
let audioContext = null;
let loading = null;
const audioBuffers = {};

let song = null;
let humGain = null;
let humWanted = false;
let humDucked = false;
let humTimer = null;

/** Initialize AudioContext (must be called from user gesture). Resolves when the sounds are loaded. */
export function initAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    loading = loadSounds();
    // No humming from a tab or app in the background
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) audioContext.suspend();
      else audioContext.resume();
    });
  }
  audioContext.resume();
  return loading;
}

/** Load all sound files into audio buffers. */
function loadSounds() {
  return Promise.all(Object.entries(SOUND_FILES).map(async ([name, path]) => {
    try {
      const response = await fetch(path);
      audioBuffers[name] = await audioContext.decodeAudioData(await response.arrayBuffer());
    } catch {
      // Without the file, the game goes on without this sound
    }
  }));
}

/** Play a named sound effect. Returns its gain node, to fade it out early. */
function playSound(name) {
  if (!soundEnabled || !audioBuffers[name]) return;
  audioContext.resume();

  const source = audioContext.createBufferSource();
  const gain = audioContext.createGain();
  source.buffer = audioBuffers[name];
  gain.gain.value = VOLUME[name];
  source.connect(gain).connect(audioContext.destination);
  source.start();
  return gain;
}

export function playSplat() { playSound('splat'); }
export function playGiggle() { playSound('giggle'); }
export function playSwarm() { playSound('swarm'); }

/** Announces a task. Resolves when the voice can start, at once if sound effects are off. */
export function playDing() {
  if (!soundEnabled || !audioBuffers.ding) return Promise.resolve();
  playSound('ding');
  return new Promise(resolve => setTimeout(resolve, 520));
}

export function playConfetti() { playSound('confetti'); }

/** The flies sing: a short song, or a longer one for a new record. */
export function playVictory(isRecord) {
  song = playSound(isRecord ? 'record' : 'victory');
}

/** Stop the song when leaving the victory screen, so it never covers the next task. */
export function stopVictory() {
  song?.gain.setTargetAtTime(0, audioContext.currentTime, 0.04);
  song = null;
}

export function setSoundEnabled(enabled) {
  soundEnabled = enabled;
}

/** Start the soft background hum. It counts as a sound effect. */
export async function startHum() {
  humWanted = soundEnabled;
  await loading;
  if (!humWanted) return;
  if (!humGain && audioBuffers.hum) humGain = createHum();
  clearTimeout(humTimer);
  wanderHum();
}

export function stopHum() {
  humWanted = false;
  clearTimeout(humTimer);
  fadeHum(0, 0.3);
}

/** Silence the hum while the voice speaks: similar sounds must stay easy to tell apart. */
export function duckHum(ducked) {
  humDucked = ducked;
  if (ducked) fadeHum(0, 0.06);
  else if (humWanted) {
    clearTimeout(humTimer);
    wanderHum();
  }
}

function createHum() {
  const source = audioContext.createBufferSource();
  const gain = audioContext.createGain();
  source.buffer = audioBuffers.hum;
  source.loop = true;
  source.loopStart = HUM_LOOP.start;
  source.loopEnd = HUM_LOOP.end;
  gain.gain.value = 0;
  source.connect(gain).connect(audioContext.destination);
  source.start(0, HUM_LOOP.start);
  return gain;
}

/** Drift to a random volume, again and again. */
function wanderHum() {
  if (!humDucked) {
    fadeHum(HUM_VOLUME.min + Math.random() * (HUM_VOLUME.max - HUM_VOLUME.min), 0.7);
  }
  humTimer = setTimeout(wanderHum, 1500 + Math.random() * 2500);
}

function fadeHum(volume, seconds) {
  humGain?.gain.setTargetAtTime(volume, audioContext.currentTime, seconds);
}
