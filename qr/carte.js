/* Carte de fidélité personnalisable : un seul moteur pour le QR de table et pour Habitué.
   carteHTML(shop, count) renvoie la carte d'un commerce (shop = une entrée de SHOPS) avec `count` tampons.
   Tous les champs de shop.loyalty sont facultatifs : sans eux, la carte reprend les couleurs et le logo du commerce.
     n         nombre de tampons (défaut 10)
     reward    texte court de la récompense, ex. « Ton 10e menu offert »
     sub       règle, ex. « 1 tampon par menu acheté »
     unit      ce qu'on compte, au pluriel, ex. « menus » (pour « Encore 6 menus et… »)
     gift      la fin de phrase, ex. « ton tacos est offert »
     title     nom sur la carte (défaut : nom du commerce)
     logo      logo sur la carte (défaut : logo du commerce), à choisir lisible sur bg
     bg, tx    fond et texte de la carte (défaut : c.s1 et c.tx)
     acc       couleur des cases vides et du « OFFERT » (défaut : tx)
     stamp     image d'un plat (détourée .webp/.png, ou photo avec photo:1), ou un caractère/emoji
     stampBg   fond d'un tampon rempli (défaut : c.ac)
     photo     1 si stamp/rewardImg sont des photos carrées (recadrées en rond)
     rewardImg image du plat offert, à côté de la phrase
     font      police du titre (défaut : police d'affichage du commerce)
     fw        graisse du titre (défaut : graisse d'affichage du commerce, S.dw)
     deco      "ring" (anneau), "stripes" (rayures), "none", ou un emoji (grand, en filigrane)  */
(function () {
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const isImg = s => /\.(webp|png|jpe?g|svg|gif)(\?|$)/i.test(s || "");
  function cfg(S) {
    const L = S.loyalty || {}, c = S.c || {};
    return {
      n: L.n || 10, reward: L.reward || "Ta récompense offerte", sub: L.sub || "1 tampon par passage",
      unit: L.unit || "passages", gift: L.gift || "ta récompense est offerte",
      title: L.title || S.name, logo: L.logo || S.logo,
      bg: L.bg || c.s1 || "#1c1b19", tx: L.tx || c.tx || "#fff", acc: L.acc || L.tx || c.tx || "#fff",
      stamp: L.stamp || "★", stampBg: L.stampBg || c.ac || "#f2be2e", photo: !!L.photo,
      rewardImg: L.rewardImg || "", font: L.font || S.display || "inherit", fw: L.fw || S.dw || 400, deco: L.deco || "ring", upper: L.upper != null ? L.upper : S.upper
    };
  }
  function deco(k) {
    if (k === "none") return "";
    if (k === "ring") return `<span class="cx-deco" style="right:-70px;top:-70px;width:230px;height:230px;border-radius:50%;border:18px solid var(--cx-acc);opacity:.22"></span>`;
    if (k === "stripes") return `<span class="cx-deco" style="right:-30px;bottom:-30px;width:170px;height:170px;border-radius:50%;background:repeating-linear-gradient(135deg,var(--cx-tx) 0 14px,transparent 14px 28px);opacity:.09"></span>`;
    return `<span class="cx-deco" style="right:-24px;bottom:-34px;font-size:150px;line-height:1;opacity:.13">${esc(k)}</span>`;
  }
  function carteHTML(S, count) {
    const C = cfg(S), n = Math.max(0, Math.min(count | 0, C.n)), left = C.n - n;
    const fill = isImg(C.stamp) ? `<img src="${esc(C.stamp)}" alt="">` : `<b>${esc(C.stamp)}</b>`;
    let cells = "";
    for (let k = 0; k < C.n; k++) {
      if (k < n) cells += `<i class="on ${C.photo ? "ph" : ""}">${fill}</i>`;
      else if (k === C.n - 1) cells += `<i class="gift">OFFERT</i>`;
      else cells += `<i class="empty"></i>`;
    }
    const line = left === 0 ? `Bravo, ${esc(C.gift)} !` : left === 1 ? `Plus qu'un passage et ${esc(C.gift)}` : `Encore ${left} ${esc(C.unit)} et ${esc(C.gift)}`;
    return `<div class="cx" style="--cx-bg:${esc(C.bg)};--cx-tx:${esc(C.tx)};--cx-acc:${esc(C.acc)};--cx-sb:${esc(C.stampBg)};--cx-cols:${C.n > 10 ? 6 : 5}">
${deco(C.deco)}
<div class="cx-hd"><img src="${esc(C.logo)}" alt=""><span><small>Carte fidélité</small><b style="font-family:'${esc(C.font)}',system-ui;font-weight:${+C.fw || 400};${C.upper ? "text-transform:uppercase" : ""}">${esc(C.title)}</b></span></div>
<div class="cx-st">${cells}</div>
<div class="cx-rw">${C.rewardImg ? `<img class="${C.photo ? "ph" : ""}" src="${esc(C.rewardImg)}" alt="">` : ""}<span>${line}</span></div>
<div class="cx-ft"><span>${n} / ${C.n} tampons</span><span>${esc(C.reward)}</span></div></div>`;
  }
  const css = `.cx{position:relative;overflow:hidden;border-radius:24px;padding:18px;background:var(--cx-bg);color:var(--cx-tx);box-shadow:0 22px 44px rgba(0,0,0,.28);user-select:none;-webkit-user-select:none}
.cx-deco{position:absolute;pointer-events:none;z-index:0}
.cx>*:not(.cx-deco){position:relative;z-index:1}
.cx-hd{display:flex;align-items:center;gap:12px}.cx-hd img{height:46px;max-width:44%;object-fit:contain}
.cx-hd small{display:block;font-size:10.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;opacity:.72}
.cx-hd b{display:block;font-size:25px;line-height:1;font-weight:inherit}
.cx-st{display:grid;grid-template-columns:repeat(var(--cx-cols),1fr);gap:8px;margin-top:16px}
.cx-st i{aspect-ratio:1;border-radius:50%;display:grid;place-items:center;overflow:hidden;font-style:normal}
.cx-st i.on{background:var(--cx-sb);animation:cxpop 420ms cubic-bezier(.23,1,.32,1)}
.cx-st i.on img{width:118%;height:118%;object-fit:contain}.cx-st i.on.ph img{width:100%;height:100%;object-fit:cover}
.cx-st i.on b{font-size:22px;color:var(--cx-bg)}
.cx-st i.empty{border:2.5px dashed var(--cx-acc);opacity:.5}
.cx-st i.gift{border:2.5px solid var(--cx-acc);color:var(--cx-acc);font:900 10px/1 system-ui,sans-serif;letter-spacing:.02em}
.cx-rw{display:flex;align-items:center;gap:10px;margin-top:14px;font-weight:800;font-size:14px;line-height:1.2}
.cx-rw img{width:42px;height:42px;object-fit:contain;flex:none}.cx-rw img.ph{border-radius:50%;object-fit:cover}
.cx-ft{display:flex;justify-content:space-between;margin-top:10px;font-size:12px;font-weight:700;opacity:.7}
@keyframes cxpop{0%{transform:scale(.3) rotate(-30deg)}70%{transform:scale(1.12)}100%{transform:none}}`;
  window.carteHTML = carteHTML; window.carteCSS = css; window.carteCfg = cfg;
})();
