/* Serveur Google Wallet des cartes de fidélité Habitué / QR de table (Cloudflare Worker, gratuit).
   Variables : ISSUER_ID. Secret : SA_JSON = contenu complet du fichier de clé JSON du compte de service (ou SA_EMAIL + SA_KEY).
   KV : SHOPS = HABITUE_SHOPS (commerces Habitué, écrits par habitue-paiement après paiement ; champ caisse = SHA-256 du code à 6 chiffres,
        statut canceled = refusé), CAISSE = HABITUE_CAISSE (compteurs du jour). Sinon qr/wallet/shops.json (QR de table, voir qr/tools/wallet-build.js).
   Facultatif : CASH_KEY (code caisse commun aux commerces sans champ caisse).

   GET  /save?s=<commerce>&c=<client>     → « Ajouter à Google Wallet » (carte à 0 tampon si nouvelle)
   GET  /state?s=&c=                       → { n, max } ; avec l'en-tête x-caisse : fiche complète + compteurs du jour
   POST /login?s=      (x-caisse: code)    → vérifie le code caisse, renvoie le commerce + compteurs du jour
   POST /stamp?s=&c=   (x-caisse) { delta } → ajoute (ou retire si négatif, pour « Annuler ») des tampons, notifie le téléphone
   POST /reset?s=&c=   (x-caisse)          → cadeau remis : la carte repart à 0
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
  if (S.maps) uris.push({ uri: S.maps, description: "Laisser un avis Google", id: "avis" });
  const c = { id: `${env.ISSUER_ID}.${id}`, issuerName: S.name, programName: S.title || S.name, programLogo: { sourceUri: { uri: S.logo } },
    hexBackgroundColor: S.bg, reviewStatus: "UNDER_REVIEW", countryCode: "FR" };
  if (uris.length) c.linksModuleData = { uris };
  return c;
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
  if (env.SHOPS) { const k = await env.SHOPS.get(id, "json"); if (k) return k; }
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
export default {
  async fetch(req, env) {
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
      return json({ ok: true, name: S.name, title: S.title || S.name, bg: S.bg, logo: S.logo, max: S.n, reward: S.reward, today: await today(env, id) });
    }
    if (!client) return json({ error: "client", msg: "Code client manquant" }, 400);
    const oid = `${env.ISSUER_ID}.${id}-${client}`;
    if (u.pathname === "/save") {
      const t = await jwt(env, { iss: sa(env).email, aud: "google", typ: "savetowallet", origins: [], payload: { loyaltyClasses: [classOf(env, id, S)], loyaltyObjects: [objectOf(env, id, S, client, 0)] } });
      return Response.redirect("https://pay.google.com/gp/v/save/" + t, 302);
    }
    const auth = { authorization: "Bearer " + (await token(env)), "content-type": "application/json" };
    const cur = await fetch(`${API}/loyaltyObject/${oid}`, { headers: auth });
    const n = cur.ok ? parseInt(((await cur.json()).loyaltyPoints?.balance?.string || "0"), 10) || 0 : 0;
    const info = { n, max: S.n, reward: S.reward, title: S.title || S.name, name: S.name, bg: S.bg, logo: S.logo, client: fmt(client), connu: cur.ok };
    if (u.pathname === "/state") return json(req.headers.get("x-caisse") ? { ...info, today: await today(env, id) } : { n, max: S.n });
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
      if (u.pathname === "/reset") await count(env, id, 0, 1); else if (body.cadeauAnnule) await count(env, id, 0, -1); else await count(env, id, next - n, 0);
      return json({ ...info, n: next, today: await today(env, id) });
    }
    return json({ error: "inconnu" }, 404);
  }
};
