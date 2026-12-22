# Verschlüsselt die Startbilder. Aufruf: py werkzeug/startbilder.py
# Liest die Originale aus bilder/startbild/ (bleiben nur auf diesem PC, siehe .gitignore),
# verkleinert sie, entfernt Ortsdaten und legt sie verschlüsselt nach bilder/start/.
# Der Schlüssel steckt im Link des QR-Codes (…/?k=SCHLÜSSEL) und liegt lokal in
# bilder/startbild/schluessel.txt. Bleibt er gleich, bleibt auch der QR-Code gültig.
import base64, glob, io, os, secrets
from PIL import Image, ImageOps
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ADRESSE = "https://gg-360.github.io/anikas-kueche/"
wurzel = os.path.join(os.path.dirname(__file__), "..")
ordner = os.path.join(wurzel, "bilder", "startbild")
quelle = sorted(f for f in glob.glob(os.path.join(ordner, "*")) if f.lower().endswith((".jpg", ".jpeg", ".png")))
ziel = os.path.join(wurzel, "bilder", "start")
if not quelle:
    raise SystemExit("Keine Fotos in bilder/startbild/ gefunden.")

schluesseldatei = os.path.join(ordner, "schluessel.txt")
if os.path.exists(schluesseldatei):
    text = open(schluesseldatei).read().strip()
else:
    text = base64.urlsafe_b64encode(secrets.token_bytes(16)).decode().rstrip("=")
    open(schluesseldatei, "w").write(text)
aes = AESGCM(base64.urlsafe_b64decode(text + "=" * (-len(text) % 4)))

os.makedirs(ziel, exist_ok=True)
for alt in glob.glob(os.path.join(ziel, "*.bin")):
    os.remove(alt)
for i, datei in enumerate(quelle, 1):
    bild = ImageOps.exif_transpose(Image.open(datei)).convert("RGB")
    bild.thumbnail((1200, 1600))
    puffer = io.BytesIO()
    bild.save(puffer, "JPEG", quality=80, optimize=True)  # ohne EXIF, also ohne Ort und Datum
    iv = secrets.token_bytes(12)
    with open(os.path.join(ziel, f"{i:02}.bin"), "wb") as f:
        f.write(iv + aes.encrypt(iv, puffer.getvalue(), None))

with open(os.path.join(wurzel, "startbilder.js"), "w", encoding="utf-8") as f:
    f.write("// Erzeugt von werkzeug/startbilder.py, nicht von Hand ändern.\n")
    f.write(f"const STARTBILDER = {{ anzahl: {len(quelle)} }};\n")
print(f"{len(quelle)} Startbilder verschlüsselt.")
print(f"Link für den QR-Code: {ADRESSE}?k={text}")
