/* Habitué : réglages du site (prix, options, modèles de cartes, dessins de tampons).
   PRIX : modifier ici, tout le site suit (accueil, créateur, récapitulatif). Prix en € TTC par mois.
   STRIPE : quand Clément aura créé ses liens de paiement Stripe, les coller dans HB.stripe (mensuel / annuel). */
(function () {
const HB = window.HB = {};
HB.stripe = { mensuel: "", annuel: "" };          // ex. "https://buy.stripe.com/xxxx"
HB.instagram = "https://ig.me/m/habitue.fr";
HB.prix = {
  base: 19, essai: 14, moisAnnuel: 10,           // annuel = 10 mois payés pour 12
  inclus: ["1 carte de fidélité dessinée à ton image", "Clients illimités", "Google Wallet + carte web sur iPhone", "Scanner pour ton équipe", "Affiche QR à imprimer et story Instagram", "Notification à chaque tampon et récompense"],
  options: [
    { id: "proxi",   nom: "Alerte de proximité",            prix: 9,  txt: "Ta carte s'affiche sur son écran quand il passe devant chez toi." },
    { id: "relance", nom: "Relances automatiques",          prix: 9,  txt: "« Ça fait 30 jours, on t'offre le café ? » envoyé tout seul." },
    { id: "push",    nom: "Campagnes illimitées",           prix: 9,  txt: "Envoie tes offres et nouveautés sur leur écran verrouillé." },
    { id: "avis",    nom: "Avis Google",                    prix: 7,  txt: "On demande un avis 5 étoiles après chaque récompense." },
    { id: "parrain", nom: "Parrainage",                     prix: 7,  txt: "Un tampon offert quand un habitué ramène un ami." },
    { id: "anniv",   nom: "Anniversaire automatique",       prix: 5,  txt: "Un cadeau envoyé le jour de son anniversaire." },
    { id: "stats",   nom: "Statistiques avancées",          prix: 5,  txt: "Qui revient, quand, et qui risque de partir." },
    { id: "saison",  nom: "Carte de saison",                prix: 12, txt: "On redessine ta carte à chaque saison : Noël, été, rentrée." },
    { id: "marque",  nom: "Sans « Propulsé par Habitué »",  prix: 9,  txt: "Ta carte 100 % à ton nom." },
    { id: "carte",   nom: "Carte en plus",                  prix: 9,  txt: "Points, prépayée, abonnement ou coupon.", qte: true },
    { id: "boutique",nom: "Boutique en plus",               prix: 15, txt: "Une autre adresse, la même carte.", qte: true }
  ]
};
HB.total = (opts, annuel) => { // opts = { id: quantité }
  let m = HB.prix.base; HB.prix.options.forEach(o => m += (opts[o.id] || 0) * o.prix);
  return annuel ? { mois: Math.round(m * HB.prix.moisAnnuel / 12 * 100) / 100, an: m * HB.prix.moisAnnuel, plein: m } : { mois: m, plein: m };
};
HB.eur = v => (Math.round(v * 100) / 100).toLocaleString("fr-FR", { minimumFractionDigits: v % 1 ? 2 : 0 }) + " €";

/* Dessins de tampons au trait (jamais de photos). currentColor = couleur de l'encre. */
const L = (p, w) => `<g fill="none" stroke="currentColor" stroke-width="${w || 6}" stroke-linecap="round" stroke-linejoin="round">${p}</g>`;
HB.icones = {
  smiley:   { nom: "Clin d'œil", g: `<g transform="translate(5 5) scale(.1024) translate(-60 -57)"><path fill="currentColor" fill-rule="evenodd" d="M469.0,750.4C406.3,743.6 346.5,712.9 302.6,665.2C270.0,629.7 261.0,607.7 270.9,588.2C277.9,574.4 287.6,568.5 303.5,568.5C319.1,568.5 326.5,572.8 337.2,587.9C381.6,650.6 454.9,681.9 527.2,669.1C588.3,658.3 646.5,613.9 672.8,558.0C675.7,551.7 679.1,544.6 680.2,542.3C693.0,515.0 732.8,514.4 746.7,541.3C758.2,563.5 739.5,609.3 699.9,655.5C641.9,723.3 553.6,759.6 469.0,750.4ZM350.5,484.2C315.3,473.7 295.5,424.9 307.4,378.5C326.3,305.4 399.7,304.8 417.7,377.6C432.4,437.2 394.5,497.3 350.5,484.2ZM571.2,435.9C558.1,429.4 554.0,413.1 562.0,399.4C572.9,380.9 606.6,354.7 634.0,343.6C675.0,326.9 730.1,334.1 758.1,359.8C780.4,380.2 771.5,411.5 743.4,411.5C735.5,411.5 735.2,411.4 721.9,404.7C683.6,385.4 645.1,391.9 609.1,423.9C592.7,438.4 582.7,441.6 571.2,435.9Z"/></g>` },
  tasse:    { nom: "Tasse", g: L('<path d="M18 36h50l-5 38a9 9 0 0 1-9 8H32a9 9 0 0 1-9-8z"/><path d="M68 44h5a10 10 0 0 1 0 20h-7"/><path d="M34 26q4-7 0-14M48 26q4-7 0-14"/>') },
  croissant:{ nom: "Croissant", g: L('<path d="M10 64c4-22 22-38 40-38s36 16 40 38c-7 4-13 2-17-4-5 8-14 11-23 11s-18-3-23-11c-4 6-10 8-17 4z"/><path d="M38 30l5 38M62 30l-5 38"/>') },
  ciseaux:  { nom: "Ciseaux", g: L('<circle cx="30" cy="72" r="12"/><circle cx="70" cy="72" r="12"/><path d="M38 63L80 14M62 63L20 14"/>') },
  bol:      { nom: "Bol", g: L('<path d="M12 46h76c0 22-17 38-38 38S12 68 12 46z"/><path d="M40 84h20"/><path d="M32 36q5-9 0-18M50 36q5-9 0-18M68 36q5-9 0-18"/>') },
  part:     { nom: "Pizza", g: L('<path d="M50 90L14 24q36-16 72 0z"/><path d="M21 37q29-12 58 0"/><circle cx="44" cy="52" r="4"/><circle cx="57" cy="66" r="4"/><circle cx="56" cy="45" r="3"/>') },
  burger:   { nom: "Burger", g: L('<path d="M16 46a34 24 0 0 1 68 0z"/><path d="M12 58q6-5 12 0t13 0t13 0t13 0t13 0t12 0"/><path d="M16 70h68v3a11 11 0 0 1-11 11H27a11 11 0 0 1-11-11z"/>') },
  tacos:    { nom: "Tacos", g: L('<path d="M10 72a40 40 0 0 1 80 0z"/><path d="M18 58q6-9 13-2t13-3t13 2t13-2t12 4"/>') },
  vernis:   { nom: "Vernis", g: L('<rect x="28" y="46" width="44" height="40" rx="9"/><path d="M40 46V20a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v26"/><path d="M38 60h24"/>') },
  fleur:    { nom: "Fleur", g: L('<circle cx="50" cy="38" r="7"/><circle cx="50" cy="20" r="10"/><circle cx="67" cy="33" r="10"/><circle cx="61" cy="53" r="10"/><circle cx="39" cy="53" r="10"/><circle cx="33" cy="33" r="10"/><path d="M50 63v28M50 80q-10-1-15-10"/>', 5.5) },
  biere:    { nom: "Verre", g: L('<path d="M24 26h40v52a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8z"/><path d="M64 38h6a8 8 0 0 1 8 8v12a8 8 0 0 1-8 8h-6"/><path d="M34 40v34M48 40v34"/><path d="M24 26q2-12 14-10 6-8 16-2 12-2 10 12"/>') },
  etoile:   { nom: "Étoile", g: '<path d="M50 6l13.5 29.5 32 3.5-24 21.7 6.8 31.6L50 76.2 21.7 92.3l6.8-31.6-24-21.7 32-3.5z" fill="currentColor"/>' },
  coeur:    { nom: "Cœur", g: '<path d="M50 88S8 62 8 34a21 21 0 0 1 42-6 21 21 0 0 1 42 6c0 28-42 54-42 54z" fill="currentColor"/>' },
  eclat:    { nom: "Éclat", g: '<path d="M50 2l9 30 29-12-17 27 27 12-30 6 10 31-28-17-28 17 10-31-30-6 27-12-17-27 29 12z" fill="currentColor"/>' }
};
HB.polices = [
  { f: "Fraunces", nom: "Fraunces", w: 900 }, { f: "Pacifico", nom: "Pacifico", w: 400 }, { f: "Bowlby One", nom: "Bowlby", w: 400, up: true },
  { f: "Yellowtail", nom: "Yellowtail", w: 400 }, { f: "Archivo", nom: "Archivo", w: 900, up: true }, { f: "DM Serif Display", nom: "DM Serif", w: 400 },
  { f: "Fredoka", nom: "Fredoka", w: 700 }, { f: "Anton", nom: "Anton", w: 400, up: true }
];
HB.fontsURL = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK@9..144,400..900,0..100,0..1&family=DM+Sans:opsz,wght@9..40,400..800&family=Pacifico&family=Bowlby+One&family=Yellowtail&family=Archivo:wdth,wght@125,900&family=DM+Serif+Display&family=Fredoka:wght@500;700&family=Anton&display=swap";
HB.couleurs = [ // fond, texte, encre
  ["#FFF6E8", "#4A1D08", "#4A1D08"], ["#FEB403", "#4A1D08", "#4A1D08"], ["#4A1D08", "#FFF6E8", "#FEB403"], ["#F3D9B1", "#7A2E12", "#FF5A36"],
  ["#111111", "#FFFFFF", "#FEB403"], ["#F7D6E0", "#7A1F45", "#E8458B"], ["#123A2E", "#F4ECD8", "#E9C46A"], ["#1F2A44", "#F2E9DC", "#E8452C"],
  ["#FBFAF7", "#E8452C", "#1D1B18"], ["#E8F0E2", "#2F5D3A", "#2F5D3A"]
];
/* Modèles de départ : commerces imaginaires, chacun avec sa propre identité. */
HB.modeles = [
  { id: "cafe",  metier: "Café",         nom: "Café Mouette",  police: "DM Serif Display", couleurs: ["#F4ECD8", "#1F3B5B", "#1F3B5B"], icone: "tasse", n: 10, recompense: "ton 10e café offert", tagline: "Torréfié à deux pas", papier: true, filet: true },
  { id: "boulangerie", metier: "Boulangerie", nom: "Fournil Lulu", police: "Pacifico", couleurs: ["#F3D9B1", "#7A2E12", "#7A2E12"], icone: "croissant", n: 8, recompense: "une viennoiserie offerte", tagline: "Pain au levain depuis 1987", papier: true },
  { id: "snack", metier: "Snack",       nom: "Tacos Cosmos",  police: "Bowlby One", couleurs: ["#111111", "#FEB403", "#FEB403"], icone: "eclat", n: 10, recompense: "ton 10e tacos offert", tagline: "Ouvert tard", papier: false },
  { id: "ongles", metier: "Onglerie",   nom: "Nacre",         police: "Yellowtail", couleurs: ["#F7D6E0", "#7A1F45", "#E8458B"], icone: "coeur", n: 6, recompense: "une pose offerte", tagline: "Nail studio", papier: true },
  { id: "barbier", metier: "Barbier",   nom: "Barbier Bruno", police: "Archivo", couleurs: ["#1F2A44", "#F2E9DC", "#E8452C"], icone: "ciseaux", n: 8, recompense: "ta 8e coupe offerte", tagline: "Coupe & barbe", papier: false, filet: true, cases: true },
  { id: "pizza", metier: "Pizzeria",    nom: "Fuoco",         police: "Fraunces", couleurs: ["#FBFAF7", "#C8331E", "#C8331E"], icone: "part", n: 10, recompense: "ta 10e pizza offerte", tagline: "Pizza napolitaine", papier: true, cases: true },
  { id: "fleurs", metier: "Fleuriste",  nom: "Pétale",        police: "Fraunces", couleurs: ["#E8F0E2", "#2F5D3A", "#2F5D3A"], icone: "fleur", n: 8, recompense: "un bouquet offert", tagline: "Fleurs de saison", papier: true },
  { id: "bar", metier: "Bar",           nom: "Le Comptoir",   police: "Anton", couleurs: ["#FEB403", "#4A1D08", "#4A1D08"], icone: "biere", n: 10, recompense: "ta 10e pinte offerte", tagline: "Happy hour 18h-20h", papier: true }
];

/* Réglages du créateur → objet « shop » compris par le moteur qr/carte.js */
HB.shop = function (c) {
  const P = HB.polices.find(p => p.f === c.police) || HB.polices[0], ic = HB.icones[c.icone] || HB.icones.smiley;
  const [bg, tx, ink] = c.couleurs, n = +c.n || 10;
  const pastille = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="currentColor"/><g transform="translate(19 19) scale(.62)" style="color:${bg}">${ic.g}</g></svg>`;
  const trait = `<svg viewBox="0 0 100 100">${ic.g}</svg>`;
  const stamp = c.style === "trait" ? { type: "svg", svg: trait, color: ink, size: .86 } : { type: "svg", svg: pastille, color: ink, size: .96 };
  return {
    name: c.nom || "Ton commerce", logo: c.logo || "", display: P.f, dw: P.w, upper: !!P.up, c: {},
    loyalty: {
      n, cols: n <= 6 ? 3 : n === 8 ? 4 : n === 12 ? 6 : 5, title: c.nom || "Ton commerce", titleFont: P.f, fw: P.w, upper: !!P.up,
      titleSize: P.f === "Pacifico" || P.f === "Yellowtail" ? 30 : P.f === "Anton" || P.f === "Bowlby One" ? 26 : 28,
      tagline: c.tagline || "", logo: c.logo || false, bg, tx, acc: tx, ink,
      texture: c.papier ? "paper" : "none", border: c.filet ? tx : "", deco: "none",
      layout: c.cases ? "boxes" : "circles", cell: c.cases ? "circle" : "none",
      stamp, empty: c.cases ? { type: "none" } : { type: "none", svg: trait },
      giftCell: { text: "OFFERT", color: ink }, line: "", unit: "passages", gift: c.recompense || "ta récompense est offerte",
      reward: (c.recompense || "Récompense").replace(/^./, m => m.toUpperCase()), sub: "1 tampon par passage"
    }
  };
};
HB.depuis = m => ({ nom: m.nom, tagline: m.tagline, police: m.police, couleurs: m.couleurs.slice(), icone: m.icone, n: m.n, recompense: m.recompense, papier: !!m.papier, filet: !!m.filet, cases: !!m.cases, style: m.style || "pastille", logo: "" });
/* Carte partageable : réglages encodés dans le lien (pas de serveur pour l'instant) */
HB.encode = c => btoa(unescape(encodeURIComponent(JSON.stringify(c)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
HB.decode = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))));
})();
