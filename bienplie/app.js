(function(){
'use strict';
const $=s=>document.querySelector(s);
const corps=document.body, calme=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- La carte : à personnaliser pour chaque snack ---------- */
const BASE={nom:'Galette',prix:3};
const BACS=[
  {id:'kebab',   nom:'Kebab',   prix:2.5},
  {id:'tenders', nom:'Tenders', prix:2.5},
  {id:'hachee',  nom:'Hachée',  prix:2},
  {id:'merguez', nom:'Merguez', prix:2.5},
  {id:'frites',  nom:'Frites',  prix:1},
  {id:'fromage', nom:'Fromage', prix:1}
];
const SAUCES=[
  {id:'algerienne',nom:'Algérienne',prix:.5,ton:'#e8791b',mi:'#d2620c',bord:'#a84a06',clair:'#ffb765',gros:15},
  {id:'samourai',  nom:'Samouraï',  prix:.5,ton:'#e2412a',mi:'#c92c16',bord:'#99200d',clair:'#ff917c',gros:15},
  {id:'blanche',   nom:'Blanche',   prix:.5,ton:'#fbf5e8',mi:'#eadfc9',bord:'#c8b795',clair:'#ffffff',gros:15},
  {id:'fromagere', nom:'Fromagère', prix:1, ton:'#f7b51c',mi:'#eb9c0c',bord:'#c97a05',clair:'#ffe28a',gros:25}
];
/* place des bacs et des flacons, en unités autour du centre */
const PLAN={
  large:{bac:i=>[[-694,-232],[-504,-244],[-694,-54],[-504,-66],[-694,124],[-504,112]][i],sauce:i=>[352+i*86,-272+(i%2)*10]},
  haut:{bac:i=>[[-196,176],[-57,176],[82,176],[-196,280],[-57,280],[82,280]][i],sauce:i=>[-146+i*84,-352]}
};
const CARTE=[...BACS,...SAUCES], parId=Object.fromEntries(CARTE.map(x=>[x.id,x]));
const euros=n=>n.toFixed(2).replace('.',',')+' €';
const attendre=ms=>new Promise(r=>setTimeout(r,calme?Math.min(ms,60):ms));

/* ---------- Images ---------- */
const IMG={};
function charger(nom){return new Promise(ok=>{const i=new Image();i.onload=i.onerror=()=>ok(i);i.src=`img/${nom}.webp`;IMG[nom]=i})}
const prets=Promise.all(['galette','plie','grille',...BACS.map(b=>'tas-'+b.id)].map(charger)).then(()=>{salir()});

/* ---------- Décor cliquable ---------- */
function bouton(classe,x,i,src){
  const b=document.createElement('button');
  b.type='button'; b.className=classe; b.dataset.id=x.id; b.style.setProperty('--i',i);
  b.setAttribute('aria-label',`${x.nom}, ${euros(x.prix)}`);
  b.innerHTML=`<img src="img/${src}.webp" alt="" draggable="false"><span class="etiq">${classe==='bac'?`${x.nom}<em>${euros(x.prix)}</em>`:euros(x.prix)}</span>`;
  return b;
}
BACS.forEach((x,i)=>$('#bacs').append(bouton('bac',x,i,'bac-'+x.id)));
SAUCES.forEach((x,i)=>$('#sauces').append(bouton('sauce',x,i,'sauce-'+x.id)));
const haut=matchMedia('(max-aspect-ratio:1/1)');
function placer(){
  const p=haut.matches?PLAN.haut:PLAN.large;
  document.querySelectorAll('.bac,.sauce').forEach(b=>{
    const i=+b.style.getPropertyValue('--i'), [x,y]=(b.classList.contains('bac')?p.bac:p.sauce)(i);
    b.style.left=`calc(var(--u)*${x})`; b.style.top=`calc(var(--u)*${y})`;
  });
}
haut.addEventListener('change',placer); placer();

/* ---------- La galette, dessinée dans un canvas de 620 unités ---------- */
const L=620, R=236, K=2.2, N=Math.round(L*K);
const toile=$('#tacos'), cx=toile.getContext('2d'); toile.width=toile.height=N;
const A=R*.47, B=R*.76; // plis : côtés à ±A, bouts à ±B
let couches=[], pli=null, anim=0, sale=false;
function feuille(){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');repere(g);return [c,g]}
function repere(g){g.setTransform(K,0,0,K,N/2,N/2)}
function net(g){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,N,N);repere(g)}
const poser=(g,im,x,y,w,h)=>{if(im&&(im.width||im.naturalWidth))g.drawImage(im,x-w/2,y-h/2,w,h)};
const rebond=t=>{const c=1.7;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const doux=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

function ombre(g,b,y,a){g.shadowColor=`rgba(35,14,2,${a})`;g.shadowBlur=b*K;g.shadowOffsetY=y*K;g.shadowOffsetX=y*.4*K}
function sansOmbre(g){g.shadowColor='transparent';g.shadowBlur=g.shadowOffsetX=g.shadowOffsetY=0}

function filet(g,s,pts){ // la sauce s'étale plus où la main ralentit, comme une vraie
  if(!pts.length) return;
  const perles=[]; let long=0, l=s.gros/2;
  for(let i=0;i<pts.length;i++){
    const p=pts[i], q=pts[i-1]||p, d=Math.hypot(p[0]-q[0],p[1]-q[1]), n=Math.max(1,Math.ceil(d/2.5));
    for(let k=1;k<=n;k++){
      long+=d/n;
      const vise=s.gros*(.5+Math.max(-.12,(7-d)*.022))+s.gros*.09*Math.sin(long*.11+i%3*.2)+s.gros*.05*Math.sin(long*.31);
      l+=(vise-l)*.18; perles.push([q[0]+(p[0]-q[0])*k/n,q[1]+(p[1]-q[1])*k/n,l]);
    }
  }
  const tache=(r,dx,dy)=>{g.beginPath();for(const b of perles){const R=b[2]*r;g.moveTo(b[0]+dx+R,b[1]+dy);g.arc(b[0]+dx,b[1]+dy,R,0,7)}g.fill('nonzero')};
  g.save(); g.lineCap='round';
  ombre(g,6,4,.42); g.fillStyle=s.bord; tache(1,0,0); sansOmbre(g);
  g.fillStyle=s.mi; tache(.93,-.3,-.5); g.fillStyle=s.ton; tache(.76,-.7,-1.1);
  g.strokeStyle=s.clair; g.globalAlpha=.75; g.lineWidth=s.gros*.11; g.beginPath(); // reflets courts, pas un trait continu
  for(let i=4;i<perles.length-1;i++){const m=(i*2.5)%46, x=perles[i][0]-perles[i][2]*.34, y=perles[i][1]-perles[i][2]*.42; m<2.5?g.moveTo(x,y):m<21&&g.lineTo(x,y)}
  g.stroke(); g.restore();
}
function garniture(g,t){ // renvoie vrai tant que quelque chose bouge
  let bouge=false;
  for(const c of couches){
    if(c.pts){filet(g,c.s,c.pts);continue}
    const p=calme?1:Math.min(1,(t-c.t0)/340); if(p<1) bouge=true;
    const e=1.35-.35*rebond(p);
    g.save(); g.translate(c.x,c.y); g.rotate(c.r); g.scale(e,e); g.globalAlpha=Math.min(1,p*5);
    ombre(g,8+26*(1-p),5+22*(1-p),.45); poser(g,IMG['tas-'+c.id],0,0,c.w,c.w*1.06); g.restore();
  }
  return bouge;
}
function dessiner(t){
  sale=false; net(cx);
  let bouge=false;
  if(pli) bouge=pli(cx,t);
  else{
    cx.save(); ombre(cx,16,9,.42); poser(cx,IMG.galette,0,0,R*2,R*2); cx.restore();
    bouge=garniture(cx,t);
  }
  if(bouge||versement) salir();
}
function salir(){if(!sale){sale=true;requestAnimationFrame(dessiner)}}

/* ---------- Le pliage : chaque rabat pivote autour de son pli ---------- */
function decoupe(src,x,y,w,h){const [c,g]=feuille();g.beginPath();g.rect(x,y,w,h);g.clip();g.drawImage(src,-L/2,-L/2,L,L);return c}
function noircir(src){const [c,g]=feuille();g.drawImage(src,-L/2,-L/2,L,L);g.globalCompositeOperation='source-in';g.fillStyle='#2a1002';g.fillRect(-L/2,-L/2,L,L);return c}
function rabat(face,dos,axe,ligne){
  const nf=noircir(face), nd=noircir(dos);
  return (g,p)=>{
    const th=Math.PI*p, c=Math.cos(th), s=Math.sin(th), e=Math.abs(c)<.012?.012*Math.sign(c||1):c, gonfle=1+.1*s;
    g.save();
    if(axe==='x'){g.translate(ligne,0);g.scale(e,gonfle);g.translate(-ligne,0)}
    else{g.translate(0,ligne);g.scale(gonfle,e);g.translate(0,-ligne)}
    ombre(g,6+22*s,4+16*s,.42); g.drawImage(c>0?face:dos,-L/2,-L/2,L,L); sansOmbre(g);
    g.globalAlpha=.42*s+(c<0?.03:0); g.drawImage(c>0?nf:nd,-L/2,-L/2,L,L);
    g.restore();
  };
}
function plier(){
  return new Promise(fini=>{
    const [ouv,go]=feuille(); poser(go,IMG.galette,0,0,R*2,R*2); garniture(go,1e12);
    const [nue,gn]=feuille(); poser(gn,IMG.galette,0,0,R*2,R*2);
    const G=L/2;
    const fond1=decoupe(ouv,-A,-G,2*A,L);
    const gauche=rabat(decoupe(ouv,-G,-G,G-A,L),decoupe(nue,-G,-G,G-A,L),'x',-A);
    const droite=rabat(decoupe(ouv,A,-G,G-A,L),decoupe(nue,A,-G,G-A,L),'x',A);
    const [mi,gm]=feuille(); gm.drawImage(fond1,-G,-G,L,L); gauche(gm,1); droite(gm,1);
    const fond2=decoupe(mi,-G,-B,L,2*B);
    const enHaut=rabat(decoupe(mi,-G,-G,L,G-B),decoupe(nue,-A,-G,2*A,G-B),'y',-B);
    const enBas=rabat(decoupe(mi,-G,B,L,G-B),decoupe(nue,-A,B,2*A,G-B),'y',B);
    const v=calme?.05:1, d0=performance.now(); let clos=false;
    const pas=(t,a,b)=>doux(Math.max(0,Math.min(1,(t-a*v)/((b-a)*v))));
    pli=(g,now)=>{
      const t=now-d0, a=pas(t,0,430), b=pas(t,210,640), c=pas(t,600,930), f=Math.max(0,Math.min(1,(t-860*v)/(200*v)));
      if(f<1){
        if(c<=0){ombre(g,14,8,.4);g.drawImage(fond1,-G,-G,L,L);sansOmbre(g);gauche(g,a);droite(g,b)}
        else{ombre(g,14,8,.4);g.drawImage(fond2,-G,-G,L,L);sansOmbre(g);enHaut(g,c);enBas(g,c)}
      }
      if(f>0){g.save();g.globalAlpha=f;const e=1.07-.05*Math.sin(f*Math.PI);ombre(g,14,9,.4);poser(g,IMG[grille?'grille':'plie'],0,0,2*A*e,2*B*1.03);g.restore()}
      if(f>=1&&!clos){clos=true;fini()}
      return f<1;
    };
    salir();
  });
}
let grille=false;
function fumer(n,etale){
  if(calme) return;
  for(let i=0;i<n;i++){
    const e=document.createElement('i'), a=Math.random()*6.28;
    e.style.cssText=`left:calc(var(--u)*${Math.cos(a)*etale*.8});top:calc(var(--u)*${Math.sin(a)*etale*1.2-20});--dx:calc(var(--u)*${Math.cos(a)*110});--dy:calc(var(--u)*${Math.sin(a)*70-120});animation-delay:${i*45}ms`;
    $('#vapeur').append(e); setTimeout(()=>e.remove(),1400+i*45);
  }
}

/* ---------- Ticket ---------- */
const pris=()=>couches.map(c=>c.id);
const somme=()=>BASE.prix+pris().reduce((s,id)=>s+parId[id].prix,0);
function ligne(x){
  const li=document.createElement('li'); li.dataset.id=x.id||'base';
  li.innerHTML=`<span>${x.nom}</span>${euros(x.prix)}`;
  const b=document.createElement('button'); b.type='button'; b.textContent='×'; b.setAttribute('aria-label',`Retirer ${x.nom}`);
  if(x.id) b.onclick=()=>retirer(x.id); else b.style.visibility='hidden';
  li.append(b); $('#lignes').append(li);
}
function compter(){
  const t=$('#total'); t.textContent=euros(somme()); t.classList.remove('saute'); t.offsetWidth; t.classList.add('saute');
  document.querySelectorAll('.bac,.sauce').forEach(b=>b.classList.toggle('pris',pris().includes(b.dataset.id)));
  const p=pris(), viande=p.some(id=>BACS.findIndex(b=>b.id===id)<4&&BACS.findIndex(b=>b.id===id)>=0), sauce=p.some(id=>SAUCES.some(s=>s.id===id));
  $('#aide').textContent=!viande&&!sauce?'Prends une viande et pose-la sur la galette':!p.includes('frites')?'Les frites vont dedans, comme il faut':!sauce?'Attrape un flacon et dessine ta sauce':'Encore un truc ? Sinon on plie';
  if(corps.dataset.etape==='compose'){$('#action').disabled=p.length<2; if(p.length>1) $('#action').textContent='On le plie'}
}
function ajouter(c){couches.push(c);ligne(parId[c.id]);compter();salir()}
function retirer(id){
  if(corps.dataset.etape!=='compose') return;
  couches=couches.filter(c=>c.id!==id); $(`#lignes [data-id=${id}]`)?.remove(); compter(); salir();
}

/* ---------- La pince et les flacons suivent le pointeur ---------- */
const outil=$('#outil'), PLACES=[[-30,-38],[30,34],[26,-46],[-30,50],[4,-4],[-6,24]];
let tenu=null, versement=null, pointeur={x:0,y:0,t:0}, posX=0, posY=0, entree=0;
const unite=()=>toile.getBoundingClientRect().width/L;
function dansGalette(x,y){const r=toile.getBoundingClientRect(),u=r.width/L;return [(x-r.left-r.width/2)/u,(y-r.top-r.height/2)/u]}
function borner(x,y,m){return [Math.max(-A*m,Math.min(A*m,x)),Math.max(-B*m,Math.min(B*m,y))]}
function prendre(id,auto){
  const el=document.querySelector(`[data-id="${id}"]`);
  if(corps.dataset.etape!=='compose'||tenu) return;
  if(pris().includes(id)){el.classList.remove('non');el.offsetWidth;el.classList.add('non');return}
  const sauce=SAUCES.find(s=>s.id===id);
  if(auto){sauce?verserSeul(sauce):lacher(id);return}
  tenu=id; entree=0;
  if(sauce){$('#flacon').src=`img/sauce-${id}.webp`;outil.classList.add('verse');el.classList.add('sortie')}
  else{$('#tenu').src=`img/tas-${id}.webp`;outil.classList.add('porte','serre')}
}
function lacher(id,x,y){
  const n=couches.filter(c=>!c.pts).length, p=PLACES[n%PLACES.length];
  if(x===undefined)[x,y]=p; else{[x,y]=borner(x,y,.4);x=x*.45+p[0]*.55;y=y*.45+p[1]*.55}
  ajouter({id,x,y,w:226,r:(Math.random()-.5)*1.2,t0:performance.now()});
  tenu=null; outil.classList.remove('porte','serre');
}
function finirSauce(){
  const id=versement.id; versement=null; tenu=null;
  outil.classList.remove('verse'); document.querySelector(`[data-id="${id}"]`).classList.remove('sortie');
}
function versePoint(x,y){
  [x,y]=borner(x,y,.94);
  const v=versement, d=v.pts[v.pts.length-1], k=d?Math.hypot(x-d[0],y-d[1]):9;
  if(k>3){v.pts.push([x,y]);v.long+=d?k:0;salir()}
}
function verserSeul(s){
  const c={id:s.id,s,pts:[],long:0}; versement=c; tenu=s.id; ajouter(c);
  const d0=performance.now(), n=couches.filter(x=>x.pts).length;
  (function pas(t){
    const p=Math.min(1,Math.max(0,(t-d0)/(calme?1:650)));
    for(let q=c.fait||0;q<=p+1e-6;q+=.02){versePoint(Math.sin(q*Math.PI*7+n)*A*.72,(-.82+1.64*q)*B*(n%2?1:-1));c.fait=q+.02}
    if(p<1) requestAnimationFrame(pas); else finirSauce();
  })(d0);
}
function bouger(e){
  if(e.pointerType==='touch') return;
  pointeur={x:e.clientX,y:e.clientY,t:e.timeStamp};
  outil.classList.add('la'); corps.classList.add('outille');
  outil.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;
  if(!tenu) return;
  const [x,y]=dansGalette(e.clientX,e.clientY), dedans=Math.hypot(x,y)<R*.86;
  if(outil.classList.contains('verse')){
    if(dedans&&!versement){versement={id:tenu,s:parId[tenu],pts:[],long:0};ajouter(versement)}
    if(versement){
      if(dedans)(e.getCoalescedEvents?.()||[]).concat(e).forEach(p=>versePoint(...dansGalette(p.clientX,p.clientY)));
      if(versement.long>1500||(!dedans&&versement.long>120)) finirSauce();
    }
  }else if(Math.hypot(x,y)<R*.5){ // la pince s'ouvre dès qu'elle est au-dessus
    if(!entree) entree=e.timeStamp;
    if(Math.hypot(x,y)<R*.24||e.timeStamp-entree>140) lacher(tenu,x,y);
  }
}
addEventListener('pointermove',bouger,{passive:true});
document.documentElement.addEventListener('pointerleave',()=>outil.classList.remove('la'));
let dernierType='mouse';
addEventListener('pointerdown',e=>{
  dernierType=e.pointerType; if(e.pointerType==='touch') return;
  const b=e.target.closest('.bac,.sauce');
  if(b&&!tenu){prendre(b.dataset.id);return}
  if(tenu){
    const [x,y]=dansGalette(e.clientX,e.clientY);
    if(Math.hypot(x,y)<R&&!outil.classList.contains('verse')) lacher(tenu,x,y);
    else if(!versement){document.querySelector(`[data-id="${tenu}"]`).classList.remove('sortie');tenu=null;outil.classList.remove('porte','serre','verse')}
    return;
  }
  outil.classList.add('serre');
});
addEventListener('pointerup',()=>{if(!tenu)outil.classList.remove('serre')});
$('#scene').addEventListener('click',e=>{ // doigt ou clavier : l'ingrédient tombe tout seul
  const b=e.target.closest('.bac,.sauce');
  if(b&&(e.detail===0||dernierType==='touch')) prendre(b.dataset.id,true);
});

/* ---------- Déroulé ---------- */
function vider(){couches=[];pli=null;grille=false;$('#lignes').textContent='';ligne(BASE);compter();salir()}
async function ouvrir(){
  await prets; vider(); corps.dataset.etape='compose'; compter(); $('#action').disabled=true;
}
async function cuire(){
  const presse=$('.presse'), scene=$('#scene');
  corps.dataset.etape='plie'; $('#action').disabled=true;
  await plier(); await attendre(60);
  presse.classList.add('bas'); await attendre(400);
  scene.classList.add('choc'); grille=true; pli=(g)=>{ombre(g,14,9,.4);poser(g,IMG.grille,0,0,2*A*1.07,2*B*1.03);sansOmbre(g)}; salir();
  fumer(16,150); await attendre(620); scene.classList.remove('choc');
  presse.classList.add('haut'); presse.classList.remove('bas'); fumer(12,80); await attendre(620);
  presse.classList.remove('haut');
  corps.dataset.etape='pret'; fumer(6,120);
  $('#action').textContent=`Commander · ${euros(somme())}`; $('#action').disabled=false;
}
function commander(){
  const h=$('#heures'); h.textContent='';
  const d=new Date(Math.ceil((Date.now()+12*6e4)/3e5)*3e5);
  for(let i=0;i<3;i++){
    const t=new Date(+d+i*9e5), b=document.createElement('button');
    b.type='button'; b.textContent=t.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}).replace(':','h');
    b.setAttribute('aria-pressed',i===0);
    b.onclick=()=>[...h.children].forEach(x=>x.setAttribute('aria-pressed',x===b)); h.append(b);
  }
  $('#total2').textContent=euros(somme()); $('#retrait').classList.remove('envoye'); $('#voile').hidden=false;
}
$('#action').onclick=()=>({accueil:ouvrir,compose:cuire,pret:commander}[corps.dataset.etape]||(()=>{}))();
$('#fermer').onclick=()=>{$('#voile').hidden=true};
$('#voile').addEventListener('click',e=>{if(e.target===$('#voile'))$('#voile').hidden=true});
addEventListener('keydown',e=>{if(e.key==='Escape')$('#voile').hidden=true});
$('#retrait').addEventListener('submit',e=>{
  e.preventDefault(); const p=$('#prenom').value.trim();
  $('#merci').textContent=p?`C’est sur le grill, ${p}.`:'C’est sur le grill.';
  $('#quand').textContent=`Passe à ${$('#heures [aria-pressed=true]').textContent}, il sera prêt.`;
  $('#retrait').classList.add('envoye');
});
$('#refaire').onclick=()=>{$('#voile').hidden=true;corps.dataset.etape='accueil';$('#action').textContent='Ouvrir la galette';$('#action').disabled=false;vider()};
vider();
})();
