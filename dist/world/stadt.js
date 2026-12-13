import {makeChurch} from './kirche.js';
import {makeDom} from './dom.js';
import {makeFountain} from './brunnen.js';
import {makeStand,makeCart,makePeople} from './strasse.js';

// Lokale Achse X entlang des Domschiffs. Maßstab 1 m. Markt als eigene
// Gruppe nach O. Rühl 1878 und den Achsen der Kirchen in der heutigen
// Stadtkarte (OpenStreetMap, OpenFreeMap). Häuser nach Ansichten um 1900,
// übrige Dachlandschaft und Straßenpersonal sind szenische Ergänzungen.
export function makeTown(T,kit,fountainGroup) {
 const root=new T.Group(),pi=Math.PI,box=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,10);
 let seed=814;
 function rnd(){return ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
 const paint=new Map(), tint=c=>typeof c==='string'?kit.mat(c):c.isMaterial?c:(paint.get(c)||paint.set(c,new T.MeshStandardMaterial({color:c})).get(c));
 function place(p,m,x,y,z,r=0){m.position.set(x,y,z);m.rotation.y=r;p.add(m);return m}
 function block(p,c,x,y,z,w,h,d,g=box){let m=place(p,new T.Mesh(g,tint(c)),x,y,z);m.scale.set(w,h,d);return m}
 const wall=[0xe8c89f,0xeab591,0xe4cc99,0xe4d2b9,0xc79974,0xe9c29f,0xd1b7a3,0xe7d7ac,0xe6b8a6,0xcabb94];
 const awn=[0x963c2b,0x446252,0x436575,0xaf7030],green=[0x405e4d,0x596040,0x504139,0x626046];
 const markt=place(root,new T.Group(),-19,0,-94,.15);
 markt.name='Straßenmarkt · um 1900';
 const roofGeo=new T.BufferGeometry();
 roofGeo.setAttribute('position',new T.Float32BufferAttribute([-.5,0,-.5,-.5,0,.5,-.5,1,0, .5,0,-.5,.5,1,0,.5,0,.5, -.5,0,-.5,-.5,1,0,.5,0,-.5, .5,0,-.5,-.5,1,0,.5,1,0, -.5,0,.5,.5,0,.5,-.5,1,0, .5,1,0,-.5,1,0,.5,0,.5],3));roofGeo.computeVertexNormals();
 function house(x,z,rot,w,i,detail=true,parent=root,style=''){
  let g=place(parent,new T.Group(),x,0,z,rot);
  const c={apotheke:[0xdbcab7,3,5.4,6],klein:[0xead8a3,2,2.4,2],rosa:[0xe6b8ad,3,3.8,2],erker:[0xbfb8ab,3,4.4,3],tuch:[0xe5c9a0,3,4.4,6],stern:[0xc79578,3,5.22,4],alt:[0xd6c6a9,3,4.1,5],wache:[0xd4c19b,1,1.79,3]}[style];
  let col=c?.[0]??wall[i%wall.length],shut=green[i%4],floors=c?.[1]??(3+(i%6===0?1:0)),h=floors*3.23+.82,rd=c?.[2]??(2.8+rnd()*2.9);
  const ap=style==='apotheke',small=style==='klein',old=style==='alt',watch=style==='wache';
  block(g,col,0,h/2,-5.5,w,h,11);
  block(g,'stone',0,.34,-5.47,w,.68,11.18);
  // Hauptwache mit drei hohen Rundbögen und flachem Walmdach:
  // Stadtarchiv Worms M08225, August Füller, Aufnahme 1907.
  if(watch){
   const H=6.28,half=w/2;
   block(g,col,0,H/2,-5.5,w,H,11);
   block(g,'stone',0,.315,-5.5,w+.21,.63,11.21);
   for(const [dy,dh,u,m] of [[-.561,.31,.16,'stone'],[-.275,.18,.37,'light'],[-.096,.18,.77,'wood']])
    block(g,m,0,H+dy,-5.5,w+2*u,dh,11+2*u);
   const triangles=[],peak=[0,H+1.79,-5.5];
   const corners=[[-half-.91,H,.91],[half+.91,H,.91],[half+.91,H,-11.91],[-half-.91,H,-11.91]];
   for(let j=0;j<4;j++)triangles.push(...corners[j],...corners[(j+1)%4],...peak);
   const hip=new T.BufferGeometry();hip.setAttribute('position',new T.Float32BufferAttribute(triangles,3));hip.computeVertexNormals();
   block(g,'roof',0,0,0,1,1,1,hip);
   for(const x of [-3.1,2.4])block(g,'stone',x,H+1,-6,.43,1.98,.44);
   for(let j=0;j<4;j++){
    const face=place(g,new T.Group(),[0,half,0,-half][j],0,[0,-5.5,-11,-5.5][j],j*pi/2);
    const span=j%2?11:w;
    for(let n=-1;n<=1;n++){
     const u=n*(span-1.08)/3,r=1.19;
     block(face,'dark',u,1.614,.121,r*2,3.21,.244);
     const arch=new T.CylinderGeometry(r,r,.228,20);
     block(face,'glass',u,3.214,.14,1,1,1,arch).rotation.x=pi/2;
     for(let v of [-1,1]){
      block(face,'wood',u+v*.54,1.717,.263,1.007,2.953,.086);
      block(face,0x89756a,u+v*.54,1.713,.319,.819,2.312,.064);
      block(face,'light',u+v*.54,1.45,.369,.72,1.12,.05);
      block(face,'wood',u+v*.54,1.709,.394,.071,2.37,.05);
      block(face,'stone',u+v*1.323,1.606,.134,.283,3.21,.297)
     }
     for(let i=0;i<13;i++){
      const a=pi*(i+.5)/13;
      block(face,'stone',u+Math.cos(a)*(r+.126),3.207+Math.sin(a)*(r+.126),.144,.25,.325,.31).rotation.z=a;
      if(i%2===0)block(face,'wood',u+Math.cos(a)*r*.5,3.207+Math.sin(a)*r*.5,.272,r,.052,.065).rotation.z=a
     }
     block(face,'wood',u,3.188,.286,2.42,.141,.15)
    }
    for(let x=-span/2+.24;x<=span/2;x+=.41)block(face,'stone',x,5.403,.105,.17,.377,.195)
   }
   block(g,kit.sign('Café'),0,4.995,.14,2.11,.495,.123);
   return
  }
  if(small){
   block(g,'tile',0,h,-5.5,11.6,rd,w+.32,roofGeo).rotation.y=pi/2;
   block(g,col,0,h,-.03,.22,rd-.07,w-.08,roofGeo).rotation.y=pi/2;
   block(g,'wood',0,h+.64,.116,1.48,.91,.077);
   block(g,'glass',0,h+.64,.164,1.26,.78,.05);
   block(g,'light',0,h+.64,.214,.074,.79,.07)
  }else if(ap||old){
   // Gebrochene Dachflächen wie auf der historischen Kartenansicht.
   const clay=old?'roof':'tile';
   block(g,clay,0,h+1.25,-5.5,w+.28,2.55,9.52);
   for(const v of [-1,1])block(g,clay,0,h+1.42,-5.5+v*5.09,w+.49,.18,3.37).rotation.x=v*1.117;
   block(g,clay,0,h+2.7,-5.5,w+.32,rd-2.7,9.04,roofGeo);
  }else block(g,i%3===0?'roof':'tile',0,h,-5.5,w+.27,rd,11.85,roofGeo);
  block(g,'light',0,h-.06,.04,w+.27,.37,.45);
  block(g,'wood',0,h+.16,0,w+.33,.15,.78);
  block(g,'sand',w*.27,h+rd-.3,-5,.74,2.7,.91);
  block(g,'light',w*.27,h+rd+1.1,-5,.9,.18,1.08);
  if(!detail)return;
  for(let f=1;f<floors;f++)block(g,'light',0,f*3.23+.65,.09,w,.17,.22);
  for(let t of [-1,1])block(g,'light',t*(w*.5-.25),h*.5,.06,.36,h,.2);
  let bay=c?.[3]??Math.max(2,Math.round(w/2.54)),wd=w/bay;
  for(let b=0;b<bay;b++){
   let x1=(b-(bay-1)*.5)*wd;
   const door=ap?b===2:old?b===2:b===0;
   const casement=ap&&!door;
   for(let f=0;f<floors;f++){
    let y=f*3.23+(f?2.36:1.55),W=f||casement?1.06:wd*.8,H=f?1.75:casement?1.94:2.48;
    block(g,f?'light':'wood',x1,y,.08,W+.22,H+.21,.16);
    block(g,'glass',x1,y,.182,W,H,.075);
    block(g,f?'light':'wood',x1,y,.24,.065,H,.055);
    block(g,f?'light':'wood',x1,y+.27,.24,W,.08,.055);
    block(g,'light',x1,y-H*.5-.11,.14,W+.37,.15,.48);
    if((casement||f)&&(wd>2.25||ap||old||style==='tuch')&&!['rosa','erker'].includes(style))for(let t of [-1,1]){
     block(g,old?0x868575:shut,x1+.817*t,y,.12,.358,H+.06,.13);
     if(c)for(let v of [-1,1])block(g,old?0xa19781:0x626046,x1+.817*t,y+.42*v,.207,.28,.66,.056);
    }
    if(f&&c){
     block(g,ap?'stone':'light',x1,y+H/2+.18,.152,1.54,.135,.301);
     block(g,'wood',x1,y-H*.18,.24,W,.051,.056);
     if(ap){
      block(g,'stone',x1,y-H/2-.54,.133,1.46,.46,.181);
      block(g,'light',x1,y-H/2-.54,.225,1.21,.323,.063);
      block(g,'stone',x1,y-H/2-.54,.278,.264,.264,.085).rotation.z=pi/4;
     }
    }
    if(!f&&door){
     block(g,'wood',x1,1,.28,W,.86,.06);
     block(g,'brass',x1+.31,1.18,.34,.09,.22,.11)
     if(ap||old){
      for(let j=0;j<(ap?5:3);j++)block(g,'stone',x1,.072+j*.135,.97-j*.142,ap?3.2:2.45,.144,1.93-j*.285);
      block(g,'wood',x1,1.78,.23,1.42,2.27,.19);
      block(g,'brass',x1+.31,1.43,.345,.065,.16,.069)
     }
    }
   }
   if((b+i)%2===0&&!small&&style!=='erker'&&style!=='tuch'){
    block(g,col,x1,h+.9,-.9,1.42,1.94,1.7);
    block(g,'glass',x1,h+1.03,-.022,.78,1.12,.11);
    block(g,'roof',x1,h+1.9,-1,2.25,.84,1.82,roofGeo).rotation.y=pi/2;
   }
  }
  if(ap){
   const u=-wd*.5;
   block(g,'wood',u,2.65,.366,1.81,.59,.133);
   block(g,kit.sign('Apotheke'),u,2.65,.451,1.77,.462,.035);
   for(let v of [-1,1])block(g,'stone',u+v*.49,3.28,.27,1.29,.19,.52).rotation.z=-v*.31;
  }else if(style==='erker'){
   block(g,col,0,9.115,.55,3.76,3.17,1.24);
   block(g,'stone',0,7.53,.61,4.12,.272,1.47);
   for(let j=-1;j<=1;j++){
    block(g,'glass',j*.72,9.012,1.19,.592,1.888,.125);
    block(g,'light',j*.72,9.27,1.28,.59,.066,.059)
   }
   block(g,'tile',0,10.655,-.11,3.22,2.88,4.45,roofGeo).rotation.y=pi/2;
   block(g,col,0,10.655,1.463,.13,2.68,4.14,roofGeo).rotation.y=pi/2;
   block(g,'glass',0,11.59,1.542,.65,1.049,.077)
  }
  const label=({stern:'Buchhandlung Stern',klein:'J. Bohlander',erker:'Mayer',gold:'C. M. Goldschmidt',marx:'W. Marx Nachf.',engel:'K. Engel',tuche:'Ewald u. Joseph',leder:'A. Bodenheim'})[style];
  if(label){
   let wide=Math.min(w-.51,small?3.799:style==='erker'?4.1:7.56),y=3.379;
   block(g,'wood',0,y,.292,wide,.798,.123);
   block(g,kit.sign(label),0,y,.382,wide-.09,.689,.077)
  }else if(!ap&&!old)block(g,i%3===0?'wood':shut,0,3.35,.17,w-.7,.657,.27);
  if(!c&&i%3===1&&!label){
   for(let n=0;n<12;n++){
    let px=(n-5.5)*(w-.9)/12,c=n%2?'plaster':awn[i%4];
    block(g,c,px,2.916,.99,(w-.9)/12,.075,1.67).rotation.x=.31;
    block(g,c,px,2.535,1.78,(w-.9)/12,.24,.07)
   }
  }
 }
 // Westliche Platzkante mit Mansardhaus, niedrigem Giebel und Erker
 // nach Wilh. Mauls Ansicht „Marktplatz und Dom“. Die Stiftsgasse und
 // die Domgasse trennen die Häuserblöcke.
 // Die Firmennamen folgen dem Adressbuch von 1900 (S. 210, 214).
 // „Apotheke“ ist aus dem Postkartenmotiv übernommen. Die Parzellenbreiten
 // und die genaue Lage der Schilder innerhalb der Straßenfront sind geschätzt.
 for(let [z,w,i,style] of [
  [55.5,12,7,'stern'],[40.4,7.2,6,'engel'],[33.6,6.4,3],[26,8.8,4,'gold'],[18.4,6.4,1,'marx'],
  [8.55,13.2,0,'apotheke'],[-4.15,4.5,1,'klein'],[-8.9,5,2,'rosa'],[-14.65,6.5,3,'erker'],[-23.75,11.7,4,'tuch'],
  [-32.2,5.2,5],[-37.2,4.8,6],[-46.4,13.6,8,'tuche']
 ]){
  house(-26,z,pi/2,w,i,true,markt,style)
 }
 // Südlich des Kirchenportals lagen ein Wohnhaus, die ehemalige Wache
 // und die Einmündung der Hagenstraße. Die „Insel“ nördlich der Kirche
 // ist seit 1891 verschwunden. Keine im 20. Jahrhundert errichteten Bauten.
 house(2.3,20,-pi/2,13.8,3,true,markt,'alt');
 house(2.1,35.6,-pi/2,10.8,4,true,markt,'wache');
 house(1.7,55,-pi/2,13.8,6,true,markt);
 for(let i=0;i<5;i++){
  house(1+i*12,-47,0,11.97,i+1,true,markt);
  house(20+i*11,41.1,pi,10.95,i+2,i<3,markt);
  house(59,-32+i*12.3,-pi/2,12.25,i+3,true,markt)
 }
 for(let i=0;i<4;i++){
  house(-26,69+i*11,pi/2,10.93,i+2,i===0,markt);
  house(-9,69+i*11,-pi/2,10.93,i+3,i===0,markt);
  house(-24,-62-i*11,pi/2,10.93,i+2,i<2,markt,i===1?'leder':'');
  house(-10,-62-i*11,-pi/2,10.93,i+3,i===0,markt)
 }
 for(let i=0;i<6;i++)house(-103+i*11,-98,0,10.87,i+3,false,markt);
 for(let c of [-1,1]){
  for(let j=0;j<13;j++)if(c>0||j<10)house(-178+j*11,c>0?76:-44,c>0?pi:0,11,j+2,false);
  for(let j=0;j<7;j++)if(c===1||j>2)house(c===1?-192:-40,-28+14*j,c===1?pi/2:-pi/2,13,j+8,false);
 }
 for(let j=0;j<10;j++)house(-177+j*12.7,69,pi,12.67,j+1,j%2===0);
 for(let j=0;j<5;j++)house(-184,-22+15*j,pi/2,14.95,j+3,j%2===1);
 block(root,'pave',-85,-.239,0,450,.46,400);
 for(let [x,z,w,d] of [[-22.6,0,6.8,92],[-.35,12.8,4.26,52.4],[15,-43,73,4],[33,-15,44,4],[54,0,4,80]]){
  block(markt,'stone',x,.04,z,w,.16,d);
  if(d>50)block(markt,'light',x+(x<-12?1:-1)*w*.5,.068,z,.23,.17,d);
 }
 block(root,'stone',-115,.04,65,136,.16,8);
 place(root,makeDom(T,kit),-111,0,-5);
 place(markt,makeChurch(T,kit),0,.125,0);
 const fountain=place(markt,makeFountain(T,kit),-6.8,0,32.4);
 // WebGL keeps the fountain separate from the baked town, in the same world pose.
 if(fountainGroup)fountainGroup.attach(fountain);
 // Plakatsäule am westlichen Rand nach der Ansicht des Verlags Maul.
 for(let [mat,y,r0,r1,h] of [['stone',.276,.67,.67,.316],['dark',1.552,.558,.558,2.31],['stone',2.76,.584,.624,.182],['roof',3.052,.681,.09,.496],['brass',3.32,.081,.026,.188]]){
  block(markt,mat,-20,y,-5,1,1,1,new T.CylinderGeometry(r1,r0,h,18))
 }
 for(let j=0;j<9;j++)for(let v=0;v<3;v++){
  const a=j*pi*2/9;
  block(markt,[0xd8bc6f,0x992d21,0xf0dfbb,0x627358][(j+v*3)%4],-20+Math.sin(a)*.557,.823+v*.677,-5+Math.cos(a)*.557,.325,.493+(j%3)*.033,.017).rotation.y=a
 }
 function tree(x,z,h,parent=root){
  block(parent,'wood',x,h*.26,z,.22,h*.54,.22,cyl);
  for(let j=0;j<13;j++){
   let r=h*(.12+rnd()*.12),ang=.55*j,rad=Math.sin(j/12*pi)*h*.19;
   block(parent,[0x777e39,0x929645,0x596636,0x9ba858,0x555f32,0x697b46][j%6],x+rad*Math.cos(ang),h*(.4+j*.042),z+rad*Math.sin(ang),r,r*1.07,r,sphere).rotation.y=ang;
  }
 }
 for(let j=0;j<12;j++){tree(-177+10*j,60+rnd()*4,7+rnd()*7);tree(-170+10*j,-35,7+rnd()*8)}
 for(let j=0;j<7;j++){if(j!==1&&j!==2&&j!==3)tree(-177,-15+j*11,8+rnd()*9);if(j>2)tree(-47,-11+j*11,8+rnd()*10)}
 for(let [x,z] of [[-164,35],[-153,30],[-89,31],[-68,26]])tree(x,z,9+rnd()*5);
 for(let x of [8,21,34])tree(x,-27,9+rnd()*3,markt);
 function lamp(x,z,parent=root){
  const piece=(c,y,h,a,b,n=8)=>block(parent,c,x,y,z,1,1,1,new T.CylinderGeometry(a,b,h,n));
  piece('dark',.42,.84,.14,.24);piece('dark',1.97,2.6,.063,.1);
  for(let y of [.5,.86,2.97,3.15])piece('brass',y,.069,.14,.14);
  piece('dark',3.3,.14,.21,.08);piece(0xffedb0,3.67,.61,.32,.182,6);piece('dark',4.13,.31,.05,.402,6);piece('brass',4.32,.19,.015,.083);
  for(let j=0;j<6;j++){const a=j*pi/3;block(parent,'dark',x+.252*Math.sin(a),3.67,z+.252*Math.cos(a),.024,.65,.028).rotation.set(-.2,a,0,'YXZ')}
 }
 for(let x of [-19.2,-2.61])for(let z of [-32,-13,15,37])lamp(x,z,markt);
 lamp(-2.8,27,markt);
 for(let x=-175;x<=-55;x+=17)lamp(x,54);
 for(let [x,z,r] of [[-21,-18,.9],[-21,-23,1.7],[-8,4,-1.7],[-77,52,-2.56]])place(x<-50?root:markt,makeStand(T,kit),x,x===-21?.12:0,z,r);
 for(let [x,z,r] of [[-17,6,-1.7],[-8,-29,1.8],[-155,49,-2.1]])place(x<-50?root:markt,makeCart(T,kit),x,0,z,r);
 for(let [x,z,r] of [[-13,5,1.9],[-18,-14,2.6],[-6,21,-1],[-23,-5,-.7],[-8,-17,.5],[-110,29,1.8],[-80,41,-2],[-138,40,-.2]])place(x<-50?root:markt,makePeople(T,kit),x,x===-23?.12:0,z,r);
 // Silhouettes beyond the squares, glimpsed above roofs and from the high viewpoints.
 block(root,0x899452,-70,-1.2,0,1800,1.9,1800);
 for(let z=-220;z<=230;z+=19)for(let x=-304;x<=185;x+=15){
  const mx=(x+19)*Math.cos(.15)-(z+94)*Math.sin(.15),mz=(x+19)*Math.sin(.15)+(z+94)*Math.cos(.15);
  if(x>-212&&x<24&&z>-70&&z<97||mx>-50&&mx<82&&mz>-127&&mz<118||mx>-114&&mx<-40&&mz>-113&&mz<-78||rnd()<.09)continue;
  const h=7+rnd()*8,w=10+rnd()*4.1,d=11+rnd()*5.6,col=wall[Math.floor(rnd()*wall.length)];
  let g=place(root,new T.Group(),x,0,z,rnd()*.13-.065);
  block(g,col,0,h*.5,0,w,h,d);
  block(g,rnd()>.28?'tile':'roof',0,h,0,w+.54,rnd()*4+3,d+.72,roofGeo);
  if(rnd()>.64)block(g,'sand',w*.24,h+3,1,.84,4.2,.88);
  if(rnd()>.73)block(g,0x838744,w*.63,rnd()*8+4,d*.51,4,5,4,sphere)
 }
 for(let [x,z] of [[109,-107],[98,90],[-172,-139],[-245,78]]){
  block(root,'light',x,11,z,6,22,6);
  block(root,'dark',x,20,z,6.1,2.1,6.1);
  block(root,'roof',x,30,z,1,1,1,new T.ConeGeometry(5,16,4)).rotation.y=pi/4;
 }
 for(let j=0;j<68;j++){
  const t=j*.093,r=380+rnd()*140;
  block(root,0x8e977f,Math.cos(t)*r-58,-6,Math.sin(t)*r,114,10+rnd()*19,102,sphere)
 }
 return root
}
