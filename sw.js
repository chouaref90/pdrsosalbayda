// Service worker – Inventaire PDR SOS Al Bayda
const V = 'pdr-ab-v12';
const PAGES = ['/', '/index.html', '/saisie.html', '/carte.html', '/liste.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(PAGES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (/supabase\.co$|nominatim|tile\.openstreetmap|arcgisonline/.test(u.hostname)) return; // données toujours en direct
  if (u.origin === location.origin) {   // pages de l'appli : réseau d'abord, sinon version gardée
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; })
      .catch(() => caches.match(r, {ignoreSearch: true}).then(m => m || caches.match('/saisie.html'))));
    return;
  }
  if (/cdnjs|jsdelivr|fonts\.(googleapis|gstatic)/.test(u.hostname)) {  // bibliothèques : gardées sur le téléphone
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; })));
  }
});
