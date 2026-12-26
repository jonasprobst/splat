/**
 * Settings validation and settings screen logic. Settings are saved per profile (profiles.js).
 */

import { CONSONANTS, VOWELS, CASE_MODES } from './syllables.js';

const LEGACY_STORAGE_KEY = 'splat-settings';

const MIN_CONSONANTS = 3;
const MIN_VOWELS = 1;

/** Turn stored settings into valid ones, filling gaps with defaults. Always returns fresh arrays. */
export function normalizeSettings(stored) {
  const pick = (items, allowed, min) => {
    const valid = Array.isArray(items) ? items.filter(item => allowed.includes(item)) : [];
    return valid.length >= min ? valid : [...allowed];
  };

  return {
    consonants: pick(stored?.consonants, CONSONANTS, MIN_CONSONANTS),
    vowels: pick(stored?.vowels, VOWELS, MIN_VOWELS),
    caseMode: Object.values(CASE_MODES).includes(stored?.caseMode) ? stored.caseMode : CASE_MODES.upper,
    soundEnabled: typeof stored?.soundEnabled === 'boolean' ? stored.soundEnabled : true
  };
}

/** Settings saved before profiles existed, or defaults. */
export function loadLegacySettings() {
  try {
    return normalizeSettings(JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY)));
  } catch {
    return normalizeSettings(null);
  }
}

/**
 * Render the settings UI into the given container.
 * Calls onChange(settings) whenever a setting changes.
 */
export function renderSettings(container, settings, onChange) {
  container.innerHTML = '';

  // --- Consonant picker ---
  const consonantSection = createPicker(
    'Konsonanten',
    CONSONANTS,
    settings.consonants,
    MIN_CONSONANTS,
    `Mindestens ${MIN_CONSONANTS}`,
    (selected) => {
      settings.consonants = selected;
      onChange(settings);
    }
  );
  container.appendChild(consonantSection);

  // --- Vowel picker ---
  const vowelSection = createPicker(
    'Vokale',
    VOWELS,
    settings.vowels,
    MIN_VOWELS,
    `Mindestens ${MIN_VOWELS}`,
    (selected) => {
      settings.vowels = selected;
      onChange(settings);
    }
  );
  container.appendChild(vowelSection);

  // --- Case mode ---
  const caseSection = document.createElement('div');
  caseSection.className = 'case-toggle';

  const caseLabel = document.createElement('div');
  caseLabel.className = 'case-toggle__label';
  caseLabel.textContent = 'Schreibweise';
  caseSection.appendChild(caseLabel);

  const caseOptions = document.createElement('div');
  caseOptions.className = 'case-toggle__options';

  const caseModes = [
    { value: CASE_MODES.upper, label: 'MO' },
    { value: CASE_MODES.lower, label: 'mo' },
    { value: CASE_MODES.capitalize, label: 'Mo' }
  ];

  caseModes.forEach(({ value, label }) => {
    const btn = document.createElement('button');
    btn.className = 'case-toggle__btn' + (settings.caseMode === value ? ' case-toggle__btn--selected' : '');
    btn.textContent = label;
    btn.addEventListener('click', () => {
      settings.caseMode = value;
      caseOptions.querySelectorAll('.case-toggle__btn').forEach(b =>
        b.classList.toggle('case-toggle__btn--selected', b === btn)
      );
      onChange(settings);
    });
    caseOptions.appendChild(btn);
  });

  caseSection.appendChild(caseOptions);
  container.appendChild(caseSection);

  // --- Sound toggle ---
  const soundSection = document.createElement('div');
  soundSection.className = 'sound-toggle';

  const soundLabel = document.createElement('span');
  soundLabel.className = 'sound-toggle__label';
  soundLabel.textContent = 'Soundeffekte';
  soundSection.appendChild(soundLabel);

  const switchLabel = document.createElement('label');
  switchLabel.className = 'sound-toggle__switch';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'sound-toggle__input';
  checkbox.checked = settings.soundEnabled;
  checkbox.addEventListener('change', () => {
    settings.soundEnabled = checkbox.checked;
    onChange(settings);
  });

  const slider = document.createElement('span');
  slider.className = 'sound-toggle__slider';

  switchLabel.appendChild(checkbox);
  switchLabel.appendChild(slider);
  soundSection.appendChild(switchLabel);
  container.appendChild(soundSection);
}

/** Create a picker section (consonants or vowels). */
function createPicker(label, allItems, selectedItems, minCount, minLabel, onSelect) {
  const section = document.createElement('div');
  section.className = 'picker';

  // Label row with toggle-all button
  const labelRow = document.createElement('div');
  labelRow.className = 'picker__label';

  const labelText = document.createElement('span');
  labelText.textContent = label;
  labelRow.appendChild(labelText);

  const toggleAllBtn = document.createElement('button');
  toggleAllBtn.className = 'picker__toggle-all';
  const allSelected = () => selectedItems.length === allItems.length;
  toggleAllBtn.textContent = allSelected() ? 'Keine' : 'Alle';
  labelRow.appendChild(toggleAllBtn);

  section.appendChild(labelRow);

  // Grid of toggle buttons
  const grid = document.createElement('div');
  grid.className = 'picker__grid';

  const warning = document.createElement('div');
  warning.className = 'picker__min-warning';

  const buttons = [];

  allItems.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'picker__btn' + (selectedItems.includes(item) ? ' picker__btn--selected' : '');
    btn.textContent = item;
    btn.addEventListener('click', () => {
      const idx = selectedItems.indexOf(item);
      if (idx >= 0) {
        // Deselecting — check minimum
        if (selectedItems.length <= minCount) {
          warning.textContent = minLabel;
          setTimeout(() => { warning.textContent = ''; }, 1500);
          return;
        }
        selectedItems.splice(idx, 1);
        btn.classList.remove('picker__btn--selected');
      } else {
        selectedItems.push(item);
        btn.classList.add('picker__btn--selected');
      }
      toggleAllBtn.textContent = allSelected() ? 'Keine' : 'Alle';
      onSelect([...selectedItems]);
    });
    buttons.push(btn);
    grid.appendChild(btn);
  });

  section.appendChild(grid);

  // Toggle all / none
  toggleAllBtn.addEventListener('click', () => {
    if (allSelected()) {
      // Deselect to minimum: keep first minCount items
      selectedItems.length = 0;
      selectedItems.push(...allItems.slice(0, minCount));
    } else {
      selectedItems.length = 0;
      selectedItems.push(...allItems);
    }
    buttons.forEach(btn => {
      btn.classList.toggle('picker__btn--selected', selectedItems.includes(btn.textContent));
    });
    toggleAllBtn.textContent = allSelected() ? 'Keine' : 'Alle';
    onSelect([...selectedItems]);
  });

  section.appendChild(warning);
  return section;
}
