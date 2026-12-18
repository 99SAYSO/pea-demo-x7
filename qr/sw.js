/* QR de table : tout ce qui est ouvert une fois reste disponible hors ligne. */
const C="qr-v2";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(["./","shops.js","carte.js","../golden/ar/lib/model-viewer.min.js"])).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("qr-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("message",e=>{const u=e.data&&e.data.warm;if(!u)return;e.waitUntil(caches.open(C).then(c=>Promise.all(u.map(x=>c.match(x,{ignoreSearch:false}).then(h=>h||fetch(x).then(r=>{if(r.ok)return c.put(x,r)}).catch(()=>{}))))))});
self.addEventListener("fetch",e=>{const q=e.request;if(q.method!=="GET")return;const u=new URL(q.url);
 const fonts=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!fonts)return;
 const live=q.mode==="navigate"||/\/qr\/(shops\.js|carte\.js)?$/.test(u.pathname)||u.pathname.endsWith("/qr/index.html");
 if(live){e.respondWith(fetch(q,{cache:"no-cache"}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(q,cp));return r}).catch(()=>caches.match(q,{ignoreSearch:q.mode==="navigate"}).then(r=>r||caches.match("./"))));return}
 e.respondWith(caches.match(q).then(r=>r||fetch(q).then(n=>{if(n.ok||n.type==="opaque"){const cp=n.clone();caches.open(C).then(c=>c.put(q,cp))}return n})));
});
