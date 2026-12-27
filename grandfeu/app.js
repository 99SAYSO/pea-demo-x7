import { creeScene, cl, mix, seg, doux, YW, ASSIETTE } from './scene.js';
import { Sim, AJOUTS, fondWok, FOND, RAYON, alea } from './sim.js';
const $ = i => document.getElementById(i), jeu = $('jeu'), FILM = new URLSearchParams(location.search).has('film');
const BACS = [['huile', 'Huile'], ['oignon', 'Oignon, ail'], ['oeuf', 'Œuf'], ['tofu', 'Tofu'], ['nouilles', 'Nouilles'], ['curry', 'Curry'], ['sauce', 'Sauce'], ['pakchoi', 'Pak choï'], ['soja', 'Soja'], ['piment', 'Piment']];
const BASE = ['huile', 'oignon', 'oeuf', 'tofu', 'nouilles', 'curry', 'sauce', 'pakchoi', 'soja'];
const COMMANDES = [
  { n: '07', qui: 'Tatie', plat: 'Nouilles sautées', lieu: 'Cuisine de rue · Malaisie', recette: BASE, dose: 'moins' },
  { n: '08', qui: 'Karim', plat: 'Nouilles qui piquent', lieu: 'Cuisine de rue · Malaisie', recette: [...BASE, 'piment'], dose: 'normale' },
  { n: '09', qui: 'Mamie Lou', plat: 'Wok tofu et légumes', lieu: 'Sans œuf ni curry', recette: ['huile', 'oignon', 'tofu', 'nouilles', 'sauce', 'pakchoi', 'soja'], dose: 'moins' },
];
const NOM = Object.fromEntries(BACS), VERSE = { huile: ["On verse l'huile", 2.2], curry: ['On saupoudre', 1.25], sauce: ['On verse la sauce', 1.35] };

const E = await creeScene($('vue'), { film: FILM }), { V, T } = E, S = new Sim(), rnd = alea(99);
let t = 0, num = 0, cmd = COMMANDES[0], angle = 0, angleV = 0;
const etat = { pris: new Set(), moins: false, feu: .55, geste: null, coule: null, sert: null, vif: false, oeuf: null, main: null, curryB: 0, sauceB: 0 };
const o = { x: -.1, z: .1, vx: 0, vz: 0, r: 0, but: 0, ag: 0, et: 0, ax: 1, az: 0, ph: 1, sauce: 0 }, pale = V(2.45, 0, -.35), manche = V(9.6, 4.9, -1.1), palePrec = V();

/* ---------- le son (dans le jeu seulement) ---------- */
const son = { ok: false, on: true, tampons: {} };
async function reveille() { if (FILM || son.ok) return; son.ok = true; const c = son.c = new (window.AudioContext || window.webkitAudioContext)(); son.g = c.createGain(); son.g.gain.value = .9; son.g.connect(c.destination); await Promise.all(['sizzle', 'fire', 'drop', 'scrape1', 'scrape2', 'toss', 'egg', 'oil', 'plate', 'bell'].map(async n => { try { son.tampons[n] = await c.decodeAudioData(await (await fetch(`son/${n}.mp3`)).arrayBuffer()); } catch { } })); for (const [n, k] of [['sizzle', 'gs'], ['fire', 'gf']]) { if (!son.tampons[n]) continue; const s = c.createBufferSource(); s.buffer = son.tampons[n]; s.loop = true; son[k] = c.createGain(); son[k].gain.value = 0; s.connect(son[k]).connect(son.g); s.start(); } }
const joue = (n, v = .7) => { if (!son.ok || !son.tampons[n]) return; const s = son.c.createBufferSource(), g = son.c.createGain(); g.gain.value = v; s.buffer = son.tampons[n]; s.connect(g).connect(son.g); s.start(); };
addEventListener('pointerdown', reveille, { once: true });

/* ---------- les gestes ---------- */
const libre = () => jeu.dataset.etape === 'cuit';
function ajoute(k) {
  if (!libre() || etat.pris.has(k) || etat.coule) return; etat.pris.add(k); jeu.classList.add('garni');
  if (VERSE[k]) { etat.coule = { k, t0: t, d: VERSE[k][1] }; jeu.classList.add('coule'); $('verse').lastElementChild.textContent = VERSE[k][0]; if (k !== 'curry') joue('oil', .8); }
  else if (k === 'oeuf') { etat.oeuf = { t0: t, brouille: 0 }; joue('egg', .9); }
  else { AJOUTS[k](S, [0, YW, 0]); joue('drop', k === 'nouilles' ? .9 : .6); if (k === 'nouilles') { o.but = 0; etat.bouffee = t; } }
  if (k === 'sauce') { etat.doseMise = etat.moins ? 'moins' : 'normale'; }
  peins();
}
function remue() { if (libre() && !etat.geste && etat.pris.size && !etat.coule) { etat.geste = { k: 'remue', t0: t, d: 1.2, sens: etat.sens = -(etat.sens || 1) }; joue(rnd() < .5 ? 'scrape1' : 'scrape2', .6); brouille(); } }
function saute() { if (libre() && !etat.geste && etat.pris.size && !etat.coule) { etat.geste = { k: 'saute', t0: t, d: .95, fait: false }; joue('toss', .8); if (etat.feu > .8) etat.vif = true; } }
function brouille() { const e = etat.oeuf; if (e && !e.brouille && t - e.t0 > .5) { e.brouille = t; AJOUTS.oeuf(S, [0, YW, 0]); } }
function regle(v) { etat.feu = v; const n = v > .8 ? 'Vif' : v < .3 ? 'Doux' : 'Moyen'; $('gaz').value = v * 100; $('gaz').style.setProperty('--v', v * 100 + '%'); $('gaz-nom').textContent = n; $('gaz').setAttribute('aria-valuetext', n); }
function sert() { if (!libre() || $('sert').disabled || etat.coule) return; etat.geste = null; jeu.dataset.etape = 'sert'; etat.sert = t; joue('bell', .5); }
function vide() { S.vide(); S.assiette = null; etat.pris.clear(); Object.assign(etat, { geste: null, coule: null, oeuf: null, sert: null, vif: false, doseMise: null, main: null, bouffee: -9 }); o.r = o.but = o.sauce = 0; E.effaceTraces(); jeu.classList.remove('garni', 'coule'); for (const m of [E.bHuile, E.bSauce, E.fHuile, E.fSauce, E.sachet, E.poudre, E.plat, ...E.coq]) m.visible = false; }
function ouvre(i) { num = i; cmd = COMMANDES[i % COMMANDES.length]; vide(); etat.moins = false; regle(.55); jeu.dataset.etape = 'cuit'; peins(); }
function note() {
  const manque = cmd.recette.filter(k => !etat.pris.has(k)), trop = [...etat.pris].filter(k => !cmd.recette.includes(k)), r = []; let n = 5;
  if (manque.length) { n -= Math.min(3, manque.length); r.push(`Il manquait : ${manque.map(k => NOM[k].toLowerCase()).join(', ')}.`); }
  if (trop.length) { n -= 1; r.push(`Personne n'avait demandé de ${NOM[trop[0]].toLowerCase()}.`); }
  if (etat.pris.has('sauce') && etat.doseMise !== cmd.dose) { n -= 1; r.push(cmd.dose === 'moins' ? `${cmd.qui} voulait moins de sauce.` : `${cmd.qui} voulait plus de sauce.`); }
  if (!etat.vif) { n -= 1; r.push('Fais sauter à feu vif, ça change tout.'); }
  n = Math.max(1, n); $('etoiles').innerHTML = Array.from({ length: 5 }, (_, i) => `<svg viewBox="0 0 24 24"><path ${i < n ? 'class="p"' : ''} d="m12 3 2.700 5.900 6.300.700-4.700 4.300 1.300 6.300L12 17l-5.600 3.200 1.300-6.300L3 9.600l6.300-.7z"/></svg>`).join(''); $('etoiles').setAttribute('aria-label', `${n} étoiles sur 5`);
  $('avis').textContent = r[0] || `${cmd.qui} en reprend déjà.`; $('client').textContent = cmd.lieu; jeu.dataset.etape = 'note'; joue('bell', .8);
}
function peins() {
  $('client').textContent = `Commande ${cmd.n} · ${cmd.qui}`; $('plat').textContent = cmd.plat;
  const d = $('dose'), mise = etat.doseMise; d.classList.toggle('fixe', !!mise); d.textContent = mise ? (mise === 'moins' ? 'Moins de sauce' : 'Dose normale') : cmd.dose === 'moins' || etat.moins ? 'Moins de sauce' : 'Dose normale'; d.setAttribute('aria-pressed', etat.moins); d.hidden = false;
  $('recette').innerHTML = cmd.recette.map(k => `<li${etat.pris.has(k) ? ' class="ok"' : ''}>${NOM[k]}</li>`).join('');
  for (const b of $('bacs').children) b.classList.toggle('pris', etat.pris.has(b.dataset.k)); $('sert').disabled = !etat.pris.has('nouilles');
}

/* ---------- un pas de temps ---------- */
const P = V(), H = V(), q0 = new T.Quaternion(), eul = new T.Euler();
function pas(dt) {
  t += dt; const g = etat.geste, W = S.wok, tr = .006 * Math.sin(t * 47) * (.4 + etat.feu); let wx = 0, wy = YW + tr, wz = 0, rx = 0, rz = 0;
  let but = P.set(2.45, 0, -.35), h = H.set(9.6, 4.9, -1.1), leve = 0, actif = false, vitesse = .16;
  if (g) {
    const k = (t - g.t0) / g.d;
    if (k >= 1) etat.geste = null;
    else if (g.k === 'remue') { const e = doux(seg(k, .02, .96)), a = e * Math.PI * 2 * g.sens + .1, R = mix(2.5, 1.75, Math.sin(k * Math.PI)) * (S.n > 900 ? 1.1 : 1); but.set(Math.cos(a) * R - .35 * Math.sin(k * Math.PI), 0, Math.sin(a) * R * .85 - .2); h.set(9.4 - 1.2 * Math.sin(k * Math.PI), 6.2, -1.4 + but.z * .5); actif = k > .08 && k < .92; vitesse = .5; }
    else { const m = Math.sin(Math.min(1, k * 1.12) * Math.PI); wy += .85 * m; wz -= .5 * m; rx = -.17 * m + .1 * Math.sin(k * Math.PI * 2) * (k < .5 ? 0 : 1); if (k > .24 && !g.fait) { g.fait = true; S.saute(1); o.ag = 1; o.vz -= 5; o.vx -= 3; } but.set(1.5, 0, -.3); leve = .9 * m; h.set(9.4, 7.8, -2.2); S.melange('curry', etat.curryB, .015); S.melange('sauce', etat.sauceB, .012); }
  } else if (etat.main && libre()) { but.set(etat.main.x, 0, etat.main.z); actif = true; vitesse = .35; h.set(9.4, 6.2, -1.4 + but.z * .5); brouille(); }
  if (actif) { S.melange('curry', etat.curryB, .03); S.melange('sauce', etat.sauceB, .022); }

  // le service : le wok quitte le feu, se penche au-dessus de l'assiette et repart
  const A = ASSIETTE;
  if (etat.sert !== null) {
    const s = t - etat.sert, por = doux(seg(s, .35, 1.4)), pen = doux(seg(s, 1.15, 1.95)), fin = doux(seg(s, 3.3, 4.0)), phi = pen * 1.1 + .22 * doux(seg(s, 2.3, 3.0)) - fin * .1;
    let lx = mix(RAYON, A.x - 1.5, por), ly = mix(YW + FOND, 4.0, doux(seg(s, .05, .8))); ly = mix(ly, 2.55, pen); lx -= fin * 9; ly += fin * 3.6; const c = Math.cos(phi), sn = Math.sin(phi); wx = lx - (RAYON * c + FOND * sn); wy = ly - (-RAYON * sn + FOND * c); wz = mix(0, A.z - .1, por); rz = -phi;
    S.verse = seg(s, 1.15, 1.45); S.assiette = { x: A.x - .2, y: A.y - .08, z: A.z, r: 2.95 };
    if (S.verse) { const f = 16 * seg(s, 1.4, 1.9) * dt; for (let i = 0; i < S.n; i++) if (!S.dehors[i]) { S.vx[i] += c * f; S.vy[i] -= sn * f; } }
    if (s > 4.62 && jeu.dataset.etape === 'sert') note();
  }
  eul.set(rx, 0, rz); q0.setFromEuler(eul); W.p = [wx, wy, wz]; W.q = [q0.x, q0.y, q0.z, q0.w];

  // spatule
  if (etat.sert !== null) { const s = t - etat.sert, b = seg(s, 1.5, 2.9), lp = V(mix(1.6, 4.1, doux(b)), 0, -.2 + .5 * Math.sin(b * 9)); lp.y = fondWok(lp.x, lp.z) + .55; lp.applyQuaternion(q0).add(P.set(wx, wy, wz)); const w = doux(seg(s, 3.05, 3.55)); lp.x += w * 6; lp.y += w * 6 + .4 * seg(s, 0, .4); pale.lerp(lp, .35); manche.lerp(H.set(pale.x + mix(4.6, 2.3, seg(s, .3, 1.2)), pale.y + 9, pale.z - 1), .14); S.pale = null; }
  else {
    const R = Math.hypot(but.x, but.z), M = 3.5; if (R > M) { but.x *= M / R; but.z *= M / R; } pale.x += (but.x - pale.x) * vitesse; pale.z += (but.z - pale.z) * vitesse; const y = fondWok(pale.x, pale.z) + .2 + leve + (actif ? .12 : S.n > 900 ? .38 : 0); pale.y += (YW + y + (wy - YW) - pale.y) * .3; manche.lerp(h, .12);
    if (actif || g) { const vx = (pale.x - palePrec.x) / dt, vz = (pale.z - palePrec.z) / dt; S.pale = { x: pale.x, y: pale.y + .1, z: pale.z, r: S.n > 900 ? .44 : .66, vx: cl(vx, -14, 14), vz: cl(vz, -14, 14) }; } else S.pale = null; }
  palePrec.copy(pale);
  S.pas(dt);

  // huile : elle glisse vers le fond, suit la spatule et garde un peu d'élan
  { const suit = actif ? 1 : 0, bx = suit ? pale.x * .72 : -.1, bz = suit ? pale.z * .72 : .1, r = suit ? 60 : 26; o.vx += ((bx - o.x) * r - o.vx * 5) * dt; o.vz += ((bz - o.z) * r - o.vz * 5) * dt; o.x += o.vx * dt; o.z += o.vz * dt; const v = Math.hypot(o.vx, o.vz); if (v > .3) { o.ax += (o.vx / v - o.ax) * .2; o.az += (o.vz / v - o.az) * .2; } o.et += (cl(v * .05, 0, .38) - o.et) * .2; o.ag += (cl(v * .12, 0, 1) - o.ag) * .06; o.r += (o.but - o.r) * (o.but < o.r ? 1.1 : 2.6) * dt; if (o.r > .5 && (v > .8 || etat.coule)) E.peint(o.x, o.z, o.r * 1.08, '74,42,12', .03); }

  // ce qui se verse
  const c = etat.coule; if (c) { const s = t - c.t0; $('verse').style.setProperty('--p', cl(s / c.d) * 100 + '%');
    if (c.k === 'huile') { const e = doux(seg(s, .1, .6)) * (1 - doux(seg(s, 1.75, 2.15))), px = mix(1.6, -.6, doux(seg(s, .7, 1.15))) + 1.5 * doux(seg(s, 1.25, 1.7)); versee(E.bHuile, E.fHuile, e, px, s > .5 && s < 1.85, .055, s); if (s > .5 && s < 1.85) { o.but = Math.min(1.72, o.but + dt * 1.5); if (o.r < .1) { o.x = px - .9; o.r = .12; } } }
    if (c.k === 'sauce') { const e = doux(seg(s, 0, .35)) * (1 - doux(seg(s, 1.0, 1.35))), px = 1.5 - 2.0 * doux(seg(s, .3, 1.0)), v = s > .28 && s < 1.08; versee(E.bSauce, E.fSauce, e, px, v, .075, s); if (v) { S.colore('sauce', px - .7, 0, 1.7, etat.moins ? .05 : .1); etat.sauceB = Math.min(etat.moins ? .5 : .92, etat.sauceB + dt * 1.2); if (S.n < 900) { o.sauce = Math.min(1, o.sauce + dt); o.but = Math.min(2, o.but + dt * .6); } E.peint(px - .8, .1, .5, '52,14,4', .05); } }
    if (c.k === 'curry') { const e = doux(seg(s, 0, .4)) * (1 - doux(seg(s, .95, 1.25))), px = mix(10, .9 - 1.6 * seg(s, .35, .95), e); E.sachet.visible = true; E.sachet.position.set(px, YW + 5.1 + .12 * Math.sin(s * 34) * e, .6); E.sachet.rotation.set(.1, -.25, 2.55 - .5 * (1 - e) + .12 * Math.sin(s * 34)); E.poudre.visible = s > .35; for (let i = 0; i < E.NP; i++) { const n = .38 + (i / E.NP) * .6, a = s - n, r = (i * .618) % 1, r2 = (i * .377) % 1; if (a < 0) { E.pP[i * 3 + 1] = -50; continue; } const X = mix(.9, -.7, seg(n, .38, .98)) - 1.15 + (r - .5) * .9; E.pP[i * 3] = X + (r - .5) * a * 1.6; E.pP[i * 3 + 1] = Math.max(YW + 1.1, YW + 3.7 - a * 1.5 - a * a * 9) - (a > .62 ? 50 : 0); E.pP[i * 3 + 2] = .5 + (r2 - .5) * (.7 + a * 1.6); } E.poudre.geometry.attributes.position.needsUpdate = true; if (s > .5) { S.colore('curry', px - 1.2, 0, 2.6, .09); etat.curryB = Math.min(.85, etat.curryB + dt * 1.3); S.melange('curry', etat.curryB, .03); } }
    if (s >= c.d) { etat.coule = null; jeu.classList.remove('coule'); E.sachet.visible = E.poudre.visible = E.bHuile.visible = E.bSauce.visible = E.fHuile.visible = E.fSauce.visible = false; } }

  // l'œuf
  const e = etat.oeuf; if (e) { const s = t - e.t0, ch = seg(s, .12, .42); E.plat.visible = s > .12 && !(e.brouille && t - e.brouille > .4); const etale = doux(seg(s, .38, .75)), f = e.brouille ? 1 - seg(t - e.brouille, .05, .38) : 1; E.plat.position.set(-.1, mix(5.2, 0, ch * ch), .3); E.plat.scale.set(mix(.42, 1, etale) * (e.brouille ? .6 + .4 * f : 1), mix(1.8, 1, etale) * Math.max(.02, f), mix(.42, 1, etale) * (e.brouille ? .6 + .4 * f : 1)); E.coq.forEach((m, i) => { const d = i ? 1 : -1, a = Math.max(0, s - .1); m.visible = s < .95; const ouv = doux(seg(s, .06, .3)); m.position.set(-.1 + d * (.05 + ouv * 1.1 + a * 1.2), YW + 4.7 + a * 4.6 * seg(s, .25, .6), .3 + .3 * i); m.rotation.set(.3 * a, a * 2 * d, d * -(Math.PI / 2) - d * ouv * .9 + a * 1.5 * d); }); }
}
function versee(b, f, e, px, coule, r, s) { b.visible = e > .001; const bx = mix(11, px + 1.3, e), by = YW + mix(6.6, 4.35, e); b.rotation.set(0, 0, Math.PI / 2 + .32 + .05 * Math.sin(s * 5)); const a = b.rotation.z, L = 6.5 * .6; b.scale.setScalar(.6); b.position.set(bx + Math.sin(a) * L, by - Math.cos(a) * L, .2); f.visible = coule; if (coule) { const X = px - .75, h = S.n > 900 ? 1.0 : .1; E.verseFilet(f, V(bx, by, .2), V(X, YW + fondWok(X, .2) + h, .2), r * (.85 + .15 * Math.sin(s * 31)), s); } }

/* ---------- l'image ---------- */
const cible = V(0, YW + FOND, 0), ec = Array.from({ length: E.NE }, (_, i) => ({ a: rnd() * 6.28, R: .8 + rnd() * 3.4, p: rnd(), d: .7 + rnd() * 1.6, h: .3 + rnd() * 1.4 })); let feuK = 0, feuF = 0;
function image(dt) {
  const W = S.wok; E.wok.position.set(...W.p); E.wok.quaternion.set(...W.q); E.poseSpat(pale, manche, .5);
  E.uF.t.value = t; E.uG.k.value = etat.sert !== null ? .0 + .6 * (1 - seg(t - etat.sert, 0, .5)) : etat.feu;
  const g = etat.geste, sa = g && g.k === 'saute' ? Math.sin(cl((t - g.t0) / g.d) * Math.PI) : 0, vif = etat.feu > .8 && etat.sert === null, bou = Math.max(0, 1 - Math.abs(t - (etat.bouffee ?? -9) - .35) / .4), k = Math.max(vif ? .62 + .38 * sa : 0, sa * .9, bou * .5), pf = 1 - Math.exp(-dt * (k > feuK ? 14 : 6)); feuK += (k - feuK) * pf; feuF += ((vif ? .78 + .22 * sa : .05) - feuF) * (1 - Math.exp(-dt * 9)); E.uFeu.k.value = feuK; E.uFeu.f.value = feuF; E.feu.visible = feuK > .01; E.lueur.intensity = 48 * feuK * (.12 + .88 * feuF) * (.88 + .12 * Math.sin(t * 23)); E.uF.feu.value = feuK * feuF * .55; E.gaz.intensity = 0;
  E.majHuile(o, t); E.aliments(S, dt, etat.oeuf?.brouille ? seg(t - etat.oeuf.brouille, .08, .4) : 1);
  // caméra
  const s = etat.sert === null ? null : t - etat.sert, A = ASSIETTE; let cx = 0, cy = YW + FOND - .5, cz = 0, cd = 22, ce = .54; if (s !== null) { const pc = doux(seg(s, .05, 1.45)), pz = doux(seg(s, 3.55, 4.5)); cx = mix(0, A.x - .9 * (1 - pz), pc); cy = mix(mix(cy, 3.1, pc), 1.5, pz); cz = mix(0, A.z - .4, pc); cd = mix(mix(22, 30, doux(seg(s, .1, 1.2))), 21.4, pz); ce = mix(.54, .53, pc); }
  angleV += (angle - angleV) * (1 - Math.exp(-dt * 5)); cible.set(cx, cy, cz); const ch = Math.cos(ce) * cd; E.cam.position.set(cx + Math.sin(angleV) * ch, cy + Math.sin(ce) * cd, cz + Math.cos(angleV) * ch); E.cam.lookAt(cible); E.uF.dx.value = cx * .012 + angleV * .4;
  E.cle.position.set(cx + 4.5, 15, cz - 3.2); E.cle.target.position.set(cx, 1, cz); E.face.position.set(cx - 3, 12, cz + 14); E.face.target.position.set(cx, 1, cz); E.eclat.position.set(W.p[0] - .7, W.p[1] + 5.0, W.p[2] - 7.1); E.eclat.intensity = 26 * (s === null ? 1 : 1 - .8 * seg(s, 0, 1));
  // vapeur : sur le wok, puis sur l'assiette
  const chaud = etat.pris.size ? Math.min(1, .35 + S.n / 900) : 0; E.vap.forEach((v, i) => { const d = 2.6 + (i % 5) * .3, p = (t / d + i * .37) % 1, surA = s !== null && s > 2; const x = surA ? A.x + Math.sin(i * 2.4) * 1.5 : W.p[0] + Math.sin(i * 2.4) * 1.9, z = surA ? A.z - .5 : W.p[2] - 1.4 + Math.cos(i * 1.7) * .9, b = surA ? 1.4 : W.p[1] + 1.2; v.visible = !surA || i < 7; v.position.set(x + Math.sin(p * 4 + i) * .25, b + p * 3.4, z); v.scale.set(1.0 + p * 1.2, 2.2 + p * 1.6, 1); v.material.opacity = chaud * Math.sin(p * Math.PI) * (surA ? .5 * seg(s, 2.6, 3.4) : .62) * (s !== null && !surA ? 1 - seg(s, 0, .5) : 1); });
  // gouttes d'huile et miettes qui sautent
  const act = etat.pris.size && s === null ? .4 + .6 * etat.feu : 0; ec.forEach((q, i) => { const p = (t / q.d + q.p) % 1, x = Math.cos(q.a) * q.R * (1 + p * .12), z = Math.sin(q.a) * q.R * (1 + p * .12); E.eP[i * 3] = x; E.eP[i * 3 + 1] = i / E.NE < act ? YW + fondWok(x, z) + .1 + q.h * 4 * p * (1 - p) * (i % 3 ? .35 : 1.4) : -60; E.eP[i * 3 + 2] = z; }); E.ecl.geometry.attributes.position.needsUpdate = true;
  $('conseil').classList.toggle('la', etat.pris.size > 0 && !etat.pris.has('oeuf') && !etat.coule && libre());
  if (son.gs) { const n = son.on ? 1 : 0; son.gs.gain.setTargetAtTime(n * (s === null ? (etat.pris.size ? .16 + .5 * etat.feu : .05) : 0), son.c.currentTime, .15); son.gf.gain.setTargetAtTime(n * (s === null ? .06 + .6 * feuK : 0), son.c.currentTime, .1); son.g.gain.setTargetAtTime(son.on ? .9 : 0, son.c.currentTime, .05); }
  E.R.render(E.S, E.cam);
}
function taille() { const w = jeu.clientWidth, h = jeu.clientHeight; E.R.setPixelRatio(FILM ? devicePixelRatio : Math.min(devicePixelRatio, w * h > 5e5 ? 1.5 : 2)); E.R.setSize(w, h, false); E.cam.aspect = w / h; E.cam.fov = 2 * Math.atan(.224 / (w / h)) * 180 / Math.PI; E.cam.updateProjectionMatrix(); }

/* ---------- branchements ---------- */
$('bacs').innerHTML = BACS.map(([k, n]) => `<button type="button" data-k="${k}"><img src="img/i-${k}.webp" alt=""><span>${n}</span></button>`).join('');
$('bacs').onclick = e => { const b = e.target.closest('button'); if (b) ajoute(b.dataset.k); };
$('remue').onclick = remue; $('saute').onclick = saute; $('sert').onclick = sert; $('jette').onclick = () => { vide(); peins(); }; $('gaz').oninput = e => regle(e.target.value / 100);
$('dose').onclick = () => { if (!etat.doseMise) { etat.moins = !etat.moins; peins(); } };
$('suivante').onclick = () => ouvre(num + 1); $('b-menu').onclick = () => ouvre(num);
$('b-son').onclick = () => { son.on = !son.on; $('b-son').setAttribute('aria-pressed', son.on); };
$('b-gauche').onclick = () => { angle = cl(angle - .3, -.6, .6); }; $('b-droite').onclick = () => { angle = cl(angle + .3, -.6, .6); };
$('b-photo').onclick = () => { E.R.render(E.S, E.cam); $('vue').toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'mon-wok.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3); }); };
const carnet = () => { $('c-titre').textContent = cmd.plat; $('c-etapes').innerHTML = [`Dans l'ordre : ${cmd.recette.map(k => NOM[k].toLowerCase()).join(', ')}.`, 'Mélange entre chaque ingrédient, avec le bouton ou en glissant dans le wok.', cmd.dose === 'moins' ? 'Touche « Moins de sauce » avant de verser la sauce.' : 'La sauce, en dose normale.', 'Passe à feu vif et fais sauter une fois avant de servir.'].map(x => `<li>${x}</li>`).join(''); $('carnet').showModal(); };
$('b-carnet').onclick = $('n-carnet').onclick = carnet; $('c-ferme').onclick = () => $('carnet').close();
{ const ray = new T.Raycaster(), pl = new T.Plane(V(0, 1, 0), -(YW + .9)), m = new T.Vector2(), ou = e => { const r = $('vue').getBoundingClientRect(); m.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(m, E.cam); return ray.ray.intersectPlane(pl, V()); }; $('vue').onpointerdown = e => { const p = ou(e); if (p && Math.hypot(p.x, p.z) < 4.4 && etat.pris.size) { $('vue').setPointerCapture(e.pointerId); etat.main = p; joue('scrape2', .5); } }; $('vue').onpointermove = e => { if (etat.main) etat.main = ou(e) || etat.main; }; $('vue').onpointerup = $('vue').onpointercancel = () => { etat.main = null; }; }
addEventListener('keydown', e => { if (e.target.matches('input,dialog *')) return; if (e.key === 'm') remue(); if (e.key === 's') saute(); });

await document.fonts.ready; taille(); ouvre(0);
if (FILM) { const { film } = await import('./film.js'); film({ $, jeu, ajoute, remue, saute, regle, sert, pas, image, S, E, etat, taille }); }
else { addEventListener('resize', taille); let d = performance.now(), reste = 0; const boucle = n => { const dt = Math.min(.05, (n - d) / 1000); d = n; reste += dt; let i = 0; while (reste >= 1 / 60 && i++ < 3) { pas(1 / 60); reste -= 1 / 60; } if (reste > .05) reste = 0; if (i) image(dt); requestAnimationFrame(boucle); }; requestAnimationFrame(boucle); }
