# Wormser Zeitpost · Handbuch für Agents

Lies zuerst die [Kurzanleitung](README.md). Dieses Handbuch beschreibt die Arbeit am Projekt, die historischen Quellen und die Prüfungen vor einem Pull Request.

## 1. In zwei Minuten starten

Die Wormser Zeitpost ist eine deutschsprachige, interaktive Stadtgeschichte. Besucher wählen einen Ort auf einer Karte, vergleichen Aufnahmen aus verschiedenen Jahren und erkunden Rekonstruktionen von Worms um 1900. Die Bilder, Schriftarten, Karten, Audiodateien und die 3D-Bibliothek liegen im Projekt.

Öffne ein Terminal im Ordner mit dieser Datei und starte einen lokalen Webserver. Unter macOS oder Linux mit Python 3 geht das so.

```bash
python3 -m http.server 8117 --bind 127.0.0.1 --directory dist
```

Unter Windows mit dem Python-Launcher funktioniert derselbe Aufruf mit `py -3` anstelle von `python3`. Öffne [die Startseite](http://127.0.0.1:8117/) und teste [das Bildarchiv](http://127.0.0.1:8117/#archiv), [die Luftbilder](http://127.0.0.1:8117/#luftbilder), [die Galerie](http://127.0.0.1:8117/#innenstadt) sowie [den Ludwigsplatz](http://127.0.0.1:8117/#3d/ludwigsplatz). Beende den Server mit Strg+C. Der direkte Doppelklick auf die HTML-Datei kann den dynamischen Import der 3D-Module blockieren.

**Ein zweites Terminal** im selben Ordner reicht für die automatische Prüfung. Getestet mit Node.js 24.

```bash
node validate.cjs
```

Der Browser führt die Dateien direkt aus. Für den lokalen Betrieb brauchst du weder Build noch Backend, Datenbank oder API-Schlüssel. Externe Quellen und die Fußwegplanung brauchen Internet. Die KI-Bilder sind fertige JPEGs. Für die drei KI-Vergleiche ist kein externer Dienst nötig.

## 2. Stand und Einstiegspunkte

- [Live-Website](https://wormser-zeitpost.de/) · [Mitmachen auf GitHub](https://github.com/SquaredIT/wormser-zeitpost)
- **Web-App** · Die Bildersuche und der Vergleich von neun Luftbildern funktionieren auch über Direktlinks. Erst nach Wahl der Offline-Funktion wird ein Service Worker registriert. Er bevorzugt die Netzantwort und greift bei Ausfall auf bereits gespeicherte Dateien zurück.
- **Umfang** 9 Kartenorte, 18 Stationen der Zeitreise von 1655 bis 2026, 75 dokumentierte Bildquellen, 25 ausgewählte Innenstadtansichten und 3 zusätzliche KI-Rekonstruktionen. Die Galerie verwendet eine Auswahl aus dem Bildbestand.
- **Rundgang** 7 begehbare Orte mit 32 Blickpunkten. Die Zeitleiste umfasst einen längeren Zeitraum als die 3D-Modelle. Das Jahr einer Postkarte ist daher nicht automatisch das Modelljahr.

| Ort | Karte | 3D und Modellzeit | Blicke | Zuständige Module unter `dist/world/` |
|---|---|---|---:|---|
| Rheinbrücke | `#bruecke` | [ab 1900](http://127.0.0.1:8117/#3d/bruecke) | 6 | `bridge.js`, `rhein.js` |
| Hagendenkmal | `#hagen` | Nur Karte und Bilder | – | — |
| Synagoge | `#synagoge` | Nur Karte und Bilder | – | — |
| Marktplatz | `#marktplatz` | [um 1900](http://127.0.0.1:8117/#3d/marktplatz) | 5 | `stadt.js`, `kirche.js`, `brunnen.js` |
| Dom St. Peter | `#dom` | [um 1900](http://127.0.0.1:8117/#3d/dom) | 4 | `stadt.js`, `dom.js` |
| Lutherdenkmal | `#luther` | [um 1900](http://127.0.0.1:8117/#3d/luther) | 4 | `luther.js` |
| Hauptbahnhof | `#bahnhof` | [um 1905](http://127.0.0.1:8117/#3d/bahnhof) | 4 | `bahnhof.js` |
| Obermarkt | `#obermarkt` | [um 1900](http://127.0.0.1:8117/#3d/obermarkt) | 4 | `innenstadt.js` |
| Ludwigsplatz | `#ludwigsplatz` | [um 1900](http://127.0.0.1:8117/#3d/ludwigsplatz) | 5 | `innenstadt.js` |

## 3. Wo ändere ich was?

**Wichtig für die Weiterentwicklung** · `dist/` enthält die direkt gepflegten Quelldateien. Behandle den Ordner als Arbeitsgrundlage. Ein Bereinigen wie bei einem automatisch erzeugten Build würde die Anwendung entfernen.

| Datei oder Ordner | Aufgabe |
|---|---|
| `dist/index.html` | Grundgerüst, Navigation, Kartenebenen, Zeitleiste, Dialoge, Audio und Einstiegsskripte |
| `dist/daten.js` | Orte, Geschichten, Quizantworten, Bildnachweise, Chronik und Quellen |
| `dist/app.js` | Kartenprojektion, Navigation, Dialoge, Fotovergleich, Zoom, Vorlesen, Zeitreise und Postkarteneditor |
| `dist/bildarchiv.js` | Innenstadtgalerie, Original-KI-Vergleich, Zuordnung der Vorlagen und Belege je 3D-Ort |
| `dist/walk.js` | Ortswechsel, Kamera, Blickpunkte, Eingaben, Kollisionen, Ladezustand und 3D-Direktlinks |
| `dist/style.css`, `dist/zeitpost.css` | Basisgestaltung und spätere Anpassungen. Bei Layoutfehlern die wirksame Regel in beiden Dateien suchen |
| `dist/world/atelier.js` | Aufbau der Welten, Materialien, Texturen, Himmel, Licht, Kamera und Wahl des Renderers |
| `dist/world/licht.js` | Software-Renderer für Browser ohne WebGL2 |
| `dist/world/strasse.js` | Gemeinsam genutzte Figuren, Marktstand und Wagen |
| `dist/world/three.*.min.js` | Zusammengehörige Three.js-Module der Revision 180. Lizenz in `dist/world/LICENSE.txt` |
| `dist/audio/` | Vorlesestimmen der neun Orte und 18 Szenen, als lokale MP3-Dateien |
| `dist/assets/`, `dist/fonts/` | Stadtplan von 1878, heutige Vektorkarte, Signet, Rhein-Audio und lokale Fonts samt Lizenzdateien |
| `validate.cjs` | Lokale Prüfung der Datenbezüge, Dateien, Blickpunkte und JavaScript-Syntax |
| `dist/luftbilder.js` | Gebiete, Jahrespaare, Quellen, Zoom und Übergänge zur 3D-Ansicht |
| `dist/sw.js`, `dist/manifest.webmanifest` | Offline-Speicher und installierbare Web-App |
| `blender/`, `dist/models/` | Bearbeitbarer Brunnen und GLB-Export. [Exportanleitung](blender/README.md) |
| `docs/` | Quellen, Geodaten und lokale Vergleichsansicht |
| `tests/mobile.py` | Optionaler Test der Touch-Bedienung, Rückwege und Speicherung |

**Ladereihenfolge.** In `index.html` laufen klassische Skripte mit `defer` in der Reihenfolge `daten.js` → `app.js` → `bildarchiv.js` → `luftbilder.js` → `walk.js`. Sie teilen globale Bindungen. Ein Wechsel zu `type="module"` erfordert passende Importe und Exporte. Erst beim 3D-Start lädt `walk.js` das Modul `world/atelier.js` dynamisch.

**Navigation.** `choose()` synchronisiert Karte, Bildleiste und Detailkarte. `show()`, `goBack()` und `panel.onclose` verwalten den Inhaltsdialog. Darüber hinaus besitzt der Rundgang den Dialog `#walk`. Teste nach Änderungen den Rückweg aus dem Bildbetrachter, den Schließen-Knopf, Escape und die Browser-Zurücktaste. Ein direkter Einstieg über einen Link und ein Einstieg über die Galerie haben unterschiedliche Verläufe.

## 4. Historische Inhalte und Bilder

Verwende für historische Aussagen zeitlich passende Fotos, Pläne, zeitgenössische Unterlagen oder belastbare Fachtexte. Prüfe Aufnahmejahr, Blickrichtung und nachträgliche Umbauten. Trenne das Datum der Aufnahme vom Poststempel. Ein späteres Vergleichsfoto kann erhaltene Einzelheiten zeigen. Es belegt allein keinen früheren Zustand.

In `bildarchiv.js` enthält `records[ortsId]` die Angaben hinter **Modell & Quellen**. Halte `year`, `known` für Belegtes, `open` für Annäherungen, `photos` für Bildschlüssel und `refs` für beschriftete Quellenlinks aktuell. Farben, Figuren, verdeckte Fassaden und genaue Abstände sind teils interpretiert. Benenne bei jeder Änderung die betroffenen Annahmen.

| Prüfpunkt | Fundstelle für die nächste Recherche |
|---|---|
| Obermarkt vor der Aufstockung von 1906, Geschäft der Geschwister Blum | [Baugeschichte des Amtsgerichts](https://agwo.justiz.rlp.de/wir-ueber-uns/geschichte), [Warmaisa](https://www.warmaisa.de/stolpersteine/familie-blum/) |
| Ludwigsplatz mit Obelisk, Löwen und Wasseranlage | [Stadtchronik, 1895](https://www.worms-erleben.de/erleben/erleben-und-feiern/kultur/Geschichte/), [Entwurf 1894](https://commons.wikimedia.org/wiki/File:Ludwigsplatz_Plan_1894.tif), [Einweihungsfoto](https://commons.wikimedia.org/wiki/File:Ludwigsdenkmal_Einweihung_1895.tif) |
| Marktplatz vor der Versetzung des Gerechtigkeitsbrunnens | [Der Wormsgau, Band 12](https://www.worms.de/neu-de-wAssets/docs/bildung-bieten/Stadtarchiv/Wormsgau/Der-Wormsgau-12-1976-1978/116_Bd.-12WG_-12.-Band.pdf#page=24) |
| Dom vor dem Abtrag des Westchors 1901–1902 | [Dehio](https://de.dehio.org/ausstattungsobjekt/worms-dom-st-peter-eingaenge) und die Bildschlüssel `sued1890`, `suedwest1900` |
| Drei Brückenbögen mit 94,4 m, 105,6 m und 94,4 m Spannweite | [Maßtabelle der Universitätsbibliothek Paderborn](https://digital.ub.uni-paderborn.de/download/pdf/8235333.pdf#page=31) |
| Lutherdenkmal und Sockel | [Worms erleben](https://www.worms-erleben.de/erleben/entdecken-und-staunen/sehenswuerdigkeiten/1_lutherdenkmal.php) und `records.luther` |
| Empfangshalle des neuen Bahnhofs | `images['bild-empfang']` in `daten.js` und [Wormser Stadtgeschichte](https://www.worms.de/neu-de-wAssets/docs/bildung-bieten/Stadtarchiv/NEU_Geschichte_Worms_24072015gesamt.pdf#page=524) |

### Ein Foto ergänzen

1. Wähle einen stabilen Bildschlüssel. Speichere das JPEG in `dist/images/<schlüssel>.jpg` und eine kleine Vorschau in `dist/mini/<schlüssel>.jpg`. Die Karte `1878` liegt in `dist/assets/1878.jpg`. Auch sie hat eine Vorschau in `dist/mini/`.
2. Ergänze in `daten.js` den Eintrag `images[schlüssel]` mit `title`, `date`, `credit`, `url`, `license`, `licenseUrl` und `short`. Prüfe Urheber, Archivsignatur, Lizenz und Link zum konkreten Objekt. Behalte vorhandene Namensnennungen und Lizenzangaben bei.
3. Verknüpfe das Bild je nach Zweck mit `stops[].archive`, `townGroups`, `records[ortsId].photos`, einem Blickpunkt oder der Chronik. Das Verzeichnis `thumb/` enthält die neun separaten Startmotive für Karte und Bildleiste.
4. Öffne Vorschau und Vollbild. Prüfe Titel, Datum, Bildausschnitt, Quelle, Lizenzlink und die Rückkehr zur richtigen Galerie. Texte landen teilweise über `innerHTML` in der Oberfläche. Übernimm kein ungeprüftes fremdes HTML.

### Eine KI-Rekonstruktion hinzufügen

Halte die historische Vorlage unverändert und kennzeichne die Rekonstruktion durchgehend als KI-Bild. Nutze sie ausschließlich zur Veranschaulichung. Für einen neuen Vergleich sind vor allem Perspektive, Beschnitt und Seitenverhältnis beider Bilder entscheidend.

| Ort | Vorlagenschlüssel | KI-Dateischlüssel |
|---|---|---|
| Obermarkt | `obermarkt-alt` | `ki-ober` |
| Ludwigsplatz | `ludwigsplatz-alt` | `ki-ludwig` |
| Marktplatz | `zeno0` | `ki-markt` |

Lege die KI-Datei in `images/` und `mini/` ab. Ergänze in `records` die Felder `original`, `art`, `title` und `look`. Prüfe die Auswahllisten in `oldTown()` sowie die Regeln für `.art-pair` in `zeitpost.css`. Vergleiche bei 0, 50 und 100 Prozent Originalanteil. Die Funktion `compare()` in `app.js` behandelt dagegen historische und jüngere Aufnahmen eines Ortes.

## 5. Rundgang und 3D-Modelle

Die Gebäude und Figuren entstehen aus JavaScript-Geometrien. Die Bilder dienen als Vorlagen und Vergleichsmaterial. Die Szene lässt sich durch Änderungen an den jeweiligen Modulfunktionen bearbeiten. Eine Ausnahme ist der Gerechtigkeitsbrunnen in [Blender](blender/README.md). Die Ansicht [am Brunnen](http://127.0.0.1:8117/#3d/marktplatz/2) lädt bei WebGL das GLB-Modell nach. Bei einem Ladefehler und ohne WebGL bleibt die vereinfachte Geometrie aus `brunnen.js` sichtbar. Prüfe deshalb, ob der Modellabruf erfolgreich war.

### Kamera und Bewegung

- `walk.js` ordnet in `views` jeder Orts-ID eine Liste zu. Jedes Element hat die Form `[Titel, x, y, z, ZielX, ZielY, ZielZ, vertikalesSichtfeldInGrad, Bildschlüssel]`. Der erste Eintrag ist der Startblick.
- Die Y-Achse zeigt nach oben. Der Boden liegt in der X/Z-Ebene. Größen sind überwiegend in Metern modelliert. Der reguläre Augenpunkt liegt häufig bei 1,72 m. Der erste Blick am Ludwigsplatz lautet `['An der Fontäne', 50, 1.72, 21.9, 8, 7.8, -7, 44, 'ludwigsplatz-alt']`.
- `pose()` setzt Kamera und Hintergrundinformationen. Bei einer Canvas-Breite geteilt durch Höhe unter 0,92 überschreibt die Funktion mehrere Kamerawerte. Prüfe deshalb bei Ausschnittfehlern im Hochformat auch diese Sonderfälle. Bei `y > 3` oder `y < 0` wird eine Sonderansicht mit Rückkehr zum Startblick aktiviert.
- `obstacles` enthält manuell gepflegte Hindernisse als `[x, z, halbeBreite, halbeTiefe]`. `allowed()` begrenzt den begehbaren Bereich. `loop()` berechnet zusätzlich die Höhe im Bahnhof und am Lutherdenkmal. Verschobene Wände, Bäume, Beete und Treppen brauchen passende Kollisionsdaten.
- WASD bewegt die Kamera, die Pfeile drehen oder gehen, Q und E ändern die Neigung und Umschalt beschleunigt. Maus oder Finger drehen die Sicht. Der virtuelle Stick steuert die Bewegung. Zwei Finger verändern das Sichtfeld.

### Gemeinsame Welt und Darstellung

Dom und Marktplatz verwenden dieselbe Welt `stadt`. In `stadt.js` liegt die Marktgruppe bei `(-19, 0, -94)` und ist um 0,15 Radiant gedreht. `walk.js` rechnet die lokalen Kamerakoordinaten des Marktplatzes unmittelbar vor `render.paint()` um. Halte die beiden Transformationen bei Änderungen am Stadtgrundriss synchron. Prüfe immer beide Orte.

`atelier.js` wählt in `landscape()` den Modellbau aus. `load()` kennt für jede Welt das Zentrum und den Radius für die Beleuchtung. `batch()` vereint statische Geometrien nach Material und verrechnet deren Positionen. Separat bewegliche Teile brauchen eine eigene Behandlung außerhalb dieses Schritts. Prüfe beim Wechsel zwischen Welten, dass `release()` und `dispose()` weiterhin Ressourcen freigeben.

Der bevorzugte Renderer nutzt WebGL2. Falls der Browser keinen Kontext bereitstellt, übernimmt `licht.js` die Darstellung auf der CPU. Die Renderauflösung wird während der Bewegung abgesenkt. Beurteile Details auch nach dem Stillstand. Prüfe große Geometrieänderungen in beiden Renderpfaden, soweit verfügbar.

## 6. Einen neuen Ort aufnehmen

1. **Daten** · Kopiere in `daten.js` eine passende Struktur aus `stops`. Verwende eine eindeutige, dauerhafte ID aus Kleinbuchstaben, möglichst ohne Umlaute. Ergänze Geschichte, `intro`, Quiz, `fact`, `clue`, `greeting`, Datierung und `sources[id]`. `answer` ist der bei null beginnende Index in `choices`.
2. **Karte** · `coord` enthält die Position im heutigen Kartenbild, `old` die Position im Plan von 1878. Beide sind Bildkoordinaten. `oldPoint()` übernimmt Drehung und Skalierung. `routeTo()` leitet geografische Koordinaten aus `coord` ab. Verwende für diese Felder keine rohen GPS-Koordinaten. Prüfe die Zielposition auf beiden Karten, im Zoom und im Fußweg-Link.
3. **Vorschaubilder** · Lege `<id>-alt.jpg` und `<id>-neu.jpg` in `images/` und `mini/` sowie `<id>-alt.jpg` in `thumb/` an. Hinterlege die Bildnachweise. `focus`, `side` und optional `tall` steuern Ausschnitt und Darstellung.
4. **Chronik** · Füge bei Bedarf in `chronology` chronologisch einen Eintrag der Form `[Jahr, Titel, Orts-ID, Bildschlüssel, Beschreibung]` hinzu. Zeitleiste und abgespielte Zeitreise verwenden dieselbe Liste.
5. **3D bei ausreichenden Vorlagen** · Ergänze `records` in `bildarchiv.js`, die 3D-Ortsliste in `renderFeature()` und `places`, `views`, `obstacles` sowie `allowed()` in `walk.js`. Registriere das Modell in `atelier.js` einschließlich Import, `landscape()`, Zentrum und Radius. Prüfe den Direktlink `#3d/<id>`.
6. **Konsistenz** · Suche nach festen Anzahlen im Metatext, in `about()` und im Prüfsystem. Einige Kartenbeschriftungen nutzen positionsabhängige CSS-Selektoren wie `:nth-child()`. Verändere die Reihenfolge der Orte nur zusammen mit einer Sichtprüfung der Karte.

### Vertonung aktualisieren

Unter `dist/audio/<ortsId>.mp3` liegt je Ort die Lesung von Titel, Geschichte und Zusatzinformation (`title`, `story`, `fact`). Unter `dist/audio/zeitreise/01.mp3` bis `18.mp3` liegen die zur Chronik gehörenden Tonspuren in derselben Reihenfolge wie `chronology`, beginnend bei 01. Die Erzählung jeder Szene enthält Jahr, Thema und Beschreibung in gesprochener Form. Bei Änderungen an historischen Angaben oder Reihenfolge die betroffenen Tonspuren prüfen und passend ersetzen.

Die Aufnahmen stammen aus ElevenLabs v4 mit der deutschen Stimme Hendryk. Verwende für neue Aufnahmen nur die öffentlichen Geschichtstexte. Exportiere die fertige MP3 ohne Musik und ohne Zugangsdaten. Die Website braucht weder API-Schlüssel noch signierte Downloadlinks. `assets/rhein.mp3` läuft als eigene Musikspur. `assets/rhein-leise.mp3` ist derselbe Titel um 18 dB abgesenkt, für die Lesungen und Geräte mit fester Medienlautstärke.

### Postkarten

`paintCard()` erzeugt die Vorschau und das zu speichernde Bild auf derselben Zeichenfläche. Standard auf kleinen Bildschirmen ist 1200 × 1500, auf großen Bildschirmen 1800 × 1120. Bewahre die getrennten Flächen für Motiv, Stempel und Gruß. Wenn sich die Vorlage `zeno1` ändert, müssen auch die Ausschnitte für Papier und Poststempel überprüft werden.

## 7. Tests vor der Übergabe

`node validate.cjs` läuft aus dem Projektstamm. Das Skript prüft unter anderem die Datenreferenzen, vorhandene Bilder und Vorschaudateien, die Syntax der JavaScript-Dateien und die Anzahlen der Modelle und Blickpunkte. Zusätzlich laufen Prüfungen für GLB, Luftbilder, Bildersuche, Manifest und Icons. Die Ausgabe enthält unter anderem diese Zeilen.

```text
9 Orte, 18 Szenen, 75 Bildquellen. Alle lokalen Dateien vorhanden.
7 Modelle, 32 Blickpunkte, 25 Innenstadtansichten. Quellen und Vorschaubilder vollständig.
```

Der Test liest `views` über die Textmarken `const views=` und ` const obstacles=` aus `walk.js`. Bei einem Umbau dieser Deklarationen muss auch das Auslesen angepasst werden. Bei einem beabsichtigten Ausbau die festen Erwartungen von 7 und 32 auf die neu geprüften Werte setzen. Der Test ruft externe Links nicht ab und bewertet weder historische Richtigkeit noch die visuelle Qualität.

### Touch-Test mit Chromium

Lass den lokalen Webserver auf Port 8117 laufen. In einem zweiten Terminal kannst du den optionalen Test in einer virtuellen Python-Umgebung ausführen.

```bash
python3 -m venv .venv
.venv/bin/python -m pip install playwright
.venv/bin/python -m playwright install chromium
.venv/bin/python tests/mobile.py
.venv/bin/python tests/reading.py
.venv/bin/python tests/film.py
.venv/bin/python tests/postcard.py
```

Unter Windows verwende `py -3` und `.venv\Scripts\python.exe`. Der Test simuliert Touch-Gesten. Mit der optionalen Umgebungsvariable `CHROMIUM_PATH` lässt sich ein bereits installiertes Chromium verwenden. Für Änderungen an den Dialogen und der Navigation ist ein zusätzlicher Test auf einem echten Smartphone sinnvoll.

### Manuelle Abnahme nach betroffenen Bereichen

- [ ] **Karte** · Alle neun Orte über Pins und Bildleiste auswählen. Zwischen Heute und 1878 wechseln. Auf Überlagerungen, abgeschnittene Texte und korrekte Bildzuordnung achten.
- [ ] **Geschichten** · Ein Quiz beantworten, Vergleich und Großansicht öffnen, zurückgehen, Zeitleiste sowie Ton und Pause der Zeitreise prüfen.
- [ ] **Innenstadt** · `#innenstadt` direkt neu laden. Alle drei KI-Vergleiche mit Regler und Tasten prüfen. Original vergrößern. Zur Galerie und vom Rundgang zurückkehren.
- [ ] **3D** · Jeden geänderten Blickpunkt in Quer- und Hochformat ansehen. Modell und Quellen öffnen. Die Kamera darf nicht in einer Wand starten. Treppen, freie Durchgänge, Denkmäler und Begrenzungen abgehen. Bei der Brücke auch die Uferperspektive prüfen.
- [ ] **Bedienung** · Desktop und kleine Breiten wie 390 und 320 Pixel prüfen. Ortsauswahl, Stick und Quellenknopf müssen erreichbar bleiben. Tab, Escape, Fokus und Verhalten nach Größenänderung prüfen. Echte Gerätetests getrennt von simulierten Größen benennen.
- [ ] **Postkarte** · Mit Testtext ein PNG speichern und auf Bild, Text und Beschnitt prüfen. `navigator.share` steht nur in unterstützten Browsern zur Verfügung. Beim Test genügt die lokale Datei.
- [ ] **Technik** · Konsole und Netzwerkanfragen auf fehlende Dateien prüfen. Mehrmals rasch zwischen Orten wechseln und auf veraltete Bildtitel, Ladeanzeigen und blockierte Eingaben achten.

## 8. Übergabe und Hosting

Für ein anderes statisches Hosting ist der **Inhalt von `dist/`** das Webangebot. `index.html` muss dort auf oberster Ebene liegen. Behalte relative Pfade, Dateinamen und Groß- und Kleinschreibung bei. Der Server muss JavaScript-Module mit passendem MIME-Typ ausliefern. Die URLs verwenden Hash-Fragmente und brauchen keine eigene Route pro Ort.

Die Live-Seite aktualisiert sich über den produktiven Branch. Reiche Beiträge per Pull Request ein. Prüfe vor dem Zusammenführen `npm run build` und die geänderten Ansichten. Bei einer eigenen Kopie ersetze vor einer Veröffentlichung die Angaben im Impressum und Datenschutz, die kanonische URL und projektbezogene Links. Passe die dazugehörigen Prüfungen in `validate.cjs` an.

Halte bei der Übergabe fest, welche Dateien und Quellen sich geändert haben, was geschätzt ist und welche Tests erfolgreich waren. Aktualisiere bei Änderungen an Einrichtung oder Datenformaten auch die Anleitung.
