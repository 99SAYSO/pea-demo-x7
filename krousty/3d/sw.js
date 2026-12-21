const C="krousty-3d-v2";
const PRE=["./","index.html","lib/model-viewer.min.js","../../ag3d/ar/models/scan-exemple.glb","../../ag3d/ar/models/scan-exemple.usdz","../../golden/img/scan_t.jpg","img/banner.jpg","img/poulet.jpg","img/original.jpg","img/aigre.jpg","img/spicy.jpg","img/padthai.jpg","img/bobun.jpg","img/box.jpg","img/bao.jpg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith("krousty-3d")).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(fetch(e.request).then(res=>{if(res.ok&&new URL(e.request.url).origin===location.origin){const cl=res.clone();caches.open(C).then(c=>c.put(e.request,cl))}return res}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
