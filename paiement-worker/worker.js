/* Paiements Habitué (Cloudflare Worker) : crée la page de paiement Stripe Checkout de l'abonnement.
   Secret : STRIPE_SECRET = clé secrète Stripe (sk_test_… pour tester, puis sk_live_… ou clé restreinte rk_…).
   Clément colle lui-même cette clé dans le tableau de bord Cloudflare (jamais dans le code).

   Les prix ne viennent JAMAIS du navigateur : le Worker relit habitue/config.js (HB.prix) publié sur le site,
   donc changer un prix dans config.js change aussi ce que Stripe facture.

   GET  /           → { ok, cle, mode } (mode = test ou live)
   POST /checkout   { opts:{id:quantité}, annuel, email, prenom, ville, tel, metier, nom, carte }
                    → { url } de la page Stripe (essai gratuit, sans carte bancaire à l'inscription)  */
const SITE = "https://99sayso.github.io/pea-demo-x7/habitue/";
const ORIGINES = ["https://99sayso.github.io", "http://localhost:8765"];

/* lit la grille de prix dans config.js (base, moisAnnuel, essai, options) */
export function grille(src) {
  const n = re => { const m = src.match(re); return m ? +m[1] : null; };
  const g = { base: n(/base:\s*(\d+(?:\.\d+)?)/), essai: n(/essai:\s*(\d+)/), moisAnnuel: n(/moisAnnuel:\s*(\d+)/), options: {} };
  for (const m of src.matchAll(/\{\s*id:\s*"([a-z]+)",\s*nom:\s*"([^"]+)",\s*prix:\s*(\d+(?:\.\d+)?)([^}]*)\}/g))
    g.options[m[1]] = { nom: m[2], prix: +m[3], qte: /qte:\s*true/.test(m[4]) };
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
  const items = [ligne("Habitué · abonnement", g.base, 1)];
  for (const [id, q0] of Object.entries(d.opts || {})) {
    const o = g.options[id], q = Math.max(0, Math.min(o && o.qte ? 20 : 1, (q0 === true ? 1 : parseInt(q0, 10) || 0)));
    if (o && q) items.push(ligne("Option · " + o.nom, o.prix, q));
  }
  const s = (v, l = 200) => String(v || "").slice(0, l);
  const meta = { commerce: s(d.nom, 80), prenom: s(d.prenom, 60), ville: s(d.ville, 60), tel: s(d.tel, 30), metier: s(d.metier, 40), formule: annuel ? "annuelle" : "mensuelle" };
  const carte = s(d.carte, 2400); for (let i = 0; i * 490 < carte.length && i < 5; i++) meta["carte_" + (i + 1)] = carte.slice(i * 490, (i + 1) * 490);
  return {
    mode: "subscription", locale: "fr", customer_email: s(d.email, 120) || undefined,
    line_items: items, allow_promotion_codes: true, billing_address_collection: "auto",
    payment_method_collection: "if_required",
    subscription_data: { trial_period_days: g.essai, trial_settings: { end_behavior: { missing_payment_method: "cancel" } }, description: "Habitué · " + (meta.commerce || "carte de fidélité"), metadata: meta },
    metadata: meta,
    custom_text: { submit: { message: `${g.essai} jours offerts, sans engagement. Tu peux arrêter en un clic.` } },
    success_url: SITE + "creer.html?paye=ok#prete", cancel_url: SITE + "creer.html#compte"
  };
}
const rep = (o, s, origin) => new Response(JSON.stringify(o), { status: s || 200, headers: { "content-type": "application/json", "access-control-allow-origin": origin, "access-control-allow-methods": "GET,POST", "access-control-allow-headers": "content-type", vary: "origin" } });
export default {
  async fetch(req, env) {
    const u = new URL(req.url), og = req.headers.get("origin") || "", origin = ORIGINES.includes(og) ? og : ORIGINES[0];
    if (req.method === "OPTIONS") return rep(null, 204, origin);
    const cle = env.STRIPE_SECRET || "";
    if (u.pathname === "/") return rep({ ok: true, cle: !!cle, mode: /_live_/.test(cle) ? "live" : cle ? "test" : null }, 200, origin);
    if (u.pathname !== "/checkout" || req.method !== "POST") return rep({ error: "inconnu" }, 404, origin);
    if (!cle) return rep({ error: "paiement pas encore branché" }, 503, origin);
    let d; try { d = await req.json(); } catch (e) { return rep({ error: "requête illisible" }, 400, origin); }
    try {
      const g = grille(await (await fetch(SITE + "config.js", { cf: { cacheTtl: 60 } })).text());
      const r = await fetch("https://api.stripe.com/v1/checkout/sessions", { method: "POST", headers: { authorization: "Bearer " + cle, "content-type": "application/x-www-form-urlencoded" }, body: form(session(g, d)) });
      const j = await r.json();
      if (!r.ok) return rep({ error: (j.error && j.error.message) || "Stripe a refusé" }, 502, origin);
      return rep({ url: j.url }, 200, origin);
    } catch (e) { return rep({ error: String(e.message || e) }, 500, origin); }
  }
};
