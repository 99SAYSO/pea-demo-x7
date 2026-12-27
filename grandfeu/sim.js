// Physique du wok : des points reliés entre eux (nouilles, oignon, soja…) qui tombent, s'empilent, sautent et glissent.
// Unités : le bord du wok a un rayon de 5. Pas de temps fixe, tirage au sort avec graine : même entrée, même résultat.
export const RS = 7.25, FOND = 2.05, RAYON = 5;            // sphère du wok, profondeur, rayon du bord
export const alea = g => { let s = g | 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const MAX = 3000, G = 21;

export class Sim {
  constructor() {
    for (const k of ['x', 'y', 'z', 'px', 'py', 'pz', 'vx', 'vy', 'vz', 'r', 'w', 'curry', 'sauce', 'haut']) this[k] = new Float32Array(MAX);
    this.brin = new Int32Array(MAX); this.dehors = new Uint8Array(MAX);
    this.n = 0; this.brins = []; this.liens = []; this.rnd = alea(4021);
    // wok : position et rotation (quaternion), et la même chose au pas précédent
    this.wok = { p: [0, 0, 0], q: [0, 0, 0, 1] }; this.avant = { p: [0, 0, 0], q: [0, 0, 0, 1] };
    this.pale = null;        // spatule : {x,y,z,r}
    this.verse = 0;          // 0 : le contenu reste dans le wok ; 1 : il glisse vers l'assiette
    this.assiette = null;    // {x,y,z}
    this.frott = .3; this.calme = 0;
    this.paires = new Int32Array(400000); this.np = 0; this.tete = new Int32Array(8192); this.suiv = new Int32Array(MAX);
  }
  vide() { this.n = 0; this.brins.length = 0; this.liens.length = 0; this.verse = 0; }
  point(x, y, z, r, brin, haut = 0, w = 1) {
    const i = this.n++; this.x[i] = this.px[i] = x; this.y[i] = this.py[i] = y; this.z[i] = this.pz[i] = z;
    this.vx[i] = this.vy[i] = this.vz[i] = 0; this.r[i] = r; this.w[i] = w; this.brin[i] = brin; this.haut[i] = haut; this.curry[i] = this.sauce[i] = 0; this.dehors[i] = 0; return i;
  }
  // une chaîne de points ; plis = rapport de la distance entre voisins de rang 2 (moins de 1 : ça ondule)
  chaine(type, pts, r, { haut = 0, plis = null, raide = .3, v = [0, 0, 0], w = 1, extra = {} } = {}) {
    const b = this.brins.length, d = this.n;
    pts.forEach(p => { const i = this.point(p[0], p[1], p[2], r, b, haut, w); this.vx[i] = v[0]; this.vy[i] = v[1]; this.vz[i] = v[2]; });
    let L = 0; for (let k = 1; k < pts.length; k++) L += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1], pts[k][2] - pts[k - 1][2]); L /= Math.max(1, pts.length - 1);
    for (let k = 1; k < pts.length; k++) this.liens.push([d + k - 1, d + k, L, 1]);
    for (let k = 2; k < pts.length; k++) this.liens.push([d + k - 2, d + k, L * 2 * (plis ? plis(k) : .97), raide]);
    this.brins.push({ type, d, n: pts.length, r, ...extra }); return b;
  }
  voisins() {
    const { x, y, z, r, brin, tete, suiv, paires, n } = this, C = .42, inv = 1 / C; tete.fill(-1); let m = 0;
    const cle = (a, b, c) => (Math.imul(a, 73856093) ^ Math.imul(b, 19349663) ^ Math.imul(c, 83492791)) & 8191;
    const V = [[0, 0, 0], [1, 0, 0], [-1, 1, 0], [0, 1, 0], [1, 1, 0], [-1, -1, 1], [0, -1, 1], [1, -1, 1], [-1, 0, 1], [0, 0, 1], [1, 0, 1], [-1, 1, 1], [0, 1, 1], [1, 1, 1]];
    if (!this.ca) { this.ca = new Int32Array(MAX); this.cb = new Int32Array(MAX); this.cc = new Int32Array(MAX); } const { ca, cb, cc } = this;
    for (let i = 0; i < n; i++) { ca[i] = Math.floor(x[i] * inv); cb[i] = Math.floor(y[i] * inv); cc[i] = Math.floor(z[i] * inv); const k = cle(ca[i], cb[i], cc[i]); suiv[i] = tete[k]; tete[k] = i; }
    for (let i = 0; i < n; i++) for (let q = 0; q < 14; q++) {
      const a = ca[i] + V[q][0], b = cb[i] + V[q][1], c = cc[i] + V[q][2];
      for (let j = tete[cle(a, b, c)]; j >= 0; j = suiv[j]) {
        if (ca[j] !== a || cb[j] !== b || cc[j] !== c || (q === 0 && j <= i)) continue;
        if (brin[i] === brin[j] && Math.abs(i - j) < 4) continue;
        const dx = x[i] - x[j], dy = y[i] - y[j], dz = z[i] - z[j], R = r[i] + r[j] + .05; if (dx * dx + dy * dy + dz * dz < R * R && m < 399998) { paires[m++] = i; paires[m++] = j; }
      }
    }
    this.np = m;
  }
  pas(dt) { const S = 2; this.interp = { p: this.wok.p, q: this.wok.q, p0: this.avant.p, q0: this.avant.q }; for (let s = 0; s < S; s++) { const a = s / S, b = (s + 1) / S; this.sous(dt / S, pose(this.interp, a), pose(this.interp, b)); } this.avant = { p: [...this.wok.p], q: [...this.wok.q] }; }
  sous(dt, W0, W1) {
    const S = this, { x, y, z, px, py, pz, vx, vy, vz, r, w, haut, dehors } = S, n = S.n; if (!n) return;
    const amort = Math.exp(-dt * .9);
    for (let i = 0; i < n; i++) { vy[i] -= G * dt; if (haut[i] && !dehors[i]) vy[i] += G * dt * .25; vx[i] *= amort; vy[i] *= amort; vz[i] *= amort; px[i] = x[i]; py[i] = y[i]; pz[i] = z[i]; x[i] += vx[i] * dt; y[i] += vy[i] * dt; z[i] += vz[i] * dt; }
    S.voisins();
    // repères du wok : centre de la sphère et axe
    const u = tourne(W1.q, 0, 1, 0), cx = W1.p[0] + u[0] * RS, cy = W1.p[1] + u[1] * RS, cz = W1.p[2] + u[2] * RS, iq = [-W0.q[0], -W0.q[1], -W0.q[2], W0.q[3]], bouge = Math.abs(W0.p[0] - W1.p[0]) + Math.abs(W0.p[1] - W1.p[1]) + Math.abs(W0.p[2] - W1.p[2]) + Math.abs(W0.q[0] - W1.q[0]) + Math.abs(W0.q[2] - W1.q[2]) > 1e-6;
    const L = S.liens, P = S.paires, m = S.np, IT = 4;
    for (let it = 0; it < IT; it++) {
      for (let k = 0; k < L.length; k++) { const l = L[k], i = l[0], j = l[1], dx = x[j] - x[i], dy = y[j] - y[i], dz = z[j] - z[i], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, e = (d - l[2]) / d * .5 * l[3]; x[i] += dx * e; y[i] += dy * e; z[i] += dz * e; x[j] -= dx * e; y[j] -= dy * e; z[j] -= dz * e; }
      for (let k = 0; k < m; k += 2) {
        const i = P[k], j = P[k + 1], dx = x[j] - x[i], dy = y[j] - y[i], dz = z[j] - z[i], R = r[i] + r[j], d2 = dx * dx + dy * dy + dz * dz; if (d2 >= R * R || d2 < 1e-9) continue;
        const d = Math.sqrt(d2), wi = w[i], wj = w[j], e = (R - d) / d * .72 / (wi + wj); x[i] -= dx * e * wi; y[i] -= dy * e * wi; z[i] -= dz * e * wi; x[j] += dx * e * wj; y[j] += dy * e * wj; z[j] += dz * e * wj;
        if (it === IT - 1) { // frottement entre brins : ils s'entraînent un peu
          const f = .09, ax = (x[j] - px[j]) - (x[i] - px[i]), ay = (y[j] - py[j]) - (y[i] - py[i]), az = (z[j] - pz[j]) - (z[i] - pz[i]); x[i] += ax * f; y[i] += ay * f; z[i] += az * f; x[j] -= ax * f; y[j] -= ay * f; z[j] -= az * f;
          if (haut[i] !== haut[j]) { const q = haut[i] ? i : j; y[q] += .0025; }
        }
      }
      // spatule
      const s = S.pale; if (s) for (let i = 0; i < n; i++) { const dx = x[i] - s.x, dy = y[i] - s.y, dz = z[i] - s.z, R = s.r + r[i], d2 = dx * dx + dy * dy * 1.6 + dz * dz; if (d2 < R * R) { const d = Math.sqrt(d2) || 1e-4, e = (R - d) / d * .5; x[i] += dx * e + s.vx * dt * (n > 900 ? .022 : .07); y[i] += Math.abs(dy) * e * (n > 900 ? .15 : .3); z[i] += dz * e + s.vz * dt * (n > 900 ? .022 : .07); } }
      // wok
      for (let i = 0; i < n; i++) {
        if (dehors[i]) continue; const dx = x[i] - cx, dy = y[i] - cy, dz = z[i] - cz, h = dx * u[0] + dy * u[1] + dz * u[2] + RS, d = Math.sqrt(dx * dx + dy * dy + dz * dz), lim = RS - r[i];
        if (h > FOND + .05 && S.verse) { const rad = Math.sqrt(Math.max(0, d * d - (h - RS) * (h - RS))); if (rad > RAYON - .1 || (S.verse > .5 && h > FOND + .3)) dehors[i] = 1; continue; }
        if (h > FOND - .1 && !S.verse) { // au-dessus du bord : on retient ce qui voudrait sortir
          const ax = dx - u[0] * (h - RS), ay = dy - u[1] * (h - RS), az = dz - u[2] * (h - RS), a = Math.sqrt(ax * ax + ay * ay + az * az), A = RAYON - .75; if (a > A) { const e = (A - a) / a * .4; x[i] += ax * e; y[i] += ay * e; z[i] += az * e; } }
        if (d > lim && h < RS) {
          const e = lim / d, nx = cx + dx * e, ny = cy + dy * e, nz = cz + dz * e; x[i] = nx; y[i] = ny; z[i] = nz;
          // frottement : on ramène vers le point du wok que l'on touchait
          let ox = px[i], oy = py[i], oz = pz[i]; if (bouge) { const a = tourne(iq, ox - W0.p[0], oy - W0.p[1], oz - W0.p[2]), b = tourne(W1.q, a[0], a[1], a[2]); ox = b[0] + W1.p[0]; oy = b[1] + W1.p[1]; oz = b[2] + W1.p[2]; }
          const gx = dx / d, gy = dy / d, gz = dz / d; let tx = nx - ox, ty = ny - oy, tz = nz - oz; const tn = tx * gx + ty * gy + tz * gz; tx -= tn * gx; ty -= tn * gy; tz -= tn * gz; const f = S.verse ? .012 : h > (n > 900 ? 1.15 : .75) ? .003 : .16; x[i] -= tx * f; y[i] -= ty * f; z[i] -= tz * f;
        }
      }
      // assiette : plan légèrement creux, tas retenu en rond
      const A = S.assiette; if (A) for (let i = 0; i < n; i++) if (dehors[i]) {
        const dx = x[i] - A.x, dz = z[i] - A.z, a = Math.sqrt(dx * dx + dz * dz), sol = A.y + r[i] + Math.max(0, a - 2.4) * .12; if (y[i] < sol) { y[i] = sol; x[i] -= (x[i] - px[i]) * .1; z[i] -= (z[i] - pz[i]) * .1; }
        const lim = A.r + (haut[i] ? -.35 : 0); if (a > lim && y[i] < A.y + 3) { const e = (lim - a) / a * .22; x[i] += dx * e; z[i] += dz * e; }
      }
    }
    const id = 1 / dt, vm = 16; let agit = 0;
    for (let i = 0; i < n; i++) { let a = (x[i] - px[i]) * id, b = (y[i] - py[i]) * id, c = (z[i] - pz[i]) * id; const v = Math.sqrt(a * a + b * b + c * c); agit += v; if (v > vm) { a *= vm / v; b *= vm / v; c *= vm / v; } else if (v < .16) { x[i] = px[i] + a * dt * .25; y[i] = py[i] + b * dt * .25; z[i] = pz[i] + c * dt * .25; a *= .25; b *= .25; c *= .25; } vx[i] = a; vy[i] = b; vz[i] = c; }
    S.calme = agit / n;
  }
  // coup de poignet : tout ce qui est dans le wok s'envole
  saute(force = 1) { const { x, z, vx, vy, vz } = this; for (let i = 0; i < this.n; i++) { const b = this.brins[this.brin[i]], g = b.saut ??= this.rnd(), a = Math.hypot(x[i], z[i]); vy[i] += (5.2 + 2.6 * g + (this.haut[i] ? 1.3 : 0)) * force; vx[i] += (-x[i] * .3 + (g - .5) * 1.6) * force; vz[i] += (-z[i] * .5 + 1.0 + (g * 7 % 1 - .5) * 1.4) * force; } }
  colore(nom, X, Z, R, k) { const t = this[nom]; for (let i = 0; i < this.n; i++) { const d = Math.hypot(this.x[i] - X, this.z[i] - Z) / R; if (d < 1) t[i] = Math.min(1, t[i] + k * (1 - d)); } }
  melange(nom, but, k) { const t = this[nom]; for (let i = 0; i < this.n; i++) t[i] += (but - t[i]) * k; }
}
export function tourne(q, x, y, z) { const [a, b, c, w] = q, tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); return [x + w * tx + b * tz - c * ty, y + w * ty + c * tx - a * tz, z + w * tz + a * ty - b * tx]; }
function pose({ p, q, p0, q0 }, k) { const r = [0, 1, 2, 3].map(i => q0[i] + (q[i] - q0[i]) * k), l = Math.hypot(...r); return { p: [0, 1, 2].map(i => p0[i] + (p[i] - p0[i]) * k), q: r.map(v => v / l) }; }
export const fondWok = (x, z) => RS - Math.sqrt(Math.max(0, RS * RS - x * x - z * z));   // hauteur du fond à cet endroit

/* ---------- ce que l'on jette dans le wok (X, Y, Z = position du fond) ---------- */
export const AJOUTS = {
  nouilles(S, [X, Y, Z]) {
    const r = S.rnd; for (let b = 0; b < 118; b++) { const n = 18, l = .235, R = .45 + 2.7 * r(), a0 = r() * 6.283, s = r() < .5 ? 1 : -1, H = Y + 4.6 + b * .035 + r() * .5, cx = (r() - .5) * 1.1, cz = (r() - .5) * .9, on = 2 + r() * 2.5, ph = r() * 6; const P = []; let a = a0; for (let k = 0; k < n; k++) { const q = R + .13 * Math.sin(k * on * .5 + ph); P.push([X + cx + Math.cos(a) * q, H + .07 * Math.sin(k * 1.7 + ph), Z + cz + Math.sin(a) * q * .9]); a += s * l / Math.max(.6, R); }
      const pl = .975 + r() * .02, f = .5 + r() * .5; S.chaine('nouille', P, .078, { v: [0, -7, 0], raide: .34, plis: k => pl - .05 * Math.max(0, Math.sin(k * f + ph)), extra: { ton: r(), g: r() } }); }
  },
  oignon(S, [X, Y, Z]) {
    const r = S.rnd; for (let b = 0; b < 30; b++) { const a = r() * 6.283, R = 1.7 * Math.sqrt(r()), c = r() * 6.283, l = .17 + r() * .07, cou = (r() - .5) * .9, P = []; let x = X + Math.cos(a) * R, z = Z + Math.sin(a) * R, d = c; const y = Y + 3 + r() * 3.4; for (let k = 0; k < 5; k++) { P.push([x, y, z]); x += Math.cos(d) * l; z += Math.sin(d) * l; d += cou; } S.chaine('oignon', P, .07, { haut: 1, raide: .5, v: [0, -5, 0], plis: () => .93, extra: { ton: r(), g: r() } }); }
    for (let b = 0; b < 26; b++) { const a = r() * 6.283, R = 1.7 * Math.sqrt(r()); S.chaine('ail', [[X + Math.cos(a) * R, Y + 3 + r() * 3.4, Z + Math.sin(a) * R]], .07, { haut: 1, v: [0, -5, 0], extra: { ton: r(), g: r() } }); }
  },
  tofu(S, [X, Y, Z]) { const r = S.rnd; for (let b = 0; b < 17; b++) { const a = b * 2.4, R = 1.9 * Math.sqrt((b + .5) / 17); S.chaine('tofu', [[X + Math.cos(a) * R, Y + 3.4 + r() * 3, Z + Math.sin(a) * R * .8]], .27, { haut: 1, w: .5, v: [0, -5, 0], extra: { ton: r(), g: r() } }); } },
  oeuf(S, [X, Y, Z]) { const r = S.rnd; for (let b = 0; b < 28; b++) { const a = r() * 6.283, R = 1.3 * Math.sqrt(r()), x = Math.cos(a) * R, z = Math.sin(a) * R; S.chaine('oeuf', [[X + x, Y + fondWok(x, z) + .16 + r() * .1, Z + z]], .12 + r() * .05, { haut: 1, w: .8, extra: { ton: r(), g: r(), jaune: R < .42 } }); } },
  pakchoi(S, [X, Y, Z]) {
    const r = S.rnd; for (let b = 0; b < 24; b++) { const a = r() * 6.283, R = 2.1 * Math.sqrt(r()), c = r() * 6.283, l = .24 + r() * .07, x = X + Math.cos(a) * R, z = Z + Math.sin(a) * R, y = Y + 5 + r() * 3.6, P = []; for (let k = 0; k < 4; k++) P.push([x + Math.cos(c) * l * k, y + (r() - .5) * .2 + k * .06, z + Math.sin(c) * l * k]); S.chaine('pakchoi', P, .1, { haut: 1, raide: .35, v: [0, -5, 0], plis: () => .95, extra: { ton: r(), g: r(), tige: b % 3 === 0 } }); }
  },
  soja(S, [X, Y, Z]) { const r = S.rnd; for (let b = 0; b < 40; b++) { const a = r() * 6.283, R = 2.2 * Math.sqrt(r()), c = r() * 6.283, cou = (r() - .5) * .9, l = .2 + r() * .05; let d = c, x = X + Math.cos(a) * R, z = Z + Math.sin(a) * R; const y = Y + 5 + r() * 3.6, P = []; for (let k = 0; k < 6; k++) { P.push([x, y + k * .05, z]); x += Math.cos(d) * l; z += Math.sin(d) * l; d += cou * (k > 3 ? 1.6 : .5); } S.chaine('soja', P, .066, { haut: 1, raide: .45, v: [0, -5, 0], plis: () => .955, extra: { ton: r(), g: r() } }); } },
  piment(S, [X, Y, Z]) { const r = S.rnd; for (let b = 0; b < 26; b++) { const a = r() * 6.283, R = 1.9 * Math.sqrt(r()); S.chaine('piment', [[X + Math.cos(a) * R, Y + 4 + r() * 3, Z + Math.sin(a) * R]], .1, { haut: 1, v: [0, -5, 0], extra: { ton: r(), g: r() } }); } },
};
