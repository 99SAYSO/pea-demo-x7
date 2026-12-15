const C="pea-v15";const SHELL=["./","index.html","manifest.json","img/logo.png","img/icon-192.png","i/hero.jpg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("pea")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
 if(u.pathname.includes("/st/")||u.pathname.includes("/tr/"))return;
 const img=u.pathname.includes("/i/");
 e.respondWith(img?caches.match(e.request).then(r=>r||fetch(e.request,{cache:"no-cache"}).then(n=>{const cp=n.clone();caches.open(C).then(c=>c.put(e.request,cp));return n})):fetch(e.request,{cache:"no-cache"}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))))});
