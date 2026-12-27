# Splat - Syllable Learning Game

## Project Overview

**Splat** is a web-based educational game for children aged 5-8 to practice reading German syllables. Players "splat" cartoon flies that carry syllables on their chest, matching the syllable spoken aloud. Hosted on GitHub Pages.

## Game Rules

1. **Round start:** 4-6 flies appear on screen, each displaying a unique randomly-generated syllable (consonant + vowel, e.g. "MO", "TA", "FU").
2. **Prompt:** The game plays a recording of one of the visible syllables (see Audio).
3. **Interaction:** The player taps/clicks a fly.
   - Flies only react once the syllable has been heard.
   - **Correct:** Satisfying splat animation + sound effect (golden on a first try). All other flies disappear. Next round begins.
   - **Wrong:** The tapped fly buzzes and says its own syllable. It stays, all flies swap places, then the target syllable repeats. This makes tapping every fly slow and pointless, and a mistake something to learn from.
4. **Replay button:** A UI button lets the player re-hear the current syllable as many times as needed, without losing points.
5. **Victory:** After 10 correct splats, show a celebration/victory screen with score, personal best and option to play again.

## Letters Mode

- For beginners. Flies carry single letters (A, M, Sch) instead of syllables. All other rules are the same.
- The voice says the letter's **sound** ("mmm"), never its name ("Em"): sounds blend into syllables, names do not.
- 22 letters with one clear sound: A, E, I, O, U, B, D, F, G, H, J, K, L, M, N, P, R, S, Sch, T, W, Z. Not C, Q, V, X, Y.
- Letters that sound almost the same (B/P, D/T, G/K, M/N) never compete: when one is the target, the other does not appear.

### Stages

Five stages for parents, each adding letters to the ones before. Order of the Kieler Leseaufbau (Dummer-Smoch & Hackethal; table in the [LEVUMI handbook](https://eldorado.tu-dortmund.de/bitstream/2003/36024/1/F%c3%b6rderans%c3%a4tze_Lehrerhandbuch%20LEVUMI.PDF), TU Dortmund), limited to our 22 letters:

| Stage | New letters | Total |
|---|---|---|
| 1 | A, E, I, O, U, M, R, S | 8 |
| 2 | N, F, L | 11 |
| 3 | H, W, Z | 14 |
| 4 | P, T, K | 17 |
| 5 | B, D, G, Sch, J | 22 |

- Long vowels and sounds that can be stretched come first, short stop sounds later. Letters that sound alike are always in different stages.
- Stage 1 is the default. A stage only fills the letter picker; any other selection shows as "Eigene Auswahl".

## Scoring

- Right fly: +100. Each wrong tap: -50, at most twice per round, so a round never scores below 0.
- Small bonus for a quick answer without wrong taps: +50 within 3 s, +25 within 6 s. The clock starts when the syllable has finished playing and restarts on replay.
- **Never show time or speed** (no timer, countdown or speed label). Time pressure invites guessing and is hard on children with attention or reading difficulties.
- Compare children only with their own personal best. No shared ranking.

## Profiles

- Each child has a profile: name, colour, own settings, personal bests. Stored in `localStorage` on the device only.
- Personal bests: one for syllables, one per letter stage, one for custom letter selections. The title screen shows the one for the current settings.
- Players are picked on the title screen. Without a profile, "Play" first asks for a name.
- Rename and delete are in the settings screen, which always edits the selected profile.

## Syllable Generation

- Syllables are always **consonant + vowel** (CV pattern, e.g. "MO", never "OM").
- Consonants and vowels are chosen independently in the settings screen.
- Minimum selection: 1 consonant + 1 vowel.
- The pool of syllables for a game session = all combinations of selected consonants x vowels, except QUU (not a natural German syllable).
- Ch is left out: it has no single sound at the start of a syllable (China, Chor, Chef).
- Each round: one correct syllable + 3-5 distractors, all unique, drawn randomly from the pool.
- If the pool is too small for unique distractors, reduce fly count for that round.

## Settings Screen

- **Mode:** Buchstaben or Silben (default). Only the pickers of the chosen mode are shown.
- **Stage** (letters mode): 1-5, fills the letter picker.
- **Letter picker** (letters mode): the 22 letters above, easiest first. At least 3 must be selected.
- **Consonant picker:** Toggle individual German consonants and digraphs: B, D, F, G, H, J, K, L, M, N, P, Qu, R, S, Sch, St, T, W, Z. At least 3 must be selected.
- **Vowel picker:** Toggle individual vowels (A, E, I, O, U). At least 1 must be selected.
- For each picker, there is a select all/ deselect button.
- **Letter case mode:** Radio/toggle with 3 options:
  - ALL CAPS (e.g. "MO") — default
  - all lowercase (e.g. "mo")
  - First Letter Cap (e.g. "Mo"), syllables only
- **Sound effects toggle:** On/Off switch for sound effects (does not affect voice/speech).
- Settings are saved per profile.

## Visual Design

- **Style:** Minimal, goofy, cartoonish. Cute but not over-the-top. Age-appropriate (5-8).
- **Flies:** Simple cartoon flies with expressive eyes, wings with subtle idle animation (buzzing/hovering). Syllable displayed on the fly's body/chest area.
- **Splat effect:** Satisfying visual splat (e.g. colored splat mark) + sound.
- **Wrong effect:** Wrong fly shakes, then all flies swap places.
- **Victory screen:** Fun celebration — confetti, stars, or similar. "Play again" button.
- **Colors:** Bright, friendly palette. High contrast for readability on the syllable text.
- **Font:** Specialised font for early learners as inclusive as possible (dislexia etc.).

## Images

- All visual assets live in `/img/` as SVG files.
- The game renders flies by compositing the SVG image + overlaid syllable text (HTML/CSS, not baked into the SVG).
- This keeps images swappable — a designer can replace the SVGs without touching code.
- Initial SVGs are generated inline or as simple vector files for the prototype.

## Layout & Responsiveness

- **Responsive:** Works on both phone (portrait) and tablet (landscape).
- **Touch-first:** All interactions are tap-based. No drag, no hover dependencies.
- **Game area:** Flies are distributed across the screen with enough spacing for small fingers to tap accurately.
- **Replay button:** Always visible and easily reachable (bottom or top of screen).

## Tech Stack & Architecture

- **Vanilla HTML + CSS + JS** — no framework, no build step.
- **ES Modules** for code organization (`type="module"` in script tags).
- **File structure:**
  ```
  /
  ├── index.html          # Entry point, screen container
  ├── css/
  │   ├── main.css        # Global styles, variables, layout
  │   ├── game.css        # Game screen styles
  │   ├── settings.css    # Settings screen styles
  │   ├── profiles.css    # Player picker and new player form
  │   └── victory.css     # Victory screen styles
  ├── js/
  │   ├── app.js          # Main entry, screen routing
  │   ├── game.js         # Game logic, round management
  │   ├── fly.js          # Fly component (render, animate, events)
  │   ├── syllables.js    # Syllable and letter pools, rounds, recording paths
  │   ├── speech.js       # Plays syllable recordings, SpeechSynthesis fallback
  │   ├── sound.js        # Sound effects (splat, buzz, victory)
  │   ├── score.js        # Scoring rules
  │   ├── profiles.js     # Profiles and personal bests, localStorage I/O
  │   ├── profile-ui.js   # Player picker, new player form, profile settings
  │   ├── settings.js     # Settings validation and settings screen logic
  │   └── ui.js           # Shared UI helpers (screen transitions, etc.)
  ├── img/
  │   ├── fly.svg           # Fly body (without syllable text)
  │   ├── fly-splat.svg     # Splatted fly
  │   └── ...               # Replaceable by a designer
  ├── sounds/
  │   ├── letters/          # One recording per letter sound (e.g. m.mp3)
  │   ├── syllables/        # One recording per syllable (e.g. mo.mp3)
  │   ├── splat.mp3         # Splat sound effect
  │   ├── buzz.mp3          # Wrong fly
  │   └── victory.mp3       # Victory fanfare
  ├── manifest.json       # PWA manifest
  ├── sw.js               # Service worker for offline support
  └── CLAUDE.md
  ```
- **State management:** Simple in-memory state object passed between modules. No global mutation.
- **PWA:** `manifest.json` + service worker for add-to-homescreen and offline play.

## Audio

- **Voice:** One recording per syllable in `/sounds/syllables/` (94 MP3 files) and one per letter sound in `/sounds/letters/` (22), lowercase names, pre-cached by the service worker for offline play. Browser `SpeechSynthesis` (`lang: "de-DE"`) is only the fallback if a file fails to load.
- **Making new recordings:** ElevenLabs v4 on fal, voice "Sarah", `language_code: "de"`, stability 0.8, text normalization off. Write syllables in IPA with a long vowel (`/moː/`), after a German sentence and a `[long pause]`; without the sentence, O sounds English. Cut the sentence off, trim and level the clip, and have a person listen before it goes in.
- **Letter sounds:** Same recipe with the bare phoneme: `/mː/`, `/sː/`, `/vː/`, `/ʁː/`, `/h/`, `/ts/`, `/b/`, `/pʰ/`. No schwa (`/bə/`).
- **Sound effects:** Audio files in `/sounds/` played via `<audio>` elements or Web Audio API. Files are swappable — drop in replacements with the same filename.
- Note: Mobile browsers may require a user gesture before audio plays. The start/title screen tap serves as this gesture and initializes the AudioContext.

## Screens & Navigation

1. **Title Screen** — Game logo, player picker, "Play" button, "Settings" gear icon, release number. First tap unlocks audio context.
2. **Game Screen** — Flies, replay-sound button, round counter (e.g. "3/10"), score.
3. **Victory Screen** — Celebration animation, final message, score, personal best, "Play Again" and "Home" buttons.
4. **New Player Screen** — Name and colour.
5. **Settings Screen** — Consonant/vowel pickers, case mode toggle, profile name and delete, "Back" button.

## Coding Conventions

- Modern JS (ES2022+). No TypeScript, no transpilation.
- CSS custom properties for theming (colors, sizes).
- BEM-like class naming in CSS.
- Semantic HTML where possible.
- No external dependencies — everything runs from static files.
- Keep functions small and focused. Prefer pure functions for logic (syllable generation, randomization).
- All user-facing text in German.
- **Minimal text in gameplay.** The target audience (5-8) is learning to read. Game screens use icons/visuals over words. Written labels are only for parents/teachers (e.g. Settings screen).

## Deployment

- GitHub Pages from the `main` branch root (`/`).
- No build step required — push and it's live.
- **Every release:** set the same version in `index.html` (title screen) and `CACHE_NAME` in `sw.js`, then tag `main` with it (e.g. `v2.1.0`). Without a new `CACHE_NAME`, devices keep the old files.

## Development Commands

```bash
# Local dev server (any simple HTTP server works, needed for ES modules)
npx serve .
# or
python3 -m http.server 8000
```
