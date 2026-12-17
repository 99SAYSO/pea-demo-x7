// Mid Night Snack · envoi des notifications de suivi (Cloudflare Worker)
// POST /sub    {order, sub}  : le client s'abonne au suivi de sa commande
// POST /notify {order}       : l'équipe a changé l'étape, on réveille les téléphones abonnés
// « order » peut aussi être un canal : all (annonces), team, d-<équipier> (course prête)
// Les pushs partent sans contenu : le service worker de l'app lit l'étape dans Firestore et affiche le texte.
// Liaisons : KV « SUBS » ; secrets VAPID_PUBLIC (clé publique base64url) et VAPID_JWK (clé privée JWK).

const ORIGINS = ["https://99sayso.github.io", "http://localhost:8765"];
const SUBJECT = "mailto:push@midnightsnack.app";

const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const enc = s => b64u(new TextEncoder().encode(s));

function cors(req) {
  const o = req.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": ORIGINS.includes(o) ? o : ORIGINS[0],
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}

async function vapidAuth(endpoint, env) {
  const aud = new URL(endpoint).origin;
  const head = enc(JSON.stringify({ typ: "JWT", alg: "ES256" }));
  const body = enc(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SUBJECT }));
  const key = await crypto.subtle.importKey("jwk", JSON.parse(env.VAPID_JWK), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(head + "." + body));
  return `vapid t=${head}.${body}.${b64u(sig)}, k=${env.VAPID_PUBLIC}`;
}

async function sendPush(sub, env) {
  const r = await fetch(sub.endpoint, {
    method: "POST",
    headers: { Authorization: await vapidAuth(sub.endpoint, env), TTL: "3600", Urgency: "high", "Content-Length": "0" },
  });
  return r.status;
}

export default {
  async fetch(req, env) {
    const h = cors(req);
    if (req.method === "OPTIONS") return new Response(null, { headers: h });
    const url = new URL(req.url);
    const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...h, "Content-Type": "application/json" } });
    if (req.method === "GET" && url.pathname === "/") return json({ ok: true, key: env.VAPID_PUBLIC });
    if (req.method !== "POST") return json({ error: "method" }, 405);
    let d;
    try { d = await req.json() } catch (e) { return json({ error: "json" }, 400) }
    const order = String(d.order || "").replace(/[^\w-]/g, "").slice(0, 64);
    if (!order) return json({ error: "order" }, 400);
    const k = "o:" + order;
    const list = JSON.parse((await env.SUBS.get(k)) || "[]");
    // canaux : « all » = tous les clients (annonces), « team » = l'équipe, « d-<id> » = un équipier ; sinon une commande
    const chan = order === "all" || order === "team" || order.startsWith("d-");
    const cap = order === "all" ? 3000 : chan ? 10 : 5, ttl = (chan ? 60 : 2) * 86400;

    if (url.pathname === "/sub") {
      const s = d.sub;
      if (!s || typeof s.endpoint !== "string" || !/^https:\/\//.test(s.endpoint)) return json({ error: "sub" }, 400);
      if (!list.some(x => x.endpoint === s.endpoint)) list.push({ endpoint: s.endpoint });
      await env.SUBS.put(k, JSON.stringify(list.slice(-cap)), { expirationTtl: ttl });
      return json({ ok: true, n: list.length });
    }
    if (url.pathname === "/notify") {
      const res = await Promise.all(list.map(s => sendPush(s, env).catch(() => 0)));
      const keep = list.filter((s, i) => res[i] !== 404 && res[i] !== 410);
      if (keep.length !== list.length) await env.SUBS.put(k, JSON.stringify(keep), { expirationTtl: ttl });
      return json({ ok: true, sent: res });
    }
    return json({ error: "path" }, 404);
  },
};
