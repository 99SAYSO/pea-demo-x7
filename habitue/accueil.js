/* Habitué · accueil v2 : animations et interactions */
(function () {
const H = window.HB, $ = s => document.querySelector(s), reduit = matchMedia("(prefers-reduced-motion: reduce)").matches, MOB = matchMedia("(max-width:768px)").matches;
const shops = H.modeles.map(m => H.shop(H.depuis(m)));
const card = (i, n) => carteHTML(shops[i], n);
const icoSVG = (k, bg) => `<svg viewBox="0 0 100 100" style="color:${bg}">${H.icones[k].g}</svg>`;
if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

/* ---------- Héros : mot qui tourne ---------- */
const mots = ["revenir.", "craquer.", "sourire.", "rester."];
let mi = 0;
const rot = $("#rot");
const split = w => w.split("").map(c => `<span>${c}</span>`).join("");
rot.innerHTML = split(mots[0]);
if (window.gsap && !reduit) {
  gsap.from("#h1", { y: 40, opacity: 0, duration: 1, ease: "expo.out" });
  gsap.from(".hx .lead, .hx .cta, .hx .checks", { y: 30, opacity: 0, duration: .9, stagger: .1, delay: .25, ease: "expo.out" });
  setInterval(() => {
    gsap.to("#rot span", { yPercent: -110, opacity: 0, rotate: -8, duration: .35, stagger: .03, ease: "power2.in", onComplete: () => {
      mi = (mi + 1) % mots.length; rot.innerHTML = split(mots[mi]);
      gsap.from("#rot span", { yPercent: 110, opacity: 0, rotate: 8, duration: .6, stagger: .035, ease: "back.out(2)" });
    } });
  }, 2800);
}

/* ---------- Héros : mascotte, cartes qui flottent, bulles ---------- */
const stage = $("#stage"), chips = $("#chips");
const orbs = [["#o1", 0, 5, { l: "-6%", t: "4%", r: -14, ry: 18 }], ["#o2", 2, 6, { l: "62%", t: "-2%", r: 12, ry: -22 }], ["#o3", 6, 4, { l: "58%", t: "56%", r: -8, ry: -16 }]];
orbs.forEach(([s, i, n, p]) => { const el = $(s); el.innerHTML = card(i, n); el.style.left = p.l; el.style.top = p.t; el.dataset.r = p.r; el.dataset.ry = p.ry; });
let mx = 0, my = 0;
addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
let t0 = performance.now();
(function anim(t) {
  const s = (t - t0) / 1000;
  orbs.forEach(([sel], k) => {
    const el = $(sel), r = +el.dataset.r, ry = +el.dataset.ry, d = 26 + k * 14;
    el.style.transform = `translate(${mx * d}px,${my * d + Math.sin(s * 1.1 + k * 2) * 12}px) rotateZ(${r + Math.sin(s * .8 + k) * 3}deg) rotateY(${ry + mx * 20}deg) rotateX(${8 - my * 16}deg)`;
  });
  if (!reduit) requestAnimationFrame(anim);
})(t0);

const notifs = [
  { s: 0, t: "Mie Mie", m: "Tampon ajouté · 5/8", p: "+1" },
  { s: 7, t: "Lido", m: "Ta glace est offerte !", p: "OFFERT", tom: 1 },
  { s: 2, t: "Rush", m: "Tu passes dans le coin ? Frites offertes", p: "Près de toi" },
  { s: 4, t: "Cran", m: "Ça fait 30 jours, on se revoit ?", p: "Relance" },
  { s: 3, t: "Bise", m: "Joyeux anniversaire, pose offerte 🎂", p: "Cadeau", tom: 1 },
  { s: 9, t: "Nori", m: "Lucie t'a parrainé : +1 tampon", p: "+1" }
];
const chipHTML = (o) => { const L = shops[o.s].loyalty; return `<div class="chp"><span class="ic" style="background:${L.ink}">${icoSVG(H.modeles[o.s].icone, L.bg)}</span><span><b>${o.t}</b><small>${o.m}</small></span><span class="pl${o.tom ? " t" : ""}">${o.p}</span></div>`; };
let ni = 0;
let lastChip = 0;
function pushChip(o) {
  /* jamais plus de 3 notifications : les plus anciennes s'en vont une à une (glissent, rétrécissent, la pile se resserre) */
  const now = performance.now(); if (o && now - lastChip < 220) return; lastChip = now;
  chips.insertAdjacentHTML("beforeend", chipHTML(o || notifs[ni++ % notifs.length]));
  const last = chips.lastElementChild;
  if (window.gsap) gsap.from(last, { y: 40, opacity: 0, scale: .9, duration: .6, ease: "back.out(1.6)" });
  const live = [...chips.children].filter(c => !c.dataset.out);
  live.slice(0, Math.max(0, live.length - 3)).forEach((f, i) => {
    f.dataset.out = 1;
    if (!window.gsap) { f.remove(); return; }
    gsap.timeline({ delay: i * .06, onComplete: () => f.remove() })
      .to(f, { x: -24, y: -10, scale: .86, opacity: 0, filter: "blur(4px)", duration: .32, ease: "power2.in" })
      .to(f, { height: 0, marginTop: -8, paddingTop: 0, paddingBottom: 0, duration: .28, ease: "power2.inOut" }, "-=.08");
  });
}
pushChip(); setTimeout(pushChip, 700); setTimeout(pushChip, 1400);
setInterval(() => { if (!document.hidden) pushChip(); }, 2600);

function sparks(x, y, n) {
  for (let i = 0; i < (n || 10); i++) {
    const s = document.createElement("span"); s.className = "spark"; s.innerHTML = H.doodles.etoile.replace('stroke-width="5"', 'stroke-width="9"');
    s.style.left = x + "px"; s.style.top = y + "px"; s.style.position = "fixed"; document.body.appendChild(s);
    const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 90;
    s.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d - 11}px,${Math.sin(a) * d - 11}px) scale(1) rotate(${Math.random() * 180}deg)`, opacity: 0 }], { duration: 800 + Math.random() * 300, easing: "cubic-bezier(.2,.8,.3,1)" }).onfinish = () => s.remove();
  }
}
const masc = HBmascotte($("#masc"), { onTap: () => { const r = $("#masc").getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height * .3, 12); pushChip({ s: 1, t: "Orbite", m: "Merci, à demain ! 😉", p: "+1" }); } });
HBmascotte($("#masc2"), { onTap: () => { const r = $("#masc2").getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 2, 10); } });

/* ---------- Bandeaux ---------- */
const m1 = ["Boulangeries", "Cafés", "Snacks", "Barbiers", "Ongleries", "Pizzerias", "Fleuristes", "Bars", "Épiceries"];
const m2 = ["1 scan", "0 appli", "+1 tampon", "le 10e offert", "dans leur Wallet", "à ton image"];
$("#mq1").innerHTML = [...m1, ...m1].map(t => `<span>${t}</span>`).join("");
$("#mq2").innerHTML = [...m2, ...m2, ...m2].map(t => `<span>${t}</span>`).join("");

/* ---------- Essaie : la carte à tamponner ---------- */
const peek = $("#peek") ? HBmascotte($("#peek"), { onTap: () => {} }) : null;
const choix = [0, 2, 1, 3, 6, 9];
let ci = 0, n = 3, plein = false;
const big = $("#big");
function drawBig(nouveau) {
  big.innerHTML = card(choix[ci], n);
  if (nouveau) { const c = big.querySelectorAll(".cx-st i")[n - 1]; if (c) c.classList.add("new"); }
  const L = shops[choix[ci]].loyalty;
  $("#cnt").textContent = n >= L.n ? "Carte pleine !" : `${n} / ${L.n} tampons`;
}
$("#styles").innerHTML = choix.map((k, i) => `<button data-s="${i}" class="${i ? "" : "on"}">${H.modeles[k].nom}</button>`).join("");
$("#styles").addEventListener("click", e => { const b = e.target.closest("[data-s]"); if (!b) return; ci = +b.dataset.s; n = Math.min(n, shops[choix[ci]].loyalty.n - 1); plein = false; document.querySelectorAll("#styles button").forEach(x => x.classList.toggle("on", x === b)); drawBig(); });
drawBig();
/* tampon en bois 3D : fait par ChatGPT (3d/tampon.html), on lui envoie la case visée et on pose le tampon à l'impact */
const t3 = $("#tamp3d"); let t3ok = false, t3att = null;
if (t3 && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { t3.src = t3.dataset.src; t3.onload = () => { t3ok = true; t3.classList.add("ok"); }; io.disconnect(); } }, { rootMargin: "400px" });
  io.observe(t3);
}
function cible(i) {
  const c = big.querySelectorAll(".cx-st i")[i], f = t3.getBoundingClientRect();
  const r = c ? c.getBoundingClientRect() : big.getBoundingClientRect();
  return { x: r.left + r.width / 2 - f.left, y: r.top + r.height / 2 - f.top };
}
window.addEventListener("message", e => {
  if (!t3 || e.source !== t3.contentWindow || !e.data || e.data.type !== "hb-impact") return;
  if (t3att) { const f = t3att; t3att = null; f(); }
});
let occupe = false;
$("#tampon").addEventListener("click", e => {
  const L = shops[choix[ci]].loyalty;
  if (occupe) return;
  if (plein) { n = 0; plein = false; drawBig(); $("#tampon").innerHTML = "TAMPON&shy;NER"; $("#cree-la").hidden = true; return; }
  const poser = () => { occupe = false; poserTampon(L); };
  if (t3ok) {
    occupe = true;
    const go = () => {
      const p = cible(n), sh = shops[choix[ci]], full = n + 1 >= L.n;
      t3.contentWindow.postMessage({ type: full ? "hb-recompense" : "hb-tampon", x: p.x, y: p.y, couleur: (sh.loyalty.stampColor || sh.c.ac || "#4A1D08") }, "*");
      t3att = poser; setTimeout(() => { if (t3att === poser) { t3att = null; poser(); } }, 900);
    };
    /* sur téléphone la carte peut être hors de l'écran : on la ramène avant que le tampon tombe */
    const r = big.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight) { big.scrollIntoView({ block: "center", behavior: "smooth" }); setTimeout(go, 450); } else go();
  } else poser();
});
function poserTampon(L) {
  n++; drawBig(true);
  const t = $("#tampon"); t.classList.add("hit"); setTimeout(() => t.classList.remove("hit"), 140);
  big.classList.remove("shake"); void big.offsetWidth; big.classList.add("shake");
  const c = big.querySelectorAll(".cx-st i")[n - 1]; if (c) { const r = c.getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 2, 6); }
  if (navigator.vibrate) navigator.vibrate(18);
  if (peek) peek.wink();
  if (n >= L.n) {
    plein = true; confetti(); $("#tampon").innerHTML = "ENCORE&nbsp;!";
    if (peek) peek.gold(); const cta = $("#cree-la"); cta.href = "creer.html?m=" + H.modeles[choix[ci]].id; cta.hidden = false;
    toast({ s: choix[ci], t: H.modeles[choix[ci]].nom, m: `Bravo, ${L.gift} ! Montre ta carte en caisse.`, p: "OFFERT", tom: 1 });
  }
}
/* inclinaison 3D qui suit la souris */
const tilt = $("#tilt"), tin = tilt.querySelector(".in");
tilt.addEventListener("pointermove", e => { const r = tilt.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; tin.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 14}deg) translateZ(10px)`; });
tilt.addEventListener("pointerleave", () => tin.style.transform = "");

function toast(o) { const el = $("#toast"); el.innerHTML = chipHTML(o); el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 3600); }

/* confettis */
function confetti() {
  if (reduit) return;
  const cv = $("#confetti"), cx = cv.getContext("2d"); cv.width = innerWidth; cv.height = innerHeight;
  const cols = ["#FEB403", "#FF5A36", "#4A1D08", "#F3D9B1", "#FFF6E8"];
  const P = Array.from({ length: 160 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .55, vx: (Math.random() - .5) * 18, vy: -Math.random() * 20 - 8, r: Math.random() * 6 + 4, c: cols[Math.random() * 5 | 0], a: Math.random() * 6, va: (Math.random() - .5) * .4 }));
  let f = 0;
  (function step() {
    cx.clearRect(0, 0, cv.width, cv.height);
    P.forEach(p => { p.vy += .55; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); cx.restore(); });
    if (++f < 150) requestAnimationFrame(step); else cx.clearRect(0, 0, cv.width, cv.height);
  })();
}

/* ---------- Cartes 3D qui tombent au défilement ---------- */
const scene = $("#scene"), steps = document.querySelectorAll("#fall .st"), bars = document.querySelectorAll("#bar b");
scene.innerHTML = [0, 2, 6, 3, 5, 9, 7, 11].map((k, i) => `<div class="fc">${card(k, [4, 3, 7, 2, 5, 6, 3, 8][i])}</div>`).join("");
const fcs = [...scene.children];
function stepAt(p) {
  const k = Math.min(3, Math.floor(p * 4));
  steps.forEach((s, i) => { const on = i === k; s.style.opacity = on ? 1 : 0; s.style.transform = on ? "none" : `translateY(${i < k ? -30 : 30}px)`; s.style.transition = "opacity .5s, transform .6s cubic-bezier(.23,1,.32,1)"; });
  bars.forEach((b, i) => b.style.width = Math.max(0, Math.min(1, p * 4 - i)) * 100 + "%");
}
if (MOB) {
  /* téléphone : carrousel des 4 étapes, une carte sous chaque étape */
  const ex = [[0, 2], [2, 4], [6, 6], [3, 8]], tx = $("#fall .txt");
  steps.forEach((st, i) => st.insertAdjacentHTML("beforeend", `<div class="ill">${card(ex[i][0], ex[i][1])}</div>`));
  tx.insertAdjacentHTML("afterend", `<div class="dots">${[...steps].map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>`);
  const dots = document.querySelectorAll("#fall .dots i");
  tx.addEventListener("scroll", () => { const k = Math.round(tx.scrollLeft / (steps[0].offsetWidth + 12)); dots.forEach((d, i) => d.classList.toggle("on", i === k)); }, { passive: true });
} else if (window.gsap && window.ScrollTrigger && !reduit) {
  const mob = innerWidth < 900;
  fcs.forEach((el, i) => gsap.set(el, { x: (i - 3.5) * (mob ? 60 : 110) + (Math.random() - .5) * 80, y: -innerHeight * (1 + Math.random() * .6), rotateX: 120 + Math.random() * 180, rotateY: (Math.random() - .5) * 300, rotateZ: (Math.random() - .5) * 120, z: Math.random() * 200 }));
  $("#comment").classList.add("colle");
  const tl = gsap.timeline({ scrollTrigger: { trigger: "#comment", start: "top top", end: "bottom bottom", scrub: .8, onUpdate: s => stepAt(s.progress) } });
  fcs.forEach((el, i) => {
    const mid = 3.5, a = (i - mid) * (mob ? 7 : 9);
    tl.to(el, { x: (i - mid) * (mob ? 16 : 34), y: Math.abs(i - mid) * (mob ? 6 : 12) + 40, rotateX: 0, rotateY: 0, rotateZ: a, z: 0, duration: 1, ease: "power3.out" }, i * .14);
  });
  tl.to(fcs, { y: (i) => -30 - i * 2, rotateZ: (i) => (i - 3.5) * (mob ? 10 : 14), x: (i) => (i - 3.5) * (mob ? 26 : 60), duration: .8, ease: "power2.inOut" }, ">+.1");
  tl.to(fcs[fcs.length - 1], { y: -80, scale: 1.15, rotateZ: 0, duration: .5 }, ">");
  stepAt(0);
} else { fcs.forEach((el, i) => el.style.transform = `translateX(${(i - 3.5) * 40}px) rotate(${(i - 3.5) * 8}deg)`); stepAt(.99); }


/* ---------- La carte papier entre dans le téléphone (3d/telephone.html, ChatGPT) ---------- */
(() => {
  const f = $("#tel3d"); if (!f) return;
  const txt = ["Ta carte papier s'envole dans leur téléphone. Elle ne s'oublie plus, elle ne se froisse plus, et elle leur rappelle de revenir.", "Elle devient une vraie carte Google Wallet, rangée à côté de leur carte bancaire.", "À chaque passage, un tampon tombe. Ils le voient en direct.", "Carte pleine : une notification leur dit que c'est offert. Et ils reviennent."];
  let prog = reduit ? 1 : 0, pret = false;
  const send = () => { if (pret) f.contentWindow.postMessage({ type: "hb-progression", p: prog }, "*"); };
  const io2 = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { f.src = f.dataset.src; f.onload = () => { pret = true; send(); }; io2.disconnect(); } }, { rootMargin: "600px" });
  io2.observe(f);
  const t = $("#poche-t"); let k0 = 0;
  const maj = p => { prog = p; send(); const k = p < .35 ? 0 : p < .55 ? 1 : p < .75 ? 2 : 3; if (k !== k0) { k0 = k; t.textContent = txt[k]; } };
  /* défilement collant en CSS (position: sticky) au lieu d'un pin GSAP : Safari décalait le pin et le téléphone restait par-dessus la suite */
  const sec = $("#poche");
  if (MOB && !reduit) {
    /* téléphone : l'animation se joue seule (4,5 s) quand on arrive dessus, un tap la rejoue */
    let t0 = 0, run = false;
    const jouer = () => { if (run) return; run = true; t0 = performance.now(); const pas = n => { const p = Math.min(1, (n - t0) / 4500); maj(p); if (p < 1) requestAnimationFrame(pas); else run = false; }; requestAnimationFrame(pas); };
    new IntersectionObserver(es => { if (es[0].isIntersecting && prog < 1) setTimeout(jouer, 400); }, { threshold: .55 }).observe($(".poche .pscene"));
    $(".poche .pscene").addEventListener("click", () => { prog = 0; jouer(); });
    $(".poche .pscene").style.pointerEvents = "auto";
  } else if (!reduit) {
    sec.classList.add("colle");
    let raf = 0; const lire = () => { raf = 0; const r = sec.getBoundingClientRect(), L = r.height - innerHeight; maj(Math.max(0, Math.min(1, L > 0 ? -r.top / L : 1))); };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(lire); }, { passive: true }); addEventListener("resize", lire); lire();
  } else maj(1);
})();


/* ---------- La rue d'Albi des habitués (3d/rue.html, ChatGPT) ---------- */
(() => {
  const f = $("#rue3d"); if (!f) return; let pret = false, vu = false;
  const play = () => { if (pret) f.contentWindow.postMessage({ type: "hb-rue", play: vu }, "*"); };
  new IntersectionObserver(es => es.forEach(e => {
    vu = e.isIntersecting;
    if (vu && !f.src) { f.src = f.dataset.src; f.onload = () => { pret = true; play(); }; }
    play();
  }), { rootMargin: "200px" }).observe(f);
})();


/* ---------- Finitions brillantes (3d/finitions.html, ChatGPT) ---------- */
(() => {
  const f = $("#fin3d"); if (!f) return;
  const W = [0, 2, 3, 5, 6, 9];
  $("#fin-c").innerHTML = W.map((k, i) => `<button class="chip${i ? "" : " on"}" data-c="${i + 1}">${H.modeles[k].nom}</button>`).join("");
  let fin = "dorure", c = 1, pret = false;
  const send = m => { if (pret) f.contentWindow.postMessage(m, "*"); };
  window.addEventListener("message", e => { if (e.source === f.contentWindow && e.data && e.data.type === "hb-finition-pret") { pret = true; send({ type: "hb-finition", finition: fin, carte: `./cartes/${c}.webp` }); } });
  new IntersectionObserver((es, o) => { if (es.some(x => x.isIntersecting)) { f.src = f.dataset.src + "?c=1"; f.addEventListener("load", () => setTimeout(() => { pret = true; send({ type: "hb-finition", finition: fin }); }, 300), { once: true }); o.disconnect(); } }, { rootMargin: "400px" }).observe(f);
  $("#fin-f").addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (!b) return; fin = b.dataset.f; $("#fin-f").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); send({ type: "hb-finition", finition: fin }); send({ type: "hb-gyro" }); });
  $("#fin-c").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; c = +b.dataset.c; $("#fin-c").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); send({ type: "hb-finition", carte: `./cartes/${c}.webp` }); send({ type: "hb-gyro" }); });
})();

if (window.ScrollTrigger) { let rt = 0, h0 = 0; new ResizeObserver(() => { const h = document.body.scrollHeight; if (Math.abs(h - h0) < 4) return; h0 = h; clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 200); }).observe(document.body); addEventListener("load", () => ScrollTrigger.refresh()); }

/* ---------- Bento ---------- */
$("#fl").innerHTML = card(1, 4);
const lk = $("#lk"), lkn = [notifs[1], notifs[2], notifs[0]];
lk.innerHTML = lkn.map((o, i) => chipHTML(o).replace('class="chp"', `class="chp" style="top:${10 + i * 76}px"`)).join("");
let lki = 0; const lkc = lk.children;
setInterval(() => { if (lki < lkc.length) lkc[lki++].classList.add("on"); else { [...lkc].forEach(c => c.classList.remove("on")); lki = 0; } }, 1300);
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; io.unobserve(e.target);
  const st = document.querySelectorAll("#stars i"); st.forEach((s, i) => setTimeout(() => s.classList.add("on"), 300 + i * 220));
  let v = 4.2; const iv = setInterval(() => { v = Math.min(4.8, v + .05); $("#nb").textContent = v.toFixed(1).replace(".", ","); if (v >= 4.8) clearInterval(iv); }, 70);
}), { threshold: .5 });
io.observe($("#avis"));
if (window.gsap && !reduit) gsap.utils.toArray(".tile").forEach(t => gsap.from(t, { y: 60, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: t, start: "top 88%" } }));

/* ---------- Tarifs ---------- */
/* ---------- Galerie de modèles + kit ---------- */
const qr = t => { try { const q = qrcode(0, "L"); q.addData(t); q.make(); return q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }); } catch (e) { return ""; } };
const QR = qr("https://99sayso.github.io/pea-demo-x7/habitue/");
let gAmb = "Tous", gNom = "", gSel = 0;
$("#g-amb").innerHTML = ["Tous", ...H.ambiances].map(a => `<button class="chip" data-a="${a}">${a}</button>`).join("");
const conf = i => Object.assign(H.depuis(H.modeles[i]), gNom ? { nom: gNom } : {});
function galerie() {
  document.querySelectorAll("#g-amb .chip").forEach(b => b.classList.toggle("on", b.dataset.a === gAmb));
  $("#g-row").innerHTML = H.modeles.map((m, i) => gAmb === "Tous" || m.amb === gAmb ? `<div class="g-it${i === gSel ? " on" : ""}" data-g="${i}">${carteHTML(H.shop(conf(i)), [5, 3, 6, 4, 2, 5, 3, 4, 5, 6, 3, 6, 4, 5, 3, 6][i])}<div class="cap"><span>${m.nom}<small>${m.metier} · ${m.amb}</small></span><a class="go" href="creer.html?m=${m.id}">Choisir</a></div></div>` : "").join("");
  kit();
}
function kit() {
  const c = conf(gSel), S = H.shop(c), L = S.loyalty, nom = c.nom;
  const tit = `font-family:'${L.titleFont}';font-weight:${L.fw};${L.upper ? "text-transform:uppercase;" : ""}${L.italic ? "font-style:italic;" : ""}color:${L.titleColor}`;
  $("#kit-g").innerHTML = `
    <div class="kt"><div class="kt-v">${H.walletHTML(c, 5, "android", QR)}</div><b>La carte dans Google Wallet</b><p>Et la carte web sur iPhone.</p></div>
    <div class="kt"><div class="kt-v"><div class="aff" style="background:${L.bg};color:${L.tx}">${L.art ? `<img src="${L.art.img}" alt="">` : ""}<b style="${tit}">${nom}</b><span>Ta carte de fidélité<br>en 1 scan</span><div class="aff-qr">${QR}</div><small>Pas d'appli à télécharger</small></div></div><b>L'affiche QR à poser en caisse</b><p>Prête à imprimer, en A5 ou A6.</p></div>
    <div class="kt"><div class="kt-v"><div class="sto" style="background:${L.bg};color:${L.tx}"><small>${nom}</small><b style="${tit}">Nouveau !</b><span>Notre carte de fidélité est dans ton téléphone</span>${carteHTML(S, 3)}<em>Lien en bio</em></div></div><b>La story Instagram</b><p>Pour l'annoncer le jour même.</p></div>
    <div class="kt"><div class="kt-v"><div class="scan"><div class="scan-cam"><i></i><span>Scanne la carte du client</span></div><div class="scan-r"><b>Léa</b><small>4 / ${L.n} · ${L.gift}</small><button>+1 tampon</button></div></div></div><b>L'écran de scan pour ton équipe</b><p>Sur n'importe quel téléphone.</p></div>`;
  $("#kit-go").href = "creer.html?m=" + H.modeles[gSel].id + (gNom ? "&nom=" + encodeURIComponent(gNom) : "");
}
$("#g-amb").addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b) { gAmb = b.dataset.a; galerie(); } });
$("#g-nom").addEventListener("input", e => { gNom = e.target.value.trim(); galerie(); });
$("#g-row").addEventListener("click", e => { const it = e.target.closest("[data-g]"); if (!it || e.target.closest("a")) { if (gNom && e.target.closest("a")) e.target.closest("a").href += "&nom=" + encodeURIComponent(gNom); return; } gSel = +it.dataset.g; document.querySelectorAll(".g-it").forEach(x => x.classList.toggle("on", x === it)); kit(); });
galerie();
/* le portefeuille 3D renvoie le modèle choisi */
const W3D = [0, 2, 3, 5, 6, 9]; // ordre des cartes dans 3d/cartes/1..6
addEventListener("message", e => { if (e.data && e.data.type === "hb-modele" && W3D[e.data.i] != null) location.href = "creer.html?m=" + H.modeles[W3D[e.data.i]].id + (gNom ? "&nom=" + encodeURIComponent(gNom) : ""); });
/* le portefeuille 3D (fait par ChatGPT) ne se charge qu'à l'approche */
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { $("#wallet3d").innerHTML = `<iframe src="3d/portefeuille.html?embed=1" title="Portefeuille de cartes en 3D" loading="lazy"></iframe>`; o.disconnect(); } }, { rootMargin: "400px" }).observe($("#wallet3d"));

/* ---------- Simulateur ---------- */
let total = H.prix.base;
function simu() {
  const p = +$("#s-p").value, m = +$("#s-m").value / 100, n = Math.max(1, Math.ceil(total / (p * m)));
  $("#s-pv").textContent = p + " €"; $("#s-mv").textContent = Math.round(m * 100) + " %"; $("#s-n").textContent = n;
  $("#s-t").innerHTML = `passage${n > 1 ? "s" : ""} en plus par mois suffi${n > 1 ? "sent" : "t"} à payer ton abonnement de <b>${H.eur(total)}</b>. Soit ${n <= 4 ? "un seul habitué qui revient une fois de plus par semaine" : `${Math.ceil(n / 4)} habitués qui reviennent une fois de plus par semaine`}.`;
}
["#s-p", "#s-m"].forEach(s => $(s).addEventListener("input", simu));
H.prixWidget($("#prix"), { opts: {}, annuel: false }, et => {
  total = H.total(et.opts, et.annuel).mois; simu();
  try { localStorage.setItem("hb-prix", JSON.stringify(et)); } catch (e) {}
  const b = document.querySelector("#prix [data-t]"); if (b && b.animate) b.animate([{ transform: "scale(1.12)" }, { transform: "none" }], { duration: 300, easing: "cubic-bezier(.2,1.6,.4,1)" });
});
H.apparition();

/* ---------- Téléphone : portefeuille 3D dans le héros, en-tête qui se cache, bouton collant ---------- */
if (MOB) {
  const h3 = $("#hx3d");
  if (h3) setTimeout(() => { h3.innerHTML = `<iframe src="3d/portefeuille.html?embed=1" title="" tabindex="-1"></iframe>`; }, reduit ? 0 : 600);
  let y0 = scrollY, cta = true, fin = false;
  const maj = () => document.body.classList.toggle("mcta-on", !cta && !fin);
  new IntersectionObserver(es => { cta = es[0].isIntersecting; maj(); }).observe($("#hx-cta"));
  const cachent = [...document.querySelectorAll("#tarifs, footer, section:last-of-type, #g-row")], vus = new Set();
  const io3 = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? vus.add(e.target) : vus.delete(e.target)); fin = vus.size > 0; maj(); });
  cachent.forEach(el => io3.observe(el));
  addEventListener("scroll", () => { const y = scrollY; if (Math.abs(y - y0) > 8) { document.body.classList.toggle("nav-off", y > y0 && y > 120); y0 = y; } }, { passive: true });
}
})();
