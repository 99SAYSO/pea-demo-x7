/* Habitué : fabrique dans le navigateur les images Google Wallet d'une carte (avant le paiement).
   - logo : carré 660 px (le logo du commerce sur sa couleur de fond, sinon son initiale)
   - bandeaux : une image 1032×336 par nombre de tampons (0 … n), la bande de tampons de la carte
   Utilise lib/html-to-image.js (polices et images intégrées dans l'image). */
(function () {
  const HB = window.HB;
  const charger = src => new Promise((ok, ko) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = ko; i.src = src; });
  HB.logoCarre = async function (c, taille) {
    const s = taille || 660, cv = document.createElement("canvas"); cv.width = cv.height = s;
    const x = cv.getContext("2d"), bg = c.couleurs[0], tx = c.couleurs[1];
    x.fillStyle = bg; x.fillRect(0, 0, s, s);
    if (c.logo) {
      try { const img = await charger(c.logo), r = Math.min(s * .74 / img.width, s * .74 / img.height), w = img.width * r, h = img.height * r;
        x.imageSmoothingQuality = "high"; x.drawImage(img, (s - w) / 2, (s - h) / 2, w, h); return cv.toDataURL("image/png"); } catch (e) { /* initiale */ }
    }
    const P = HB.polices.find(p => p.f === c.police) || HB.polices[0];
    try { await document.fonts.load(`${P.w || 400} 100px '${P.f}'`); } catch (e) {}
    x.fillStyle = tx; x.textAlign = "center"; x.textBaseline = "middle";
    x.font = `${P.it ? "italic " : ""}${P.w || 700} ${Math.round(s * .5)}px '${P.f}', 'DM Sans', sans-serif`;
    x.fillText(((c.nom || "H").trim()[0] || "H").toUpperCase(), s / 2, s * .54);
    return cv.toDataURL("image/png");
  };
  HB.bandesWallet = async function (c, progres) {
    const S = HB.shop(c), n = S.loyalty.n, box = document.createElement("div"), out = [];
    box.style.cssText = "position:fixed;left:-3000px;top:0;width:1032px;height:336px;overflow:hidden;pointer-events:none";
    box.className = "hb-rendu"; document.body.appendChild(box);
    if (!document.getElementById("hb-rendu-css")) document.head.insertAdjacentHTML("beforeend", `<style id="hb-rendu-css">.hb-rendu *{animation:none!important;transition:none!important}</style>`);
    const vue = k => { box.innerHTML = window.carteHTML(S, k, "bandeau"); const el = box.firstElementChild; el.style.cssText += ";width:1032px;height:336px;border-radius:0;margin:0";
      return el; };
    try {
      await document.fonts.ready;
      const fontEmbedCSS = await htmlToImage.getFontEmbedCSS(vue(0));
      for (let k = 0; k <= n; k++) {
        out.push(await htmlToImage.toJpeg(vue(k), { width: 1032, height: 336, pixelRatio: 1, quality: .9, fontEmbedCSS, cacheBust: false }));
        if (progres) progres(k + 1, n + 1);
      }
    } finally { box.remove(); }
    return out;
  };
})();
