"use strict";
const airDates={1997:'11.08.1997',2003:'16.06.2003',2025:'20.06.2025'};
const airYears=['1997-2025','1997-2003','2003-2025'];
// Both layers share a 500 m square. At 2×, the point of interest sits at (36%, 28%).
const airAreas={
 innenstadt:{
  name:'Dom & Markt',site:'dom',origin:'0% 90%',
  question:'Ab wann ist links vom Dom ein Kreisverkehr zu sehen?',
  detail:'1997 treffen sich die Straßen noch an einer Kreuzung. Schon 2003 ist die runde Mittelinsel zu sehen.'
 },
 bahnhof:{
  name:'Bahnhof',site:'bahnhof',origin:'20% 82%',
  question:'Was entsteht auf der Westseite der Gleise?',
  detail:'Links der Gleise parken 1997 Autos. 2003 siehst du dort eine Baugrube, 2025 das große helle Dach.'
 },
 bruecke:{
  name:'Rheinbrücke',site:'bruecke',origin:'94% 64%',
  question:'Auf welchem Bild führt eine zweite Brücke über den Rhein?',
  detail:'1997 und 2003 siehst du nur die Brücke mit dem Turm. 2025 führt eine zweite Brücke direkt daran vorbei.'
 }
};
function airRoute(hash){
 const match=hash.match(/^#luftbilder(?:\/([a-z]+)(?:\/([0-9-]+))?)?$/);
 if(!match)return;
 const [,area='innenstadt',years=airYears[0]]=match;
 if(Object.hasOwn(airAreas,area)&&airYears.includes(years))return {area,years}
}
function airHash(area,years){
 return '#luftbilder'+(area==='innenstadt'&&years===airYears[0]?'':'/'+area)+(years===airYears[0]?'':'/'+years)
}
function showAir({area,years}){
 let {zoom=false,position=50}=history.state?.air||{};
 const areas=Object.entries(airAreas).map(([id,a])=>'<button data-area="'+id+'">'+a.name+'</button>').join('');
 const pairs=airYears.map(y=>'<button data-years="'+y+'" aria-label="'+y.replace('-',' mit ')+' vergleichen">'+y.replace('-',' ↔ ')+'</button>').join('');
 show('luftbilder','Worms von oben','<section class="air-grid">'+
  '<div class="air-tabs air-places" role="group" aria-label="Bildausschnitt">'+areas+'</div>'+
  '<div class="air-image"><div class="pair air-pair">'+
   '<div class="air-photos"></div><span class="air-scale"></span><div class="divider"><span>'+icon('left')+icon('right')+'</span></div>'+
   '<input id="swipe" type="range" min="0" max="100" value="'+position+'" aria-label="Anteil des älteren Luftbilds" aria-describedby="airHint"></div>'+
   '<div class="air-status" role="status"></div></div>'+
  '<div class="air-options"><div class="air-tabs air-years" role="group" aria-label="Jahre vergleichen">'+pairs+'</div>'+
   '<p id="airHint">Zieh die Linie übers Bild oder nutze die Pfeiltasten.</p>'+
   '<div class="air-story"><p aria-live="polite"></p><button id="airZoom" class="btn solid"></button></div>'+
   '<button class="btn line" id="airWalk"></button>'+
   '<p class="piccredit">'+link('https://www.geoportal.rlp.de/article/Historische_Luftbilder/','Amtliche Orthofotos Rheinland-Pfalz')+
   '<br>©GeoBasis-DE / LVermGeoRP 2026, '+link('https://www.govdata.de/dl-de/by-2-0','dl-de/by-2-0')+', '+
   link('https://lvermgeo.rlp.de/geodaten-geoshop/open-data','www.lvermgeo.rlp.de')+' [Daten bearbeitet]</p></div></section>');
 const pair=$('.air-pair'),photos=$('.air-photos'),status=$('.air-status'),zoomBtn=$('#airZoom'),walkBtn=$('#airWalk');
 const setPosition=bindComparison('älteres Luftbild',value=>{position=value});
 function focusDetail(){
  const place=airAreas[area];
  pair.classList.toggle('magnified',zoom);
  pair.style.setProperty('--origin',place.origin);
  $('.air-scale').textContent=zoom?'50 m':'100 m';
  $('.air-story p').textContent=zoom?place.detail:place.question;
  zoomBtn.innerHTML=zoom?icon('minus')+'Zur Übersicht':icon('search')+'Detail zeigen'
 }
 async function loadPair(){
  const place=airAreas[area],[left,right]=years.split('-');
  if(!history.state?.fromWorms){
   const index=get(place.site);
   if($('#modern').hasAttribute('src'))choose(index,false);else selected=index
  }
  $$('[data-area]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.area===area));
  $$('[data-years]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.years===years));
  walkBtn.dataset.walk=place.site;
  walkBtn.innerHTML=icon('cube')+stops[get(place.site)].name+' um 1900 in 3D';
  focusDetail();
  const layer=(year,cls)=>'<div class="'+cls+'"><img draggable="false" alt="'+place.name+' am '+airDates[year]+'" src="luftbilder/'+area+'/'+year+'.jpg"><span>'+airDates[year]+'</span></div>';
  pair.hidden=true;
  zoomBtn.disabled=true;
  status.hidden=false;status.textContent='Luftbilder werden geladen …';
  photos.innerHTML=layer(right,'air-after')+layer(left,'before');
  const images=[...photos.querySelectorAll('img')];
  try{
   await Promise.all(images.map(img=>img.decode()));
   if(!images[0].isConnected)return;
   pair.hidden=false;status.hidden=true;zoomBtn.disabled=false
  }catch{
   if(!images[0].isConnected)return;
   status.innerHTML='<p>Dieses Bildpaar ist gerade nicht verfügbar.</p>'+btn('line','Erneut laden','repeat');
   status.querySelector('button').onclick=loadPair
  }
 }
 function update(){
  history.replaceState({fromWorms:history.state?.fromWorms},'',airHash(area,years));
  if(position===0||position===100)setPosition(50);
  loadPair()
 }
 $$('[data-area]').forEach(b=>b.onclick=()=>{
  if(area===b.dataset.area)return;
  area=b.dataset.area;zoom=false;setPosition(50);update()
 });
 $$('[data-years]').forEach(b=>b.onclick=()=>{
  if(years===b.dataset.years)return;
  years=b.dataset.years;update()
 });
 zoomBtn.onclick=()=>{
  zoom=!zoom;focusDetail();
  setPosition(zoom?36:50);
  const offset=pair.getBoundingClientRect().top-$('.dialogbar').getBoundingClientRect().bottom;
  if(offset<0)panel.scrollTop+=offset-6
 };
 walkBtn.onclick=()=>history.replaceState({...history.state,air:{zoom,position}},'');
 loadPair()
}
document.addEventListener('click',e=>{
 const button=e.target.closest('#airView,[data-air]');
 if(!button)return;
 const area=button.dataset.air||(['#bahnhof','#bruecke'].includes(location.hash)?curr().id:'innenstadt');
 history.pushState({fromWorms:true},'',airHash(area,airYears[0]));
 showAir(airRoute(location.hash))
});
