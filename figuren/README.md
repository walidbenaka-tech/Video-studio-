# Figuren und Szenen

Klötzchenfiguren und 3D-Stadion für die Kurzvideos (1080x1920, 60 fps), gerendert mit three.js in Chromium.

## Dateien
- `src/figuren.js`: Klasse `Figur` (Look der Figuren: Quader, aufgemaltes Gesicht, Haarblock mit Strähnen, Bart). Optionen: `skin, hair, style (spike|side|long|buzz), shirt, shorts, sock, trim, shoe, num, beard, long, suit, dyn`. Bewegung über `pose()`, `run()`, `idle()`. Gesichter: neutral, happy, shock, sad, angry, focus.
- `src/stadion.js`: Rasen, Tor mit beweglichem Netz, Tribünen mit Fans, Flutlicht, Himmel. Für andere Schauplätze durch eine eigene Datei ersetzen.
- `src/kino.js`: Materialerweiterungen (Hautstreuung, Rim Light, anisotroper Haarglanz, Stoffschimmer, Kaustik), gemeinsame Uniforms `U`, Rauschfunktionen.
- `src/bewegung.js`: Foot Locking (`gait`), einfaches Motion Matching (`match`), Ein-Knochen-IK (`aimLimb`), Motion Warping (`warp`), Ballflug mit Magnus-Effekt (`shot`), Verlet-Stoff (`Cloth`).
- `src/post.js`: GTAO, Kontaktschatten, Höhennebel mit Lichtstrahlen, Tiefenunschärfe, Bloom, ACES, Farblook.
- `src/film.js`: Drehbuch als Liste von Einstellungen (`SH`), Beispiel: Portugal gegen Kroatien (30.12.2026).
- `src/overlay.js`: Untertitel (`CAP`), Namen, Spielstand, Einblendungen.
- `beispiel-ton/mix.py`: Mischung von Stimme und Sounds (Audiodateien nicht enthalten).

## Schalter je Einstellung in `film.js`
`pud: [x, z, Radius]` Pfütze mit Spiegelung, Flow Map und Kaustik. `bio: [x, z, Stärke, Wellenradius]` leuchtendes Gras. `den` Nebeldichte, `shaft` Lichtstrahlen, `ex` Belichtung, `fo`/`ap` Schärfe, `am` Handkamera.

## Benutzen
1. `npm install`
2. Figuren-Standbild: `node still.mjs line`, einzelne Zeitpunkte: `node still.mjs 1.9 14.4` (Bilder in `st/`)
3. Rendern: `node render.mjs` in zwei Prozessen gleichzeitig starten. Sie teilen sich die Stücke in `seg/`, ein Abbruch kostet nur das laufende Stück (alte `.lock`-Dateien löschen). Danach mit ffmpeg concat verbinden.

Playwright mit Chromium muss installiert sein. Schrift: Lora (SIL Open Font License).

Regeln: keine Vereinswappen, keine Sponsorlogos, keine nachgebildeten Gesichter echter Spieler. Pro Video Schauplatz, Kamera und Aufbau wechseln.
