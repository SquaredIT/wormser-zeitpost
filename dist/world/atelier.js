import {makeCenter} from './innenstadt.js';
import {makeBahnhof} from './bahnhof.js';
import {makeLuther} from './luther.js';
import * as T from './three.module.min.js';
import {makeBridge} from './bridge.js';
import {makeRhine} from './rhein.js';
import {makeTown} from './stadt.js';
import {makePeople} from './strasse.js';
import {rasterizer} from './licht.js';

const palette={sand:0xc07d61,light:0xe9c8a4,roof:0x505c68,tile:0xaa563a,wood:0x593a29,glass:0x354148,dark:0x303436,brass:0xd9a044,plaster:0xe9d5b8,stone:0xb4a492,shadow:0x2d2323,copper:0x507774,pave:0xbaa995,water:0x678e95};
let seed=111;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function texture(kind,text=''){
 const c=document.createElement('canvas'),s=512;c.width=s;c.height=text?64:s;
 const g=c.getContext('2d',{willReadFrequently:true});
 const size={sand:3.7,roof:2,tile:2,pave:2.9,stone:3.8,light:5,water:15,wood:2,plaster:3}[kind];
 if(text){
  g.fillStyle='#374337';g.fillRect(0,0,s,64);g.strokeStyle='#c9a774';g.lineWidth=2;g.strokeRect(4,4,s-8,56);
  g.font='bold 50px Serif,serif';g.textAlign='center';g.fillStyle='#ffefbc';g.fillText(text,256,47,471)
 }else{
  g.fillStyle='#fff';g.fillRect(0,0,s,s);
  const pattern={sand:[6,11],light:[7,12],roof:[10,14],tile:[10,9],pave:[11,17],stone:[6,10]}[kind];
  if(pattern){
   const w=s/pattern[0],h=s/pattern[1];
   g.fillStyle=kind==='pave'?'#777':'#bbb';g.fillRect(0,0,s,s);
   for(let j=0;j<pattern[1];j++)for(let i=-1;i<pattern[0];i++){
    let shade=Math.floor(255-random()*(kind==='pave'?45:kind==='sand'?37:22)),x=(i+(j%2)*.5)*w,y=j*h;
    g.fillStyle='rgb('+shade+','+shade+','+shade+')';
    g.beginPath();g.roundRect(x+.65,y+.7,w-1.3,h-1.4,kind==='pave'?4:kind==='roof'?7:1.6);g.fill();
    g.fillStyle='#fff6';g.fillRect(x+3,y+1,w-6,1.9);
    g.fillStyle='#25211b33';g.fillRect(x+3,y+h-2,w-6,1.5);
   }
  }else if(kind==='water'||kind==='wood'){
   for(let j=0;j<4800;j++){
    g.fillStyle=random()<.5?'#4a455138':'#78848b35';
    g.fillRect(random()*s,random()*s,kind==='wood'?1:random()*34,kind==='wood'?44:random()*3);
   }
  }
  let im=g.getImageData(0,0,s,s),d=im.data;
  for(let i=0;i<d.length;i+=4){let v=(random()+random()-1)*(kind==='pave'?43:29);d[i]+=v;d[i+1]+=v;d[i+2]+=v}
  g.putImageData(im,0,0)
 }
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 t.userData={size,text};return t
}
function kitFactory(){
 const mats=new Map();
 function mat(name){
  if(!mats.has(name)){
   if(!(name in palette))throw Error('Unbekanntes Material '+name);
   let map=/^(sand|roof|tile|pave|stone|light|water|wood|plaster)$/.test(name)?texture(name):null;
   const m=new T.MeshStandardMaterial({color:palette[name],map,roughness:.98,side:T.DoubleSide});
   m.name=name;mats.set(name,m)
  }
  return mats.get(name)
 }
 function sign(text){
  if(!mats.has(text))mats.set(text,new T.MeshStandardMaterial({map:texture('sign',text),side:T.DoubleSide}));
  return mats.get(text)
 }
 return {mat,sign}
}
function noiseSky(){
 // Deterministic cloud field with a continuous seam along the azimuth.
 let c=document.createElement('canvas');c.width=2048;c.height=512;
 const g=c.getContext('2d',{willReadFrequently:true}),img=g.createImageData(2048,512);
 const table=Float32Array.from({length:65536},()=>random());
 function noise(x,y,w){
  let i=Math.floor(x),j=Math.floor(y);x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y);
  let u=(i+1)%w,v=j*256;
  return (table[v+i]*(1-x)+table[v+u]*x)*(1-y)+(table[v+256+i]*(1-x)+table[v+256+u]*x)*y
 }
 const weights=Array.from({length:6},(_,j)=>Math.pow(.53,j));
 for(let y=0;y<512;y++){
  const h=1-y/512,skyBlue=Math.pow(h,.62);
  for(let x=0;x<2048;x++){
   let f=0,k=(x+y*2048)*4;
   for(let j=0,w=8;j<weights.length;j++,w*=2)f+=noise(x*w/2048,8+w*y/2400,w)*weights[j];
   let density=Math.min(1,Math.max(0,(f-.95)*2.1))*.82*Math.min(1,h*10);
   let blue=skyBlue*(1-density),sun=Math.pow(Math.max(0,1-Math.abs(x-1440)/370),2)*(1-h)*26;
   img.data[k]=248-blue*179+sun;img.data[k+1]=233-blue*85+sun*.76+density*8;img.data[k+2]=207+blue*2+density*38+sun*.5;img.data[k+3]=255;
  }
 }
 g.putImageData(img,0,0);return c
}
// Bake static model matrices and project materials in world metres. One draw call per finish.
function batch(root){
 const bins=new Map(),output=new T.Group(),nMatrix=new T.Matrix3(),point=new T.Vector3(),normal=new T.Vector3();
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,m=o.material,count=g.index?g.index.count:g.attributes.position.count;
  let bin=bins.get(m);if(!bin){bin={objects:[],len:0};bins.set(m,bin)}
  bin.objects.push(o);bin.len+=count
 });
 for(let [m,{objects,len}] of bins){
  const pos=new Float32Array(len*3),norm=new Float32Array(len*3),tex=new Float32Array(len*2);
  let k=0;
  let size=m.map?.userData?.size||1,sign=!!m.map?.userData?.text;
  for(let o of objects){
   let g=o.geometry,idx=g.index?.array,{position,normal:ns,uv}=g.attributes;
   if(!ns){g.computeVertexNormals();ns=g.attributes.normal}
   nMatrix.getNormalMatrix(o.matrixWorld);
   for(let j=0,end=idx?.length||position.count;j<end;j++,k++){
    let v=idx?idx[j]:j;
    point.fromBufferAttribute(position,v).applyMatrix4(o.matrixWorld).toArray(pos,k*3);
    normal.fromBufferAttribute(ns,v).applyMatrix3(nMatrix).normalize().toArray(norm,k*3);
    let {x,y,z}=point,a=Math.abs(normal.x),b=Math.abs(normal.y),d=Math.abs(normal.z);
    tex[k*2]=sign?uv.getX(v):(b>a&&b>d?x:a>d?z:x)/size;
    tex[k*2+1]=sign?uv.getY(v):(b>a&&b>d?z:y)/size;
   }
  }
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(norm,3));geo.setAttribute('uv',new T.BufferAttribute(tex,2));
  m.side=T.DoubleSide;let mesh=new T.Mesh(geo,m);mesh.castShadow=m.name!=='water'&&m.name!=='pave';mesh.receiveShadow=true;output.add(mesh)
 }
 return output
}
function landscape(key,fountainGroup){
 const kit=kitFactory(),g=new T.Group();
 if(key==='bruecke'){
  g.add(makeBridge(T,kit),makeRhine(T,kit));
  let water=new T.Mesh(new T.PlaneGeometry(1850,2100),kit.mat('water'));water.rotation.x=-Math.PI/2;water.position.set(160,-16,0);g.add(water);
  for(let [x,z,r] of [[-11,4,2.7],[29,-4.2,-1.25],[118,4.55,-2.8],[263,-4.1,.1],[333,4,.6]]){
   let pair=makePeople(T,kit);pair.position.set(x,.12,z);pair.rotation.y=r;g.add(pair)
  }
 }else if(key==='stadt')g.add(makeTown(T,kit,fountainGroup));
 else if(key==='bahnhof')g.add(makeBahnhof(T,kit));
 else if(key==='luther')g.add(makeLuther(T,kit));
 else g.add(makeCenter(T,kit,key));
 return batch(g)
}
function release(scene){
 scene?.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();o.shadow?.dispose()})
}
export function atelier(canvas,redraw){
 const camera=new T.PerspectiveCamera(62,1,.075,1500),sky=noiseSky(),sunDir=new T.Vector3(-.72,1,.51).normalize();
 let renderer=null,soft=null,world=null,current='',dome=null,fountain=null;
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
 if(gl){
  renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false
 }else soft=rasterizer(canvas,sky,sunDir);
 async function detailFountain(){
  const slot=fountain;
  if(!slot||slot.pending)return;
  slot.pending=true;
  try{
   const {GLTFLoader}=await import('./GLTFLoader.js');
   if(slot!==fountain)return;
   const url=new URL('../models/gerechtigkeitsbrunnen.glb',import.meta.url);
   const {scene}=await new GLTFLoader().loadAsync(url.href);
   if(slot!==fountain||!scene?.getObjectByProperty('isMesh',true)){release(scene);slot.pending=false;return}
   scene.applyMatrix4(slot.matrix);
   scene.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});
   // The fallback shares materials with the town. Release both together on exit.
   slot.preview.visible=false;
   world.add(scene);fountain=null;
   renderer.shadowMap.needsUpdate=true;
   redraw?.()
  }catch{
   // Offline or failed import: keep the complete procedural model and retry on re-entry.
   slot.pending=false
  }
 }
 function load(id){
  const river=id==='bruecke',key=['dom','marktplatz'].includes(id)?'stadt':id;
  const [centerX,centerZ,radius]=({bruecke:[174.5,0,207],stadt:[-78,-38,152],luther:[0,0,42],bahnhof:[-5,0,76],obermarkt:[0,14,54],ludwigsplatz:[9,-5,65]})[key];
  if(current===key&&world){if(id==='marktplatz')detailFountain();return}
  release(world);world=null;current=null;fountain=null;
  const group=renderer&&key==='stadt'?new T.Group():null;
  const geo=landscape(key,group);world=new T.Scene();world.add(geo);current=key;
  if(!renderer){soft.load(geo,river,centerX,centerZ,radius);return}
  if(group){
   fountain={matrix:group.children[0].matrix,preview:batch(group)};
   world.add(fountain.preview);
   if(id==='marktplatz')detailFountain()
  }
  world.background=new T.Color(0xf6e6cc);
  world.fog=new T.FogExp2(0xf5e2c5,river?.00265:.00445);
  const tex=new T.CanvasTexture(sky);tex.colorSpace=T.SRGBColorSpace;
  dome=new T.Mesh(new T.SphereGeometry(1100,60,26,0,Math.PI*2,0,Math.PI/2),new T.MeshBasicMaterial({map:tex,fog:false,side:T.BackSide,depthWrite:false}));
  dome.renderOrder=-2;world.add(dome);
  const sun=new T.DirectionalLight(0xffe6c6,2.37);
  sun.target.position.set(centerX,0,centerZ);sun.position.copy(sun.target.position).addScaledVector(sunDir,370);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
  Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:3,far:670});
  sun.shadow.normalBias=Math.min(.09,radius*.00082);sun.shadow.bias=-.00015;sun.shadow.camera.updateProjectionMatrix();
  world.add(sun,sun.target,new T.HemisphereLight(0xf0f6ff,0xd3b9ab,1.64));renderer.shadowMap.needsUpdate=true
 }
 function paint(x,y,z,yaw,tilt,fov,moving){
  let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h||!world)return;
  camera.position.set(x,y,z);camera.rotation.set(tilt,-yaw,0,'YXZ');
  camera.fov=fov;camera.aspect=w/h;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const ratio=Math.min(moving?devicePixelRatio:Math.max(1.6,devicePixelRatio),Math.sqrt((renderer?(moving?1450000:2200000):(moving?177000:1810000))/(w*h)));
  w=Math.round(w*ratio);h=Math.round(h*ratio);
  if(renderer){
   if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
   dome.position.copy(camera.position);renderer.render(world,camera)
  }else soft.draw(camera,w,h,moving)
 }
 return {load,paint,dispose(){release(world);renderer?.dispose();world=null;soft=null;fountain=null}}
}
