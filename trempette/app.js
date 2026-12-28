/* La Trempette : tout ce qui se change facilement est en haut */
const CHOCOS = [
  ['lait', 'Chocolat au lait', '#7f4726'], ['noir', 'Chocolat noir', '#35190f'], ['blanc', 'Chocolat blanc', '#fbf0da'],
  ['rose', 'Rose', '#f7a8c2'], ['framboise', 'Framboise', '#e0245f'], ['rouge', 'Rouge', '#c9101f'], ['orange', 'Orange', '#f0791c'],
  ['jaune', 'Jaune', '#f8cb35'], ['pistache', 'Pistache', '#a3bf5f'], ['bleu', 'Bleu ciel', '#78bbe8'], ['lavande', 'Lavande', '#b096dd'],
];
const COUL = Object.fromEntries(CHOCOS.map(([k, , c]) => [k, c]));
const NOM = Object.fromEntries(CHOCOS.map(([k, n]) => [k, n]));
const PAILLETTES = { or: ['Or', '#f3c04b'], argent: ['Argent', '#dfe3ea'], rose: ['Rose', '#ff8dba'], rouge: ['Rouge', '#e3172f'], bleu: ['Bleu', '#58a9f0'] };
const PRIX = 29, PRIX_COCKTAIL = 4;
// centre des caissettes, en % de la boîte
const PLACES = [[21.1, 27, -4], [49.9, 27, 3], [78.7, 27, -2], [20.2, 64, 4], [49.9, 64, -3], [79.8, 64, 3]];
const IDEES = {
  valentin: { mot: 'LOVE', lc: 'blanc', f: [['framboise', '', '', ''], ['rouge', '', '', ''], ['rose', '', '', ''], ['lait', '', '', ''], ['rouge', 'marbre', 'blanc', ''], ['framboise', 'filets', 'blanc', 'or']], fc: 'framboise' },
  mariage: { mot: 'OUI', lc: 'lait', f: [['blanc', '', '', ''], ['blanc', '', '', ''], ['blanc', '', '', ''], ['blanc', 'filets', 'rose', 'or'], ['rose', 'marbre', 'blanc', ''], ['blanc', 'filets', 'rose', 'or']], fc: 'blanc' },
  anniv: { mot: '30', lc: 'blanc', f: [['bleu', '', '', ''], ['lavande', '', '', ''], ['jaune', 'filets', 'framboise', ''], ['rose', 'marbre', 'blanc', ''], ['orange', '', '', 'or'], ['pistache', 'filets', 'blanc', '']], fc: 'bleu' },
};

const $ = (s) => document.querySelector(s);
const L = 480, H = 612, IMG = {};
const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const vide = () => ({ choco: null, motif: '', motifCoul: 'blanc', paillettes: '' });
const etat = PLACES.map(vide);
const fraises = [];
let choco = 'framboise', outil = 'tremper', lettres = '', partie = 0;

/* ---------- petites aides ---------- */
const lisse = (x) => x * x * (3 - 2 * x), sortie = (x) => 1 - (1 - x) ** 3;
const mix = (a, b, x) => a + (b - a) * x;
const rvb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const attendre = (ms) => new Promise((r) => setTimeout(r, calme ? 0 : ms));
function anime(ms, f) {
  if (calme) { f(1); return Promise.resolve(); }
  return new Promise((ok) => {
    const t0 = performance.now();
    (function pas() { const x = Math.min((performance.now() - t0) / ms, 1); f(x); x < 1 ? requestAnimationFrame(pas) : ok(); })();
  });
}
function toile(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
let tMot;
function dire(t) { const m = $('#mot'); m.textContent = t; m.classList.add('on'); clearTimeout(tMot); tMot = setTimeout(() => m.classList.remove('on'), 2300); }
function hasard(g) { return () => { g = (g * 16807) % 2147483647; return g / 2147483647; }; }

/* ---------- peinture d'une fraise ---------- */
const cache = {};
// une couche neutre teintée par la couleur voulue
function teinte(nom, coul) {
  const k = nom + coul; if (cache[k]) return cache[k];
  const i = IMG[nom], c = toile(i.width, i.height), x = c.getContext('2d');
  x.drawImage(i, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = coul; x.fillRect(0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(i, 0, 0);
  return cache[k] = c;
}
function poudre(p) {
  if (cache['p' + p]) return cache['p' + p];
  const c = toile(L, H), x = c.getContext('2d'), r = hasard(77), [R, V, B] = rvb(PAILLETTES[p][1]);
  for (let i = 0; i < 4600; i++) {
    const l = r(), t = l > .86 ? 1 : l < .3 ? -.45 : (l - .5) * .7, f = (v) => Math.round(t > 0 ? v + (255 - v) * t : v * (1 + t));
    x.fillStyle = `rgba(${f(R)},${f(V)},${f(B)},${.65 + r() * .35})`;
    const s = 1.8 + r() * r() * 6; x.save(); x.translate(r() * L, 100 + r() * (H - 100)); x.rotate(r() * 3); x.fillRect(-s / 2, -s / 2, s, s * .8); x.restore();
  }
  x.fillStyle = '#fff';
  for (let i = 0; i < 34; i++) {
    const s = 6 + r() * 9; x.save(); x.translate(60 + r() * 360, 150 + r() * 380); x.beginPath();
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, d = k % 2 ? s * .2 : s; x.lineTo(Math.cos(a) * d, Math.sin(a) * d); } x.fill(); x.restore();
  }
  x.globalCompositeOperation = 'destination-in'; x.drawImage(IMG.coque, 0, 0);
  return cache['p' + p] = c;
}
const tampon = toile(L, H);
function peindre(i, o = {}) {
  const e = etat[i], x = fraises[i].ctx; x.clearRect(0, 0, L, H);
  if (!e.choco) { x.drawImage(IMG.nue, 0, 0, L, H); return; }
  x.drawImage(teinte('coque', COUL[e.choco]), 0, 0);
  if (e.motif) {
    x.save();
    if (o.motif < 1) { // le décor se trace en diagonale
      const d = o.motif * (L + H); x.beginPath(); x.moveTo(0, 0); x.lineTo(d, 0); x.lineTo(0, d); x.clip();
    }
    x.drawImage(teinte(e.motif, COUL[e.motifCoul]), 0, 0); x.restore();
  }
  if (e.paillettes) { x.globalAlpha = o.poudre ?? 1; x.drawImage(poudre(e.paillettes), 0, 0); x.globalAlpha = 1; }
  const l = lettres[i];
  if (l && l !== ' ') {
    const y = tampon.getContext('2d'), c = COUL[$('#lettrescoul').value]; y.clearRect(0, 0, L, H);
    y.font = '215px Lobster'; y.textAlign = 'center'; y.textBaseline = 'middle'; y.lineJoin = 'round';
    y.lineWidth = 9; y.strokeStyle = y.fillStyle = c; y.strokeText(l, 240, 315); y.fillText(l, 240, 315);
    y.globalCompositeOperation = 'source-atop'; const g = y.createLinearGradient(0, 215, 0, 415); g.addColorStop(0, '#ffffff66'); g.addColorStop(.4, '#ffffff00'); g.addColorStop(1, '#30000a40'); y.fillStyle = g; y.fillRect(0, 0, L, H); y.globalCompositeOperation = 'source-over';
    x.save(); x.shadowColor = '#2a0009a0'; x.shadowBlur = 7; x.shadowOffsetX = 3; x.shadowOffsetY = 7; x.drawImage(tampon, 0, 0); x.restore();
  }
  x.drawImage(IMG.brillance, 0, 0); x.drawImage(IMG.feuilles, 0, 0);
}
function eclats(i) {
  const f = fraises[i]; f.corps.querySelectorAll('.eclat').forEach((n) => n.remove());
  if (!etat[i].paillettes) return;
  [[30, 38], [66, 34], [48, 58], [70, 56], [40, 76]].forEach(([a, b], k) => {
    const s = document.createElement('i'); s.className = 'eclat'; s.style.cssText = `left:${a}%;top:${b}%;animation-delay:${-(k * 1.07 + i * .53) % 2.4}s`; f.corps.append(s);
  });
}

/* ---------- le bol ---------- */
let bolCoul = rvb(COUL[choco]), bolJeton = 0;
function peindreBol() {
  const c = $('#choco'), x = c.getContext('2d'), i = IMG['bol-choco'];
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, 460, 369); x.drawImage(i, 0, 0);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${bolCoul.map(Math.round)})`; x.fillRect(0, 0, 460, 369);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(i, 0, 0);
}
function choisir(k) {
  choco = k; prendre('tremper'); $('#nomchoco').textContent = NOM[k].toLowerCase();
  document.querySelectorAll('#chocos button').forEach((b) => { const on = b.dataset.k === k; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  const de = [...bolCoul], a = rvb(COUL[k]), j = ++bolJeton;
  anime(320, (t) => { if (j !== bolJeton) return; bolCoul = de.map((v, i) => mix(v, a[i], lisse(t))); peindreBol(); });
}
// ce que fait un toucher sur une fraise : tremper, décor ou paillettes
function prendre(o) {
  outil = o; $('#motif').classList.toggle('actif', o === 'motif'); $('#motifcoul').classList.toggle('actif', o === 'motif'); $('#paillettes').classList.toggle('actif', o === 'paillettes');
}

/* ---------- tremper ---------- */
const pose = (f, x, y, s, r = 0) => { f.x = x; f.y = y; f.s = s; f.r = r; f.corps.style.transform = `translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`; };
function main(f, a) { f.gant.style.opacity = a; }
function soulever(i) {
  const f = fraises[i], b = f.el.getBoundingClientRect(); f.el.classList.add('vol'); f.w = b.width; f.h = b.height; f.cx = b.left + b.width / 2; f.cy = b.top + b.height / 2;
}
function bain(f) { // où la fraise touche le chocolat
  const b = $('#bol').getBoundingClientRect(), s = Math.min(b.width * .4 / f.w, 1.02);
  return { s, x: b.left + b.width / 2 - f.cx, y: b.top + b.height * .31 - f.cy - f.h * s / 2 };
}
async function tremper(i, deja) {
  const f = fraises[i]; if (f.occupe) return; f.occupe = true; const p = partie, couleur = choco;
  if (!deja) soulever(i);
  const { s, x, y } = bain(f), x0 = f.x, y0 = f.y, s0 = f.s, r0 = f.r, haut = f.h * s * .22;
  await anime(deja ? 130 : 400, (t) => {
    const k = lisse(t); main(f, Math.max(+f.gant.style.opacity, Math.min(t * 5, 1)));
    pose(f, mix(x0, x, k), mix(y0, y - haut, k) - (deja ? 0 : Math.sin(Math.PI * t) * f.h * .35), mix(s0, s, k), mix(r0, 0, k) + Math.sin(Math.PI * t) * 5);
  });
  const plonge = (d) => { pose(f, x, y + d * f.h * s, s, 0); f.masque.style.clipPath = d > 0 ? `inset(-5% -20% ${d * 100}% -20% round 0 0 50% 50% / 0 0 ${7 * Math.min(d * 6, 1)}% ${7 * Math.min(d * 6, 1)}%)` : ''; };
  const fond = .7;
  await anime(210, (t) => plonge(mix(-.22, fond, t * t)));
  onde();
  if (p === partie) { etat[i] = { ...vide(), choco: couleur }; peindre(i); eclats(i); compter(); }
  await anime(90, () => {});
  await anime(260, (t) => plonge(mix(fond, -.25, sortie(t))));
  f.masque.style.clipPath = ''; gouttes(i, COUL[couleur]);
  const X = f.x, Y = f.y;
  await anime(430, (t) => { const k = lisse(t); pose(f, mix(X, 0, k), mix(Y, 0, k) - Math.sin(Math.PI * t) * f.h * .4, mix(s, 1.06, k), Math.sin(Math.PI * t) * -6); });
  await reposer(f); if (p !== partie) peindre(i);
}
async function reposer(f) {
  const { x, y, s, r } = f, g = +f.gant.style.opacity;
  await anime(170, (t) => { const k = sortie(t); pose(f, mix(x, 0, k), mix(y, 0, k), mix(s, 1, k), mix(r, 0, k)); main(f, g * (1 - t)); });
  f.corps.style.transform = ''; f.x = f.y = f.r = 0; f.s = 1; f.el.classList.remove('vol'); f.occupe = false;
}
function onde() {
  const o = $('.onde'); if (!calme) o.animate([{ transform: 'scale(.5)', opacity: 1 }, { transform: 'scale(1.7)', opacity: 0 }], { duration: 520, easing: 'ease-out' });
}
function gouttes(i, coul) {
  if (calme) return; const b = $('#bol').getBoundingClientRect(), cx = b.left + b.width / 2, bas = b.top + b.height * .31, h = b.height * .35;
  [0, 90, 190].forEach((d, k) => {
    const g = document.createElement('i'), w = b.width * [.05, .035, .025][k]; g.className = 'goutte'; g.style.cssText = `width:${w}px;height:${w * 1.6}px;background:${coul}`; document.body.append(g);
    g.animate([{ transform: `translate(${cx - w / 2}px,${bas - h}px) scale(.3)` }, { transform: `translate(${cx - w / 2}px,${bas - h * .9}px) scale(1)`, offset: .3 }, { transform: `translate(${cx - w / 2}px,${bas}px) scale(.9)` }], { duration: 330, delay: d, fill: 'both', easing: 'ease-in' }).onfinish = () => { g.remove(); onde(); };
  });
}

/* ---------- décorer ---------- */
async function decorer(i, quoi) {
  const f = fraises[i], v = $('#' + quoi).value; if (f.occupe) return;
  if (!etat[i].choco) { if (!v) return tremper(i); await tremper(i); }
  if (f.occupe) return; f.occupe = true; const p = partie;
  if (quoi === 'motif') { etat[i].motif = v; etat[i].motifCoul = $('#motifcoul').value; } else etat[i].paillettes = v;
  if (quoi === 'paillettes' && v) pluie(i, PAILLETTES[v][1]);
  const n = v ? 1 : 0;
  await anime(quoi === 'motif' ? 420 : 520, (t) => {
    if (p !== partie) return;
    peindre(i, { motif: quoi === 'motif' && n ? lisse(t) : 1, poudre: quoi === 'paillettes' ? t : 1 });
    const b = Math.sin(Math.PI * t); f.corps.style.transform = `scale(${1 + b * .05})`;
  });
  f.corps.style.transform = ''; f.occupe = false; if (p === partie) { peindre(i); eclats(i); }
}
function pluie(i, coul) {
  if (calme) return; const b = fraises[i].el.getBoundingClientRect();
  for (let k = 0; k < 26; k++) {
    const g = document.createElement('i'), s = 2 + Math.random() * 4, x = b.left + b.width * (.15 + Math.random() * .7), y = b.top - b.height * .35 * Math.random();
    g.className = 'grain'; g.style.cssText = `width:${s}px;height:${s}px;background:${k % 4 ? coul : '#fff'};box-shadow:0 0 ${s}px ${coul}`; document.body.append(g);
    g.animate([{ transform: `translate(${x}px,${y}px)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(${x + (Math.random() - .5) * 20}px,${b.top + b.height * (.35 + Math.random() * .5)}px) rotate(300deg)`, opacity: 0 }], { duration: 420 + Math.random() * 300, delay: Math.random() * 180, fill: 'both', easing: 'ease-in' }).onfinish = () => g.remove();
  }
}
const toucher = (i) => (outil === 'tremper' ? tremper(i) : decorer(i, outil));

/* ---------- glisser ---------- */
function gestes(i) {
  const f = fraises[i], el = f.el; let d = null;
  el.addEventListener('pointerdown', (e) => {
    if (e.button || f.occupe || d) return; d = { id: e.pointerId, x: e.clientX, y: e.clientY, bouge: false };
    try { el.setPointerCapture(e.pointerId); } catch { /* pointeur déjà parti */ }
  });
  el.addEventListener('pointermove', (e) => {
    if (!d || e.pointerId !== d.id) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.bouge) { if (Math.hypot(dx, dy) < 9) return; d.bouge = true; soulever(i); main(f, 1); }
    const b = $('#bol').getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height * .3;
    const loin = Math.hypot(f.cx + dx - bx, f.cy + dy - by), s = mix(bain(f).s, 1.1, Math.min(Math.max((loin - b.width * .5) / (b.width * 1.2), 0), 1));
    pose(f, dx, dy, s, Math.max(-12, Math.min(12, (e.movementX || 0) * .7)));
    if (Math.abs(f.cx + dx - bx) < b.width * .5 && Math.abs(f.cy + dy - by) < b.height * .62) { d = null; prendre('tremper'); tremper(i, true); }
  });
  const fin = (e) => {
    if (!d || e.pointerId !== d.id) return; const b = d.bouge; d = null;
    if (b) { f.occupe = true; reposer(f); } else if (e.type === 'pointerup') toucher(i);
  };
  el.addEventListener('pointerup', fin); el.addEventListener('pointercancel', fin);
  el.addEventListener('click', (e) => { if (e.detail === 0) toucher(i); }); // clavier
}

/* ---------- compte, prix, panier ---------- */
const total = () => PRIX + ($('#infusion').value ? PRIX_COCKTAIL : 0);
let prixVu = PRIX;
function compter() {
  const n = etat.filter((e) => e.choco).length;
  $('#compte').textContent = n === 6 ? 'Tes 6 fraises sont trempées' : `${n} fraise${n > 1 ? 's' : ''} sur 6 trempée${n > 1 ? 's' : ''}`;
  etat.forEach((e, i) => fraises[i].el.setAttribute('aria-label', `Fraise ${i + 1}, ${e.choco ? NOM[e.choco].toLowerCase() : 'nature'}`));
}
function encaisser() {
  const de = prixVu, a = total(); prixVu = a; $('#prix').textContent = a + ' €';
  if (de !== a) sonner();
  anime(400, (t) => { $('#ecran').textContent = mix(de, a, sortie(t)).toFixed(2).replace('.', ','); });
}
function sonner() { const m = $('#machine'); m.classList.remove('ding'); void m.offsetWidth; m.classList.add('ding'); }
function recommencer() {
  partie++; etat.forEach((_, i) => { etat[i] = vide(); }); lettres = $('#lettres').value = ''; $('#motif').value = $('#paillettes').value = $('#infusion').value = ''; $('#motifcoul').value = $('#lettrescoul').value = 'blanc';
  prendre('tremper'); fraises.forEach((_, i) => { peindre(i); eclats(i); }); compter(); encaisser();
}
function ouvrirPanier() {
  const reste = etat.map((e, i) => (e.choco ? -1 : i)).filter((i) => i >= 0);
  if (reste.length) {
    reste.forEach((i) => { const c = fraises[i].el; c.classList.remove('non'); void c.offsetWidth; c.classList.add('non'); });
    return dire(reste.length === 1 ? 'Il reste une fraise à tremper' : `Il reste ${reste.length} fraises à tremper`);
  }
  sonner();
  const x = $('#photo').getContext('2d'); x.clearRect(0, 0, 1000, 679); x.drawImage(IMG.boite, 0, 0, 1000, 679);
  PLACES.forEach(([a, b, r], i) => { const w = 204, h = w * H / L; x.save(); x.translate(a * 10, b * 6.79); x.rotate(r * Math.PI / 180); x.drawImage(fraises[i].cv, -w / 2, -h / 2, w, h); x.restore(); });
  const n = {}; etat.forEach((e) => { n[e.choco] = (n[e.choco] || 0) + 1; });
  const li = [['Fraises', Object.entries(n).map(([k, v]) => `${v} ${NOM[k].toLowerCase()}`).join(', ')]];
  const deco = [...new Set(etat.flatMap((e) => [e.motif && { filets: 'filets', marbre: 'marbré' }[e.motif], e.paillettes && 'paillettes ' + PAILLETTES[e.paillettes][0].toLowerCase()].filter(Boolean)))];
  if (deco.length) li.push(['Décor', deco.join(', ')]);
  if (lettres.trim()) li.push(['Lettres', lettres]);
  if ($('#infusion').value) li.push(['Cocktail', $('#infusion').value]);
  li.push(['Total', total() + ' €']);
  $('#lignes').replaceChildren(...li.map(([a, b]) => { const l = document.createElement('li'); for (const t of [a, b]) { const s = document.createElement('span'); s.textContent = t; l.append(s); } return l; }));
  $('#titrepanier').textContent = 'Ta boîte est prête'; $('#commander').textContent = 'Commander'; $('#panier').showModal();
}
async function idee(k) {
  const d = IDEES[k]; recommencer(); const p = partie;
  $('#lettrescoul').value = d.lc; choisir(d.fc);
  await Promise.all(d.f.map(async ([c, m, mc, pa], i) => {
    await attendre(i * 170); if (p !== partie || fraises[i].occupe) return; choco = c; await tremper(i); if (p !== partie) return;
    etat[i].motif = m; etat[i].motifCoul = mc || 'blanc'; etat[i].paillettes = pa; if (pa) pluie(i, PAILLETTES[pa][1]);
    await anime(380, (t) => { if (p === partie) peindre(i, { motif: t, poudre: t }); }); eclats(i);
  }));
  if (p !== partie) return; choisir(d.fc);
  for (let n = 1; n <= d.mot.length; n++) { if (p !== partie) return; lettres = $('#lettres').value = d.mot.slice(0, n); peindre(n - 1); await attendre(130); }
}

/* ---------- mise en place ---------- */
async function demarrer() {
  await Promise.all([...['nue', 'coque', 'brillance', 'feuilles', 'filets', 'marbre', 'bol-choco', 'boite', 'gant'].map((n) => new Promise((ok, non) => { const i = new Image(); i.onload = ok; i.onerror = non; i.src = `img/${n}.webp`; IMG[n] = i; })), document.fonts.load('80px Lobster')]);
  $('#chocos').append(...CHOCOS.map(([k, n, c]) => {
    const b = document.createElement('button'); b.type = 'button'; b.dataset.k = k; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', n); b.style.setProperty('--c', c); b.append(document.createElement('i'), n); b.onclick = () => choisir(k); return b;
  }));
  $('#chocos').addEventListener('keydown', (e) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault();
    const n = (CHOCOS.findIndex((c) => c[0] === choco) + d + CHOCOS.length) % CHOCOS.length; choisir(CHOCOS[n][0]); $('#chocos').children[n].focus();
  });
  for (const s of ['#motifcoul', '#lettrescoul']) { $(s).append(...CHOCOS.map(([k, n]) => new Option(n, k))); $(s).value = 'blanc'; }
  $('#paillettes').append(new Option('Sans paillettes', ''), ...Object.entries(PAILLETTES).map(([k, [n]]) => new Option(n, k)));
  PLACES.forEach(([x, y, r], i) => {
    const el = document.createElement('button'), corps = document.createElement('div'), masque = document.createElement('div'), cv = toile(L, H), gant = new Image();
    el.type = 'button'; el.className = 'fraise'; el.style.cssText = `left:${x}%;top:${y}%`; corps.className = 'corps'; gant.className = 'gant'; gant.src = 'img/gant.webp'; gant.alt = ''; masque.style.cssText = 'width:100%;height:100%'; cv.style.rotate = r + 'deg';
    masque.append(cv); corps.append(masque, gant); el.append(corps); $('#boite').append(el);
    fraises.push({ el, corps, masque, cv, ctx: cv.getContext('2d'), gant, x: 0, y: 0, s: 1, r: 0, occupe: false }); gestes(i); peindre(i);
  });
  choisir(choco); compter(); document.body.classList.add('pret');
  for (const [s, o] of [['#motif', 'motif'], ['#motifcoul', 'motif'], ['#paillettes', 'paillettes']]) {
    $(s).addEventListener('pointerdown', () => { if ($(s).value && (o !== 'motif' || $('#motif').value)) prendre(o); });
    $(s).addEventListener('change', () => {
      if (s === '#motifcoul' && !$('#motif').value) $('#motif').value = 'filets';
      prendre(o); dire($('#' + o).value ? 'Touche les fraises à décorer' : 'Touche une fraise pour l’enlever');
    });
  }
  $('#lettres').addEventListener('input', () => {
    lettres = $('#lettres').value.toUpperCase(); fraises.forEach((f, i) => peindre(i));
    if ([...lettres].some((l, i) => l !== ' ' && !etat[i].choco)) dire('Trempe d’abord la fraise pour voir sa lettre');
  });
  $('#lettres').addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });
  $('#lettrescoul').addEventListener('change', () => fraises.forEach((f, i) => peindre(i)));
  $('#infusion').addEventListener('change', encaisser);
  $('#recommencer').onclick = recommencer; $('#ajouter').onclick = ouvrirPanier;
  $('#modifier').onclick = () => $('#panier').close();
  $('#commander').onclick = () => {
    if ($('#commander').textContent !== 'Commander') { $('#panier').close(); recommencer(); return; }
    $('#titrepanier').textContent = 'C’est commandé !'; $('#commander').textContent = 'Refaire une boîte';
  };
  document.querySelectorAll('[data-idee]').forEach((b) => { b.onclick = () => idee(b.dataset.idee); });
  document.addEventListener('contextmenu', (e) => { if (e.target.closest('.fraise')) e.preventDefault(); });
}
demarrer();
