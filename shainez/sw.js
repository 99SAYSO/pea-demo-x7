const C="shainez-3d-v1";
const PRE=["./","index.html","lib/model-viewer.min.js","../ag3d/ar/models/scan-exemple.glb","../ag3d/ar/models/scan-exemple.usdz","../golden/img/scan_t.jpg","img/couscous.webp","img/kefta.webp","img/tajine.webp","img/citron.webp","img/trio.webp","img/brick.webp","img/patis.webp","img/the.webp"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith("shainez-3d")).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(fetch(e.request).then(res=>{if(res.ok&&new URL(e.request.url).origin===location.origin){const cl=res.clone();caches.open(C).then(c=>c.put(e.request,cl))}return res}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
