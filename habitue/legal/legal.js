/* Remplit les [data-l] avec HB.legal (config.js) et construit le sommaire. */
(function () {
  const L = (window.HB && HB.legal) || {};
  document.querySelectorAll("[data-l]").forEach(el => {
    const v = L[el.dataset.l];
    if (v) el.textContent = v; else { el.textContent = "à compléter"; el.className = "vide"; }
  });
  document.querySelectorAll("[data-mail]").forEach(a => { a.href = "mailto:" + (L.email || ""); a.textContent = L.email || ""; });
  const som = document.getElementById("som"), hs = [...document.querySelectorAll(".lg h2")];
  if (som && hs.length) som.innerHTML = "<b>Sommaire</b><ol>" + hs.map((h, i) => { h.id = h.id || "s" + (i + 1); return `<li><a href="#${h.id}">${h.textContent.replace(/^\d+\.\s*/, "")}</a></li>`; }).join("") + "</ol>";
})();
