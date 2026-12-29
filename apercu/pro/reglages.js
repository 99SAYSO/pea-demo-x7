/* Réglages de l'aperçu, lus après le # de l'adresse : rien n'est envoyé ni enregistré.
   m = métier (voir metiers.js)   n = nom de l'activité   v = ville   l = phrase sous le nom
   s = prestations « Coupe:25 €;Couleur » (3 à 6)   a = lieu, adresse   h = horaires (camions : « Mardi:Allenjoie;Mercredi:Morvillars »)   z = zone d'intervention
   c1 = fond, c2 = texte, c3 = couleur forte (codes à 6 caractères, sans #)   u = numéros de photos de départ */
(function(){
  const q=new URLSearchParams(location.hash.slice(1)), T=window.METIERS;
  const lis=(k,n)=>(q.get(k)||'').replace(/\s+/g,' ').trim().slice(0,n);
  const cle=Object.prototype.hasOwnProperty.call(T,q.get('m'))?q.get('m'):'coiffure', M=T[cle];
  const ville=lis('v',40), a=v=>/^le\s/i.test(v)?'au '+v.slice(3):/^les\s/i.test(v)?'aux '+v.slice(4):'à '+v;
  const R=window.R={cle,M,ville,a,nom:lis('n',48)||'Votre nom',ligne:lis('l',80),lieu:lis('a',90),heures:lis('h',220),zone:lis('z',80)};
  R.presta=lis('s',400)?lis('s',400).split(';').map(x=>x.split(':').map(y=>y.trim())).filter(x=>x[0]).slice(0,6):null;
  R.photo=(id,w)=>`https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=68`;
  const r=document.documentElement; r.dataset.metier=cle; r.dataset.compo=M.compo; r.dataset.titre=M.titre; r.dataset.form=M.form;
  if(M.forme) r.dataset.forme=M.forme; if(M.capitales) r.dataset.capitales=1;
  Object.entries(M.c).forEach(([k,v])=>r.style.setProperty('--'+k,v));
  [['c1','--sol'],['c2','--encre'],['c3','--fort']].forEach(([k,v])=>{ if(/^[0-9a-f]{6}$/i.test(q.get(k)||'')) r.style.setProperty(v,'#'+q.get(k)) });
  const t=document.createElement('meta'); t.name='theme-color'; t.content=M.c.sol; document.head.append(t);
  /* le nom prend toute la place qu'il a, sans jamais couper un mot */
  R.ajuste=(el,max,min,lignes)=>{
    let t=max; const ok=()=>{ el.style.fontSize=t+'px'; const lh=parseFloat(getComputedStyle(el).lineHeight);
      return el.scrollWidth<=el.clientWidth+1&&el.offsetHeight<=lh*lignes+4 };
    while(!ok()&&t>min) t-=2;
  };
  /* la phrase sous le nom : le nom de la ville ne se coupe jamais en deux */
  R.ecris=el=>{
    if(R.ligne){ el.textContent=R.ligne; return }
    const s=document.createElement('span'); s.style.whiteSpace=ville.length<26?'nowrap':''; s.textContent=ville?a(ville):'';
    el.replaceChildren(M.nom+(ville?' ':''),s);
  };
  /* un mot par ligne, les petits mots restent avec le suivant */
  R.lignes=n=>n.split(' ').reduce((l,m)=>{ const d=l[l.length-1]; if(d!==undefined&&(d.split(' ').pop().length<=3||/^(and|avec|chez|pour|dans)$/i.test(d.split(' ').pop()))) l[l.length-1]=d+' '+m; else l.push(m); return l },[]).join('\n');
  addEventListener('hashchange',()=>{ if(location.hash.includes('=')) location.reload() });
})();
