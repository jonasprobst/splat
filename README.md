# Splat!

A small browser game for children aged 5–8 to practise reading German letters and syllables.

**▶ [Play Splat!](https://jonasprobst.github.io/splat/)**

## How to play

1. Pick a player, or tap ▶ and enter a name.
2. Listen to the letter sound or syllable. Tap the speaker button to hear it again, as often as you like.
3. Tap the fly that carries it. A soft "ding" announces each task. A wrong fly giggles and says its own sound in a squeaky fly voice, then all flies swap places.
4. Splat 10 flies to win and beat your own best score. Quick answers earn a few more points.

## Install it as an app

Splat! runs full screen and offline once it is on the home screen.

- **iPhone and iPad:** open the game in Safari, tap Share, then "Zum Home-Bildschirm".
- **Android:** open the game in Chrome, tap the menu, then "App installieren".
- **Computer:** click the install icon in the address bar of Chrome or Edge.

## For parents and teachers

Tap the gear icon to change the settings of the selected player:

- **Buchstaben or Silben:** single letters for beginners, or syllables.
- **Stufe 1–5 (letters) or 1–6 (syllables):** what to practise, in the order of the Kieler Leseaufbau. New players start at stage 1. You can also choose single letters, consonants and vowels.
- **Schreibweise:** capital or small letters.
- **Soundeffekte:** on or off, including the soft background hum.

Names, settings and scores stay on the device.

## Run locally

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Deployment

GitHub Pages serves the `main` branch. Every push to `main` goes live automatically, with no build step.

For each release, change the version in `index.html` (shown on the start screen) and `sw.js` (makes devices fetch the new files), then tag it with the same number.

## Credits

Font: [Andika](https://software.sil.org/andika/) by SIL, under the [Open Font License](fonts/OFL.txt).
