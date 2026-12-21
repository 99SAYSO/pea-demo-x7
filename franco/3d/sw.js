const C="franco-3d-v2";
const K=["nature","choco","nutella","speculoos","pistache","snickers","reeses"];
const PRE=["./","../../ag3d/ar/models/scan-exemple.glb","../../ag3d/ar/models/scan-exemple.usdz","../../golden/img/scan_t.jpg","index.html","lib/model-viewer.min.js",...K.map(k=>"models/"+k+".glb"),...K.map(k=>"../img/w-"+k+".png")];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith("franco-3d")).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&new URL(e.request.url).origin===location.origin){const cl=res.clone();caches.open(C).then(c=>c.put(e.request,cl))}return res}).catch(()=>caches.match("index.html"))))});
