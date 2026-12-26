/**
 * Player profiles: name, colour, own settings and a personal best per mode.
 * Stored in localStorage on this device only.
 */

import { MODES } from './syllables.js';
import { normalizeSettings, loadLegacySettings } from './settings.js';

const STORAGE_KEY = 'splat-profiles';

export const MAX_PROFILES = 8;
export const MAX_NAME_LENGTH = 12;
export const PROFILE_COLORS = ['#ffe66d', '#4ecdc4', '#ff8b94', '#a29bfe', '#a8e6a1', '#ffb266'];

/** Trim a name and limit its length. */
export function cleanName(name) {
  return String(name ?? '').trim().replace(/\s+/g, ' ').slice(0, MAX_NAME_LENGTH).trim();
}

/** Best score per mode. Profiles from before letters mode have a single syllable best. */
function normalizeBests(stored) {
  const valid = score => (Number.isFinite(score) ? score : 0);
  return {
    [MODES.letters]: valid(stored?.bests?.letters),
    [MODES.syllables]: valid(stored?.bests?.syllables ?? stored?.best)
  };
}

/** Load all profiles. Returns { activeId, profiles }. */
export function loadProfiles() {
  let stored = null;
  try {
    stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    // localStorage not available or damaged — start without profiles
  }

  const profiles = (Array.isArray(stored?.profiles) ? stored.profiles : [])
    .filter(p => p?.id && cleanName(p.name))
    .map(p => ({
      id: String(p.id),
      name: cleanName(p.name),
      color: PROFILE_COLORS.includes(p.color) ? p.color : PROFILE_COLORS[0],
      bests: normalizeBests(p),
      settings: normalizeSettings(p.settings)
    }));
  const active = profiles.find(p => p.id === stored?.activeId) ?? profiles[0];

  return { activeId: active?.id ?? null, profiles };
}

/** Save all profiles. */
export function saveProfiles(store) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // localStorage not available — profiles last until the page closes
  }
}

/** The selected profile, or null. */
export function activeProfile(store) {
  return store.profiles.find(p => p.id === store.activeId) ?? null;
}

/** Add a profile and select it. The first one takes over settings from before profiles existed. */
export function addProfile(store, name, color) {
  const profile = {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
    name: cleanName(name),
    color,
    bests: normalizeBests(null),
    settings: store.profiles.length ? normalizeSettings(null) : loadLegacySettings()
  };
  store.profiles.push(profile);
  store.activeId = profile.id;
  return profile;
}

/** Remove a profile and select another one, if any. */
export function removeProfile(store, id) {
  store.profiles = store.profiles.filter(p => p.id !== id);
  if (store.activeId === id) store.activeId = store.profiles[0]?.id ?? null;
}

/** Update the personal best of a mode. Returns true if the score beats it. */
export function recordScore(profile, mode, score) {
  if (score <= profile.bests[mode]) return false;
  profile.bests[mode] = score;
  return true;
}
