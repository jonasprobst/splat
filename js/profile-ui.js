/**
 * Profile UI: player picker (title screen), new player form, profile section in settings.
 */

import { PROFILE_COLORS, MAX_NAME_LENGTH, MAX_PROFILES, cleanName, currentBest } from './profiles.js';

/** Names for screen readers, in the order of PROFILE_COLORS. */
const COLOR_NAMES = ['Gelb', 'Türkis', 'Rot', 'Violett', 'Grün', 'Orange'];

/** Every child is a fly swatter in their own colour. */
function createSwatter(color) {
  const img = document.createElement('img');
  img.className = 'swatter';
  img.src = `img/swatter-${PROFILE_COLORS.indexOf(color) + 1}.webp`;
  img.alt = '';
  img.draggable = false;
  return img;
}

/** Render the player picker. */
export function renderPlayerPicker(container, store, { onSelect, onAdd }) {
  container.replaceChildren(...store.profiles.map(profile => {
    const btn = createPlayerButton(profile.name, profile.color);
    btn.setAttribute('aria-pressed', profile.id === store.activeId);
    const bestScore = currentBest(profile);
    if (bestScore > 0) {
      const best = document.createElement('span');
      best.className = 'player__best';
      best.innerHTML = '<img class="trophy" src="img/trophy.webp" alt="Rekord"> ';
      best.append(bestScore);
      btn.appendChild(best);
    }
    btn.addEventListener('click', () => onSelect(profile.id));
    return btn;
  }));

  if (store.profiles.length && store.profiles.length < MAX_PROFILES) {
    const add = document.createElement('button');
    add.className = 'player player--add';
    add.setAttribute('aria-label', 'Neues Kind');
    add.innerHTML = '<img class="swatter" src="img/button-add.webp" alt="" draggable="false">';
    add.addEventListener('click', onAdd);
    container.appendChild(add);
  }
}

function createPlayerButton(name, color) {
  const btn = document.createElement('button');
  btn.className = 'player';

  const label = document.createElement('span');
  label.className = 'player__name';
  label.textContent = name;

  btn.append(createSwatter(color), label);
  return btn;
}

/** Wire the new player form once. Returns open(store) to reset it for a new player. */
export function initProfileForm(form, onCreate) {
  const input = form.querySelector('input');
  const colors = form.querySelector('.profile-form__colors');
  const submit = form.querySelector('[type="submit"]');
  let color = PROFILE_COLORS[0];

  input.maxLength = MAX_NAME_LENGTH;

  const swatches = PROFILE_COLORS.map((value, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'profile-form__color';
    btn.setAttribute('aria-label', COLOR_NAMES[i]);
    btn.append(createSwatter(value));
    btn.addEventListener('click', () => selectColor(value));
    colors.appendChild(btn);
    return btn;
  });

  const selectColor = (value) => {
    color = value;
    swatches.forEach((btn, i) => btn.setAttribute('aria-pressed', PROFILE_COLORS[i] === value));
  };
  const updateSubmit = () => { submit.disabled = !cleanName(input.value); };

  input.addEventListener('input', updateSubmit);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = cleanName(input.value);
    if (!name) return;
    input.blur();
    onCreate(name, color);
  });

  return (store) => {
    const used = store.profiles.map(p => p.color);
    selectColor(PROFILE_COLORS.find(c => !used.includes(c)) ?? PROFILE_COLORS[0]);
    input.value = '';
    updateSubmit();
    input.focus();
  };
}

/** Append name field and delete button to the settings screen. */
export function renderProfileSettings(container, profile, { onRename, onDelete }) {
  const section = document.createElement('div');
  section.className = 'profile-settings';

  const label = document.createElement('label');
  label.className = 'profile-settings__label';
  label.textContent = 'Name';
  const input = document.createElement('input');
  input.className = 'text-input';
  input.value = profile.name;
  input.maxLength = MAX_NAME_LENGTH;
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.addEventListener('change', () => {
    const name = cleanName(input.value);
    if (name) onRename(name);
    input.value = name || profile.name;
  });
  label.appendChild(input);

  const remove = document.createElement('button');
  remove.className = 'profile-settings__delete';
  remove.textContent = 'Profil löschen';
  let armed = false;
  remove.addEventListener('click', () => {
    if (armed) {
      onDelete();
      return;
    }
    armed = true;
    remove.textContent = 'Wirklich löschen? Der Rekord geht verloren.';
    setTimeout(() => {
      armed = false;
      remove.textContent = 'Profil löschen';
    }, 4000);
  });

  section.append(label, remove);
  container.appendChild(section);
}
