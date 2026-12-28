/* =========================================================================
   Service worker — fonctionnement hors ligne.

   Deux stratégies volontairement différentes :

   - Le code (HTML / JS / CSS / JSON) est servi « réseau d'abord ».
     Quand l'iPad a du réseau, il prend toujours la dernière version : une
     correction déployée arrive sans manipulation. Hors ligne, il retombe
     sur le cache.

   - Les médias (images, sons, polices) sont servis « cache d'abord ».
     Ils ne changent jamais sans changer de nom de fichier, et c'est ce qui
     rend le démarrage instantané.

   VERSION : à incrémenter à chaque livraison. Changer ce numéro suffit à
   purger proprement les anciens caches.
   ========================================================================= */

const VERSION = 'v18';
const CACHE = `activites-${VERSION}`;

const SOCLE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './styles/base.css',
  './styles/transitions.css',
  './src/main.js',
  './src/core/router.js',
  './src/core/store.js',
  './src/core/audio.js',
  './src/core/anim.js',
  './src/core/univers.js',
  './src/core/session.js',
  './src/screens/demarrage.js',
  './src/screens/configuration.js',
  './src/screens/accueil.js',
  './src/screens/domaines.js',
  './src/screens/duree.js',
  './src/screens/seance.js',
  './src/screens/fin-seance.js',
  './src/screens/parent.js',
  './src/screens/diagnostic.js',
  './src/ui/dom.js',
  './src/ui/erreur.js',
  './src/ui/retour.js',
  './src/ui/typographie.js',
  './src/ui/demonstrations.js',
  './src/ui/mascotte.js',
  './src/ui/glisser.js',
  './src/ui/boite-dix.js',
  './src/ui/schema-barres.js',
  './src/ui/bandeau.js',
  './src/ui/controles.js',
  './src/ui/sablier.js',
  './src/ui/pave-numerique.js',
  './src/ui/reglage-difficulte.js',
  './src/activities/index.js',
  './src/activities/etoiles.js',
  './src/activities/calcul-mental.js',
  './src/activities/mariages.js',
  './src/activities/problemes.js',
  './src/activities/labyrinthe.js',
  './src/activities/memoire.js',
  './src/activities/suites.js',
  './src/activities/quantites.js',
  './src/activities/lecture.js',
  './src/activities/tri.js',
  './src/activities/connaissances.js',
  './src/activities/noeuds.js',
  './src/activities/culture.js',
  './src/activities/morse.js',
  './src/activities/tangram.js',
  './src/activities/encastrement.js',
  './src/activities/matrices.js',
  './src/activities/sudoku.js',
  './src/activities/balance.js',
  './src/activities/paniers.js',
  './src/activities/code-secret.js',
  './src/activities/francais.js',
  './src/activities/dictee.js',
  './src/activities/accords.js',
  './src/activities/conjugaison.js',
  './src/activities/vocabulaire.js',
  './src/activities/minuterie.js',
  './src/activities/tirage.js',
  './assets/univers/mer/manifest.json',
  './assets/univers/mer/decor.webp',
  './assets/univers/mer/explique.webp',
  './assets/univers/mer/felicite.webp',
  './assets/univers/mer/encourage.webp',
  './assets/univers/pompiers/manifest.json',
  './assets/univers/police/manifest.json',
  './assets/univers/police/decor.webp',
  './assets/univers/police/explique.webp',
  './assets/univers/police/felicite.webp',
  './assets/univers/police/encourage.webp',
  './assets/univers/chateau/manifest.json',
  './assets/univers/dinosaures/manifest.json',
  './assets/univers/dinosaures/decor.webp',
  './assets/univers/dinosaures/explique.webp',
  './assets/univers/dinosaures/felicite.webp',
  './assets/univers/dinosaures/encourage.webp',
  './assets/univers/louveteaux/manifest.json',
  './assets/univers/louveteaux/decor.webp',
  './assets/univers/louveteaux/explique.webp',
  './assets/univers/louveteaux/felicite.webp',
  './assets/univers/louveteaux/encourage.webp',
  './assets/univers/pompiers/decor.webp',
  './assets/univers/pompiers/explique.webp',
  './assets/univers/pompiers/felicite.webp',
  './assets/univers/pompiers/encourage.webp',
  './assets/univers/chateau/decor.webp',
  './assets/univers/chateau/explique.webp',
  './assets/univers/chateau/felicite.webp',
  './assets/icons/cabane-180.png',
  './assets/icons/cabane-192.png',
  './assets/icons/cabane-512.png'
];

const MEDIA = /\.(png|jpg|jpeg|webp|svg|mp3|m4a|ogg|wav|woff2?)$/i;

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // addAll échoue en bloc si un seul fichier manque : on tolère les absents.
    await Promise.all(SOCLE.map((u) => cache.add(u).catch(() => {})));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const noms = await caches.keys();
    await Promise.all(noms.filter((n) => n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (MEDIA.test(url.pathname)) {
    e.respondWith(cacheDabord(req));
  } else {
    e.respondWith(reseauDabord(req));
  }
});

async function cacheDabord(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const rep = await fetch(req);
  if (rep.ok) cache.put(req, rep.clone());
  return rep;
}

async function reseauDabord(req) {
  const cache = await caches.open(CACHE);
  try {
    const rep = await fetch(req);
    if (rep.ok) cache.put(req, rep.clone());
    return rep;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    // Navigation hors ligne vers une URL non mise en cache : on rend l'app.
    if (req.mode === 'navigate') {
      const index = await cache.match('./index.html');
      if (index) return index;
    }
    throw err;
  }
}
