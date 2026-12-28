/**
 * Main entry point: screen routing, event wiring, audio unlock.
 */

import { initScreens, showScreen, showResult, fireConfetti, clearConfetti } from './ui.js';
import { initSpeech } from './speech.js';
import { initAudio, setSoundEnabled, playSplat, playVictory, stopVictory, playConfetti } from './sound.js';
import { renderSettings } from './settings.js';
import { initTitleFly } from './title-fly.js';
import { startGame, replaySyllable } from './game.js';
import {
  loadProfiles, saveProfiles, activeProfile, addProfile, removeProfile, recordScore, bestKey
} from './profiles.js';
import { renderPlayerPicker, initProfileForm, renderProfileSettings } from './profile-ui.js';

const store = loadProfiles();
let openProfileForm = null;
let titleFly = null;
let playAfterCreate = false;

function init() {
  initScreens();

  const onTap = (id, handler) => document.getElementById(id).addEventListener('click', handler);
  onTap('btn-play', onPlay);
  onTap('btn-settings', onOpenSettings);
  onTap('btn-replay', () => replaySyllable());
  onTap('btn-play-again', onPlay);
  onTap('btn-home', showTitle);
  onTap('btn-back', showTitle);
  onTap('btn-profile-back', showTitle);

  // The first tap anywhere unlocks audio. Not pointerdown: browsers do not accept it as a gesture
  for (const type of ['touchend', 'click']) document.addEventListener(type, initAudio, { passive: true });

  titleFly = initTitleFly(document.getElementById('title-fly'), () => initAudio().then(playSplat));
  openProfileForm = initProfileForm(document.getElementById('profile-form'), onCreateProfile);
  showTitle();
}

/** Show the title screen with up-to-date players. */
function showTitle() {
  endCelebration();
  const hasPlayers = store.profiles.length > 0;
  setSoundEnabled(activeProfile(store)?.settings.soundEnabled ?? true);
  document.getElementById('btn-settings').hidden = !hasPlayers;
  renderPlayerPicker(document.getElementById('players'), store, {
    onSelect: (id) => {
      store.activeId = id;
      saveProfiles(store);
      showTitle();
    },
    onAdd: () => onNewProfile(false)
  });
  showScreen('screen-title');
  titleFly.start();
}

/** Leave the title screen. */
function openScreen(screenId) {
  titleFly.stop();
  showScreen(screenId);
}

/** Unlock audio and start game. Without a player, ask for a name first. */
function onPlay() {
  const profile = activeProfile(store);
  if (!profile) {
    onNewProfile(true);
    return;
  }

  // Audio may only be unlocked inside a tap
  initAudio();
  initSpeech();
  setSoundEnabled(profile.settings.soundEnabled);

  endCelebration();
  openScreen('screen-game');
  const key = bestKey(profile.settings);
  startGame(profile.settings, score => onFinish(profile, key, score));
}

/** Save a personal best and show the result. */
function onFinish(profile, key, score) {
  const isRecord = recordScore(profile, key, score);
  saveProfiles(store);
  playVictory(isRecord);
  showResult(score, profile.bests[key] ?? 0, isRecord);
  if (isRecord) fireConfetti(confettiContainer(), playConfetti);
}

function endCelebration() {
  stopVictory();
  clearConfetti(confettiContainer());
}

function confettiContainer() {
  return document.getElementById('confetti-container');
}

/** Open the new player form. */
function onNewProfile(startPlaying) {
  playAfterCreate = startPlaying;
  openScreen('screen-profile');
  openProfileForm(store);
}

function onCreateProfile(name, color) {
  addProfile(store, name, color);
  saveProfiles(store);
  showTitle();
  if (playAfterCreate) onPlay();
}

/** Open the settings of the selected player. */
function onOpenSettings() {
  const profile = activeProfile(store);
  const container = document.getElementById('settings-content');
  const title = document.getElementById('settings-title');
  title.textContent = `Einstellungen für ${profile.name}`;

  renderSettings(container, { ...profile.settings }, (updated) => {
    profile.settings = { ...updated };
    saveProfiles(store);
  });
  renderProfileSettings(container, profile, {
    onRename: (name) => {
      profile.name = name;
      title.textContent = `Einstellungen für ${name}`;
      saveProfiles(store);
    },
    onDelete: () => {
      removeProfile(store, profile.id);
      saveProfiles(store);
      showTitle();
    }
  });
  container.scrollTop = 0;
  openScreen('screen-settings');
}

// Register service worker for PWA
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

// Boot
init();
