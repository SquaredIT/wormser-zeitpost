# Wormser Zeitpost

Wie sah Worms um 1900 aus? Auf [wormser-zeitpost.de](https://wormser-zeitpost.de/) kannst du historische Fotos mit heutigen Ansichten vergleichen, [Luftbilder](https://wormser-zeitpost.de/#luftbilder) übereinanderlegen und [durch den Marktplatz laufen](https://wormser-zeitpost.de/#3d/marktplatz).

## Lokal starten

Du brauchst Git und Python 3. Führe diese Befehle im Terminal aus und öffne dann [die Zeitpost](http://127.0.0.1:8117/).

```bash
git clone https://github.com/SquaredIT/wormser-zeitpost.git
cd wormser-zeitpost
python3 -m http.server 8117 --bind 127.0.0.1 --directory dist
```

Unter Windows kannst du `python3` durch `py -3` ersetzen. Beende den Server mit Strg+C. Der 3D-Rundgang lädt JavaScript-Module über HTTP. Die App läuft ohne Paketinstallation oder API-Schlüssel.

## Vertonung und Postkarten

Unter „Geschichte lesen“ startet „Vorlesen“ die Aufnahme des gewählten Ortes. In der Zeitreise folgt der Bildwechsel der Erzählung. Die 9 Geschichten und 18 Szenen wurden mit der deutschen KI-Stimme Hendryk in ElevenLabs v4 vertont. Die MP3-Dateien liegen in [dist/audio](dist/audio/). Die Musik „Rheinufer“ lässt sich separat ausschalten.

„Postkarte schreiben“ bietet Hoch- und Querformat. Gruß, Vorschau und PNG entstehen lokal im Browser.

## Mitmachen

**Du kennst Worms?** [Schreib uns einen Hinweis](https://github.com/SquaredIT/wormser-zeitpost/issues/new). Nenne den Ort, den ungefähren Zeitraum und möglichst einen Quellenlink. Auch Ideen, Erinnerungen und Fehlermeldungen helfen. Verlinke historische Bilder bevorzugt im Originalarchiv.

**Du möchtest etwas ändern?**

1. Klone deinen Fork oder nutze bei Schreibzugriff den Klon von oben. Wechsle mit `git switch -c mein-beitrag` auf einen eigenen Branch.
2. Bearbeite die Dateien direkt in `dist/`. Geschichten stehen in [daten.js](dist/daten.js), Bildnachweise zu den Modellen in [bildarchiv.js](dist/bildarchiv.js), Kameras in [walk.js](dist/walk.js) und 3D-Szenen in [world/](dist/world/).
3. Prüfe deine Änderung im Browser und führe im Projektordner `npm test` mit Node.js 22 oder neuer aus.
4. Erstelle einen Commit, führe `git push -u origin mein-beitrag` aus und öffne einen Pull Request gegen `master`. Ergänze bei historischen Korrekturen die Quelle und bei sichtbaren Änderungen ein Bildschirmfoto.

[Handbuch und Tests](AGENTS.md) · [Historische Quellen](docs/datenquellen.md) · [Geodaten](docs/geodaten.md) · [Brunnen in Blender bearbeiten](blender/README.md)

## Lizenz und Medien

Der eigene Programmcode steht unter der [MIT-Lizenz](LICENSE). Für [Three.js und den GLTFLoader](dist/world/LICENSE.txt) sowie die [Schriftarten](dist/fonts/) gelten die beigefügten Lizenzen. Texte, Fotos, Karten, Luftbilder, KI-Bilder, Audio, Logos und 3D-Modelldateien sind von der Code-Lizenz ausgenommen. Beachte die jeweiligen [Bildnachweise](dist/daten.js) und [Geodatenquellen](docs/geodaten.md).
