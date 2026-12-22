// Speichert alles auf dem iPhone, damit die App auch ohne Internet läuft.
// Ändert sich rezepte.js oder startbilder.js, lädt das iPhone automatisch alles neu.
importScripts("rezepte.js", "startbilder.js");
const CACHE = "anikas-kueche";
const DATEIEN = ["./", "style.css", "app.js", "rezepte.js", "caprasimo.woff2", "anika.png", "icon-180.png", "manifest.webmanifest", "start.js", "startbilder.js",
  ...Array.from({ length: STARTBILDER.anzahl }, (_, i) => `bilder/start/${String(i + 1).padStart(2, "0")}.bin`),
  ...REZEPTE.flatMap((r) => [r.bild, ...r.schritte.map((s) => s[0])])];

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) =>
    Promise.allSettled([...new Set(DATEIEN)].map((d) => c.add(new Request(d, { cache: "reload" }))))));
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

// Zuerst das Internet fragen (neueste Rezepte), nach 3 Sekunden den Speicher nehmen.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  const netz = fetch(e.request, { cache: "no-cache" }).then(async (a) => {
    if (a.ok) await (await caches.open(CACHE)).put(e.request, a.clone());
    return a;
  });
  e.waitUntil(netz.catch(() => {}));
  e.respondWith((async () => {
    const warten = new Promise((ok) => setTimeout(ok, 3000));
    const antwort = await Promise.race([netz.catch(() => null), warten]);
    return antwort || (await caches.match(e.request, { ignoreSearch: true })) || netz;
  })());
});
