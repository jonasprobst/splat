/**
 * Settings validation and settings screen logic. Settings are saved per profile (profiles.js).
 */

import {
  CONSONANTS, VOWELS, LETTERS, LETTER_STAGES, MODES, CASE_MODES, lettersUpToStage, matchingStage
} from './syllables.js';

const LEGACY_STORAGE_KEY = 'splat-settings';

const MIN_CONSONANTS = 3;
const MIN_VOWELS = 1;
const MIN_LETTERS = 3;

/** Turn stored settings into valid ones, filling gaps with defaults. Always returns fresh arrays. */
export function normalizeSettings(stored) {
  const pick = (items, allowed, min, fallback = allowed) => {
    const valid = Array.isArray(items) ? items.filter(item => allowed.includes(item)) : [];
    return valid.length >= min ? valid : [...fallback];
  };

  return {
    mode: Object.values(MODES).includes(stored?.mode) ? stored.mode : MODES.syllables,
    letters: pick(stored?.letters, LETTERS, MIN_LETTERS, lettersUpToStage(1)),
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

  // --- Mode ---
  container.appendChild(createToggle(
    'Spielen mit',
    [
      { value: MODES.letters, label: 'Buchstaben' },
      { value: MODES.syllables, label: 'Silben' }
    ],
    settings.mode,
    (mode) => {
      settings.mode = mode;
      showModeSections();
      onChange(settings);
    }
  ));

  // --- Letter stages and picker ---
  const letterSection = createLetterSection(settings.letters, (selected) => {
    settings.letters = selected;
    onChange(settings);
  });
  container.appendChild(letterSection);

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

  // --- Case mode (a single letter has no "first letter only" form) ---
  const onCase = (caseMode) => {
    settings.caseMode = caseMode;
    onChange(settings);
  };
  const caseHolder = document.createElement('div');
  container.appendChild(caseHolder);

  const showModeSections = () => {
    const isLetters = settings.mode === MODES.letters;
    letterSection.hidden = !isLetters;
    consonantSection.hidden = isLetters;
    vowelSection.hidden = isLetters;

    const options = isLetters
      ? [{ value: CASE_MODES.upper, label: 'M' }, { value: CASE_MODES.lower, label: 'm' }]
      : [
        { value: CASE_MODES.upper, label: 'MO' },
        { value: CASE_MODES.lower, label: 'mo' },
        { value: CASE_MODES.capitalize, label: 'Mo' }
      ];
    const selected = options.some(o => o.value === settings.caseMode) ? settings.caseMode : CASE_MODES.upper;
    caseHolder.replaceChildren(createToggle('Schreibweise', options, selected, onCase));
  };
  showModeSections();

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

/** Stage buttons plus letter picker. A stage fills the picker, which can still be changed by hand. */
function createLetterSection(letters, onSelect) {
  const section = document.createElement('div');
  section.className = 'stages';
  const stageHolder = document.createElement('div');
  const pickerHolder = document.createElement('div');
  section.append(stageHolder, pickerHolder);

  const showStage = (selected) => {
    const stage = matchingStage(selected);
    const toggle = createToggle(
      'Stufe',
      LETTER_STAGES.map((_, i) => ({ value: i + 1, label: `${i + 1}` })),
      stage,
      (newStage) => {
        const stageLetters = lettersUpToStage(newStage);
        showStage(stageLetters);
        showPicker(stageLetters);
        onSelect([...stageLetters]);
      }
    );
    const hint = document.createElement('p');
    hint.className = 'stages__hint';
    hint.textContent = stage
      ? `Neu in Stufe ${stage}: ${LETTER_STAGES[stage - 1].join(', ')}`
      : 'Eigene Auswahl';
    stageHolder.replaceChildren(toggle, hint);
  };

  const showPicker = (selected) => {
    pickerHolder.replaceChildren(createPicker(
      'Buchstaben',
      LETTERS,
      [...selected],
      MIN_LETTERS,
      `Mindestens ${MIN_LETTERS}`,
      (picked) => {
        showStage(picked);
        onSelect(picked);
      }
    ));
  };

  showStage(letters);
  showPicker(letters);
  return section;
}

/** Create a labelled row of buttons of which one is selected. */
function createToggle(label, options, selected, onSelect) {
  const section = document.createElement('div');
  section.className = 'choice';

  const labelEl = document.createElement('div');
  labelEl.className = 'choice__label';
  labelEl.textContent = label;

  const row = document.createElement('div');
  row.className = 'choice__options';
  const mark = (btn, isSelected) => {
    btn.classList.toggle('choice__btn--selected', isSelected);
    btn.setAttribute('aria-pressed', isSelected);
  };

  options.forEach(({ value, label: text }) => {
    const btn = document.createElement('button');
    btn.className = 'choice__btn';
    btn.textContent = text;
    mark(btn, value === selected);
    btn.addEventListener('click', () => {
      [...row.children].forEach(b => mark(b, b === btn));
      onSelect(value);
    });
    row.appendChild(btn);
  });

  section.append(labelEl, row);
  return section;
}

/** Create a picker section (letters, consonants or vowels). */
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
