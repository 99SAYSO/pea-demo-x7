/* Serveur Google Wallet des cartes de fidélité Habitué / QR de table (Cloudflare Worker, gratuit).
   Variables : ISSUER_ID. Secret : SA_JSON = contenu complet du fichier de clé JSON du compte de service (ou SA_EMAIL + SA_KEY).
   KV : SHOPS = HABITUE_SHOPS (commerces Habitué, écrits par habitue-paiement après paiement ; champ caisse = SHA-256 du code à 6 chiffres,
        statut canceled = refusé), CAISSE = HABITUE_CAISSE (compteurs du jour). Sinon qr/wallet/shops.json (QR de table, voir qr/tools/wallet-build.js).
   Facultatif : CASH_KEY (code caisse commun aux commerces sans champ caisse).

   GET  /save?s=<commerce>&c=<client>     → « Ajouter à Google Wallet » (carte à 0 tampon si nouvelle)
   GET  /state?s=&c=                       → { n, max } ; avec l'en-tête x-caisse : fiche complète + compteurs du jour
   POST /login?s=      (x-caisse: code)    → vérifie le code caisse, renvoie le commerce + compteurs du jour
   POST /stamp?s=&c=   (x-caisse) { delta } → ajoute (ou retire si négatif, pour « Annuler ») des tampons, notifie le téléphone
   POST /reset?s=&c=   (x-caisse)          → cadeau remis : la carte repart à 0 (+ invitation à laisser un avis Google si option « avis »)
   POST /campagne?s=   (x-caisse) { titre, texte } → message + notification sur toutes les cartes du commerce (option « push », 1 par jour)
   POST /reglages?s=   (x-caisse) { adresse?, maps? } → adresse (alerte de proximité) et lien d'avis Google du commerce
   POST /client?s=&c=  { parrain?, anniv? }  → fiche client (carte web) : parrain (code de l'ami) et anniversaire « MM-JJ »
   GET  /stats?s=      (x-caisse)          → statistiques (option « stats »)
   Tâche planifiée (toutes les heures, 9h-20h) : relances des clients absents (option « relance ») et anniversaires (option « anniv »).
   D1 : DB = habitue (tables clients et passages, créées toutes seules). Parrainage (option « parrain ») : au 1er tampon d'un client
   venu par le lien d'un ami, l'ami gagne 1 tampon (5 par mois au plus). Boutique en plus : plusieurs adresses (S.lieux), boutique choisie en caisse.
   Options payées (S.options, écrites par habitue-paiement) : marque = pas de « Propulsé par Habitué », avis, proxi (Google Wallet
   affiche la carte près de l'adresse : merchantLocations), push. Les commerces du QR de table (sans S.options) ont tout.
   <client> = code de 8 caractères (sans 0/O/1/I), gardé dans le téléphone du client, imprimé sous le QR. Insensible à la casse. */
const SHOPS_URL = "https://99sayso.github.io/pea-demo-x7/qr/wallet/shops.json";
const API = "https://walletobjects.googleapis.com/walletobjects/v1";
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uStr = s => b64u(new TextEncoder().encode(s));
async function key(pem) {
  const der = Uint8Array.from(atob(pem.replace(/-----[^-]+-----|\\n|\s/g, "")), c => c.charCodeAt(0));
  return crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
}
function sa(env) {
  if (env.SA_JSON) { const j = JSON.parse(env.SA_JSON); return { email: j.client_email, key: j.private_key }; }
  return { email: env.SA_EMAIL, key: env.SA_KEY };
}
async function jwt(env, payload) {
  const h = b64uStr(JSON.stringify({ alg: "RS256", typ: "JWT" })), p = b64uStr(JSON.stringify(payload));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", await key(sa(env).key), new TextEncoder().encode(h + "." + p));
  return h + "." + p + "." + b64u(sig);
}
async function token(env) {
  const now = Math.floor(Date.now() / 1000);
  const a = await jwt(env, { iss: sa(env).email, scope: "https://www.googleapis.com/auth/wallet_object.issuer", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=" + a });
  return (await r.json()).access_token;
}
const clean = s => String(s || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
const cleanC = s => clean(s).toUpperCase(); // code client : insensible à la casse (tapé en caisse)
const T = (s, lang = "fr") => ({ defaultValue: { language: lang, value: s } });
function classOf(env, id, S) {
  const uris = [];
  if (S.page) uris.push({ uri: S.page, description: S.pageLabel || "Ma carte", id: "page" });
  if (S.maps && opt(S, "avis")) uris.push({ uri: S.maps, description: "Laisser un avis Google", id: "avis" });
  const c = { id: `${env.ISSUER_ID}.${id}`, issuerName: S.name, programName: S.title || S.name, programLogo: { sourceUri: { uri: S.logo } },
    hexBackgroundColor: S.bg, reviewStatus: "UNDER_REVIEW", countryCode: "FR" };
  if (uris.length) c.linksModuleData = { uris };
  if (opt(S, "proxi") && S.lieux && S.lieux.length) c.merchantLocations = S.lieux.slice(0, 10).map(l => ({ latitude: l.lat, longitude: l.lng }));
  return c;
}
const opt = (S, k) => !S.options || !!S.options[k];
/* lien « laisser un avis » : seulement une adresse Google (fiche, Maps, g.page, lien court) */
const lienAvis = v => { try { const u = new URL(String(v || "").trim()); return u.protocol === "https:" && /(^|\.)(google\.[a-z.]+|goo\.gl|g\.page)$/.test(u.hostname) ? u.href.slice(0, 400) : ""; } catch (e) { return ""; } };
/* adresse → coordonnées (Géoplateforme de l'IGN, gratuite, sans clé, adresses françaises) */
async function geocode(adresse) {
  try {
    const j = await (await fetch("https://data.geopf.fr/geocodage/search?limit=1&q=" + encodeURIComponent(adresse))).json();
    const f = j.features && j.features[0]; if (!f || f.properties.score < 0.45) return null;
    return { adresse: f.properties.label, lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] };
  } catch (e) { return null; }
}
const fmt = c => c.length === 8 ? c.slice(0, 4) + "-" + c.slice(4) : c;
function objectOf(env, id, S, client, n) {
  const o = { id: `${env.ISSUER_ID}.${id}-${client}`, classId: `${env.ISSUER_ID}.${id}`, state: "ACTIVE", accountId: client, accountName: S.title || S.name,
    loyaltyPoints: { label: "Tampons", balance: { string: `${n} / ${S.n}` } },
    secondaryLoyaltyPoints: { label: "Récompense", balance: { string: S.reward } },
    textModulesData: [{ id: "regle", header: "Comment ça marche", body: S.sub + ". " + S.reward + "." }],
    barcode: { type: "QR_CODE", value: `${id}:${client}`, alternateText: fmt(client) } };
  if (S.hero) o.heroImage = { sourceUri: { uri: S.hero.replace("{n}", n) } };
  return o;
}
const CORS = { "access-control-allow-origin": "*", "access-control-allow-methods": "GET,POST", "access-control-allow-headers": "content-type,x-caisse" };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", ...CORS } });
const sha = async t => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))), b => b.toString(16).padStart(2, "0")).join("");
// Commerces : d'abord le KV HABITUE_SHOPS (écrit par habitue-paiement après paiement), sinon qr/wallet/shops.json (QR de table).
async function shopOf(env, id) {
  if (!id) return null;
  if (env.SHOPS) { const k = await env.SHOPS.get(id, "json"); if (k) return Object.defineProperty(k, "_kv", { value: true }); }
  const shops = await (await fetch(SHOPS_URL, { cf: { cacheTtl: 60 } })).json();
  return shops[id] || null;
}
// Code caisse : SHA-256 du code à 6 chiffres dans S.caisse ; sinon CASH_KEY global ; sinon ouvert (démos QR de table).
async function caisseOK(env, S, code) {
  if (S.caisse) return !!code && (await sha(String(code))) === S.caisse;
  if (env.CASH_KEY) return code === env.CASH_KEY;
  return true;
}
const day = () => new Date(Date.now() + 3600e3).toISOString().slice(0, 10); // jour à Paris (UTC+1, assez précis pour un compteur)
async function today(env, id) { return (env.CAISSE && await env.CAISSE.get(`jour:${id}:${day()}`, "json")) || { tampons: 0, cadeaux: 0 }; }
async function count(env, id, dt, dg) {
  if (!env.CAISSE) return;
  const t = await today(env, id); t.tampons = Math.max(0, t.tampons + dt); t.cadeaux = Math.max(0, t.cadeaux + dg);
  await env.CAISSE.put(`jour:${id}:${day()}`, JSON.stringify(t), { expirationTtl: 3 * 86400 });
}
/* Message (et notification) sur une carte ou sur toutes les cartes du commerce. Google : 3 notifications max par carte et par jour. */
async function message(auth, url, header, body, jours = 7) {
  const now = Date.now(), d = t => ({ date: new Date(t).toISOString() });
  return fetch(url + "/addMessage", { method: "POST", headers: auth, body: JSON.stringify({ message: { id: "m" + now, header, body, messageType: "TEXT_AND_NOTIFY", displayInterval: { start: d(now), end: d(now + jours * 86400e3) } } }) });
}
/* Fiche Habitué (KV) → classe Google Wallet : géocode l'adresse et met à jour liens et lieux quand ils changent */
async function sync(env, id, S, force) {
  if (!S._kv) return;
  let chg = false;
  if (S.adresse && !(S.lieux && S.lieux.length)) { // adresse principale puis boutiques en plus
    const l = []; for (const a of [S.adresse, ...(S.autres || []).slice(0, boutiques(S) - 1)]) { const g = await geocode(a); if (g) l.push(g); else if (!l.length) break; }
    if (l.length) { S.lieux = l; chg = true; }
  }
  const c = classOf(env, id, S), sig = await sha(JSON.stringify([c.linksModuleData || null, c.merchantLocations || null]));
  if (force || S.sync !== sig) {
    const r = await fetch(`${API}/loyaltyClass/${c.id}`, { method: "PATCH", headers: { authorization: "Bearer " + (await token(env)), "content-type": "application/json" },
      body: JSON.stringify({ linksModuleData: c.linksModuleData || { uris: [] }, merchantLocations: c.merchantLocations || [], reviewStatus: "UNDER_REVIEW" }) });
    if (r.ok || r.status === 404) { S.sync = sig; chg = true; } // 404 : pas encore de client, la classe sera créée complète au 1er ajout
  }
  if (chg) await env.SHOPS.put(id, JSON.stringify(S));
}
const boutiques = S => 1 + Math.max(0, parseInt((S.options && S.options.boutique) || 0, 10) || 0);
const reglages = S => ({ options: S.options || null, adresse: (S.lieux && S.lieux[0] && S.lieux[0].adresse) || S.adresse || "", lieu: !!(S.lieux && S.lieux.length), maps: S.maps || "", kv: !!S._kv,
  autres: (S.autres || []).map((a, i) => ({ adresse: (S.lieux && S.lieux[i + 1] && S.lieux[i + 1].adresse) || a, lieu: !!(S.lieux && S.lieux[i + 1]) })), boutiques: boutiques(S),
  relanceJours: S.relanceJours || 30, relanceTexte: S.relanceTexte || "", annivCadeau: S.annivCadeau || "" });
const JOUR = 86400e3;
const RELANCE = S => S.relanceTexte || `Ça fait un moment qu'on ne t'a pas vu ! Passe nous voir, ${S.name} t'attend.`;
const ANNIV = S => `Joyeux anniversaire ! Pour fêter ça, ${S.annivCadeau || "un petit cadeau"} t'attend chez ${S.name}. Montre ce message en caisse.`;
/* ── Clients (D1) : premier et dernier passage, anniversaire, parrain, relance envoyée ── */
let pret = false;
async function db(env) {
  if (!env.DB) return null;
  if (!pret) {
    await env.DB.batch([
      env.DB.prepare("CREATE TABLE IF NOT EXISTS clients (shop TEXT, client TEXT, premier INTEGER, dernier INTEGER, visites INTEGER DEFAULT 0, cadeaux INTEGER DEFAULT 0, anniv TEXT, anniv_an INTEGER, parrain TEXT, parrain_ok INTEGER DEFAULT 0, relance INTEGER, PRIMARY KEY (shop, client))"),
      env.DB.prepare("CREATE TABLE IF NOT EXISTS passages (shop TEXT, client TEXT, quand INTEGER, delta INTEGER, cadeau INTEGER DEFAULT 0, boutique INTEGER DEFAULT 0)"),
      env.DB.prepare("CREATE INDEX IF NOT EXISTS passages_shop ON passages (shop, quand)")
    ]);
    pret = true;
  }
  return env.DB;
}
const fiche = async (D, id, c) => D && await D.prepare("SELECT * FROM clients WHERE shop = ? AND client = ?").bind(id, c).first();
/* Ajoute (ou retire) des tampons sur la carte Google d'un client, avec notification. Renvoie false si la carte n'existe pas chez Google. */
async function crediter(env, auth, id, S, c, k, header, body) {
  const oid = `${env.ISSUER_ID}.${id}-${c}`, cur = await fetch(`${API}/loyaltyObject/${oid}`, { headers: auth });
  if (!cur.ok) return false;
  const n = parseInt(((await cur.json()).loyaltyPoints?.balance?.string || "0"), 10) || 0, next = Math.max(0, Math.min(S.n, n + k)), o = objectOf(env, id, S, c, next);
  const patch = { loyaltyPoints: o.loyaltyPoints, notifyPreference: "notifyOnUpdate" }; if (o.heroImage) patch.heroImage = o.heroImage;
  await fetch(`${API}/loyaltyObject/${oid}`, { method: "PATCH", headers: auth, body: JSON.stringify(patch) });
  if (header) await message(auth, `${API}/loyaltyObject/${oid}`, header, body);
  return true;
}
/* Après chaque passage en caisse : fiche client + historique ; 1er passage d'un filleul → +1 tampon au parrain */
async function noter(env, auth, id, S, c, delta, gift, annule, boutique) {
  const D = await db(env); if (!D) return;
  const now = Date.now(), f = await fiche(D, id, c), vis = gift || annule ? 0 : delta > 0 ? 1 : delta < 0 ? -1 : 0;
  await D.batch([
    D.prepare("INSERT INTO clients (shop, client, premier, dernier, visites, cadeaux) VALUES (?1, ?2, ?3, ?3, ?4, ?5) ON CONFLICT (shop, client) DO UPDATE SET dernier = CASE WHEN ?4 > 0 THEN ?3 ELSE dernier END, premier = COALESCE(premier, ?3), visites = MAX(0, visites + ?4), cadeaux = MAX(0, cadeaux + ?5)")
      .bind(id, c, now, vis, gift ? 1 : annule ? -1 : 0),
    D.prepare("INSERT INTO passages (shop, client, quand, delta, cadeau, boutique) VALUES (?, ?, ?, ?, ?, ?)").bind(id, c, now, delta, gift ? 1 : annule ? -1 : 0, boutique || 0)
  ]);
  if (vis > 0 && f && !f.visites && f.parrain && !f.parrain_ok && opt(S, "parrain")) {
    const mois = await D.prepare("SELECT COUNT(*) AS n FROM clients WHERE shop = ? AND parrain = ? AND parrain_ok > ?").bind(id, f.parrain, now - 30 * JOUR).first();
    await D.prepare("UPDATE clients SET parrain_ok = ? WHERE shop = ? AND client = ?").bind(now, id, c).run();
    if ((mois && mois.n) < 5) await crediter(env, auth, id, S, f.parrain, 1, "Merci pour ton ami !", `Ton ami est passé chez ${S.name} : tu gagnes 1 tampon.`).catch(() => {});
  }
}
/* Statistiques du commerce */
async function stats(env, id) {
  const D = await db(env); if (!D) return null;
  const now = Date.now(), q = (sql, ...a) => D.prepare(sql).bind(id, ...a);
  const [g, sem, jours, top] = await D.batch([
    q(`SELECT COUNT(*) AS clients, SUM(visites >= 2) AS revenants, SUM(premier >= ?2) AS nouveaux, SUM(dernier >= ?2) AS actifs,
       SUM(dernier < ?2 AND dernier >= ?3 AND visites >= 2) AS risque, SUM(dernier < ?3) AS perdus, SUM(parrain_ok > 0) AS parraines, SUM(cadeaux) AS cadeaux
       FROM clients WHERE shop = ?1 AND visites > 0`, now - 30 * JOUR, now - 60 * JOUR),
    q("SELECT CAST((?2 - quand) / 604800000 AS INTEGER) AS s, COUNT(*) AS n FROM passages WHERE shop = ?1 AND delta > 0 AND cadeau = 0 AND quand >= ?2 - 8 * 604800000 GROUP BY s", now),
    q("SELECT CAST(strftime('%w', quand / 1000 + 3600, 'unixepoch') AS INTEGER) AS j, COUNT(*) AS n FROM passages WHERE shop = ?1 AND delta > 0 AND cadeau = 0 AND quand >= ?2 GROUP BY j", now - 56 * JOUR),
    q("SELECT client, visites, dernier FROM clients WHERE shop = ?1 AND visites > 0 ORDER BY visites DESC, dernier DESC LIMIT 5")
  ]);
  const G = g.results[0] || {}, semaines = Array(8).fill(0), jour = Array(7).fill(0);
  sem.results.forEach(r => { if (r.s < 8) semaines[7 - r.s] = r.n; });
  jours.results.forEach(r => { jour[(r.j + 6) % 7] = r.n; }); // lundi d'abord
  return { clients: G.clients || 0, revenants: G.revenants || 0, nouveaux: G.nouveaux || 0, actifs: G.actifs || 0, risque: G.risque || 0, perdus: G.perdus || 0,
    parraines: G.parraines || 0, cadeaux: G.cadeaux || 0, semaines, jours: jour, top: top.results.map(r => ({ client: fmt(r.client), visites: r.visites, dernier: r.dernier })) };
}
/* Toutes les heures (9h-20h à Paris) : relances et anniversaires. 40 messages au plus par passage (limite des Workers). */
async function tournee(env) {
  const D = await db(env); if (!D || !env.SHOPS) return;
  const paris = new Date(Date.now() + 3600e3), h = paris.getUTCHours(); if (h < 9 || h > 20) return;
  const mmjj = paris.toISOString().slice(5, 10), an = paris.getUTCFullYear(), now = Date.now();
  let budget = 40, auth = null;
  const ids = (await env.SHOPS.list({ limit: 1000 })).keys.map(k => k.name);
  for (const id of ids) {
    if (budget <= 0) break;
    const S = await env.SHOPS.get(id, "json"); if (!S || !S.options || S.statut === "canceled") continue;
    const envois = [];
    if (opt(S, "anniv")) (await D.prepare("SELECT client FROM clients WHERE shop = ? AND anniv = ? AND (anniv_an IS NULL OR anniv_an < ?) LIMIT ?").bind(id, mmjj, an, budget).all())
      .results.forEach(r => envois.push([r.client, "anniv"]));
    if (opt(S, "relance")) { const j = Math.max(7, Math.min(120, +S.relanceJours || 30));
      (await D.prepare("SELECT client FROM clients WHERE shop = ? AND visites > 0 AND dernier < ? AND dernier > ? AND (relance IS NULL OR relance < dernier) LIMIT ?").bind(id, now - j * JOUR, now - 180 * JOUR, budget).all())
        .results.forEach(r => envois.push([r.client, "relance"])); }
    for (const [c, t] of envois.slice(0, budget)) {
      auth = auth || { authorization: "Bearer " + (await token(env)), "content-type": "application/json" };
      const r = await message(auth, `${API}/loyaltyObject/${env.ISSUER_ID}.${id}-${c}`, t === "anniv" ? "Joyeux anniversaire !" : S.name, t === "anniv" ? ANNIV(S) : RELANCE(S)).catch(() => null);
      budget--;
      if (r && r.status === 429) return; // Google limite : on reprendra à la prochaine heure
      await D.prepare(t === "anniv" ? "UPDATE clients SET anniv_an = ? WHERE shop = ? AND client = ?" : "UPDATE clients SET relance = ? WHERE shop = ? AND client = ?").bind(t === "anniv" ? an : now, id, c).run();
    }
  }
}
export default {
  async scheduled(ev, env, ctx) { ctx.waitUntil(tournee(env)); },
  async fetch(req, env, ctx) {
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    const u = new URL(req.url);
    if (u.pathname === "/") return json({ ok: true, issuer: env.ISSUER_ID, key: !!(env.SA_JSON || env.SA_KEY), kv: !!env.SHOPS });
    const id = clean(u.searchParams.get("s")), client = cleanC(u.searchParams.get("c"));
    const S = await shopOf(env, id);
    if (!S) return json({ error: "commerce", msg: "Commerce inconnu" }, 404);
    if (S.statut === "canceled") return json({ error: "arrete", msg: "Abonnement arrêté" }, 403);
    const code = req.headers.get("x-caisse") || u.searchParams.get("k");
    if (u.pathname === "/login") {
      if (!(await caisseOK(env, S, code))) return json({ error: "code", msg: "Code caisse incorrect" }, 403);
      if (ctx && S._kv) ctx.waitUntil(sync(env, id, S).catch(() => {}));
      const camp = env.CAISSE ? await env.CAISSE.get(`camp:${id}:${day()}`) : null;
      return json({ ok: true, name: S.name, title: S.title || S.name, bg: S.bg, logo: S.logo, max: S.n, reward: S.reward, today: await today(env, id), ...reglages(S), campagneDuJour: !!camp });
    }
    if (u.pathname === "/reglages" && req.method === "POST") {
      if (!(await caisseOK(env, S, code))) return json({ error: "code", msg: "Code caisse incorrect" }, 403);
      if (!S._kv) return json({ error: "demo", msg: "Réglages réservés aux commerces Habitué" }, 400);
      let b = {}; try { b = await req.json(); } catch (e) {}
      if (typeof b.adresse === "string" && b.adresse.trim() !== (S.adresse || "")) { S.adresse = b.adresse.trim().slice(0, 160); S.lieux = []; }
      if (typeof b.maps === "string") { const m = lienAvis(b.maps); if (b.maps.trim() && !m) return json({ error: "maps", msg: "Ce lien n'est pas un lien Google" }, 400); S.maps = m; }
      if (Array.isArray(b.autres)) { // boutiques en plus : une adresse chacune
        const a = b.autres.map(x => String(x || "").trim().slice(0, 160)).filter(Boolean).slice(0, boutiques(S) - 1);
        if (JSON.stringify(a) !== JSON.stringify(S.autres || [])) { S.autres = a; S.lieux = []; }
      }
      if (b.relanceJours != null) S.relanceJours = Math.max(7, Math.min(120, parseInt(b.relanceJours, 10) || 30));
      if (typeof b.relanceTexte === "string") S.relanceTexte = b.relanceTexte.trim().slice(0, 200);
      if (typeof b.annivCadeau === "string") S.annivCadeau = b.annivCadeau.trim().slice(0, 60);
      await sync(env, id, S, true);
      return json({ ok: true, ...reglages(S) });
    }
    if (u.pathname === "/stats") {
      if (!(await caisseOK(env, S, code))) return json({ error: "code", msg: "Code caisse incorrect" }, 403);
      if (!opt(S, "stats")) return json({ error: "option", msg: "Option Statistiques non activée" }, 403);
      const st = await stats(env, id); return st ? json(st) : json({ error: "db", msg: "Statistiques indisponibles" }, 503);
    }
    if (u.pathname === "/campagne" && req.method === "POST") {
      if (!(await caisseOK(env, S, code))) return json({ error: "code", msg: "Code caisse incorrect" }, 403);
      if (!opt(S, "push")) return json({ error: "option", msg: "Option Campagnes non activée" }, 403);
      let b = {}; try { b = await req.json(); } catch (e) {}
      const titre = String(b.titre || "").trim().slice(0, 40), texte = String(b.texte || "").trim().slice(0, 300);
      if (titre.length < 2 || texte.length < 3) return json({ error: "texte", msg: "Écris un titre et un message" }, 400);
      const k = `camp:${id}:${day()}`;
      if (env.CAISSE && await env.CAISSE.get(k)) return json({ error: "quota", msg: "Une campagne par jour : réessaie demain" }, 429);
      const auth = { authorization: "Bearer " + (await token(env)), "content-type": "application/json" };
      const r = await message(auth, `${API}/loyaltyClass/${env.ISSUER_ID}.${id}`, titre, texte, 14);
      if (r.status === 404) return json({ error: "vide", msg: "Aucun client n'a encore ajouté ta carte" }, 409);
      if (!r.ok) return json({ error: "google", msg: "Google Wallet n'a pas répondu", detail: (await r.text()).slice(0, 300) }, 502);
      if (env.CAISSE) await env.CAISSE.put(k, JSON.stringify({ titre, texte, quand: new Date().toISOString() }), { expirationTtl: 2 * 86400 });
      return json({ ok: true });
    }
    if (!client) return json({ error: "client", msg: "Code client manquant" }, 400);
    const oid = `${env.ISSUER_ID}.${id}-${client}`;
    if (u.pathname === "/save") {
      const t = await jwt(env, { iss: sa(env).email, aud: "google", typ: "savetowallet", origins: [], payload: { loyaltyClasses: [classOf(env, id, S)], loyaltyObjects: [objectOf(env, id, S, client, 0)] } });
      return Response.redirect("https://pay.google.com/gp/v/save/" + t, 302);
    }
    if (u.pathname === "/client" && req.method === "POST") { // carte web : parrain et anniversaire, sans code caisse
      const D = await db(env); if (!D) return json({ ok: false });
      let b = {}; try { b = await req.json(); } catch (e) {}
      const p = cleanC(b.parrain), f = await fiche(D, id, client);
      const pOK = opt(S, "parrain") && p && p !== client && !(f && f.visites) && (await fiche(D, id, p))?.visites > 0;
      const an = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(b.anniv || "") && opt(S, "anniv") ? b.anniv : null;
      await D.prepare("INSERT INTO clients (shop, client, premier, visites, parrain, anniv) VALUES (?1, ?2, ?3, 0, ?4, ?5) ON CONFLICT (shop, client) DO UPDATE SET parrain = COALESCE(parrain, ?4), anniv = COALESCE(?5, anniv)")
        .bind(id, client, Date.now(), pOK ? p : null, an).run();
      const g = await fiche(D, id, client);
      return json({ ok: true, anniv: g.anniv || "", parrain: !!g.parrain });
    }
    const auth = { authorization: "Bearer " + (await token(env)), "content-type": "application/json" };
    const cur = await fetch(`${API}/loyaltyObject/${oid}`, { headers: auth });
    const n = cur.ok ? parseInt(((await cur.json()).loyaltyPoints?.balance?.string || "0"), 10) || 0 : 0;
    const info = { n, max: S.n, reward: S.reward, title: S.title || S.name, name: S.name, bg: S.bg, logo: S.logo, client: fmt(client), connu: cur.ok };
    if (u.pathname === "/state") return json(req.headers.get("x-caisse") ? { ...info, today: await today(env, id) } : { n, max: S.n, by: !opt(S, "marque"), anniv: opt(S, "anniv") && !!env.DB, parrain: opt(S, "parrain") && !!env.DB, monAnniv: (await fiche(await db(env), id, client).catch(() => null))?.anniv || "" });
    if ((u.pathname === "/stamp" || u.pathname === "/reset") && req.method === "POST") {
      if (!(await caisseOK(env, S, code))) return json({ error: "code", msg: "Code caisse incorrect" }, 403);
      let body = {}; try { body = await req.json(); } catch (e) {}
      // /stamp : { delta } entre -5 et +5 (négatif = annuler) ; /reset : cadeau remis, la carte repart à 0.
      const delta = u.pathname === "/reset" ? -n : Math.max(-5, Math.min(5, parseInt(body.delta ?? 1, 10) || 0));
      const next = Math.max(0, Math.min(S.n, n + delta)), o = objectOf(env, id, S, client, next);
      if (!cur.ok) { // client jamais passé par /save (carte web iPhone) : on crée la classe si besoin puis l'objet
        const c = await fetch(`${API}/loyaltyClass/${env.ISSUER_ID}.${id}`, { headers: auth });
        if (!c.ok) await fetch(`${API}/loyaltyClass`, { method: "POST", headers: auth, body: JSON.stringify(classOf(env, id, S)) });
      }
      const patch = { loyaltyPoints: o.loyaltyPoints, notifyPreference: "notifyOnUpdate" };
      if (o.heroImage) patch.heroImage = o.heroImage;
      const r = await fetch(cur.ok ? `${API}/loyaltyObject/${oid}` : `${API}/loyaltyObject`, { method: cur.ok ? "PATCH" : "POST", headers: auth, body: JSON.stringify(cur.ok ? patch : o) });
      if (!r.ok) return json({ error: "google", msg: "Google Wallet n'a pas répondu", detail: (await r.text()).slice(0, 300) }, 502);
      if (u.pathname === "/reset" && cur.ok && S.maps && opt(S, "avis")) // cadeau remis : on l'invite à laisser un avis (lien en bas de la carte)
        ctx.waitUntil(message(auth, `${API}/loyaltyObject/${oid}`, "Merci d'être un habitué !", `Ton avis aide beaucoup ${S.name}. Touche « Laisser un avis Google » en bas de ta carte, ça prend 10 secondes.`).catch(() => {}));
      if (u.pathname === "/reset") await count(env, id, 0, 1); else if (body.cadeauAnnule) await count(env, id, 0, -1); else await count(env, id, next - n, 0);
      ctx.waitUntil(noter(env, auth, id, S, client, next - n, u.pathname === "/reset", !!body.cadeauAnnule, Math.max(0, Math.min(boutiques(S) - 1, parseInt(body.boutique, 10) || 0))).catch(() => {}));
      return json({ ...info, n: next, today: await today(env, id) });
    }
    return json({ error: "inconnu" }, 404);
  }
};
