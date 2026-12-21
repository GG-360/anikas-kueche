// Zeichnet alle Schrittbilder. Aufruf: node werkzeug/bilder.js
const fs = require("fs"), path = require("path");
const wurzel = path.join(__dirname, "..");
let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
const between = (a, b) => a + rnd() * (b - a);
const f = (n) => n.toFixed(1);
const c = (x, y, r, fill, x2 = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${x2}/>`;
const g = (x, y, rot, inner) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">${inner}</g>`;
const rr = (x, y, w, h, r, fill, x2 = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${x2}/>`;

function streu(punkteTest, box, n, abstand, teile) {
  const p = []; let out = "";
  for (let v = 0; v < 6000 && p.length < n; v++) {
    const x = between(box[0], box[2]), y = between(box[1], box[3]);
    if (!punkteTest(x, y) || p.some((q) => Math.hypot(q[0] - x, q[1] - y) < abstand)) continue;
    p.push([x, y]); out += g(x, y, between(0, 360), teile[(p.length - 1) % teile.length]());
  }
  return out;
}
const kreis = (cx, cy, r, n, ab, teile) => streu((x, y) => Math.hypot(x - cx, y - cy) < r, [cx - r, cy - r, cx + r, cy + r], n, ab, teile);
const feld = (x1, y1, x2, y2, n, ab, teile) => streu(() => true, [x1, y1, x2, y2], n, ab, teile);

// Zutaten
const zwiebel = () => rr(-9, -7, 18, 14, 3, "#FFF6E4", 'stroke="#E9CFA4" stroke-width="2"');
const kloben = () => `<path d="M0-22C16-12 18 14 0 20C-18 14-16-12 0-22Z" fill="#FFF8EC" stroke="#E3CBB0" stroke-width="2.5"/>`;
const halbZwiebel = (a = "#FFF6E4", b = "#E2B777") => () => `<path d="M-48 0A48 48 0 0 1 48 0Z" fill="${a}" stroke="${b}" stroke-width="5"/><path d="M-32 0A32 32 0 0 1 32 0M-16 0A16 16 0 0 1 16 0" fill="none" stroke="${b}" stroke-width="3"/>`;
const blatt = () => `<path d="M0-34C26-18 22 18 0 32C-22 18-26-18 0-34Z" fill="#3F9A4E"/><path d="M0-26V28" stroke="#8FCB86" stroke-width="3"/>`;
const tomate = () => rr(-17, -14, 34, 28, 10, "#E8402A") + rr(-10, -9, 13, 7, 3, "#FF7C5C");
const parmesan = () => rr(-11, -2, 22, 5, 2, "#FFF0BC");
const blase = () => c(0, 0, 9, "none", 'stroke="#fff" stroke-width="3" opacity=".6"');
const kraut = () => rr(-6, -2, 12, 4, 2, "#3F7F3A");
const nudeln = (cx, cy, r) => { let o = ""; for (let i = 0; i < 95; i++) { const a = between(0, 6.28), d = between(0, r * .55), k = between(r * .28, r * .45), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; o += g(x, y, between(0, 360), `<path d="M${f(-k)} 0A${f(k)} ${f(k * between(.6, 1))} 0 0 1 ${f(k)} 0" fill="none" stroke="${i % 3 ? "#F7CF6B" : "#E5B044"}" stroke-width="8" stroke-linecap="round"/>`); } return o; };

// Geschirr, von oben gesehen
const schatten = (x, y, r) => c(x + 8, y + 16, r, "#5A1230", 'opacity=".16"');
const topf = (inhalt) => schatten(400, 300, 232) + rr(130, 262, 540, 76, 30, "#8E2743") + c(400, 300, 232, "#D63A5C") + c(400, 300, 214, "#F0718B") + c(400, 300, 200, inhalt);
const pfanne = (inhalt) => `<g transform="rotate(-28 380 310)">${rr(560, 284, 400, 52, 26, "#4A2A33")}</g>` + schatten(380, 310, 222) + c(380, 310, 222, "#4A2A33") + c(380, 310, 202, "#6B434E") + c(380, 310, 190, inhalt);
const schuessel = (inhalt) => schatten(400, 300, 236) + c(400, 300, 236, "#fff") + c(400, 300, 214, "#FFDCE1") + c(400, 300, 196, inhalt);
const teller = () => schatten(400, 300, 250) + c(400, 300, 250, "#fff") + c(400, 300, 236, "none", 'stroke="#E8687F" stroke-width="6"') + c(400, 300, 178, "#FFF1F2");
const messer = `<g transform="translate(655 130) rotate(8)"><path d="M0 0C34 40 40 120 34 200H0Z" fill="#DDE3E8"/>${rr(-2, 200, 38, 150, 14, "#8E2743")}</g>`;
const brett = (inhalt) => rr(98, 96, 520, 430, 38, "#5A1230", 'opacity=".16"') + rr(90, 80, 520, 430, 38, "#DDA264") + [150, 235, 320, 405].map((y) => `<path d="M110 ${y}H590" stroke="#CC8E50" stroke-width="4"/>`).join("") + inhalt + messer;
const blech = (inhalt) => rr(72, 68, 672, 488, 34, "#5A1230", 'opacity=".16"') + rr(64, 52, 672, 488, 34, "#5E4650") + rr(90, 78, 620, 436, 18, "#FFF3E2") + inhalt;

const gruende = { rosa: ["#FFC9D1", "#FFD9DE"], creme: ["#FFE7D1", "#FFF0E2"], minze: ["#CFE8D8", "#DDF1E4"], rot: ["#F08A9F", "#F59DAF"] };
const bild = (name, grund, inhalt) => {
  const [a, b] = gruende[grund];
  let tuch = rr(0, 0, 800, 600, 0, a); for (let x = 0; x < 800; x += 100) tuch += rr(x, 0, 50, 600, 0, b);
  fs.writeFileSync(path.join(wurzel, "bilder", name + ".svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">${tuch}${inhalt}</svg>`);
};
const loeffel = (rot = 35) => `<g transform="rotate(${rot} 400 300)">${rr(470, 285, 330, 30, 15, "#B9763A")}<ellipse cx="455" cy="300" rx="62" ry="42" fill="#C98647"/></g>`;



const kirsch = () => c(0, 0, 25, "#D62B22") + c(0, 0, 19, "#F2604A") + [0, 120, 240].map((w) => g(0, 0, w, `<ellipse cx="0" cy="-9" rx="4" ry="7" fill="#FFC27A"/>`)).join("");
const kirschGeroestet = () => c(0, 0, 25, "#A81F1A") + c(0, 0, 19, "#D9402C") + `<path d="M-10-4C-4-12 6-12 11-3" fill="none" stroke="#7E1712" stroke-width="4" stroke-linecap="round"/>`;
const kloben2 = () => `<g transform="scale(.8)">${kloben()}</g>`;
const spinat = () => `<g transform="scale(1.25)">${blatt()}</g>`;
const spinatWelk = () => `<path d="M-30 0C-20-20 0-14 8-18C26-16 30 4 20 12C6 22-24 20-30 0Z" fill="#2F7A3F"/><path d="M-20 2C-6-6 8-4 18 2" fill="none" stroke="#63A867" stroke-width="3"/>`;
const klecks = (farbe, rand) => () => `<path d="M-34-4C-30-30 2-34 20-26C42-16 40 18 20 28C-4 38-38 24-34-4Z" fill="${rand}"/><path d="M-28-5C-24-25 2-28 17-21C34-13 32 13 16 21C-4 29-31 18-28-5Z" fill="${farbe}"/>`;
const mozzarella = klecks("#FFFEFA", "#EFE6D6");
const goldkaese = klecks("#F6C65B", "#DB9430");
const baellchen = () => c(0, 4, 33, "#5A1230", 'opacity=".18"') + c(0, 0, 32, "#8A4F2B") + c(-3, -3, 26, "#A8683C") + c(-10, -12, 6, "#C98D5C") + c(9, 6, 4, "#7A4323") + c(-8, 10, 3, "#7A4323");
const pinie = () => `<path d="M0-13C8-4 7 9 0 11C-7 9-8-4 0-13Z" fill="#F6DDA0" stroke="#DDB96B" stroke-width="2"/>`;
const trockentomate = () => rr(-20, -9, 40, 18, 8, "#9E2A1C") + rr(-13, -4, 24, 5, 2, "#C94A35");
const nudel = (fuellung) => rr(-88, -23, 176, 46, 12, "#D9A53A") + rr(-88, -23, 176, 38, 12, "#F8D675") + rr(-74, -14, 148, 6, 3, "#FFE9A6") + (fuellung ? c(-86, 0, 17, "#4C9A55") + c(86, 0, 17, "#4C9A55") + c(-88, -3, 6, "#fff") + c(88, 4, 6, "#fff") : c(-86, 0, 16, "#A9761F") + c(86, 0, 16, "#A9761F"));
const aubergine = (roh) => `<path d="M0-118C34-112 46-20 44 40C42 96 22 116 0 116C-22 116-42 96-44 40C-46-20-34-112 0-118Z" fill="#4B2355"/><path d="M0-106C24-100 36-18 34 40C32 88 18 104 0 104C-18 104-32 88-34 40C-36-18-24-100 0-106Z" fill="${roh ? "#F6EBC4" : "#D99B3E"}"/>` + (roh ? [[-10, -30], [9, 0], [-8, 34], [12, 58], [2, -62]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="8" fill="#D9C68B"/>`).join("") : [-60, -20, 20, 60].map((y) => `<path d="M-19 ${y}L19 ${y - 14}" stroke="#94571F" stroke-width="8" stroke-linecap="round"/>`).join(""));
const salz = () => rr(-3, -3, 6, 6, 1, "#fff");
const form = (inhalt) => rr(158, 76, 500, 480, 60, "#5A1230", 'opacity=".16"') + rr(330, 34, 140, 60, 26, "#C24A66") + rr(330, 506, 140, 60, 26, "#C24A66") + rr(150, 60, 500, 480, 60, "#E8687F") + rr(172, 82, 456, 436, 44, "#fff") + `<clipPath id="f"><rect x="184" y="94" width="432" height="412" rx="34"/></clipPath><g clip-path="url(#f)">${inhalt}</g>`;
const flaeche = (farbe) => rr(184, 94, 432, 412, 0, farbe);
const brot = () => `<path d="M-120-60C-140-120-50-128 0-122C50-128 140-120 120-60C112-40 118 60 112 96C108 122-108 122-112 96C-118 60-112-40-120-60Z" fill="#A9682C"/><path d="M-104-60C-120-106-44-112 0-107C44-112 120-106 104-60C97-40 102 56 97 84C93 105-93 105-97 84C-102 56-97-40-104-60Z" fill="#F3CD8B"/>` + feld(-80, -80, 80, 80, 16, 30, [() => c(0, 0, 5, "#DFAE62")]);
const balsamico = `<path d="M-90-50C-40-90-20 30 20-20S60 60 90 10" fill="none" stroke="#3B1520" stroke-width="8" stroke-linecap="round"/>`;
const mixer = (schichten) => rr(292, 470, 230, 100, 22, "#8E2743") + c(406, 520, 24, "#F0718B") + `<clipPath id="mx"><path d="M270 80H542L508 470H304Z"/></clipPath><path d="M262 70H550L514 476H298Z" fill="#fff"/><g clip-path="url(#mx)"><rect x="260" y="70" width="300" height="410" fill="#EAF4F6"/>${schichten}</g><path d="M300 110L322 440" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".7"/>` + rr(280, 40, 252, 36, 14, "#8E2743") + `<path d="M543 130C620 130 620 340 526 350" fill="none" stroke="#fff" stroke-width="22"/>`;
const nudelteller = (farben) => { let o = ""; for (let i = 0; i < 120; i++) { const a = between(0, 6.28), d = between(0, 100), k = between(48, 78); o += g(400 + Math.cos(a) * d, 300 + Math.sin(a) * d, between(0, 360), `<path d="M${f(-k)} 0A${f(k)} ${f(k * between(.6, 1))} 0 0 1 ${f(k)} 0" fill="none" stroke="${farben[i % 3 ? 0 : 1]}" stroke-width="${farben[2]}" stroke-linecap="round"/>`); } return o; };
const innen = [225, 135, 575, 465];

// Cannelloni
bild("cannelloni-1", "creme", pfanne("#EFC96A") + kreis(380, 310, 165, 70, 25, [zwiebel, zwiebel, zwiebel, kraut]));
bild("cannelloni-2", "rosa", pfanne("#EFC96A") + kreis(380, 310, 160, 26, 26, [zwiebel]) + kreis(380, 310, 150, 26, 46, [spinat, spinatWelk]));
bild("cannelloni-3", "minze", schuessel("#8CC48A") + kreis(400, 300, 160, 24, 52, [spinatWelk]) + kreis(400, 300, 130, 9, 72, [mozzarella]) + loeffel(35));
bild("cannelloni-4", "rosa", topf("#FFF3D2") + [150, 105, 60].map((r) => `<circle cx="400" cy="300" r="${r}" fill="none" stroke="#F0DCA8" stroke-width="10" stroke-dasharray="${r * 4} ${r * 2}"/>`).join("") + kreis(400, 300, 170, 26, 34, [() => c(0, 0, 3.5, "#9A6B3F")]) + loeffel(-30));
bild("cannelloni-5", "creme", brett([145, 215, 285].map((y) => g(240, y, 0, nudel(true))).join("") + [355, 425].map((y) => g(240, y, 0, nudel(false))).join("") + c(475, 230, 88, "#fff") + c(475, 230, 74, "#8CC48A") + kreis(475, 230, 55, 7, 34, [spinatWelk]) + kreis(475, 230, 50, 4, 40, [() => c(0, 0, 13, "#fff")])));
const rollen = () => [150, 206, 262, 318, 374, 430].map((y) => g(296, y, 0, nudel(true)) + g(500, y, 0, nudel(true))).join("");
bild("cannelloni-6", "minze", form(flaeche("#FFF3D2") + rollen() + feld(...innen, 10, 80, [klecks("#FFF6DC", "#F0DCA8")]) + feld(...innen, 8, 95, [mozzarella]) + feld(200, 110, 600, 490, 60, 24, [parmesan])));
bild("cannelloni-7", "rot", form(flaeche("#F3D08A") + rollen() + feld(200, 110, 600, 490, 46, 46, [goldkaese, klecks("#FFE7A8", "#EDBE60")]) + feld(...innen, 14, 60, [() => c(0, 0, 9, "#B8682A")]) + feld(...innen, 9, 80, [kraut, () => `<g transform="scale(.8)">${blatt()}</g>`])));

// Toskanische Pasta
bild("tuscan-1", "rosa", pfanne("#B98A4B") + kreis(380, 310, 150, 20, 68, [baellchen]));
bild("tuscan-2", "creme", pfanne("#D98B4A") + kreis(380, 310, 165, 34, 27, [zwiebel]) + kreis(380, 310, 158, 26, 44, [trockentomate]));
bild("tuscan-3", "minze", pfanne("#E9804A") + kreis(380, 310, 158, 20, 54, [trockentomate]) + g(380, 310, 10, `<path d="M-100-40C-40-110 90-80 100 0S-20 100-60 40S20-50 40 10" fill="none" stroke="#FFF3E2" stroke-width="16" stroke-linecap="round"/>`) + kreis(380, 310, 170, 14, 60, [blase]) + kreis(380, 310, 165, 26, 34, [kraut]));
bild("tuscan-4", "rosa", topf("#CFE6EC") + nudeln(400, 300, 175) + kreis(400, 300, 185, 18, 50, [blase]));
bild("tuscan-5", "creme", pfanne("#E9804A") + kreis(380, 310, 160, 18, 58, [spinatWelk, blatt]) + kreis(380, 310, 145, 13, 74, [baellchen]) + kreis(380, 310, 165, 26, 34, [parmesan]));
bild("tuscan-6", "rot", teller() + nudelteller(["#F7D679", "#E3B34C", 14]) + `<g transform="translate(290 190)">${klecks("#E2693A", "#C9502A")().replace(/^/, '<g transform="translate(110 110) scale(3.1)">')}</g></g>` + kreis(400, 300, 82, 7, 60, [baellchen]) + kreis(400, 300, 110, 7, 58, [spinatWelk]) + kreis(400, 300, 125, 24, 28, [parmesan]));

// Sandwich
bild("sandwich-1", "rosa", blech(feld(130, 118, 670, 474, 52, 60, [kirsch, kirsch, kirsch, kirsch, kloben2])));
bild("sandwich-2", "minze", blech(feld(130, 118, 670, 474, 40, 40, [() => c(0, 0, 26, "#F2B27A", 'opacity=".55"')]) + feld(130, 118, 670, 474, 52, 58, [kirschGeroestet, kirschGeroestet, kirschGeroestet, kirschGeroestet, kloben2])));
bild("sandwich-3", "creme", schuessel("#6FAE4A") + kreis(400, 300, 172, 46, 30, [kraut, () => c(0, 0, 9, "#8CC45F"), () => c(0, 0, 7, "#4C8A34")]) + kreis(400, 300, 150, 14, 52, [pinie]) + kreis(400, 300, 120, 5, 80, [blatt]) + loeffel(35));
bild("sandwich-4", "rosa", pfanne("#7A4F5A") + g(380, 310, -14, `<g transform="scale(1.12)">${brot()}</g>`) + kreis(380, 310, 70, 5, 46, [() => rr(-20, -5, 40, 10, 5, "#C4833A")]));
const pestobrot = brot() + g(0, -4, 0, `<g transform="scale(2.6)">${klecks("#7DB956", "#5D9A3D")()}</g>`);
bild("sandwich-5", "minze", brett(g(235, 295, -5, `<g transform="scale(.95)">${pestobrot}</g>`) + g(470, 200, 12, `<g transform="scale(1.7)">${mozzarella()}</g>`) + feld(420, 330, 550, 460, 6, 54, [kirschGeroestet])));
bild("sandwich-6", "rot", teller() + g(400, 300, -8, `<g transform="scale(1.25)">${pestobrot}<g transform="scale(2.3)">${mozzarella()}</g></g>`) + kreis(400, 295, 78, 9, 50, [kirschGeroestet]) + g(400, 300, 0, balsamico) + g(345, 225, -40, blatt()) + g(465, 365, 60, blatt()));

// Kirschtomaten-Pasta
bild("kirsch-1", "creme", blech(feld(130, 118, 670, 474, 52, 60, [kirsch, kirsch, kirsch, kloben2])));
bild("kirsch-2", "rosa", blech(feld(130, 118, 670, 474, 40, 40, [() => c(0, 0, 26, "#F2B27A", 'opacity=".55"')]) + feld(130, 118, 670, 474, 52, 58, [kirschGeroestet, kirschGeroestet, kirschGeroestet, kloben2])));
bild("kirsch-3", "minze", topf("#CFE6EC") + nudeln(400, 300, 175) + kreis(400, 300, 185, 18, 50, [blase]));
bild("kirsch-4", "rosa", mixer(`<rect x="260" y="330" width="300" height="150" fill="#D9402C"/>` + feld(320, 350, 500, 455, 9, 46, [kirschGeroestet]) + `<path d="M260 235C330 215 480 255 560 230V340C480 355 340 325 260 345Z" fill="#FFFDF7"/>` + feld(320, 180, 510, 225, 13, 26, [blatt])));
bild("kirsch-5", "rot", teller() + c(400, 300, 172, "#D9603A") + nudelteller(["#F08A55", "#DB6A38", 9]) + g(375, 275, -35, blatt()) + g(418, 290, 50, blatt()) + g(390, 325, 170, blatt()) + kreis(400, 300, 140, 26, 28, [parmesan]));

// Auberginen-Lasagne
bild("lasagne-1", "minze", brett([180, 285, 390].map((x) => g(x, 295, 0, `<g transform="scale(1.1)">${aubergine(true)}</g>`)).join("") + g(515, 295, 0, aubergine(true)) + feld(140, 150, 550, 440, 90, 22, [salz])));
bild("lasagne-2", "rosa", pfanne("#8A5F4A") + [-105, 0, 105].map((d) => g(380 + d, 310, 4, `<g transform="scale(${d ? .95 : 1.25})">${aubergine(false)}</g>`)).join(""));
bild("lasagne-3", "creme", topf("#EFC96A") + kreis(400, 300, 172, 75, 25, [zwiebel]));
bild("lasagne-4", "minze", topf("#D63A22") + kreis(400, 300, 172, 34, 44, [tomate]) + kreis(400, 300, 178, 14, 60, [blase]) + kreis(400, 300, 172, 40, 26, [kraut]));
const platten = [160, 300, 440].map((y) => rr(204, y - 60, 392, 120, 8, "#E3B34C") + rr(204, y - 60, 392, 114, 8, "#F8DC8A")).join("");
bild("lasagne-5", "rosa", form(flaeche("#D63A22") + platten + [262, 354, 446, 538].map((x) => g(x, 300, 0, `<g transform="scale(1.05 1.45)">${aubergine(false)}</g>`)).join("") + feld(...innen, 9, 90, [mozzarella])));
bild("lasagne-6", "rot", form(flaeche("#C23A20") + feld(200, 110, 600, 490, 40, 50, [goldkaese, klecks("#FFE7A8", "#EDBE60")]) + feld(...innen, 14, 60, [() => c(0, 0, 10, "#A84A22")]) + `<path d="M328 94V506M472 94V506M184 300H616" stroke="#9A2E18" stroke-width="7"/>` + feld(...innen, 7, 105, [blatt])));
