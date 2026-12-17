## Stand
https://wormser-zeitpost.de ist als installierbare Web-App auf Hostinger veröffentlicht.
Einrichtung und Beiträge siehe [README](README.md). Für lokale Tests keine Zugangsdaten verwenden.
Gerechtigkeitsbrunnen als Blender-Modell unter `#3d/marktplatz/2`. Alle 32 Blickpunkte haben Direktlinks.
`#luftbilder` vergleicht Innenstadt, Bahnhof und Rheinbrücke 1997, 2003 und 2025 mit Detailzoom und 3D-Rückweg. Quellen in `docs/geodaten.md`.
Nächster Schritt ist der Test auf physischen Mobilgeräten. Kein Cookie-Banner, Offline-Speicher nur auf Wunsch.

## Befehle
- Entwicklung mit `python3 -m http.server 8117 --bind 127.0.0.1 --directory dist`. Keine externen Pakete nötig.
- Test mit `node validate.cjs`. Einzeltest unter `http://127.0.0.1:8117/#bahnhof` im Album vom letzten Bild (8/8) zum ersten blättern.
- Touch-Test mit `python3 tests/mobile.py` bei laufendem lokalen Server, benötigt Python-Playwright und Chromium.
- Brunnen in Blender 4.5 aus `blender/Gerechtigkeitsbrunnen.blend` als GLB mit Vertex-Farben und +Y nach oben nach `dist/models/gerechtigkeitsbrunnen.glb` exportieren.
- `npm run build` prüft die statischen Dateien. Änderungen über einen Pull Request gegen `master` einreichen. Die Live-Seite wird bei Änderungen an `master` automatisch mit Node 22 und npm aus `dist/` veröffentlicht.
- Deployment über Hostinger `hosting_get-deployment` prüfen. Der Commit-Hash muss zum Push passen und der Build muss `completed` melden.

## Architektur
- Klassische defer-Skripte teilen Bindungen. Daten vor Kartenlogik, dann Bildarchiv und Rundgang. 3D lädt erst beim Öffnen als ES-Modul.
- Die Hash-Navigation startet zuletzt. Bei Direkteinstieg über `#innenstadt`, `#archiv`, `#luftbilder/bahnhof/1997-2003` oder `#3d/<ort>` lädt die Karte erst beim Rückweg.
- Dom und Marktplatz teilen eine Welt. Der Marktplatz lädt das GLB nur mit WebGL nach. Ohne WebGL oder bei Ladefehlern bleibt der vereinfachte Brunnen sichtbar.
- Erst „Offline-Nutzung aktivieren“ speichert die Startkarte und registriert den Service Worker. Netz vor Cache, weitere Bilder und Modelle nach Abruf.

## Gotchas
- `dist/` ist der gepflegte Quellstand. Kein Clean-Build. Über HTTP testen, da dynamische Imports unter file:// blockieren können.
- Ein Foto kann mehreren Orten zugeordnet sein. Beim Blättern zählt die Reihenfolge der geöffneten Sammlung.
- Bei eingebetteten Drittanbietern, Tracking oder zusätzlichen Speichern Datenschutz und Bedarf für eine Einwilligung neu prüfen.
- Auch der Stadtplan hat jetzt eine Vorschau in `mini/`. Das Original bleibt unter `assets/`.
