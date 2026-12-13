## Stand
13.12.2026 · https://wormser-zeitpost.de ist als installierbare Web-App auf Hostinger veröffentlicht.
GitHub SquaredIT/wormser-zeitpost ist privat. Hostinger Auto-Deploy ist für master aktiv.
Beide Bildvergleiche unterstützen Ziehen auf der gesamten Fläche. Footer mit digiak.ai, Impressum und Datenschutz.
Offline-Speicher im Info-Menü optional. Ohne Aktivierung keine App-Cookies, Tracker oder eigener Datei-Cache.
Nächster Schritt ist der Touch-Test auf physischen Mobilgeräten. Blender als Option für den Gerechtigkeitsbrunnen besprochen.

## Befehle
- Entwicklung mit `python3 -m http.server 8117 --bind 127.0.0.1 --directory dist`. Keine externen Pakete nötig.
- Test mit `node validate.cjs`. Einzeltest unter `http://127.0.0.1:8117/#bahnhof` im Album vom letzten Bild (8/8) zum ersten blättern.
- Touch-Test mit `python3 tests/mobile.py` bei laufendem lokalen Server, benötigt Python-Playwright und Chromium.
- `npm run build` prüft die statischen Dateien. Nach Commit und `git push origin master` baut Hostinger automatisch mit Node 22 und npm, Preset Other, Ausgabe `dist/`.
- Deployment über Hostinger `hosting_get-deployment` prüfen. Der Commit-Hash muss zum Push passen und der Build muss `completed` melden.

## Architektur
- Klassische defer-Skripte teilen Bindungen. Daten vor Kartenlogik, dann Bildarchiv und Rundgang. 3D lädt erst beim Öffnen als ES-Modul.
- Die Hash-Navigation startet zuletzt. Bei Direkteinstieg über `#innenstadt`, `#archiv` oder `#3d/<ort>` lädt die Karte erst beim Rückweg.
- Dom und Marktplatz teilen eine Welt mit lokalen Kamerakoordinaten. Fotos und KI-Rekonstruktionen sind getrennt.
- Erst „Offline-Nutzung aktivieren“ speichert die Startkarte und registriert den Service Worker. Netz vor Cache, weitere Bilder und Modelle nach Abruf.

## Gotchas
- `dist/` ist der gepflegte Quellstand. Kein Clean-Build. Über HTTP testen, da dynamische Imports unter file:// blockieren können.
- Ein Foto kann mehreren Orten zugeordnet sein. Beim Blättern zählt die Reihenfolge der geöffneten Sammlung.
- Bei eingebetteten Drittanbietern, Tracking oder zusätzlichen Speichern Datenschutz und Bedarf für eine Einwilligung neu prüfen.
- Das mitgelieferte Handbuch beschreibt v3. Auch der Stadtplan hat jetzt eine Vorschau in `mini/`. Das Original bleibt unter `assets/`.
