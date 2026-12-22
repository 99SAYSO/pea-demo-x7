/* Chargement solide des plats 3D, commun à toutes les cartes 3D.
   - un plat à la fois : celui qu'on touche passe devant, les autres se préparent ensuite en silence ;
   - une coupure ne fait pas repartir de zéro : on reprend là où on s'était arrêté, tant que la page est ouverte ;
   - la photo du plat s'affiche tout de suite, avec l'avancement ;
   - un plat reçu une fois reste sur le téléphone.
   Page : <script src="…/3d/solide.js"></script> dans le <head>, puis Solide.start(PLATS, "sw.js").
   IMPORTANT : si un fichier .glb est remplacé sans changer de nom, augmenter VERSION. */
(()=>{
const VERSION="3d-modeles-v1",SILENCE=8000;
const BASE=new URL(".",document.currentScript.src).href;
const POSTERS={"scan-exemple.glb":BASE+"kebab.webp","tacos.glb":BASE+"tacos.webp"};
let premier;const recu=new Promise(r=>premier=r);
const jobs=new Map(),photos=new Map(),memoire=new Map();
let actif=null,rang=0;
/* iPhone (Safari) : la version « sur ma table » est fabriquée depuis le plat déjà chargé, sans réseau ;
   les autres navigateurs iPhone gardent le fichier .usdz */
const ua=navigator.userAgent,IOS=/iPad|iPhone|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const IOS_SAFARI=IOS&&/Version\/[\d.]+.*Safari\//.test(ua)&&!/CriOS|EdgiOS|FxiOS|GSA|DuckDuckGo|OPT\//.test(ua);
const abs=u=>{const x=new URL(u,location.href);x.hash=x.search="";return x.href};
const dodo=(ms,j)=>new Promise(r=>{const t=setTimeout(fin,ms);function fin(){clearTimeout(t);removeEventListener("online",fin);if(j)j.stop=null;r()}addEventListener("online",fin);if(j)j.stop=fin});
const vrai=fetch.bind(window);

/* ---- stockage ---- */
async function lire(u){if(memoire.has(u))return memoire.get(u);
 try{const r=await(await caches.open(VERSION)).match(u);if(r)return await r.arrayBuffer()}catch(e){}return null}
async function garder(u,buf){
 try{await(await caches.open(VERSION)).put(u,new Response(buf,{headers:{"Content-Type":"model/gltf-binary","Content-Length":String(buf.byteLength)}}))}catch(e){memoire.set(u,buf)}}
if(window.caches)caches.keys().then(k=>k.forEach(x=>{if(x.startsWith("3d-modeles-")&&x!==VERSION)caches.delete(x)})).catch(()=>{});

/* ---- téléchargement avec reprise ---- */
/* la taille exacte est écrite dans l'en-tête du .glb : sert à l'avancement et à vérifier que rien ne manque */
function taille(j){if(j.total||j.recu<12)return;const t=new Uint8Array(12);let n=0;for(const p of j.morceaux){for(let i=0;i<p.length&&n<12;i++)t[n++]=p[i];if(n===12)break}
 const v=new DataView(t.buffer);if(v.getUint32(0,true)!==0x46546C67)throw Object.assign(Error("pas un glb"),{zero:1});j.total=v.getUint32(8,true)}
async function essai(j){
 const c=new AbortController();j.stop=()=>c.abort();
 let garde=setTimeout(()=>c.abort(),SILENCE);const vivant=()=>{clearTimeout(garde);garde=setTimeout(()=>c.abort(),SILENCE)};
 try{
  const r=await vrai(j.u,{signal:c.signal,priority:j.rang>0?"high":"low",headers:j.recu?{Range:`bytes=${j.recu}-`}:{}});vivant();
  if(r.status===404||r.status===410)throw Object.assign(Error("absent"),{absent:1});
  if(!r.ok)throw Error("http "+r.status);
  if(j.recu&&r.status!==206){j.morceaux=[];j.recu=0;j.total=0}
  if(r.status===206){const m=/bytes (\d+)-\d+\/(\d+)/.exec(r.headers.get("Content-Range")||"");if(m&&(+m[1]!==j.recu||(j.total&&+m[2]!==j.total)))throw Object.assign(Error("fichier changé"),{zero:1})}
  const lit=r.body.getReader();
  for(;;){const{done,value}=await lit.read();if(done)break;vivant();j.morceaux.push(value);j.recu+=value.length;taille(j);j.faible=false;dire(j)}
  if(!j.total||j.recu<j.total)throw Error("incomplet");
  if(j.recu>j.total)throw Object.assign(Error("trop long"),{zero:1});
 }finally{clearTimeout(garde);j.stop=null}}
async function telecharger(j){
 let n=0;
 for(;;){const avant=j.recu;
  try{await essai(j);const b=new Uint8Array(j.recu);let o=0;for(const p of j.morceaux){b.set(p,o);o+=p.length}j.morceaux=[];return b.buffer}
  catch(e){if(e.absent)throw e;if(e.zero){j.morceaux=[];j.recu=0;j.total=0}
   if(j!==meilleur())return null;              /* un autre plat passe devant : on garde ce qu'on a */
   n=j.recu>avant?0:n+1;j.faible=true;dire(j);await dodo(Math.min(5000,400*2**Math.min(n,4)),j);if(j!==meilleur())return null}}}
const meilleur=()=>[...jobs.values()].reduce((a,b)=>!a||b.rang>a.rang?b:a,null);
async function pompe(){if(actif)return;const j=actif=meilleur();if(!j)return;
 try{const b=await telecharger(j);if(b){jobs.delete(j.u);await garder(j.u,b);j.ok(b)}}catch(e){jobs.delete(j.u);j.ko(e)}
 actif=null;pompe()}
function demander(u,presse){
 let j=jobs.get(u);
 if(!j){j={u,morceaux:[],recu:0,total:0,rang:-jobs.size-1};j.p=new Promise((ok,ko)=>{j.ok=ok;j.ko=ko});j.p.catch(()=>{});jobs.set(u,j)}
 if(presse)j.rang=++rang;
 if(actif&&actif!==j&&presse&&actif.stop)actif.stop();
 pompe();return j.p}
async function plat(u,presse){const b=await lire(u)||(await demander(u,presse)).slice(0);premier();return b}

/* model-viewer passe par fetch : on lui sert les .glb par ce chemin */
window.fetch=(q,o)=>{const u=typeof q==="string"?q:q&&q.url||String(q);
 if(!/^(blob|data):/.test(u)&&/\.glb($|[?#])/.test(u)&&new URL(u,location.href).origin===location.origin)
  return plat(abs(u),true).then(b=>new Response(b,{status:200,headers:{"Content-Type":"model/gltf-binary","Content-Length":String(b.byteLength)}}));
 return vrai(q,o)};

/* ---- photo + avancement pendant l'attente ---- */
const css=document.createElement("style");css.textContent=`model-viewer:not(:defined)>*{visibility:hidden}.sol3d{position:absolute;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:1;transition:opacity 260ms ease-out;z-index:1}.sol3d.fin{opacity:0}.sol3d[hidden]{display:none}
.sol3d img{flex:0 1 auto;min-height:0;max-width:78%;max-height:70%;object-fit:contain;filter:drop-shadow(0 18px 16px rgba(0,0,0,.35))}
.sol3d span{margin-top:18px;padding:9px 16px;border-radius:99px;background:rgba(0,0,0,.62);color:#fff;font-weight:700;font-size:13px;line-height:1.2;text-align:center;font-variant-numeric:tabular-nums}
.sol3d i{display:block;width:150px;height:4px;margin-top:10px;border-radius:4px;background:rgba(0,0,0,.25);overflow:hidden}.sol3d i:after{content:"";display:block;height:100%;border-radius:4px;background:#fff;transform-origin:0 50%;transform:scaleX(var(--p,0));transition:transform 200ms linear}`;
document.head.appendChild(css);
let voile=null;
function placer(){if(!voile)return;const m=voile.mv;voile.el.hidden=m.style.display==="none";Object.assign(voile.el.style,{left:m.offsetLeft+"px",top:m.offsetTop+"px",width:m.offsetWidth+"px",height:m.offsetHeight+"px"})}
function montrer(mv){const u=mv.getAttribute("src");if(!u||!mv.parentNode)return;const a=abs(u);
 if(voile&&voile.u===a&&voile.mv===mv)return placer();
 if(mv.loaded&&mv.solide===a)return cacher(true);
 cacher(true);const el=document.createElement("div");el.className="sol3d";el.innerHTML=`<img alt=""><i></i><span role="status">Le plat arrive…</span>`;
 const ph=POSTERS[a.split("/").pop()]||photos.get(a);if(ph)el.firstChild.src=ph;else el.firstChild.remove();
 voile={el,mv,u:a};mv.parentNode.appendChild(el);placer();
 /* on commence sans attendre le moteur 3D */
 lire(a).then(b=>{if(b)return;demander(a,true);const j=jobs.get(a);if(j)dire(j)})}
function cacher(vite){if(!voile)return;const e=voile.el;voile=null;if(vite)return e.remove();e.classList.add("fin");setTimeout(()=>e.remove(),300)}
function dire(j){if(!voile||voile.u!==j.u)return;const p=j.total?Math.min(1,j.recu/j.total):0;voile.el.style.setProperty("--p",p);
 const pc=p?" "+Math.round(p*100)+" %":"";
 voile.el.lastChild.textContent=navigator.onLine===false?"Pas de réseau, ça reprend dès qu'il revient."+pc:j.faible?"Réseau faible, ça continue…"+pc:"Le plat arrive…"+pc}
addEventListener("resize",placer);
new MutationObserver(l=>{for(const m of l){if(m.type==="attributes"){const t=m.target;if(t.localName!=="model-viewer")continue;if(m.attributeName==="style")placer();else if(m.attributeName==="src")montrer(t);else if(IOS_SAFARI&&t.hasAttribute("ios-src"))t.removeAttribute("ios-src")}
  else for(const n of m.addedNodes)if(n.localName==="model-viewer")montrer(n)}}).observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:["src","style","ios-src"]});
/* « load » ne remonte pas : on l'attrape à la descente */
document.addEventListener("load",e=>{const m=e.target;if(!m||m.localName!=="model-viewer")return;const u=abs(e.detail&&e.detail.url||m.src);m.solide=u;if(voile&&voile.mv===m&&voile.u===u)cacher()},true);
document.addEventListener("error",e=>{const m=e.target;if(m&&m.localName==="model-viewer"&&voile&&voile.mv===m)voile.el.lastChild.textContent="Ce plat n'est pas disponible."},true);
/* ---- moteur 3D : réessaie tant qu'il n'est pas là ---- */
let essais=0;
(function moteur(){const s=document.createElement("script");s.type="module";s.src=BASE+"model-viewer.min.js"+(essais?"?r="+essais:"");
 s.onerror=()=>{s.remove();essais++;dodo(Math.min(5000,500*2**Math.min(essais,4))).then(moteur)};document.head.appendChild(s)})();

window.Solide={
 /* liste : objets {glb|m3d, img} dans l'ordre d'importance */
 start(liste,sw){
  const l=liste.map(x=>({u:x.glb||x.m3d,img:x.img})).filter(x=>x.u).map(x=>({u:abs(x.u),img:x.img}));
  l.forEach(x=>{if(!photos.has(x.u))photos.set(x.u,x.img)});
  if(voile){const m=voile.mv;cacher(true);montrer(m)}
  const suite=async()=>{for(const u of new Set(l.map(x=>x.u))){if(await lire(u))premier();else demander(u,false).then(premier,()=>{})}};
  const pret=()=>customElements.whenDefined("model-viewer").then(suite);
  if(!(navigator.connection&&navigator.connection.saveData))pret();
  /* après le premier plat, pour lui laisser tout le réseau. Pas « load » : une police bloquée le retarderait sans fin */
  if(sw&&"serviceWorker"in navigator){let fait=0;const r=()=>{if(!fait++)navigator.serviceWorker.register(sw).catch(()=>{})};recu.then(r);setTimeout(r,60000)}
 }};
})();
