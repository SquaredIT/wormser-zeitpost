# Geodaten für die Wormser Zeitpost

Geprüft am 13.12.2026. Die Beispiele lassen sich ohne API-Schlüssel abrufen. Für die App nur die benötigten Ausschnitte lokal bereitstellen.

## 1. Worms von oben

[Lokalen Luftbildvergleich öffnen](luftbilder/index.html) oder `docs/luftbilder/index.html` doppelt anklicken. Die drei JPEGs im selben Ordner lassen.

Den vorhandenen Bildvergleich für Dom und Marktplatz nutzen. Die drei getesteten [Orthofotos des Landes](https://www.geoportal.rlp.de/article/Historische_Luftbilder/) zeigen denselben Ausschnitt von 500 × 500 m in `EPSG:25832`. Der WMS liefert je 1.000 × 1.000 Pixel als JPEG.

| Flugdatum | WMS-Layer | Geprüfter Download |
|---|---|---|
| 11.08.1997 | `rp_dop20_rgb_1997` | [Luftbild 1997](https://geo4.service24.rlp.de/wms/rp_hkdop20.fcgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=rp_dop20_rgb_1997&STYLES=&SRS=EPSG:25832&BBOX=453500,5497500,454000,5498000&WIDTH=1000&HEIGHT=1000&FORMAT=image/jpeg) |
| 16.06.2003 | `rp_dop20_rgb_2003` | [Luftbild 2003](https://geo4.service24.rlp.de/wms/rp_hkdop20.fcgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=rp_dop20_rgb_2003&STYLES=&SRS=EPSG:25832&BBOX=453500,5497500,454000,5498000&WIDTH=1000&HEIGHT=1000&FORMAT=image/jpeg) |
| 20.06.2025 | `rp_dop20_rgb_2025` | [Luftbild 2025](https://geo4.service24.rlp.de/wms/rp_hkdop20.fcgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=rp_dop20_rgb_2025&STYLES=&SRS=EPSG:25832&BBOX=453500,5497500,454000,5498000&WIDTH=1000&HEIGHT=1000&FORMAT=image/jpeg) |

Flugdaten über [GetFeatureInfo](https://geo4.service24.rlp.de/wms/rp_hkdop20.fcgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetFeatureInfo&X=500&Y=500&INFO_FORMAT=application/vnd.ogc.gml&QUERY_LAYERS=rp_dop20_info_1997&LAYERS=rp_dop20_rgb_1997&STYLES=&SRS=EPSG:25832&BBOX=453500,5497500,454000,5498000&WIDTH=1000&HEIGHT=1000&FORMAT=image/jpeg) je Kachel prüfen. Für 1994 und 2015 blieb die Innenstadt im Test leer.

## 2. Gelände und heutige Gebäude für Blender

Für den Ausschnitt oben reichen zwei Dateien. Beide Downloadadressen antworteten beim Test mit HTTP 200.

- [LoD2 der Innenstadt, CityGML, 92 MB](https://geobasis-rlp.de/data/geb3dlo/current/gml/LoD2_32_452_5496_2_RP.gml) liefert heutige Gebäudekörper mit [standardisierten Dachformen](https://lvermgeo.rlp.de/produktinformationen/geotopografie/3d-geodaten/3d-gebaeudemodell).
- [DGM1 der Innenstadt, GeoTIFF, 1,34 MB](https://geobasis-rlp.de/data/dgm1/current/tif/dgm1_32_453_5497_1_rp_2026.tif) liefert das Gelände im 1-m-Raster. Weitere Kacheln gibt es im GeoShop für [Gebäude](https://geoshop.rlp.de/opendata-geb3dlo.html) und [Gelände](https://geoshop.rlp.de/opendata-dgm1.html).

Beide Datensätze auf denselben Ursprung verschieben und als Maßstab für die heutige Ansicht verwenden. Den Bauzustand um 1900 separat mit historischen Vorlagen belegen.

Für Orthofotos, LoD2 und DGM1 gilt [DL-DE/BY 2.0](https://www.govdata.de/dl-de/by-2-0). [Quellenvermerk des Landes](https://lvermgeo.rlp.de/geodaten-geoshop/open-data) für 2026 bezogene, bearbeitete Daten

> ©GeoBasis-DE / LVermGeoRP 2026, dl-de/by-2-0, www.lvermgeo.rlp.de [Daten bearbeitet]

## 3. Wo stand der Gerechtigkeitsbrunnen?

Der [WFS der Landesdenkmalpflege](https://www.geoportal.rlp.de/registry/wfs/665?REQUEST=GetFeature&SERVICE=WFS&VERSION=2.0.0&TYPENAMES=gdke:edm_punkte&BBOX=8.350,49.627,8.374,49.639,CRS:84) lieferte im gewählten Innenstadtbereich 34 Punkte mit 26 verschiedenen `pgis_id`. Für Kartenhinweise nach dieser ID gruppieren. Der Layer `gdke:edm_punkte` steht laut [Datenkatalog](https://open.rlp.de/de/suchergebnisse/dataset/denkmalinformationen) unter DL-DE/BY 2.0. Die GDKE Rheinland-Pfalz separat als Quelle nennen, Datensatz und Lizenz verlinken und Bearbeitungen kennzeichnen.

Die Karte kann den früheren Standort am heutigen Siegfriedbrunnen (`79521`, ungefähr) mit dem heutigen Standort vor dem Rathaus (`79522`) verbinden. [Die Stadt](https://www.worms.de/neu-de-wAssets/docs/zukunft-gestalten/planen-und-bauen/hochbau/Brunnen-Innenstadt/Formblatt_Gerechtigkeitsbrunnen.pdf) dokumentiert die Versetzung 1908 und Rückkehr 1977. Laut [Denkmalliste, S. 13](https://gdke.rlp.de/fileadmin/gdke/Service/Worms_2024_09_10.pdf#page=13) wurde die Justitia 1908 erneuert.

## Städtische Pläne vorerst nur verlinken

Die [Stadtpläne von 1897 und 1904](https://www.worms.de/neu-de/zukunft-gestalten/planen-und-bauen/stadtvermessung/kartographie/OGC_Dienste.php) eignen sich für den Vergleich vor und nach dem Brückenbau. Die WMS-Bedingungen für [1897](https://geoportal-worms.de/ogc/wms/stadtplan-1897?service=wms&request=getcapabilities) und [1904](https://geoportal-worms.de/ogc/wms/stadtplan-1904?service=wms&request=getcapabilities) verlangen für die Weitergabe eine ausdrückliche Genehmigung der Stadt. Die vorhandene [Karte von 1878](https://commons.wikimedia.org/wiki/File:Plan_der_Stadt_Worms._Massstab._1_-_5_000_-_Gezeichnet_im_Jahre_1878_von_O._Rühl..._-_btv1b53100519t.jpg) stammt aus einem separaten, als gemeinfrei ausgewiesenen Bestand.
