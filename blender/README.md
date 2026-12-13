# Gerechtigkeitsbrunnen

[Brunnen im Rundgang](https://wormser-zeitpost.de/#3d/marktplatz/2) · [Bearbeitbares Modell](Gerechtigkeitsbrunnen.blend)

Die Vorlage für den Zustand vor dem Umbau von 1908 sind die Fotos von Vorder- und Rückseite sowie die überlieferte Inschrift in [Der Wormsgau 12, S. 134–135](https://www.worms.de/neu-de-wAssets/docs/bildung-bieten/Stadtarchiv/Wormsgau/Der-Wormsgau-12-1976-1978/116_Bd.-12WG_-12.-Band.pdf#page=23). [Die Stadt Worms](https://www.worms.de/neu-de-wAssets/docs/zukunft-gestalten/planen-und-bauen/hochbau/Brunnen-Innenstadt/Formblatt_Gerechtigkeitsbrunnen.pdf) dokumentiert die Standortwechsel. Die Maße, Farben, Figuren und Details sind frei rekonstruiert. Der historische Pumpbrunnen hat im Modell kein späteres Zierbecken.

## Änderungen veröffentlichen

1. In Blender 4.5 die acht getrennten Objekte bearbeiten. Eine Einheit entspricht einem Meter. Die Front zeigt in Richtung −X, Z zeigt nach oben. Der Ursprung liegt auf Straßenniveau. Das Farbattribut `Stein` enthält auch die Schattierung der Vertiefungen.
2. Über **Datei → Exportieren → glTF 2.0** alle Teile als `GLB` mit aktiver Vertex-Farbe, Material, Normalen und +Y nach oben exportieren. Keine Animationen. Das Ziel ist `dist/models/gerechtigkeitsbrunnen.glb`. Die App platziert das Modell im lokalen Koordinatensystem des Marktplatzes.
3. `npm run build` prüft die Datei. Unter [localhost](http://127.0.0.1:8117/#3d/marktplatz/2) nach dem Export die Inschrift, das Gehen um den Sockel und die Ansicht auf dem Handy prüfen. Quelle und Export gemeinsam committen.

Der lokale Loader verwendet Three.js 0.180.0 und dessen GLTFLoader mit `toTrianglesDrawMode`. Der bestehende Three.js-Kern wird wiederverwendet. Lizenz unter [dist/world/LICENSE.txt](../dist/world/LICENSE.txt). Das Webmodell und die Materialien brauchen keinen externen Dienst.
