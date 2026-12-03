const CACHE_NAME = "flashcards-v1.0.1";

const KATEX = "https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/";

const KATEX_FONTS = [
  "AMS-Regular",
  "Caligraphic-Bold",
  "Caligraphic-Regular",
  "Fraktur-Bold",
  "Fraktur-Regular",
  "Main-Bold",
  "Main-BoldItalic",
  "Main-Italic",
  "Main-Regular",
  "Math-BoldItalic",
  "Math-Italic",
  "SansSerif-Bold",
  "SansSerif-Italic",
  "SansSerif-Regular",
  "Script-Regular",
  "Size1-Regular",
  "Size2-Regular",
  "Size3-Regular",
  "Size4-Regular",
  "Typewriter-Regular",
].map((name) => `${KATEX}fonts/KaTeX_${name}.woff2`);

const STATIC_ASSETS = [
  "./",
  "index.html",
  "styles.css",

  "js/main.js",
  "js/store.js",
  "js/math.js",
  "js/views/list.js",
  "js/views/main.js",
  "js/views/review.js",
  "js/views/tabs.js",

  "flashcards/filter.js",
  "flashcards/flashcards.js",
  "flashcards/loader.js",
  "flashcards/md5.js",
  "flashcards/session.js",
  "flashcards/stats.js",
  "flashcards/store.js",
  "flashcards/vendor/ts-fsrs.mjs",

  "icons/favicon.ico",

  "fonts/InterVariable.ttf",
  "fonts/InterVariable-Italic.ttf",

  `${KATEX}katex.css`,
  `${KATEX}katex.mjs`,
  `${KATEX}contrib/mhchem.mjs`,
  ...KATEX_FONTS,
].map((path) => new URL(path, self.location).href); // absolute URLs stay unchanged

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        cache.addAll(
          STATIC_ASSETS.map((url) => new Request(url, { cache: "reload" })),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith("flashcards-") && key !== CACHE_NAME,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  const key = url.origin + url.pathname;

  if (request.method !== "GET" || !STATIC_ASSETS.includes(key)) {
    return;
  }

  event.respondWith(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.match(key))
      .then((cached) => cached ?? fetch(request)),
  );
});
