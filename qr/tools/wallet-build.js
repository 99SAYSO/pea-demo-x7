/* Prépare la carte Google Wallet d'un commerce (à lancer depuis la racine du repo) :
     python3 -m http.server 8765 &   puis   node qr/tools/wallet-build.js <commerce>
   Écrit qr/wallet/<commerce>/hero-0.png … hero-<n>.png (bande de tampons 1032×336)
   et met à jour qr/wallet/shops.json, lu par le serveur Google Wallet (wallet-worker/). */
const { chromium } = require("playwright"); const fs = require("fs"); const path = require("path");
const BASE = "https://99sayso.github.io/pea-demo-x7/qr/";
global.window = {}; require(path.resolve("qr/shops.js")); require(path.resolve("qr/carte.js"));
const SHOPS = window.SHOPS, id = process.argv[2];
if (!SHOPS[id]) { console.error("Commerce inconnu : " + id + " (" + Object.keys(SHOPS).join(", ") + ")"); process.exit(1); }
(async () => {
  const S = SHOPS[id], C = window.carteCfg(S), dir = `qr/wallet/${id}`; fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1032, height: 336 } });
  for (let k = 0; k <= C.n; k++) { await p.goto(`http://localhost:8765/qr/carte.html?s=${id}&n=${k}&hero=1`); await p.waitForTimeout(700); await p.screenshot({ path: `${dir}/hero-${k}.png`, clip: { x: 0, y: 0, width: 1032, height: 336 } }); }
  await b.close();
  const abs = u => new URL(u, BASE).href, f = "qr/wallet/shops.json";
  const all = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : {};
  all[id] = { name: S.name, city: S.city, title: C.title, n: C.n, reward: C.reward, sub: C.sub, bg: C.bg, logo: abs(S.icon || S.logo), maps: S.maps, page: BASE + "?s=" + id, hero: BASE + `wallet/${id}/hero-{n}.png` };
  fs.writeFileSync(f, JSON.stringify(all, null, 1)); console.log("OK", id, C.n + 1, "images,", f);
})();
