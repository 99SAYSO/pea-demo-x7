(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)], el=(t,c,x)=>{const e=document.createElement(t); if(c) e.className=c; if(x!==undefined) e.textContent=x; return e};
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches, R=window.R, M=R.M, U=R.photo, racine=document.documentElement;
const FORMES={
  rdv:{appel:'Prendre rendez-vous',titre:'Prendre rendez-vous',envoi:'Demander ce créneau',liste:'Les prestations'},
  devis:{appel:'Demander un devis',titre:'Demander un devis',envoi:'Envoyer ma demande',liste:'Les travaux'},
  table:{appel:'Réserver une table',titre:'Réserver une table',envoi:'Réserver',liste:'À la carte'},
  commande:{appel:'Commander',titre:'Passer commande',envoi:'Commander',liste:'À la carte'},
  evenement:{appel:'Demander un devis',titre:'Demander un devis',envoi:'Envoyer ma demande',liste:'Pour vos événements'}
}, F={...FORMES[M.form],...M.f};
/* les prestations de l'activité, sinon celles du métier ; les photos suivent l'ordre */
const S=R.presta?R.presta.map((x,i)=>({nom:x[0],prix:x[1],p:M.s[i%M.s.length][1],o:M.s[i%M.s.length][2]})):M.s.map(x=>({nom:x[0],p:x[1],o:x[2]}));
const photo=(id,w,o,alt)=>{ const i=new Image(); i.decoding='async'; i.alt=alt||''; if(o) i.style.objectPosition=o; i.src=U(id,w); return i };
const vide=t=>el('span','vide',t);

/* ---------- Textes ---------- */
const nom=$('#nom'), PAR_MOT={plein:1,panneau:0,cadre:0}[M.compo]||M.capitales;
document.title=R.nom+', '+(R.ligne||M.nom+(R.ville?' '+R.a(R.ville):''));
nom.textContent=PAR_MOT?R.lignes(R.nom):R.nom;
R.ecris($('#ligne')); R.ecris($('#ligneBas')); $('#nomBas').textContent=R.nom;
$$('.btn.seul,.barre .btn').forEach(b=>b.textContent=F.appel);
$('#prestations h2').textContent=F.liste; $('#photos h2').textContent=M.galerie; $('#demande h2').textContent=F.titre;
const TAILLE={plein:[84,40,3],cadre:[70,34,2],panneau:[78,36,2]}[M.compo].slice();
if(M.capitales) TAILLE[0]=Math.round(TAILLE[0]*1.75);
if(M.titre==='Bowlby') TAILLE[0]-=16;
if(PAR_MOT) TAILLE[2]=Math.min(4,nom.textContent.split('\n').length);
function caler(){ const k=innerWidth>860?1.4:1; R.ajuste(nom,Math.round(TAILLE[0]*k),TAILLE[1],TAILLE[2]) }

/* ---------- La grande photo : on touche une prestation, elle change ---------- */
const cadre=$('#cadre'); let actif=-1, tour=0;
function image(id,o,vite){
  const n=++tour, im=photo(id,1000,o);
  const go=()=>{ if(n!==tour) return; if(!vite&&!calme) im.className='entre'; cadre.append(im);
    setTimeout(()=>$$('img',cadre).forEach(x=>{ if(x!==im&&n===tour) x.remove() }),900) };
  im.decode().then(go,go);
}
function choisir(i,vite){
  if(i===actif) return; actif=i;
  $$('#choix button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  if(!M.mur) image(S[i].p,S[i].o,vite);
  const r=$$('#form [name=presta]')[i]; if(r) r.checked=true;
  const b=$('#choix').children[i]; if(b&&!vite&&M.compo!=='panneau'){ const c=$('#choix'); c.scrollTo({left:b.offsetLeft-c.clientWidth/2+b.offsetWidth/2,behavior:calme?'auto':'smooth'}) }
  const t=$('#choisi'); if(t) t.textContent=S[i].nom;
}
const choix=$('#choix');
if(M.mur) murs(); else {
  choix.setAttribute('aria-label',F.liste);
  S.slice(0,M.compo==='panneau'?4:6).forEach((s,i)=>{
    const b=el('button',M.compo==='cadre'?'rond':'mot'); b.type='button'; b.setAttribute('aria-pressed','false');
    if(M.compo==='cadre'){ b.setAttribute('aria-label',s.nom); b.append(photo(s.p,160,s.o)) } else b.append(el('span','',s.nom));
    b.onclick=()=>choisir(i); choix.append(b);
  });
  if(M.compo==='cadre'){ const p=el('p','legende'); p.setAttribute('aria-live','polite'); const b=el('b'); b.id='choisi'; p.append(b,el('span','','Touchez pour voir')); choix.before(p) }
}

/* ---------- Peintre : on touche une teinte, le mur change ---------- */
function murs(){
  choix.setAttribute('aria-label','Teintes du mur');
  const p=el('p','legende'), b=el('b'); b.id='teinte'; p.setAttribute('aria-live','polite'); p.append(b,el('span','','Touchez une teinte')); choix.before(p);
  const im=photo(M.mur,1000), voile=el('div','teinte'); im.crossOrigin='anonymous'; im.src=U(M.mur,1000); cadre.append(im,voile);
  const clair=h=>{ const c=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4); return .2126*c[0]+.7152*c[1]+.0722*c[2]>.34 };
  const peindre=i=>{ const [n,h]=M.t[i], s=racine.style; $('#teinte').textContent=n; s.setProperty('--sol',h); s.setProperty('--mur',h);
    const l=clair(h), e=l?'#22150e':'#fff6ec'; s.setProperty('--encre',e); s.setProperty('--fort',e); s.setProperty('--surfort',l?h:'#22150e'); s.setProperty('--doux',l?'#22150ecc':'#fff6ecd9'); s.setProperty('--trait',l?'#22150e40':'#fff6ec55');
    s.setProperty('--pan',l?'#ffffff73':'#00000033'); s.setProperty('--surpan',e);
    $$('#choix button').forEach((x,k)=>x.setAttribute('aria-pressed',k===i)) };
  M.t.forEach(([n,h],i)=>{ const x=el('button','pot'); x.type='button'; x.setAttribute('aria-label',n); x.style.setProperty('--h',h); x.onclick=()=>peindre(i); choix.append(x) });
  /* seul le mur prend la teinte : le bois et les plantes gardent leur couleur */
  im.decode().then(()=>{ const w=900, h=Math.round(w*im.naturalHeight/im.naturalWidth), c=document.createElement('canvas'), x=c.getContext('2d'); c.width=w; c.height=h; x.drawImage(im,0,0,w,h);
    try{ const d=x.getImageData(0,0,w,h), a=d.data, lisse=(u,v,t)=>{ t=Math.min(1,Math.max(0,(t-u)/(v-u))); return t*t*(3-2*t) };
      for(let i=0;i<a.length;i+=4){ const mx=Math.max(a[i],a[i+1],a[i+2]), mn=Math.min(a[i],a[i+1],a[i+2]), sat=mx?(mx-mn)/mx:0; a[i+3]=255*(1-lisse(.05,.13,sat))*lisse(120,170,mx) }
      x.putImageData(d,0,0); voile.style.maskImage=voile.style.webkitMaskImage=`url(${c.toDataURL()})`; voile.classList.add('pret') }catch(e){ voile.classList.add('pret') } });
  peindre(0);
}

/* ---------- La liste ---------- */
const liste=$('#liste'), nb=S.map(()=>0);
S.forEach((s,i)=>{
  const l=el('li'), n=el('span','n',s.nom);
  if(M.form==='devis'||M.form==='evenement'){ const b=el('button','travail'); b.type='button'; b.append(photo(s.p,220,s.o),n,el('i','fleche')); b.onclick=()=>{ choisir(i); $('#demande').scrollIntoView({behavior:calme?'auto':'smooth'}) }; l.append(b) }
  else { l.append(n,s.prix?el('b','p',s.prix):vide('votre prix')) }
  liste.append(l);
});

/* ---------- Photos ---------- */
const gal=$('#galerie');
M.g.forEach((id,i)=>{ const f=el('figure'), im=photo(id,i?640:1000,'','Photo d’exemple'); im.loading='lazy'; f.append(im); gal.append(f) });

/* ---------- Infos ---------- */
const prat=$('#pratique'), rang=(a,b)=>{ const d=el('div'), dd=el('dd'); d.append(el('dt','',a)); typeof b==='string'?dd.textContent=b:dd.append(b); d.append(dd); prat.append(d) };
if(M.form==='devis'){
  $('#infos h2').textContent=R.ville?R.a(R.ville).replace(/^./,x=>x.toUpperCase())+' et autour':'Près de chez vous';
  rang('Secteur',R.zone||vide('votre rayon')); rang('Téléphone',vide('votre numéro')); rang('Garantie décennale',vide('votre assurance')); if(R.heures) rang('Horaires',R.heures);
}else if(M.form==='evenement'&&!M.tournee){
  $('#infos h2').textContent=R.ville?R.a(R.ville).replace(/^./,x=>x.toUpperCase())+' et autour':'Là où vous êtes';
  rang('Secteur',R.zone||vide('votre rayon')); rang('Téléphone',vide('votre numéro')); rang('Tarifs',vide('vos formules')); if(R.heures) rang('Horaires',R.heures);
}else if(M.tournee&&!R.lieu){
  $('#infos h2').textContent=M.marches?'Les prochains marchés':'Où nous trouver';
  const tour=(R.heures||'').split(';').map(x=>x.split(':').map(y=>y.trim())).filter(x=>x[0]&&x[1]);
  if(tour.length) tour.slice(0,7).forEach(x=>rang(x[0],x[1]));
  else if(M.marches) ['Ce week-end','Le week-end suivant','Toute l’année'].forEach((j,i)=>rang(j,vide(['votre marché','votre marché','votre boutique ou dépôt'][i])));
  else ['Mardi soir','Jeudi midi','Vendredi soir','Samedi'].forEach(j=>rang(j,vide('votre emplacement')));
}else{
  $('#infos h2').textContent='Où et quand';
  rang('Adresse',R.lieu||vide(R.ville?R.ville+', votre adresse':'votre adresse')); rang('Horaires',R.heures||vide('vos horaires'));
}

/* ---------- La demande (aperçu : rien n'est envoyé) ---------- */
const form=$('#form');
const bloc=(titre,classe,nomChamp,vals,coche)=>{ const f=el('fieldset'), g=el('div','choixs '+classe); f.append(el('legend','',titre),g);
  vals.forEach((v,i)=>{ const [aff,dit]=Array.isArray(v)?v:[v,v], l=el('label'), e=el('input'); e.type='radio'; e.name=nomChamp; e.value=dit; e.checked=i===coche; l.append(e,el('span','',aff)); g.append(l) }); form.append(f); return g };
const jours=()=>{ const c=new Intl.DateTimeFormat('fr-FR',{weekday:'short',day:'numeric'}), e=new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric'}), o=[];
  for(let k=1;o.length<4;k++){ const d=new Date(); d.setDate(d.getDate()+k); if(d.getDay()===0||['0-1','4-1','11-25'].includes(d.getMonth()+'-'+d.getDate())) continue; const t=c.format(d).replace('.',''); o.push([t.charAt(0).toUpperCase()+t.slice(1),e.format(d)]) } return o };
const presta=t=>bloc(t,'libre','presta',S.map(s=>s.nom),0).addEventListener('change',e=>choisir($$('[name=presta]',form).indexOf(e.target)));
let resume;
if(M.form==='rdv'){ presta('Prestation'); bloc('Jour','q','jour',jours(),0); bloc('Heure','q','heure',['10 h','13 h 30','16 h','18 h'],1); resume=()=>`${form.presta.value}, ${form.jour.value} à ${form.heure.value}.` }
if(M.form==='table'){ bloc('Nombre de personnes','q','pers',['2','3','4',['5 et +','5 et plus']],0); bloc('Jour','q','jour',jours(),2); bloc('Heure','q','heure',['12 h 15','13 h','19 h 30','20 h 30'],3); resume=()=>`Table pour ${form.pers.value}, ${form.jour.value} à ${form.heure.value}.` }
if(M.form==='devis'){
  presta('Vos travaux');
  const f=el('fieldset'), g=el('div','envois'), b=el('button','ajout','Ajouter mes photos'); b.type='button'; f.append(el('legend','','Photos du chantier'),g); g.append(b); form.append(f);
  let k=0; b.onclick=()=>{ if(k>=3) return; const im=photo(M.g[k],200,'','Photo ajoutée, exemple'); im.className='jointe'; g.insertBefore(im,b); k++; b.textContent=k<3?'Encore une':'3 photos jointes'; b.disabled=k===3; if(k===3) b.classList.add('fini') };
  bloc('Pour quand','t','quand',['Urgent','Ce mois-ci','Plus tard'],1);
  resume=()=>`${form.presta.value}, ${form.quand.value.toLowerCase()}${k?', avec '+k+(k>1?' photos':' photo'):''}.`;
}
if(M.form==='evenement'){
  presta(M.presta||'Votre événement'); bloc(M.q[0],M.q[1].length>3?'q':'t','plus',M.q[1],M.q[2]);
  const mois=[1,2,3].map(k=>{ const d=new Date(); d.setDate(1); d.setMonth(d.getMonth()+k); const m=new Intl.DateTimeFormat('fr-FR',{month:'long'}).format(d); return [m.replace(/^./,x=>x.toUpperCase()),m] });
  bloc('Pour quand','q','quand',[...mois,['Après','plus tard']],1);
  resume=()=>`${form.presta.value}, ${form.plus.value.replace(/^E/,'e').replace(/^C/,'c')}${M.q[3]}, ${form.quand.value}.`;
}
if(M.form==='commande'){
  const f=el('fieldset'), g=el('ul','panier'); f.append(el('legend','','Votre commande'),g); form.append(f);
  S.forEach((s,i)=>{ const l=el('li'), m=el('button','pas','−'), c=el('b','','0'), p=el('button','pas','+'); m.type=p.type='button'; m.setAttribute('aria-label','Enlever '+s.nom); p.setAttribute('aria-label','Ajouter '+s.nom); m.disabled=true;
    const maj=d=>{ nb[i]=Math.max(0,Math.min(9,nb[i]+d)); c.textContent=nb[i]; m.disabled=!nb[i]; l.classList.toggle('pris',!!nb[i]); const t=nb.reduce((a,b)=>a+b,0); envoi.textContent=t?`Commander ${t} article${t>1?'s':''}`:F.envoi; envoi.disabled=!t };
    m.onclick=()=>maj(-1); p.onclick=()=>maj(1); l.append(photo(s.p,140,s.o),el('span','n',s.nom),m,c,p); g.append(l) });
  bloc('Retrait','q','heure',['12 h','12 h 30','19 h','19 h 30'],1);
  resume=()=>{ const t=nb.reduce((a,b)=>a+b,0); return `${t} article${t>1?'s':''}, à retirer à ${form.heure.value}.` };
}
const envoi=el('button','btn',F.envoi); envoi.type='submit'; if(M.form==='commande') envoi.disabled=true; form.append(envoi);
form.onsubmit=e=>{ e.preventDefault(); const m=$('#merci'); m.textContent=resume(); m.append(el('small','','C’est un aperçu, rien n’est envoyé. Sur votre site, la demande arrive chez vous.')); form.hidden=true; m.hidden=false; m.focus({preventScroll:true}) };

/* ---------- Départ ---------- */
if(M.h){ image(M.h,'',true); $$('#choix button').forEach(b=>b.setAttribute('aria-pressed','false')) } else if(!M.mur) choisir(0,true);
/* à l'arrivée, la photo change une fois toute seule : on comprend qu'on peut toucher */
if(!calme&&!M.mur&&M.compo==='cadre'&&!location.search) setTimeout(()=>{ if(actif===0&&scrollY<40) choisir(1) },2600);
new IntersectionObserver(e=>$('.barre').classList.toggle('loin',e[0].isIntersecting)).observe($('#demande'));
const debut=()=>{ caler(); racine.classList.add('pret') };
const police=getComputedStyle(nom).fontFamily.split(',')[0], graisse=getComputedStyle(nom).fontWeight;
(document.fonts?Promise.race([document.fonts.load(`${graisse} 40px ${police}`,'Éa').then(()=>document.fonts.ready),new Promise(o=>setTimeout(o,1500))]):Promise.resolve()).then(debut,debut);
addEventListener('resize',caler);
})();
