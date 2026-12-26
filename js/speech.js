/**
 * German speech: pre-generated audio files with SpeechSynthesis fallback.
 */

let germanVoice = null;
let voiceReady = false;

// One shared element: iOS only lets an element play outside a tap
// if that same element was first started by a tap (see initSpeech).
const player = new Audio();
const clipUrls = new Map();
let latestRequest = 0;
let stopCurrentClip = null;

const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';

// Start looking for fallback voices immediately
findAndCacheVoice();
if (speechSynthesis.onvoiceschanged !== undefined) {
  speechSynthesis.addEventListener('voiceschanged', findAndCacheVoice);
}

/** Find the best German voice for fallback. */
function findAndCacheVoice() {
  const voices = speechSynthesis.getVoices();
  if (!voices.length) return;

  germanVoice = voices.find(v => v.lang === 'de-DE')
    || voices.find(v => v.lang.startsWith('de'))
    || null;
  voiceReady = true;
}

/** Initialize speech (call from user gesture). */
export function initSpeech() {
  findAndCacheVoice();
  player.src = SILENT_WAV;
  player.play().catch(() => {});
}

/**
 * Speak a syllable in German.
 * Tries pre-generated audio file first, falls back to SpeechSynthesis.
 * Resolves true when speaking ends, false if a newer request interrupted it.
 */
export async function speak(syllable) {
  const request = ++latestRequest;
  const isCurrent = () => request === latestRequest;

  try {
    const url = await loadClip(syllable.toLowerCase());
    if (isCurrent()) await playClip(url);
  } catch {
    // A newer request interrupts this one; only a real failure needs the fallback
    if (isCurrent()) await speakFallback(syllable);
  }
  return isCurrent();
}

/** Fetch a clip once and keep it as a blob URL (works offline, incl. Safari). */
async function loadClip(name) {
  if (!clipUrls.has(name)) {
    const response = await fetch(`sounds/syllables/${name}.mp3`);
    if (!response.ok) throw new Error(`Missing clip: ${name}`);
    clipUrls.set(name, URL.createObjectURL(await response.blob()));
  }
  return clipUrls.get(name);
}

/** Play a clip from the start. Resolves when it ends. */
function playClip(url) {
  speechSynthesis.cancel();
  stopCurrentClip?.();
  return new Promise((resolve, reject) => {
    stopCurrentClip = resolve;
    player.onended = resolve;
    player.onerror = reject;
    player.src = url;
    player.play().catch(reject);
  });
}

/** Fallback: use browser SpeechSynthesis. */
function speakFallback(syllable) {
  return new Promise((resolve) => {
    speechSynthesis.cancel();

    if (!voiceReady) findAndCacheVoice();

    // Lowercase to prevent abbreviation spelling
    const utterance = new SpeechSynthesisUtterance(syllable.toLowerCase());
    utterance.lang = 'de-DE';
    utterance.rate = 0.8;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    if (germanVoice) {
      utterance.voice = germanVoice;
    }

    utterance.onend = resolve;
    utterance.onerror = resolve;

    speechSynthesis.speak(utterance);
  });
}
