/* Paiements Habitué (Cloudflare Worker) : crée la page de paiement Stripe Checkout de l'abonnement.
   Secret : STRIPE_SECRET = clé secrète Stripe (sk_test_… pour tester, puis sk_live_… ou clé restreinte rk_…).
   Clément colle lui-même cette clé dans le tableau de bord Cloudflare (jamais dans le code).

   Les prix ne viennent JAMAIS du navigateur : le Worker relit habitue/config.js (HB.prix) publié sur le site,
   donc changer un prix dans config.js change aussi ce que Stripe facture.

   KV : SHOPS = HABITUE_SHOPS (fiche Wallet de chaque commerce payé, lue par le worker habitue-wallet),
        IMAGES = HABITUE_IMAGES (carte, logo et bandeaux Wallet ; « prive:<id> » = code caisse en clair + session Stripe).

   GET  /             → { ok, cle, mode } (mode = test ou live)
   POST /prepare      { carte, wallet:{name,title,n,reward,sub,bg}, logo:dataURL png, heros:[dataURL jpeg × n+1] }
                      → { id } : carte et images gardées 7 jours en attendant le paiement
   POST /checkout     { shop, opts:{id:quantité}, annuel, email, prenom, ville, tel, metier, nom }
                      → { url } de la page Stripe (essai gratuit, sans carte bancaire à l'inscription)
   GET  /fin?cs=      session Stripe terminée → crée le commerce (KV SHOPS + code caisse à 6 chiffres) → { id, code, page, caisse }
   POST /reactiver    { shop, code } → { url } : abonnement arrêté, le commerçant le reprend avec la même carte (code caisse exigé, sans nouvel essai)
   GET  /img/<id>/<f> logo.png, hero-<k>.jpg, carte.json (publics : Google Wallet et la carte web les lisent)
   Chaque nuit (cron) : relit les abonnements Stripe, met à jour le statut des commerces (canceled = carte bloquée) et crée la fiche
   de ceux qui ont payé puis fermé la page avant la fin.
   LIMITE (facultatif) = Rate Limiting de Cloudflare : 10 créations par minute et par connexion.  */
const SITE = "https://99sayso.github.io/pea-demo-x7/habitue/";
const SOI = "https://habitue-paiement.soundslikesayso.workers.dev";
const ORIGINES = ["https://99sayso.github.io", "http://localhost:8765"];

/* lit la grille de prix dans config.js (base, moisAnnuel, essai, options) */
export function grille(src) {
  const n = re => { const m = src.match(re); return m ? +m[1] : null; };
  const g = { base: n(/base:\s*(\d+(?:\.\d+)?)/), essai: n(/essai:\s*(\d+)/), moisAnnuel: n(/moisAnnuel:\s*(\d+)/), options: {} };
  for (const m of src.matchAll(/\{\s*id:\s*"([a-z]+)",\s*nom:\s*"([^"]+)",\s*prix:\s*(\d+(?:\.\d+)?)([^}]*)\}/g))
    if (!/cache:\s*true/.test(m[4])) g.options[m[1]] = { nom: m[2], prix: +m[3], qte: /qte:\s*true/.test(m[4]) };
  if (!g.base || !g.essai || !g.moisAnnuel || Object.keys(g.options).length < 5) throw new Error("grille de prix illisible");
  return g;
}
/* encode un objet au format formulaire de Stripe (a[b][0][c]=…) */
function form(o, p = "", out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined || v === null || v === "") continue;
    const key = p ? `${p}[${k}]` : k;
    if (typeof v === "object") form(v, key, out); else out.append(key, String(v));
  }
  return out;
}
export function session(g, d) {
  const annuel = !!d.annuel, interval = annuel ? "year" : "month", mult = annuel ? g.moisAnnuel : 1;
  const ligne = (nom, prix, q) => ({ price_data: { currency: "eur", unit_amount: Math.round(prix * mult * 100), recurring: { interval }, product_data: { name: nom } }, quantity: q });
  const items = [ligne("Habitué · abonnement", g.base, 1)], choix = []; // choix = quantités vraiment facturées, relues par fin()
  for (const [id, q0] of Object.entries(d.opts || {})) {
    const o = g.options[id], q = Math.max(0, Math.min(o && o.qte ? 20 : 1, (q0 === true ? 1 : parseInt(q0, 10) || 0)));
    if (o && q) { items.push(ligne("Option · " + o.nom, o.prix, q)); choix.push(id + ":" + q); }
  }
  const s = (v, l = 200) => String(v || "").slice(0, l);
  const meta = { commerce: s(d.nom, 80), prenom: s(d.prenom, 60), ville: s(d.ville, 60), tel: s(d.tel, 30), metier: s(d.metier, 40), formule: annuel ? "annuelle" : "mensuelle" };
  if (d.shop) meta.shop = s(d.shop, 64);
  if (choix.length) meta.opts = s(choix.join(","), 400);
  if (d.reprise) meta.reprise = "1";
  const essai = d.reprise ? {} : { trial_period_days: g.essai, trial_settings: { end_behavior: { missing_payment_method: "cancel" } } };
  return {
    mode: "subscription", locale: "fr", customer_email: s(d.email, 120) || undefined,
    line_items: items, allow_promotion_codes: true, billing_address_collection: "auto",
    payment_method_collection: d.reprise ? "always" : "if_required",
    subscription_data: { ...essai, description: "Habitué · " + (meta.commerce || "carte de fidélité"), metadata: meta },
    metadata: meta,
    custom_text: { submit: { message: d.reprise ? "Ta carte et les tampons de tes clients reprennent tout de suite." : `${g.essai} jours offerts, sans engagement. Tu peux arrêter en un clic.` } },
    success_url: SITE + "creer.html?paye=ok&cs={CHECKOUT_SESSION_ID}#prete", cancel_url: d.reprise ? SITE + "caisse.html?s=" + meta.shop + "&n=" + encodeURIComponent(meta.commerce) : SITE + "creer.html#compte"
  };
}
const rep = (o, s, origin) => new Response(o === null ? null : JSON.stringify(o), { status: s || 200, headers: { "content-type": "application/json", "access-control-allow-origin": origin, "access-control-allow-methods": "GET,POST", "access-control-allow-headers": "content-type", vary: "origin" } });
const sha = async t => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t))), b => b.toString(16).padStart(2, "0")).join("");
const octets = (u, type) => { const m = /^data:([a-z/]+);base64,(.+)$/.exec(u || ""); if (!m || m[1] !== type) return null; const b = atob(m[2]); const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };
const slug = t => (String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "commerce");
const hasard = (n, abc) => { const r = crypto.getRandomValues(new Uint8Array(n)); return Array.from(r, x => abc[x % abc.length]).join(""); };
const stripe = (cle, chemin, init = {}) => fetch("https://api.stripe.com/v1/" + chemin, Object.assign({}, init, { headers: Object.assign({ authorization: "Bearer " + cle }, init.headers || {}) })).then(async r => { const j = await r.json(); if (!r.ok) throw new Error((j.error && j.error.message) || "Stripe a refusé"); return j; });
/* lien « laisser un avis » : seulement une adresse Google (fiche, Maps, g.page, lien court) */
const lienAvis = v => { try { const u = new URL(String(v || "").trim()); return u.protocol === "https:" && /(^|\.)(google\.(com|[a-z]{2}|com?\.[a-z]{2})|goo\.gl|g\.page)$/.test(u.hostname) ? u.href.slice(0, 400) : ""; } catch (e) { return ""; } };
const JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];
const SEPT_JOURS = 7 * 86400;
/* code caisse tiré de la session Stripe : le même si /fin est appelé deux fois en même temps (page rechargée) */
async function codeCaisse(cle, id, cs) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(cle), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const m = new DataView(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode("caisse:" + id + ":" + cs)));
  return String(100000 + (m.getUint32(0) % 900000));
}
const ARRETE = ["canceled", "unpaid", "incomplete_expired", "paused"]; // même liste dans wallet-worker
const optionsDe = t => Object.fromEntries((t || "").split(",").filter(Boolean).map(x => { const [k, q] = x.split(":"); return [k, +q || 1]; }));

/* Après le paiement : écrit la fiche du commerce (une seule fois), rend les images permanentes, crée le code caisse */
async function fin(env, cle, cs) {
  const ses = await stripe(cle, "checkout/sessions/" + encodeURIComponent(cs) + "?expand[]=subscription");
  if (ses.status !== "complete") return { erreur: "paiement pas terminé", code: 402 };
  const id = ses.metadata && ses.metadata.shop; if (!id) return { erreur: "carte introuvable", code: 404 };
  const prive = await env.IMAGES.get("prive:" + id, "json");
  const liens = { id, page: SITE + "carte.html?s=" + id, caisse: SITE + "caisse.html?s=" + id + "&n=" + encodeURIComponent((ses.metadata.commerce || "")) };
  if (prive && ses.metadata.reprise) { // abonnement repris : même carte, mêmes clients, même code
    const f = await env.SHOPS.get(id, "json"), sub = ses.subscription || {}; if (!f) return { erreur: "carte introuvable", code: 404 };
    if (f.stripe_sub !== sub.id) { // un vieux lien de paiement ne remplace jamais un abonnement en cours
      if (!ARRETE.includes(f.statut)) return { erreur: "abonnement déjà actif", code: 409 };
      Object.assign(f, { stripe_sub: sub.id || "", stripe_customer: ses.customer || f.stripe_customer, statut: sub.status || "active", options: optionsDe(ses.metadata.opts) });
      await env.SHOPS.put(id, JSON.stringify(f));
    }
    return Object.assign({ code: prive.code, reprise: true }, liens);
  }
  if (prive) return prive.cs === cs ? Object.assign({ code: prive.code }, liens) : { erreur: "session", code: 403 };
  const p = await env.IMAGES.get("carte:" + id, "json"); if (!p) return { erreur: "carte expirée, recommence la création", code: 410 };
  const code = await codeCaisse(cle, id, cs);
  const sub = ses.subscription || {}, W = p.wallet;
  await env.SHOPS.put(id, JSON.stringify({
    name: W.name, city: ses.metadata.ville || "", title: W.title, n: W.n, reward: W.reward, sub: W.sub, bg: W.bg, bienvenue: !!W.bienvenue, double: W.double || "", mi: !!W.mi,
    logo: `${SOI}/img/${id}/logo.png`, maps: W.maps || "", adresse: W.adresse || "", page: liens.page, hero: `${SOI}/img/${id}/hero-{n}.jpg`,
    email: (ses.customer_details && ses.customer_details.email) || ses.customer_email || "", stripe_customer: ses.customer || "", stripe_sub: sub.id || "",
    statut: sub.status || "trialing", options: optionsDe(ses.metadata.opts), formule: ses.metadata.formule || "",
    caisse: await sha(code), cree: new Date().toISOString()
  }));
  // images et carte : on enlève la date d'expiration (elles servent tant que l'abonnement dure)
  for (const k of ["carte.json", "logo.png", ...Array.from({ length: W.n + 1 }, (_, i) => `hero-${i}.jpg`)]) {
    const v = await env.IMAGES.getWithMetadata(`img:${id}:${k}`, "arrayBuffer");
    if (v.value) await env.IMAGES.put(`img:${id}:${k}`, v.value);
  }
  await env.IMAGES.put("carte:" + id, JSON.stringify(p));
  await env.IMAGES.put("prive:" + id, JSON.stringify({ code, cs, quand: new Date().toISOString() }));
  return Object.assign({ code }, liens);
}

/* Chaque nuit : statut des abonnements → fiche du commerce (canceled bloque la carte côté habitue-wallet) */
async function statuts(env) {
  const cle = env.STRIPE_SECRET; if (!cle) return;
  let apres = "", tour = 0;
  do {
    const j = await stripe(cle, "subscriptions?status=all&limit=100" + (apres ? "&starting_after=" + apres : ""));
    for (const s of j.data) {
      const id = s.metadata && s.metadata.shop; if (!id) continue;
      const f = await env.SHOPS.get(id, "json");
      if (!ARRETE.includes(s.status) && (!f || (f.stripe_sub !== s.id && s.metadata.reprise))) { // payé, mais la page de fin n'a jamais été ouverte
        try { const l = await stripe(cle, "checkout/sessions?limit=1&subscription=" + s.id); if (l.data[0]) await fin(env, cle, l.data[0].id); } catch (e) { console.log("fiche " + id, String(e.message || e)); }
        continue;
      }
      if (f && f.stripe_sub === s.id && f.statut !== s.status) { f.statut = s.status; await env.SHOPS.put(id, JSON.stringify(f)); }
    }
    apres = j.has_more && j.data.length ? j.data[j.data.length - 1].id : "";
  } while (apres && ++tour < 50);
}

export default {
  async scheduled(ev, env, ctx) { ctx.waitUntil(statuts(env)); },
  async fetch(req, env) {
    const u = new URL(req.url), og = req.headers.get("origin") || "", origin = ORIGINES.includes(og) ? og : ORIGINES[0];
    if (req.method === "OPTIONS") return rep(null, 204, origin);
    const cle = env.STRIPE_SECRET || "";
    if (u.pathname === "/") return rep({ ok: true, cle: !!cle, mode: /_live_/.test(cle) ? "live" : cle ? "test" : null, kv: !!(env.SHOPS && env.IMAGES) }, 200, origin);

    const im = /^\/img\/([a-z0-9-]{3,40})\/(logo\.png|hero-\d{1,2}\.jpg|carte\.json)$/.exec(u.pathname);
    if (im && req.method === "GET") {
      const v = await env.IMAGES.get(`img:${im[1]}:${im[2]}`, "arrayBuffer");
      if (!v) return new Response("introuvable", { status: 404, headers: { "access-control-allow-origin": "*" } });
      const type = im[2].endsWith(".png") ? "image/png" : im[2].endsWith(".jpg") ? "image/jpeg" : "application/json";
      return new Response(v, { headers: { "content-type": type, "cache-control": "public, max-age=3600", "access-control-allow-origin": "*" } });
    }

    if (u.pathname === "/fin" && req.method === "GET") {
      if (!cle) return rep({ error: "paiement pas encore branché" }, 503, origin);
      const cs = u.searchParams.get("cs") || ""; if (!/^cs_[A-Za-z0-9_]{10,200}$/.test(cs)) return rep({ error: "session" }, 400, origin);
      try { const r = await fin(env, cle, cs); return r.erreur ? rep({ error: r.erreur }, r.code, origin) : rep(r, 200, origin); }
      catch (e) { return rep({ error: String(e.message || e) }, 500, origin); }
    }

    if (req.method !== "POST" || !["/checkout", "/prepare", "/reactiver"].includes(u.pathname)) return rep({ error: "inconnu" }, 404, origin);
    if (!cle) return rep({ error: "paiement pas encore branché" }, 503, origin);
    if (env.LIMITE && !(await env.LIMITE.limit({ key: req.headers.get("cf-connecting-ip") || "?" })).success) return rep({ error: "trop de demandes, réessaie dans une minute" }, 429, origin);
    if (+(req.headers.get("content-length") || 0) > 6e6) return rep({ error: "trop lourd" }, 413, origin);
    let d; try { d = await req.json(); } catch (e) { return rep({ error: "requête illisible" }, 400, origin); }

    if (u.pathname === "/prepare") {
      const W = d.wallet || {}, n = parseInt(W.n, 10), t = (v, l) => String(v || "").slice(0, l);
      if (!(n >= 4 && n <= 20) || !/^#[0-9a-fA-F]{6}$/.test(W.bg || "") || !Array.isArray(d.heros) || d.heros.length !== n + 1) return rep({ error: "carte incomplète" }, 400, origin);
      const logo = octets(d.logo, "image/png"), heros = d.heros.map(h => octets(h, "image/jpeg"));
      if (!logo || logo.length > 800e3 || heros.some(h => !h || h.length > 400e3)) return rep({ error: "images illisibles" }, 400, origin);
      const id = slug(W.name) + "-" + hasard(4, "abcdefghjkmnpqrstuvwxyz23456789");
      const ttl = { expirationTtl: SEPT_JOURS };
      const wallet = { name: t(W.name, 60), title: t(W.title || W.name, 60), n, reward: t(W.reward, 80), sub: t(W.sub, 80), bg: W.bg, adresse: t(W.adresse, 160), maps: lienAvis(W.maps),
        bienvenue: !!W.bienvenue, double: JOURS.includes(W.double) ? W.double : "", mi: !!W.mi };
      const carte = JSON.stringify(d.carte || {}).slice(0, 200e3);
      await env.IMAGES.put("carte:" + id, JSON.stringify({ wallet }), ttl);
      await env.IMAGES.put(`img:${id}:carte.json`, carte, ttl);
      await env.IMAGES.put(`img:${id}:logo.png`, logo, ttl);
      for (let k = 0; k <= n; k++) await env.IMAGES.put(`img:${id}:hero-${k}.jpg`, heros[k], ttl);
      return rep({ id }, 200, origin);
    }

    try {
      if (u.pathname === "/reactiver") {
        const id = String(d.shop || ""), f = /^[a-z0-9-]{3,40}$/.test(id) ? await env.SHOPS.get(id, "json") : null;
        if (!f || !ARRETE.includes(f.statut)) return rep({ error: "ton abonnement est déjà actif" }, 409, origin); // avant le code : sinon on pourrait le deviner ici
        if (!f.caisse || (await sha(String(d.code || ""))) !== f.caisse) return rep({ error: "code caisse incorrect" }, 403, origin);
        if (f.statut === "unpaid" || f.statut === "paused") { // l'abonnement existe encore : il se règle dans le portail Stripe, pas avec un deuxième abonnement
          const m = /portail:\s*"(https:\/\/billing\.stripe\.com\/[^"]+)"/.exec(await (await fetch(SITE + "config.js", { cf: { cacheTtl: 60 } })).text());
          return m ? rep({ url: m[1] }, 200, origin) : rep({ error: "portail introuvable" }, 502, origin);
        }
        d = { reprise: true, shop: id, nom: f.name, ville: f.city, email: f.email, opts: f.options || {}, annuel: f.formule === "annuelle" };
      } else {
        delete d.reprise;
        if (!d.shop || !(await env.IMAGES.get("carte:" + d.shop))) return rep({ error: "carte introuvable, recommence" }, 400, origin);
        if (await env.IMAGES.get("prive:" + d.shop)) return rep({ error: "cette carte est déjà activée" }, 409, origin);
      }
      const g = grille(await (await fetch(SITE + "config.js", { cf: { cacheTtl: 60 } })).text());
      const j = await stripe(cle, "checkout/sessions", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: form(session(g, d)) });
      return rep({ url: j.url }, 200, origin);
    } catch (e) { return rep({ error: String(e.message || e) }, 502, origin); }
  }
};
