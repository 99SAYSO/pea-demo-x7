// PAIA BOWL · bowls en 3D construits d'après les vraies recettes de la carte.
// Tout est généré dans le navigateur (aucun fichier 3D à télécharger) : marche sans réseau.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { GLTFExporter } from 'three/addons/GLTFExporter.js';
import { mergeGeometries } from 'three/addons/BufferGeometryUtils.js';
import { buildBowl } from './paia-ingredients.js';

// Bols poke/chirashi réalistes : module généré avec ChatGPT (paia-ingredients.js, mètres).
// Nos ids -> noms du module ; le bol réel fait 18 cm, notre scène 2 unités de large.
const REAL = 1 / .09;
const GPT_NAME = { chou:'chou rouge', tomate:'tomates cerises', oignons:'oignons frits', cream:'crème cheese', citron:'citron vert', sesame:'sésame blanc et noir', chia:'sésame noir' };
const GPT_KEY = { chou:['chourouge'], tomate:['tomatecerise'], oignons:['oignonsfrits'], cream:['cremecheese'], citron:['citronvert'], sesame:['sesameblanc','sesamenoir'], chia:['sesamenoir'] };
const gname = id => GPT_NAME[id] || id;

/* ---------- petit hasard reproductible ---------- */
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const TAU = Math.PI * 2;

/* ---------- textures dessinées ---------- */
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const TEX = {};
function tex(name) {
  if (TEX[name]) return TEX[name];
  const R = rng(name.length * 97 + 13);
  const T = {
    kraft: () => canvasTex(512, 256, (g, w, h) => {
      g.fillStyle = '#b98c5c'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        const v = R(); g.fillStyle = v < .5 ? `rgba(90,55,25,${.05 + R() * .08})` : `rgba(235,205,160,${.05 + R() * .1})`;
        g.fillRect(R() * w, R() * h, 1 + R() * 10, 1);
      }
      for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(120,80,40,${R() * .06})`; g.fillRect(0, R() * h, w, 1 + R() * 3); }
    }),
    salmon: () => canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#f26b3a'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,225,200,.85)';
      for (let i = -4; i < 10; i++) { g.lineWidth = 3 + R() * 3; g.beginPath(); g.moveTo(i * 16, 0); g.bezierCurveTo(i * 16 + 20, 40, i * 16 - 10, 80, i * 16 + 18, 128); g.stroke(); }
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, 'rgba(255,140,90,.25)'); gr.addColorStop(1, 'rgba(200,60,30,.25)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }),
    shrimp: () => canvasTex(128, 32, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fcd2b4'); gr.addColorStop(.4, '#f5844f'); gr.addColorStop(1, '#d9481f');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(220,70,40,.55)'; g.fillRect(i * 14 + 4, 0, 4, h); }
    }),
    cucumber: () => canvasTex(128, 128, (g, w, h) => {
      g.fillStyle = '#2f6b23'; g.beginPath(); g.arc(64, 64, 64, 0, TAU); g.fill();
      g.fillStyle = '#cfe6a8'; g.beginPath(); g.arc(64, 64, 57, 0, TAU); g.fill();
      const gr = g.createRadialGradient(64, 64, 5, 64, 64, 56); gr.addColorStop(0, '#e9f5cf'); gr.addColorStop(.6, '#d6eab0'); gr.addColorStop(1, '#a9d27a');
      g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 55, 0, TAU); g.fill();
      g.fillStyle = 'rgba(160,190,110,.8)';
      for (let k = 0; k < 3; k++) { const a = k * TAU / 3; for (let j = 0; j < 5; j++) { const r = 10 + j * 5; g.beginPath(); g.ellipse(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 3, 1.8, a, 0, TAU); g.fill(); } }
    }),
    radish: () => canvasTex(128, 128, (g) => {
      g.fillStyle = '#d6345b'; g.beginPath(); g.arc(64, 64, 64, 0, TAU); g.fill();
      const gr = g.createRadialGradient(64, 64, 10, 64, 64, 60); gr.addColorStop(0, '#fffafa'); gr.addColorStop(.75, '#fbefee'); gr.addColorStop(1, '#f3b9c4');
      g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 59, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(230,200,205,.5)'; for (let i = 0; i < 24; i++) { const a = i * TAU / 24; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * 56, 64 + Math.sin(a) * 56); g.stroke(); }
    }),
    lime: () => canvasTex(256, 256, (g) => {
      g.fillStyle = '#2f6e12'; g.beginPath(); g.arc(128, 128, 128, 0, TAU); g.fill();
      g.fillStyle = '#f4f9d8'; g.beginPath(); g.arc(128, 128, 114, 0, TAU); g.fill();
      for (let i = 0; i < 10; i++) {
        const a0 = i * TAU / 10 + .05, a1 = (i + 1) * TAU / 10 - .05;
        const gr = g.createRadialGradient(128, 128, 10, 128, 128, 110); gr.addColorStop(0, '#d4ea6a'); gr.addColorStop(1, '#8cc21f');
        g.fillStyle = gr; g.beginPath(); g.moveTo(128 + Math.cos((a0 + a1) / 2) * 12, 128 + Math.sin((a0 + a1) / 2) * 12); g.arc(128, 128, 108, a0, a1); g.closePath(); g.fill();
      }
      g.fillStyle = '#f3f8dc'; g.beginPath(); g.arc(128, 128, 9, 0, TAU); g.fill();
    }),
    banana: () => canvasTex(128, 128, (g) => {
      g.fillStyle = '#efe2b8'; g.beginPath(); g.arc(64, 64, 64, 0, TAU); g.fill();
      g.fillStyle = '#fbf3d6'; g.beginPath(); g.arc(64, 64, 58, 0, TAU); g.fill();
      g.fillStyle = 'rgba(214,190,120,.7)'; g.beginPath(); g.arc(64, 64, 16, 0, TAU); g.fill();
      g.fillStyle = '#5a4524'; for (let i = 0; i < 7; i++) { const a = i * TAU / 7; g.beginPath(); g.arc(64 + Math.cos(a) * 9, 64 + Math.sin(a) * 9, 1.6, 0, TAU); g.fill(); }
    }),
    rice: () => canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = '#f4efe4'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        g.save(); g.translate(R() * w, R() * h); g.rotate(R() * 6.3);
        g.fillStyle = `rgba(${R() < .5 ? '255,255,255' : '205,195,175'},${.5 + R() * .5})`;
        g.beginPath(); g.ellipse(0, 0, 7, 3, 0, 0, TAU); g.fill(); g.restore();
      }
    }),
    smooth: () => canvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${R() < .5 ? 255 : 0},${R() < .5 ? 255 : 0},${R() < .5 ? 255 : 0},0)`; }
      for (let i = 0; i < 180; i++) { g.fillStyle = `rgba(255,255,255,${R() * .05})`; g.beginPath(); g.arc(R() * w, R() * h, 4 + R() * 20, 0, TAU); g.fill(); g.fillStyle = `rgba(0,0,0,${R() * .04})`; g.beginPath(); g.arc(R() * w, R() * h, 4 + R() * 20, 0, TAU); g.fill(); }
    }),
    shadow: () => canvasTex(256, 256, (g) => {
      const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128);
      gr.addColorStop(0, 'rgba(40,30,20,.55)'); gr.addColorStop(.55, 'rgba(40,30,20,.22)'); gr.addColorStop(1, 'rgba(40,30,20,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    }, false),
  };
  TEX[name] = T[name]();
  return TEX[name];
}

/* ---------- géométries de base ---------- */
const GEO = {};
function geo(name) {
  if (GEO[name]) return GEO[name];
  let g;
  switch (name) {
    case 'cube': g = new RoundedBoxGeometry(1, 1, 1, 2, .16); break;
    case 'disc': g = new THREE.CylinderGeometry(1, 1, 1, 22, 1); break;
    case 'bean': g = new THREE.SphereGeometry(1, 10, 7); break;
    case 'seed': g = new THREE.SphereGeometry(1, 6, 4); break;
    case 'ball': g = new THREE.SphereGeometry(1, 12, 9); break;
    case 'shrimp': g = new THREE.TorusGeometry(1, .46, 8, 18, Math.PI * 1.35); break;
    case 'cashew': g = new THREE.TorusGeometry(1, .55, 7, 12, Math.PI * 1.05); break;
    case 'ring': g = new THREE.TorusGeometry(1, .38, 5, 10); break;
    case 'flake': g = new THREE.IcosahedronGeometry(1, 0); break;
    case 'cluster': { g = new THREE.IcosahedronGeometry(1, 1); const p = g.attributes.position, r = rng(7); for (let i = 0; i < p.count; i++) { const k = .7 + r() * .55; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); break; }
    case 'berry': { g = new THREE.IcosahedronGeometry(1, 2); const p = g.attributes.position; const v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + .09 * Math.sin(v.x * 9) * Math.sin(v.y * 9) * Math.sin(v.z * 9); p.setXYZ(i, v.x * n, v.y * n, v.z * n); } g.computeVertexNormals(); break; }
    case 'half': g = new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI / 2); break;
    case 'strip': case 'weed': {
      const long = name === 'weed';
      g = new THREE.BoxGeometry(1, 1, 1, long ? 14 : 8, 1, 1);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i);
        p.setY(i, p.getY(i) + Math.sin(x * (long ? 9 : 4)) * (long ? .9 : 1.6) + x * x * 2.2);
        p.setZ(i, p.getZ(i) + Math.sin(x * 5 + 1) * (long ? 1.2 : .6));
      }
      g.computeVertexNormals(); break;
    }
    case 'leaf': {
      g = new THREE.CircleGeometry(1, 16); const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setXYZ(i, x * 1.5, y * .95, -(x * x) * .35 - y * y * .25); }
      g.rotateX(-Math.PI / 2); g.computeVertexNormals(); break;
    }
    case 'dollop': {
      const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(Math.max(.001, (1 - t) * (1 - t * .25)) * (1 + .06 * Math.sin(t * 18)), t * 1.15)); }
      g = new THREE.LatheGeometry(pts, 40); const p = g.attributes.position; const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.z, v.x); const k = 1 + .14 * Math.sin(a * 8 + v.y * 6); const tw = v.y * 1.6; const x = v.x * k, z = v.z * k; p.setXYZ(i, x * Math.cos(tw) - z * Math.sin(tw), v.y, x * Math.sin(tw) + z * Math.cos(tw)); }
      g.computeVertexNormals(); break;
    }
    case 'pod': g = new THREE.CapsuleGeometry(.5, 1.2, 4, 8); break;
  }
  GEO[name] = g; return g;
}

/* ---------- matières ---------- */
const MAT = {};
function mat(name) {
  if (MAT[name]) return MAT[name];
  const S = (o) => new THREE.MeshStandardMaterial(o);
  const P = (o) => new THREE.MeshPhysicalMaterial(o);
  const M = {
    salmon: () => P({ map: tex('salmon'), roughness: .38, clearcoat: .6, clearcoatRoughness: .3 }),
    tuna: () => P({ color: '#9e1f2c', roughness: .35, clearcoat: .7, clearcoatRoughness: .25 }),
    chicken: () => P({ color: '#a8561f', roughness: .45, clearcoat: .5, clearcoatRoughness: .35 }),
    tofu: () => S({ color: '#f1e3c4', roughness: .75 }),
    shrimp: () => P({ map: tex('shrimp'), roughness: .4, clearcoat: .5 }),
    avocado: () => P({ color: '#a9c93f', roughness: .42, clearcoat: .3 }),
    mango: () => P({ color: '#ffb21c', roughness: .35, clearcoat: .4, sheen: .3 }),
    pineapple: () => S({ color: '#f7d65a', roughness: .5 }),
    edamame: () => S({ color: '#7fb93a', roughness: .45 }),
    pomegranate: () => P({ color: '#a50f2a', roughness: .12, clearcoat: 1, clearcoatRoughness: .05 }),
    cabbage: () => S({ color: '#ffffff', roughness: .55 }),
    wakame: () => P({ color: '#2f6a12', roughness: .22, clearcoat: 1 }),
    seed: () => S({ color: '#ffffff', roughness: .6 }),
    onion: () => S({ color: '#b2702a', roughness: .8 }),
    scallion: () => S({ color: '#64b33a', roughness: .5 }),
    cream: () => P({ color: '#f3ead6', roughness: .5, clearcoat: .3, sheen: .5, sheenColor: new THREE.Color('#ffffff') }),
    leaf: () => S({ color: '#2f6f2a', roughness: .5, side: THREE.DoubleSide }),
    cashew: () => S({ color: '#e8cf9a', roughness: .55 }),
    tomato: () => P({ color: '#e1291d', roughness: .2, clearcoat: 1 }),
    granola: () => S({ color: '#b98446', roughness: .85 }),
    raspberry: () => S({ color: '#c3203c', roughness: .6 }),
    blueberry: () => S({ color: '#2b3358', roughness: .55 }),
    choco: () => S({ color: '#3a2214', roughness: .6 }),
    coconut: () => S({ color: '#fbfaf5', roughness: .8 }),
    pumpkin: () => S({ color: '#4c6b33', roughness: .55 }),
    sunflower: () => S({ color: '#b8ae95', roughness: .7 }),
    chia: () => S({ color: '#2b2b2b', roughness: .6 }),
    discSide: () => S({ color: '#ffffff', roughness: .5 }),
  };
  MAT[name] = M[name](); return MAT[name];
}
function capMats(texName, sideColor, rough = .45) {
  const key = 'cap_' + texName;
  if (!MAT[key]) {
    const cap = new THREE.MeshPhysicalMaterial({ map: tex(texName), roughness: rough, clearcoat: .4 });
    const side = new THREE.MeshStandardMaterial({ color: sideColor, roughness: .5 });
    MAT[key] = [side, cap, cap];
  }
  return MAT[key];
}

/* ---------- catalogue des ingrédients ----------
   kind : chunk (pièces posées dans un secteur), disc (rondelles en tuiles),
          sprinkle (parsemé sur le dessus), single (une seule pièce)            */
export const ING = {
  // protéines
  saumon:   { label: 'Saumon', kind: 'chunk', g: 'cube', m: 'salmon', s: [.085, .07, .085], h: .06, dens: 1.15, tint: ['#ffffff', '#ffe8df'] },
  thon:     { label: 'Thon', kind: 'chunk', g: 'cube', m: 'tuna', s: [.08, .065, .08], h: .06, dens: 1.15, tint: ['#ffffff', '#d98a8a'] },
  poulet:   { label: 'Poulet mariné', kind: 'chunk', g: 'cube', m: 'chicken', s: [.09, .055, .07], h: .055, dens: 1.1, tint: ['#ffffff', '#7a3a10'], jitter: .35 },
  crevettes:{ label: 'Crevettes', kind: 'chunk', g: 'shrimp', m: 'shrimp', s: [.055, .055, .055], h: .06, dens: .9, rotX: true, sprinkleWith: 'sesame' },
  tofu:     { label: 'Tofu mariné', kind: 'chunk', g: 'cube', m: 'tofu', s: [.085, .085, .085], h: .075, dens: 1.1, tint: ['#ffffff', '#e8c98a'] },
  // garnitures
  avocat:   { label: 'Avocat', kind: 'chunk', g: 'cube', m: 'avocado', s: [.07, .065, .07], h: .06, tint: ['#ffffff', '#e2ec7a', '#7fa52e', '#c4dc5a'] },
  mangue:   { label: 'Mangue', kind: 'chunk', g: 'cube', m: 'mango', s: [.075, .07, .075], h: .065, tint: ['#ffffff', '#ffd25c'] },
  ananas:   { label: 'Ananas', kind: 'chunk', g: 'cube', m: 'pineapple', s: [.075, .07, .07], h: .065, tint: ['#ffffff', '#fff1a6'] },
  tofuChunk:{ label: 'Tofu', kind: 'chunk', g: 'cube', m: 'tofu', s: [.08, .08, .08], h: .07 },
  edamame:  { label: 'Edamame', kind: 'chunk', g: 'bean', m: 'edamame', s: [.042, .028, .032], h: .03, dens: 1.5, tint: ['#ffffff', '#a6d45a', '#5f9a2a'] },
  concombre:{ label: 'Concombre', kind: 'disc', cap: 'cucumber', side: '#3c7a2a', r: .085, t: .022, h: .03 },
  radis:    { label: 'Radis', kind: 'disc', cap: 'radish', side: '#e9aab8', r: .075, t: .016, h: .025 },
  banane:   { label: 'Banane', kind: 'disc', cap: 'banana', side: '#f2e6bf', r: .07, t: .022, h: .028, flat: true },
  chou:     { label: 'Chou rouge', kind: 'chunk', g: 'strip', m: 'cabbage', s: [.11, .007, .016], h: .022, dens: 1.3, tint: ['#6d2a6f', '#8a3d86', '#a35aa3', '#4e1a55'] },
  wakame:   { label: 'Algue wakamé', kind: 'chunk', g: 'weed', m: 'wakame', s: [.14, .008, .012], h: .022, dens: 1.5, tint: ['#ffffff', '#9fd36a', '#2c5e12'] },
  mache:    { label: 'Mâche', kind: 'chunk', g: 'leaf', m: 'leaf', s: [.045, .045, .045], h: .02, dens: 1.5, tint: ['#ffffff', '#5aa043', '#1e4f1d'] },
  tomate:   { label: 'Tomate cerise', kind: 'chunk', g: 'half', m: 'tomato', s: [.045, .04, .045], h: .04 },
  cajou:    { label: 'Noix de cajou', kind: 'chunk', g: 'cashew', m: 'cashew', s: [.026, .026, .026], h: .03, dens: 1.4, rotX: true, tint: ['#ffffff', '#f6e2b8', '#d2b075'] },
  courge:   { label: 'Graines de courge', kind: 'chunk', g: 'seed', m: 'pumpkin', s: [.022, .007, .013], h: .012, dens: 1.6, tint: ['#ffffff', '#8aa86a', '#d8d4b8'] },
  tournesol:{ label: 'Graines de tournesol', kind: 'chunk', g: 'seed', m: 'sunflower', s: [.017, .006, .009], h: .01, dens: 1.6 },
  cream:    { label: 'Cream cheese', kind: 'single', g: 'dollop', m: 'cream', s: [.17, .15, .17] },
  citron:   { label: 'Citron vert', kind: 'single', lime: true },
  // parsemés
  grenade:  { label: 'Grenade', kind: 'sprinkle', g: 'ball', m: 'pomegranate', s: [.024, .029, .024], n: 46, tint: ['#ffffff', '#d2203c', '#7d0a1d'] },
  sesame:   { label: 'Graines de sésame', kind: 'sprinkle', g: 'seed', m: 'seed', s: [.011, .004, .007], n: 260, tint: ['#efe2c2', '#e8d6ad', '#2a2a2a'] },
  oignons:  { label: 'Oignons frits', kind: 'sprinkle', g: 'flake', m: 'onion', s: [.03, .012, .022], n: 80, tint: ['#ffffff', '#e0a050', '#8a4e18'] },
  cebette:  { label: 'Cébette', kind: 'sprinkle', g: 'ring', m: 'scallion', s: [.013, .013, .006], n: 90, rotX: true, tint: ['#ffffff', '#b9e08a', '#3f8a20'] },
  chia:     { label: 'Graines de chia', kind: 'sprinkle', g: 'seed', m: 'chia', s: [.006, .004, .005], n: 220, tint: ['#ffffff', '#777777'] },
  coco:     { label: 'Coco râpée', kind: 'sprinkle', g: 'flake', m: 'coconut', s: [.012, .003, .006], n: 260 },
  // smoothie bowls
  granola:  { label: 'Granola', kind: 'chunk', g: 'cluster', m: 'granola', s: [.03, .022, .03], h: .03, dens: 1.6, tint: ['#ffffff', '#d9a865', '#8a5a26'] },
  framboise:{ label: 'Framboise', kind: 'chunk', g: 'berry', m: 'raspberry', s: [.032, .03, .032], h: .045, dens: .6 },
  myrtille: { label: 'Myrtille', kind: 'chunk', g: 'ball', m: 'blueberry', s: [.03, .027, .03], h: .04, dens: 1, tint: ['#ffffff', '#4a5585'] },
  chocolat: { label: 'Chocolat', kind: 'chunk', g: 'flake', m: 'choco', s: [.02, .01, .015], h: .015, dens: 2.5 },
};

// taille réelle à l'écran : on grossit un peu les morceaux pour que le bowl soit bien garni
for (const k in ING) { const I = ING[k]; const f = I.kind === 'sprinkle' ? 1.25 : 1.4; if (I.s) I.s = I.s.map(v => v * f); if (I.h) I.h *= f; if (I.r) { I.r *= 1.3; I.t *= 1.25; } }

/* ---------- les recettes (carte PAIA BOWL Albi) ---------- */
export const PROTEINS = ['saumon', 'thon', 'poulet', 'crevettes', 'tofu'];

/* ---------- construction d'un bowl ---------- */
const BOWL = { r0: .7, r1: 1, h: .64 };
function innerR(y) { return (BOWL.r0 + (BOWL.r1 - BOWL.r0) * (y / BOWL.h)) - .035; }
const SURF = .5;

class HeightMap {
  constructor(n = 48, R = 1) { this.n = n; this.R = R; this.d = new Float32Array(n * n); }
  idx(x, z) { const n = this.n; const i = Math.min(n - 1, Math.max(0, Math.floor((x / this.R + 1) / 2 * n))); const j = Math.min(n - 1, Math.max(0, Math.floor((z / this.R + 1) / 2 * n))); return j * n + i; }
  get(x, z, rad = 0) {
    if (!rad) return this.d[this.idx(x, z)];
    let m = 0; for (const [dx, dz] of [[0, 0], [rad, 0], [-rad, 0], [0, rad], [0, -rad]]) m = Math.max(m, this.d[this.idx(x + dx, z + dz)]);
    return m;
  }
  add(x, z, rad, h) {
    const n = this.n, c = rad / this.R * n / 2;
    const ci = (x / this.R + 1) / 2 * n, cj = (z / this.R + 1) / 2 * n;
    for (let j = Math.floor(cj - c); j <= Math.ceil(cj + c); j++) for (let i = Math.floor(ci - c); i <= Math.ceil(ci + c); i++) {
      if (i < 0 || j < 0 || i >= n || j >= n) continue;
      const dd = Math.hypot(i - ci, j - cj) / Math.max(c, .5); if (dd > 1) continue;
      const k = j * n + i; this.d[k] = Math.max(this.d[k], h * (1 - dd * dd * .5));
    }
  }
}

function dome(r, R) { return .07 * (1 - (r / R) ** 2); }

// zones : liste de { ing, region } ; region = fn(rand) -> [x,z] | null
export class Bowl3D {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.snapshot });
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    r.outputColorSpace = THREE.SRGBColorSpace;
    const scene = this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
    const key = new THREE.DirectionalLight('#fff4e0', 1.6); key.position.set(-2, 4, 2.5); scene.add(key);
    const fill = new THREE.HemisphereLight('#fffaf0', '#b07a40', .5); scene.add(fill);
    this.cam = new THREE.PerspectiveCamera(30, 1, .05, 50);
    this.cam.position.set(0, 3.0, 2.25);
    this.target = new THREE.Vector3(0, .32, 0);
    if (!opts.snapshot) {
      const c = this.controls = new OrbitControls(this.cam, canvas);
      c.target.copy(this.target); c.enableDamping = true; c.dampingFactor = .08; c.enablePan = false;
      c.minDistance = 2.2; c.maxDistance = 6; c.minPolarAngle = .15; c.maxPolarAngle = 1.32;
      c.autoRotate = true; c.autoRotateSpeed = 1.1; c.rotateSpeed = .8;
      c.addEventListener('start', () => { c.autoRotate = false; clearTimeout(this._ar); });
      c.addEventListener('end', () => { clearTimeout(this._ar); this._ar = setTimeout(() => c.autoRotate = true, 3500); });
    } else this.cam.lookAt(this.target);
    // ombre douce sous le bol
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 3.1), new THREE.MeshBasicMaterial({ map: tex('shadow'), transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.position.y = .002; scene.add(sh); this.shadow = sh;
    this.stage = new THREE.Group(); scene.add(this.stage);
    this.items = new THREE.Group(); this.stage.add(this.items);
    this.anims = []; this.groups = {}; this.size = 1; this.sizeTarget = 1;
    this.clock = new THREE.Clock(); this.running = !opts.snapshot;
    if (this.running) { this._loop = () => { if (!this.paused) this.frame(); this._raf = requestAnimationFrame(this._loop); }; this._loop(); }
  }
  resize(w, h) {
    this.renderer.setSize(w, h, false);
    this.cam.aspect = w / h;
    // le bol (rayon ~1.15) doit tenir en largeur comme en hauteur
    const vf = THREE.MathUtils.degToRad(30); const hf = 2 * Math.atan(Math.tan(vf / 2) * this.cam.aspect);
    const fit = 1.32 / Math.sin(Math.min(vf, hf) / 2);
    const dir = this.cam.position.clone().sub(this.target).normalize();
    this.cam.position.copy(this.target).addScaledVector(dir, Math.max(fit, 3.2));
    if (this.controls) { this.controls.maxDistance = fit * 1.6; this.controls.minDistance = fit * .55; }
    this.cam.updateProjectionMatrix();
  }
  /* ---- le contenant ---- */
  makeVessel(type) {
    if (this.vessel) { this.stage.remove(this.vessel); }
    const g = new THREE.Group();
    const { r0, r1, h } = BOWL;
    if (type === 'kraft') {
      const pts = [];
      pts.push(new THREE.Vector2(0, 0.004), new THREE.Vector2(r0 - .03, 0.004), new THREE.Vector2(r0, .02));
      for (let i = 1; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(r0 + (r1 - r0) * t, .02 + (h - .02) * t)); }
      pts.push(new THREE.Vector2(r1 + .012, h + .006), new THREE.Vector2(r1 + .02, h - .01), new THREE.Vector2(r1 - .012, h - .004));
      for (let i = 12; i >= 0; i--) { const t = i / 12; pts.push(new THREE.Vector2(r0 + (r1 - r0) * t - .02, .03 + (h - .03) * t)); }
      pts.push(new THREE.Vector2(0, .03));
      const k = tex('kraft'); k.wrapS = k.wrapT = THREE.RepeatWrapping; k.repeat.set(3, 1);
      const m = new THREE.MeshStandardMaterial({ map: k, roughness: .9, side: THREE.DoubleSide });
      g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 96), m));
    } else {
      // bol en céramique blanche (smoothie bowls)
      const pts = [];
      for (let i = 0; i <= 14; i++) { const t = i / 14; const a = t * Math.PI / 2; pts.push(new THREE.Vector2(.45 + Math.sin(a) * .58, .02 + (1 - Math.cos(a)) * .6 * .95)); }
      pts.unshift(new THREE.Vector2(0, .02)); pts.unshift(new THREE.Vector2(.34, 0)); pts.unshift(new THREE.Vector2(0, 0));
      const top = pts[pts.length - 1];
      pts.push(new THREE.Vector2(top.x - .012, top.y + .012), new THREE.Vector2(top.x - .035, top.y));
      for (let i = 14; i >= 0; i--) { const t = i / 14; const a = t * Math.PI / 2; pts.push(new THREE.Vector2(.43 + Math.sin(a) * .55 - .01, .05 + (1 - Math.cos(a)) * .6 * .92)); }
      pts.push(new THREE.Vector2(0, .05));
      const m = new THREE.MeshPhysicalMaterial({ color: '#f7f4ee', roughness: .18, clearcoat: 1, clearcoatRoughness: .08 });
      const mesh = new THREE.Mesh(new THREE.LatheGeometry(pts, 96), m); g.add(mesh);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(top.x - .017, .013, 8, 96), new THREE.MeshPhysicalMaterial({ color: '#c9a56a', roughness: .3, metalness: .2 }));
      rim.rotation.x = Math.PI / 2; rim.position.y = top.y + .004; g.add(rim);
    }
    this.vessel = g; this.vesselType = type; this.stage.add(g);
  }
  /* ---- base : riz ou smoothie ---- */
  makeBase(type, color) {
    const grp = new THREE.Group();
    if (type === 'rice') {
      const R = innerR(SURF);
      const geo0 = new THREE.CircleGeometry(R, 64); const p = geo0.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const r = Math.hypot(x, y); p.setZ(i, dome(r, R) * .6); }
      geo0.rotateX(-Math.PI / 2); geo0.translate(0, SURF, 0); geo0.computeVertexNormals();
      const t = tex('rice'); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.5, 2.5);
      grp.add(new THREE.Mesh(geo0, new THREE.MeshStandardMaterial({ map: t, roughness: .7 })));
      // grains
      const n = 900, im = new THREE.InstancedMesh(geo('seed'), new THREE.MeshStandardMaterial({ color: '#f7f3ea', roughness: .45 }), n);
      const r = rng(5), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      for (let i = 0; i < n; i++) {
        const rr = Math.sqrt(r()) * R * .98, a = r() * TAU; const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
        q.setFromEuler(e.set(r() * .6, r() * TAU, r() * .6));
        m4.compose(new THREE.Vector3(x, SURF + dome(rr, R) * .6 + .006, z), q, new THREE.Vector3(.017, .0075, .0075)); im.setMatrixAt(i, m4);
      }
      grp.add(im);
    } else {
      const R = .98;
      const g0 = new THREE.CircleGeometry(R, 72); const p = g0.attributes.position; const r = rng(3);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, .02 * Math.sin(x * 6 + r()) * Math.sin(y * 5) + .03 * (1 - (x * x + y * y))); }
      g0.rotateX(-Math.PI / 2); g0.translate(0, .5, 0); g0.computeVertexNormals();
      const t = tex('smooth'); t.wrapS = t.wrapT = THREE.RepeatWrapping;
      grp.add(new THREE.Mesh(g0, new THREE.MeshPhysicalMaterial({ color, roughness: .42, clearcoat: .35, clearcoatRoughness: .5, bumpMap: t, bumpScale: .6 })));
    }
    return grp;
  }

  /* ---- placement des ingrédients ---- */
  // dish = { vessel:'kraft'|'ceramic', base:'rice'|{smoothie:color}, layout:'ring'|'half'|'bands', protein, zones:[...ids], sprinkles:[...], singles:[...] }
  build(dish, { animate = true } = {}) {
    this.dish = dish;
    const old = this.items;
    if (old) { const t0 = performance.now(); this.anims.push({ t0, dur: 260, fn: (k) => { old.scale.setScalar(1 - k * .9); old.position.y = k * .25; if (k >= 1) { this.stage.remove(old); } } }); }
    if (dish.vessel === 'kraft') return this.buildReal(dish, animate);
    if (this.vesselType !== dish.vessel) this.makeVessel(dish.vessel);
    if (this.vessel) this.vessel.visible = true;
    const items = this.items = new THREE.Group(); this.stage.add(items);
    this.groups = {}; this.real = null;
    const isSmoothie = dish.vessel === 'ceramic';
    const base = this.makeBase(isSmoothie ? 'smoothie' : 'rice', dish.smoothie);
    items.add(base);
    const surfY = isSmoothie ? .53 : SURF;
    const R = isSmoothie ? .9 : innerR(SURF) * .96;
    const hm = new HeightMap(56, 1.05);
    const r = rng(dish.seed || 11);
    const zones = [];
    const list = dish.zones.slice();
    let order = 0;
    if (dish.layout === 'ring') {
      const protR = .4;
      if (dish.protein) zones.push({ id: dish.protein, region: () => { const rr = Math.sqrt(r()) * protR, a = r() * TAU; return [Math.cos(a) * rr, Math.sin(a) * rr]; }, area: Math.PI * protR * protR });
      const n = list.length, a0 = r() * TAU;
      list.forEach((id, i) => {
        const s0 = a0 + i * TAU / n + .04, s1 = a0 + (i + 1) * TAU / n - .04;
        const rin = dish.protein ? protR * .82 : 0;
        zones.push({ id, region: () => { const rr = Math.sqrt(r() * (R * R - rin * rin) + rin * rin), a = s0 + r() * (s1 - s0); return [Math.cos(a) * rr, Math.sin(a) * rr]; }, area: (s1 - s0) / 2 * (R * R - rin * rin), mid: (s0 + s1) / 2 });
      });
    } else if (dish.layout === 'half') {
      // chirashi : protéine sur une moitié, garnitures sur l'autre
      const all = [dish.protein, ...list]; const n = all.length; const span = [Math.PI, ...list.map(() => Math.PI / list.length)];
      let a = -Math.PI / 2 - .2;
      all.forEach((id, i) => { const s0 = a + .02, s1 = a + span[i] - .02; a += span[i]; zones.push({ id, region: () => { const rr = Math.sqrt(r()) * R, aa = s0 + r() * (s1 - s0); return [Math.cos(aa) * rr, Math.sin(aa) * rr]; }, area: (s1 - s0) / 2 * R * R, mid: (s0 + s1) / 2 }); });
    } else if (dish.layout === 'bands') {
      const n = list.length, w = Math.min(.42, 1.7 / n);
      list.forEach((id, i) => {
        const zc = (i - (n - 1) / 2) * w;
        zones.push({ id, region: () => { const z = zc + (r() - .5) * w * .9; const lim = Math.sqrt(Math.max(0, R * R - z * z)) * .92; const x = (r() * 2 - 1) * lim; return [x * Math.cos(.5) - z * Math.sin(.5), x * Math.sin(.5) + z * Math.cos(.5)]; }, area: w * 2 * Math.sqrt(Math.max(.01, R * R - zc * zc)) * .9 });
      });
    }
    // pièces des zones
    for (const z of zones) this.place(z.id, z, items, hm, r, surfY, R, order++, isSmoothie);
    // pièces uniques
    (dish.singles || []).forEach((id) => this.placeSingle(id, items, hm, r, surfY, R, order++, zones));
    // parsemés
    (dish.sprinkles || []).forEach((id) => this.sprinkle(id, items, hm, r, surfY, R, order++, dish.sprinkleZone));
    if (dish.sauce) this.drizzle(dish.sauce, items, hm, r, surfY, R, order++);
    if (!animate) { for (const a of this.anims) a.fn(1); this.anims = this.anims.filter(() => false); }
    this.updateSize(true);
  }

  /* ---- bol réaliste (module ChatGPT) ---- */
  buildReal(dish, animate) {
    if (this.vessel) this.vessel.visible = false;
    const items = this.items = new THREE.Group(); this.stage.add(items);
    this.groups = {};
    const bowl = this.real = buildBowl({
      protein: dish.protein || 'saumon',
      toppings: (dish.zones || []).map(gname),
      sprinkles: (dish.sprinkles || []).map(gname),
      singles: (dish.singles || []).map(gname),
      seed: 17082 + (dish.seed || 0) * 977,
    });
    const wrap = new THREE.Group(); wrap.scale.setScalar(REAL); wrap.add(bowl); items.add(wrap);
    // une remise à zéro des ressources quand le bol est remplacé
    const old = this._oldReal; this._oldReal = bowl; if (old) setTimeout(() => old.dispose(), 600);
    // chute des ingrédients, famille par famille
    let order = 0;
    for (const m of [...bowl.children]) {
      const k = m.name; if (k === 'kraft' || k.startsWith('riz')) continue;
      (this.groups[k] = this.groups[k] || []).push({ mesh: m });
      const t0 = performance.now() + order++ * 140;
      m.position.y = .12;
      this.anims.push({ t0, dur: 900, fn: (t) => { m.position.y = (1 - bounce(t)) * .12; } });
    }
    if (dish.sauce) this.drizzleReal(dish.sauce, items, bowl, order);
    if (!animate) { for (const a of this.anims) a.fn(1); this.anims = []; }
    this.updateSize(true);
  }
  drizzleReal(sauce, parent, bowl, order) {
    const C = { 'Spicy mayo': '#f08a3c', 'Soja salé': '#4a2612', 'Soja sucré': '#6b3414', 'Sauce tropical': '#f5b21f', 'Ponzu lime': '#c9a24a' }[sauce] || '#6b3414';
    bowl.updateMatrixWorld(true);
    const targets = bowl.children.filter(o => o.isMesh && !o.isInstancedMesh && o.name !== 'kraft');
    const ray = new THREE.Raycaster(); const down = new THREE.Vector3(0, -1, 0); const R = .82, n = 7, pts = [];
    for (let i = 0; i <= n * 8; i++) {
      const t = i / (n * 8); const z = (t - .5) * 1.5; const x = Math.sin(t * Math.PI * n) * Math.sqrt(Math.max(0, R * R * .8 - z * z)) * .85;
      const xr = x * Math.cos(.7) - z * Math.sin(.7), zr = x * Math.sin(.7) + z * Math.cos(.7);
      const sx = xr * this.stage.scale.x, sz = zr * this.stage.scale.x;
      ray.set(new THREE.Vector3(sx, 5, sz), down);
      const hit = ray.intersectObjects(targets, false)[0];
      pts.push(new THREE.Vector3(xr, (hit ? hit.point.y / this.stage.scale.y : .8) + .025, zr));
    }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, .017, 6);
    const mesh = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: C, roughness: .15, clearcoat: 1 })); parent.add(mesh);
    const t0 = performance.now() + order * 140; g.setDrawRange(0, 0);
    const total = g.index.count;
    this.anims.push({ t0, dur: 1100, fn: (k) => g.setDrawRange(0, Math.floor(total * k / 6) * 6) });
    this.groups.__sauce = [{ mesh }];
  }
  _inst(id, n, g, m) {
    const im = new THREE.InstancedMesh(g, m, n); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false;
    return im;
  }
  _register(id, im, mats, order, kind) {
    this.groups[id] = this.groups[id] || []; this.groups[id].push({ im, mats });
    // animation de chute
    const t0 = performance.now() + order * 140; const n = mats.length;
    const delays = mats.map(() => Math.random() * 380);
    const m4 = new THREE.Matrix4(), off = new THREE.Matrix4();
    const set = (k0) => {
      for (let i = 0; i < n; i++) {
        let k = Math.min(1, Math.max(0, (k0 * (1000 + 380) - delays[i]) / 700));
        const y = (1 - bounce(k)) * 1.6;
        off.makeTranslation(0, y, 0); m4.multiplyMatrices(off, mats[i]); im.setMatrixAt(i, m4);
      }
      im.instanceMatrix.needsUpdate = true;
    };
    set(0);
    this.anims.push({ t0, dur: 1080, fn: (k) => set(k) });
  }
  place(id, zone, parent, hm, r, surfY, R, order, smooth) {
    const I = ING[id]; if (!I) return;
    if (I.kind === 'sprinkle') return this.sprinkle(id, parent, hm, r, surfY, R, order, zone);
    if (I.kind === 'single') return this.placeSingle(id, parent, hm, r, surfY, R, order, [zone]);
    const isDisc = I.kind === 'disc';
    const u = ['cube', 'strip', 'weed'].includes(I.g) ? 1 : I.g === 'leaf' ? 2.6 : 2;
    const foot = isDisc ? (I.r * 2 * .62) ** 2 : I.s[0] * u * I.s[2] * u * .95;
    const n = Math.max(3, Math.min(600, Math.round(zone.area / foot * (I.dens || 1.7) * (smooth ? .55 : 1))));
    const mats = []; const tints = [];
    const q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    const tries = n * 6;
    for (let t = 0; t < tries && mats.length < n; t++) {
      const p = zone.region(); if (!p) continue;
      const [x, z] = p; const rr = Math.hypot(x, z); if (rr > R) continue;
      const base = surfY + (smooth ? 0 : dome(rr, R));
      const hh = hm.get(x, z, isDisc ? I.r * .5 : I.s[0] * .7);
      const y0 = Math.max(base, hh);
      if (y0 - base > (isDisc ? .12 : .17)) continue;
      if (isDisc) {
        // rondelles en tuiles, penchées vers l'extérieur
        const out = Math.atan2(z, x);
        const tilt = I.flat ? .1 + r() * .15 : .35 + r() * .35;
        q.setFromEuler(e.set(0, -out, 0)); const q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -tilt);
        q.multiply(q2);
        sc.set(I.r * (.9 + r() * .2), I.t, I.r * (.9 + r() * .2));
        v.set(x, y0 + I.r * Math.sin(tilt) * .5 + I.t / 2, z);
        hm.add(x, z, I.r * .8, y0 + I.h);
      } else {
        const j = I.jitter || .2;
        sc.set(I.s[0] * (1 - j / 2 + r() * j), I.s[1] * (1 - j / 2 + r() * j), I.s[2] * (1 - j / 2 + r() * j));
        if (I.rotX) e.set(Math.PI / 2 + (r() - .5) * .6, r() * TAU, (r() - .5) * .5);
        else e.set((r() - .5) * .5, r() * TAU, (r() - .5) * .5);
        q.setFromEuler(e);
        v.set(x, y0 + sc.y * .55, z);
        hm.add(x, z, Math.max(sc.x, sc.z) * .9, y0 + I.h * (.8 + r() * .4));
      }
      mats.push(new THREE.Matrix4().compose(v.clone(), q.clone(), sc.clone()));
      if (I.tint) tints.push(new THREE.Color(I.tint[Math.floor(r() * I.tint.length)]).lerp(new THREE.Color('#ffffff'), r() * .15));
    }
    if (!mats.length) return;
    const g = isDisc ? geo('disc') : geo(I.g);
    const m = isDisc ? capMats(I.cap, I.side) : mat(I.m);
    const im = this._inst(id, mats.length, g, m);
    tints.forEach((c, i) => im.setColorAt(i, c));
    parent.add(im); this._register(id, im, mats, order);
    if (I.sprinkleWith) this.sprinkle(I.sprinkleWith, parent, hm, r, surfY, R, order + .5, zone, 70);
  }
  placeSingle(id, parent, hm, r, surfY, R, order, zones) {
    const I = ING[id];
    const z = zones && zones.find(o => o.mid !== undefined);
    let a = z ? z.mid + .35 : r() * TAU; if (id === 'cream') a += Math.PI * .9;
    const rr = R * (id === 'citron' ? .62 : .55); const x = Math.cos(a) * rr, zz = Math.sin(a) * rr;
    const y0 = Math.max(surfY + dome(rr, R), hm.get(x, zz, .1));
    if (I.lime) {
      // rondelle de citron vert posée de biais
      const tilt = .85;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a, 0)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), tilt));
      const mats = [new THREE.Matrix4().compose(new THREE.Vector3(x, y0 + .1, zz), q, new THREE.Vector3(.19, .035, .19))];
      const im = this._inst(id, 1, geo('disc'), capMats('lime', '#3d7d17', .3)); parent.add(im); this._register(id, im, mats, order);
      hm.add(x, zz, .14, y0 + .1);
      return;
    }
    const mats = [new THREE.Matrix4().compose(new THREE.Vector3(x, y0 - .01, zz), new THREE.Quaternion(), new THREE.Vector3(...I.s))];
    const im = this._inst(id, 1, geo(I.g), mat(I.m)); parent.add(im); this._register(id, im, mats, order);
    hm.add(x, zz, I.s[0], y0 + I.s[1] * 1.1);
    if (id === 'cream') { // graines de sésame sur la crème, comme sur la photo
      this.sprinkle('sesame', parent, hm, r, surfY, R, order + .3, { region: () => { const b = r() * TAU, c = Math.sqrt(r()) * .1; return [x + Math.cos(b) * c, zz + Math.sin(b) * c]; } }, 25);
    }
  }
  sprinkle(id, parent, hm, r, surfY, R, order, zone, count) {
    const I = ING[id]; const n = count || I.n;
    const mats = [], tints = [];
    const q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < n; i++) {
      let p = zone && zone.region ? zone.region() : null;
      if (!p) { const rr = Math.sqrt(r()) * R * .95, a = r() * TAU; p = [Math.cos(a) * rr, Math.sin(a) * rr]; }
      const [x, z] = p; const rr = Math.hypot(x, z); if (rr > R) continue;
      const y = Math.max(surfY + dome(rr, R), hm.get(x, z, .02)) + I.s[1] * .7;
      if (I.rotX) e.set(Math.PI / 2 + (r() - .5) * .8, r() * TAU, 0); else e.set((r() - .5) * .8, r() * TAU, (r() - .5) * .8);
      q.setFromEuler(e);
      const k = .8 + r() * .4;
      mats.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), q.clone(), new THREE.Vector3(I.s[0] * k, I.s[1] * k, I.s[2] * k)));
      if (I.tint) tints.push(new THREE.Color(I.tint[Math.floor(r() * I.tint.length)]));
    }
    const im = this._inst(id, mats.length, geo(I.g), mat(I.m));
    tints.forEach((c, i) => im.setColorAt(i, c));
    parent.add(im); this._register(id, im, mats, order);
  }
  drizzle(sauce, parent, hm, r, surfY, R, order) {
    const C = { 'Spicy mayo': '#f08a3c', 'Soja salé': '#4a2612', 'Soja sucré': '#6b3414', 'Sauce tropical': '#f5b21f', 'Ponzu lime': '#c9a24a' }[sauce] || '#6b3414';
    const pts = []; const n = 7;
    for (let i = 0; i <= n * 8; i++) {
      const t = i / (n * 8); const z = (t - .5) * 1.5; const x = Math.sin(t * Math.PI * n) * Math.sqrt(Math.max(0, R * R * .8 - z * z)) * .85;
      const xr = x * Math.cos(.7) - z * Math.sin(.7), zr = x * Math.sin(.7) + z * Math.cos(.7);
      pts.push(new THREE.Vector3(xr, Math.max(surfY + dome(Math.hypot(xr, zr), R), hm.get(xr, zr, .03)) + .03, zr));
    }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, .017, 6);
    const m = new THREE.MeshPhysicalMaterial({ color: C, roughness: .15, clearcoat: 1 });
    const mesh = new THREE.Mesh(g, m); parent.add(mesh);
    const t0 = performance.now() + order * 140; g.setDrawRange(0, 0);
    const total = g.index.count;
    this.anims.push({ t0, dur: 1100, fn: (k) => g.setDrawRange(0, Math.floor(total * k / 6) * 6) });
    this.groups.__sauce = [{ mesh }];
  }
  /* ---- interactions ---- */
  bump(id) {
    const t0 = performance.now();
    if (this.real) {
      for (const k of (GPT_KEY[id] || [id])) for (const { mesh } of (this.groups[k] || [])) {
        this.anims.push({ t0, dur: 900, fn: (t) => { mesh.position.y = Math.sin(Math.min(1, t * 1.25) * Math.PI) * .02; } });
      }
      return;
    }
    const arr = this.groups[id]; if (!arr) return;
    for (const { im, mats } of arr) {
      const m4 = new THREE.Matrix4(), off = new THREE.Matrix4();
      this.anims.push({ t0, dur: 900, fn: (k) => {
        const y = Math.sin(Math.min(1, k * 1.25) * Math.PI) * .22;
        for (let i = 0; i < mats.length; i++) { off.makeTranslation(0, y * (0.8 + (i % 5) * .08), 0); m4.multiplyMatrices(off, mats[i]); im.setMatrixAt(i, m4); }
        im.instanceMatrix.needsUpdate = true;
      } });
    }
  }
  /* ---- export pour la réalité augmentée (GLB à taille réelle) ---- */
  async exportGLB(large) {
    if (this.real) { // déjà en mètres : on exporte le bol tel quel
      const root = new THREE.Group(); const c = this.real.clone(); c.scale.setScalar(large ? 1.11 : 1); c.position.set(0, 0, 0);
      c.traverse(o => { if (o.isMesh && o.name !== 'kraft' && !o.name.startsWith('riz')) o.position.y = 0; });
      // grains de riz : instances -> un seul maillage (Quick Look et le cadrage ignorent les instances)
      for (const o of [...c.children]) if (o.isInstancedMesh) {
        const m4 = new THREE.Matrix4(), geos = [];
        const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', o.geometry.attributes.position); g0.setAttribute('normal', o.geometry.attributes.normal); g0.setIndex(o.geometry.index);
        for (let i = 0; i < o.count; i += 2) { o.getMatrixAt(i, m4); const g = g0.clone(); g.applyMatrix4(m4); geos.push(g); }
        const mat = o.material.clone(); mat.map = null; mat.bumpMap = null; mat.vertexColors = false;
        const merged = new THREE.Mesh(mergeGeometries(geos), mat); merged.name = o.name;
        c.remove(o); c.add(merged);
      }
      root.add(c);
      if (this.groups.__sauce) { const s = this.groups.__sauce[0].mesh; const m = new THREE.Mesh(s.geometry.clone(), s.material); m.geometry.setDrawRange(0, Infinity); m.scale.setScalar((large ? 1.11 : 1) / REAL); root.add(m); }
      const buf = await new GLTFExporter().parseAsync(root, { binary: true, maxTextureSize: 256 });
      return new Blob([buf], { type: 'model/gltf-binary' });
    }
    const root = new THREE.Group();
    const real = new THREE.Group(); real.scale.setScalar(large ? .1 : .09); root.add(real); // bol ≈ 18 cm (20 cm en Large)
    const simple = { cube: new THREE.BoxGeometry(1, 1, 1) };
    const sub = (g, grp) => { // extrait un groupe d'une géométrie indexée
      if (!grp) return g;
      const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]);
      o.setIndex(Array.from(g.index.array.slice(grp.start, grp.start + grp.count))); return o;
    };
    const flat = (m, tint) => { const c = m.clone(); if (tint) c.color = c.color.clone().multiply(tint); c.side = THREE.DoubleSide; return c; };
    this.vessel.traverse(o => { if (o.isMesh) { const c = o.clone(); c.material = flat(o.material); real.add(c); } });
    const meshMats = new Map(); for (const id in this.groups) for (const e of this.groups[id]) if (e.im) meshMats.set(e.im, e.mats);
    this.items.traverse(o => {
      if (o.isInstancedMesh) {
        const mats = meshMats.get(o) || []; if (!mats.length) return;
        let tint = null;
        if (o.instanceColor) { tint = new THREE.Color(0, 0, 0); const c = new THREE.Color(); for (let i = 0; i < o.count; i++) { o.getColorAt(i, c); tint.r += c.r; tint.g += c.g; tint.b += c.b; } tint.multiplyScalar(1 / o.count); }
        let g0 = o.geometry; for (const k in simple) if (GEO[k] === g0) g0 = simple[k];
        const parts = Array.isArray(o.material) ? g0.groups.map((gr, i) => [sub(g0, gr), o.material[gr.materialIndex ?? i]]) : [[g0, o.material]];
        for (const [g, m] of parts) {
          const geos = mats.map(mx => { const c = (g.index ? g : g).clone(); c.applyMatrix4(mx); return c; });
          const merged = mergeGeometries(geos.map(x => { const y = new THREE.BufferGeometry(); y.setAttribute('position', x.attributes.position); y.setAttribute('normal', x.attributes.normal); y.setAttribute('uv', x.attributes.uv || new THREE.BufferAttribute(new Float32Array(x.attributes.position.count * 2), 2)); if (x.index) y.setIndex(x.index); return y; }));
          if (merged) real.add(new THREE.Mesh(merged, flat(m, tint)));
        }
      } else if (o.isMesh) { const c = new THREE.Mesh(o.geometry.clone(), flat(o.material)); c.geometry.setDrawRange(0, Infinity); real.add(c); }
    });
    const buf = await new GLTFExporter().parseAsync(root, { binary: true });
    return new Blob([buf], { type: 'model/gltf-binary' });
  }
  setSize(L) { this.sizeTarget = L ? 1.13 : 1; }
  updateSize(force) { if (force) this.size = this.sizeTarget; this.stage.scale.setScalar(this.size); this.shadow.scale.setScalar(this.size); }
  frame() {
    const now = performance.now();
    if (this.anims.length) {
      this.anims = this.anims.filter((a) => { if (now < a.t0) return true; const k = Math.min(1, (now - a.t0) / a.dur); a.fn(k); return k < 1; });
    }
    this.size += (this.sizeTarget - this.size) * .12; this.updateSize();
    if (this.controls) this.controls.update();
    this.renderer.render(this.scene, this.cam);
  }
  snapshot(dish, size = 320) {
    this.renderer.setSize(size, size, false); this.cam.aspect = 1; this.cam.position.set(0, 3.1, 2.1); this.cam.lookAt(this.target); this.cam.updateProjectionMatrix();
    this.build(dish, { animate: false });
    for (const a of this.anims) a.fn(1); this.anims = [];
    this.renderer.render(this.scene, this.cam);
    return this.canvas.toDataURL('image/webp', .85);
  }
  dispose() { cancelAnimationFrame(this._raf); this.renderer.dispose(); }
}
function bounce(x) {
  const n1 = 7.5625, d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + .75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + .9375;
  return n1 * (x -= 2.625 / d1) * x + .984375;
}
