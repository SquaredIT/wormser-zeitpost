import {makePeople} from './strasse.js';

// Ground plan: Gedenkblätter zur Enthüllungsfeier (1868), pp. 3–6.
// Worms erleben: granite square 12.55 m, Luther 3.50 m. The 1868 proportions
// of the lesser pedestals are scaled using 40 Rhenish feet = 12.55 m.
// +Z is the open side. The front garden and façades interpret LCCN 2002714131
// and Ferdinand Werner, Das Lutherdenkmal und die Wormser Ringanlagen, pp.149ff.
// Figures, reliefs and garden are modelled studies, not casts or surveys.
export function makeLuther(T,kit) {
 const root=new T.Group(),pi=Math.PI,pm=[-1,1],up=new T.Vector3(0,1,0),
 cube=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(1,0),
 orb=new T.IcosahedronGeometry(1,1),cyl=new T.CylinderGeometry(1,1,1,9),
 plane=new T.PlaneGeometry(1,1),mats=new Map();
 root.name='Lutherplatz · um 1900';
 let seed=1868;
 function rand(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
 const B=0x455149,P=0x657364,D=0x313933,H=0x8c8973,
 slab=0xb2a496,edge=0xc9bbab,rock=0x988b7e,base=0x887b6f,syenite=0xaea49a;
 function material(c){
  if(typeof c==='string')return kit.mat(c);
  if(c.isMaterial)return c;
  const metal=[B,P,D,H].includes(c);
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:metal?.59:.88,metalness:metal?.24:0}));
  return mats.get(c)
 }
 function put(g,o,x,y,z,r=0){o.position.set(x,y,z);o.rotation.y=r;g.add(o);return o}
 function group(g,x,y,z,r=0){return put(g,new T.Group(),x,y,z,r)}
 function box(g,c,x,y,z,w,h,d,geo=cube){
  const o=put(g,new T.Mesh(geo,material(c)),x,y,z);o.scale.set(w,h,d);return o
 }
 function ball(g,c,x,y,z,w,h=w,d=w,geo=orb){return box(g,c,x,y,z,w,h,d,geo)}
 function beam(g,c,a,b,r,t=r,seg=7){
  let v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v),l=d.length();
  let o=put(g,new T.Mesh(new T.CylinderGeometry(t,r,l,seg),material(c)),...v.addScaledVector(d,.5).toArray());
  o.quaternion.setFromUnitVectors(up,d.normalize());return o
 }
 function coin(g,c,x,y,z,r,depth=.03,n=14){
  const o=put(g,new T.Mesh(new T.CylinderGeometry(r,r,depth,n),material(c)),x,y,z);o.rotation.x=pi/2;return o
 }
 function layers(g,rows){
  for(const [a,b,size,c] of rows)box(g,c,0,(a+b)*.5,0,size,b-a,size)
 }
 // Circular and oval sections with varying hem, radii, twist and sculpted folds.
 function drape(g,c,rows,fold=.025,flutes=8,N=32){
  let vertices=[],faces=[];
  for(let j=0;j<rows.length;j++){
   let [y,w,d,z=0,x=0,ripple=1,bias=0]=rows[j];
   for(let i=0;i<N;i++){
    const a=2*pi*i/N,u=Math.cos(a),v=Math.sin(a),l=fold*ripple*(Math.sin(flutes*a+.58*y+.41)+.47*Math.cos((flutes-2)*a-y*2.35));
    vertices.push(x+(w+l)*v,y+bias*v,z+(d+l)*u);
    if(j){
     const n=j*N+i,b=j*N+(i+1)%N;
     faces.push(n-N,b-N,n,n,b-N,b)
    }
   }
  }
  for(let i=1,b=N*(rows.length-1);i<N-1;i++)faces.push(0,i+1,i,b,b+i,b+i+1);
  let geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geom.setIndex(faces);geom.computeVertexNormals();
  return put(g,new T.Mesh(geom,material(c)),0,0,0)
 }
 function plaque(g,text,x,y,z,w,h){
  const m=kit.sign(text),im=m.map?.image,ctx=im?.getContext?.('2d');
  if(ctx){
   ctx.fillStyle='#484a3f';ctx.fillRect(0,0,512,64);
   ctx.font='bold 46px serif';ctx.textAlign='center';
   ctx.fillStyle='#222820';ctx.fillText(text,257,50,497);
   ctx.fillStyle='#c2b9a2';ctx.fillText(text,256,47,497);m.map.needsUpdate=true
  }
  box(g,m,x,y,z,w,h,1,plane)
 }
 const floor=.405,L=12.55,ft=L/40,R=5.45;
 // Two approach treads followed by the main platform, then three central steps.
 layers(root,[[0,.135,L+.82,slab],[.135,.27,L+.42,edge],[.27,floor,L,slab]]);
 const deck=group(root,0,floor,0);
 for(let i=-5;i<=5;i++){
  box(deck,rock,i*1.12,.001,0,.009,.002,12.54);
  box(deck,rock,0,.001,i*1.12,12.54,.002,.009)
 }
 layers(deck,[[0,.21,5.75,rock],[.21,.42,5.06,slab],[.42,.59,4.35,rock],
  [.59,.98,3.54,base],[.98,1.04,3.49,slab],[1.04,1.085,3.4,base],[1.085,1.88,3.22,syenite],[1.88,1.97,3.38,edge],[1.97,2.025,3.45,rock],
  [2.025,2.07,1.86,D],[2.07,2.25,1.71,B],[2.25,3.04,1.63,D],[3.04,3.095,1.74,P],[3.095,3.19,1.8,D],[3.19,3.26,1.71,P],[3.26,3.32,1.56,B],
  [3.32,4.69,1.44,B],[4.69,4.73,1.56,P],[4.73,4.8,1.65,D],[4.8,4.865,1.74,P],[4.865,4.92,1.53,B],[4.92,16*ft,1.32,D]]);
 // Portrait pairs, framed relief fields and round escutcheons. Only the front
 // inscription is lettered. The portrait likenesses and heraldry are schematic.
 for(let side=0;side<4;side++){
  const g=group(deck,0,0,0,-side*pi/2);
  for(const s of pm){
   box(g,P,s*.675,4.005,.732,.054,1.368,.051);
   box(g,P,s*.78,2.655,.831,.047,.79,.04);
   if(side||s===1){
    const x=side?s*.32:0;
    coin(g,D,x,1.524,1.63,.222,.056);coin(g,H,x,1.524,1.661,.177,.024);
    ball(g,B,x,1.535,1.671,.151,.171,.035);
    box(g,D,x,1.748,1.672,.36,.03,.044)
   }
   const x=s*.316;
   coin(g,D,x,3.681,.752,.295,.052,24);coin(g,P,x,3.681,.782,.264,.031,24);
   coin(g,D,x,3.681,.801,.229,.018,24);
   const p=group(g,x,3.67,.811);
   ball(p,H,.02*s,.024,0,.105,.136,.04);
   ball(p,H,-s*.091,.033,.005,.046,.026,.025,stone);
   ball(p,P,s*.029,.107,.005,.124,.082,.046);
   ball(p,H,-.004,-.102,.003,.14,.061,.041);
  }
  for(const y of [3.354,3.998,4.65])box(g,P,0,y,.738,1.35,.032,.04);
  if(side===0){
   ['HIER STEHE ICH,','ICH KANN NICHT ANDERS,','GOTT HELFE MIR! AMEN!'].forEach((line,i)=>plaque(g,line,0,4.476-.146*i,.742,i?1.18:.82,.135))
  }else{
   for(let j=0;j<5;j++)box(g,P,0,4.543-j*.11,.728,1.14-.09*(j%3),.015,.009)
  }
  // Low relief. Raised groupings on each rectangular bronze panel.
  for(let i=-6;i<=6;i++){
   let x=i*.108,h=(i? .26+rand()*.21:.49),z=.839+rand()*.018;
   ball(g,i%2?P:B,x,2.41+h*.51,z,.077,h*.55,.039,stone);
   ball(g,i%2?H:P,x,2.433+h,z,.047,.058,.037,stone);
   beam(g,P,[x,2.34+h,z],[x+.084*Math.sign(-i),2.308+h+rand()*.134,z+.024],.027,.018,5)
  }
  for(let y of [2.327,2.96])box(g,P,0,y,.84,1.54,.024,.044);
  if(side===0)plaque(g,'BEGONNEN 1856, VOLLENDET 1868.',0,2.17,.862,1.38,.115)
 }
 function plinth(g,h){
  const q=h-1.3;
  layers(g,[[0,.105,1.56,rock],[.105,.247,1.46,slab],[.247,q-.14,1.4,base],[q-.14,q-.054,1.35,rock],[q-.054,q,1.29,edge],
    [q,h-.188,1.18,syenite],[h-.188,h-.146,1.242,rock],[h-.146,h-.083,1.312,slab],[h-.083,h-.034,1.422,edge],[h-.034,h,1.15,D]])
 }
 for(let r of [-pi/2,pi/2,pi]){
  const g=group(deck,0,0,0,r);
  for(const s of pm){
   const x=s*R*.5;
   box(g,base,x,.13,R,4.11,.26,.655);
   box(g,rock,x,.641,R,4.1,.79,.511);
   box(g,slab,x,1.044,R,4.15,.048,.55);
   for(let i=0;i<4;i++){
    const xp=x+.968*(i-1.5);
    box(g,syenite,xp,.891,R,.489,1.23,.568);
    box(g,edge,xp,1.534,R,.559,.062,.609);
    coin(g,D,xp,1.309,R-.298,.151,.042);coin(g,H,xp,1.309,R-.324,.112,.021);
    ball(g,B,xp,1.31,R-.337,.084,.093,.027,stone)
   }
  }
 }
 // Statues share proportional anatomy, with individual clothing, hand poses,
 // attributes and direction of gaze. Visitor's left = Luther's right.
 function portrait(g,y,z,kind,turn,pitch,lean=0){
  let p=group(g,0,y,z,turn);p.rotation.order='YXZ';p.rotation.x=pitch;p.rotation.z=lean;
  const beard=['Friedrich','Hus','Waldus','Wiclif','Reuchlin'].includes(kind),woman=['Augsburg','Magdeburg','Speyer'].includes(kind);
  box(p,B,0,-.021,-.021,.067,.153,.065,cyl);
  drape(p,P,[[0,.048,.047,.043],[.034,.073,.079,.023],[.108,.094,.1,.009],[.176,.091,.101],[.215,.06,.073],[.223,.022,.035]],0,0,15);
  for(const s of pm){
   ball(p,B,.087*s,.094,-.01,.021,.036,.023);
   ball(p,D,.037*s,.11,.105,.024,.009,.008,stone);
   ball(p,B,.036*s,.129,.101,.038,.014,.012,stone).rotation.z=s*.13;
   ball(p,B,.049*s,.078,.088,.035,.026,.019,stone)
  }
  ball(p,P,0,.087,.11,.016,.036,.025,stone);ball(p,D,0,.041,.096,.027,.005,.005,stone);
  if(beard)drape(p,B,[[-.073,.024,.025,.072],[-.016,.057,.058,.053],[.041,.083,.05,.058],[.079,.077,.034,.054]],.006,5,16);
  ball(p,B,0,.151,-.025,.108,.107,.128);
  for(let j=0;j<9;j++){
   let a=.9+.568*j;
   ball(p,B,Math.sin(a)*.081,.1+.032*Math.cos(a*2),Math.cos(a)*.08-.015,.039,.059,.046,stone)
  }
  if(kind==='Savonarola'){
   drape(p,B,[[-.129,.176,.163,-.071],[.096,.137,.134,-.047],[.21,.124,.136,-.018],[.253,.11,.109,.002],[.285,.035,.064,.021]],.006,7,18)
  }else if(woman){
   box(p,P,0,.194,0,.118,.053,.122,cyl);
   for(let j=0;j<8;j++)box(p,B,.1*Math.sin(j*pi/4),.233,.1*Math.cos(j*pi/4),.053,.042,.044).rotation.y=j*pi/4;
   if(kind==='Magdeburg')ball(p,B,0,.047,-.076,.125,.203,.109)
  }else if(kind!=='Luther'&&kind!=='Waldus'){
   const cap=group(p,0,.19,0,kind==='Philipp'?.4:-.12);
   cap.rotation.z=kind==='Philipp'?.22:.045;
   const w=kind==='Philipp'?.159:kind==='Hus'?.102:.124;
   box(cap,D,0,0,0,w,.039,w,cyl);
   box(cap,B,0,.044,-.008,w*.94,.065,w*.93,cyl)
  }
 }
 function gown(g,sitting,short,wide){
  if(sitting){
   box(g,D,0,.232,-.14,.453,.464,.37);
   drape(g,B,[[.045,.262,.315,.026],[.115,.254,.301,.045],[.408,.238,.296,.127],[.507,.257,.324,.126],[.579,.213,.256,.068],[.642,.174,.154,-.054],[.726,.152,.117,-.083],[.96,.237,.151,-.085],[1.022,.19,.102,-.085],[1.074,.095,.089,-.085]],.019);
   for(const s of pm)ball(g,B,s*.113,.058,.372-s*.046,.076,.067,.14)
  }else{
   for(const s of pm){
    let x=s*.137,z=-.081*s;
    ball(g,B,x,.056,z+.039,.077,.061,.164);
    beam(g,B,[x,.063,z],[x,.5,z+.02],.052,.085,10);
    beam(g,B,[x,.5,z+.02],[.103*s,.913,0],.09,.115,10)
   }
   let h=short?.65:.125;
   const cloak=drape(g,B,[[h,.309,.237,-.019,0,1,.05],[h+.11,.29,.221,-.018,0,1,.045],[.876,.226,.173,-.012],[1.065,.205,.152],[1.33,.244,.157],[1.419,.242,.14],[1.478,.125,.102],[1.514,.088,.086]],.024,12,52);
   if(wide)cloak.scale.x=1.1;
   drape(g,P,[[1.287,.279,.133,-.028],[1.411,.265,.132,-.016],[1.489,.154,.107],[1.54,.091,.087]],.012);
   for(const s of pm)beam(g,P,[s*.132,1.49,.07],[0,1.245,.164],.036,.022)
  }
 }
 function arm(g,s,elbow,hand,seated=false,sleeve=false){
  const shoulder=[s*.205,seated?.949:1.35,seated?-.081:0];
  beam(g,B,shoulder,elbow,.111,.094,10);
  ball(g,B,...shoulder,.091,.081,.099);
  ball(g,B,...elbow,.104,.099,.113);
  beam(g,P,elbow,hand,.105,.058,10);
  ball(g,P,...hand,.058,.047,.061);
  if(sleeve){
   const [x,y,z]=hand,[a,b,c]=elbow;
   drape(g,B,[[b-.29,.069,.061,c+.041,a],[b-.136,.083,.14,(c+z)/2,(a+x)/2],[b+.016,.094,.183,(c+z)/2,(a+x)/2],[y+.024,.06,.072,z-.067,x]],.013,5,18)
  }
 }
 function book(g,x,y,z,angle){
  let b=group(g,x,y,z,.18);b.rotation.z=angle;b.rotation.x=-.19;
  box(b,H,0,0,0,.302,.073,.227);
  box(b,D,-.156,0,0,.022,.106,.23);
  for(const s of pm)box(b,D,0,s*.044,0,.32,.017,.24)
 }
 const leader=group(deck,0,16*ft,0);
 leader.name='Martin Luther';leader.scale.setScalar(3.5/1.76);
 gown(leader,false,false,true);portrait(leader,1.502,0,'Luther',-.41,-.144);
 arm(leader,1,[.27,1.026,.091],[.166,1.051,.275],false,true);
 book(leader,.101,1.1,.299,.473);
 arm(leader,-1,[-.229,1.072,.107],[.008,1.119,.303],false,true);
 for(let i=0;i<4;i++)ball(leader,P,-.022+i*.018,1.128,.353,.011,.033,.014,stone);
 function corner(s,t,name){
  let a=group(deck,s*R,0,t*R);plinth(a,8*ft);
  const p=group(a,0,8*ft,0,s*(t===1?.06:-.36));
  p.name=name;p.scale.setScalar(8.5*ft/1.756);
  const phil=name==='Philipp',fred=name==='Friedrich';
  gown(p,false,phil,fred);portrait(p,1.476,0,name,fred?.11:phil?-.17:s*.12,t===1?-.118:.135);
  if(fred||phil){
   const x=fred?-.229:.077,y=fred?1.098:1.039;
   for(const s of pm)arm(p,s,[s*.255,1.069,.069],[fred&&s===1?.129:x+s*.029,y-.051*s,.237],false,fred);
   beam(p,D,[x,fred?.723:.03,.237],[x,fred?2.013:1.177,.237],.029,.017);
   box(p,P,x,fred?1.207:.916,.24,.31,.033,.055);
   if(fred){
    box(p,P,-.29,.041,.183,.095,.082,.092,cyl);
    for(let i=0;i<8;i++)ball(p,H,-.29+.082*Math.cos(i*pi/4),.09,.183+.08*Math.sin(i*pi/4),.018,.041,.018,stone)
   }
   for(let j=0;j<7;j++)ball(p,H,(j-3)*.045,1.365+.008*(j-3)**2,.16,.026,.024,.017,stone)
  }else{
   arm(p,-1,[-.239,1.031,.066],[-.083,1,.247],false,true);
   arm(p,1,[.242,1.033,.061],[.121,1.024,.231],false,true);
   book(p,.037,1.056,.28,s*.254)
  }
 }
 corner(-1,1,'Friedrich');corner(1,1,'Philipp');corner(-1,-1,'Reuchlin');corner(1,-1,'Melanchthon');
 function seated(g,kind,angle,isCity){
  const p=group(g,0,isCity?7*ft:2.025,0,angle);
  p.name=kind;p.scale.setScalar(isCity?6*ft/1.342:1.456);
  gown(p,true);
  const sad=kind==='Magdeburg',hus=kind==='Hus',sav=kind==='Savonarola';
  portrait(p,1.064,-.037,kind,sav?-.29:hus?.39:.147,sad?.57:hus?.334:sav?-.153:.048,sad?-.239:0);
  arm(p,-1,sav?[-.371,1.009,.12]:[-.238,.736,.011],sav?[-.384,1.267,.237]:[-.122,.657,.257],true);
  arm(p,1,[.238,.733,.025],[.087,sad?.588:.712,.242],true);
  if(sav)beam(p,P,[-.376,1.255,.24],[-.386,1.352,.24],.017,.009);
  if(hus){
   beam(p,P,[.079,.524,.227],[.132,1.054,.297],.014);
   box(p,P,.117,.915,.28,.234,.023,.023).rotation.z=-.095
  }
  if(kind==='Augsburg'){
   beam(p,P,[.091,.342,.473],[-.372,1.235,-.096],.012);
   for(let i=0;i<12;i++)
    ball(p,P,-.131-i*.02,.786+i*.036,.178-i*.021,.051,.097,.022,stone).rotation.z=.64+(i%2?.28:-.3)
  }
  if(kind==='Wiclif'||kind==='Waldus')book(p,.004,.677,.23,.22)
  if(kind==='Speyer')box(p,H,.012,.752,.277,.315,.251,.022).rotation.x=.364
 }
 for(const [x,z,r,name] of [[-R,0,pi/2,'Augsburg'],[R,0,-pi/2,'Magdeburg'],[0,-R,0,'Speyer']]){
  const g=group(deck,x,0,z,r);plinth(g,7*ft);coin(g,B,0,1.58,.603,.148);coin(g,H,0,1.58,.623,.107);
  seated(g,name,0,true)
 }
 for(const [s,t,name] of [[-1,1,'Savonarola'],[1,1,'Hus'],[-1,-1,'Waldus'],[1,-1,'Wiclif']]){
  const g=group(deck,s*1.259,0,t*1.259);
  layers(g,[[.59,.979,1.108,base],[.979,1.044,1.042,rock],[1.044,1.096,1.016,slab],[1.096,1.881,.954,syenite],[1.881,1.966,1.079,edge],[1.966,2.025,1.117,D]]);
  seated(g,name,s*(t>0?.69:2.36),false)
 }
 // LCCN 2002714131 shows the light villa with arched windows and a shallow
 // pediment over a circular oculus, and a taller house with a hipped roof.
 const cream=0xf6e6c9,trim=0xe6cfb2,taupe=0xbcab95,window=0x5c6366;
 const gravel=material(0xd0bda1);gravel.map=kit.mat('plaster').map;
 box(root,gravel,0,-.157,0,350,.31,375);
 box(root,'pave',0,-.036,-18.4,155,.1,6.6);
 box(root,'pave',0,-.036,34,155,.1,9.9);
 for(let z of [-14.8,-22,28.7,39.3])box(root,'stone',0,.012,z,155,.096,.682);
 function windowBay(g,x,y,w,h,arch,ped){
  let a=group(g,x,y,0);
  box(a,trim,0,h*.5,.087,w+.36,h+.27,.155);
  box(a,taupe,0,h*.5,.161,w+.12,h+.06,.106);
  box(a,window,0,h*.5,.218,w,h,.032);
  if(arch){
   coin(a,trim,0,h,.087,w/2+.18,.155,20);
   coin(a,taupe,0,h,.161,w/2+.064,.103,20);
   coin(a,window,0,h,.218,w/2,.032,20);
   for(let j=1;j<6;j++){
    const u=j*pi/6;
    beam(a,cream,[0,h,.247],[w*.5*Math.cos(u),h+w*.5*Math.sin(u),.247],.019,.019,4)
   }
  }
  for(const s of [-1,0,1])box(a,cream,s*w*.476,h*.502,.251,.061,h+.078,.04);
  for(const r of [.045,.71,.99])box(a,cream,0,h*r,.249,w,.065,.044);
  box(a,cream,0,-.076,.12,w+.495,.129,.331);
  let u=h+(arch?w*.5:0)+.268;
  box(a,cream,0,u,.102,w+.58,.132,.308);
  if(ped)for(const s of pm){
   let length=w+.65;
   box(a,cream,s*length*.25,u+.158,.157,length*.523,.099,.302).rotation.z=-s*.293
  }
 }
 function building(x,z,r,w,h,col,kind=0){
  const g=group(root,x,0,z,r);
  box(g,col,0,h*.5,-5.54,w,h,11.08);
  box(g,rock,0,.417,-5.52,w+.086,.834,11.24);
  for(let y of [1.01,4.35,h-.35,h-.129])box(g,trim,0,y,-5.52,w+.38,.172,11.54);
  box(g,cream,0,h+.047,-5.52,w+.595,.157,11.69);
  const a=.5*w+.395,d=11.97,t=Math.min(w*.28,4.43),b=2.79;
  const roof=new T.BufferGeometry();
  roof.setAttribute('position',new T.Float32BufferAttribute([
   -a,0,0,a,0,0,a-t,b,-d/2, -a,0,0,a-t,b,-d/2,-a+t,b,-d/2,
   a,0,-d,-a,0,-d,-a+t,b,-d/2, a,0,-d,-a+t,b,-d/2,a-t,b,-d/2,
   -a,0,-d,-a,0,0,-a+t,b,-d/2, a,0,0,a,0,-d,a-t,b,-d/2
  ],3));roof.computeVertexNormals();
  // Faces on hipped roof point skywards.
  put(g,new T.Mesh(roof,kit.mat(kind===3?'roof':'tile')),0,h+.119,.41);
  for(let sx of pm){
   box(g,'sand',w*sx*.243,h+2.42,-5.09,.645,3.396,.803);
   box(g,trim,w*sx*.243,h+4.167,-5.09,.813,.206,.976);
   box(g,trim,sx*(w/2-.456),h*.516,.102,.41,h-.64,.27)
  }
  const n=kind===1?9:Math.max(3,Math.round(w/2.63));
  for(let j=0;j<n;j++){
   let x=(j-(n-1)*.5)*(w-1.42)/n;
   if(j===Math.floor(n/2)){
    box(g,trim,x,1.916,.132,1.963,3.842,.249);
    box(g,'wood',x,1.76,.268,1.637,3.484,.075);
    for(const s of pm)for(let y of [.936,2.411])box(g,0x80604d,x+.381*s,y,.315,.614,1.282,.061)
   }else windowBay(g,x,1.338,1.133,2.142,kind===1,false);
   windowBay(g,x,4.84,kind===1?1.435:1.168,kind===1?2.176:2.328,kind===1,j%2===0);
   if(h>11)windowBay(g,x,8.513,1.125,1.928,false,false)
  }
  if(kind===1||kind===2){
   for(let i=0;i<w-.46;i+=.531)box(g,cream,i-w*.5+.37,h-.162,.181,.18,.26,.471);
   if(kind===1){
    const tri=new T.Shape();tri.moveTo(-3.59,0);tri.lineTo(3.59,0);tri.lineTo(0,1.469);tri.closePath();
    put(g,new T.Mesh(new T.ExtrudeGeometry(tri,{depth:.42,bevelEnabled:false}),material(cream)),0,h-.097,.088);
    for(const s of pm)box(g,trim,s*1.82,h+.623,.291,4.116,.132,.75).rotation.z=-s*.389;
    coin(g,trim,0,h+.471,.505,.415,.088,24);coin(g,window,0,h+.471,.558,.335,.043,24);
    for(const s of pm){
     box(g,trim,s*3.733,6.731,.208,.339,4.468,.318);
     box(g,cream,s*3.733,8.907,.216,.551,.244,.391)
    }
   }
  }
 }
 building(2,-24.41,0,24.49,9.575,0xefdabb,1);
 building(-18.63,-25.15,.012,16.42,11.995,0xe7d2bd,2);
 building(22.625,-25.8,-.028,14.18,8.88,0xe4c6a9);
 const facades=[0xd5b393,0xceb08e,0xd4b79e,0xead8b8,0xddbfae];
 for(let j=-4;j<=4;j++){
  if(Math.abs(j)>1)building(j*17.64+2,-25.79,0,16.32,8.841+(j%2?2.96:0),facades[j+4>4?8-(j+4):j+4],j%2?0:3);
  building(j*16.858,46.19,pi,15.95,9.17+(j%3===0?2.77:0),facades[(j+4)%5],j%3===0?3:0);
 }
 function grass(x,z,w,d){
  box(root,0x918449,x,.006,z,w,.049,d,new T.CylinderGeometry(1,1,1,46));
  box(root,0x87974a,x,.042,z,w-.122,.052,d-.148,new T.CylinderGeometry(1,1,1,46))
 }
 const leaf=[0x697f3e,0x769346,0x506c3d,0x5b763b,0x809747,0x95a255];
 function tree(x,z,h,conifer=false){
  const bark='wood';
  beam(root,bark,[x,.025,z],[x+.134,h*.662,z-.027],h*.024,h*.01);
  if(conifer){
   for(let j=0;j<7;j++){
    const y=h*(.41+j*.077),r=h*(.188-j*.0195);
    box(root,[0x435f41,0x3e593c,0x527547][j%3],x,y,z,1,1,1,new T.ConeGeometry(r,h*.311,11)).rotation.y=j*.794
   }
   return
  }
  const base=h*.689;
  for(let i=0;i<6;i++){
   let a=2*pi*i/6,l=h*(.083+rand()*.082);
   beam(root,bark,[x,h*(.291+i*.034),z],[x+l*Math.cos(a),base,z+l*Math.sin(a)],h*.011,h*.004,6)
  }
  for(let j=0;j<28;j++){
   let a=j*2.39,y=j/27,r=Math.sin(.42+2.669*y)*h*(.136+.062*rand()),w=h*(.088+rand()*.054);
   ball(root,leaf[(j+Math.floor(rand()*3))%6],x+Math.cos(a)*r,h*(.48+y*.426),z+Math.sin(a)*r,w,w*1.209,w,stone).rotation.y=a
  }
 }
 function parterre(x,z,w,d){
  box(root,0x796144,x,.078,z,w,.086,d,new T.CylinderGeometry(1,1,1,30));
  for(let j=0;j<4;j++){
   let n=46-10*j;
   for(let i=0;i<n;i++){
    let a=2*pi*i/n,dst=.9-j*.19;
    const px=x+w*Math.sin(a)*dst,pz=z+d*Math.cos(a)*dst;
    ball(root,leaf[j%3],px,.146,pz,.235,.146,.204,stone);
    ball(root,[0xf4d983,0x994b37,0xf2e5ad,0xb65440][j],px,.276,pz,.163,.096,.134,stone)
   }
  }
  for(let j=0;j<12;j++){
   const a=j*.524;
   let t=group(root,x,.169,z,a);
   ball(t,0x698052,0,.416,.367,.142,.508,.096,stone).rotation.x=.841
  }
 }
 for(const s of pm){
  grass(s*31.4,5.83,18.64,15.622);grass(s*24,-11.94,15.4,2.74);
  tree(s*13.97,-11.92,10.367);tree(s*20.36,-12.1,12.827);
  for(let j=0;j<9;j++)tree(s*(17.98+rand()*19.94),rand()*19.87-4.28,5.18+rand()*5.28,j%4===0);
  for(let j=0;j<10;j++)tree(s*(41+rand()*18.44),rand()*39.86-11.82,7.665+rand()*7.854,j%6===0);
  for(let j=0;j<76;j++){
   let a=2*pi*j/76,b=.77+rand()*.114;
   ball(root,leaf[j%6],s*(31.4+16.68*b*Math.cos(a)),.302,5.79+13.56*b*Math.sin(a),.649,.547+rand()*.411,.664,stone)
  }
  parterre(s*16.223,5.9,1.953,3.74);
  parterre(s*23.741,16.124,2.041,2.241);
  for(let z of [-7.78,15.29]){
   const bench=group(root,s*13.969,0,z,-s*pi/2);
   for(const u of pm){
    for(const v of pm)box(bench,'dark',u*.73,.253,v*.204,.064,.502,.066);
    box(bench,'dark',u*.73,.688,-.262,.065,.674,.069).rotation.x=-.131
   }
   for(let j=0;j<5;j++)box(bench,0x77583e,0,.506,.214-j*.108,2.04,.061,.099);
   for(let j=0;j<3;j++)box(bench,0x916745,0,.694+j*.121,-.272-j*.017,2.04,.097,.046).rotation.x=-.132
  }
 }
 grass(0,21,15.893,5.06);parterre(0,21.736,3.77,1.693);
 for(let j=-7;j<=7;j++)tree(j*7.47,40.758+rand()*.825,7.021+rand()*4.095,j%7===0);
 for(const [x,z,r] of [[-10.5,1.5,1.346],[10.6,10.8,-1.91],[-7.6,19.5,2.71]])
  put(root,makePeople(T,kit),x,z>16?.066:0,z,r);
 return root
}
