'use strict';
// Each model uses an evidence set independent of the illustrated colour plates.
const records={
 marktplatz:{year:'um 1900',art:'ki-markt',original:'zeno0',title:'Die Ladenzeile am Markt',look:'Suche die Apotheke links im Bild und die Litfaßsäule vor den Häusern.',
  known:'Die Häusergruppe „Insel“ war seit 1891 verschwunden. Vor der alten Wache stand der Gerechtigkeitsbrunnen. Links siehst du Neptun mit einem Fisch, rechts Herkules und oben Justitia. Die letzte Zeile der Inschrift nennt das Baujahr MDCCLXXVIII, also 1778. Die Stadt versetzte den Brunnen 1908 auf den Karolingerplatz. 1977 kam er zurück auf den Markt, diesmal vor das Rathaus.',
  open:'Vorder- und Rückansicht von 1907 dienten als Vorlage für den Pumpbrunnen. Seine Maße, die Gesichter und die Gewandfalten sind angenähert. Der genaue Zustand um 1900 ist ungewiss. Auch die Hausbreiten und die Lage der Ladenschilder sind geschätzt.',
  photos:['marktplatz-alt','zeno0','bild-cornel','1878'],refs:[['Brunnenfotos von 1907 und Inschrift · Der Wormsgau, Band 12, S. 134–135','https://www.worms.de/neu-de-wAssets/docs/bildung-bieten/Stadtarchiv/Wormsgau/Der-Wormsgau-12-1976-1978/116_Bd.-12WG_-12.-Band.pdf#page=23'],['Stadt Worms · Die Standorte des Brunnens','https://www.worms.de/neu-de-wAssets/docs/zukunft-gestalten/planen-und-bauen/hochbau/Brunnen-Innenstadt/Formblatt_Gerechtigkeitsbrunnen.pdf'],['Wormser Adressbuch 1900, S. 210','https://www.dilibri.de/download/pdf/684810.pdf#page=46'],['Die alte Wache, Aufnahme von 1907','https://syntropia.de/images/leseprobe-wormser-nibelungen-lexikon-worms-verlag_fl.pdf#page=2']]},
 dom:{year:'um 1900',known:'Der Westchor mit seinen fünf Seiten und dem großen Radfenster ist im Zustand vor dem Abtrag von 1901 und 1902 dargestellt. Am Südportal zeigt die Aufnahme von 1890 noch die frühere Nikolauskapelle.',
  open:'Maßwerk und Portalskulpturen sind vereinfacht. Die Beete folgen dem Stadtplan von 1878. Beim Westchor dient auch ein Foto von 1907 zum Vergleich.',
  photos:['suedwest1900','sued1890','dom-westchor','dom-geruest','bild-locdom'],refs:[['Dehio, St. Peter in Worms','https://de.dehio.org/ausstattungsobjekt/worms-dom-st-peter-eingaenge'],['ETH Zürich, Grundriss und Baugeschichte','https://ethz.ch/content/dam/ethz/special-interest/arch/idb/holzer-dam/Lehrveranstaltungen/Vorlesungen/2025_hs/baugeschichte-i/09_Romanik_II_compressed.pdf#page=100'],['Worms erleben, Der Dom',sources.dom[0]]]},
 bruecke:{year:'ab 1900',known:'Die Ernst-Ludwig-Brücke eröffnete am 26. März 1900. Zwischen den beiden Tortürmen lagen drei eiserne Fachwerkbögen. Ihre Spannweiten im Modell betragen von Worms aus 94,4 Meter, 105,6 Meter und 94,4 Meter.',
  open:'Die Abstände der Turmachsen, die Steigungen und Teile der Fassaden sind aus Bildern geschätzt. Der Dampfer zeigt typischen Verkehr auf dem Rhein.',
  photos:['bild-bridge','bild-postkopf','bruecke-alt','bild-postbridge','photo4-print'],refs:[['Stadt Worms, Der Nibelungenturm',sources.bruecke[1]],['Historische Maßtabelle der Brücken, UB Paderborn','https://digital.ub.uni-paderborn.de/download/pdf/8235333.pdf#page=31'],['Denkmal Hessen, Heft 1/2022',sources.bruecke[0]]]},
 ludwigsplatz:{year:'um 1900',art:'ki-ludwig',original:'ludwigsplatz-alt',title:'Die Einweihung 1895',look:'Auf dem Foto sieht man zwei Wasseranlagen. Entdeckst du die kleine Schale direkt unter dem Obelisken?',
  known:'Der Plan von 1894 und das Einweihungsfoto von 1895 zeigen ein großes Becken mit Fontäne vor St. Martin. Die Denkmalanlage ist nach der Angabe der Stadt 24,30 Meter hoch. Zwei Löwen flankieren den Sockel.',
  open:'Die Bepflanzung, die Höhe des Wasserstrahls und die Fassaden am Platzrand sind angenähert. Der Rundgang zeigt einen gewöhnlichen Tag nach der Einweihung.',
  photos:['ludwigsplatz-alt','ludwigsplatz-plan','gruss-worms','ludwigsplatz-neu'],refs:[['Stadtchronik, Eintrag 1895',sources.ludwigsplatz[0]],['Stadtarchiv, Entwurf von 1894',images['ludwigsplatz-plan'].url],['Stadtarchiv, Einweihung 1895',images['ludwigsplatz-alt'].url]]},
 obermarkt:{year:'um 1900',art:'ki-ober',original:'obermarkt-alt',title:'Das alte Amtsgericht',look:'Vergleiche den Dachabschluss und die Markise rechts vom Amtsgericht. Nur die Vorlage belegt, was über dem Geschäft stand.',
  known:'Das Amtsgericht hatte vor der Aufstockung von 1906 zwei Geschosse mit fünf Fensterachsen. Rechts im Foto ist der Schriftzug „Geschw. Blum“ zu erkennen. Die Schwestern führten dort ab 1897 ihr Geschäft.',
  open:'Die Platzbreite, die Seitenflügel und die Fassaden außerhalb der Aufnahme sind geschätzt. Die Plakate an der Litfaßsäule sind frei gestaltet.',
  photos:['obermarkt-alt','obermarkt-neu','obermarkt-rad'],refs:[['Amtsgericht Worms, Baugeschichte',sources.obermarkt[0]],['Warmaisa, Familie Blum',sources.obermarkt[1]],['Wormser Adressbuch 1900, S. 215','https://www.dilibri.de/download/pdf/684810.pdf#page=51']]},
 luther:{year:'um 1900',known:'Der quadratische Granitunterbau misst 12,55 Meter je Seite. Luther hält die Bibel in der linken Hand. Vier Vorreformatoren sitzen an seinem Sockel. Die zwölf Figuren folgen dem historischen Aufstellungsplan.',
  open:'Gesichtszüge, Wappen und Reliefs sind vereinfacht. Die Bebauung orientiert sich am Photochrom von 1890 bis 1900. Die spätere Stützmauer fehlt bewusst.',
  photos:['luther-alt','luther1868','luther1922','lutherdenk'],refs:[['Worms erleben, Grundriss und Figuren',sources.luther[0]],['Ferdinand Werner, Das Lutherdenkmal und die Wormser Ringanlagen','https://www.worms.de/neu-de-wAssets/docs/bildung-bieten/Stadtarchiv/Wormsgau/Der-Wormsgau-28-2010-2011/Der-Wormsgau_Band_28_2010_2011_06_Ferdinand-Werner-Das-Lutherdenkmal-und-die-Wormser-Ringanlagen.pdf']]},
 bahnhof:{year:'um 1905',known:'Zu sehen ist der Neubau von 1904, noch vor dem elektrischen Straßenbahnbetrieb. Rundbogenfenster, Fachwerkgiebel und Vordach folgen der Postkarte. Durch den Haupteingang gelangst du zu den Schaltern in der Empfangshalle.',
  open:'Wandhöhen, Farben, Bahnsteige und Häuser gegenüber sind angenähert. Bei den Innenräumen beschränkt sich der Rundgang auf die Halle. Die Wartesäle siehst du im Archiv.',
  photos:['bahnhof-alt','bild-empfang','bild-wartesaal1','bild-wartesaal2','bahnhof-neu'],refs:[['Geschichte der Stadt Worms, Bahnhof',sources.bahnhof[0]],['Stadtarchiv, Eingangshalle 1904',images['bild-empfang'].url],['Historische Ansichtskarte',images['bahnhof-alt'].url]]}
};
const townGroups=[
 ['Straßen und Plätze',['obermarkt-alt','ludwigsplatz-alt','zeno0','ludwigsplatz-plan','gruss-worms','bild-stadt','marktplatz-alt','luther-alt','bild-loc']],
 ['An der Stadtmauer',['fischerpfoertchen','lutherpfoertel','alter-turm','bild-christoffel']],
 ['Rund um den Dom',['sued1890','suedwest1900','dom-westchor','dom-geruest']],
 ['Die Innenstadt in jüngeren Fotos',['kaemmerer-nord','kaemmerer-sued','obermarkt-neu','obermarkt-rad','ludwigsplatz-neu','lutherplatz-haeuser','lutherplatz-park','marktplatz-neu']]
];
const townPictures=townGroups.flatMap(([,a])=>a);
const placePictures=s=>[s.id+'-alt',s.id+'-neu',...s.archive];
const isArchiveHash=hash=>hash==='#innenstadt'||hash==='#archiv';
const archiveState={query:'',place:'',archiv:0,innen:0};
let archiveResults=[],openModel='',plate='',plateBack='',platePosition=43;

function photoList(keys){
 return '<div class="photolist">'+keys.map(k=>'<button data-image="'+k+'"><img loading="lazy" src="'+thumb(k)+'" alt=""><span>'+images[k].title+'<small>'+images[k].date+'</small></span></button>').join('')+'</div>'
}
function searchText(text){
 return text.toLowerCase().replace(/ß/g,'ss').replace(/([aou])e/g,'$1').normalize('NFD').replace(/\p{M}/gu,'')
}
// A single picture may belong to more than one place. Keep its original date label.
const catalogue=Object.entries(images).map(([key,picture])=>{
 const places=stops.filter(s=>placePictures(s).includes(key));
 const text=searchText([picture.title,picture.date,...places.map(s=>s.name)].join(' '));
 return {key,text,places:places.map(s=>s.id),year:Number(picture.date.match(/\d{4}/)?.[0]||Infinity)}
}).sort((a,b)=>a.year-b.year);
function findPictures(query,place){
 const terms=searchText(query).trim().split(/\s+/);
 return catalogue.filter(pic=>(!place||pic.places.includes(place))&&terms.every(word=>pic.text.includes(word))).map(pic=>pic.key)
}
function archiveTabs(view){
 return '<div class="archive-tabs" role="group" aria-label="Sammlung">'+
  '<button data-collection="innen" aria-pressed="'+(view==='innen')+'">Innenstadt & KI</button>'+
  '<button data-collection="archiv" aria-pressed="'+(view==='archiv')+'">'+icon('search')+'Alle '+catalogue.length+' Bilder</button></div>'
}
function showArchive(view){
 if(view==='innen')oldTown();
 else{
  show('archiv','Wormser Bildarchiv',archiveTabs(view)+
   '<section class="atlas"><div class="archive-filter" role="search">'+
   '<label>'+icon('search')+'<input id="findPicture" type="search" aria-label="Motiv oder Jahr suchen" placeholder="Motiv oder Jahr suchen" maxlength="100"></label>'+
   '<select id="findPlace" aria-label="Bilder nach Ort filtern"><option value="">Alle Orte</option>'+
   stops.map(s=>'<option value="'+s.id+'">'+s.name+'</option>').join('')+'</select></div>'+
   '<div class="archive-count"><span role="status"></span><button class="under" id="clearSearch">Zurücksetzen</button></div>'+
   '<div id="results"></div></section>');
  const field=$('#findPicture'),place=$('#findPlace'),clear=$('#clearSearch');
  field.value=archiveState.query;place.value=archiveState.place;
  function filter(){
   archiveState.query=field.value;archiveState.place=place.value;
   archiveResults=findPictures(field.value,place.value);
   const n=archiveResults.length;
   $('.archive-count span').textContent=n===1?'1 Bild':n+' Bilder';
   clear.hidden=!field.value&&!place.value;
   $('#results').innerHTML=n?photoList(archiveResults):'<p>Kein Bild gefunden. Probiere einen anderen Suchbegriff oder wähle „Alle Orte“.</p>'
  }
  field.oninput=place.onchange=filter;
  clear.onclick=()=>{field.value=place.value='';filter();field.focus()};
  filter()
 }
 panel.scrollTop=archiveState[view]
}
function artCards(ids,back){
 return '<div class="art-cards">'+ids.map(id=>{
  const rec=records[id];return '<button data-plate="'+id+'" data-parent="'+back+'"><img src="'+thumb(rec.art)+'" alt=""><span><b>'+stops[get(id)].name+'</b><small>'+icon('compare')+'Original & KI-Bild</small></span></button>'
 }).join('')+'</div>'
}
function oldTown(){
 const places=['obermarkt','ludwigsplatz','marktplatz'];
 show('innen','Wormser Bildarchiv',archiveTabs('innen')+'<section class="atlas"><h3>Damals in Farbe</h3><p>Vergleiche drei Ansichten der Innenstadt mit ihren KI-Rekonstruktionen.</p>'+artCards(places,'innen')+'<div class="citywalk">'+places.map(id=>btn('line',stops[get(id)].name+' in 3D','cube','data-walk="'+id+'"')).join('')+'</div>'+
 btn('line air-link','Worms von oben · Luftbilder 1997 bis 2025','layers','data-air="innenstadt"')+
 townGroups.map(([title,list],i)=>'<h3>'+title+'</h3>'+photoList(list)+(i===0?'<p class="archive-links">Im Stadtarchiv findest du auch '+link('https://www.worms.de/neu-de/bildung-bieten/Stadtarchiv/fotoarchiv.php','das Schuhhaus Kiefer um 1901')+' und '+link('https://www.worms.de/neu-de-wAssets/docs/bildung-bieten/Stadtarchiv/Fotoarchiv_Worms_Faltblatt_Web.pdf#page=14','die Kämmererstraße um 1911 auf Seite 14')+'.</p>':'')).join('')+'</section>')
}
function showEvidence(id){
 openModel=id;
 let r=records[id],s=stops[get(id)];
 show('about evidence',s.name+' · '+r.year,'<section class="atlas"><h3>Was belegt ist</h3><p>'+r.known+'</p><h3>Was wir ergänzt haben</h3><p>'+r.open+' Farben und Personen sind beispielhaft.</p>'+(r.art?btn('solid','Original und KI-Bild vergleichen','compare','data-plate="'+id+'" data-parent="evidence"'):'')+'<h3>Bildvorlagen zum Vergrößern</h3>'+gallery(r.photos)+'<div class="archive-links">'+r.refs.map(([n,url])=>link(url,n)).join('')+'</div></section>');
 modal='evidence'
}
function restoreImage(id,back='',reset=true){
 const r=records[id],k=r.original;
 plate=id;plateBack=back;
 if(reset)platePosition=43;
 show('restoration',r.title,'<div class="rest-wrap"><div class="pair art-pair '+id+'"><img src="'+file(r.art)+'" alt="KI-Rekonstruktion in Farbe"><div class="before"><img src="'+file(k)+'" alt="'+images[k].title+'"></div><div class="divider"><span>'+icon('left')+icon('right')+'</span></div><input id="swipe" aria-label="Anteil des Originals" type="range" min="0" max="100" step="1" value="'+platePosition+'"></div><div class="plate-text"><span class="kicker">'+stops[get(id)].name+'</span><h3>Original und KI-Bild</h3><p>'+r.look+'</p><div class="pairbar row"><button data-mix="100">Original</button><button data-mix="50">Beide</button><button data-mix="0">KI-Bild</button></div><p>Links ist das Original, rechts die KI-Rekonstruktion. Farben, Personen und feine Details wie Schriften können abweichen.</p><button class="under" data-image="'+k+'">'+icon('fit')+'Original vergrößern</button>'+credit(k)+'</div></div>',back);
 const buttons=$$('[data-mix]');
 const setPosition=bindComparison('Original',value=>{
  platePosition=value;
  buttons.forEach(el=>el.setAttribute('aria-pressed',+el.dataset.mix===value))
 });
 buttons.forEach(el=>el.onclick=()=>setPosition(+el.dataset.mix))
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b)return;
 if(modal==='innen'||modal==='archiv')archiveState[modal]=panel.scrollTop;
 if(b.id==='cityalbum'){
  history.pushState({fromWorms:true},'','#innenstadt');
  archiveState.innen=archiveState.archiv=0;archiveState.query=archiveState.place='';
  showArchive('innen')
 }
 if(b.dataset.collection&&b.dataset.collection!==modal){
  const view=b.dataset.collection;
  history.replaceState(history.state,'',view==='innen'?'#innenstadt':'#archiv');
  showArchive(view);
  $('[data-collection="'+view+'"]').focus({preventScroll:true})
 }
 if(b.dataset.plate)restoreImage(b.dataset.plate,b.dataset.parent);
},true);
