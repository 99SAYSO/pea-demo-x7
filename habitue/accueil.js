/* Habitué · accueil v2 : animations et interactions */
(function () {
const H = window.HB, $ = s => document.querySelector(s), reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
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
const orbs = [["#o1", 0, 6, { l: "-6%", t: "4%", r: -14, ry: 18 }], ["#o2", 2, 8, { l: "62%", t: "-2%", r: 12, ry: -22 }], ["#o3", 3, 4, { l: "58%", t: "56%", r: -8, ry: -16 }]];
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
  { s: 0, t: "Café Mouette", m: "Tampon ajouté · 7/10", p: "+1" },
  { s: 1, t: "Fournil Lulu", m: "Ta viennoiserie est offerte !", p: "OFFERT", tom: 1 },
  { s: 2, t: "Tacos Cosmos", m: "Tu passes dans le coin ? -10 %", p: "Près de toi" },
  { s: 4, t: "Barbier Bruno", m: "Ça fait 30 jours, on se revoit ?", p: "Relance" },
  { s: 3, t: "Nacre", m: "Joyeux anniversaire, pose offerte 🎂", p: "Cadeau", tom: 1 },
  { s: 5, t: "Fuoco", m: "Lucie t'a parrainé : +1 tampon", p: "+1" }
];
const chipHTML = (o) => { const L = shops[o.s].loyalty; return `<div class="chp"><span class="ic" style="background:${L.ink}">${icoSVG(H.modeles[o.s].icone, L.bg)}</span><span><b>${o.t}</b><small>${o.m}</small></span><span class="pl${o.tom ? " t" : ""}">${o.p}</span></div>`; };
let ni = 0;
function pushChip(o) {
  chips.insertAdjacentHTML("beforeend", chipHTML(o || notifs[ni++ % notifs.length]));
  const all = chips.children, last = all[all.length - 1];
  if (window.gsap) gsap.from(last, { y: 40, opacity: 0, scale: .9, duration: .7, ease: "back.out(1.6)" });
  if (all.length > 3) { const f = all[0]; if (window.gsap) gsap.to(f, { y: -20, opacity: 0, height: 0, marginBottom: -8, duration: .45, ease: "power2.in", onComplete: () => f.remove() }); else f.remove(); }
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
const masc = HBmascotte($("#masc"), { onTap: () => { const r = $("#masc").getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height * .3, 12); pushChip({ s: 0, t: "Café Mouette", m: "Merci, à demain ! 😉", p: "+1" }); } });
HBmascotte($("#masc2"), { onTap: () => { const r = $("#masc2").getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 2, 10); } });

/* ---------- Bandeaux ---------- */
const m1 = ["Boulangeries", "Cafés", "Snacks", "Barbiers", "Ongleries", "Pizzerias", "Fleuristes", "Bars", "Épiceries"];
const m2 = ["1 scan", "0 appli", "+1 tampon", "le 10e offert", "dans leur Wallet", "à ton image"];
$("#mq1").innerHTML = [...m1, ...m1].map(t => `<span>${t}</span>`).join("");
$("#mq2").innerHTML = [...m2, ...m2, ...m2].map(t => `<span>${t}</span>`).join("");

/* ---------- Essaie : la carte à tamponner ---------- */
const choix = [0, 2, 1, 4, 3];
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
$("#tampon").addEventListener("click", e => {
  const L = shops[choix[ci]].loyalty;
  if (plein) { n = 0; plein = false; drawBig(); $("#tampon").innerHTML = "TAMPON&shy;NER"; return; }
  n++; drawBig(true);
  const t = $("#tampon"); t.classList.add("hit"); setTimeout(() => t.classList.remove("hit"), 140);
  big.classList.remove("shake"); void big.offsetWidth; big.classList.add("shake");
  const c = big.querySelectorAll(".cx-st i")[n - 1]; if (c) { const r = c.getBoundingClientRect(); sparks(r.left + r.width / 2, r.top + r.height / 2, 6); }
  if (navigator.vibrate) navigator.vibrate(18);
  if (n >= L.n) {
    plein = true; confetti(); $("#tampon").innerHTML = "ENCORE&nbsp;!";
    toast({ s: choix[ci], t: H.modeles[choix[ci]].nom, m: `Bravo, ${L.gift} ! Montre ta carte en caisse.`, p: "OFFERT", tom: 1 });
  }
});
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
scene.innerHTML = shops.map((s, i) => `<div class="fc">${card(i, [4, 3, 7, 2, 5, 6, 3, 8][i])}</div>`).join("");
const fcs = [...scene.children];
function stepAt(p) {
  const k = Math.min(3, Math.floor(p * 4));
  steps.forEach((s, i) => { const on = i === k; s.style.opacity = on ? 1 : 0; s.style.transform = on ? "none" : `translateY(${i < k ? -30 : 30}px)`; s.style.transition = "opacity .5s, transform .6s cubic-bezier(.23,1,.32,1)"; });
  bars.forEach((b, i) => b.style.width = Math.max(0, Math.min(1, p * 4 - i)) * 100 + "%");
}
if (window.gsap && window.ScrollTrigger && !reduit) {
  const mob = innerWidth < 900;
  fcs.forEach((el, i) => gsap.set(el, { x: (i - 3.5) * (mob ? 60 : 110) + (Math.random() - .5) * 80, y: -innerHeight * (1 + Math.random() * .6), rotateX: 120 + Math.random() * 180, rotateY: (Math.random() - .5) * 300, rotateZ: (Math.random() - .5) * 120, z: Math.random() * 200 }));
  const tl = gsap.timeline({ scrollTrigger: { trigger: "#fall", start: "top top", end: "+=" + (mob ? 1800 : 2400), pin: true, scrub: .8, onUpdate: s => stepAt(s.progress) } });
  fcs.forEach((el, i) => {
    const mid = 3.5, a = (i - mid) * (mob ? 7 : 9);
    tl.to(el, { x: (i - mid) * (mob ? 16 : 34), y: Math.abs(i - mid) * (mob ? 6 : 12) + 40, rotateX: 0, rotateY: 0, rotateZ: a, z: 0, duration: 1, ease: "power3.out" }, i * .14);
  });
  tl.to(fcs, { y: (i) => -30 - i * 2, rotateZ: (i) => (i - 3.5) * (mob ? 10 : 14), x: (i) => (i - 3.5) * (mob ? 26 : 60), duration: .8, ease: "power2.inOut" }, ">+.1");
  tl.to(fcs[fcs.length - 1], { y: -80, scale: 1.15, rotateZ: 0, duration: .5 }, ">");
  stepAt(0);
} else { fcs.forEach((el, i) => el.style.transform = `translateX(${(i - 3.5) * 40}px) rotate(${(i - 3.5) * 8}deg)`); stepAt(.99); }

/* ---------- Bento ---------- */
$("#fl").innerHTML = card(1, 5);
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
H.prixWidget($("#prix"), { opts: { avis: 1, relance: 1 }, annuel: false }, et => {
  try { localStorage.setItem("hb-prix", JSON.stringify(et)); } catch (e) {}
  const b = document.querySelector("#prix [data-t]"); if (b && b.animate) b.animate([{ transform: "scale(1.12)" }, { transform: "none" }], { duration: 300, easing: "cubic-bezier(.2,1.6,.4,1)" });
});
H.apparition();
})();
