/* Carte de fidélité personnalisable, façon vraie carte imprimée : un seul moteur pour le QR de table et pour Habitué.
   carteHTML(shop, count, face) renvoie la carte d'un commerce avec `count` tampons ; face = "verso" (tampons, défaut) ou "recto".
   Tout se règle dans shop.loyalty (tout est facultatif, sans réglage la carte reprend les couleurs du commerce) :

   RÈGLE        n (nombre de cases, défaut 10) · cols (cases par ligne) · reward (« Ton 10e menu offert ») · sub (« 1 tampon par menu »)
                unit + gift → « Encore 6 menus et ton tacos est offert » · line (remplace cette phrase ; {left} = cases restantes)
   COULEURS     bg (fond) · tx (texte) · acc (contours, case offerte) · ink (couleur des tampons, défaut acc)
   MATIÈRE      texture : "paper" (papier), "grain", "none" · border : couleur d'un filet intérieur (comme une carte imprimée)
                bgImage : image de fond (motif, blob…) · deco : "ring", "stripes", "none" ou un emoji en filigrane
   TITRE        title · titleFont (ex. "Pacifico" pour un script ; la police doit être chargée par S.fonts)
                titleSize (px) · fw (graisse) · upper (majuscules) · tagline (petite ligne sous le titre) · logo (false = pas de logo)
   CASES        layout : "circles" (défaut, des ronds) ou "boxes" (un tableau à cases, comme une carte de café)
                empty : { type:"ring"|"dashed"|"solid"|"none", fill:"couleur de fond", svg:"<svg…>" (dessin en contour) }
   TAMPONS      stamp : { type:"dot"|"star"|"burst"|"heart"|"check"|"svg"|"img"|"text", color, svg, img, text, size (0-1), rotate:false }
                stamps : tableau, un tampon différent par case (même format que stamp), ex. une tasse qui se remplit
                (ancien format accepté : stamp = image "x.webp" ou emoji "★")
   FORME        cell : "circle" (défaut), "square" (coins arrondis) ou "none" (aucun contour autour des cases)
   IMAGES       stamp:"img/x.svg" (case tamponnée) · stampEmpty:"img/vide.svg" (case vide) · giftImg:"img/cadeau.svg" (dernière case)
   BANDE        rewardBand : { bg, tx, font } → la phrase de récompense dans une bande pleine largeur · foot:false masque « 4 / 10 »
   CASES VIDES  stampEmpties : une image vide différente par case (sinon stampEmpty pour toutes)
   EN-TÊTE      headerImg : image pleine largeur à la place du logo et du titre (ex. un wordmark dessiné)
   PHRASE       lineFont · lineSize (px) · lineAlign ("center") : style de la phrase de récompense
   CASE OFFERTE giftCell : { text:"OFFERT", svg, color } (la dernière case)
   RECTO        recto : { title, titleFont, titleSize, tagline, lines:["10 rue …","06 …"], bg, tx, logo, bgImage }
                Avec recto, la page affiche un bouton « Retourner la carte ».                                          */
(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isImg = s => typeof s === "string" && /\.(webp|png|jpe?g|svg|gif)(\?|$)/i.test(s);
  const SH = {
    dot: c => `<circle cx="50" cy="50" r="44" fill="${c}"/>`,
    star: c => `<path d="M50 4l13.5 29.5 32 3.5-24 21.7 6.8 31.6L50 74.2 21.7 90.3l6.8-31.6-24-21.7 32-3.5z" fill="${c}"/>`,
    burst: c => `<path d="M50 2l9 30 29-12-17 27 27 12-30 6 10 31-28-17-28 17 10-31-30-6 27-12-17-27 29 12z" fill="${c}"/>`,
    heart: c => `<path d="M50 88S8 62 8 34a21 21 0 0 1 42-6 21 21 0 0 1 42 6c0 28-42 54-42 54z" fill="${c}"/>`,
    check: c => `<circle cx="50" cy="50" r="44" fill="${c}"/><path d="M30 52l13 13 27-29" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`
  };
  const rnd = k => { const x = Math.sin(k * 99.13 + 7.7) * 43758.5453; return x - Math.floor(x); };
  function norm(st, ink) {
    if (!st) return { type: "dot", color: ink };
    if (typeof st === "string") return isImg(st) ? { type: "img", img: st } : /^\s*<svg/i.test(st) ? { type: "svg", svg: st, color: ink } : { type: "text", text: st, color: ink };
    return Object.assign({ color: ink }, st);
  }
  function stampHTML(st, k) {
    const sz = st.size || (st.type === "img" ? 1 : .84), rot = st.rotate === false ? 0 : Math.round((rnd(k) - .5) * 24);
    const tf = `transform:rotate(${rot}deg) translate(${Math.round((rnd(k + 3) - .5) * 6)}%,${Math.round((rnd(k + 5) - .5) * 6)}%);width:${sz * 100}%;height:${sz * 100}%`;
    if (st.type === "img") return `<img src="${esc(st.img)}" alt="" style="${tf};object-fit:${st.cover ? "cover" : "contain"};${st.cover ? "border-radius:50%" : ""}">`;
    if (st.type === "svg") return `<span class="cx-svg" style="${tf};color:${esc(st.color)}">${st.svg}</span>`;
    if (st.type === "text") return `<b style="${tf};color:${esc(st.color)};font-size:${st.fs || 22}px;display:grid;place-items:center">${esc(st.text)}</b>`;
    return `<svg viewBox="0 0 100 100" style="${tf}">${(SH[st.type] || SH.dot)(esc(st.color))}</svg>`;
  }
  const PAPER = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.35 0 0 0 0 0.3 0 0 0 0 0.25 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
  function cfg(S) {
    const L = S.loyalty || {}, c = S.c || {};
    const C = {
      n: L.n || 10, reward: L.reward || "Ta récompense offerte", sub: L.sub || "1 tampon par passage",
      unit: L.unit || "passages", gift: L.gift || "ta récompense est offerte", line: L.line || "",
      title: L.title || S.name, logo: L.logo === false ? "" : (L.logo || S.logo), tagline: L.tagline || "",
      bg: L.bg || c.s1 || "#1c1b19", tx: L.tx || c.tx || "#fff", acc: L.acc || L.tx || c.tx || "#fff",
      font: L.titleFont || L.font || S.display || "inherit", fw: L.fw || S.dw || 400, titleSize: L.titleSize || 25,
      upper: L.upper != null ? L.upper : S.upper, deco: L.deco || (L.texture || L.bgImage ? "none" : "ring"),
      texture: L.texture || "none", border: L.border || "", bgImage: L.bgImage || "", layout: L.layout || "circles",
      empty: Object.assign({ type: "dashed" }, L.empty || {}), giftCell: Object.assign({ text: "OFFERT" }, L.giftCell || {}),
      recto: L.recto || null, photo: !!L.photo, cell: L.cell || "circle", band: L.rewardBand || null, foot: L.foot !== false,
      headerImg: L.headerImg || "", lineFont: L.lineFont || "", lineSize: L.lineSize || 0, lineAlign: L.lineAlign || ""
    };
    if (L.stampEmpty) C.empty = Object.assign(C.empty, { img: L.stampEmpty, type: L.empty && L.empty.type || "none" });
    if (L.giftImg) C.giftCell.img = L.giftImg;
    C.empties = L.stampEmpties || [];
    C.cols = L.cols || (C.n > 10 ? 6 : C.n <= 6 ? 3 : 5);
    C.ink = L.ink || L.stampBg || C.acc;
    if (L.stampBg && typeof L.stamp === "string" && isImg(L.stamp)) C.legacyBg = L.stampBg; // ancien format : image dans une pastille
    C.stamp = norm(L.stamp, C.ink); if (C.photo && C.stamp.type === "img") C.stamp.cover = 1;
    C.stamps = (L.stamps || []).map(s => norm(s, C.ink));
    return C;
  }
  function deco(k) {
    if (!k || k === "none") return "";
    if (k === "ring") return `<span class="cx-deco" style="right:-70px;top:-70px;width:230px;height:230px;border-radius:50%;border:18px solid var(--cx-acc);opacity:.2"></span>`;
    if (k === "stripes") return `<span class="cx-deco" style="right:-30px;bottom:-30px;width:170px;height:170px;border-radius:50%;background:repeating-linear-gradient(135deg,var(--cx-tx) 0 14px,transparent 14px 28px);opacity:.09"></span>`;
    return `<span class="cx-deco" style="right:-24px;bottom:-34px;font-size:150px;line-height:1;opacity:.13">${esc(k)}</span>`;
  }
  const skin = (C, bg, tx, img) => `--cx-bg:${esc(bg)};--cx-tx:${esc(tx)};--cx-acc:${esc(C.acc)};--cx-cols:${C.cols};${img ? `background-image:url(${esc(img)});background-size:cover;background-position:center;` : ""}`;
  const layers = C => `${C.texture !== "none" ? `<span class="cx-tex ${esc(C.texture)}"></span>` : ""}${C.border ? `<span class="cx-line" style="border-color:${esc(C.border)}"></span>` : ""}${deco(C.deco)}`;
  const titleStyle = (C, font, size) => `font-family:'${esc(font)}',system-ui;font-weight:${+C.fw || 400};font-size:${size}px;${C.upper ? "text-transform:uppercase" : ""}`;
  function recto(C) {
    const R = C.recto, logo = R.logo === false ? "" : (R.logo || C.logo);
    return `<div class="cx cx-recto" style="${skin(C, R.bg || C.bg, R.tx || C.tx, R.bgImage)}">${layers(C)}
<div class="cx-rc">${logo ? `<img class="cx-rlogo" src="${esc(logo)}" alt="">` : ""}${R.title ? `<b style="${titleStyle(C, R.titleFont || C.font, R.titleSize || 40)}">${esc(R.title)}</b>` : ""}${R.tagline ? `<small>${esc(R.tagline)}</small>` : ""}</div>
${(R.lines || []).length ? `<div class="cx-rl">${R.lines.map(l => `<span>${esc(l)}</span>`).join("")}</div>` : ""}</div>`;
  }
  function carteHTML(S, count, face) {
    const C = cfg(S);
    if (face === "recto" && C.recto) return recto(C);
    const n = Math.max(0, Math.min(count | 0, C.n)), left = C.n - n;
    let cells = "";
    for (let k = 0; k < C.n; k++) {
      const st = C.stamps[k] || C.stamp, last = k === C.n - 1, pos = ((k + 1) % C.cols === 0 ? " re" : "") + (k >= Math.ceil(C.n / C.cols) * C.cols - C.cols ? " lr" : "");
      if (k < n) cells += `<i class="on${pos}" ${C.legacyBg ? `style="background:${esc(C.legacyBg)};overflow:hidden"` : ""}>${stampHTML(st, k)}</i>`;
      else if (last) cells += `<i class="gift${pos}" style="${C.giftCell.color ? `color:${esc(C.giftCell.color)};border-color:${esc(C.giftCell.color)}` : ""}">${C.giftCell.img ? `<img src="${esc(C.giftCell.img)}" alt="" style="width:100%;height:100%;object-fit:contain">` : C.giftCell.svg ? `<span class="cx-svg" style="width:70%;height:70%">${C.giftCell.svg}</span>` : esc(C.giftCell.text)}</i>`;
      else cells += `<i class="empty ${esc(C.empty.type)}${pos}" style="${C.empty.fill ? `background:${esc(C.empty.fill)};` : ""}">${C.empties[k] || C.empty.img ? `<img src="${esc(C.empties[k] || C.empty.img)}" alt="" style="width:100%;height:100%;object-fit:contain">` : C.empty.svg ? `<span class="cx-svg" style="width:80%;height:80%;opacity:.45">${C.empty.svg}</span>` : ""}</i>`;
    }
    const line = C.line ? esc(C.line).replace("{left}", left) : left === 0 ? `Bravo, ${esc(C.gift)} !` : left === 1 ? `Plus qu'un passage et ${esc(C.gift)}` : `Encore ${left} ${esc(C.unit)} et ${esc(C.gift)}`;
    return `<div class="cx cx-${esc(C.layout)} cx-cell-${esc(C.cell)}" style="${skin(C, C.bg, C.tx, C.bgImage)}">${layers(C)}
${C.headerImg ? `<div class="cx-hdi"><img src="${esc(C.headerImg)}" alt="${esc(C.title)}"></div>` : `<div class="cx-hd">${C.logo ? `<img src="${esc(C.logo)}" alt="">` : ""}<span><small>Carte fidélité</small><b style="${titleStyle(C, C.font, C.titleSize)}">${esc(C.title)}</b>${C.tagline ? `<em>${esc(C.tagline)}</em>` : ""}</span></div>`}
<div class="cx-st">${cells}</div>
<div class="cx-rw${C.band ? " band" : ""}" style="${C.band ? `background:${esc(C.band.bg || C.acc)};color:${esc(C.band.tx || C.bg)};${C.band.font ? `font-family:'${esc(C.band.font)}',system-ui;` : ""}` : ""}${C.lineFont ? `font-family:'${esc(C.lineFont)}',system-ui;` : ""}${C.lineSize ? `font-size:${+C.lineSize}px;` : ""}${C.lineAlign ? `text-align:${esc(C.lineAlign)};` : ""}"><span>${line}</span></div>
${C.foot ? `<div class="cx-ft"><span>${n} / ${C.n}</span><span>${esc(C.reward)}</span></div>` : ""}</div>`;
  }
  const css = `.cx{position:relative;overflow:hidden;border-radius:20px;padding:18px;background-color:var(--cx-bg);color:var(--cx-tx);box-shadow:0 1px 0 rgba(255,255,255,.25) inset,0 18px 40px rgba(0,0,0,.3);user-select:none;-webkit-user-select:none}
.cx-deco,.cx-tex,.cx-line{position:absolute;pointer-events:none;z-index:0}
.cx-tex{inset:0;background-image:${PAPER};mix-blend-mode:multiply;opacity:.38}.cx-tex.grain{opacity:.6;background-size:120px}
.cx-line{inset:8px;border:1.5px solid;border-radius:14px}
.cx>*:not(.cx-deco):not(.cx-tex):not(.cx-line){position:relative;z-index:1}
.cx-hd{display:flex;align-items:center;gap:12px}.cx-hd img{height:46px;max-width:40%;object-fit:contain}
.cx-hd small{display:block;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;opacity:.7}
.cx-hd b{display:block;line-height:1}.cx-hd em{display:block;font-style:normal;font-size:12px;font-weight:600;opacity:.75;margin-top:4px}
.cx-st{display:grid;grid-template-columns:repeat(var(--cx-cols),1fr);gap:9px;margin-top:16px}
.cx-st i{aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-style:normal;position:relative}
.cx-st i>*{grid-area:1/1}
.cx-st i.on{animation:cxpop 420ms cubic-bezier(.23,1,.32,1)}
.cx-st i svg,.cx-svg{display:block}.cx-svg svg{width:100%;height:100%;display:block}
.cx-st i.empty.dashed{border:2px dashed var(--cx-acc);opacity:.55}.cx-st i.empty.ring{border:2.5px solid var(--cx-acc);opacity:.6}.cx-st i.empty.solid{background:var(--cx-acc);opacity:.18}
.cx-st i.gift{border:2.5px solid var(--cx-acc);color:var(--cx-acc);font:900 10px/1 system-ui,sans-serif;letter-spacing:.02em;text-align:center}
.cx-boxes .cx-st{gap:0;border:1.5px solid var(--cx-acc);border-radius:10px;overflow:hidden}
.cx-boxes .cx-st i,.cx-boxes .cx-st i.empty{border-radius:0;aspect-ratio:1/.9;border:0;border-right:1.5px solid var(--cx-acc);border-bottom:1.5px solid var(--cx-acc);opacity:1;padding:12%}
.cx-boxes .cx-st i.re{border-right:0}.cx-boxes .cx-st i.lr{border-bottom:0}
.cx-rw{margin-top:14px;font-weight:800;font-size:14px;line-height:1.2}.cx-rw.band{margin:14px -18px 0;padding:10px 18px;text-align:center}
.cx-cell-none .cx-st i.empty,.cx-cell-none .cx-st i.gift{border:0!important;opacity:1}.cx-cell-square .cx-st i{border-radius:10px}
.cx-hdi img{display:block;width:100%;height:auto}
.cx-ft{display:flex;justify-content:space-between;margin-top:8px;font-size:11.5px;font-weight:700;opacity:.65}
.cx-recto{min-height:210px;display:flex;flex-direction:column;justify-content:center}
.cx-rc{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px}.cx-rc b{line-height:.95}.cx-rc small{font-size:13px;font-weight:600;opacity:.8}
.cx-rlogo{max-height:70px;max-width:60%;object-fit:contain}
.cx-rl{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px;margin-top:14px;font-size:11.5px;font-weight:600;opacity:.75}
@keyframes cxpop{0%{transform:scale(.3)}70%{transform:scale(1.12)}100%{transform:none}}`;
  window.carteHTML = carteHTML; window.carteCSS = css; window.carteCfg = cfg;
})();
