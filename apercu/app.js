(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], el=(t,c,x)=>{const e=document.createElement(t); if(c) e.className=c; if(x!==undefined) e.textContent=x; return e};
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches, IMG='../naia/img/', R=window.R;
const POSES=['French Signature','Rouge Cerise','Chrome Miroir','Rose Paillettes','Total Bling','Léopard','Flammes','French Fleurie'];
/* position de chaque doigt sur la photo, en % (gauche, haut, largeur, hauteur) */
const BOITES=[[2.212,26.806,25.664,15.271],[31.327,5.542,13.097,16.215],[49.646,.78,13.54,18.514],[66.283,5.501,13.805,16.461],[81.858,15.558,13.982,14.409]];

/* ---------- Textes ---------- */
document.title=R.nom+', '+R.ligne.charAt(0).toLowerCase()+R.ligne.slice(1);
const nom=$('#nom');
const SEUL={cerise:1,studio:1}[R.style];
nom.textContent=SEUL?R.lignes(R.nom):R.nom;
R.ecris($('#ligne')); R.ecris($('#ligneBas')); $('#nomBas').textContent=R.nom;
const TAILLE={nude:[74,38,2],cerise:[104,44,3],studio:[82,40,3],dragee:[78,36,2],nuit:[96,44,2]}[R.style];
function caler(){ const large=innerWidth>860, k=large?1.45:1; R.ajuste(nom,Math.round(TAILLE[0]*k),TAILLE[1],TAILLE[2]) }

const vide=t=>el('span','vide',t);
const rang=(dl,a,b)=>{ const d=el('div'), dd=el('dd'); d.append(el('dt','',a)); b.nodeType?dd.append(b):dd.textContent=b; d.append(dd); dl.append(d) };
const prix=$('#prix'), T=R.tarifs?R.tarifs.split(';').map(x=>x.split(':').map(y=>y.trim())).filter(x=>x[0]):null;
(T||[['Pose complète'],['Remplissage'],['Semi-permanent'],['Nail art'],['Dépose']]).forEach(([a,b])=>rang(prix,a,b||vide('votre prix')));
const prat=$('#pratique');
rang(prat,'Adresse',R.lieu||vide(R.ville?R.ville+', votre adresse':'votre adresse'));
rang(prat,'Horaires',R.heures||vide('vos horaires'));

/* ---------- Photos ---------- */
const gal=$('#galerie');
/* chaque style ouvre sur une autre photo ; la hauteur garde les ongles dans le cadre */
const ORDRE={nude:[0,5,2,4,1],cerise:[2,0,5,4,1],studio:[1,0,2,5,4],dragee:[4,5,0,3,2],nuit:[3,1,0,4,2]}[R.style], HAUT=[17,31,78,36,60,75];
(R.photos&&R.nb?Array.from({length:R.nb},(_,i)=>[`photos/${R.photos}/${i+1}.webp`,'Pose de '+R.nom]):ORDRE.map(i=>[`${IMG}pose${i}.webp`,'Exemple de pose',HAUT[i]])).forEach(([u,t,h])=>{
  const f=el('figure'), i=new Image(); i.src=u; i.alt=t; i.loading='lazy'; if(h) i.style.objectPosition=`50% ${h}%`; f.append(i); gal.append(f);
});
gal.dataset.n=Math.min(5,gal.children.length);

/* ---------- La main ---------- */
const main=$('#main'), portee=[-1,-1,-1,-1,-1];
const ongle=(p,f)=>{const i=new Image(); i.src=`${IMG}d${p}-${f}.webp`; i.alt=''; return i};
const doigts=BOITES.map(b=>{const d=el('div','doigt'); d.style.cssText=`left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%`; main.append(d); return d});
function poser(f,p){
  if(portee[f]===p) return; portee[f]=p;
  const d=doigts[f], n=ongle(p,f);
  const go=()=>{ if(portee[f]!==p) return;
    $$('img',d).forEach(x=>{x.className='sort'; setTimeout(()=>x.remove(),480)});
    d.append(n); n.offsetWidth; n.className='ici'; eclats(d) };
  n.decode().then(go,go);
}
let pret=false;
function eclats(d){
  if(calme||!pret) return;
  for(let k=0;k<3;k++){ const e=el('i','eclat'), a=Math.random()*6.28;
    e.style.cssText=`--t:${12+Math.random()*14}px;left:${15+Math.random()*60}%;top:${5+Math.random()*50}%;--dx:${Math.cos(a)*30}px;--dy:${Math.sin(a)*30}px;animation-delay:${k*50}ms`;
    d.append(e); setTimeout(()=>e.remove(),1000) }
}
let serie=0;
function toute(p,vite){
  const s=++serie; [0,1,2,3,4].forEach(f=>setTimeout(()=>{ if(s===serie) poser(f,p) },calme||vite?0:f*110));
  $('#poseNom').textContent=$('#tipNom').textContent=POSES[p]; $('#tip').src=`${IMG}tip${p}.webp`;
  $$('.pose').forEach((b,i)=>b.setAttribute('aria-pressed',i===p));
}
const poses=$('#poses');
POSES.forEach((n,i)=>{ const b=el('button','pose'), im=new Image(); b.type='button'; b.setAttribute('aria-label',n); im.src=`${IMG}tip${i}.webp`; im.alt=''; b.append(im);
  b.onclick=()=>{ pret=true; toute(i) }; poses.append(b) });
/* à l'arrivée, une première pose se change doigt après doigt : on comprend tout de suite que la main essaie */
toute(calme||R.pose!==0?(calme?R.pose:0):1,true);
const vers=()=>{ const b=poses.children[R.pose]; poses.scrollLeft=b.offsetLeft-poses.clientWidth/2+b.offsetWidth/2 };
if(!calme) setTimeout(()=>{ if(serie===1){ pret=true; toute(R.pose) } },1100);

/* ---------- Rendez-vous (aperçu : rien n'est envoyé) ---------- */
const puce=(o,nom,v,coche,dit)=>{ const l=el('label'), i=el('input'); i.type='radio'; i.name=nom; i.value=dit||v; i.checked=coche; l.append(i,el('span','',v)); o.append(l) };
const j=$('#jours'), date=w=>new Intl.DateTimeFormat('fr-FR',{weekday:w,day:'numeric'}), court=date('short'), entier=date('long');
for(let k=1,n=0;n<4;k++){ const d=new Date(); d.setDate(d.getDate()+k); if(d.getDay()===0) continue; const t=court.format(d).replace('.',''); puce(j,'jour',t.charAt(0).toUpperCase()+t.slice(1),n===0,entier.format(d)); n++ }
['10 h','13 h 30','16 h','18 h'].forEach((h,i)=>puce($('#heures'),'heure',h,i===1));
$('#form').onsubmit=e=>{ e.preventDefault(); const f=e.target, m=$('#merci');
  m.textContent=`${$('#tipNom').textContent}, ${f.jour.value} à ${f.heure.value}.`;
  m.append(el('small','','C’est un aperçu, rien n’est envoyé. Sur votre site, la demande arrive chez vous.'));
  f.hidden=true; m.hidden=false; m.focus() };

/* ---------- Barre du bas : elle s'efface quand le formulaire est là ---------- */
new IntersectionObserver(e=>$('.barre').classList.toggle('loin',e[0].isIntersecting)).observe($('#rdv'));
const debut=()=>{ caler(); vers(); document.documentElement.classList.add('pret') };
(document.fonts?Promise.race([document.fonts.load('40px '+getComputedStyle(nom).fontFamily.split(',')[0],'Éa').then(()=>document.fonts.ready),new Promise(o=>setTimeout(o,1500))]):Promise.resolve()).then(debut,debut);
addEventListener('resize',caler);
addEventListener('load',()=>setTimeout(()=>{ for(let p=0;p<8;p++) for(let f=0;f<5;f++) ongle(p,f) },600));
})();
