/* Habitué : réglages du site (prix, options, modèles de cartes, dessins de tampons).
   PRIX : modifier ici, tout le site suit (accueil, créateur, récapitulatif). Prix en € TTC par mois.
   STRIPE : le paiement passe par le Worker habitue-paiement (paiement-worker/), qui relit les prix ci-dessous.
   HB.stripe.portail = lien « portail client » de Stripe (Paramètres > Billing > Portail client > lien de connexion). */
(function () {
const HB = window.HB = {};
HB.stripe = { api: "https://habitue-paiement.soundslikesayso.workers.dev", portail: "https://billing.stripe.com/p/login/dRm8wPdmh8k28V1bUX1oI00" }; // lien de production du portail client
HB.instagram = "https://ig.me/m/habitue.fr";
/* PAGES LÉGALES (mentions-legales.html, cgv.html, confidentialite.html) : remplir ici, les 3 pages suivent.
   Un champ vide s'affiche « à compléter » en jaune sur les pages. */
HB.legal = {
  nom: "Clément Chatelet",  // prénom + nom de l'entrepreneur
  siren: "132 399 932",   // SIREN (9 chiffres) ; mettre le SIRET (14 chiffres) si besoin
  adresse: "24 rue des Pinsons, 81000 Albi",
  tel: "07 69 70 81 06",
  immat: "Registre national des entreprises (RNE)",
  email: "habitue.fr@gmail.com",
  ville: "Albi",      // ville des tribunaux compétents
  maj: "20 décembre 2026"
};
HB.wallet = "https://habitue-wallet.soundslikesayso.workers.dev"; // serveur Google Wallet (ajout de la carte, tampons, solde)
HB.prix = {
  base: 19, essai: 14, moisAnnuel: 10,           // annuel = 10 mois payés pour 12
  inclus: ["1 carte de fidélité dessinée à ton image", "Clients illimités", "Google Wallet + carte web sur iPhone", "Scanner pour ton équipe", "Affiche QR à imprimer et story Instagram", "Notification à chaque tampon et récompense"],
  options: [
    { id: "proxi",   nom: "Alerte de proximité",            prix: 7,  txt: "Ta carte peut s'afficher sur son écran quand il passe près de chez toi (si sa localisation est activée).", g: "revenir" },
    { id: "relance", nom: "Relances automatiques",          prix: 6,  txt: "« Ça fait 30 jours, on t'offre le café ? » envoyé tout seul.", g: "revenir" },
    { id: "push",    nom: "Campagnes illimitées",           prix: 6,  txt: "Envoie tes offres et nouveautés sur leur téléphone (Google limite à 3 par jour, c'est largement assez).", g: "parler" },
    { id: "avis",    nom: "Avis Google",                    prix: 4,  txt: "On invite tes clients à laisser un avis Google après une récompense.", g: "trouver" },
    { id: "parrain", nom: "Parrainage",                     prix: 4,  txt: "Un tampon pour chacun quand un habitué ramène un ami.", g: "trouver" },
    { id: "anniv",   nom: "Anniversaire automatique",       prix: 3,  txt: "Un cadeau envoyé le jour de son anniversaire.", g: "revenir" },
    { id: "stats",   nom: "Statistiques avancées",          prix: 3,  txt: "Qui revient, quand, et qui risque de partir.", g: "grandir" },
    { id: "saison",  nom: "Carte de saison",                prix: 4, txt: "On redessine ta carte à chaque saison : Noël, été, rentrée.", g: "parler" },
    { id: "marque",  nom: "Sans « Propulsé par Habitué »",  prix: 3,  txt: "Ta carte 100 % à ton nom.", g: "marque" },
    { id: "carte",   nom: "Carte en plus",                  prix: 7,  txt: "Points, prépayée, abonnement ou coupon.", qte: true, g: "grandir", cache: true }, // cachée tant que les autres types de cartes ne sont pas prêts
    { id: "boutique",nom: "Boutique en plus",               prix: 12, txt: "Une autre adresse, la même carte.", qte: true, g: "grandir" }
  ]
};
HB.prix.options = HB.prix.options.filter(o => !o.cache); // les options « cache: true » ne sont ni affichées ni vendues
HB.prix.groupes = [["revenir", "Faire revenir", "Ils reviennent sans que tu y penses."], ["trouver", "Trouver des clients", "Tes habitués ramènent leurs amis."], ["parler", "Communiquer", "Tes offres, directement sur leur téléphone."], ["grandir", "Développer", "Plus de cartes, plus d'adresses, plus de chiffres."], ["marque", "Ta marque", ""]];
HB.total = (opts, annuel) => { // opts = { id: quantité }
  let m = HB.prix.base; HB.prix.options.forEach(o => m += (opts[o.id] || 0) * o.prix);
  return annuel ? { mois: Math.round(m * HB.prix.moisAnnuel / 12 * 100) / 100, an: m * HB.prix.moisAnnuel, plein: m } : { mois: m, plein: m };
};
HB.eur = v => (Math.round(v * 100) / 100).toLocaleString("fr-FR", { minimumFractionDigits: v % 1 ? 2 : 0 }) + " €";

/* Dessins de tampons (jamais de photos). currentColor = trait ; --fi = remplissage (style « rempli »). */
const L = (p, w) => `<g fill="none" stroke="currentColor" stroke-width="${w || 6}" stroke-linecap="round" stroke-linejoin="round">${p}</g>`;
const F = (p, w) => `<g fill="var(--fi,none)" stroke="currentColor" stroke-width="${w || 6}" stroke-linecap="round" stroke-linejoin="round">${p}</g>`;
HB.icones = {
  smiley:   { nom: "Clin d'œil", g: `<g transform="translate(5 5) scale(.1024) translate(-60 -57)"><path fill="currentColor" fill-rule="evenodd" d="M469.0,750.4C406.3,743.6 346.5,712.9 302.6,665.2C270.0,629.7 261.0,607.7 270.9,588.2C277.9,574.4 287.6,568.5 303.5,568.5C319.1,568.5 326.5,572.8 337.2,587.9C381.6,650.6 454.9,681.9 527.2,669.1C588.3,658.3 646.5,613.9 672.8,558.0C675.7,551.7 679.1,544.6 680.2,542.3C693.0,515.0 732.8,514.4 746.7,541.3C758.2,563.5 739.5,609.3 699.9,655.5C641.9,723.3 553.6,759.6 469.0,750.4ZM350.5,484.2C315.3,473.7 295.5,424.9 307.4,378.5C326.3,305.4 399.7,304.8 417.7,377.6C432.4,437.2 394.5,497.3 350.5,484.2ZM571.2,435.9C558.1,429.4 554.0,413.1 562.0,399.4C572.9,380.9 606.6,354.7 634.0,343.6C675.0,326.9 730.1,334.1 758.1,359.8C780.4,380.2 771.5,411.5 743.4,411.5C735.5,411.5 735.2,411.4 721.9,404.7C683.6,385.4 645.1,391.9 609.1,423.9C592.7,438.4 582.7,441.6 571.2,435.9Z"/></g>` },
  tasse:    { nom: "Tasse", g: F('<path d="M18 36h50l-5 38a9 9 0 0 1-9 8H32a9 9 0 0 1-9-8z"/>') + L('<path d="M68 44h5a10 10 0 0 1 0 20h-7"/><path d="M34 26q4-7 0-14M48 26q4-7 0-14"/><path d="M12 90h64"/>') },
  croissant:{ nom: "Croissant", g: F('<path d="M10 64c4-22 22-38 40-38s36 16 40 38c-7 4-13 2-17-4-5 8-14 11-23 11s-18-3-23-11c-4 6-10 8-17 4z"/>') + L('<path d="M38 30l5 38M62 30l-5 38"/>') },
  ciseaux:  { nom: "Ciseaux", g: F('<circle cx="30" cy="72" r="12"/><circle cx="70" cy="72" r="12"/>') + L('<path d="M38 63L80 14M62 63L20 14"/>') },
  bol:      { nom: "Bol", g: F('<path d="M12 46h76c0 22-17 38-38 38S12 68 12 46z"/>') + L('<path d="M40 84h20"/><path d="M32 36q5-9 0-18M50 36q5-9 0-18M68 36q5-9 0-18"/>') },
  part:     { nom: "Pizza", g: F('<path d="M50 90L14 24q36-16 72 0z"/>') + L('<path d="M21 37q29-12 58 0"/><circle cx="44" cy="52" r="4"/><circle cx="57" cy="66" r="4"/><circle cx="56" cy="45" r="3"/>') },
  burger:   { nom: "Burger", g: F('<path d="M16 46a34 24 0 0 1 68 0z"/><path d="M16 70h68v3a11 11 0 0 1-11 11H27a11 11 0 0 1-11-11z"/>') + L('<path d="M12 58q6-5 12 0t13 0t13 0t13 0t13 0t12 0"/>') },
  tacos:    { nom: "Tacos", g: F('<path d="M10 72a40 40 0 0 1 80 0z"/>') + L('<path d="M18 58q6-9 13-2t13-3t13 2t13-2t12 4"/>') },
  vernis:   { nom: "Vernis", g: F('<rect x="28" y="46" width="44" height="40" rx="9"/>') + L('<path d="M40 46V20a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v26"/><path d="M38 60h24"/>') },
  ongle:    { nom: "Ongle", g: F('<path d="M50 8c16 0 26 20 26 44s-10 40-26 40-26-16-26-40S34 8 50 8z"/>') + L('<path d="M38 34q3-12 12-15"/>', 5) },
  fleur:    { nom: "Fleur", g: F('<ellipse cx="50" cy="20" rx="8" ry="13"/><ellipse cx="50" cy="56" rx="8" ry="13"/><ellipse cx="32" cy="38" rx="13" ry="8"/><ellipse cx="68" cy="38" rx="13" ry="8"/><ellipse cx="37" cy="25" rx="8" ry="12" transform="rotate(-45 37 25)"/><ellipse cx="63" cy="25" rx="8" ry="12" transform="rotate(45 63 25)"/><ellipse cx="37" cy="51" rx="8" ry="12" transform="rotate(45 37 51)"/><ellipse cx="63" cy="51" rx="8" ry="12" transform="rotate(-45 63 51)"/>', 4.5) + '<circle cx="50" cy="38" r="8" fill="currentColor"/>' + L('<path d="M50 68v24M50 84q-10-2-14-10"/>', 5) },
  biere:    { nom: "Verre", g: F('<path d="M24 26h40v52a8 8 0 0 1-8 8H32a8 8 0 0 1-8-8z"/>') + L('<path d="M64 38h6a8 8 0 0 1 8 8v12a8 8 0 0 1-8 8h-6"/><path d="M34 40v34M48 40v34"/><path d="M24 26q2-12 14-10 6-8 16-2 12-2 10 12"/>') },
  eclair:   { nom: "Éclair", g: F('<path d="M58 6L20 56h26l-8 38 42-52H54z"/>') },
  vinyle:   { nom: "Vinyle", g: F('<circle cx="50" cy="50" r="42"/>') + L('<circle cx="50" cy="50" r="31"/><circle cx="50" cy="50" r="13"/>', 3) + '<circle cx="50" cy="50" r="3.5" fill="currentColor"/>' },
  cornet:   { nom: "Cornet", g: F('<path d="M30 50l20 44 20-44z"/><path d="M24 52a26 26 0 1 1 52 0z"/>') + L('<path d="M38 60l20 14M44 76l14-14M36 54l22 0"/>', 3.5) },
  livre:    { nom: "Livre", g: F('<path d="M50 30c-10-8-24-10-38-8v52c14-2 28 0 38 8 10-8 24-10 38-8V22c-14-2-28 0-38 8z"/>') + L('<path d="M50 30v52"/><path d="M20 34q12-1 22 4M20 46q12-1 22 4M58 38q10-5 22-4M58 50q10-5 22-4"/>', 3.5) },
  roue:     { nom: "Roue", g: F('<path fill-rule="evenodd" d="M50 6a44 44 0 1 1-.1 0zM50 17a33 33 0 1 0 .1 0z"/>', 4) + L('<path d="M50 17v66M17 50h66M27 27l46 46M73 27L27 73"/>', 2.5) + '<circle cx="50" cy="50" r="7" fill="currentColor"/>' },
  coeur:    { nom: "Cœur", g: F('<path d="M50 88S10 64 10 38a20 20 0 0 1 40-6 20 20 0 0 1 40 6c0 26-40 50-40 50z"/>') },
  flamme:   { nom: "Cœur en feu", g: F('<path d="M50 92S16 72 16 50a17 17 0 0 1 34-5 17 17 0 0 1 34 5c0 22-34 42-34 42z"/>') + L('<path d="M28 36q-6-14 6-26 0 10 8 14M50 30q-4-14 6-24 2 12 8 16M72 36q6-12-2-24"/>', 4.5) },
  etoile:   { nom: "Étoile", g: F('<path d="M50 6l13.5 29.5 32 3.5-24 21.7 6.8 31.6L50 76.2 21.7 92.3l6.8-31.6-24-21.7 32-3.5z"/>', 5) },
  eclat:    { nom: "Éclat", g: F('<path d="M50 2l9 30 29-12-17 27 27 12-30 6 10 31-28-17-28 17 10-31-30-6 27-12-17-27 29 12z"/>', 4) }
};
HB.polices = [
  { f: "Fraunces", nom: "Fraunces", w: 900 }, { f: "Bagel Fat One", nom: "Bagel", w: 400 }, { f: "Pacifico", nom: "Pacifico", w: 400 },
  { f: "Bowlby One", nom: "Bowlby", w: 400, up: true }, { f: "Yellowtail", nom: "Yellowtail", w: 400 }, { f: "Bodoni Moda", nom: "Bodoni", w: 800, it: true },
  { f: "Michroma", nom: "Michroma", w: 400, up: true }, { f: "Racing Sans One", nom: "Racing", w: 400, up: true, it: true }, { f: "Alfa Slab One", nom: "Alfa Slab", w: 400, up: true },
  { f: "Modak", nom: "Modak", w: 400 }, { f: "Special Elite", nom: "Machine", w: 400, up: true }, { f: "UnifrakturCook", nom: "Gothique", w: 700 },
  { f: "Archivo", nom: "Archivo", w: 900, up: true }, { f: "DM Serif Display", nom: "DM Serif", w: 400 }, { f: "Fredoka", nom: "Fredoka", w: 700 }, { f: "Anton", nom: "Anton", w: 400, up: true }
];
HB.fontsURL = "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,400..900,0..100,0..1;1,9..144,400..900,0..100,0..1&family=DM+Sans:opsz,wght@9..40,400..800&family=Pacifico&family=Bowlby+One&family=Yellowtail&family=Archivo:ital,wdth,wght@0,125,900;1,125,900&family=DM+Serif+Display&family=Fredoka:wght@500;700&family=Anton&family=Bagel+Fat+One&family=Bodoni+Moda:ital,opsz,wght@1,6..96,800&family=Michroma&family=Racing+Sans+One&family=Alfa+Slab+One&family=Modak&family=Special+Elite&family=UnifrakturCook:wght@700&display=swap";
HB.couleurs = [ // fond, texte, tampon, titre
  ["#FFF6E8", "#4A1D08", "#FEB403", "#4A1D08"], ["#FEB403", "#4A1D08", "#4A1D08", "#4A1D08"], ["#4A1D08", "#FFF6E8", "#FEB403", "#FEB403"], ["#FBEFD9", "#4A1D08", "#F2A81D", "#D7261E"],
  ["#121212", "#F4ECD8", "#D7F542", "#D7F542"], ["#F7B9CF", "#7A1029", "#8E1230", "#7A1029"], ["#1E5B32", "#FBEFD9", "#F49AC1", "#FBEFD9"], ["#1C1F45", "#EDE6D6", "#7FA7E8", "#D9DCE6"],
  ["#8A4FD6", "#1A1033", "#1A1033", "#FF6A1A"], ["#1D3A8A", "#F6EEDC", "#E8452C", "#F6EEDC"], ["#F26A1B", "#1A1A1A", "#1A1A1A", "#1A1A1A"], ["#F4E9D2", "#1A1A1A", "#D7261E", "#1A1A1A"]
];
HB.formes = [["", "Droite"], ["festonne", "Festonnée"], ["vague", "Vague"], ["ticket", "Ticket"], ["coins", "Coins creusés"]];
HB.motifs = [["", "Uni"], ["papier", "Papier"], ["pois", "Pois"], ["trame", "Trame BD"], ["etoiles", "Étoiles"], ["rayures", "Rayures"], ["vichy", "Vichy"], ["damier", "Damier"], ["fiche", "Fiche"]];
HB.bandeaux = [["", "Aucun"], ["vichy", "Nappe vichy"], ["store", "Store rayé"], ["damier", "Damier course"], ["rayures", "Rayures"]];
HB.arts = { miemie: "Baguette", orbite: "Tasses en orbite", rush: "Pneu en feu", bise: "Mains vernies", cran: "Barbier", tige: "Bouquet", boum: "Vinyle", lido: "Glaces", marge: "Chat et livres", nori: "Ramen", pignon: "Cycliste", pique: "Hirondelle" };
HB.ambiances = ["Rétro", "Street", "Chic", "Coloré", "Vintage", "Japonais", "Sobre"];
/* Modèles de départ : commerces imaginaires. couleurs = [fond, texte, tampon, titre]. Les 12 premiers viennent de la planche de ChatGPT. */
const M = (o) => Object.assign({ style: "rempli", papier: true, n: 8 }, o);
HB.modeles = [
  M({ id: "miemie", metier: "Boulangerie", amb: "Rétro", nom: "Mie Mie", tagline: "Boulangerie", police: "Bagel Fat One", couleurs: ["#FBEFD9", "#4A1D08", "#F2A81D", "#D7261E"], icone: "croissant", recompense: "une viennoiserie offerte", art: "miemie", forme: "festonne", bandeau: "vichy", bc: "#D7261E" }),
  M({ id: "orbite", metier: "Café", amb: "Rétro", nom: "Orbite", tagline: "Café", police: "Michroma", couleurs: ["#1C1F45", "#EDE6D6", "#7FA7E8", "#D9DCE6"], icone: "tasse", n: 6, recompense: "ton 6e café offert", art: "orbite", motif: "etoiles", papier: false }),
  M({ id: "rush", metier: "Burger", amb: "Street", nom: "Rush", tagline: "Smash burgers", police: "Racing Sans One", couleurs: ["#121212", "#F4ECD8", "#D7F542", "#D7F542"], icone: "eclair", recompense: "ton 8e burger offert", art: "rush", forme: "ticket", bandeau: "damier", bc: "#F4ECD8", cases: true, papier: false }),
  M({ id: "bise", metier: "Onglerie", amb: "Chic", nom: "Bise", tagline: "Nail studio", police: "Bodoni Moda", couleurs: ["#F7B9CF", "#7A1029", "#8E1230", "#7A1029"], icone: "ongle", n: 10, recompense: "ta 10e pose offerte", art: "bise", motif: "etoiles" }),
  M({ id: "cran", metier: "Barbier", amb: "Vintage", nom: "Cran", tagline: "Barbier", police: "Alfa Slab One", couleurs: ["#F4ECD8", "#1F5A4E", "#1F5A4E", "#1F5A4E"], icone: "ciseaux", n: 6, style: "trait", recompense: "ta 6e coupe offerte", art: "cran", forme: "coins", filet: true }),
  M({ id: "tige", metier: "Fleuriste", amb: "Coloré", nom: "Tige", tagline: "Fleuriste", police: "Fraunces", couleurs: ["#1E5B32", "#FBEFD9", "#F49AC1", "#FBEFD9"], icone: "fleur", recompense: "un bouquet offert", art: "tige", forme: "vague" }),
  M({ id: "boum", metier: "Disquaire", amb: "Coloré", nom: "Boum", tagline: "Disquaire", police: "Modak", couleurs: ["#8A4FD6", "#1A1033", "#1A1033", "#FF6A1A"], icone: "vinyle", recompense: "un vinyle offert", art: "boum", motif: "trame" }),
  M({ id: "lido", metier: "Glacier", amb: "Rétro", nom: "Lido", tagline: "Glacier", police: "Yellowtail", couleurs: ["#FBF1DE", "#1D4E9E", "#E8402E", "#1D4E9E"], icone: "cornet", n: 6, recompense: "ta 6e glace offerte", art: "lido", bandeau: "store", bc: "#E8402E", bandeauPos: "top" }),
  M({ id: "marge", metier: "Librairie", amb: "Vintage", nom: "Marge", tagline: "Librairie", police: "Special Elite", couleurs: ["#F6EEDC", "#233A7A", "#C8352B", "#233A7A"], icone: "livre", recompense: "un livre de poche offert", art: "marge", motif: "fiche", cases: true }),
  M({ id: "nori", metier: "Ramen", amb: "Japonais", nom: "Nori", tagline: "Ramen", police: "Anton", couleurs: ["#1D3A8A", "#F6EEDC", "#E8452C", "#F6EEDC"], icone: "bol", recompense: "ton 8e bol offert", art: "nori" }),
  M({ id: "pignon", metier: "Atelier vélo", amb: "Street", nom: "Pignon", tagline: "Atelier vélo", police: "Archivo", couleurs: ["#F26A1B", "#1A1A1A", "#1A1A1A", "#1A1A1A"], icone: "roue", style: "trait", recompense: "une révision offerte", art: "pignon", motif: "rayures" }),
  M({ id: "pique", metier: "Tatoueur", amb: "Vintage", nom: "Pique", tagline: "Tatouage", police: "UnifrakturCook", couleurs: ["#F4E9D2", "#1A1A1A", "#D7261E", "#1A1A1A"], icone: "flamme", recompense: "un flash offert", art: "pique", filet: true }),
  M({ id: "cafe", metier: "Café", amb: "Sobre", nom: "Café Mouette", tagline: "Torréfié à deux pas", police: "DM Serif Display", couleurs: ["#F4ECD8", "#1F3B5B", "#1F3B5B", "#1F3B5B"], icone: "tasse", n: 10, style: "pastille", recompense: "ton 10e café offert", filet: true }),
  M({ id: "snack", metier: "Snack", amb: "Sobre", nom: "Tacos Cosmos", tagline: "Ouvert tard", police: "Bowlby One", couleurs: ["#111111", "#FEB403", "#FEB403", "#FEB403"], icone: "eclat", n: 10, style: "pastille", recompense: "ton 10e tacos offert", papier: false }),
  M({ id: "pizza", metier: "Pizzeria", amb: "Sobre", nom: "Fuoco", tagline: "Pizza napolitaine", police: "Fraunces", couleurs: ["#FBFAF7", "#C8331E", "#C8331E", "#C8331E"], icone: "part", n: 10, style: "pastille", recompense: "ta 10e pizza offerte", cases: true }),
  M({ id: "bar", metier: "Bar", amb: "Sobre", nom: "Le Comptoir", tagline: "Happy hour 18h-20h", police: "Anton", couleurs: ["#FEB403", "#4A1D08", "#4A1D08", "#4A1D08"], icone: "biere", n: 10, style: "pastille", recompense: "ta 10e pinte offerte" })
];

/* Une carte peut venir d'un lien ou du serveur, donc de n'importe qui : on ne garde que des couleurs, images et nombres valides
   (le dessin met ces valeurs directement dans la page, un texte piégé y deviendrait du code). */
const COUL = /^#[0-9a-f]{3,8}$/i, IMG = /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/;
HB.propre = c => { c = Object.assign({}, c); const d = ["#FFF6E8", "#4A1D08", "#FEB403", "#4A1D08"], k = Array.isArray(c.couleurs) ? c.couleurs : [];
  c.couleurs = d.map((x, i) => COUL.test(k[i]) ? k[i] : i === 3 && COUL.test(k[1]) ? k[1] : x);
  c.logo = IMG.test(c.logo) ? c.logo : ""; c.tampon = IMG.test(c.tampon) ? c.tampon : ""; c.bc = COUL.test(c.bc) ? c.bc : "";
  c.art = Object.hasOwn(HB.arts, c.art) ? c.art : ""; c.icone = Object.hasOwn(HB.icones, c.icone) ? c.icone : "smiley";
  c.n = Math.max(1, Math.min(20, parseInt(c.n, 10) || 10)); return c; };
/* Réglages du créateur → objet « shop » compris par le moteur qr/carte.js */
HB.shop = function (c) {
  c = HB.propre(c);
  const P = HB.polices.find(p => p.f === c.police) || HB.polices[0];
  const ic = c.tampon ? { g: `<image href="${c.tampon}" x="6" y="6" width="88" height="88" preserveAspectRatio="xMidYMid meet"/>` } : (HB.icones[c.icone] || HB.icones.smiley);
  const [bg, tx, ink] = c.couleurs, titre = c.couleurs[3] || tx, n = +c.n || 10, style = c.style || "pastille";
  const pastille = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="47" fill="currentColor"/><g transform="translate(19 19) scale(.62)" style="color:${bg}">${ic.g}</g></svg>`;
  const trait = `<svg viewBox="0 0 100 100">${ic.g}</svg>`, rempli = `<svg viewBox="0 0 100 100" style="--fi:${ink}">${ic.g}</svg>`;
  const stamp = style === "trait" ? { type: "svg", svg: trait, color: ink, size: .86 } : style === "rempli" ? { type: "svg", svg: rempli, color: tx, size: .9 } : { type: "svg", svg: pastille, color: ink, size: .96 };
  const tSize = { Pacifico: 30, Yellowtail: 34, Anton: 30, "Bowlby One": 26, "Bagel Fat One": 30, Michroma: 19, "Racing Sans One": 32, "Bodoni Moda": 34, "Alfa Slab One": 26, Modak: 38, "Special Elite": 26, UnifrakturCook: 32, Archivo: 26 }[P.f] || 28;
  const motif = c.motif && c.motif !== "papier" ? { type: c.motif, c: c.motif === "fiche" ? tx : tx, o: c.motif === "fiche" ? .22 : c.motif === "etoiles" ? .35 : .12 } : null;
  return {
    name: c.nom || "Ton commerce", logo: c.logo || "", display: P.f, dw: P.w, upper: !!P.up, c: {},
    loyalty: {
      n, cols: c.art ? (n <= 6 ? 3 : n === 12 ? 4 : n === 10 ? 5 : 4) : (n <= 6 ? 3 : n === 8 ? 4 : n === 12 ? 6 : 5), title: c.nom || "Ton commerce", titleFont: P.f, fw: P.w, upper: !!P.up, italic: !!P.it,
      titleSize: c.art ? Math.round(tSize * .9) : tSize, titleColor: titre,
      tagline: c.tagline || "", logo: c.logo || false, bg, tx, acc: tx, ink,
      texture: c.papier || c.motif === "papier" ? "paper" : "none", border: c.filet ? tx : "", deco: "none",
      layout: c.cases ? "boxes" : "circles", cell: c.cases ? "circle" : "none",
      stamp, empty: { type: "none", svg: trait, op: style === "rempli" ? .75 : .4 },
      art: c.art ? { img: (HB.base || "") + "img/art/" + c.art + ".webp", side: c.artCote || "left", w: 34, pos: "50% 60%" } : null,
      shape: c.forme || "", motif,
      band: c.bandeau ? { pos: c.bandeauPos || (c.bandeau === "damier" ? "right" : "bottom"), motif: c.bandeau, c1: c.bc || ink, c2: c.bandeau === "damier" ? bg : c.bandeau === "store" ? "#FFF6E8" : bg, size: c.bandeau === "store" ? 18 : 16 } : null,
      giftCell: { text: "OFFERT", color: titre }, line: "", unit: "passages", gift: c.recompense || "ta récompense est offerte",
      mid: c.mi ? { k: Math.floor(n / 2) - 1, text: "CADEAU" } : null, brillance: c.brillance || "",
      reward: HB.regles(c) || (c.recompense || "Récompense").replace(/^./, m => m.toUpperCase()), sub: "1 tampon par passage"
    }
  };
};
/* Règles du programme → petite ligne en bas de la carte */
HB.regles = c => [c.tranche ? `1 tampon / ${c.tranche} €` : "", c.double ? `Double le ${c.double}` : "", c.bienvenue ? "1er tampon offert" : "", c.validite ? `Valable ${c.validite}` : ""].filter(Boolean).join(" · ");
const CLES = ["nom", "tagline", "police", "icone", "n", "recompense", "papier", "filet", "cases", "style", "art", "artCote", "forme", "motif", "bandeau", "bandeauPos", "bc", "metier", "mi", "tranche", "double", "bienvenue", "validite", "brillance"];
HB.depuis = m => { const c = { couleurs: m.couleurs.slice(), logo: "", tampon: "" }; CLES.forEach(k => { if (m[k] != null) c[k] = m[k]; }); c.style = c.style || "pastille"; return c; };
/* Carte partageable : réglages encodés dans le lien (pas de serveur pour l'instant) */
HB.encode = c => btoa(unescape(encodeURIComponent(JSON.stringify(c)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
HB.decode = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/")))));
})();
