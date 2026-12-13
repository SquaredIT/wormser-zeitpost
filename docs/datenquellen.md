# Datenquellen für die Wormser Zeitpost

Stand 13.12.2026

## Umgesetzt

[Worms von oben](https://wormser-zeitpost.de/#luftbilder) zeigt Dom und Markt, Bahnhof und Rheinbrücke in den Jahren 1997, 2003 und 2025. [Quellen, Kartenausschnitte, 3D-Gebäude, Gelände und Denkmalpunkte](geodaten.md) sind separat dokumentiert.

## Meine Empfehlung für die nächste Version

1. **Eine echte Karte umdrehen.** Mit einer versandten und einer unbeschriebenen Karte beginnen. Wer die Vorderseite betrachtet hat, soll direkt erkennen, was auf der Rückseite verraten wird.
2. **Vor der Ladentür.** Mit einem belegten Geschäft am Obermarkt und einem einzigen 3D-Blickpunkt testen. Erst nach erfolgreicher Zuordnung der historischen Hausnummern auf weitere Straßen ausweiten.

Die Materialien unter `docs/` sind Recherche und Vorschau. Hostinger veröffentlicht nur `dist/`.

## Postkarten umdrehen

**13 weitere Karten können eine Rückseite erhalten.** In der [Wormser Postkartensammlung auf Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Postcards_of_Worms_%28Rhineland-Palatinate%29) habe ich 16 Rückseiten aus dem Zeno-Bestand gefunden. 14 passen zu Vorderseiten in `dist/daten.js`. Die Rheinbrücke ist mit `bruecke-alt` und `zeno1` schon vollständig. Für Dom (3) und Lutherdenkmal (2) fehlen beide Seiten in der App.

Zum Einstieg eignet sich das [Lutherpförtel](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Lutherpf%C3%B6rtel_%28Zeno_Ansichtskarten%29.jpg). Besucher sehen die Handschrift auf dem Pflaster, tippen auf „Karte umdrehen“ und suchen den Poststempel. Eine geprüfte Abschrift könnte die alte Schrift erschließen. Unleserliche Stellen offenlassen, den Poststempel getrennt vom Aufnahmedatum zeigen.

| Bild-ID der Vorderseite | Rückseite auf Commons | Zeno-ID beider Seiten | Poststatus laut Commons |
|---|---|---|---|
| `lutherpfoertel` | [Lutherpförtel](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Lutherpf%C3%B6rtel_%28back%29_%28Zeno_Ansichtskarten%29.jpg) | 20000679976 | gelaufen |
| `alter-turm` | [Alter Turm](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Alter_Turm_%28back%29_%28Zeno_Ansichtskarten%29.jpg) | 20000679860 | gelaufen |
| `bild-dom4` | [Dom (4)](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Dom_%284%29_%28back%29_%28Zeno_Ansichtskarten%29.jpg) | 20000679917 | gelaufen |
| `dom-alt` | [Dom](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Dom_%28back%29_%28Zeno_Ansichtskarten%29.jpg) | 20000679887 | gelaufen |
| `bild-hafen` | [Hafen](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Hafen_%28back%29_%28Zeno_Ansichtskarten%29.jpg) | 20000679933 | gelaufen |
| `zeno2` | [Stadtansicht (2)](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Stadtansicht_%282%29_%28back%29_%28Zeno_Ansichtskarten%29.jpg) | 2000068001X | gelaufen |
| `bild-postkopf` | [Brückenkopf der Straßenbrücke](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Br%C3%BCckenkopf_der_Stra%C3%9Fenbr%C3%BCcke_%C3%BCber_den_Rhein_%28back%29_%28Zeno_Ansichtskarten%29.jpg) | 20000679879 | ungelaufen |
| `bild-dom2` | [Dom (2)](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Dom_%282%29_%28back%29_%28Zeno_Ansichtskarten%29.jpg) | 20000679895 | ungelaufen |
| `marktplatz-alt` | [Dreifaltigkeitskirche](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Dreifaltigkeitskirche_%28back%29_%28Zeno_Ansichtskarten%29.jpg) | 20000679925 | ungelaufen |
| `bild-hagen` | [Hagendenkmal](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Hagendenkmal_%28back%29_%28Zeno_Ansichtskarten%29.jpg) | 20000679941 | ungelaufen |
| `lutherzen1` | [Lutherdenkmal](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Lutherdenkmal_%28back%29_%28Zeno_Ansichtskarten%29.jpg) | 2000067995X | ungelaufen |
| `zeno0` | [Marktplatz und Dom](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Marktplatz_und_Dom_%28back%29_%28Zeno_Ansichtskarten%29.jpg) | 20000679984 | ungelaufen |
| `bild-stadt` | [Stadtansicht](https://commons.wikimedia.org/wiki/File:Worms,_Rheinland-Pfalz_-_Stadtansicht_%28back%29_%28Zeno_Ansichtskarten%29.jpg) | 20000680001 | ungelaufen |

**Prüfung und Übernahme.** Die [Commons-Schnittstelle](https://commons.wikimedia.org/w/api.php?action=help&modules=query%2Bimageinfo) liefert die Lizenzangabe über `imageinfo` und `extmetadata`. Alle 13 Rückseiten sind dort als Public Domain markiert. Die Zeno-IDs und den Poststatus habe ich über die [Dateibeschreibungen](https://commons.wikimedia.org/w/api.php?action=help&modules=query%2Brevisions) abgeglichen. „Gelaufen“ bedeutet postalisch verwendet. Vor der Veröffentlichung Stempel, persönliche Angaben und Rechte an handschriftlichen Nachrichten einzeln prüfen. Für freigegebene Motive das Original und eine kleine Vorschau lokal speichern, Quelle und Lizenz je Rückseite dokumentieren.

## Was war früher in diesem Haus?

Am [Obermarkt 22](https://www.warmaisa.de/stolpersteine/familie-blum/) eröffneten die Geschwister Blum 1897 ihr Bekleidungsgeschäft. Für den Rundgang die Einträge von 1895, 1900 und 1918 vergleichen. Beim Antippen der Markise könnten der Geschäftsname, die damalige Hausnummer und ein Link zur Fundstelle erscheinen. Die konkreten Einträge müssen noch am Scan geprüft werden.

Das [Stadtarchiv](https://www.worms.de/neu-de/bildung-bieten/Stadtarchiv/digitale-angebote/adressbuecher-digitalisate-1818-1950.php) nennt 15 online durchsuchbare Jahrgänge zwischen 1818 und 1950. [dilibri](https://www.dilibri.de/rlb/periodical/structure/478480) bietet unter anderem den [Band von 1900 als PDF, rund 116 MB](https://www.dilibri.de/download/pdf/685257.pdf). Der [Katalog](https://www.dilibri.de/rlb/periodical/titleinfo/478480) nennt CC BY-NC-SA 3.0. Für die App einzelne Sachangaben gegenlesen, in eigenen Worten wiedergeben und die Seite verlinken. Vor der Übernahme von Scans die Lizenzbedingungen klären.

## Eine Nachricht aus dem damaligen Worms

Am 1. September 1945 erschien im Mitteilungsblatt ein Aufruf zur freiwilligen Mithilfe beim Wiederaufbau. In der Zeitleiste könnte man die Meldung mit einer datierten Ansicht der zerstörten Stadt verbinden. Das [Stadtarchiv verzeichnet die Ausgabe unter Sammlung 03, Nummer 4](https://www.worms.de/neu-de/bildung-bieten/Stadtarchiv/Wormser-Zeitungen/Wormser-Zeitungen-1945-1946.php). Für andere Stationen gibt es die [Wormser Zeitung von 1914 bis 1918 als Wochen-PDFs](https://www.worms.de/neu-de/bildung-bieten/Stadtarchiv/Wormser-Zeitungen/Wormser-Zeitung-1914-1918.php). Ausgaben verlinken und Meldungen redaktionell zusammenfassen. Für die Scans ist auf den Übersichtsseiten keine offene Lizenz ausgewiesen.

## Wie hoch stand der Rhein?

An der Rheinbrücke und beim Hagendenkmal könnte eine verschiebbare Pegellatte zwei dokumentierte Tage vergleichen. Am 3. Juni 2013 waren es 708 cm, am 20. Oktober 2018 nur 2 cm. Das sind 7,06 m Unterschied am Pegel. Die Werte beschreiben weder die Wassertiefe noch die Überflutung eines bestimmten Platzes.

Die [Station Worms 23900200](https://pegelonline.wsv.de/gast/stammdaten?pegelnr=23900200) bietet Messreihen ab 2000. Für den Einstieg genügen lokale, datierte Werte. Der [aktuelle Messwert als JSON](https://pegelonline.wsv.de/webservices/rest-api/v2/stations/844a620f-f3b8-4b6b-8e3c-783ae2aa232a/W/currentmeasurement.json) ist ohne Schlüssel abrufbar. Die [WSV](https://pegelonline.wsv.de/webservice/ueberblick) stellt die vorläufigen Rohdaten unter DL-DE/Zero 2.0 bereit. Für eine Live-Anzeige später serverseitig abrufen, Zeitpunkt anzeigen und alte Werte eindeutig markieren. Keine Hochwasserwarnung daraus ableiten. Die [Pegelgeschichte der BfG](https://undine.bafg.de/rhein/pegel/rhein_pegel_worms.html) erklärt den geänderten Nullpunkt von 1938.

## Wo verlief der Rhein 1736?

Die [Karte im Hessischen Landesarchiv](https://arcinsys.hessen.de/arcinsys/detailAction?detailid=v4958745) lässt sich mit dem vorhandenen Stadtplan von 1878 und der heutigen Flusslage vergleichen. Das [Digitalisat auf Commons](https://commons.wikimedia.org/wiki/File:Karte_des_Rheingebiets_von_Rheind%C3%BCrkheim_bis_Lampertheim_mit_Worms.jpg) steht unter CC BY-SA 4.0. Urheber- und Quellenangabe, Lizenzlink, Änderungen und die Lizenz für Bearbeitungen beachten. Zunächst zwei zoombare Karten nebeneinander zeigen. Eine Überblendung erst nach Prüfung gemeinsamer Fixpunkte anbieten.

## Detailvorlagen für die 3D-Modelle

Die [Nahaufnahme der Justitia](https://commons.wikimedia.org/wiki/File:Worms,_Gerechtigkeitsbrunnen,_Justitia_-_panoramio.jpg) von Immanuel Giel vom 24. Mai 2010 steht unter [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Bei einer Bildübernahme Urheber, Quelle, Lizenz und Änderungen angeben. Die Aufnahme hilft bei der Modellierung der Figur. Für den Zustand um 1900 sind zeitgenössische Belege nötig.

Der [digitale Fotolesesaal der Stadt](https://www.worms.de/neu-de/bildung-bieten/Stadtarchiv/Digitaler-Fotolesesaal-Stadtarchiv-Worms.php) erschließt 23 Themengruppen. Signaturen passender Aufnahmen notieren und Reproduktionen gezielt bestellen. Das Archiv verlangt eine [Veröffentlichungsgenehmigung](https://www.worms.de/neu-de-wAssets/docs/bildung-bieten/Stadtarchiv/Fotoabteilung/Fotoalben/I_M-Schulen_-I-P.pdf#page=2) und untersagt die Präsentation dieser Albumfotos in sozialen Medien. Diese Bilder für die Recherche einplanen und aus dem Postkartenexport heraushalten.
