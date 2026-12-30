# Figuren und Szenen

Klötzchenfiguren und 3D-Stadion für die Kurzvideos (1080x1920, 60 fps), gerendert mit three.js in Chromium.

## Dateien
- `src/figuren.js`: Klasse `Figur` (Look der Figuren: Quader, aufgemaltes Gesicht, Haarblock mit Strähnen, Bart). Optionen: `skin, hair, style (spike|side|long|buzz), shirt, shorts, sock, trim, shoe, num, beard, long, suit, dyn`. Bewegung über `pose()`, `run()`, `idle()`. Gesichter: neutral, happy, shock, sad, angry, focus.
- `src/stadion.js`: Rasen, Tor mit beweglichem Netz, Tribünen mit Fans, Flutlicht, Himmel. Für andere Schauplätze durch eine eigene Datei ersetzen.
- `src/post.js`: AO, Tiefenunschärfe, Bloom, Farblook.
- `src/film.js`: Drehbuch als Liste von Einstellungen (`SH`), Beispiel: Portugal gegen Kroatien (30.12.2026).
- `src/overlay.js`: Untertitel (`CAP`), Namen, Spielstand, Einblendungen.
- `beispiel-ton/mix.py`: Mischung von Stimme und Sounds (Audiodateien nicht enthalten).

## Benutzen
1. `npm install`
2. Figuren-Standbild: `node still.mjs line`, einzelne Zeitpunkte: `node still.mjs 1.9 14.4` (Bilder in `st/`)
3. Rendern: `node render.mjs 0 1 2 ...` (eine Datei je Einstellung in `seg/`, dann mit ffmpeg concat verbinden)

Playwright mit Chromium muss installiert sein. Schrift: Lora (SIL Open Font License).

Regeln: keine Vereinswappen, keine Sponsorlogos, keine nachgebildeten Gesichter echter Spieler. Pro Video Schauplatz, Kamera und Aufbau wechseln.
