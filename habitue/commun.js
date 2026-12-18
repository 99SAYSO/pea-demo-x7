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
    <div class="opts">${P.options.map(o => `<div class="opt" data-o="${o.id}" role="checkbox" tabindex="0">
      <span class="box"></span><span><b>${o.nom}</b><p>${o.txt}</p>${o.qte ? `<span class="qty" hidden><button data-q="-1" aria-label="moins">−</button><span data-n>1</span><button data-q="1" aria-label="plus">+</button></span>` : ""}</span>
      <span class="pp">+${o.prix} €<small>/ mois${o.qte ? " chacune" : ""}</small></span></div>`).join("")}</div>`;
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
