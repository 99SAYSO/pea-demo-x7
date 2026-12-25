(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
document.documentElement.classList.add('js');
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- À personnaliser pour chaque prothésiste ---------- */
const POSES=[
  {nom:'French Signature',forme:'XL, carrée',prix:75,long:'XL'},
  {nom:'Rouge Cerise',forme:'Court, arrondi',prix:45,long:'Court'},
  {nom:'Chrome Miroir',forme:'Long, stiletto',prix:70,long:'Long'},
  {nom:'Rose Paillettes',forme:'Mi-long, amande',prix:50,long:'Mi-long'},
  {nom:'Total Bling',forme:'XL, ballerine',prix:90,long:'XL'},
  {nom:'Léopard',forme:'Mi-long, carré',prix:80,long:'Mi-long'},
  {nom:'Flammes',forme:'XL, ballerine',prix:100,long:'XL'},
  {nom:'Duck Y2K',forme:'Long, évasé',prix:75,long:'Long'}
];
const SETS=['French laiteuse','Chrome stiletto','Rouge cerise','Flammes','Strass et perles','Rose pailleté'];
const BANDE=['French','Chrome','Strass','Nail art','Stiletto','Ballerine','Babyboomer','XXL'];
const DOIGTS=['Pouce','Index','Majeur','Annulaire','Auriculaire'];
/* position de chaque doigt sur la photo, en % (gauche, haut, largeur, hauteur) */
const BOITES=[[2.212,26.806,25.664,15.271],[31.327,5.542,13.097,16.215],[49.646,.78,13.54,18.514],[66.283,5.501,13.805,16.461],[81.858,15.558,13.982,14.409]];

/* ---------- La main ---------- */
const main=$('#main'), scene=$('#scene'), portee=[0,0,0,0,0];
const doigts=BOITES.map((b,f)=>{
  const d=document.createElement('div'); d.className='doigt';
  d.style.cssText=`left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%`;
  d.append(ongle(0,f)); d.firstChild.className='ici'; main.append(d); return d;
});
function ongle(p,f){const i=new Image(); i.src=`img/d${p}-${f}.webp`; i.alt=''; return i}
function poser(f,p){
  if(portee[f]===p) return;
  portee[f]=p;
  const d=doigts[f], n=ongle(p,f);
  const go=()=>{
    if(portee[f]!==p) return;
    $$('img',d).forEach(x=>{x.className='sort'; setTimeout(()=>x.remove(),480)});
    d.append(n); n.offsetWidth; n.className='ici'; eclats(d);
  };
  n.decode().then(go,go);
}
function eclats(d){
  if(calme) return;
  for(let k=0;k<4;k++){
    const e=document.createElement('i'); e.className='eclat';
    const a=Math.random()*6.28;
    e.style.cssText=`--t:${12+Math.random()*16}px;--x:${15+Math.random()*60}%;--y:${5+Math.random()*50}%;--dx:${Math.cos(a)*34}px;--dy:${Math.sin(a)*34}px;animation-delay:${k*50}ms`;
    d.append(e); setTimeout(()=>e.remove(),1000);
  }
}
let serie=0;
function toute(p){ // la pose arrive doigt après doigt, en partant du pouce
  const s=++serie;
  [0,1,2,3,4].forEach(f=>setTimeout(()=>{ if(s===serie) poser(f,p) },calme?0:f*110));
  etiquette(POSES[p].nom,`${POSES[p].forme}, dès ${POSES[p].prix} €`);
  $$('.pose').forEach((b,i)=>b.setAttribute('aria-pressed',i===p));
}
function etiquette(a,b){ $('#porteNom').textContent=a; $('#porteInfo').textContent=b }

/* ---------- Contenus répétés ---------- */
$('#grille').append(...POSES.map((p,i)=>{
  const b=document.createElement('button'); b.type='button'; b.className='pose'; b.setAttribute('aria-pressed',i===0);
  b.innerHTML=`<img src="img/set${i}.webp" alt="" loading="lazy"><small>Sur la main</small><div><b>${p.nom}</b><span>${p.forme}</span></div>`;
  b.onclick=()=>{ toute(i); choisir(i) }; return b;
}));
const choixPose=$('#choixPose'), choixLong=$('#choixLong');
choixPose.innerHTML=POSES.map(p=>`<option>${p.nom}</option>`).join('')+'<option>Mix de la machine</option><option>J’ai une photo</option>';
function choisir(i){ choixPose.selectedIndex=i; if(POSES[i]) choixLong.value=POSES[i].long }
choisir(0);
const bijoux=['coeur','cristaux','etoile','coeurs'];
$$('[data-bande]').forEach(b=>{
  const u=BANDE.map((t,i)=>`<span><em>${t}</em><img src="img/${bijoux[i%4]}.webp" alt=""></span>`).join('');
  b.innerHTML=`<div>${u+u}${u+u}</div>`; b.setAttribute('aria-hidden','true');
});
const rail=$('#rail');
rail.innerHTML=[0,1].map(k=>SETS.map((s,i)=>`<figure${k?' aria-hidden="true"':''}><img src="img/pose${i}.webp" alt="${s}" loading="lazy"><figcaption>${s}</figcaption></figure>`).join('')).join('');

/* galerie : défile seule, s'arrête quand on la touche */
(function(){
  let pause=0, x=0, vue=false, t0=0;
  new IntersectionObserver(e=>vue=e[0].isIntersecting).observe(rail);
  const stop=ms=>pause=performance.now()+ms;
  ['pointerdown','touchstart','wheel'].forEach(e=>rail.addEventListener(e,()=>stop(3500),{passive:true}));
  rail.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') pause=Infinity });
  rail.addEventListener('pointerleave',()=>stop(500));
  const pas=()=>rail.children[1].offsetLeft-rail.children[0].offsetLeft;
  $$('.fleches button').forEach(b=>b.onclick=()=>{ stop(3500);
    const demi=pas()*SETS.length; if(b.dataset.g<0&&rail.scrollLeft<pas()) rail.scrollLeft+=demi;
    rail.scrollBy({left:b.dataset.g*pas(),behavior:'smooth'}) });
  function tour(t){
    const dt=Math.min(t-t0,50); t0=t;
    if(vue&&!calme){
      const demi=pas()*SETS.length;
      if(t>pause){ if(Math.abs(x-rail.scrollLeft)>2) x=rail.scrollLeft; x+=dt*.036; if(x>=demi) x-=demi; rail.scrollLeft=x }
      else x=rail.scrollLeft;
    }
    requestAnimationFrame(tour);
  }
  requestAnimationFrame(tour);
})();

/* ---------- La main suit le défilement ---------- */
const mobile=matchMedia('(max-width:760px)'), parties=$$('[data-pose]'), portes=$$('[data-porte]'), corps=document.body;
let courante=null, enJeu=false;
function defile(){
  const h=innerHeight, y=scrollY;
  $('.nav').classList.toggle('plein',y>30);
  if(mobile.matches){
    const p=portes.reduce((a,b)=>Math.abs(b.getBoundingClientRect().top-h*.3)<Math.abs(a.getBoundingClientRect().top-h*.3)?b:a);
    if(scene.parentNode!==p) p.append(scene);
  }else{
    if(scene.parentNode!==corps) corps.insertBefore(scene,$('main'));
    // passage de relais, comme un fondu de film : Naïa ne bouge pas et s'efface,
    // la main se dessine à sa place, puis glisse à droite
    const entre=(a,b)=>Math.min(1,Math.max(0,(y/h-a)/(b-a))), doux=t=>t*t*(3-2*t);
    const naia=1-entre(.17,.35), trace=entre(.12,.54)*116, st=scene.style, hero=$('.hero');
    hero.style.setProperty('--accueil',naia); hero.style.pointerEvents=naia<.3?'none':'';
    $('.naia').style.visibility=naia?'':'hidden';
    scene.classList.toggle('la',trace>0); scene.classList.toggle('trace',trace<116);
    st.setProperty('--trace',trace); st.setProperty('--glisse',doux(entre(.25,.43))); st.setProperty('--porte',entre(.5,.58));
  }
  let s=parties[0]; for(const p of parties) if(p.getBoundingClientRect().top<h*.55) s=p;
  if(s!==courante){ courante=s; if(!enJeu) toute(+s.dataset.pose) }
}
let att=false; addEventListener('scroll',()=>{ if(!att){att=true; requestAnimationFrame(()=>{att=false; defile()})} },{passive:true});
function reperes(){ // centre de Naïa et distance jusqu'à la place finale de la main
  if(mobile.matches) return;
  const p=$('.place').getBoundingClientRect(), nx=p.left+p.width/2;
  $('.hero').style.setProperty('--nx',nx+'px');
  const s=scene.style; s.setProperty('--ecart',nx-(scene.offsetLeft+scene.offsetWidth/2)+'px');
}
addEventListener('resize',()=>{defile(); reperes(); caler()});

/* ---------- La machine ---------- */
const N=POSES.length, TOURS=5, bandit=$('#bandit'), rouleaux=$('#rouleaux'), lancer=$('#lancer'), levier=$('#levier');
const rubans=DOIGTS.map((n,f)=>{
  const r=document.createElement('div'); r.className='rouleau';
  r.innerHTML=`<div><div class="ruban"></div></div><span>${n}</span>`;
  const ru=$('.ruban',r); for(let i=0;i<N*(TOURS+2);i++){ const im=new Image(); im.src=`img/tip${i%N}.webp`; im.alt=''; ru.append(im) }
  rouleaux.append(r); return {ru,cadre:ru.parentNode,p:[0,1,2,1,0][f]};
});
function hauteur(){ return rubans[0].cadre.clientHeight }
function caler(){ const h=hauteur(); rubans.forEach(r=>{ [...r.ru.children].forEach(i=>i.style.height=h+'px'); if(!enJeu) r.ru.style.transform=`translateY(${-r.p*h}px)` }) }
let coups=0;
function tirage(){ // un coup sur deux : la même pose sur les cinq doigts
  coups++;
  if(coups%2===0){ let p; do p=Math.random()*N|0; while(p===rubans[0].p); return Array(5).fill(p) }
  const t=[...Array(N).keys()].sort(()=>Math.random()-.5).slice(0,5); return t;
}
function jouer(){
  if(enJeu) return; enJeu=true; serie++;
  if(mobile.matches) bandit.scrollIntoView({block:'end',behavior:calme?'auto':'smooth'}); // garde la main et la machine à l'écran
  lancer.disabled=true; levier.classList.add('bas'); setTimeout(()=>levier.classList.remove('bas'),320);
  bandit.classList.remove('gagne'); bandit.classList.add('tourne');
  $('#resNom').textContent='Ça tourne'; $('#resInfo').textContent='Un doigt après l’autre.';
  const res=tirage(), h=hauteur();
  $$('.pose').forEach(b=>b.setAttribute('aria-pressed',false));
  etiquette('Ça tourne','La machine choisit');
  const fins=rubans.map((r,f)=>{
    const but=TOURS*N+res[f];
    return new Promise(ok=>{
      const fin=()=>{ r.p=res[f]; r.ru.style.transform=`translateY(${-r.p*h}px)`; poser(f,r.p); ok() };
      if(calme) return fin();
      const an=r.ru.animate([{transform:`translateY(${-r.p*h}px)`},{transform:`translateY(${-but*h}px)`}],{duration:1500+f*520,delay:160,easing:'cubic-bezier(.25,.6,.2,1)',fill:'both'});
      an.onfinish=()=>{ fin(); an.cancel() };
    });
  });
  Promise.all(fins).then(()=>{
    enJeu=false; lancer.disabled=false; bandit.classList.remove('tourne'); lancer.textContent='Relancer';
    const p=res[0], pareil=res.every(x=>x===p);
    if(pareil){
      $('#resNom').textContent=POSES[p].nom; $('#resInfo').textContent=`Cinq pareils ! Dès ${POSES[p].prix} €.`;
      etiquette(POSES[p].nom,`${POSES[p].forme}, dès ${POSES[p].prix} €`); choisir(p);
      bandit.classList.add('gagne'); confettis();
    }else{
      $('#resNom').textContent='Mix freestyle'; $('#resInfo').textContent='Une pose par doigt. Relance ou garde ce mix.';
      etiquette('Mix freestyle','Une pose par doigt'); choisir(N);
    }
  });
}
function confettis(){
  if(calme) return;
  const c=$('.caisse').getBoundingClientRect();
  for(let i=0;i<26;i++){
    const im=new Image(); im.src=`img/${['coeur','etoile','cristaux','papillon'][i%4]}.webp`; im.alt=''; im.className='confetti'; document.body.append(im);
    const x=c.left+c.width*Math.random(), y=c.top+20, dx=(Math.random()-.5)*300, up=90+Math.random()*190, r=(Math.random()-.5)*500;
    im.animate([{transform:`translate(${x}px,${y}px) scale(.3)`,easing:'cubic-bezier(.1,.7,.4,1)'},
      {transform:`translate(${x+dx*.6}px,${y-up}px) rotate(${r*.5}deg)`,offset:.38,easing:'cubic-bezier(.5,0,.9,.6)'},
      {transform:`translate(${x+dx}px,${y+420}px) rotate(${r}deg)`,opacity:0}],{duration:1500+Math.random()*700}).onfinish=()=>im.remove();
  }
}
lancer.onclick=levier.onclick=jouer;

/* ---------- Réservation (démo : rien n'est envoyé) ---------- */
$('#form').onsubmit=e=>{
  e.preventDefault(); const f=e.target, m=$('#merci');
  m.textContent=`Merci ${f.prenom.value.trim()} ! ${f.pose.value}, ${f.longueur.value} : c’est noté.`;
  const s=document.createElement('small'); s.textContent='Site de démonstration : aucune demande n’est envoyée.'; m.append(s);
  f.hidden=true; f.style.display='none'; m.hidden=false; m.focus();
};

/* ---------- Arrivées et poussière brillante ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('vu'); io.unobserve(e.target) } }),{rootMargin:'0px 0px -8%'});
$$('.col h2,.poses,.rail,.medaillon,.artiste>div:last-child,.tarifs,.avant,.bandit,.faq,.resa').forEach(e=>{ if(e.closest('.avant,.resa')&&e.tagName==='H2') return; e.classList.add('arrive'); io.observe(e) });

(function(){
  if(calme) return;
  const c=$('#poussiere'), g=c.getContext('2d'); let W,H,d; const P=[];
  const taille=()=>{ d=Math.min(devicePixelRatio||1,2); W=innerWidth; H=innerHeight; c.width=W*d; c.height=H*d };
  taille(); addEventListener('resize',taille);
  const n=()=>({x:Math.random()*W,y:Math.random()*H,r:.6+Math.random()*1.5,v:4+Math.random()*10,p:Math.random()*6.28});
  for(let i=0;i<(W<760?16:34);i++) P.push(n());
  const T=[]; let der=0;
  addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse'||e.timeStamp-der<38) return; der=e.timeStamp;
    T.push({x:e.clientX+(Math.random()-.5)*14,y:e.clientY+(Math.random()-.5)*14,r:2+Math.random()*4,l:1}) });
  function etoile(x,y,r){ g.beginPath(); for(let k=0;k<8;k++){ const a=k*Math.PI/4,q=k%2?r*.28:r; g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q) } g.fill() }
  let t0=0;
  requestAnimationFrame(function f(t){
    const dt=Math.min(t-t0,50)/1000; t0=t; g.setTransform(d,0,0,d,0,0); g.clearRect(0,0,W,H); g.fillStyle='#ffe3f3';
    for(const p of P){ p.y-=p.v*dt; if(p.y<-4){p.y=H+4;p.x=Math.random()*W} g.globalAlpha=.25+.55*Math.abs(Math.sin(t/900+p.p)); g.beginPath(); g.arc(p.x,p.y,p.r,0,6.3); g.fill() }
    for(let i=T.length;i--;){ const s=T[i]; s.l-=dt*1.7; s.y+=22*dt; if(s.l<=0){T.splice(i,1);continue} g.globalAlpha=s.l; etoile(s.x,s.y,s.r*(.5+s.l)) }
    requestAnimationFrame(f);
  });
})();

caler(); defile(); reperes(); if(document.fonts) document.fonts.ready.then(()=>{caler(); reperes()});
/* les poses se chargent à l'avance pour changer sans attente */
addEventListener('load',()=>{ for(let p=1;p<N;p++) for(let f=0;f<5;f++) ongle(p,f) });
})();
