// PAIA BOWL carte 3D : tout est gardé sur le téléphone après la 1re ouverture (marche sans réseau).
const V = 'paia3d-v5';
const FILES = ['./',"bowl3d.js","paia-ingredients.js","img/bubble.jpg","img/chirashi.jpg","img/hawai.jpg","img/hero.jpg","img/icon-180.png","img/icon-192.png","img/icon-512.png","img/kahoolawe.jpg","img/kaui.jpg","img/kraft.jpg","img/lanai.jpg","img/logo-w.png","img/logo.png","img/maui.jpg","img/oahu.jpg","img/onigirazu.jpg","img/pahoa.jpg","img/uliuli.jpg","img/waikiki.jpg","index.html","lib/addons/BufferGeometryUtils.js","lib/addons/GLTFExporter.js","lib/addons/OrbitControls.js","lib/addons/RoomEnvironment.js","lib/addons/RoundedBoxGeometry.js","lib/model-viewer.min.js","lib/three.module.min.js"];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => Promise.all(FILES.map(f => c.add(f).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== V && n.startsWith('paia3d-v')).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => {
    const net = fetch(e.request).then(res => { if (res && (res.ok || res.type === 'opaque')) { const cp = res.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return res; }).catch(() => hit);
    return hit || net;
  }));
});
