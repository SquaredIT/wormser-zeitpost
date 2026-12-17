const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const data=vm.runInNewContext(fs.readFileSync('dist/daten.js','utf8')+';({stops,images,chronology,sources})');
function exists(p){assert.ok(fs.existsSync('dist/'+p)&&fs.statSync('dist/'+p).size>500,p)}
assert.equal(data.stops.length,new Set(data.stops.map(x=>x.id)).size);
for(let s of data.stops){
 assert.ok(data.sources[s.id]?.length);
 for(const id of [s.id+'-alt',s.id+'-neu',...s.archive])assert.ok(data.images[id]);
 if(s.choices)assert.ok(s.choices[s.answer]);exists('thumb/'+s.id+'-alt.jpg')
}
function checkAudio(file){
 exists(file);
 const audio=fs.readFileSync('dist/'+file);
 assert.ok(audio.length>10000 && (audio.toString('ascii',0,3)==='ID3' ||
  (audio[0]===0xff && (audio[1]&0xe0)===0xe0)),file+' ist keine MP3-Datei')
}
for(const {id} of data.stops)checkAudio('audio/'+id+'.mp3');
data.chronology.forEach((_,i)=>checkAudio('audio/zeitreise/'+String(i+1).padStart(2,'0')+'.mp3'));
checkAudio('assets/rhein-leise.mp3');
console.log(data.stops.length+' Lesungen und '+data.chronology.length+' Szenen mit Hintergrundmusik vorhanden.');
for(let [year,title,id,pic] of data.chronology){
 assert.ok(data.images[pic]&&data.stops.some(s=>s.id===id));assert.ok(parseInt(year.replace('um ',''),10)>1000&&title.length>5);
}
for(let [key,pic] of Object.entries(data.images)){
 assert.ok(pic.title&&pic.credit&&pic.date&&pic.license&&new URL(pic.url)&&new URL(pic.licenseUrl));
 exists((key==='1878'?'assets/':'images/')+key+'.jpg')
}
for(const f of ['index.html','app.js','style.css','assets/rhein.mp3','assets/worms.svg','assets/signet.svg'])exists(f);
for(const [,p] of fs.readFileSync('dist/style.css','utf8').matchAll(/url\((fonts\/.*?)\)/g))exists(p);
assert.ok(!fs.readFileSync('dist/index.html','utf8').includes('iframe'));
for(const name of ['impressum.html','datenschutz.html']){
 exists(name);
 assert.ok(fs.readFileSync('dist/index.html','utf8').includes('href="'+name+'"'),name);
 assert.ok(fs.readFileSync('dist/'+name,'utf8').includes('mailto:info@digiak.ai'),name);
}
console.log(data.stops.length+' Orte, '+data.chronology.length+' Szenen, '+Object.keys(data.images).length+' Bildquellen. Alle lokalen Dateien vorhanden.');
for(const k of Object.keys(data.images))exists('mini/'+k+'.jpg');
assert.ok(fs.statSync('dist/mini/1878.jpg').size<100000,'Stadtplan als kleine Vorschau liefern');
for(const f of ['zeitpost.css','walk.js','world/atelier.js','world/licht.js','world/three.module.min.js','world/three.core.min.js','world/bridge.js','world/brunnen.js','world/dom.js','world/kirche.js','world/stadt.js','world/rhein.js','world/strasse.js','world/bahnhof.js','world/luther.js','world/innenstadt.js','world/LICENSE.txt'])exists(f);
exists('world/GLTFLoader.js');
const fountain=fs.readFileSync('dist/models/gerechtigkeitsbrunnen.glb');
assert.equal(fountain.toString('ascii',0,4),'glTF');
assert.equal(fountain.readUInt32LE(4),2);
assert.equal(fountain.readUInt32LE(8),fountain.length);
const model=JSON.parse(fountain.toString('utf8',20,20+fountain.readUInt32LE(12)));
assert.ok(model.buffers.every(b=>!b.uri)&&!model.images?.some(img=>img.uri),'Der Brunnen muss ohne externe Dateien laden');
for(const name of ['Justitia','Herkules','Neptun'])assert.ok(model.nodes.some(n=>n.name?.includes(name)),name);
const parts=model.meshes.flatMap(m=>m.primitives);
assert.ok(parts.every(p=>p.attributes.COLOR_0!=null),'Steinfarben beim GLB-Export erhalten');
console.log('Gerechtigkeitsbrunnen aus Blender geprüft, '+parts.reduce((sum,p)=>sum+model.accessors[p.indices].count/3,0)+' Dreiecke.');
const w=fs.readFileSync('dist/walk.js','utf8');
const rec=vm.runInNewContext(fs.readFileSync('dist/daten.js','utf8')+';'+fs.readFileSync('dist/bildarchiv.js','utf8')+';({records,townPictures,findPictures})',{document:{addEventListener(){}}});
const views=vm.runInNewContext(w.slice(w.indexOf('const views='), w.indexOf(' const obstacles='))+';views');
const air=vm.runInNewContext(fs.readFileSync('dist/luftbilder.js','utf8')+';({airAreas,airDates,airYears,airRoute,airHash})',{document:{addEventListener(){}}});
for(const [area,place] of Object.entries(air.airAreas)){
 assert.ok(views[place.site],area);
 for(const pair of air.airYears){
  const route=air.airRoute(air.airHash(area,pair));
  assert.equal(route.area,area);
  assert.equal(route.years,pair);
  for(const year of pair.split('-')){
   assert.ok(air.airDates[year].endsWith('.'+year));
   exists('luftbilder/'+area+'/'+year+'.jpg')
  }
 }
}
assert.equal(air.airRoute('#luftbilder').area,'innenstadt');
for(const hash of ['#luftbilderx','#luftbilder/constructor','#luftbilder/dom/2025-1997','#luftbilder/bahnhof/2001-2020'])assert.equal(air.airRoute(hash),undefined);
console.log('Luftbilder, Jahrespaare, Direktlinks und zugehörige 3D-Orte geprüft.');
assert.equal(Object.keys(views).length,7);
assert.equal(Object.values(views).flat().length,32);
for (let [id,locations] of Object.entries(views)){
 const r=rec.records[id];assert(r&&data.stops.some(s=>s.id===id));
 for(const shot of locations){assert(shot.slice(1,8).every(Number.isFinite));assert(data.images[shot[8]],shot[8]);}
 for(const ref of r.photos)assert(data.images[ref],ref);
 if(r.art){assert(data.images[r.original]);for(const folder of ['mini','images'])exists(folder+'/'+r.art+'.jpg')}
 for(const [,url] of r.refs)assert.equal(new URL(url).protocol,'https:');
}
for(const k of rec.townPictures)assert(data.images[k],k);
assert.deepEqual([...rec.findPictures('')].sort(),Object.keys(data.images).sort());
for(const s of data.stops){
 const expected=[s.id+'-alt',s.id+'-neu',...s.archive];
 assert.deepEqual([...rec.findPictures('',s.id)].sort(),expected.sort(),s.name);
}
assert.deepEqual([...rec.findPictures('Bahnhof 1917')],['zeno2']);
assert.deepEqual([...rec.findPictures('1917','dom')],['zeno2']);
assert.deepEqual([...rec.findPictures('  KAEMMERERSTRASSE  ')].sort(),['kaemmerer-nord','kaemmerer-sued']);
assert.deepEqual([...rec.findPictures('Brücke 1951')],['photo4-print']);
assert.equal(rec.findPictures('Wartesaal','dom').length,0);
console.log('Bildersuche, Ortsfilter und gemeinsam genutzte Motive geprüft.');
const manifest=JSON.parse(fs.readFileSync('dist/manifest.webmanifest','utf8'));
assert.equal(manifest.display,'standalone');
assert.equal(manifest.start_url,'./');
for(const size of [192,512])assert.ok(manifest.icons.some(i=>i.sizes===size+'x'+size&&i.purpose==='any'));
for(const icon of [...manifest.icons,{src:'assets/apple-touch-icon.png',sizes:'180x180'}]){
 const png=fs.readFileSync('dist/'+icon.src);
 assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a');
 assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),icon.sizes);
}
console.log('App-Manifest und Installationsicons geprüft.');
for(const f of ['walk.js','app.js','daten.js','bildarchiv.js','luftbilder.js','sw.js',...fs.readdirSync('dist/world').filter(f=>f.endsWith('.js')).map(f=>'world/'+f)])require('node:child_process').execFileSync(process.execPath,['--check','dist/'+f]);
console.log(Object.keys(views).length+' Modelle, '+Object.values(views).flat().length+' Blickpunkte, '+rec.townPictures.length+' Innenstadtansichten. Quellen und Vorschaubilder vollständig.');
