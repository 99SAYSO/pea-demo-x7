/* Service worker commun des cartes 3D. Chaque carte a son sw.js :
     const NOM="krousty-3d", V=3, FICHIERS=["img/banner.jpg", …];
     (const CHEMIN_3D="../3d/"; si la carte est à un seul niveau)
     importScripts("../../3d/sw-core.js");
   Les plats .glb sont gérés par solide.js (reprise après coupure), pas ici. */
const CACHE=NOM+"-v"+V,ICI=self.registration.scope,ATTENTE=2500;
const SOLIDE=new URL("solide.js",new URL(typeof CHEMIN_3D==="string"?CHEMIN_3D:"../../3d/",ICI)).href,MOTEUR=new URL("model-viewer.min.js",SOLIDE).href;
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(["./",SOLIDE,MOTEUR,...FICHIERS].map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x.startsWith(NOM+"-v")).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const ranger=(q,r)=>{if(r.ok||r.type==="opaque"){const c=r.clone();return caches.open(CACHE).then(k=>k.put(q,c)).catch(()=>{})}};
self.addEventListener("fetch",e=>{const q=e.request,u=new URL(q.url);
 if(q.method!=="GET"||q.headers.has("range")||/\.(glb|usdz)$/.test(u.pathname))return;
 const police=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!police)return;
 if(q.mode==="navigate"){ /* la page à jour si le réseau répond vite, sinon celle du téléphone */
  const net=fetch(q,{cache:"no-cache"}).then(r=>{e.waitUntil(Promise.resolve(r.ok&&ranger(new Request(ICI),r)));return r});
  const cache=()=>caches.open(CACHE).then(c=>c.match(ICI));
  e.respondWith(new Promise((ok,ko)=>{const t=setTimeout(()=>cache().then(r=>r&&ok(r)),ATTENTE);net.then(r=>{clearTimeout(t);ok(r)},x=>{clearTimeout(t);cache().then(r=>r?ok(r):ko(x))})}));
  e.waitUntil(net.catch(()=>{}));return}
 e.respondWith(caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:!police})).then(r=>{
  const net=()=>fetch(q).then(n=>{e.waitUntil(Promise.resolve(ranger(q,n)));return n});
  if(!r)return net();
  if(!police&&q.url!==MOTEUR)e.waitUntil(net().catch(()=>{}));
  return r}))});
