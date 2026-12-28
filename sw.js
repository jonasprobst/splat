// Release number. Keep in sync with the version shown in index.html
const CACHE_NAME = 'splat-v2.3.0';

// Keep in sync with js/syllables.js (not imported: older browsers lack module workers)
const CONSONANTS = ['b', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'qu', 'r', 's', 'sch', 'st', 't', 'w', 'z'];
const VOWELS = ['a', 'e', 'i', 'o', 'u'];
const SYLLABLE_CLIPS = CONSONANTS
  .flatMap(c => VOWELS.map(v => c + v))
  .filter(syllable => syllable !== 'quu')
  .map(syllable => `sounds/syllables/${syllable}.mp3`);
const LETTER_CLIPS = [...CONSONANTS.filter(c => c !== 'qu' && c !== 'st'), ...VOWELS]
  .map(letter => `sounds/letters/${letter}.mp3`);
const FLY_CLIPS = [...SYLLABLE_CLIPS, ...LETTER_CLIPS].map(path => path.replace('sounds/', 'sounds/fly/'));

const ASSETS = [
  '.',
  'index.html',
  'css/main.css',
  'css/game.css',
  'css/settings.css',
  'css/victory.css',
  'css/profiles.css',
  'js/app.js',
  'js/game.js',
  'js/fly.js',
  'js/title-fly.js',
  'js/syllables.js',
  'js/speech.js',
  'js/score.js',
  'js/profiles.js',
  'js/profile-ui.js',
  'js/sound.js',
  'js/settings.js',
  'js/ui.js',
  'fonts/andika-400.woff2',
  'fonts/andika-700.woff2',
  'img/fly-body.webp',
  'img/fly-giggle.webp',
  'img/fly-wing.webp',
  'img/background-hills.webp',
  'img/background-clay.webp',
  'img/logo.webp',
  'img/swatter-1.webp',
  'img/swatter-2.webp',
  'img/swatter-3.webp',
  'img/swatter-4.webp',
  'img/swatter-5.webp',
  'img/swatter-6.webp',
  'img/star.webp',
  'img/trophy.webp',
  'img/button-play.webp',
  'img/button-settings.webp',
  'img/button-home.webp',
  'img/button-listen.webp',
  'img/button-back.webp',
  'img/button-done.webp',
  'img/button-add.webp',
  'img/icon-192.png',
  'img/icon-512.png',
  'img/icon-maskable.png',
  'img/icon-apple.png',
  'img/splat-1.webp',
  'img/splat-2.webp',
  'img/splat-3.webp',
  'img/splat-gold-1.webp',
  'img/splat-gold-2.webp',
  'img/splat-gold-3.webp',
  'sounds/splat.mp3',
  'sounds/giggle.mp3',
  'sounds/swarm.mp3',
  'sounds/ding.mp3',
  'sounds/hum.mp3',
  'sounds/victory.mp3',
  'sounds/record.mp3',
  'sounds/confetti.mp3',
  'manifest.json',
  ...SYLLABLE_CLIPS,
  ...LETTER_CLIPS,
  ...FLY_CLIPS
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Skip the browser cache, so a new version never mixes with old files
      const requests = ASSETS.map(url => new Request(url, { cache: 'reload' }));
      return cache.addAll(requests).catch(() => {
        // Some assets may not exist yet — cache what we can
        return Promise.allSettled(requests.map(request => cache.add(request)));
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).then((response) => {
        // Cache successful responses for offline use
        if (response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      }).catch(() => {
        // Offline and not cached — nothing we can do
      });
    })
  );
});
