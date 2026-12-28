/* Réglages de l'aperçu, lus après le # de l'adresse : rien n'est envoyé ni enregistré.
   n = nom de l'activité        v = ville                 t = style (nude, cerise, studio, dragee, nuit)
   p = pose de départ (0 à 7)   l = phrase sous le nom    s = tarifs « Pose complète:50 €;Remplissage:35 € »
   a = lieu, adresse            h = horaires              f = dossier de ses photos dans photos/ (et fn = combien)
   c1 = fond, c2 = texte, c3 = couleur forte (codes à 6 caractères, sans #) */
(function(){
  const q=new URLSearchParams(location.hash.slice(1));
  const lis=(k,n)=>(q.get(k)||'').replace(/\s+/g,' ').trim().slice(0,n);
  const POSE={nude:0,cerise:7,studio:2,dragee:3,nuit:4};
  const style=Object.prototype.hasOwnProperty.call(POSE,q.get('t'))?q.get('t'):'nude';
  const ville=lis('v',40), p=parseInt(q.get('p'),10);
  const a=v=>/^le\s/i.test(v)?'au '+v.slice(3):/^les\s/i.test(v)?'aux '+v.slice(4):'à '+v;
  const R=window.R={
    style, ville, nom:lis('n',48)||'Votre nom',
    ligne:lis('l',80)||'Prothésiste ongulaire '+(ville?a(ville):'dans votre ville'),
    pose:p>=0&&p<8?p:POSE[style], tarifs:lis('s',400), lieu:lis('a',90), heures:lis('h',120),
    photos:/^[a-z0-9-]+$/.test(q.get('f')||'')?q.get('f'):'', nb:Math.min(8,Math.max(0,parseInt(q.get('fn'),10)||0))
  };
  const r=document.documentElement; r.dataset.style=style;
  [['c1','--sol'],['c2','--encre'],['c3','--fort']].forEach(([k,v])=>{ if(/^[0-9a-f]{6}$/i.test(q.get(k)||'')) r.style.setProperty(v,'#'+q.get(k)) });
  /* le nom prend toute la place qu'il a, sans jamais couper un mot */
  R.ajuste=(el,max,min,lignes)=>{
    let t=max; const ok=()=>{ el.style.fontSize=t+'px'; const lh=parseFloat(getComputedStyle(el).lineHeight);
      return el.scrollWidth<=el.clientWidth+1&&el.offsetHeight<=lh*lignes+4 };
    while(!ok()&&t>min) t-=2;
  };
  /* la phrase sous le nom : le nom de la ville ne se coupe jamais en deux */
  R.ecris=el=>{
    const fin=!lis('l',80)&&ville&&ville.length<30?a(ville):'', s=document.createElement('span');
    if(!fin){ el.textContent=R.ligne; return }
    s.style.whiteSpace='nowrap'; s.textContent=fin; el.replaceChildren('Prothésiste ongulaire ',s);
  };
  /* un mot par ligne, les petits mots restent avec le suivant */
  R.lignes=n=>n.split(' ').reduce((l,m)=>{ const d=l[l.length-1]; if(d!==undefined&&(d.split(' ').pop().length<=3||/^(and|avec|chez|pour|dans)$/i.test(d.split(' ').pop()))) l[l.length-1]=d+' '+m; else l.push(m); return l },[]).join('\n');
  addEventListener('hashchange',()=>{ if(location.hash.includes('=')) location.reload() });
})();
