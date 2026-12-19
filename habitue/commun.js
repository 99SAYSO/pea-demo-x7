/* Habitué : morceaux partagés (polices, grille de prix à cocher, apparition au défilement) */
(function () {
  const HB = window.HB;
  document.head.insertAdjacentHTML("beforeend", `<link rel="stylesheet" href="${HB.fontsURL}"><style>${window.carteCSS || ""}</style>`);

  /* Grille de prix : base + options à cocher, total en direct. etat = { opts:{id:qte}, annuel:bool } */
  HB.prixWidget = function (racine, etat, quandChange) {
    const P = HB.prix;
    racine.innerHTML = `<div class="pbase">
      <div class="lab">L'abonnement Habitué</div>
      <div class="amt"><b class="disp">${P.base} €</b><span>/ mois</span></div>
      <div>Tout ce qu'il faut pour lancer ta carte, sans frais de mise en place.</div>
      <ul>${P.inclus.map(t => `<li>${t}</li>`).join("")}</ul>
      <div class="tot"><div><span class="lab">Ton total</span><b class="disp" data-t></b></div><small data-s></small>
        <div class="period"><button data-p="0">Mensuel</button><button data-p="1">Annuel<em>2 mois offerts</em></button></div></div>
      <a class="btn j" data-go href="creer.html">Essayer ${P.essai} jours gratuitement</a>
    </div>
    <div class="opts">${P.groupes.map(([g, nom, txt]) => `<div class="ogr"><b class="ogr-t">${nom}</b>${txt ? `<span>${txt}</span>` : ""}</div>` + P.options.filter(o => o.g === g).map(o => `<div class="opt" data-o="${o.id}" role="checkbox" tabindex="0">
      <span class="box"></span><span><b>${o.nom}</b><p>${o.txt}</p>${o.qte ? `<span class="qty" hidden><button data-q="-1" aria-label="moins">−</button><span data-n>1</span><button data-q="1" aria-label="plus">+</button></span>` : ""}</span>
      <span class="pp">+${o.prix} €<small>/ mois${o.qte ? " chacune" : ""}</small></span></div>`).join("")).join("")}</div>`;
    const maj = () => {
      racine.querySelectorAll(".opt").forEach(el => {
        const q = etat.opts[el.dataset.o] || 0; el.classList.toggle("on", q > 0); el.setAttribute("aria-checked", q > 0);
        const qb = el.querySelector(".qty"); if (qb) { qb.hidden = !q; qb.querySelector("[data-n]").textContent = q; }
      });
      const t = HB.total(etat.opts, etat.annuel);
      racine.querySelector("[data-t]").textContent = HB.eur(t.mois) + " /mois";
      racine.querySelector("[data-s]").textContent = etat.annuel ? `soit ${HB.eur(t.an)} par an, payé en une fois (au lieu de ${HB.eur(t.plein * 12)})` : "Sans engagement, résiliable en un clic";
      racine.querySelectorAll("[data-p]").forEach(b => b.classList.toggle("on", +b.dataset.p === (etat.annuel ? 1 : 0)));
      if (quandChange) quandChange(etat);
    };
    racine.addEventListener("click", e => {
      const p = e.target.closest("[data-p]"); if (p) { etat.annuel = p.dataset.p === "1"; return maj(); }
      const q = e.target.closest("[data-q]"), o = e.target.closest(".opt"); if (!o) return;
      const id = o.dataset.o;
      if (q) { e.stopPropagation(); etat.opts[id] = Math.max(0, Math.min(9, (etat.opts[id] || 0) + +q.dataset.q)); }
      else etat.opts[id] = etat.opts[id] ? 0 : 1;
      maj();
    });
    racine.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && e.target.classList.contains("opt")) { e.preventDefault(); e.target.click(); } });
    maj();
  };

  HB.apparition = function () {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
    document.querySelectorAll(".rv").forEach(el => io.observe(el));
  };
  HB.doodles = {
    etoile: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M50 8l10 30 32 2-26 19 10 31-26-19-26 19 10-31L8 40l32-2z"/></svg>`,
    spirale: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"><path d="M50 50c0-4 6-4 6 0 0 8-12 8-12 0 0-12 18-12 18 0 0 16-24 16-24 0 0-20 30-20 30 0 0 24-36 24-36 0"/></svg>`,
    rayons: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"><path d="M20 30l14 10M14 56h18M24 80l14-10M50 14v16"/></svg>`
  };
})();

/* Aperçus Wallet honnêtes : ce que Google Wallet affiche vraiment (structure imposée, seul le bandeau est libre),
   et la carte web complète (iPhone tant que l'Apple Wallet n'est pas branché). */
(function () {
  const HB = window.HB, esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  HB.lum = hex => { const h = hex.replace("#", ""), v = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  HB.walletHTML = function (c, nb, kind, qrSvg) {
    const S = HB.shop(c), L = S.loyalty;
    if (kind === "web") return `<div class="wb">${window.carteHTML(S, nb)}<div class="wb-qr">${qrSvg || ""}<span>Montre ce code en caisse</span></div><div class="wb-tip">Sur iPhone : Partager → « Sur l'écran d'accueil »</div></div>`;
    const bg = c.couleurs[0], fg = HB.lum(bg) > .45 ? "#1f1f1f" : "#ffffff";
    const logo = c.logo ? `<img src="${c.logo}" alt="">` : `<b>${esc((c.nom || "?").trim()[0] || "?")}</b>`;
    return `<div class="gw" style="background:${bg};color:${fg}">
      <div class="gw-h"><span class="gw-l">${logo}</span><span class="gw-is">${esc(c.nom || "Ton commerce")}</span></div>
      <div class="gw-t">${esc(c.tagline || "Carte de fidélité")}</div>
      <div class="gw-f"><div><small>Tampons</small><b>${nb} / ${L.n}</b></div><div><small>Récompense</small><b>${esc(c.recompense || "")}</b></div></div>
      <div class="gw-qr">${qrSvg || ""}</div>
      <div class="gw-hero">${window.carteHTML(S, nb, "bandeau")}</div></div>`;
  };
  /* Couleurs dominantes d'un logo (canvas) → 3 propositions [fond, texte, tampon, titre] */
  HB.paletteLogo = function (img) {
    const cv = document.createElement("canvas"), k = 48; cv.width = cv.height = k;
    const x = cv.getContext("2d"); x.drawImage(img, 0, 0, k, k); const d = x.getImageData(0, 0, k, k).data, bins = {};
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 128) continue; const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mn > 235 || (mx - mn < 18 && mx > 200)) continue; // blanc / gris clair = fond
      const key = (r >> 5) + "," + (g >> 5) + "," + (b >> 5); (bins[key] = bins[key] || { n: 0, r: 0, g: 0, b: 0 }); const o = bins[key]; o.n++; o.r += r; o.g += g; o.b += b;
    }
    const hex = o => "#" + [o.r, o.g, o.b].map(v => Math.round(v / o.n).toString(16).padStart(2, "0")).join("");
    const cols = Object.values(bins).sort((a, b) => b.n - a.n).slice(0, 6).map(hex);
    if (!cols.length) return [];
    const sombre = cols.slice().sort((a, b) => HB.lum(a) - HB.lum(b))[0], vif = cols.find(h => h !== sombre) || cols[0];
    const fonce = HB.lum(sombre) < .12 ? sombre : "#1f1a17";
    return [["#FFF6E8", fonce, vif, vif], [vif, HB.lum(vif) > .45 ? fonce : "#FFF6E8", HB.lum(vif) > .45 ? fonce : "#FFF6E8", HB.lum(vif) > .45 ? fonce : "#FFF6E8"], [fonce, "#FFF6E8", vif, vif]];
  };
  /* Image → tampon d'une seule couleur (logo transformé en tampon) */
  HB.teinter = function (img, couleur, taille) {
    const s = taille || 160, cv = document.createElement("canvas"), r = Math.min(s / img.width, s / img.height);
    cv.width = cv.height = s; const x = cv.getContext("2d"), w = img.width * r, h = img.height * r;
    x.drawImage(img, (s - w) / 2, (s - h) / 2, w, h);
    const id = x.getImageData(0, 0, s, s), d = id.data, [R, G, B] = [1, 3, 5].map(i => parseInt(couleur.substr(i, 2), 16));
    for (let i = 0; i < d.length; i += 4) {
      const l = (d[i] + d[i + 1] + d[i + 2]) / 3, a = d[i + 3] / 255 * (l > 235 ? 0 : 1 - l / 400);
      d[i] = R; d[i + 1] = G; d[i + 2] = B; d[i + 3] = Math.round(Math.min(1, a * 1.4) * 255);
    }
    x.putImageData(id, 0, 0); return cv.toDataURL("image/png");
  };
})();
