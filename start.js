// Startbild: beim Öffnen der App ca. 2 Sekunden ein Foto über den ganzen Bildschirm,
// unten ein Spruch passend zur Uhrzeit. Die Fotos liegen verschlüsselt im Netz.
// Den Schlüssel bringt der Link aus dem QR-Code mit (…/?k=…). Wer die App ohne ihn
// öffnet, bekommt einfach kein Startbild.
(() => {
  const DAUER = 2000;

  const spruch = () => {
    const h = new Date().getHours();
    if (h < 5) return "Mitternachtssnack?";
    if (h < 11) return "Kater-Frühstück?";
    if (h < 15) return "Hunger?";
    if (h < 21) return "Schnell was Leckeres?";
    return "Nachteule?";
  };

  const schluessel = new URLSearchParams(location.search).get("k") || localStorage.getItem("start-k");
  if (!schluessel || typeof STARTBILDER === "undefined" || !window.crypto?.subtle) return;
  localStorage.setItem("start-k", schluessel);

  // Wählt ein Foto, nicht zweimal hintereinander dasselbe.
  function naechstesFoto() {
    const n = STARTBILDER.anzahl, letztes = +localStorage.getItem("start-letztes") || 0;
    let i = 1 + Math.floor(Math.random() * n);
    if (n > 1 && i === letztes) i = (i % n) + 1;
    localStorage.setItem("start-letztes", i);
    return `bilder/start/${String(i).padStart(2, "0")}.bin`;
  }

  async function entschluesseln(datei) {
    const roh = Uint8Array.from(atob(schluessel.replace(/-/g, "+").replace(/_/g, "/")), (z) => z.charCodeAt(0));
    const key = await crypto.subtle.importKey("raw", roh, "AES-GCM", false, ["decrypt"]);
    const daten = await (await fetch(datei)).arrayBuffer();
    const bild = await crypto.subtle.decrypt({ name: "AES-GCM", iv: daten.slice(0, 12) }, key, daten.slice(12));
    return URL.createObjectURL(new Blob([bild], { type: "image/jpeg" }));
  }

  const start = document.createElement("div");
  start.className = "start";
  start.innerHTML = `<img alt=""><p class="spruch">${spruch()}</p>`;
  document.body.append(start);
  document.documentElement.classList.add("startet");

  let weg = false;
  const schliessen = () => {
    if (weg) return;
    weg = true;
    start.classList.add("weg");
    document.documentElement.classList.remove("startet");
    setTimeout(() => start.remove(), 400);
  };
  start.addEventListener("click", schliessen);
  const notbremse = setTimeout(schliessen, 4000); // falls das Netz hängt

  entschluesseln(naechstesFoto())
    .then(async (url) => {
      const img = start.querySelector("img");
      img.src = url;
      await img.decode().catch(() => {});
      start.classList.add("da");
      clearTimeout(notbremse);
      setTimeout(schliessen, DAUER);
    })
    .catch(schliessen);
})();
