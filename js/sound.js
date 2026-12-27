/**
 * Sound effects and background hum, played from the audio files in /sounds/.
 */

const SOUND_FILES = {
  splat: 'sounds/splat.mp3',
  giggle: 'sounds/giggle.mp3',
  swarm: 'sounds/swarm.mp3',
  ding: 'sounds/ding.mp3',
  hum: 'sounds/hum.mp3',
  victory: 'sounds/victory.mp3'
};

/** The hum wanders between these volumes, like flies coming closer and going away. */
const HUM_VOLUME = { min: 0.03, max: 0.16 };
/** Part of hum.mp3 that loops without a seam (the file has 0.3 s extra at both ends). */
const HUM_LOOP = { start: 0.2, end: 16.2 };

let soundEnabled = true;
let audioContext = null;
let loading = null;
const audioBuffers = {};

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
      if (name === 'victory') audioBuffers[name] = createFanfare();
    }
  }));
}

/** Ascending arpeggio, used while there is no victory.mp3. */
function createFanfare() {
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
  const sampleRate = audioContext.sampleRate;
  const noteLength = Math.floor(sampleRate * 0.2);
  const buffer = audioContext.createBuffer(1, noteLength * notes.length, sampleRate);
  const data = buffer.getChannelData(0);
  notes.forEach((frequency, n) => {
    for (let i = 0; i < noteLength; i++) {
      const envelope = Math.exp(-(i / noteLength) * 3);
      data[n * noteLength + i] = Math.sin(2 * Math.PI * frequency * i / sampleRate) * envelope * 0.3;
    }
  });
  return buffer;
}

/** Play a named sound effect. */
function playSound(name, volume = 1) {
  if (!soundEnabled || !audioBuffers[name]) return;
  audioContext.resume();

  const source = audioContext.createBufferSource();
  const gain = audioContext.createGain();
  source.buffer = audioBuffers[name];
  gain.gain.value = volume;
  source.connect(gain).connect(audioContext.destination);
  source.start();
}

export function playSplat() { playSound('splat'); }
export function playGiggle() { playSound('giggle', 0.8); }
export function playSwarm(volume = 0.8) { playSound('swarm', volume); }

/** Announces a task. Resolves when the voice can start, at once if sound effects are off. */
export function playDing() {
  if (!soundEnabled || !audioBuffers.ding) return Promise.resolve();
  playSound('ding');
  return new Promise(resolve => setTimeout(resolve, 520));
}

export function playVictory() { playSound('victory'); }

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
