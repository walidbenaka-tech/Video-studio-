# Figuren und Szenen

Klötzchenfiguren und 3D-Stadion für die Kurzvideos (1080x1920, 60 fps), gerendert mit three.js in Chromium.

## Dateien
- `src/figuren.js`: Klasse `Figur` (Look der Figuren: Quader, aufgemaltes Gesicht, Haarblock mit Strähnen, Bart). Optionen: `stripes:[farbe1,farbe2]` (Längsstreifen), `skin, hair, style (spike|side|long|buzz), shirt, shorts, sock, trim, shoe, num, beard, long, suit, dyn`. Bewegung über `pose()`, `run()`, `idle()`. Mimik stufenlos (`MIMIK`): `expr` als Name, als Mischung `['happy','shock',k]` oder als Werte. Dazu `mouth` (Mundöffnung 0..1, z. B. aus `assets/stimme.json`), `blink`, `look`, `tear`, `breath`, `sq` (Stauchen), `spin` (Rollen um die Längsachse).
- `src/stadion.js`: geschlossenes, volles Stadion am Abend mit rund 15.900 Fans, Flutlichtgruppen (`LAMPS`), LED-Banden, Logen, Fahnen als Stoff, Rauch, kurzem dichtem Rasen und Tor mit beweglichem Netz. Farben, Fans, Fahnen, Banden, Licht und Nachthimmel über das dritte Argument `thema` (siehe `THEMA`).
- `src/kino.js`: Materialerweiterungen (Hautstreuung, Rim Light, anisotroper Haarglanz, Stoffschimmer, Kaustik), gemeinsame Uniforms `U`, Rauschfunktionen.
- `src/bewegung.js`: Foot Locking (`gait`), einfaches Motion Matching (`match`), Ein-Knochen-IK (`aimLimb`), Motion Warping (`warp`), Ballflug mit Magnus-Effekt (`shot`), Verlet-Stoff (`Cloth`).
- `src/post.js`: GTAO, Kontaktschatten, Höhennebel, Lichtkegel der Flutlichter, weiche Partikel, Tiefenunschärfe, Bloom, ACES, Farblook, radiale Lichtschächte (`gp`, `gr`), frei setzbare Lichtkegel (`rays`), Bewegungsunschärfe der Kamera (Motiv in der Schärfeebene bleibt scharf). Aufruf: `new Post(R, W, H, lamps, parts, partM)`.
- `src/raeume.js`: Innenräume VAR-Raum, Spielertunnel (Deckenleuchten einzeln schaltbar), Sitzungssaal mit Stempel, Pressekonferenz mit fallendem Gitter. Kamera schaut Richtung +z.
- `src/platz.js`: nächtlicher Stadtplatz mit Häusern aus Formgrammatik, nassem Pflaster mit planarer Spiegelung, Brunnen mit Kaustik und Flow Map, Bäumen, Laternen und Lichterkette.
- `src/film.js`: Drehbuch als Liste von Einstellungen (`SH`), aktuell: Ägypten gegen Argentinien, WM-Achtelfinale 2026 (02.01.2027). `room` schaltet einen Innenraum ein und das Stadion aus, `key`/`env`/`pts` setzen dessen Licht, `ov` zeichnet Einblendungen.
- `beispiele/`: frühere Drehbücher mit ihrer Tonmischung. Das Beispiel Portugal gegen Kroatien braucht zusätzlich sein eigenes `overlay.js` an der Stelle von `src/overlay.js`.
- `src/overlay.js`: Werkzeuge für Untertitel, Namen, Spielstand, Stempel und Replay-Rahmen. Die Texte stehen in `film.js`.

## Schalter je Einstellung in `film.js`
Kamera: `fahrt()` (Schlüsselbilder), `kick` (Stöße), `wIn`/`wOut` (Reißschwenk am Schnitt), `roll`, `mb` (Bewegungsunschärfe). Licht: `dim` (Stadion abdunkeln), `sp` (Spot mit Schatten), `pts`, `rays`, `pul` (Farbrand), `tL`/`tR` (Farbe links/rechts). Vorsicht: Punktlichter nah an weißen Trikots höchstens Stärke 3.

`den` Nebeldichte, `beam` Stärke der Lichtkegel, `ex` Belichtung, `fo`/`ap` Schärfe, `am` Handkamera. `setTrail` zeichnet die Flugbahn des Balls.

Effekte nur einsetzen, wenn die Szene sie braucht. Kein Wasser auf dem Spielfeld. Trikots bleiben feste Blöcke ohne Stoffsimulation.

## Benutzen
1. `npm install`
2. Figuren-Standbild: `node still.mjs line`, einzelne Zeitpunkte: `node still.mjs 1.9 14.4` (Bilder in `st/`)
3. Rendern: `node render.mjs` in zwei Prozessen gleichzeitig starten. Sie teilen sich die Stücke in `seg/`, ein Abbruch kostet nur das laufende Stück (alte `.lock`-Dateien löschen). Danach mit ffmpeg concat verbinden.

Playwright mit Chromium muss installiert sein. Schrift: Lora (SIL Open Font License).

Regeln: keine Vereinswappen, keine Sponsorlogos, keine nachgebildeten Gesichter echter Spieler. Pro Video Schauplatz, Kamera und Aufbau wechseln.

## Hilfen
- `./reihe.sh bild.jpg 5 0.3 2.3 4.4`: Übersicht mit Standbildern zu diesen Zeitpunkten in `st/`.
- `node atlas.mjs 0` und `node atlas.mjs 1`: erzeugen `assets/front.jpg` und `assets/hinten.jpg`, die Bildfolgen für die Bildschirme im Film. Vor dem Rendern ausführen, wenn sich die Replay-Szene ändert.
- `node vorschau.mjs 12 0 2` und `node vorschau.mjs 12 1 2`: ganzer Film als kleine Bilder in `pv/` (rund 5 Minuten), um Bewegung und Schnitte vor dem Rendern zu prüfen.

## Neu am 02.01.2027
- Stadion bei Tag: `tag:1`, Sonnenstand `sonne:[x,y,z]`, Dunstfarbe `dunst`. Zwei Fanlager über `istB`, Jubel je Lager mit `cE` und `cA`. Zweites Tor und Linien auch in der hinteren Hälfte (z=105).
- Spielszenen in `film.js`: `geh` (Lauf auf einer Bahn), `schuss`, `kopf`, `hecht`, `knie`, Flugbahnen mit `shot`, Netzbeule mit `tor`.
- Riesenstempel `STP` mit Abdruck `DRU`, Koffer `KOF`. Texte der Innenräume über das dritte Argument von `buildRaeume`.
- `huelle.py`: Mundbewegung aus der Stimme. `mix.py`: Tonmischung mit Prüfung der Verständlichkeit je Untertitel. Die Audiodateien liegen nicht im Repo.
- Beim Beispiel `bellingham-v2` wird `platz.js` gebraucht, im aktuellen Film nicht.

## Neu am 04.01.2027 (Messi gegen Ronaldo, Wäscheleine)
- `beispiele/messi-ronaldo-waescheleine/`: Skript und Tonmischung, 72,7 s, zwölf Runden mit je einem eigenen Bildwitz.
- `platz.js`: `buildPlatz` nimmt jetzt `{birne,farbe,stoff,gr}` für Lichterkette und Tücher.
- `OFF` im Film: schneidet den stillen Vorlauf der Stimme ab. Gleicher Wert in `mix.py`; `assets/stimme.json` um `OFF*K*60` Bilder kürzen, sonst läuft der Mund nach.
- Spieler stehen meist 5 bis 6 m vor der Kamera: ganzer Körper, Gesicht gut erkennbar.
- `vorschau.mjs` überspringt fertige Bilder; für eine frische Vorschau `pv/` löschen.
