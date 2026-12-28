/**
 * Settings validation and settings screen logic. Settings are saved per profile (profiles.js).
 */

import {
  CONSONANTS, VOWELS, LETTERS, LETTER_STAGES, CONSONANT_STAGES, MODES, CASE_MODES,
  lettersUpToStage, consonantsUpToStage, matchingStage, matchingSyllableStage
} from './syllables.js';

const LEGACY_STORAGE_KEY = 'splat-settings';

const MIN_CONSONANTS = 3;
const MIN_VOWELS = 1;
const MIN_LETTERS = 3;

/** Letters mode: stages and picker. */
const LETTER_PICKERS = {
  stages: LETTER_STAGES,
  stageOf: ({ letters }) => matchingStage(letters),
  selectionAt: stage => ({ letters: lettersUpToStage(stage) }),
  pickers: [{ key: 'letters', label: 'Buchstaben', items: LETTERS, min: MIN_LETTERS }]
};

/** Syllables mode: stages and pickers, easiest consonants first. */
const SYLLABLE_PICKERS = {
  stages: CONSONANT_STAGES,
  stageOf: ({ consonants, vowels }) => matchingSyllableStage(consonants, vowels),
  selectionAt: stage => ({ consonants: consonantsUpToStage(stage), vowels: [...VOWELS] }),
  note: { [CONSONANT_STAGES.length]: '. Ähnliche Silben wie BA und PA kommen jetzt zusammen vor.' },
  pickers: [
    { key: 'consonants', label: 'Konsonanten', items: CONSONANT_STAGES.flat(), min: MIN_CONSONANTS },
    { key: 'vowels', label: 'Vokale', items: VOWELS, min: MIN_VOWELS }
  ]
};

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

/** New players start with the easiest syllables. */
export function newPlayerSettings() {
  return normalizeSettings({ consonants: consonantsUpToStage(1) });
}

/** Settings saved before profiles existed, or those of a new player. */
export function loadLegacySettings() {
  try {
    const stored = JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY));
    return stored ? normalizeSettings(stored) : newPlayerSettings();
  } catch {
    return newPlayerSettings();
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

  // --- Stages and pickers ---
  const onPick = (picked) => {
    Object.assign(settings, picked);
    onChange(settings);
  };
  const letterSection = createStageSection(LETTER_PICKERS, { letters: settings.letters }, onPick);
  const syllableSection = createStageSection(
    SYLLABLE_PICKERS, { consonants: settings.consonants, vowels: settings.vowels }, onPick
  );
  container.append(letterSection, syllableSection);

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
    syllableSection.hidden = isLetters;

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

/** Stage buttons plus pickers. A stage fills the pickers, which can still be changed by hand. */
function createStageSection({ stages, stageOf, selectionAt, note, pickers }, initial, onPick) {
  const section = document.createElement('div');
  section.className = 'stages';
  const stageHolder = document.createElement('div');
  const pickerHolder = document.createElement('div');
  pickerHolder.className = 'stages__pickers';
  section.append(stageHolder, pickerHolder);
  let selection = initial;

  const select = (picked) => {
    selection = { ...selection, ...picked };
    showStage();
    onPick(selection);
  };

  const showStage = () => {
    const stage = stageOf(selection);
    const toggle = createToggle(
      'Stufe',
      stages.map((_, i) => ({ value: i + 1, label: `${i + 1}` })),
      stage,
      (newStage) => {
        select(selectionAt(newStage));
        showPickers();
      }
    );
    const hint = document.createElement('p');
    hint.className = 'stages__hint';
    hint.textContent = stage
      ? `Neu in Stufe ${stage}: ${stages[stage - 1].join(', ')}${note?.[stage] ?? ''}`
      : 'Eigene Auswahl';
    stageHolder.replaceChildren(toggle, hint);
  };

  const showPickers = () => {
    pickerHolder.replaceChildren(...pickers.map(({ key, label, items, min }) => createPicker(
      label, items, [...selection[key]], min, `Mindestens ${min}`, picked => select({ [key]: picked })
    )));
  };

  showStage();
  showPickers();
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
