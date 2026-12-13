## Stand
13.12.2026 · Wormser Zeitpost als installierbare Web-App mit Bildersuche und Offline-Start vorbereitet.
Lokale Prüfung erfolgreich, inklusive Manifest, 9 Orten, 75 Bildquellen, 7 Modellen und 32 Blickpunkten.
Hostinger hat wormser-zeitpost.de mit HTTPS eingerichtet. Nächster Schritt ist die GitHub-Verknüpfung nach dem ersten Push.

## Befehle
- Entwicklung mit `python3 -m http.server 8117 --bind 127.0.0.1 --directory dist`. Keine externen Pakete nötig.
- Test mit `node validate.cjs`. Einzeltest unter `http://127.0.0.1:8117/#bahnhof` im Album vom letzten Bild (8/8) zum ersten blättern.
- `npm run build` prüft die statischen Dateien vor der Veröffentlichung. Nur `dist/` gehört ins Webroot.

## Architektur
- Klassische defer-Skripte teilen Bindungen. Daten vor Kartenlogik, dann Bildarchiv und Rundgang. 3D lädt erst beim Öffnen als ES-Modul.
- Die Hash-Navigation startet zuletzt. Bei Direkteinstieg über `#innenstadt`, `#archiv` oder `#3d/<ort>` lädt die Karte erst beim Rückweg.
- Dom und Marktplatz teilen eine Welt mit lokalen Kamerakoordinaten. Fotos und KI-Rekonstruktionen sind getrennt.
- Der Service Worker bevorzugt das Netz. Die erste Karte wird lokal gespeichert, Bilder und 3D-Module nach Abruf.

## Gotchas
- `dist/` ist der gepflegte Quellstand. Kein Clean-Build. Über HTTP testen, da dynamische Imports unter file:// blockieren können.
- Ein Foto kann mehreren Orten zugeordnet sein. Beim Blättern zählt die Reihenfolge der geöffneten Sammlung.
- Das mitgelieferte Handbuch beschreibt v3. Auch der Stadtplan hat jetzt eine Vorschau in `mini/`. Das Original bleibt unter `assets/`.
