// موسوعة الطفل المسلم - service worker (offline app shell)
// a1da80073917 and ["./", "./index.html", "./main.js", "./main.css", "./manifest.webmanifest", "./assets/Amiri-Regular-GEVO45RE.woff", "./assets/Baloo-CHN4LTTA.woff", "./assets/Tajawal-Bold-AYUY63ZG.woff", "./assets/Tajawal-Regular-HSLQ5TTS.woff", "./assets/c1-6P4LVUOO.webp", "./assets/c2-XEW5BDDZ.webp", "./assets/c3-VBJFPLAA.webp", "./assets/c4-YIAYP2OG.webp", "./assets/hero-VK7EDE5G.webp", "./assets/s1-7Z2TMTHJ.webp", "./assets/s10-WSQHDJ2L.webp", "./assets/s11-WKAJKUG4.webp", "./assets/s12-SUJSAFE3.webp", "./assets/s13-S7WH76X7.webp", "./assets/s14-PBQA2UGK.webp", "./assets/s15-UKCTHXHD.webp", "./assets/s16-DMGUHCJ6.webp", "./assets/s17-NU5PAWFO.webp", "./assets/s18-TSM5A2LB.webp", "./assets/s19-SORGF7Y2.webp", "./assets/s2-S5WD3CJI.webp", "./assets/s20-WPC4GGDV.webp", "./assets/s21-4ZR35QF2.webp", "./assets/s22-C2DRIVLB.webp", "./assets/s3-ZU7FJ5Q7.webp", "./assets/s4-2FSZEBZN.webp", "./assets/s5-43NXK6XQ.webp", "./assets/s6-YTHHQVYM.webp", "./assets/s7-I5EFWXLT.webp", "./assets/s8-U7CIDNLL.webp", "./assets/s9-K6SGQP57.webp", "./assets/star-BB3RERQA.webp", "./data/activities-manifest.json", "./data/adab.json", "./data/adhkar.json", "./data/akhlaq.json", "./data/challenges.json", "./data/creed.json", "./data/fiqh.json", "./data/hadith.json", "./data/hifz.json", "./data/listen-audio.json", "./data/manwaat.json", "./data/muqaddima.json", "./data/reasons.json", "./data/seerah.json", "./data/tafsir.json", "./icons/apple-touch-180.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-192.png", "./icons/maskable-512.png"] are filled in by build.sh on every build.
const VER = 'a1da80073917';
const CACHE = 'ks-app-' + VER + '-r2'; // cache revision: bump to force a refill after worker changes
const SHELL = ["./", "./index.html", "./main.js", "./main.css", "./manifest.webmanifest", "./assets/Amiri-Regular-GEVO45RE.woff", "./assets/Baloo-CHN4LTTA.woff", "./assets/Tajawal-Bold-AYUY63ZG.woff", "./assets/Tajawal-Regular-HSLQ5TTS.woff", "./assets/c1-6P4LVUOO.webp", "./assets/c2-XEW5BDDZ.webp", "./assets/c3-VBJFPLAA.webp", "./assets/c4-YIAYP2OG.webp", "./assets/hero-VK7EDE5G.webp", "./assets/s1-7Z2TMTHJ.webp", "./assets/s10-WSQHDJ2L.webp", "./assets/s11-WKAJKUG4.webp", "./assets/s12-SUJSAFE3.webp", "./assets/s13-S7WH76X7.webp", "./assets/s14-PBQA2UGK.webp", "./assets/s15-UKCTHXHD.webp", "./assets/s16-DMGUHCJ6.webp", "./assets/s17-NU5PAWFO.webp", "./assets/s18-TSM5A2LB.webp", "./assets/s19-SORGF7Y2.webp", "./assets/s2-S5WD3CJI.webp", "./assets/s20-WPC4GGDV.webp", "./assets/s21-4ZR35QF2.webp", "./assets/s22-C2DRIVLB.webp", "./assets/s3-ZU7FJ5Q7.webp", "./assets/s4-2FSZEBZN.webp", "./assets/s5-43NXK6XQ.webp", "./assets/s6-YTHHQVYM.webp", "./assets/s7-I5EFWXLT.webp", "./assets/s8-U7CIDNLL.webp", "./assets/s9-K6SGQP57.webp", "./assets/star-BB3RERQA.webp", "./data/activities-manifest.json", "./data/adab.json", "./data/adhkar.json", "./data/akhlaq.json", "./data/challenges.json", "./data/creed.json", "./data/fiqh.json", "./data/hadith.json", "./data/hifz.json", "./data/listen-audio.json", "./data/manwaat.json", "./data/muqaddima.json", "./data/reasons.json", "./data/seerah.json", "./data/tafsir.json", "./icons/apple-touch-180.png", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-192.png", "./icons/maskable-512.png"];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      // Prune only this worker's own caches; /loqma/ has its own service worker and cache.
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ks-app-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const RUNTIME = /\/(assets|data|audio|icons)\//;

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // Nested apps on this origin (/loqma/) have their own service worker; leave their requests alone.
  if (url.pathname.startsWith('/loqma/')) return;

  // Page navigations: network first, fall back to the cached app.
  if (req.mode === 'navigate') {
    // Cache only this app's own page, so a page from another app never overwrites it.
    const ownPage = url.pathname === '/' || url.pathname === '/index.html';
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (ownPage && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put('./index.html', copy));
          }
          return res;
        })
        .catch(() => caches.open(CACHE).then((c) => c.match('./index.html')))
    );
    return;
  }

  // App shell + runtime files (scripts, styles, fonts, images, data, audio): cache first.
  if (SHELL.includes('./' + url.pathname.replace(/^\//, '')) || RUNTIME.test(url.pathname)) {
    e.respondWith(
      caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true })).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copy));
            }
            return res;
          })
      )
    );
  }
});
