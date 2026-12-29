# Splat - Syllable Learning Game

## Project Overview

**Splat** is a web-based educational game for children aged 5-8 to practice reading German syllables. Players "splat" cartoon flies that carry syllables on their chest, matching the syllable spoken aloud. Hosted on GitHub Pages.

## Game Rules

1. **Round start:** 4-6 flies appear on screen, each displaying a unique randomly-generated syllable (consonant + vowel, e.g. "MO", "TA", "FU").
2. **Prompt:** A soft wooden ding, then the game plays a recording of one of the visible syllables (see Audio).
3. **Interaction:** The player taps/clicks a fly.
   - Flies only react once the syllable has been heard.
   - **Correct:** Satisfying splat animation + sound effect (golden on a first try). All other flies disappear. Next round begins.
   - **Wrong:** The tapped fly giggles, then grows, wobbles and says its own syllable in the fly voice, while the others hold still. It stays, all flies swarm in a circle and land in new places, then the ding and the target syllable repeat. This makes tapping every fly slow and pointless, and a mistake something to learn from.
4. **Replay button:** A UI button lets the player re-hear the current syllable as many times as needed, without losing points. No ding here: the child asked for it.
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

## Syllable Stages

Six stages in the same order as the letters, always with all five vowels. New players start at stage 1. Only the adult changes the stage, in the settings.

| Stage | New consonants | Syllables |
|---|---|---|
| 1 | M, R, S | 15 |
| 2 | N, F, L | 30 |
| 3 | H, W, Z | 45 |
| 4 | P, T, K | 60 |
| 5 | B, D, G, Sch, J | 85 |
| 6 | Qu, St | 94 |

- Syllables that sound almost the same (BA/PA, MO/NO) never compete, except in stage 6, where telling them apart is the task. Custom selections keep them apart too.

## Scoring

- Right fly: +100. Each wrong tap: -50, at most twice per round, so a round never scores below 0.
- Bonus for a quick answer without wrong taps: up to +100, falling smoothly (2 s: +69, 4 s: +42, 8 s: +15), so an all-golden game can still be improved. The clock runs only after the syllable has been heard. A replay pauses it, but does not reset it.
- **Never show time or speed** (no timer, countdown or speed label). Time pressure invites guessing and is hard on children with attention or reading difficulties.
- Compare children only with their own personal best. No shared ranking.

## Profiles

- Each child has a profile: name, colour, own settings, personal bests. Stored in `localStorage` on the device only.
- Personal bests: one per letter stage and per syllable stage, plus one each for custom selections. The title screen shows the one for the current settings.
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
- **Stage:** 1-5 for letters, 1-6 for syllables. Fills the pickers below it.
- **Letter picker** (letters mode): the 22 letters above, easiest first. At least 3 must be selected.
- **Consonant picker:** Toggle individual German consonants and digraphs, easiest first: M, R, S, N, F, L, H, W, Z, P, T, K, B, D, G, Sch, J, Qu, St. At least 3 must be selected.
- **Vowel picker:** Toggle individual vowels (A, E, I, O, U). At least 1 must be selected.
- For each picker, there is a select all/ deselect button.
- **Letter case mode:** Radio/toggle with 3 options:
  - ALL CAPS (e.g. "MO") — default
  - all lowercase (e.g. "mo")
  - First Letter Cap (e.g. "Mo"), syllables only
- **Sound effects toggle:** On/Off switch for sound effects (does not affect voice/speech).
- Settings are saved per profile.

## Visual Design

- **Style:** Minimal, goofy, cartoonish clay figures. Cute but not over-the-top. Age-appropriate (5-8).
- **Flies:** Simple cartoon flies with expressive eyes, fast wings, gentle drifting. Syllable in dark text on the light belly, always small enough to leave space around it.
- **Splat effect:** One of three clay splats (squashed, running down, flung sideways), never the same twice in a row, with drops + sound. Gold on a first try. About as big as the fly and never cut off by the screen edge.
- **Wrong effect:** Wrong fly giggles, then all flies swarm.
- **Players:** Each child is a fly swatter in their own colour: the fly is the target, never the player. In the game itself the finger does the hitting, no swatter appears.
- **Background:** Very pale clay, so flies and syllables stand out. Low hills on the title, game and victory screens, plain clay on settings and new player. Nothing eye-catching where the flies are (no clouds).
- **Interface:** Logo (a giant swatter behind the word), buttons, star and trophy are clay pictures too. The settings controls stay flat, so they are quick to read for adults.
- **Reduced motion:** With `prefers-reduced-motion`, flies change places without flying.
- **Victory screen:** A dancing star. A new record gets a dancing trophy and two confetti cannons instead: confetti is only for records.
- **Colors:** Three, taken from the fly: purple (logo, symbols, selected controls), cream (secondary buttons) and green (splat, play, listen and done). Gold is only for rewards: star, trophy, golden splat. Players have six clay colours of their own. High contrast for readability on the syllable text.
- **Font:** Andika (SIL, Open Font License), made for beginning readers: simple a and g, clearly different I, l and 1. Bundled in `/fonts/` so it works offline.

## Images

- All visual assets live in `/img/` as WebP files with a transparent background. App icons are PNG, because iPhones and iPads accept nothing else. `icon-maskable.png` has extra margin, as Android may cut icons to a circle.
- The game renders flies from separate pictures (body, giggling body, one wing used twice) + overlaid syllable text (HTML/CSS, not baked in).
- This keeps images swappable: replace a file, keep its name. Body and giggling body must have the same size and outline.
- Made with Nano Banana on fal. Edit the existing body picture to get matching new ones, and the play button to get a new button.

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
  │   ├── fly.js          # Fly component (render, flight paths, splats)
  │   ├── title-fly.js    # Fly roaming the title screen
  │   ├── syllables.js    # Syllable and letter pools, rounds, recording paths
  │   ├── speech.js       # Plays syllable recordings, SpeechSynthesis fallback
  │   ├── sound.js        # Sound effects and background hum
  │   ├── score.js        # Scoring rules
  │   ├── profiles.js     # Profiles and personal bests, localStorage I/O
  │   ├── profile-ui.js   # Player picker, new player form, profile settings
  │   ├── settings.js     # Settings validation and settings screen logic
  │   └── ui.js           # Shared UI helpers (screen transitions, etc.)
  ├── fonts/              # Andika and its licence
  ├── img/
  │   ├── fly-body.webp     # Fly without wings and syllable text
  │   ├── fly-giggle.webp   # Same fly, laughing
  │   ├── fly-wing.webp     # Right wing, mirrored for the left
  │   ├── splat-1.webp      # Splats 1-3, and splat-gold-1 to 3
  │   ├── logo.webp         # "Splat!" for the title screen
  │   ├── swatter-1.webp    # Players, 1-6 in the order of PROFILE_COLORS
  │   ├── button-*.webp     # Play, settings, home, listen, back, done, add
  │   ├── star.webp, trophy.webp
  │   ├── background-*.webp # Hills, and plain clay for settings and new player
  │   └── icon-*.png        # App icons
  ├── sounds/
  │   ├── letters/          # One recording per letter sound (e.g. m.mp3)
  │   ├── syllables/        # One recording per syllable (e.g. mo.mp3)
  │   ├── fly/              # The same recordings in the fly voice
  │   ├── ding.mp3          # Before every task
  │   ├── splat.mp3         # Splat sound effect
  │   ├── giggle.mp3        # Wrong fly
  │   ├── swarm.mp3         # Flies coming in or changing places
  │   ├── hum.mp3           # Background hum, seamless loop made from swarm.mp3
  │   ├── victory.mp3       # Flies sing, normal finish
  │   ├── record.mp3        # Flies sing longer, new record
  │   └── confetti.mp3      # Confetti cannon, new record
  ├── tools/fly-voice.py  # Makes sounds/fly/, not used by the game
  ├── manifest.json       # PWA manifest
  ├── sw.js               # Service worker for offline support
  └── CLAUDE.md
  ```
- **State management:** Simple in-memory state object passed between modules. No global mutation.
- **PWA:** `manifest.json` + service worker for add-to-homescreen and offline play.

## Audio

- **Voice:** One recording per syllable in `/sounds/syllables/` (94 MP3 files) and one per letter sound in `/sounds/letters/` (22), lowercase names, pre-cached by the service worker for offline play. Browser `SpeechSynthesis` (`lang: "de-DE"`) is only the fallback if a file fails to load.
- **Making new recordings:** ElevenLabs v4 on fal, voice "Sarah", `language_code: "de"`, stability 0.8, text normalization off. Write syllables in IPA with a long vowel (`/moː/`), after a German sentence and a `[long pause]`; without the sentence, O sounds English. Cut the sentence off, trim and level the clip, and have a person listen before it goes in.
- **Fly voice:** One file per recording above in `/sounds/fly/`, squeaky with a wing buzz, so children hear who is speaking: the fly (what was tapped) or the game (what to find). Calculated from the recordings, not generated: after changing or adding one, run `tools/fly-voice.py`.
- **Ding:** Means "now comes the syllable to find". Plays before every task, never anywhere else. Off with the sound effects toggle.
- **Letter sounds:** Same recipe with the bare phoneme: `/mː/`, `/sː/`, `/vː/`, `/ʁː/`, `/h/`, `/ts/`, `/b/`, `/pʰ/`. No schwa (`/bə/`).
- **Sound effects:** Audio files in `/sounds/` played via `<audio>` elements or Web Audio API. Files are swappable — drop in replacements with the same filename. Made with ElevenLabs sound effects v3 on fal.
- **Victory songs:** Squeaky flies sing "la la la". Stopped when leaving the victory screen, so they never cover the next task.
- **Volumes:** In `VOLUME` in `sound.js`. Effects stay about 7 dB below the voice. The swarm sound is the same buzz as the hum and must stay close to its level, or the hum seems to jump.
- **Background hum:** Very soft, its volume wanders at random. Silent while the voice speaks, so similar sounds stay easy to tell apart. Off with the sound effects toggle. `hum.mp3` has 0.3 s extra at both ends; `sound.js` loops the part in between.
- Note: Mobile browsers may require a user gesture before audio plays. The start/title screen tap serves as this gesture and initializes the AudioContext.

## Screens & Navigation

1. **Title Screen** — Game logo, player picker, "Play" button, "Settings" gear icon, release number. A fly roams the free spots and can be splatted for fun, without points. It flies behind the buttons, so it never blocks a tap. First tap unlocks audio context.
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
