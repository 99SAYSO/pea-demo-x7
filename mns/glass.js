/* Mid Night Snack · Liquid Glass (vanilla)
   - pose la matière « verre » sur les pièces flottantes
   - lentilles à ressort qui voyagent sous les onglets et grossissent ce qu'elles survolent
   - boutons qui gonflent sous le doigt, reflet qui suit le doigt
   - réfraction des bords (Chrome/Android) via une carte de déplacement SVG générée à la taille de chaque pièce */
(()=>{
const D=document,R=D.documentElement,ua=navigator.userAgent;
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const REFR=/Chrome\//.test(ua)&&!/iPhone|iPad|iPod|CriOS|FxiOS/.test(ua)&&CSS.supports("backdrop-filter","url(#a)");
if(REFR)R.classList.add("refr");

/* ---------- réfraction : une carte de déplacement par taille ---------- */
const NS="http://www.w3.org/2000/svg";let svg,defs;const cache=new Map();
function rfFilter(w,h,r,bez,str,blur){
 w=Math.round(w);h=Math.round(h);r=Math.min(Math.round(r),h/2,w/2);
 const key=[w,h,r,bez,str,blur].join("_");if(cache.has(key))return cache.get(key);
 if(!svg){svg=D.createElementNS(NS,"svg");svg.setAttribute("width","0");svg.setAttribute("height","0");svg.style.cssText="position:absolute;width:0;height:0";defs=D.createElementNS(NS,"defs");svg.appendChild(defs);D.body.appendChild(svg)}
 const c=D.createElement("canvas");c.width=w;c.height=h;const g=c.getContext("2d"),im=g.createImageData(w,h),p=im.data;
 const hw=w/2,hh=h/2;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const px=x+.5-hw,py=y+.5-hh,qx=Math.abs(px)-(hw-r),qy=Math.abs(py)-(hh-r);
  const ox=Math.max(qx,0),oy=Math.max(qy,0),ol=Math.hypot(ox,oy);
  const sd=ol+Math.min(Math.max(qx,qy),0)-r; // <0 dedans
  const d=-sd;let nx=0,ny=0,m=0;
  if(d>0&&d<bez){const t=1-d/bez;m=t*t*(3-2*t);
   if(ol>0){nx=ox/ol*Math.sign(px);ny=oy/ol*Math.sign(py)}else if(qx>qy){nx=Math.sign(px)}else{ny=Math.sign(py)}}
  const i=(y*w+x)*4;p[i]=128-nx*m*127;p[i+1]=128-ny*m*127;p[i+2]=128;p[i+3]=255}
 g.putImageData(im,0,0);
 const id="lgf"+cache.size,f=D.createElementNS(NS,"filter");
 f.setAttribute("id",id);f.setAttribute("x","0");f.setAttribute("y","0");f.setAttribute("width",w);f.setAttribute("height",h);
 f.setAttribute("filterUnits","userSpaceOnUse");f.setAttribute("primitiveUnits","userSpaceOnUse");f.setAttribute("color-interpolation-filters","sRGB");
 f.innerHTML=`<feGaussianBlur in="SourceGraphic" stdDeviation="${blur}" result="b"/><feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m" preserveAspectRatio="none"/><feDisplacementMap in="b" in2="m" scale="${str}" xChannelSelector="R" yChannelSelector="G"/>`;
 defs.appendChild(f);const v=`url(#${id})`;cache.set(key,v);return v}
function refract(el,o={}){
 if(!REFR)return;const b=el.getBoundingClientRect();if(b.width<8||b.height<8)return;
 const k=Math.round(b.width)+"x"+Math.round(b.height);if(el._rf===k)return;el._rf=k;
 const r=parseFloat(getComputedStyle(el).borderTopLeftRadius)||0;
 el.style.setProperty("--rf",rfFilter(b.width,b.height,r,o.bez||Math.min(16,b.height*.42),o.str||28,o.blur??5));el.classList.add("rf")}

/* ---------- lentille à ressort ---------- */
const lenses=new Set();
function lensFor(track){let l=track.querySelector(":scope>.lens");if(!l){l=D.createElement("i");l.className="lens";track.prepend(l);l._x=null;lenses.add(l)}return l}
function aim(track,instant){
 const l=lensFor(track),on=track.querySelector(":scope>button.on");if(!on){l.style.opacity=0;return}
 l.style.opacity=1;const tx=on.offsetLeft,tw=on.offsetWidth;
 if(l._x==null||instant||RM){l._x=tx;l._w=tw;l._v=0;l._vw=0;l._tx=tx;l._tw=tw;paint(l,track);refract(l,{str:34,blur:1.2,bez:14});return}
 if(l._tx===tx&&l._tw===tw)return;l._tx=tx;l._tw=tw;l._track=track;kick(l)}
function paint(l,track){
 const st=Math.min(.32,Math.abs(l._v)/2200);
 l.style.width=l._w+"px";l.style.transform=`translateX(${l._x}px) scaleX(${1+st}) scaleY(${1-st*.45})`;
 const c=l._x+l._w/2;(track||l.parentNode).querySelectorAll(":scope>button").forEach(b=>{const bc=b.offsetLeft+b.offsetWidth/2;b.classList.toggle("mag",Math.abs(bc-c)<l._w*.42)})}
let run=false;const moving=new Set();
function kick(l){moving.add(l);if(!run){run=true;let t0=performance.now();requestAnimationFrame(function step(t){
 const dt=Math.min(.032,(t-t0)/1000);t0=t;
 moving.forEach(l=>{
  const k=230,c=19;
  for(let s=0;s<2;s++){const h=dt/2;
   const a=k*(l._tx-l._x)-c*l._v;l._v+=a*h;l._x+=l._v*h;
   const aw=k*(l._tw-l._w)-c*l._vw;l._vw+=aw*h;l._w+=l._vw*h}
  paint(l,l._track);
  if(Math.abs(l._tx-l._x)<.3&&Math.abs(l._v)<4&&Math.abs(l._tw-l._w)<.3){l._x=l._tx;l._w=l._tw;l._v=0;paint(l,l._track);moving.delete(l);refract(l,{str:34,blur:1.2,bez:14})}});
 if(moving.size)requestAnimationFrame(step);else run=false})}}

/* ---------- matière ---------- */
const MAT=[
 ["#nav,#pnav","lg"],["#cartbar","lg tint sw8"],["#toast","lg cream"],
 [".x,.ph .b3d,.drv a",(e)=>"lg sw8"],[".chips .ctrk","lg"],
 [".plus,.oc .go","lg tint sw8"],[".cta","cta"],[".qty","lg"],[".sw","lg sw8"]];
function glassify(){
 MAT.forEach(([s,c])=>D.querySelectorAll(s).forEach(e=>{
  if(c==="cta"){e.classList.add("lg","sw8");if(e.classList.contains("g"))return;e.classList.add("tint");if(e.classList.contains("l"))e.classList.add("lav");return}
  (typeof c==="function"?c(e):c).split(" ").forEach(k=>e.classList.add(k))}));
 D.querySelectorAll("#nav,#pnav,.chips .ctrk").forEach(t=>aim(t,!lensFor(t)._x&&lensFor(t)._x!==0));
 D.querySelectorAll("#nav,#pnav,#cartbar,#toast,.chips .ctrk").forEach(e=>refract(e))}
let q=0;const later=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;glassify()})};
new MutationObserver(ms=>{if(ms.some(m=>m.type==="childList"&&[...m.addedNodes].some(n=>n.nodeType===1&&!n.classList?.contains("lens"))))later()}).observe(D.body,{childList:true,subtree:true});
D.addEventListener("click",e=>{
 const tg=e.target.closest(".tg");if(tg){tg.classList.add("move");setTimeout(()=>tg.classList.remove("move"),380)}
 requestAnimationFrame(()=>D.querySelectorAll("#nav,#pnav,.chips .ctrk").forEach(t=>aim(t)))},true);
const aimAll=()=>D.querySelectorAll("#nav,#pnav,.chips .ctrk").forEach(t=>aim(t));
new MutationObserver(aimAll).observe(D.body,{attributes:true,attributeFilter:["class"],subtree:true});
addEventListener("resize",()=>{D.querySelectorAll(".rf").forEach(e=>e._rf=null);later()});

/* ---------- gonfle sous le doigt + reflet qui suit ---------- */
let cur=null;
function spot(el,e){const b=el.getBoundingClientRect();el.style.setProperty("--mx",((e.clientX-b.left)/b.width*100).toFixed(1)+"%");el.style.setProperty("--my",((e.clientY-b.top)/b.height*100).toFixed(1)+"%")}
D.addEventListener("pointerdown",e=>{const el=e.target.closest(".sw8");if(!el)return;cur=el;spot(el,e);el.classList.add("down")},{passive:true});
D.addEventListener("pointermove",e=>{if(cur)spot(cur,e)},{passive:true});
const up=()=>{if(cur){cur.classList.remove("down");cur=null}};
["pointerup","pointercancel","pointerleave"].forEach(t=>D.addEventListener(t,up,{passive:true}));

if(D.readyState!=="loading")glassify();else D.addEventListener("DOMContentLoaded",glassify);
setTimeout(glassify,600);
window.MNSGlass={glassify,refract};
})();
