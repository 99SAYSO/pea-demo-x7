(function(){
'use strict';
const $=s=>document.querySelector(s), corps=document.body;
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- La carte : à personnaliser pour chaque resto ---------- */
const ETAPES=[
  {titre:'Choisis ton riz',    plats:[['basmati','Basmati safran',2.5],['citron','Riz citron',2.5],['cumin','Riz cumin',2.5]]},
  {titre:'Choisis ton curry',  plats:[['beurre','Poulet au beurre',5.5],['agneau','Agneau rogan',6],['paneer','Paneer tikka',5]]},
  {titre:'Choisis ton légume', plats:[['palak','Épinards paneer',3.5],['choufleur','Chou-fleur épicé',3.5],['gombo','Gombos masala',3.5]]},
  {titre:'Et tes lentilles ?', plats:[['daljaune','Dal jaune',3],['dalnoir','Dal crémeux',3],['chiche','Pois chiches',3]]},
  {titre:'Une sauce ?',        plats:[['raita','Raïta',1],['mangue','Chutney mangue',1],['menthe','Chutney menthe',1]]},
  {titre:'Un peu de frais',    plats:[['oignon','Oignons roses',1.5],['kachumber','Salade fraîche',1.5],['carotte','Carottes râpées',1.5]]},
  {titre:'Et ça croustille',   plats:[['samossa','Samossas',2.5],['bhaji','Beignets oignon',2],['bonda','Boules dorées',2]]}
];
const BOLS=[[50,50],...[-90,-30,30,90,150,210].map(a=>[50+29.1*Math.cos(a*Math.PI/180),50+29.1*Math.sin(a*Math.PI/180)])];
const euros=n=>n.toFixed(2).replace('.',',')+' €';
const attendre=ms=>new Promise(r=>setTimeout(r,calme?40:ms));
const fond=id=>`url(img/p-${id}.webp)`;
ETAPES.forEach(e=>e.plats.forEach(([id])=>{new Image().src=`img/p-${id}.webp`}));

/* ---------- Décor ---------- */
const potes=[0,1,2].map(i=>{
  const b=document.createElement('button'); b.type='button'; b.className='pot'; b.style.setProperty('--i',i);
  b.innerHTML='<img class="m" src="img/marmite.webp" alt=""><span class="plat"></span><b></b><img class="c" src="img/couvercle.webp" alt=""><span class="etiq"></span>';
  $('#marmites').append(b); return b;
});
const bols=BOLS.map(([x,y],i)=>{
  const b=document.createElement('button'); b.type='button'; b.className='bol'; b.style.left=x+'%'; b.style.top=y+'%';
  b.setAttribute('aria-label',`Bol ${i+1}, vide`); $('#plateau').append(b); return b;
});

/* ---------- État ---------- */
let choix=[], enMain=null, occupe=false; // choix : {id,nom,prix,bol}
const somme=()=>choix.reduce((s,c)=>s+c.prix,0);
function compter(){
  $('#lignes').innerHTML=''; choix.forEach((c,i)=>{const li=document.createElement('li');if(i<choix.length-1)li.style.animation='none';li.innerHTML=`<span>${c.nom}</span><span>${c.prix.toFixed(2).replace('.',',')}</span>`;$('#lignes').append(li)});
  const t=$('#total'); t.textContent=euros(somme()); t.classList.remove('saute'); t.offsetWidth; t.classList.add('saute');
  corps.classList.toggle('vide',!choix.length); corps.classList.toggle('pret',choix.length===ETAPES.length);
}
function dire(titre,aide){
  const t=$('#titre'); if(t.textContent!==titre){t.textContent=titre;t.classList.remove('neuf');t.offsetWidth;t.classList.add('neuf')}
  $('#aide').textContent=aide;
}
function consigne(){
  const n=choix.length;
  n<ETAPES.length?dire(ETAPES[n].titre,enMain?'Pose-le dans un bol':`${n+1} sur ${ETAPES.length}`):dire('Ton thali est prêt','Sonne pour commander');
}
function garnir(){
  const e=ETAPES[choix.length]; if(!e) return;
  potes.forEach((p,i)=>{const [id,nom,prix]=e.plats[i]; p.querySelector('.plat').style.backgroundImage=fond(id); p.querySelector('.etiq').innerHTML=`${nom}<em>${euros(prix)}</em>`; p.setAttribute('aria-label',`${nom}, ${euros(prix)}`)});
}
async function servir(){ // les couvercles retombent, on change les plats, ils se relèvent
  occupe=true; $('#marmites').classList.remove('ouvert'); await attendre(430); garnir();
  if(choix.length<ETAPES.length){$('#marmites').classList.add('ouvert'); await attendre(160)}
  occupe=false;
}
function prendre(i){
  const e=ETAPES[choix.length]; if(!e||occupe||corps.dataset.etape!=='compose') return;
  const [id,nom,prix]=e.plats[i]; enMain={id,nom,prix}; $('#charge').style.backgroundImage=fond(id); corps.classList.add('charge'); consigne();
}
function poser(i){
  const b=bols[i]; if(!enMain) return;
  if(choix.some(c=>c.bol===i)){b.classList.remove('non');b.offsetWidth;b.classList.add('non');return}
  const p=document.createElement('i'); p.style.backgroundImage=fond(enMain.id); b.append(p); b.classList.add('plein'); b.setAttribute('aria-label',`Bol ${i+1}, ${enMain.nom}`);
  choix.push({...enMain,bol:i}); enMain=null; corps.classList.remove('charge'); compter(); consigne(); servir();
}
function enlever(){
  if(occupe||!choix.length) return;
  const c=choix.pop(), b=bols[c.bol]; b.querySelector('i').remove(); b.classList.remove('plein'); b.setAttribute('aria-label',`Bol ${c.bol+1}, vide`);
  enMain=null; corps.classList.remove('charge'); compter(); consigne(); servir();
}
function vider(){
  choix=[]; enMain=null; bols.forEach((b,i)=>{b.querySelector('i')?.remove();b.classList.remove('plein');b.setAttribute('aria-label',`Bol ${i+1}, vide`)});
  corps.classList.remove('charge'); compter(); consigne(); servir();
}

/* ---------- Souris : la louche suit. Doigt et clavier : le plat va dans le premier bol libre ---------- */
let type='mouse', depart=null;
addEventListener('pointermove',e=>{
  if(e.pointerType==='touch') return;
  corps.classList.add('outille'); const l=$('#louche'); l.classList.toggle('la',$('#voile').hidden); l.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>$('#louche').classList.remove('la'));
addEventListener('pointerdown',e=>{type=e.pointerType;corps.classList.add('appui');const p=e.target.closest('.pot');depart=p;if(p&&type!=='touch')prendre(potes.indexOf(p))});
addEventListener('pointerup',e=>{ // glisser-déposer accepté aussi
  corps.classList.remove('appui'); const b=e.target.closest?.('.bol'); if(depart&&b&&type!=='touch') poser(bols.indexOf(b)); depart=null;
});
potes.forEach((p,i)=>p.addEventListener('click',e=>{
  if(e.detail&&type!=='touch') return;
  prendre(i); const libre=bols.findIndex((_,k)=>!choix.some(c=>c.bol===k)); if(enMain) poser(libre);
}));
bols.forEach((b,i)=>b.addEventListener('click',()=>poser(i)));
$('#annuler').onclick=enlever; $('#vider').onclick=()=>{if(!occupe)vider()};

/* ---------- Commande ---------- */
$('#sonnette').onclick=async()=>{
  const s=$('#sonnette'); s.classList.remove('ding'); s.offsetWidth; s.classList.add('ding');
  if(choix.length<ETAPES.length){$('#aide').textContent=`Encore ${ETAPES.length-choix.length} bol${ETAPES.length-choix.length>1?'s':''} à remplir`;return}
  if(corps.dataset.etape!=='compose') return;
  await attendre(260); corps.dataset.etape='ferme'; await attendre(520); corps.classList.add('couvert');
  await attendre(400); $('#scene').classList.add('choc'); await attendre(320); $('#scene').classList.remove('choc');
};
$('#heure').onclick=()=>{
  const h=$('#heures'); h.textContent=''; const d=new Date(Math.ceil((Date.now()+15*6e4)/3e5)*3e5);
  for(let i=0;i<3;i++){
    const b=document.createElement('button'); b.type='button';
    b.textContent=new Date(+d+i*9e5).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}).replace(':','h');
    b.setAttribute('aria-pressed',i===0); b.onclick=()=>[...h.children].forEach(x=>x.setAttribute('aria-pressed',x===b)); h.append(b);
  }
  $('#total2').textContent=euros(somme()); $('#retrait').classList.remove('envoye'); $('#voile').hidden=false; $('#louche').classList.remove('la');
};
const fermer=()=>{$('#voile').hidden=true};
$('#fermer').onclick=fermer; $('#voile').addEventListener('click',e=>{if(e.target===$('#voile'))fermer()});
addEventListener('keydown',e=>{if(e.key==='Escape')fermer()});
$('#retrait').addEventListener('submit',e=>{
  e.preventDefault(); const p=$('#prenom').value.trim();
  $('#merci').textContent=p?`C’est noté, ${p}.`:'C’est noté.';
  $('#quand').textContent=`Passe à ${$('#heures [aria-pressed=true]').textContent}, ton plateau sera chaud.`;
  $('#retrait').classList.add('envoye');
});
$('#refaire').onclick=()=>{fermer();corps.classList.remove('couvert');corps.dataset.etape='compose';vider()};

compter(); consigne(); garnir(); setTimeout(()=>$('#marmites').classList.add('ouvert'),250);
})();
