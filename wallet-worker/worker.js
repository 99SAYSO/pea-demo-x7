/* Serveur Google Wallet des cartes de fidélité (Cloudflare Worker, gratuit).
   Secrets (wrangler secret put …) : ISSUER_ID, SA_EMAIL, SA_KEY (clé privée PEM du compte de service).
   Données des commerces : qr/wallet/shops.json, publié par GitHub Pages (voir qr/tools/wallet-build.js).

   GET  /save?s=<commerce>&c=<client>   → redirige vers « Ajouter à Google Wallet » (carte à 0 tampon si nouvelle)
   POST /stamp?s=<commerce>&c=<client>&k=<clé caisse>  → +1 tampon (met à jour la carte dans le téléphone)
   GET  /state?s=<commerce>&c=<client>  → { n } tampons actuels
   <client> = identifiant aléatoire gardé dans le téléphone (localStorage de la page QR). */
const SHOPS_URL = "https://99sayso.github.io/pea-demo-x7/qr/wallet/shops.json";
const API = "https://walletobjects.googleapis.com/walletobjects/v1";
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64uStr = s => b64u(new TextEncoder().encode(s));
async function key(pem) {
  const der = Uint8Array.from(atob(pem.replace(/-----[^-]+-----|\\n|\s/g, "")), c => c.charCodeAt(0));
  return crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
}
async function jwt(env, payload) {
  const h = b64uStr(JSON.stringify({ alg: "RS256", typ: "JWT" })), p = b64uStr(JSON.stringify(payload));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", await key(env.SA_KEY), new TextEncoder().encode(h + "." + p));
  return h + "." + p + "." + b64u(sig);
}
async function token(env) {
  const now = Math.floor(Date.now() / 1000);
  const a = await jwt(env, { iss: env.SA_EMAIL, scope: "https://www.googleapis.com/auth/wallet_object.issuer", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 });
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: "grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=" + a });
  return (await r.json()).access_token;
}
const clean = s => String(s || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
const T = (s, lang = "fr") => ({ defaultValue: { language: lang, value: s } });
function classOf(env, id, S) {
  return { id: `${env.ISSUER_ID}.${id}`, issuerName: S.name, programName: S.title || S.name, programLogo: { sourceUri: { uri: S.logo } },
    hexBackgroundColor: S.bg, reviewStatus: "UNDER_REVIEW", countryCode: "FR",
    linksModuleData: { uris: [{ uri: S.page, description: "Menu 3D et carte", id: "page" }, { uri: S.maps, description: "Laisser un avis Google", id: "avis" }] } };
}
function objectOf(env, id, S, client, n) {
  return { id: `${env.ISSUER_ID}.${id}-${client}`, classId: `${env.ISSUER_ID}.${id}`, state: "ACTIVE", accountId: client, accountName: S.title || S.name,
    loyaltyPoints: { label: "Tampons", balance: { string: `${n} / ${S.n}` } },
    secondaryLoyaltyPoints: { label: "Récompense", balance: { string: S.reward } },
    heroImage: { sourceUri: { uri: S.hero.replace("{n}", n) } },
    textModulesData: [{ id: "regle", header: "Comment ça marche", body: S.sub + ". " + S.reward + "." }],
    barcode: { type: "QR_CODE", value: `${id}:${client}`, alternateText: client.slice(0, 8) } };
}
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "access-control-allow-origin": "*" } });
export default {
  async fetch(req, env) {
    const u = new URL(req.url), id = clean(u.searchParams.get("s")), client = clean(u.searchParams.get("c"));
    const shops = await (await fetch(SHOPS_URL, { cf: { cacheTtl: 60 } })).json(), S = shops[id];
    if (!S || !client) return json({ error: "commerce ou client manquant" }, 400);
    const oid = `${env.ISSUER_ID}.${id}-${client}`;
    if (u.pathname === "/save") {
      const t = await jwt(env, { iss: env.SA_EMAIL, aud: "google", typ: "savetowallet", origins: [], payload: { loyaltyClasses: [classOf(env, id, S)], loyaltyObjects: [objectOf(env, id, S, client, 0)] } });
      return Response.redirect("https://pay.google.com/gp/v/save/" + t, 302);
    }
    const auth = { authorization: "Bearer " + (await token(env)), "content-type": "application/json" };
    const cur = await fetch(`${API}/loyaltyObject/${oid}`, { headers: auth });
    const n = cur.ok ? parseInt(((await cur.json()).loyaltyPoints?.balance?.string || "0"), 10) || 0 : 0;
    if (u.pathname === "/state") return json({ n });
    if (u.pathname === "/stamp" && req.method === "POST") {
      if (env.CASH_KEY && u.searchParams.get("k") !== env.CASH_KEY) return json({ error: "clé caisse" }, 403);
      const next = n >= S.n ? 0 : n + 1, o = objectOf(env, id, S, client, next);
      const r = await fetch(`${API}/loyaltyObject/${oid}`, { method: cur.ok ? "PATCH" : "POST", headers: auth, body: JSON.stringify(cur.ok ? { loyaltyPoints: o.loyaltyPoints, heroImage: o.heroImage } : o) });
      return json({ n: next, ok: r.ok }, r.ok ? 200 : 502);
    }
    return json({ error: "inconnu" }, 404);
  }
};
