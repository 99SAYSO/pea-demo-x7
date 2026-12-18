/* Mid Night Snack · côté équipe : profils (patron, cuisine, livreurs), commandes, annonces, stock, livreurs, soirée, appli livreur.
   Chargé avant le script principal : ici seulement des déclarations, appelées plus tard. */
const XTEAM=[{id:"fr",name:"François",role:"boss",pin:"1234",e:"👑",c:"#FFE3DB"},{id:"cu",name:"Cuisine",role:"cook",pin:"0000",e:"👨‍🍳",c:"#FFF0D6"},{id:"ya",name:"Yanis",role:"drv",pin:"1111",e:"🛵",c:"#E3F6EA"},{id:"me",name:"Mehdi",role:"drv",pin:"2222",e:"🛵",c:"#FFE9C7"}];
const XROLE={boss:"Patron · tout voir",cook:"Commandes et stock",drv:"Livreur"};
const XNAV={boss:["cmd","stk","ann","liv","nuit"],cook:["cmd","stk","ann"],drv:["crs","cai"]};
const XICO={cmd:['Commandes','<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6" stroke-linecap="round"/>'],stk:['Stock','<path d="M4 8l8-4 8 4-8 4z"/><path d="M4 8v8l8 4 8-4V8M12 12v8"/>'],ann:['Annonces','<path d="M4 10v4h3l6 4V6L7 10z"/><path d="M17 9a4 4 0 0 1 0 6" stroke-linecap="round"/>'],liv:['Livreurs','<circle cx="6" cy="17" r="3"/><circle cx="18" cy="17" r="3"/><path d="M6 17h4l3-6h4l1 6M13 11l-2-4H8" stroke-linecap="round"/>'],nuit:['Soirée','<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'],crs:['Courses','<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.4"/>'],cai:['Ma caisse','<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>']};
const XQUART=[["Cathédrale",43.9286,2.1430],["Castelviel",43.9301,2.1391],["Madeleine",43.9332,2.1468],["Lapanouse",43.9258,2.1522],["Rayssac",43.9372,2.1255],["Cantepau",43.9382,2.1580],["La Renaudié",43.9185,2.1575],["Le Breuil",43.9160,2.1330]];
const XSTOCK0={ch:16,dc:12,bm:10,chk:12,am:10,kb:14,ng:16,td:12,ck:24,cz:12,fa:18,it:12,oa:12,og:12};
let AN={s:1,pid:null,cv:null,k:"pct",v:30,dur:60,cvd:10,notif:0},XPIN="",XWHO=null,XSEG="todo",XLASTMINE=null,XGEO=null;

const xteam=()=>(R.cfg.team&&R.cfg.team.length?R.cfg.team:XTEAM);
const xme=()=>U.me&&xteam().find(m=>m.id===U.me);
const xrole=()=>{const m=xme();return m?m.role:null};
const xmem=id=>xteam().find(m=>m.id===id);
const xduty=id=>(R.cfg.duty||{})[id]||"on";
const xmin=t=>Math.max(0,Math.round((Date.now()-t)/60000));
const xhm=t=>new Date(t).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"});
const xlive=()=>R.orders.filter(o=>o.st!=="x");
const xav=(m,s=42)=>`<span class="xav" style="width:${s}px;height:${s}px;font-size:${Math.round(s*.46)}px;background:${m?m.c:"var(--n3)"}">${m?m.e:"✨"}</span>`;
const xmine=()=>R.orders.filter(o=>o.drv===U.me&&(o.st==="cook"||o.st==="road")).sort((a,b)=>(b.st==="road")-(a.st==="road")||(b.ready?1:0)-(a.ready?1:0)||a.t-b.t);
function xcfg(p){put("state","cfg",p)}
function xpay(o){return o.pay==="cash"?(o.chg&&o.chg>o.total?`Il paie avec ${o.chg} € · rends ${eur(o.chg-o.total)}`:"Compte juste"):"Carte · prends le terminal"}

/* ---------- abonnements push (canaux) ---------- */
function chSub(ch){try{if(!pushOK()||Notification.permission!=="granted")return;const b=PUSHKEY.replace(/-/g,"+").replace(/_/g,"/");const k=Uint8Array.from(atob(b+"===".slice((b.length+3)%4)),c=>c.charCodeAt(0));
 navigator.serviceWorker.ready.then(r=>r.pushManager.getSubscription().then(x=>x||r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k}))).then(sub=>fetch(PUSHURL+"/sub",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order:ch,sub:sub.toJSON()})})).catch(()=>{})}catch(e){}}
function swMe(id){try{navigator.serviceWorker&&navigator.serviceWorker.ready.then(r=>r.active&&r.active.postMessage({me:id||"-"}))}catch(e){}}
function xNotifyCh(ch){try{fetch(PUSHURL+"/notify",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({order:ch})}).catch(()=>{})}catch(e){}}
function xDm(mid,title,body){if(!mid)return;const dm=Object.assign({},R.cfg.dm||{});dm[mid]={t:Date.now(),title,body};xcfg({dm});setTimeout(()=>xNotifyCh("d-"+mid),700)}

/* ---------- connexion ---------- */
function xLoginV(){const m=XWHO&&xmem(XWHO);
 return `<div class="xlog"><img src="img/logo-ink.png" class="xlogo" alt=""><h1 class="hc">Équipe<br>de nuit</h1><p class="xsub">${m?"Tape ton code, "+esc(m.name)+".":"Touche ton profil pour commencer ton service."}</p>
 ${m?`<div class="xpinw">${xav(m,72)}<b>${esc(m.name)}</b><div class="xdots">${[0,1,2,3].map(i=>`<i class="${XPIN.length>i?"f":""}"></i>`).join("")}</div>
 <div class="xpad">${[1,2,3,4,5,6,7,8,9,"‹",0,"✓"].map(k=>`<button class="press" data-xk="${k}">${k}</button>`).join("")}</div><button class="xlink" data-xwho="">Ce n'est pas moi</button>
 <small class="xhint">Démo : François 1234 · Cuisine 0000 · Yanis 1111 · Mehdi 2222</small></div>`
 :`<div class="xprof">${xteam().map(p=>`<button class="press" data-xwho="${p.id}">${xav(p,62)}<b>${esc(p.name)}</b><small>${p.role==="drv"?(xduty(p.id)==="on"?"Livreur · en service":xduty(p.id)==="pause"?"Livreur · en pause":"Livreur"):XROLE[p.role]}</small></button>`).join("")}</div>
 <button class="xlink" data-sw="1">← Revenir côté client</button>`}</div>`}
function xKey(k){if(k==="‹"){XPIN=XPIN.slice(0,-1)}else if(k==="✓"){}else if(XPIN.length<4)XPIN+=k;
 if(XPIN.length===4){const m=xmem(XWHO);if(m&&m.pin===XPIN){U.me=m.id;saveU();XPIN="";XWHO=null;haptic();
   if(window.Notification&&Notification.permission==="default"){try{Notification.requestPermission().then(()=>{chSub("d-"+m.id);if(m.role!=="drv")chSub("team")})}catch(e){}}else{chSub("d-"+m.id);if(m.role!=="drv")chSub("team")}
   swMe(m.id);if(m.role==="drv"&&xduty(m.id)==="off")xcfg({duty:Object.assign({},R.cfg.duty||{},{[m.id]:"on"})});
   xNav();pgo(XNAV[m.role][0]);toast("Bonsoir "+m.name,m.role==="drv"?"Tu es en service":"Bon service","🌙");return}
  XPIN="";const d=$(".xdots");if(d){d.classList.remove("shk");void d.offsetWidth;d.classList.add("shk")}try{navigator.vibrate&&navigator.vibrate([40,40,40])}catch(e){}}
 render()}

/* ---------- navigation équipe ---------- */
function xNav(){const r=xrole();const nav=$("#pnav");if(!nav)return;
 nav.style.display=r?"":"none";if(!r){nav.innerHTML='<span id="pdot" hidden></span>';return}
 nav.innerHTML=XNAV[r].map(k=>`<button data-pgo="${k}" class="${U.ptab===k?"on":""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${XICO[k][1]}</svg>${XICO[k][0]}${k==="cmd"||k==="crs"?'<span class="dot" id="pdot" hidden></span>':""}</button>`).join("")+(XNAV[r].includes("cmd")||XNAV[r].includes("crs")?"":'<span id="pdot" hidden></span>')}
function xHead(t,extra=""){const m=xme();return `<div class="xhd"><h1 class="h">${t}</h1>${extra}<button class="xme press" data-xmenu="1">${xav(m,36)}</button></div>`}
function xMenu(){const m=xme();openSheet(`<div class="pd" style="padding-top:14px;text-align:center">${xav(m,64)}<h2 class="h" style="margin-top:10px">${esc(m.name)}</h2><p>${XROLE[m.role]}</p></div>
 <div class="xsl2">${m.role==="drv"?`<button class="cta g" data-xduty="${xduty(m.id)==="on"?"pause":"on"}">${xduty(m.id)==="on"?"☕ Me mettre en pause":"🛵 Reprendre le service"}</button><button class="cta g" data-xduty="off">🏁 Finir mon service</button>`:""}
 <button class="cta g" data-xout="1">👤 Changer de profil</button><button class="cta g" data-sw="1">📱 Voir l'app côté client</button></div>`)}

/* ---------- rendu ---------- */
function xSig(){const cf=Object.assign({},R.cfg);delete cf.tn;delete cf.dm;return JSON.stringify([U.ptab,U.me,XSEG,AN,XPIN,XWHO,R.orders.map(o=>{const c=Object.assign({},o);delete c.dl;return c}),R.stock,R.offers,cf,Math.floor(Date.now()/60000)])}
function proRender(){if(!xme())U.ptab="login";else if(!XNAV[xrole()].includes(U.ptab))U.ptab=XNAV[xrole()][0];$("#pro").classList.toggle("drvm",xrole()==="drv");
 xNav();$$("#pro .view").forEach(v=>v.classList.toggle("on",v.id==="p-"+U.ptab));
 const el=$("#p-"+U.ptab);if(!el)return;if(document.activeElement&&document.activeElement.closest&&document.activeElement.closest("#p-"+U.ptab)&&document.activeElement.tagName==="INPUT")return;
 const V={login:xLoginV,cmd:xCmdV,stk:xStkV,ann:xAnnV,liv:xLivV,nuit:xNuitV,crs:xCrsV,cai:xCaiV}[U.ptab]||xLoginV;
 const sg=xSig();if(el._sig!==sg){const st=el.scrollTop;el.innerHTML=V();el._sig=sg;el.scrollTop=st}el.classList.toggle("night",U.ptab==="crs"||U.ptab==="cai");
 const r=xrole();const pn=r==="drv"?xmine().filter(o=>o.ready&&o.st==="cook").length:R.orders.filter(o=>o.st==="new").length;const pd=$("#pdot");if(pd){pd.hidden=!pn;pd.textContent=pn}
 if(r==="drv"){const k=xmine().filter(o=>o.ready).map(o=>o.id).join();if(XLASTMINE!==null&&k&&k!==XLASTMINE&&!XLASTMINE.includes(k.split(",")[0]))toast("Course prête !","Passe la récupérer en cuisine","🛵");XLASTMINE=k;xGeo()}
 setTimeout(xMaps,60)}
function xMaps(){if(U.mode!=="p")return;
 if(U.ptab==="crs"&&$("#dmap")){const o=xmine()[0];const m=mkMap("dmap",SHOP,15);if(m&&o){m._lay.clearLayers();L.marker(SHOP,{icon:icon("pin shop","🍔")}).addTo(m._lay);L.marker([o.lat,o.lng],{icon:icon("pin",o.n)}).addTo(m._lay);if(o.dl)L.marker([o.dl.lat,o.dl.lng],{icon:L.divIcon({className:"",html:'<div class="rider">🛵</div>',iconSize:[40,40],iconAnchor:[20,20]})}).addTo(m._lay);m.fitBounds(L.latLngBounds([SHOP,[o.lat,o.lng]]).pad(.35),{animate:false})}}
 if(U.ptab==="liv"&&$("#lmap")){const m=mkMap("lmap",SHOP,14);if(m){m._lay.clearLayers();L.marker(SHOP,{icon:icon("pin shop","🍔")}).addTo(m._lay);R.orders.filter(o=>o.st==="road"||o.st==="cook").forEach(o=>{L.marker([o.lat,o.lng],{icon:icon("pin",o.n)}).addTo(m._lay);if(o.st==="road"){const p=o.dl&&Date.now()-o.dl.t<90000?[o.dl.lat,o.dl.lng]:riderPos(o);L.marker(p,{icon:L.divIcon({className:"",html:`<div class="rider">${(xmem(o.drv)||{}).e||"🛵"}</div>`,iconSize:[40,40],iconAnchor:[20,20]})}).addTo(m._lay)}})}}}
/* position réelle du livreur pendant la course */
function xGeo(){const road=xmine().find(o=>o.st==="road");if(road&&!XGEO&&navigator.geolocation){let last=0;XGEO=navigator.geolocation.watchPosition(p=>{const o=xmine().find(x=>x.st==="road");if(!o)return;if(Date.now()-last<10000)return;last=Date.now();put("orders",o.id,{dl:{lat:p.coords.latitude,lng:p.coords.longitude,t:Date.now()}})},()=>{},{enableHighAccuracy:true,maximumAge:5000})}
 if(!road&&XGEO!==null){navigator.geolocation.clearWatch(XGEO);XGEO=null}}

/* ---------- commandes (patron, cuisine) ---------- */
function xThumbs(o){return `<div class="xth">${o.lines.map(l=>`<div><img src="${PX[l.id].img}" alt=""><b>${l.q}</b></div>`).join("")}</div>`}
function xCmdV(){const A=R.orders;const seg={todo:A.filter(o=>o.st==="new"||(o.st==="cook"&&!o.ready)),ready:A.filter(o=>o.st==="cook"&&o.ready),road:A.filter(o=>o.st==="road"),done:A.filter(o=>o.st==="done"||o.st==="x")};
 const svc=R.cfg.closed?`<span class="xpill" style="background:var(--n3)">● Fermé</span>`:R.cfg.pause>Date.now()?`<span class="xpill" style="background:#FFF0D6;color:#B4610B">⏸ Pause ${left(R.cfg.pause)}</span>`:`<span class="xpill g">● Ouvert · ~${R.cfg.delay||25} min</span>`;
 const L={todo:"À faire",ready:"Prêtes",road:"En route",done:"Livrées"};
 const list=seg[XSEG].slice().sort((a,b)=>XSEG==="done"?b.t-a.t:((b.st==="new")-(a.st==="new"))||a.t-b.t);
 return xHead("Commandes",svc)+`<div class="xseg">${Object.keys(L).map(k=>`<button class="${XSEG===k?"on":""}" data-xseg="${k}">${L[k]}${seg[k].length?` <em class="${k==="todo"&&seg.todo.some(o=>o.st==="new")?"r":""}">${seg[k].length}</em>`:""}</button>`).join("")}</div>
 ${XSEG==="todo"?`<button class="xphb press" data-xphone="1"><span>📞</span><div><b>Commande au téléphone</b><small>Le client n'a pas l'appli ? Tu la saisis ici</small></div><em>＋</em></button>`:""}${list.length?list.map(xOrdCard).join(""):`<div class="xempty">${XSEG==="todo"?"🌙<b>Rien à préparer</b><small>Les nouvelles commandes arrivent ici avec une alerte.</small>":XSEG==="ready"?"🍔<b>Aucune commande prête</b>":XSEG==="road"?"🛵<b>Personne sur la route</b>":"📭<b>Pas encore de commande livrée</b>"}</div>`}`}
function xOrdCard(o){const d=xmem(o.drv);let tag,cls="",act="";
 if(o.st==="new"){cls="new";tag=`Il y a ${xmin(o.t)} min · ${o.pay==="cash"?"Espèces":"Carte"}`;act=`<div class="xact"><button class="xb g press" data-xref="${o.id}">Refuser</button><button class="xb t press" data-xacc="${o.id}" style="flex:2">✓ Accepter · ${R.cfg.delay||25} min</button></div>`}
 else if(o.st==="cook"&&!o.ready){const k=Math.min(1,xmin(o.tAcc||o.t)/((o.eta||25)*.6));tag=`En cuisine depuis ${xmin(o.tAcc||o.t)} min${d?" · "+d.name:""}`;act=`<div class="xbar"><i style="width:${Math.round(k*100)}%"></i></div><div class="xact"><button class="xb t press" data-xready="${o.id}">🔔 C'est prêt</button></div>`}
 else if(o.st==="cook"){tag=o.self&&d?`${d.name} l'a prise avec son stock · rien à préparer`:d?`Prête · ${d.name} arrive`:"Prête · pas de livreur";cls="rd"}
 else if(o.st==="road"){tag=`En route depuis ${xmin(o.tRoad)} min · ${d?d.name:"livreur"}`}
 else if(o.st==="x"){tag="Refusée"+(o.why?" · "+o.why:"");cls="xx"}
 else tag=`Livrée à ${xhm(o.tDone||o.t)}${d?" · "+d.name:""}`;
 const nr=o.st==="cook"&&!o.ready&&xNear(o);
 return `<div class="xord ${cls}">${nr?`<div class="xgrp">📍 Même coin que la n° ${nr.n} · ${esc((xmem(nr.drv)||{}).name||"")} peut prendre les deux</div>`:""}<button class="xordh press" data-xord="${o.id}"><span class="xno ${o.st}${o.ready?" rd":""}">#${o.n}</span><span class="xt"><b>${o.phone?"📞 ":""}${esc(o.name||"Client")} · ${esc((o.addr||"").split(",")[0])}</b><small>${tag}</small></span><span class="xtt">${eur(o.total)}</span></button>${o.prob?`<div class="xprob">⚠️ ${esc(o.prob)}</div>`:""}${xThumbs(o)}${act}</div>`}
function xOrdSheet(id){const o=R.orders.find(x=>x.id===id);if(!o)return;SH={t:"xo",id};const drs=xteam().filter(m=>m.role==="drv");const busy=m=>R.orders.filter(x=>x.drv===m.id&&(x.st==="cook"||x.st==="road")).length;
 const chk=o.chk||[];const stl={new:["Nouvelle","#FFE3DB","#C2321C"],cook:[o.ready?"Prête":"En cuisine · "+xmin(o.tAcc||o.t)+" min",o.ready?"#E3F6EA":"#FFF0D6",o.ready?"#1E8A50":"#B4610B"],road:["En route","#E3F6EA","#1E8A50"],done:["Livrée","var(--n3)","var(--c2)"],x:["Refusée","var(--n3)","var(--c2)"]}[o.st];
 openSheet(`<div class="xos"><span class="xpill" style="background:${stl[1]};color:${stl[2]}">${stl[0]}</span>
 <div class="xosh"><span class="hc">#${o.n}</span><div><b>${esc(o.name||"Client")}</b><small>${esc(o.addr)}${o.door?" · "+esc(o.door):""}</small></div></div>
 <div class="xcard">${o.lines.map((l,i)=>`<button class="xli" data-xchk="${o.id}:${i}"><span class="q">${l.q}×</span><img src="${PX[l.id].img}" alt=""><span class="n"><b>${PX[l.id].name}</b>${l.gift?"<small>🎁 Offert</small>":""}</span><span class="xck ${chk.includes(i)?"on":""}">${chk.includes(i)?"✓":""}</span></button>`).join("")}</div>
 <div class="xcard xmoney"><span>${o.pay==="cash"?"💶":"💳"}</span><div><b>${eur(o.total)} ${o.pay==="cash"?"en espèces":"par carte"}</b><small>${xpay(o)}</small></div></div>
 ${o.st!=="done"&&o.st!=="x"?`${(n=>n?`<button class="xgrp b" data-xas="${o.id}:${n.drv}">📍 Même coin que la n° ${n.n} : la donner aussi à ${esc((xmem(n.drv)||{}).name||"")} ›</button>`:"")(xNear(o))}<div class="lbl">Qui livre ?</div><div class="xdrv">${drs.map(m=>`<button class="press ${o.drv===m.id?"on":""}" data-xas="${o.id}:${m.id}">${xav(m,40)}<b>${esc(m.name)}</b><small>${xduty(m.id)!=="on"?"Pas en service":busy(m)?busy(m)+" course"+(busy(m)>1?"s":""):"Libre"}</small></button>`).join("")}<button class="press" data-xas="${o.id}:auto">${xav(null,40)}<b>Auto</b><small>Le plus libre</small></button></div>`:""}
 <div class="xsl2">${o.st==="new"?`<button class="cta" data-xacc="${o.id}">✓ Accepter · prête dans ${R.cfg.delay||25} min</button>`:o.st==="cook"&&!o.ready?`<button class="cta" data-xready="${o.id}">🔔 C'est prêt${o.drv?", prévenir "+esc((xmem(o.drv)||{}).name||""):""}</button>`:o.st==="cook"?`<button class="cta l" data-xgo="${o.id}">🛵 Le livreur part</button>`:o.st==="road"?`<button class="cta l" data-xdone="${o.id}">✓ Livrée et payée</button>`:""}</div>
 ${o.st!=="done"&&o.st!=="x"?`<div class="xmini"><a href="tel:${esc(o.tel||"")}">📞 Appeler</a>${o.st==="cook"||o.st==="new"?`<button data-xplus="${o.id}">⏱ +10 min</button>`:""}<button data-xref="${o.id}">✕ Annuler</button></div>`:""}</div>`)}
function xAccept(id){const o=R.orders.find(x=>x.id===id);if(!o)return;put("orders",id,{st:"cook",tAcc:Date.now(),eta:R.cfg.delay||25});setTimeout(()=>pushNotify(id),800);haptic();toast("Commande acceptée","Le client est prévenu","✓")}
/* répartition : le livreur en service qui a le moins de courses ; à égalité, celui qui attend depuis le plus longtemps */
function xIdle(m){const d=R.orders.filter(x=>x.drv===m.id&&x.st==="done").map(x=>x.tDone||x.t);return d.length?Math.max(...d):0}
function xAutoDrv(){const drs=xteam().filter(m=>m.role==="drv"&&xduty(m.id)==="on");if(!drs.length)return null;return drs.map(m=>[m,R.orders.filter(x=>x.drv===m.id&&(x.st==="cook"||x.st==="road")).length,xIdle(m)]).sort((a,b)=>a[1]-b[1]||a[2]-b[2])[0][0]}
/* même coin : une autre commande pas encore partie, déjà donnée à un livreur, à moins de 800 m */
function xNear(o){if(o.drv)return null;return R.orders.filter(x=>x.id!==o.id&&x.drv&&x.st==="cook"&&xduty(x.drv)==="on"&&dist([x.lat,x.lng],[o.lat,o.lng])<.8).sort((a,b)=>dist([a.lat,a.lng],[o.lat,o.lng])-dist([b.lat,b.lng],[o.lat,o.lng]))[0]||null}
function xReady(id){const o=R.orders.find(x=>x.id===id);if(!o)return;let drv=o.drv&&xmem(o.drv);const nr=!drv&&xNear(o);if(nr)drv=xmem(nr.drv);if(!drv)drv=xAutoDrv();put("orders",id,Object.assign({ready:Date.now()},drv?{drv:drv.id,drvName:drv.name}:{}));if(drv)xDm(drv.id,"Course prête · n° "+o.n,(o.addr||"").split(",")[0]+" · "+eur(o.total)+(nr?" · avec la n° "+nr.n+", même coin":""));haptic();toast("C'est prêt",drv?drv.name+" est prévenu"+(nr?" · groupée avec la n° "+nr.n:""):"Aucun livreur en service","🔔")}
function xRefuse(id){const o=R.orders.find(x=>x.id===id);if(!o)return;openSheet(`<div class="pd" style="padding-top:14px"><h2 class="h">Refuser la n° ${o.n} ?</h2><p>Le client est prévenu tout de suite. Choisis la raison :</p></div><div class="xsl2">${["Trop de monde ce soir","Un produit est épuisé","Adresse trop loin","Le client ne répond pas"].map(w=>`<button class="cta g" data-xrefw="${id}|${w}">${w}</button>`).join("")}</div>`)}

/* ---------- commande prise au téléphone (client qui n'a pas encore l'appli) ---------- */
let XPH=null;
function xPhone(){XPH={q:{},name:"",tel:"",addr:"",door:"",pay:"cash"};xPhonePaint()}
function xPhoneKeep(){if(!XPH||!$("#xpn"))return;XPH.name=$("#xpn").value;XPH.tel=$("#xpt").value;XPH.addr=$("#xpa").value;XPH.door=$("#xpd").value}
function xPhoneTot(){return P.reduce((a,p)=>a+(XPH.q[p.id]||0)*p.p,0)}
function xPhonePaint(){const keepY=$("#sheet").classList.contains("on")?$("#sheet").scrollTop:0;SH={t:"xph"};const tot=xPhoneTot(),n=Object.values(XPH.q).reduce((a,b)=>a+b,0);
 openSheet(`<div class="pd" style="padding-top:14px"><h2 class="h">Commande au téléphone</h2><p>Pour un client qui n'a pas encore l'appli. Elle part direct en cuisine.</p></div>
 <div class="xphg">${P.map(p=>{const q=XPH.q[p.id]||0,s=R.stock[p.id]||0;return `<div class="xphi ${q?"on":""} ${s<=0?"so":""}"><img src="${p.img}" alt=""><b>${p.name}</b><small>${s<=0?"Épuisé":eur(p.p)}</small><div class="xphq"><button data-xphq="${p.id}:-1">−</button><em>${q}</em><button data-xphq="${p.id}:1">+</button></div></div>`}).join("")}</div>
 <label class="fld"><input id="xpn" placeholder="Prénom du client" value="${esc(XPH.name)}"></label>
 <label class="fld"><input id="xpt" placeholder="Téléphone" inputmode="tel" value="${esc(XPH.tel)}"></label>
 <label class="fld"><input id="xpa" placeholder="Adresse (rue, numéro)" value="${esc(XPH.addr)}" autocomplete="off"></label>
 <label class="fld"><input id="xpd" placeholder="Porte, étage, code (facultatif)" value="${esc(XPH.door)}"></label>
 <div class="xseg" style="padding:12px 18px 0">${[["cash","💶 Espèces"],["card","💳 Carte"]].map(([k,l])=>`<button class="${XPH.pay===k?"on":""}" data-xphp="${k}">${l}</button>`).join("")}</div>
 <div class="xsl2"><button class="cta" data-xphgo="1" ${n?"":"disabled"}>✓ Envoyer en cuisine${n?" · "+eur(tot):""}</button></div><div style="height:12px"></div>`);
 $("#sheet").scrollTop=keepY}
async function xPhoneSend(){xPhoneKeep();const L=P.filter(p=>XPH.q[p.id]>0);if(!L.length)return;
 if(!XPH.name.trim()){$("#xpn").focus();return toast("Le prénom du client","Pour que le livreur le reconnaisse","🙂")}
 if(!XPH.addr.trim()){$("#xpa").focus();return toast("L'adresse","Le livreur doit savoir où aller","📍")}
 const b=$("[data-xphgo]");if(b){b.disabled=true;b.textContent="Envoi…"}
 let lat=SHOP[0],lng=SHOP[1],label=XPH.addr.trim(),ok=0;
 try{const r=await Promise.race([fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=fr&viewbox=2.08,43.97,2.22,43.88&bounded=1&q="+encodeURIComponent(label+", Albi")).then(r=>r.json()),new Promise((_,j)=>setTimeout(j,5000))]);if(r&&r[0]){lat=+r[0].lat;lng=+r[0].lon;ok=1}}catch(e){}
 if(!/albi/i.test(label))label+=", Albi";
 const now=Date.now(),id="o"+now.toString(36),n=Math.max(0,...R.orders.map(o=>o.n||0))+1;
 const lines=L.map(p=>({id:p.id,q:XPH.q[p.id],u:p.p})),total=Math.round(xPhoneTot()*100)/100;
 const o={n,t:now,st:"cook",tAcc:now,eta:R.cfg.delay||25,phone:1,name:XPH.name.trim(),tel:XPH.tel.trim(),door:XPH.door.trim(),addr:label,lat,lng,demo:!ok,pay:XPH.pay,chg:0,fee:0,disc:0,lines,total};
 const dec={};lines.forEach(l=>dec[l.id]=-l.q);stockAdd(dec);put("orders",id,o);XPH=null;closeSheet();haptic();
 toast("Commande n° "+n+" en cuisine",ok?"Adresse trouvée sur la carte":"Adresse pas trouvée : le livreur appellera","📞")}
document.addEventListener("click",e=>{const t=e.target.closest("[data-xphone],[data-xshare],[data-xphq],[data-xphp],[data-xphgo]");if(!t)return;const d=t.dataset;
 if(d.xphone){xPhone();return}
 if(d.xshare){const u=new URL("./",location.href).href;if(navigator.share)navigator.share({title:"Mid Night Snack",text:"Commande ton snack de nuit à Albi 🌙",url:u}).catch(()=>{});else{try{navigator.clipboard.writeText(u)}catch(x){}toast("Lien copié",u,"🔗")}return}
 if(!XPH)return;xPhoneKeep();
 if(d.xphq){const [id,v]=d.xphq.split(":");const s=R.stock[id]||0;XPH.q[id]=Math.max(0,Math.min(s,(XPH.q[id]||0)+(+v)));if(+v>0&&XPH.q[id]>=s&&s>0)toast("Plus de stock","Il en reste "+s,"📦");haptic();xPhonePaint();return}
 if(d.xphp){XPH.pay=d.xphp;xPhonePaint();return}
 if(d.xphgo){xPhoneSend();return}});

/* ---------- livreur ---------- */
/* le livreur a du stock sur lui : il peut valider une commande et la prendre tout seul, sans passer par la cuisine */
const xfree=()=>R.orders.filter(o=>o.st==="new").sort((a,b)=>a.t-b.t);
function xFreeV(){const L=xfree();if(!L.length||xduty(U.me)!=="on")return "";
 return `<div class="lbl" style="margin-left:18px">À prendre · ${L.length}</div>${L.map(o=>`<div class="xfr"><div class="xfrh"><span class="hc">#${o.n}</span><div><b>${esc((o.addr||"").split(",")[0])}</b><small>${(dist(SHOP,[o.lat,o.lng])).toFixed(1).replace(".",",")} km · ${eur(o.total)} ${o.pay==="cash"?"espèces":"carte"} · il y a ${xmin(o.t)} min</small></div></div>${xThumbs(o)}<button class="xb t press" data-xtake="${o.id}">🛵 Je la prends</button></div>`).join("")}`}
function xTakeSheet(id){const o=R.orders.find(x=>x.id===id);if(!o)return;
 openSheet(`<div class="pd" style="padding-top:14px"><h2 class="h">Tu prends la n° ${o.n} ?</h2><p>Vérifie que tu as tout sur toi. La cuisine n'a rien à faire, le client est prévenu.</p></div>
 <div class="xcard" style="margin:12px 16px 0">${o.lines.map(l=>`<div class="xli"><span class="q">${l.q}×</span><img src="${PX[l.id].img}" alt=""><span class="n"><b>${PX[l.id].name}</b>${l.gift?"<small>🎁 Offert</small>":""}</span></div>`).join("")}</div>
 <div class="xsl2"><button class="cta" data-xtakeok="${id}">✓ J'ai tout, je la prends</button><button class="cta g" data-close="1">Non, je laisse la cuisine</button></div>`)}
function xTake(id){const o=R.orders.find(x=>x.id===id),me=xme();if(!o||!me)return;
 if(o.st!=="new"){closeSheet();return toast("Trop tard","Quelqu'un l'a déjà prise","🙃")}
 const now=Date.now(),eta=Math.max(6,Math.round(dist(SHOP,[o.lat,o.lng])*3.2)+4);
 put("orders",id,{st:"cook",tAcc:o.tAcc||now,eta:o.st==="new"?eta:(o.eta||eta),ready:now,drv:me.id,drvName:me.name,self:1});
 if(o.st==="new")setTimeout(()=>pushNotify(id),800);closeSheet();haptic();toast("Elle est à toi","Glisse « je pars » dès que tu démarres","🛵")}

function xCrsV(){const me=xme();const mine=xmine();const o=mine[0];const du=xduty(me.id);
 const head=`<div class="xdh">${xav(me,44)}<div><b>${esc(me.name)}</b><small>${du==="on"?"En service":du==="pause"?"En pause":"Hors service"} · ${R.orders.filter(x=>x.drv===me.id&&x.st==="done").length} course${R.orders.filter(x=>x.drv===me.id&&x.st==="done").length>1?"s":""} ce soir</small></div><button class="xpill d press" data-xduty="${du==="on"?"pause":"on"}">${du==="on"?"Pause":"Reprendre"}</button><button class="xme press" data-xmenu="1">⋯</button></div>`;
 if(!o)return head+`<div class="xempty d">${bunny(du==="on"?"nap":"nap","sm")}<b>${du==="on"?"Pas de course pour l'instant":"Tu es en pause"}</b><small>${du==="on"?"Reste dans le coin, on te prévient dès qu'une commande est prête.":"Reprends le service pour recevoir des courses."}</small></div>`+xFreeV();
 const step=o.st==="road"?2:o.ready?1:0;
 return head+`<div class="xmapw"><div class="map" id="dmap"></div><span class="xpill d" style="position:absolute;left:12px;top:12px;z-index:500">${(dist(SHOP,[o.lat,o.lng])).toFixed(1).replace(".",",")} km · ~${Math.max(3,Math.round(dist(SHOP,[o.lat,o.lng])*3.2))} min</span></div>
 <div class="xdc"><div class="xosh"><span class="hc">#${o.n}</span><div><b>${esc(o.name||"Client")}</b><small>${esc(o.addr)}${o.door?" · "+esc(o.door):""}</small></div></div>
 <div class="xcash"><span>${o.pay==="cash"?"💶":"💳"}</span><div><small>${o.pay==="cash"?"À encaisser en espèces":"Paiement par carte"}</small><b>${eur(o.total)}</b></div><em>${xpay(o)}</em></div>
 <div class="xqa"><a href="https://www.google.com/maps/dir/?api=1&destination=${o.lat},${o.lng}&travelmode=driving" target="_blank" rel="noopener"><i>🧭</i>Y aller</a><a href="tel:${esc(o.tel||"")}"><i>📞</i>Appeler</a><button data-xprob="${o.id}"><i>⚠️</i>Problème</button></div>
 <div class="xlines">${o.lines.map(l=>`${l.q}× ${PX[l.id].name}`).join(" · ")}</div></div>
 ${step===0?`<div class="xwait">👨‍🍳 En cuisine depuis ${xmin(o.tAcc||o.t)} min · on te prévient quand c'est prêt</div>`:`<div class="xslide ${step===2?"g":""}" data-xslide="${step===1?"go":"done"}:${o.id}"><i>›</i><span>${step===1?"Glisse : je pars":"Glisse : livrée et payée"}</span></div><small class="xsn">${step===1?"Le client est prévenu et te suit en direct.":"L'argent s'ajoute à ta caisse."}</small>`}
 ${mine.length>1?`<div class="lbl" style="margin-left:18px">Ensuite</div>${mine.slice(1).map(x=>`<div class="xnext"><span class="hc">#${x.n}</span><span>${esc((x.addr||"").split(",")[0])}</span><em>${x.ready?"Prête":"En cuisine"}</em></div>`).join("")}`:""}${xFreeV()}`}
function xCaiV(){const me=xme();const d=R.orders.filter(o=>o.drv===me.id&&o.st==="done").sort((a,b)=>b.tDone-a.tDone);const cash=d.filter(o=>o.pay==="cash").reduce((a,o)=>a+o.total,0),card=d.filter(o=>o.pay!=="cash").reduce((a,o)=>a+o.total,0);
 return `<div class="xdh">${xav(me,44)}<div><b>Ma caisse</b><small>Ce soir · ${d.length} course${d.length>1?"s":""}</small></div><button class="xme press" data-xmenu="1">⋯</button></div>
 <div class="xcash big"><span>💶</span><div><small>Espèces à rendre au resto</small><b>${eur(cash)}</b></div></div>
 <div class="xcash" style="margin:10px 16px 0;background:#29253c;color:#FFF0C9"><span>💳</span><div><small style="color:rgba(255,240,201,.6)">Payé par carte (terminal)</small><b style="font-size:22px">${eur(card)}</b></div></div>
 <div class="lbl" style="margin-left:18px">Mes courses</div>${d.length?d.map(o=>`<div class="xnext"><span class="hc">#${o.n}</span><span>${xhm(o.tDone)} · ${esc((o.addr||"").split(",")[0])}</span><em>${o.pay==="cash"?"💶":"💳"} ${eur(o.total)}</em></div>`).join(""):`<div class="xempty d"><b>Pas encore de course livrée</b></div>`}`}
function xProb(id){openSheet(`<div class="pd" style="padding-top:14px"><h2 class="h">Un souci ?</h2><p>Le resto le voit tout de suite sur la commande.</p></div><div class="xsl2">${["Le client ne répond pas","Je ne trouve pas l'adresse","Il manque un produit","Le client refuse de payer","Problème de scooter"].map(w=>`<button class="cta g" data-xprobw="${id}|${w}">${w}</button>`).join("")}</div>`)}

/* ---------- annonces ---------- */
function xDeals(pid){const p=PX[pid];const L=[["off",1,"💸","−1 €",eur(p.p-1)+" au lieu de "+eur(p.p)],["off",2,"💸","−2 €",eur(p.p-2)+" au lieu de "+eur(p.p)],["pct",30,"🔥","−30 %",eur(p.p*.7)]];if(!p.can)L.push(["can",0,"🥤","+ Canette","offerte avec"]);if(p.cat==="burgers")L.push(["half2",0,"✌️","2e à −50 %","sur le 2e burger"]);return L.filter(x=>!(x[0]==="off"&&p.p-x[1]<1))}
function xAnnTitle(){if(AN.cv)return "Livraison offerte · "+AN.cv;const p=PX[AN.pid];return AN.k==="can"?p.name+" + canette offerte":AN.k==="pct"?p.name+" à −"+AN.v+" %":AN.k==="half2"?"2e burger à −50 %":p.name+" à "+eur(p.p-AN.v)}
function xAnnSub(){if(AN.cv)return "Commandez maintenant, un livreur part vers votre quartier";const p=PX[AN.pid],s=R.stock[AN.pid];return (s>0&&s<=3?"Plus que "+s+" ce soir. ":"")+(AN.k==="can"?"Une canette au choix offerte avec":AN.k==="half2"?"Sur le moins cher des deux":p.d)}
function xAnnV(){const now=Date.now(),act=R.offers.filter(o=>o.until>now).sort((a,b)=>b.t-a.t),cv=R.cfg.convoi&&R.cfg.convoi.until>now?R.cfg.convoi:null;
 if(AN.s===1){const low=P.filter(p=>p.cat!=="boissons"&&R.stock[p.id]>0&&R.stock[p.id]<=3);const big=P.filter(p=>p.cat!=="boissons").sort((a,b)=>(R.stock[b.id]||0)-(R.stock[a.id]||0))[0];
  const idea=low[0]?[low[0],"Plus que "+R.stock[low[0].id]+" "+low[0].name,"Les écouler avant 2 h ?"]:big?[big,"Beaucoup de "+big.name,"Une offre pour faire tourner le stock ?"]:null;
  return xHead("Annonces")+`
  ${act.length||cv?`<div class="lbl">En ligne maintenant</div>${cv?`<div class="xon"><span class="xone">🛵</span><div><b>Convoi · ${esc(cv.label.split(",")[0])}</b><small>Encore ${left(cv.until)}</small></div><button data-noconvoi="1">Arrêter</button></div>`:""}${act.map(o=>`<div class="xon"><img src="${o.pid?PX[o.pid].img:"img/logo-icon.png"}" alt=""><div><b>${esc(o.title)}</b><small>Encore ${left(o.until)}</small></div><button data-unpub="${o.id}">Retirer</button></div>`).join("")}`:""}
  <div class="xcta"><span>📣</span><div><b>Nouvelle annonce</b><small>3 taps, en direct chez tous les clients</small></div></div>
  <div class="xsteps"><i class="on"></i><i></i></div><p class="xq">Sur quoi ?</p>
  ${idea?`<button class="xidea press" data-xpick="${idea[0].id}"><img src="${idea[0].img}" alt=""><div><b>${esc(idea[1])}</b><small>${idea[2]}</small></div><span>Go</span></button>`:""}
  ${CATS.map(([k,l])=>`<div class="lbl">${l}</div><div class="xgrid">${P.filter(p=>p.cat===k).map(p=>{const s=R.stock[p.id]||0;return `<button class="press ${s<=0?"out":""}" data-xpick="${p.id}">${s>0&&s<=3?`<span class="lo">Plus que ${s}</span>`:s<=0?`<span class="lo k">Épuisé</span>`:""}<img src="${p.img}" alt=""><b>${p.name.replace(/^(Le|La) /,"")}</b><small>${eur(p.p)}</small></button>`}).join("")}</div>`).join("")}
  <div class="lbl">Ou bien</div><button class="xcvb press" data-xpick="convoi"><span>🛵</span><div><b>Livraison offerte dans un quartier</b><small>Le convoi de nuit : 5 à 15 min, le quartier est prévenu</small></div></button>`}
 const prev=AN.cv!==null?"":`<div class="xprev"><small>Offre flash de l'équipe</small><div class="hc">${esc(xAnnTitle())}</div><p>${esc(xAnnSub())}</p><span class="cd">⏱ Encore ${AN.dur>=360?"toute la nuit":left(now+AN.dur*60000)}</span><img src="${PX[AN.pid].img}" alt=""></div>`;
 return `<div class="xhd"><button class="xback press" data-xback="1">‹</button><h1 class="h" style="font-size:22px">${AN.cv!==null?"Convoi de nuit":esc(PX[AN.pid].name)}</h1></div><div class="xsteps"><i class="on"></i><i class="on"></i></div>
 ${AN.cv!==null?`<p class="xq">Vers quel quartier ?</p><div class="xseg w">${XQUART.map(q=>`<button class="${AN.cv===q[0]?"on":""}" data-xq="${q[0]}">${q[0]}</button>`).join("")}</div>
 <p class="xq">Pendant</p><div class="xdur">${[5,10,15].map(v=>`<button class="${AN.cvd===v?"on":""}" data-xcvd="${v}">${v} min</button>`).join("")}</div>
 <div class="xprev cv"><small>Convoi de nuit</small><div class="hc">Livraison offerte<br>${esc(AN.cv||"…")}</div><p>Un livreur part vers votre quartier. Commandez maintenant.</p><span class="cd">⏱ ${AN.cvd} min</span><em>🛵</em></div>`
 :`<p class="xq">Quelle offre ?</p><div class="xdeal">${xDeals(AN.pid).map(([k,v,e,t,s])=>`<button class="press ${AN.k===k&&(k!=="off"||AN.v===v)?"on":""}" data-xdeal="${k}:${v}"><span>${e}</span><b>${t}</b><small>${s}</small></button>`).join("")}</div>
 <p class="xq">Pendant</p><div class="xdur">${[[30,"30 min"],[60,"1 h"],[120,"2 h"],[360,"Toute la nuit"]].map(([v,l])=>`<button class="${AN.dur===v?"on":""}" data-xdur="${v}">${l}</button>`).join("")}</div>
 <p class="xq">Ce que verront les clients</p>${prev}`}
 <p class="xfoot" style="margin-top:12px">Les clients la voient en haut de leur accueil. Pas de notification : on les garde pour les commandes.</p>
 <div class="xsl2"><button class="cta" data-xpub="1" ${AN.cv===""?"disabled":""}>📣 Publier maintenant</button></div>`}
function xPublish(){const now=Date.now();
 if(AN.cv!==null){const q=XQUART.find(x=>x[0]===AN.cv);if(!q)return toast("Choisis un quartier","","🛵");xcfg({convoi:{lat:q[1],lng:q[2],label:q[0]+", Albi",until:now+AN.cvd*60000}});toast("Convoi lancé",q[0]+" est prévenu","🛵")}
 else{const title=xAnnTitle();put("offers","f"+now.toString(36),{pid:AN.pid,k:AN.k,v:AN.v,title,sub:xAnnSub(),t:now,until:now+AN.dur*60000});toast("Annonce publiée","Elle apparaît en haut de l'accueil des clients","📣")}
 AN={s:1,pid:null,cv:null,k:"pct",v:30,dur:60,cvd:10,notif:0};haptic();render();$("#p-ann").scrollTop=0}

/* ---------- stock ---------- */
function xStkV(){return xHead("Stock",`<button class="xpill press" style="background:var(--n3)" data-xst0="1">↺ Début de soirée</button>`)+`
 <button class="xnot" data-auto="1" style="margin-top:12px"><span>🤖</span><div><b>Offre auto quand il en reste 2</b><small>${R.cfg.auto?"−"+(R.cfg.cut||2)+" €, publiée toute seule":"Désactivée"}</small></div><i class="xtg ${R.cfg.auto?"on":""}"></i></button>
 ${R.cfg.auto?`<div class="xdur" style="margin:8px 16px 0">${[1,2,3].map(v=>`<button data-cut="${v}" class="${(R.cfg.cut||2)===v?"on":""}">−${v} €</button>`).join("")}</div>`:""}
 ${CATS.map(([k,l])=>`<div class="lbl">${l}</div><div class="xsg">${P.filter(p=>p.cat===k).map(p=>{const s=R.stock[p.id]||0,auto=R.cfg.auto&&p.cat!=="boissons"&&s>0&&s<=2;return `<div class="${s<=0?"out":auto?"low":""}">${s<=0?`<span class="fl k">Épuisé · caché</span>`:auto?`<span class="fl">Offre auto en ligne</span>`:""}<img src="${p.img}" alt=""><b>${p.name}</b><div class="xq2"><button class="press" data-st="${p.id}:-1">−</button><em>${s}</em><button class="press" data-st="${p.id}:1">+</button></div></div>`}).join("")}</div>`).join("")}
 <p class="xfoot">Le stock baisse tout seul à chaque commande. À 0, le produit est caché aux clients.</p>`}

/* ---------- livreurs (patron) ---------- */
function xLivV(){const drs=xteam().filter(m=>m.role==="drv");
 return xHead("Livreurs")+`<div class="map" id="lmap" style="margin:12px 16px 0;width:auto;height:220px;border-radius:18px"></div>
 ${drs.map(m=>{const act=R.orders.filter(o=>o.drv===m.id&&(o.st==="cook"||o.st==="road")),done=R.orders.filter(o=>o.drv===m.id&&o.st==="done"),cash=done.filter(o=>o.pay==="cash").reduce((a,o)=>a+o.total,0),du=xduty(m.id);
  return `<div class="xlv">${xav(m,46)}<div class="t"><b>${esc(m.name)}</b><small>${du==="on"?(act.length?act.map(o=>"#"+o.n+(o.st==="road"?" en route":" en attente")).join(", "):"Libre, dispo"):du==="pause"?"En pause":"Hors service"}</small></div><span class="xst ${du}">${du==="on"?"En service":du==="pause"?"Pause":"Off"}</span><div class="c"><b>${eur(cash)}</b><small>${done.length} course${done.length>1?"s":""}</small></div></div>`}).join("")}
 <p class="xfoot">Chaque livreur se connecte avec son profil et son code. Tu en ajoutes dans Soirée › Équipe.</p>`}

/* ---------- soirée ---------- */
function xNuitV(){const A=xlive(),D=A.filter(o=>o.st==="done");const ca=A.reduce((a,o)=>a+o.total,0);const avg=D.length?Math.round(D.reduce((a,o)=>a+((o.tDone||o.t)-o.t),0)/D.length/60000):0;
 const cnt={};A.forEach(o=>o.lines.forEach(l=>{if(PX[l.id].cat==="burgers")cnt[l.id]=(cnt[l.id]||0)+l.q}));const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
 const H=[22,23,0,1,2,3],hc=H.map(h=>A.filter(o=>new Date(o.t).getHours()===h).length),mx=Math.max(1,...hc);
 const drs=xteam().filter(m=>m.role==="drv");const card=D.filter(o=>o.pay!=="cash").reduce((a,o)=>a+o.total,0);
 const pz=R.cfg.pause>Date.now();
 return xHead("Ce soir")+`<div class="xkp"><div><small>Chiffre</small><b>${Math.round(ca)} €</b></div><div><small>Commandes</small><b>${A.length}</b></div><div><small>Temps moyen</small><b>${avg?avg+" min":"—"}</b></div><div><small>Top burger</small><b class="s">${top?PX[top[0]].name.replace(/^(Le|La) /,"")+" ×"+top[1]:"—"}</b></div></div>
 <div class="xcard xch"><small>Commandes par heure</small><div class="xbars">${hc.map((v,i)=>`<i class="${v===mx&&v?"t":""}" style="height:${Math.max(6,v/mx*100)}%"></i>`).join("")}</div><div class="xbl">${H.map(h=>`<span>${h}h</span>`).join("")}</div></div>
 <div class="lbl">Caisse à récupérer</div><div class="xcard">${drs.map(m=>{const c=D.filter(o=>o.drv===m.id&&o.pay==="cash");return `<div class="xcr">${xav(m,38)}<div><b>${esc(m.name)}</b><small>${(n=>n+" course"+(n>1?"s":""))(D.filter(o=>o.drv===m.id).length)} · espèces</small></div><em>${eur(c.reduce((a,o)=>a+o.total,0))}</em></div>`}).join("")}<div class="xcr">${xav({e:"💳",c:"var(--n3)"},38)}<div><b>Carte (terminal)</b><small>${D.filter(o=>o.pay!=="cash").length} paiements</small></div><em>${eur(card)}</em></div></div>
 <div class="lbl">Nouveaux clients</div>
 <div class="xcard xqr"><img src="img/qr.svg" alt="QR code de l'appli"><div><b>Le client n'a pas l'appli ?</b><small>Il scanne ce QR (sacs, flyers, comptoir, story Insta) : l'appli s'installe en 3 gestes. S'il appelle, saisis sa commande dans Commandes › Commande au téléphone.</small><button class="xpill press" style="background:var(--ink);color:#fff;margin-top:8px" data-xshare="1">↗ Partager le lien</button></div></div>
 <div class="lbl">Le service</div>
 <button class="xnot" data-xopen="1"><span>${R.cfg.closed?"🔒":"🟢"}</span><div><b>${R.cfg.closed?"Service fermé":"Service ouvert"}</b><small>${R.cfg.closed?"Les clients ne peuvent pas commander":"Les clients commandent normalement"}</small></div><i class="xtg ${R.cfg.closed?"":"on"}"></i></button>
 <button class="xnot" data-xpause="1"><span>⏸</span><div><b>${pz?"Commandes en pause · "+left(R.cfg.pause):"Trop de monde ? Pause 15 min"}</b><small>${pz?"Touche pour reprendre":"Les clients voient « on revient dans 15 min »"}</small></div><i class="xtg ${pz?"on":""}"></i></button>
 <div class="xcard" style="padding:12px 14px"><b style="font-size:14px">Délai annoncé aux clients</b><div class="xdur" style="margin-top:8px">${[15,25,35,45].map(v=>`<button data-xdelay="${v}" class="${(R.cfg.delay||25)===v?"on":""}">${v} min</button>`).join("")}</div></div>
 <div class="lbl">Équipe</div><div class="xcard">${xteam().map(m=>`<div class="xcr">${xav(m,38)}<div><b>${esc(m.name)}</b><small>${XROLE[m.role]} · code ${m.pin}</small></div>${m.role==="drv"?`<button class="xrm" data-xrm="${m.id}">Retirer</button>`:""}</div>`).join("")}
 <div class="xadd"><input id="xnew" placeholder="Prénom du nouveau livreur" maxlength="16"><button class="press" data-xadd="1">Ajouter</button></div></div>
 <div class="xsl2" style="margin-top:14px"><button class="cta g" data-reset="1">↺ Remettre la démo à zéro</button></div>`}

/* ---------- glisser pour confirmer ---------- */
(function(){let S=null;
 document.addEventListener("pointerdown",e=>{const s=e.target.closest&&e.target.closest(".xslide");if(!s)return;const k=s.querySelector("i");const r=s.getBoundingClientRect();S={s,k,x0:e.clientX,max:r.width-k.offsetWidth-12,id:e.pointerId};k.style.transition="none";try{s.setPointerCapture(e.pointerId)}catch(x){}},true);
 document.addEventListener("pointermove",e=>{if(!S)return;const dx=Math.max(0,Math.min(S.max,e.clientX-S.x0));S.k.style.transform=`translateX(${dx}px)`;S.s.style.setProperty("--p",dx/S.max)},true);
 const end=e=>{if(!S)return;const dx=Math.max(0,Math.min(S.max,e.clientX-S.x0)),s=S.s,k=S.k;S=null;k.style.transition="";if(dx>=s.getBoundingClientRect().width*.62-k.offsetWidth){k.style.transform=`translateX(${s.getBoundingClientRect().width-k.offsetWidth-12}px)`;haptic();const[a,id]=s.dataset.xslide.split(":");setTimeout(()=>xSlideDo(a,id),180)}else{k.style.transform="";s.style.setProperty("--p",0)}};
 document.addEventListener("pointerup",end,true);document.addEventListener("pointercancel",end,true)})();
function xSlideDo(a,id){const o=R.orders.find(x=>x.id===id);if(!o)return;
 if(a==="go"){put("orders",id,{st:"road",tRoad:Date.now(),drv:o.drv||U.me,drvName:(xmem(o.drv||U.me)||{}).name||""});setTimeout(()=>pushNotify(id),800);toast("Bonne route","Le client te suit en direct","🛵")}
 else{put("orders",id,{st:"done",tDone:Date.now(),paid:1});setTimeout(()=>pushNotify(id),800);toast("Livrée !",o.pay==="cash"?eur(o.total)+" dans ta caisse":"Payée par carte","✓")}}

/* ---------- clics ---------- */
document.addEventListener("click",e=>{const t=e.target.closest("[data-xwho],[data-xk],[data-xmenu],[data-xout],[data-xduty],[data-xseg],[data-xord],[data-xacc],[data-xref],[data-xrefw],[data-xready],[data-xgo],[data-xdone],[data-xas],[data-xchk],[data-xplus],[data-xprob],[data-xprobw],[data-xpick],[data-xback],[data-xdeal],[data-xdur],[data-xq],[data-xcvd],[data-xnotif],[data-xpub],[data-xst0],[data-xopen],[data-xpause],[data-xdelay],[data-xrm],[data-xadd],[data-xtake],[data-xtakeok]");if(!t)return;const d=t.dataset;
 if(d.xtake){xTakeSheet(d.xtake);return}
 if(d.xtakeok){xTake(d.xtakeok);return}
 if(d.xwho!==undefined){XWHO=d.xwho||null;XPIN="";render();return}
 if(d.xk!==undefined){xKey(d.xk);return}
 if(d.xmenu){xMenu();return}
 if(d.xout){closeSheet();const m=xme();U.me=null;saveU();swMe("");U.ptab="login";if(m&&m.role==="drv"&&xduty(m.id)!=="off"){}pgo("login");return}
 if(d.xduty){const du=Object.assign({},R.cfg.duty||{});du[U.me]=d.xduty;xcfg({duty:du});closeSheet();toast(d.xduty==="on"?"En service":d.xduty==="pause"?"En pause":"Service terminé",d.xduty==="on"?"Tu reçois les courses":"Tu ne reçois plus de course","🛵");if(d.xduty==="off"){U.me=null;saveU();swMe("");pgo("login")}return}
 if(d.xseg){XSEG=d.xseg;render();return}
 if(d.xord){xOrdSheet(d.xord);return}
 if(d.xacc){closeSheet();xAccept(d.xacc);return}
 if(d.xref){xRefuse(d.xref);return}
 if(d.xrefw){const[id,w]=d.xrefw.split("|");const o=R.orders.find(x=>x.id===id);if(o){const inc={};o.lines.forEach(l=>inc[l.id]=(inc[l.id]||0)+l.q);stockAdd(inc);put("orders",id,{st:"x",why:w,tX:Date.now()});setTimeout(()=>pushNotify(id),800)}closeSheet();toast("Commande refusée","Le client est prévenu","✕");return}
 if(d.xready){closeSheet();xReady(d.xready);return}
 if(d.xgo){closeSheet();xSlideDo("go",d.xgo);return}
 if(d.xdone){closeSheet();xSlideDo("done",d.xdone);return}
 if(d.xas){const[id,mid]=d.xas.split(":");const m=mid==="auto"?xAutoDrv():xmem(mid);if(!m)return toast("Aucun livreur en service","","🛵");const o=R.orders.find(x=>x.id===id);put("orders",id,{drv:m.id,drvName:m.name});if(o&&o.ready)xDm(m.id,"Course prête · n° "+o.n,(o.addr||"").split(",")[0]+" · "+eur(o.total));xOrdSheet(id);return}
 if(d.xchk){const[id,i]=d.xchk.split(":");const o=R.orders.find(x=>x.id===id);if(!o)return;let c=(o.chk||[]).slice();c=c.includes(+i)?c.filter(x=>x!==+i):c.concat(+i);put("orders",id,{chk:c});haptic();xOrdSheet(id);return}
 if(d.xplus){const o=R.orders.find(x=>x.id===d.xplus);if(o){put("orders",o.id,{eta:(o.eta||25)+10});toast("+10 min","Le client voit la nouvelle heure","⏱")}closeSheet();return}
 if(d.xprob){xProb(d.xprob);return}
 if(d.xprobw){const[id,w]=d.xprobw.split("|");put("orders",id,{prob:w});closeSheet();toast("Le resto est prévenu",w,"⚠️");return}
 if(d.xpick){if(d.xpick==="convoi"){AN.cv=""}else{AN.cv=null;AN.pid=d.xpick;const dl=xDeals(AN.pid);if(!dl.some(x=>x[0]===AN.k&&(x[0]!=="off"||x[1]===AN.v))){AN.k=dl[0][0];AN.v=dl[0][1]}}AN.s=2;render();$("#p-ann").scrollTop=0;return}
 if(d.xback){AN.s=1;AN.cv=null;render();return}
 if(d.xdeal){const[k,v]=d.xdeal.split(":");AN.k=k;AN.v=+v;render();return}
 if(d.xdur){AN.dur=+d.xdur;render();return}
 if(d.xq){AN.cv=d.xq;render();return}
 if(d.xcvd){AN.cvd=+d.xcvd;render();return}
 if(d.xnotif){AN.notif=!AN.notif;render();return}
 if(d.xpub){xPublish();return}
 if(d.xst0){put("state","stock",Object.assign({},XSTOCK0));toast("Stock de début de soirée","Tout est remis au plein","↺");return}
 if(d.xopen){xcfg({closed:!R.cfg.closed});return}
 if(d.xpause){xcfg({pause:R.cfg.pause>Date.now()?0:Date.now()+15*60000});return}
 if(d.xdelay){xcfg({delay:+d.xdelay});return}
 if(d.xrm){xcfg({team:xteam().filter(m=>m.id!==d.xrm)});return}
 if(d.xadd){const n=($("#xnew").value||"").trim();if(!n)return $("#xnew").focus();const C=["#E3F6EA","#FFE9C7","#FFE3DB","#E6F0FF","#F3E8D6"];const pin=String(1000+Math.floor(Math.random()*9000));const m={id:"d"+Date.now().toString(36),name:n.slice(0,16),role:"drv",pin,e:"🛵",c:C[xteam().length%C.length]};xcfg({team:xteam().concat(m)});$("#xnew").value="";toast(n+" ajouté","Son code : "+pin,"🛵");return}
});
