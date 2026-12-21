const app = document.getElementById("app");
const esc = (t) => String(t).replace(/[&<>"]/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));

const anikas = (n) =>
  `<div class="anikas" role="img" aria-label="${n} von 5 Anikas">` +
  [1, 2, 3, 4, 5].map((i) => `<img src="anika.png" alt="" class="${i > n ? "aus" : ""}">`).join("") +
  `</div>`;

function menue() {
  const iphone = /iPhone|iPad/.test(navigator.userAgent);
  const zeigeHinweis = iphone && !navigator.standalone && !localStorage.getItem("hinweis-weg");
  return `
    <div class="schatten"><div class="markise"></div></div>
    <header class="kopf"><img src="anika.png" alt=""><h1>Anikas einfache Küche</h1></header>
    <ul class="karten">${REZEPTE.map((r) => `
      <li><a class="karte" href="#${esc(r.id)}">
        <div class="foto"><img src="${esc(r.bild)}" alt=""><span class="zeit">${r.minuten} Min.</span></div>
        <h2>${esc(r.titel)}</h2>
        ${anikas(r.anikas)}
      </a></li>`).join("")}
    </ul>
    ${zeigeHinweis ? `<div class="hinweis"><b>Als App speichern:</b> unten auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.<button id="weg">Hinweis ausblenden</button></div>` : ""}`;
}

function rezept(r) {
  return `
    <div class="titelbild">
      <img src="${esc(r.bild)}" alt="${esc(r.titel)}">
      <a class="zurueck" href="#" aria-label="Zurück zum Menü"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4l-8 8 8 8"/></svg></a>
    </div>
    <div class="streifen"></div>
    <header class="info">
      <h1>${esc(r.titel)}</h1>
      <div class="werte"><span>${r.minuten} Minuten</span>${anikas(r.anikas)}</div>
      ${r.video ? `<a class="video" href="${esc(r.video)}" target="_blank" rel="noopener"><svg width="16" viewBox="0 0 16 18" fill="currentColor"><path d="M1 1l14 8-14 8z"/></svg>Video ansehen</a>` : ""}
    </header>
    <section class="zutaten">
      <h2>Zutaten</h2><p>für 4 Personen</p>
      <ul>${r.zutaten.map(([menge, name]) => `<li><label><input type="checkbox"><b>${esc(menge)}</b><span>${esc(name)}</span></label></li>`).join("")}</ul>
    </section>
    <section class="schritte">
      <h2>So geht’s</h2>
      <ol>${r.schritte.map(([bild, text], i) => `<li><img src="${esc(bild)}" alt="" loading="lazy"><div><strong>${i + 1}</strong><p>${esc(text)}</p></div></li>`).join("")}</ol>
    </section>
    <footer class="ende"><img src="anika.png" alt=""><p>Guten Appetit!</p><a href="#">Zurück zum Menü</a></footer>`;
}

let menuePosition = 0;
let imMenue = false;
function zeige() {
  const r = REZEPTE.find((x) => x.id === decodeURIComponent(location.hash.slice(1)));
  if (r && imMenue) menuePosition = letztePosition;
  imMenue = !r;
  app.innerHTML = r ? rezept(r) : menue();
  document.title = r ? r.titel : "Anikas einfache Küche";
  scrollTo(0, r ? 0 : menuePosition);
  document.getElementById("weg")?.addEventListener("click", (e) => {
    localStorage.setItem("hinweis-weg", "1");
    e.target.parentElement.remove();
  });
}
let letztePosition = 0;
addEventListener("scroll", () => { if (imMenue && !location.hash.slice(1)) letztePosition = scrollY; }, { passive: true });
addEventListener("hashchange", zeige);
zeige();

if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js");
