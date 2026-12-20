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
   ILLUSTRATION art : { img, side:"left"|"right", w:40 (% de largeur), pos:"50% 100%", scale:1, x:0, y:0 } → grand dessin d'un côté
   FORME        shape : "festonne" (bord dentelé), "vague", "ticket" (encoches sur les côtés), "coins" (coins creusés)
   BANDEAU      band : { pos:"top"|"bottom"|"right"|"left", motif:"vichy"|"damier"|"store"|"rayures", c1, c2, size (px) }
   MOTIF        motif : { type:"pois"|"rayures"|"trame"|"etoiles"|"fiche"|"vichy"|"damier", c (couleur), o (opacité) }
   CASES VIDES  empty.op : opacité du dessin des cases vides (défaut .45)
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
      upper: L.upper != null ? L.upper : S.upper, it: !!L.italic, deco: L.deco || (L.texture || L.bgImage ? "none" : "ring"),
      texture: L.texture || "none", border: L.border || "", bgImage: L.bgImage || "", layout: L.layout || "circles",
      empty: Object.assign({ type: "dashed" }, L.empty || {}), giftCell: Object.assign({ text: "OFFERT" }, L.giftCell || {}),
      recto: L.recto || null, photo: !!L.photo, cell: L.cell || "circle", band: L.rewardBand || null, foot: L.foot !== false,
      headerImg: L.headerImg || "", mid: L.mid || null, titleColor: L.titleColor || "", art: L.art || null, shape: L.shape || "", bandeau: L.band || null, motif: L.motif || null, lineFont: L.lineFont || "", lineSize: L.lineSize || 0, lineAlign: L.lineAlign || "", fin: L.brillance || ""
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
  const MOT = (t, c, o) => {
    const e = encodeURIComponent, sv = (w, h, b) => `url(data:image/svg+xml,${e(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${b}</svg>`).replace(/[()']/g, ch => "%" + ch.charCodeAt(0).toString(16))})`; // sans guillemets : le motif vit dans un attribut style="…"
    const M = {
      pois: [sv(22, 22, `<circle cx='5' cy='5' r='2.6' fill='${c}'/><circle cx='16' cy='16' r='2.6' fill='${c}'/>`), "22px 22px"],
      trame: [sv(7, 7, `<circle cx='3.5' cy='3.5' r='1.3' fill='${c}'/>`), "7px 7px"],
      etoiles: [sv(60, 60, `<path d='M14 6l2 6 6 2-6 2-2 6-2-6-6-2 6-2z' fill='${c}'/><circle cx='44' cy='40' r='1.6' fill='${c}'/><circle cx='34' cy='14' r='1' fill='${c}'/><path d='M46 46' /><circle cx='10' cy='48' r='1.2' fill='${c}'/>`), "60px 60px"],
      rayures: [`repeating-linear-gradient(90deg,${c} 0 12px,transparent 12px 24px)`, "auto"],
      fiche: [`linear-gradient(${c} 1px,transparent 1px) 0 0/100% 22px,linear-gradient(90deg,transparent 54px,${c} 54px 55px,transparent 55px)`, "auto"],
      vichy: [`linear-gradient(90deg,${c} 50%,transparent 0),linear-gradient(${c} 50%,transparent 0)`, "16px 16px"],
      damier: [`conic-gradient(${c} 25%,transparent 0 50%,${c} 0 75%,transparent 0)`, "16px 16px"]
    }, m = M[t]; if (!m) return "";
    return `<span class="cx-mot" style="background:${m[0]};background-size:${m[1]};opacity:${o == null ? .14 : o}"></span>`;
  };
  function bandeau(B) {
    if (!B) return "";
    const c1 = B.c1 || "#d33", c2 = B.c2 || "#fff", sz = B.size || 22, v = B.pos === "left" || B.pos === "right";
    const bg = B.motif === "damier" ? `conic-gradient(${c1} 25%,${c2} 0 50%,${c1} 0 75%,${c2} 0) 0 0/${sz}px ${sz}px`
      : B.motif === "vichy" ? `linear-gradient(90deg,${c1}88 50%,transparent 0) 0 0/${sz / 2}px ${sz / 2}px,linear-gradient(${c1}88 50%,transparent 0) 0 0/${sz / 2}px ${sz / 2}px,${c2}`
      : B.motif === "store" ? `linear-gradient(90deg,${c1} 50%,${c2} 0) 0 0/${sz * 2}px 100%`
      : `repeating-linear-gradient(${v ? 0 : 90}deg,${c1} 0 ${sz / 2}px,${c2} ${sz / 2}px ${sz}px)`;
    const pos = { top: `top:0;left:0;right:0;height:${sz}px`, bottom: `bottom:0;left:0;right:0;height:${sz}px`, left: `left:0;top:0;bottom:0;width:${sz}px`, right: `right:0;top:0;bottom:0;width:${sz}px` }[B.pos || "bottom"];
    const festons = B.motif === "store" ? `-webkit-mask:radial-gradient(circle ${sz / 2}px at 50% 0,#000 98%,#0000) 0 100%/${sz}px ${sz}px repeat-x,linear-gradient(#000 0 0) 0 0/100% calc(100% - ${sz / 2}px) no-repeat;mask:radial-gradient(circle ${sz / 2}px at 50% 0,#000 98%,#0000) 0 100%/${sz}px ${sz}px repeat-x,linear-gradient(#000 0 0) 0 0/100% calc(100% - ${sz / 2}px) no-repeat;height:${sz * 1.5}px;` : "";
    return `<span class="cx-band" style="${pos};background:${bg};${festons}"></span>`;
  }
  const skin = (C, bg, tx, img) => `--cx-bg:${esc(bg)};--cx-tx:${esc(tx)};--cx-acc:${esc(C.acc)};--cx-cols:${C.cols};${img ? `background-image:url(${esc(img)});background-size:cover;background-position:center;` : ""}`;
  const layers = C => `${C.motif ? MOT(C.motif.type, C.motif.c || C.tx, C.motif.o) : ""}${bandeau(C.bandeau)}${C.texture !== "none" ? `<span class="cx-tex ${esc(C.texture)}"></span>` : ""}${C.border ? `<span class="cx-line" style="border-color:${esc(C.border)}"></span>` : ""}${deco(C.deco)}${C.fin ? `<span class="cx-fin cx-fin-${esc(C.fin)}"></span>` : ""}`;
  const titleStyle = (C, font, size) => `font-family:'${esc(font)}',system-ui;font-weight:${+C.fw || 400};${C.it ? "font-style:italic;" : ""}font-size:${size}px;${C.upper ? "text-transform:uppercase" : ""}`;
  function recto(C) {
    const R = C.recto, logo = R.logo === false ? "" : (R.logo || C.logo);
    return `<div class="cx cx-recto" style="${skin(C, R.bg || C.bg, R.tx || C.tx, R.bgImage)}">${layers(C)}
<div class="cx-rc">${logo ? `<img class="cx-rlogo" src="${esc(logo)}" alt="">` : ""}${R.title ? `<b style="${titleStyle(C, R.titleFont || C.font, R.titleSize || 40)}">${esc(R.title)}</b>` : ""}${R.tagline ? `<small>${esc(R.tagline)}</small>` : ""}</div>
${(R.lines || []).length ? `<div class="cx-rl">${R.lines.map(l => `<span>${esc(l)}</span>`).join("")}</div>` : ""}</div>`;
  }
  /* Bandeau Wallet (Google 1032×336) : illustration à gauche, tampons à droite, rien d'autre. */
  function bandeauFace(C, count) {
    const n = Math.max(0, Math.min(count | 0, C.n)), A = C.art, rows = C.n > 4 ? 2 : 1, cols = Math.ceil(C.n / rows);
    let cells = "";
    for (let k = 0; k < C.n; k++) {
      const st = C.stamps[k] || C.stamp, last = k === C.n - 1;
      cells += k < n ? `<i class="on">${stampHTML(st, k)}</i>` : C.mid && k === C.mid.k ? `<i class="gift mid" style="${C.giftCell.color ? `color:${esc(C.giftCell.color)};border-color:${esc(C.giftCell.color)}` : ""}">${esc(C.mid.text || "CADEAU")}</i>` : last ? `<i class="gift" style="${C.giftCell.color ? `color:${esc(C.giftCell.color)};border-color:${esc(C.giftCell.color)}` : ""}">${esc(C.giftCell.text)}</i>` : `<i class="empty ${esc(C.empty.type)}">${C.empty.svg ? `<span class="cx-svg" style="width:84%;height:84%;opacity:${C.empty.op == null ? .45 : +C.empty.op}">${C.empty.svg}</span>` : ""}</i>`;
    }
    const B = C.bandeau && (C.bandeau.pos === "top" || C.bandeau.pos === "bottom") ? Object.assign({}, C.bandeau, { size: Math.min(C.bandeau.size || 22, 16) }) : null;
    return `<div class="cx cx-strip cx-${esc(C.layout)}" style="${skin(C, C.bg, C.tx, C.bgImage)};--cx-cols:${cols};--cs:${Math.min(rows === 2 ? 12.6 : 21, 58 / cols).toFixed(2)}cqw">${C.motif ? MOT(C.motif.type, C.motif.c || C.tx, C.motif.o) : ""}${bandeau(B)}${C.texture !== "none" ? `<span class="cx-tex ${esc(C.texture)}"></span>` : ""}
${A ? `<span class="cx-sart"><img src="${esc(A.img)}" alt=""></span>` : ""}<div class="cx-st">${cells}</div></div>`;
  }
  function carteHTML(S, count, face) {
    const C = cfg(S);
    if (face === "recto" && C.recto) return recto(C);
    if (face === "bandeau") return bandeauFace(C, count);
    const n = Math.max(0, Math.min(count | 0, C.n)), left = C.n - n;
    let cells = "";
    for (let k = 0; k < C.n; k++) {
      const st = C.stamps[k] || C.stamp, last = k === C.n - 1, pos = ((k + 1) % C.cols === 0 ? " re" : "") + (k >= Math.ceil(C.n / C.cols) * C.cols - C.cols ? " lr" : "");
      if (k < n) cells += `<i class="on${pos}" ${C.legacyBg ? `style="background:${esc(C.legacyBg)};overflow:hidden"` : ""}>${stampHTML(st, k)}</i>`;
      else if (C.mid && k === C.mid.k) cells += `<i class="gift mid${pos}" style="${C.giftCell.color ? `color:${esc(C.giftCell.color)};border-color:${esc(C.giftCell.color)}` : ""}">${esc(C.mid.text || "CADEAU")}</i>`;
      else if (last) cells += `<i class="gift${pos}" style="${C.giftCell.color ? `color:${esc(C.giftCell.color)};border-color:${esc(C.giftCell.color)}` : ""}">${C.giftCell.img ? `<img src="${esc(C.giftCell.img)}" alt="" style="width:100%;height:100%;object-fit:contain">` : C.giftCell.svg ? `<span class="cx-svg" style="width:70%;height:70%">${C.giftCell.svg}</span>` : esc(C.giftCell.text)}</i>`;
      else cells += `<i class="empty ${esc(C.empty.type)}${pos}" style="${C.empty.fill ? `background:${esc(C.empty.fill)};` : ""}">${C.empties[k] || C.empty.img ? `<img src="${esc(C.empties[k] || C.empty.img)}" alt="" style="width:100%;height:100%;object-fit:contain">` : C.empty.svg ? `<span class="cx-svg" style="width:80%;height:80%;opacity:${C.empty.op == null ? .45 : +C.empty.op}">${C.empty.svg}</span>` : ""}</i>`;
    }
    const line = C.line ? esc(C.line).replace("{left}", left) : left === 0 ? `Bravo, ${esc(C.gift)} !` : left === 1 ? `Plus qu'un passage et ${esc(C.gift)}` : `Encore ${left} ${esc(C.unit)} et ${esc(C.gift)}`;
    const A = C.art, pad = (C.bandeau ? { top: "padding-top:" + ((C.bandeau.size || 22) * (C.bandeau.motif === "store" ? 1.5 : 1) + 10) + "px;", bottom: "padding-bottom:" + ((C.bandeau.size || 22) + 12) + "px;", right: "padding-right:" + ((C.bandeau.size || 22) + 14) + "px;", left: "padding-left:" + ((C.bandeau.size || 22) + 14) + "px;" }[C.bandeau.pos || "bottom"] : "");
    const artPad = A ? `padding-${A.side === "right" ? "right" : "left"}:calc(${A.w || 40}% + 4px);` : "";
    const art = A ? `<span class="cx-art" style="${A.side === "right" ? "right" : "left"}:${A.x || 0}%;width:${A.w || 40}%;${A.y ? `transform:translateY(${A.y}%)` : ""}"><img src="${esc(A.img)}" alt="" style="object-position:${esc(A.pos || "50% 50%")};transform:scale(${A.scale || 1})"></span>` : "";
    return `<div class="cx cx-${esc(C.layout)} cx-cell-${esc(C.cell)}${A ? " cx-hasart" : ""}${C.shape ? " cx-sh-" + esc(C.shape) : ""}" style="${skin(C, C.bg, C.tx, C.bgImage)}${pad}${artPad}">${layers(C)}${art}
${C.headerImg ? `<div class="cx-hdi"><img src="${esc(C.headerImg)}" alt="${esc(C.title)}"></div>` : `<div class="cx-hd">${C.logo ? `<img src="${esc(C.logo)}" alt="">` : ""}<span><small>Carte fidélité</small><b style="${titleStyle(C, C.font, C.titleSize)}${C.titleColor ? `;color:${esc(C.titleColor)}` : ""}">${esc(C.title)}</b>${C.tagline ? `<em>${esc(C.tagline)}</em>` : ""}</span></div>`}
<div class="cx-st">${cells}</div>
<div class="cx-rw${C.band ? " band" : ""}" style="${C.band ? `background:${esc(C.band.bg || C.acc)};color:${esc(C.band.tx || C.bg)};${C.band.font ? `font-family:'${esc(C.band.font)}',system-ui;` : ""}` : ""}${C.lineFont ? `font-family:'${esc(C.lineFont)}',system-ui;` : ""}${C.lineSize ? `font-size:${+C.lineSize}px;` : ""}${C.lineAlign ? `text-align:${esc(C.lineAlign)};` : ""}"><span>${line}</span></div>
${C.foot ? `<div class="cx-ft"><span>${n} / ${C.n}</span><span>${esc(C.reward)}</span></div>` : ""}</div>`;
  }
  const css = `.cx{position:relative;overflow:hidden;border-radius:20px;padding:18px;background-color:var(--cx-bg);color:var(--cx-tx);box-shadow:0 1px 0 rgba(255,255,255,.25) inset,0 18px 40px rgba(0,0,0,.3);user-select:none;-webkit-user-select:none}
.cx-deco,.cx-tex,.cx-line{position:absolute;pointer-events:none;z-index:0}
.cx-tex{inset:0;background-image:${PAPER};mix-blend-mode:multiply;opacity:.38}.cx-tex.grain{opacity:.6;background-size:120px}
.cx-line{inset:8px;border:1.5px solid;border-radius:14px}
.cx>*:not(.cx-deco):not(.cx-tex):not(.cx-line):not(.cx-mot):not(.cx-band):not(.cx-art):not(.cx-sart):not(.cx-fin){position:relative;z-index:1}
.cx-fin{position:absolute;inset:0;pointer-events:none;z-index:3;border-radius:inherit;background-size:250% 250%;animation:cxfin 5s ease-in-out infinite alternate}
.cx-fin-dorure{background-image:linear-gradient(115deg,transparent 30%,rgba(255,226,140,.0) 38%,rgba(255,236,170,.85) 46%,rgba(214,158,40,.55) 50%,rgba(255,246,200,.9) 54%,transparent 64%);mix-blend-mode:overlay}
.cx-fin-holo{background-image:linear-gradient(120deg,rgba(255,0,128,.35),rgba(255,200,0,.35),rgba(0,255,170,.35),rgba(0,160,255,.35),rgba(190,0,255,.35),rgba(255,0,128,.35));mix-blend-mode:hard-light;opacity:.42}
.cx-fin-relief{background-image:linear-gradient(135deg,rgba(255,255,255,.45),transparent 35%,transparent 65%,rgba(0,0,0,.18));mix-blend-mode:soft-light;box-shadow:inset 2px 2px 0 rgba(255,255,255,.5),inset -2px -2px 0 rgba(0,0,0,.12)}
.cx:has(.cx-fin-relief) .cx-st i{filter:drop-shadow(1px 1px 0 rgba(255,255,255,.55)) drop-shadow(-1px -1px 0 rgba(0,0,0,.25))}
@keyframes cxfin{from{background-position:0% 30%}to{background-position:100% 70%}}
@media (prefers-reduced-motion:reduce){.cx-fin{animation:none;background-position:50% 50%}}
.cx-hd{display:flex;align-items:center;gap:12px}.cx-hd img{height:46px;max-width:40%;object-fit:contain}
.cx-hd small{display:block;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;opacity:.7}
.cx-hd b{display:block;line-height:1}.cx-hd em{display:block;font-style:normal;font-size:12px;font-weight:600;opacity:.75;margin-top:4px}
.cx-st{display:grid;grid-template-columns:repeat(var(--cx-cols),minmax(0,1fr));gap:9px;margin-top:16px}
.cx-st i{aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-style:normal;position:relative}
.cx-st i>*{grid-area:1/1}
.cx-st i.on{animation:cxpop 420ms cubic-bezier(.23,1,.32,1)}
.cx-st i svg,.cx-svg{display:block}.cx-svg svg{width:100%;height:100%;display:block}
.cx-st i.empty.dashed{border:2px dashed var(--cx-acc);opacity:.55}.cx-st i.empty.ring{border:2.5px solid var(--cx-acc);opacity:.6}.cx-st i.empty.solid{background:var(--cx-acc);opacity:.18}
.cx-st i.gift{border:2.5px solid var(--cx-acc);color:var(--cx-acc);font:900 10px/1 system-ui,sans-serif;letter-spacing:.02em;text-align:center}
.cx-boxes .cx-st{gap:0;border:1.5px solid var(--cx-acc);border-radius:10px;overflow:hidden}
.cx-boxes .cx-st i,.cx-boxes .cx-st i.empty{border-radius:0;aspect-ratio:1/.9;border:0;border-right:1.5px solid var(--cx-acc);border-bottom:1.5px solid var(--cx-acc);opacity:1;padding:12%}
.cx-st i.gift.mid{border-style:dashed}.cx-boxes .cx-st i.gift{font-size:8.5px;overflow:hidden;padding:4%}.cx-hasart .cx-st i.gift{font-size:8.5px}.cx-boxes .cx-st i.re{border-right:0}.cx-boxes .cx-st i.lr{border-bottom:0}
.cx-rw{margin-top:14px;font-weight:800;font-size:14px;line-height:1.2}.cx-rw.band{margin:14px -18px 0;padding:10px 18px;text-align:center}
.cx-cell-none .cx-st i.empty,.cx-cell-none .cx-st i.gift{border:0!important;opacity:1}.cx-cell-square .cx-st i{border-radius:10px}
.cx-hdi img{display:block;width:100%;height:auto}
.cx-ft{display:flex;justify-content:space-between;gap:10px;margin-top:8px;font-size:11.5px;font-weight:700;opacity:.65}.cx-ft span:first-child{white-space:nowrap}.cx-ft span:last-child{text-align:right}
.cx-recto{min-height:210px;display:flex;flex-direction:column;justify-content:center}
.cx-rc{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px}.cx-rc b{line-height:.95}.cx-rc small{font-size:13px;font-weight:600;opacity:.8}
.cx-rlogo{max-height:70px;max-width:60%;object-fit:contain}
.cx-rl{display:flex;flex-wrap:wrap;justify-content:center;gap:4px 14px;margin-top:14px;font-size:11.5px;font-weight:600;opacity:.75}
.cx-mot,.cx-band,.cx-art{position:absolute;pointer-events:none;z-index:0}.cx-mot{inset:0}
.cx-art{top:0;bottom:0;display:block}.cx-art img{width:100%;height:100%;object-fit:contain;display:block;transform-origin:50% 100%}
.cx-hasart .cx-st{gap:6px}
.cx[class*="cx-sh-"]{box-shadow:none;border-radius:6px}
.cx-sh-festonne{--r:7px}.cx-sh-vague{--r:16px}
.cx-sh-festonne,.cx-sh-vague{-webkit-mask:radial-gradient(circle var(--r),#000 98%,#0000) 0 0/calc(2*var(--r)) calc(2*var(--r)) round space,linear-gradient(#000 0 0) center/calc(100% - 2*var(--r)) calc(100% - 2*var(--r)) no-repeat,radial-gradient(circle var(--r),#000 98%,#0000) 0 0/calc(2*var(--r)) calc(2*var(--r)) space round;mask:radial-gradient(circle var(--r),#000 98%,#0000) 0 0/calc(2*var(--r)) calc(2*var(--r)) round space,linear-gradient(#000 0 0) center/calc(100% - 2*var(--r)) calc(100% - 2*var(--r)) no-repeat,radial-gradient(circle var(--r),#000 98%,#0000) 0 0/calc(2*var(--r)) calc(2*var(--r)) space round;padding:calc(18px + var(--r))}
.cx-sh-ticket{-webkit-mask:radial-gradient(circle 13px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 13px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat;mask:radial-gradient(circle 13px at 0 50%,#0000 98%,#000) left/51% 100% no-repeat,radial-gradient(circle 13px at 100% 50%,#0000 98%,#000) right/51% 100% no-repeat}
.cx-sh-coins{-webkit-mask:radial-gradient(circle 16px at 0 0,#0000 98%,#000) top left,radial-gradient(circle 16px at 100% 0,#0000 98%,#000) top right,radial-gradient(circle 16px at 0 100%,#0000 98%,#000) bottom left,radial-gradient(circle 16px at 100% 100%,#0000 98%,#000) bottom right;-webkit-mask-size:51% 51%;-webkit-mask-repeat:no-repeat;mask:radial-gradient(circle 16px at 0 0,#0000 98%,#000) top left,radial-gradient(circle 16px at 100% 0,#0000 98%,#000) top right,radial-gradient(circle 16px at 0 100%,#0000 98%,#000) bottom left,radial-gradient(circle 16px at 100% 100%,#0000 98%,#000) bottom right;mask-size:51% 51%;mask-repeat:no-repeat}
.cx[class*="cx-sh-"] .cx-line{inset:12px}
.cx-strip{aspect-ratio:1032/336;padding:5% 4% 5% 0;display:grid;grid-template-columns:34% 1fr;align-items:center;border-radius:14px;box-shadow:none}
.cx-strip .cx-sart{position:absolute;z-index:1;left:1%;top:4%;bottom:4%;width:32%;display:grid;place-items:center}.cx-strip .cx-sart img{width:100%;height:100%;object-fit:contain}
.cx-strip{container-type:inline-size}.cx-strip .cx-st{margin:0;gap:1.6cqw 1.8cqw;grid-column:2;grid-template-columns:repeat(var(--cx-cols),var(--cs));justify-content:center;align-content:center}.cx-strip:not(:has(.cx-sart)) .cx-st{grid-column:1/-1;padding-left:4%}
.cx-strip .cx-st i.gift{font-size:2cqw;border-width:.35cqw}
@keyframes cxpop{0%{transform:scale(.3)}70%{transform:scale(1.12)}100%{transform:none}}`;
  window.carteHTML = carteHTML; window.carteCSS = css; window.carteCfg = cfg;
})();
