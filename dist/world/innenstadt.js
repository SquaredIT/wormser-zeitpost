// Planzeichnungen und Bilder sind unter „Modell & Quellen“ pro Platz verlinkt.
// Lokale Koordinaten in Metern. Achse des Ludwigsplatzes entlang der Martinskirche.
import {makePeople} from './strasse.js';
export function makeCenter(T,kit,place){
 const scene=new T.Group(),pi=Math.PI,materials=new Map(),cube=new T.BoxGeometry(),oval=new T.SphereGeometry(1,10,7),leaf=new T.IcosahedronGeometry(1,0);
 let seed=501;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function mat(c){
  if(typeof c==='string')return kit.mat(c);
  if(c.isMaterial)return c;
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.93}));
  return materials.get(c);
 }
 function put(g,o,x,y,z,r=0){g.add(o);o.position.set(x,y,z);o.rotation.y=r;return o}
 function group(x,y,z,r=0,g=scene){return put(g,new T.Group(),x,y,z,r)}
 function mesh(g,m,x,y,z,w,h,d,geo=cube){let obj=put(g,new T.Mesh(geo,mat(m)),x,y,z);obj.scale.set(w,h,d);return obj}
 function round(g,m,x,y,z,w,h,d){return mesh(g,m,x,y,z,w,h,d,oval)}
 function pin(g,m,x,y,z,r,h,rt=r,n=12){return mesh(g,m,x,y,z,1,1,1,new T.CylinderGeometry(rt,r,h,n))}
 function bar(g,c,u,v,th){
  let a=new T.Vector3(...u),b=new T.Vector3(...v),mid=a.clone().lerp(b,.5);
  let o=mesh(g,c,mid.x,mid.y,mid.z,th,a.distanceTo(b),th);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());return o
 }
 function cap(g,c,x,y,z,w,h,d,hip=0){
  let v=[[-w/2,0,d/2],[w/2,0,d/2],[w/2,0,-d/2],[-w/2,0,-d/2],[-w/2+hip,h,0],[w/2-hip,h,0]];
  let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4].flatMap(i=>v[i]),3));geo.computeVertexNormals();
  return mesh(g,c,x,y,z,1,1,1,geo)
 }
 function arch(g,x,b,z,w,h,c='light',window='glass',th=.19){
  const r=w/2,y=b+h-r;
  mesh(g,window,x,(b+y)/2,z,w,y-b,.11);
  mesh(g,window,x,y,z,1,1,1,new T.CircleGeometry(r,16,0,pi));
  for(let t of [-1,1])mesh(g,c,x+t*(r+th/2),(b+y)/2,z+.015,th,y-b,.21);
  for(let i=0;i<11;i++){
   let a=(i+.5)*pi/11;
   mesh(g,c,x+(r+th/2)*Math.cos(a),y+(r+th/2)*Math.sin(a),z+.02,th,(r+th)*.29,.21).rotation.z=a
  }
  mesh(g,c,x,b-.08,z+.065,w+th*3,.16,.34);
  mesh(g,c,x,y,z+.09,w,.074,.071);mesh(g,c,x,(b+y)/2,z+.094,.066,y-b,.07);
  for(let a of [pi*.25,pi*.5,pi*.75])bar(g,c,[x,y,z+.09],[x+r*Math.cos(a),y+r*Math.sin(a),z+.09],.051)
 }
 function lamp(x,z){
  const g=group(x,0,z);
  for(let [b,h,r,t] of [[0,.22,.21,.18],[.22,.75,.14,.096],[.97,2.1,.07,.046],[3.07,.2,.08,.23],[3.82,.21,.35,.035],[4.03,.15,.046,.006]])pin(g,'dark',0,b+h/2,0,r,h,t,6);
  pin(g,0xffe6ad,0,3.54,0,.2,.55,.3,6);
  for(let n=0;n<6;n++){let a=pi*n/3;bar(g,'dark',[.202*Math.sin(a),3.27,.202*Math.cos(a)],[.302*Math.sin(a),3.82,.302*Math.cos(a)],.033)}
 }
 function tree(x,z,h,sparse=false){
  const g=group(x,0,z);pin(g,'wood',0,h*.22,0,.155,.44*h,.098);
  for(let j=0;j<10;j++){
   let a=2.4*j,l=h*(.12+rand()*.16),y=h*(.53+.31*rand()),u=Math.cos(a)*l,v=Math.sin(a)*l;
   bar(g,'wood',[0,.36*h,0],[u,y,v],.085);
   if(sparse)for(let k=-1;k<=1;k++){
    const dx=u*(1+.06*k)+Math.sin(a)*k*.69,dz=v*1.16+Math.cos(a)*k*.58,dy=y+.42+rand();
    bar(g,'wood',[u*.65,.35*(.36*h)+.65*y,v*.65],[dx,dy,dz],.045);
    for(let i=0;i<4;i++)bar(g,'wood',[dx,dy,dz],[dx+(rand()-.5)*1.6,dy+.31+rand()*.8,dz+(rand()-.5)*1.6],.018)
   }
   else mesh(g,[0x747c37,0x939341,0x4c6038,0x809447][j%4],u*.65,y,v*.65,l*.88,l*1.12,l*.92,leaf)
  }
  for(let k of [-1,1])mesh(g,'dark',k*.31,.73,0,.05,1.46,.05);
  for(let k of [.48,1.28])pin(g,'dark',0,k,0,.36,.065)
 }
 const coats=[0xe7d2ab,0xd7bdaa,0xe5c696,0xe1b699,0xefe1c8,0xceac8b];
 function house(x,z,r,w,h,i,shops=false){
  const g=group(x,0,z,r),color=coats[i%coats.length],roof=i%4?'tile':'roof',n=Math.round(w/2.84);
  mesh(g,color,0,h/2,-5,w,h,10);
  cap(g,roof,0,h,-5,w+.44,3.9,10.83,i%3===0?2.55:0);
  mesh(g,'stone',0,.33,.06,w,.66,.23);
  mesh(g,'light',0,h-.19,.06,w+.34,.35,.46);
  mesh(g,'wood',0,h+.016,.06,w+.5,.12,.8);
  mesh(g,'sand',w*.27,h+3,-4,.64,3.62,.79);mesh(g,'light',w*.27,h+4.9,-4,.85,.23,1.04);
  const fl=h>10?3:2;
  for(let a=0;a<fl;a++){
   let y=(a+.51)*h/fl;
   for(let j=0;j<n;j++){
    const u=((j+.5)/n-.5)*w,shop=!a&&shops,door=!a&&j===0;
    let W=shop?w/n-.25:1.2,H=shop||door?2.65:1.86,Y=shop||door?1.54:y;
    mesh(g,'light',u,Y,.11,W+.26,H+.29,.18);
    mesh(g,door?'wood':'glass',u,Y,.23,W,H,.078);
    mesh(g,'light',u,Y+.36,.28,W,.09,.07);
    mesh(g,door?'wood':'light',u,Y,.28,.075,H,.07);
    mesh(g,'light',u,Y-H/2-.095,.16,W+.44,.15,.45);
    if(!shop&&!door&&i%3===2)for(let s of [-1,1])mesh(g,0x49574c,u+s*.966,Y,.155,.47,H,.14);
    if(a===fl-1&&j%2===0){
     mesh(g,color,u,h+.75,-1.62,1.32,1.65,2.68);
     mesh(g,'glass',u,h+.8,-.25,.78,.96,.08);
     cap(g,roof,u,h+1.5,-1.62,3.11,.8,1.76).rotation.y=pi/2
    }
   }
   if(a)mesh(g,'light',0,(a*h/fl)-.08,.12,w,.16,.26)
  }
  if(shops){mesh(g,'wood',0,3.26,.15,w-.36,.52,.32);
   if(i%3===1){mesh(g,'plaster',0,2.88,1.12,w*.86,.09,2.17).rotation.x=.26;
    mesh(g,'plaster',0,2.49,2.14,w*.86,.27,.11)}
  }
 }
 function row(x,z,r,n,w,shops=false){
  for(let i=0;i<n;i++)house(x+i*w*Math.cos(r),z-i*w*Math.sin(r),r,w-.04,i%4===0?8.2:10.85+rand()*2.2,i+1,shops)
 }
 function people(positions){for(const [x,z,r] of positions)put(scene,makePeople(T,kit),x,0,z,r)}
 // St. Martin with its pre-1945 onion cap and lantern, after the 1895 photograph.
 function martin(){
  let g=group(-18.5,0,-25.5);
  mesh(g,'sand',24,5.9,-10,48,11.8,9.7);mesh(g,'sand',24,3.3,-2.62,48,6.6,5.24);
  mesh(g,'stone',24,.66,-.22,48,1.32,.56);
  cap(g,'roof',24,11.8,-10,48.73,3.82,10.56);
  mesh(g,'roof',24,7.53,-2.48,48.32,.26,6.18).rotation.x=.38;
  mesh(g,'light',24,11.66,-5.06,48,.23,.42);
  for(let j=0;j<14;j++){
   let x=8.3+j*2.88;
   arch(g,x,8.85,-5.1,1.33,2.27,'sand','shadow',.14);
   if(j%2===0)mesh(g,'sand',x-1.42,9.92,-5,.27,3.54,.41);
   if(j===2){arch(g,x,.3,.08,2.36,4.96,'sand','wood',.37);mesh(g,'stone',x,.13,.33,3.78,.26,1);continue}
   arch(g,x,2.85,.05,1.08,2.09,'sand','glass',.16);
  }
  for(let x=6.9;x<48;x+=5.76)mesh(g,'sand',x,3.28,.085,.38,6.56,.36);
  mesh(g,'sand',3.3,5.83,-5.38,6.6,11.66,11);
  cap(g,'roof',3.3,11.66,-5.12,11.87,3.43,7.04).rotation.y=pi/2;
  for(let x of [1.8,4.8])arch(g,x,7.7,.17,1.04,2.46,'light','shadow',.21);
  arch(g,3.3,.32,.2,2.55,4.72,'light','wood',.3);
  round(g,'light',3.3,12.76,.18,.55,.55,.1);round(g,'glass',3.3,12.76,.25,.37,.37,.08);
  const t=group(3.3,0,-10,0,g);
  mesh(t,'sand',0,9.65,0,7.93,19.3,7.93);
  for(let y of [13.7,18.86,19.3])mesh(t,'light',0,y,0,8.27,.26,8.27);
  for(let i=0;i<4;i++){let f=group(0,0,0,i*pi/2,t);
   for(let x of [-2.43,-1.03,1.03,2.43])arch(f,x,14.62,3.99,1.14,3.29,'sand','shadow',.12);
   for(let x of [-3.71,0,3.71])mesh(f,'sand',x,16.3,4.05,.32,5.36,.41)
  }
  for(let [y,h,r,u] of [[19.44,.36,5.95,5.18],[19.8,1.1,5.18,4.98],[20.9,1,4.98,5.1],[21.9,.76,5.1,4.7],[22.66,.86,4.7,3.35],[23.52,.47,3.35,2.98],[23.99,2.62,2.86,2.64],[26.61,.39,3.58,2.78],[27,.87,2.78,2.99],[27.87,1.16,2.99,2.39],[29.03,.73,2.39,1.48],[29.76,1.76,1.29,1.29],[31.52,.32,1.68,1.18],[31.84,.99,1.18,1.51],[32.83,.77,1.51,.89],[33.6,.65,.89,.14]])
   pin(t,y===29.76?'shadow':'roof',0,y+h/2,0,r,h,u,8).rotation.y=pi/8;
  for(let j=0;j<8;j++)pin(t,'light',1.31*Math.sin(j*pi/4),30.64,1.31*Math.cos(j*pi/4),.15,1.76);
  pin(t,'dark',0,35.65,0,.065,3.16);round(t,'brass',0,34.67,0,.31,.43,.31);mesh(t,'dark',0,36.1,0,1.35,.105,.1)
 }
 function lion(g,x){
  const p=group(x,2.23,-.14,0,g);
  round(p,'stone',0,.57,-.2,.51,.66,.82);round(p,'stone',0,.99,.15,.47,.89,.45);
  round(p,'stone',0,1.71,.33,.55,.61,.53);
  for(let i=0;i<12;i++){let a=i*pi/6;round(p,'stone',.42*Math.cos(a),1.68+.46*Math.sin(a),.58,.15,.2,.18)}
  for(let s of [-1,1]){
   round(p,'light',s*.28,.51,.52,.133,.53,.143);round(p,'stone',s*.28,.11,.73,.19,.12,.26);
   round(p,'stone',s*.34,2.14,.54,.11,.136,.11);round(p,'dark',s*.167,1.91,.824,.044,.032,.03);
   round(p,'light',s*.11,1.59,.85,.17,.13,.159)
  }
  round(p,'shadow',0,1.72,.963,.103,.08,.063)
 }
 function monument(){
  const g=group(0,0,0,pi/2);
  for(let j=0;j<7;j++)mesh(g,'stone',0,j*.16+.08,-3.84,10.4-j*.4,.168,10.4-j*.29);
  for(let s of [-1,1]){
   for(let i=0;i<8;i++){let a=s*(pi*.32+i*.071);mesh(g,'stone',6.9*Math.sin(a),.08+i*.083,6.9*Math.cos(a),.58,.16+i*.166,3.5).rotation.y=a}
   mesh(g,'stone',s*3.47,1.08,-.28,1.95,2.16,3.36);mesh(g,'light',s*3.47,2.15,-.28,2.14,.22,3.45);lion(g,s*3.47)
  }
  // 24.30 m overall according to the city's chronology.
  for(let [h,y,w,t] of [[1.82,.91,6.1,6.1],[.51,2.075,5.74,4.98],[1.13,2.895,4.88,4.47],[.23,3.575,4.92,4.73],[2.12,4.75,4.1,4.1],[.34,5.98,4.73,4.73],[.68,6.49,4.43,3.89],[.24,6.95,4.34,4.34],[16.29,15.215,3.4,1.38],[.94,23.83,1.38,.001]]){
   pin(g,h>7?'stone':0xc6b7a0,0,y,0,w/Math.SQRT2,h,t/Math.SQRT2,4).rotation.y=pi/4
  }
  for(let i=0;i<4;i++){
   let u=group(0,0,0,i*pi/2,g);
   for(let k=-7;k<=7;k++)mesh(u,'light',k*.281,6.16,2.177,.11,.31,.1);
   for(let y=8.4;y<22.5;y+=1.51){let d=1.7-(y-7.07)*1.01/16.29;mesh(u,0x887968,0,y,d,2*d,.025,.014)}
  }
  round(g,'brass',0,8.8,1.62,.86,1.13,.205);round(g,0x426159,0,8.8,1.7,.74,.98,.17);
  round(g,0x6a8c7d,0,9,1.886,.345,.406,.086);round(g,0x6a8c7d,0,8.41,1.886,.48,.285,.086);
  for(let k=0;k<24;k++){let a=k*pi/12;round(g,'light',Math.sin(a)*1.02,8.8+1.29*Math.cos(a),1.715,.12,.174,.1).rotation.z=-a}
  mesh(g,kit.sign('LUDWIG IV.'),0,5.02,2.067,2.9,.389,.038);
  for(let i=0;i<3;i++)mesh(g,0x8c7b65,0,4.61-i*.27,2.065,2.8-i*.3,.053,.04);
  round(g,'stone',0,2.46,2.83,.84,.83,.49);round(g,'dark',0,2.23,3.24,.19,.16,.06);
  pin(g,'light',0,1.49,3.26,1.05,.59,1.79,22);
  pin(g,'water',0,1.792,3.26,1.69,.035,1.69,22);
  pin(g,0xb6d4ce,0,2,3.26,.083,.46,.046);
  for(let j=0;j<30;j++){
   let a=(j-14.5)*pi/30;
   mesh(g,'stone',6.32*Math.sin(a),.29,2.59+6.32*Math.cos(a),.74,.56,.52).rotation.y=a;
   mesh(g,'light',6.32*Math.sin(a),.604,2.59+6.32*Math.cos(a),.76,.105,.6).rotation.y=a
  }
  mesh(g,'water',0,.39,2.59,1,1,1,new T.CircleGeometry(6.23,30,0,pi)).rotation.x=pi/2;
  for(let s of [-1,1])mesh(g,'stone',s*4.68,.3,2.58,3.43,.59,.56)
 }
 function pond(){
  const p=group(31.5,0,1.58);
  function bed(g,w,d,r,y,m){
   mesh(g,m,0,y/2,0,w-2*r,y,d);
   for(let s of [-1,1]){
    mesh(g,m,s*(w-r)/2,y/2,0,r,y,d-2*r);
    for(let t of [-1,1])pin(g,m,s*(w/2-r),y/2,t*(d/2-r),r,y,r,24)
   }
  }
  bed(p,32,25.8,4,.104,0x899642);bed(p,19.4,17.92,2.4,.175,'stone');bed(p,18.91,17.46,2.2,.19,'water');
  pin(p,'stone',0,.245,0,1.22,.21,.97);
  // Narrow individual arcs preserve the transparency of the spray even on Canvas.
  for(let i=0;i<64;i++){
   let a=i*2.4,h=3.91+rand()*2.2,d=1+rand()*1.27;
   let pt=k=>[Math.cos(a)*(.16+k*d),.24+4*h*k*(1-k),Math.sin(a)*(.16+k*d)];
   let col=[0xc3e4db,0xd3ebe6,0xc0d9df,0xe3f4eb][i%4];
   for(let k=0;k<11;k++)bar(p,col,pt(k/11),pt((k+1)/11),.017+rand()*.028);
   for(let j=0;j<3;j++){let v=pt(rand());mesh(p,col,v[0]+rand()*.6-.3,v[1],v[2]+rand()*.6-.3,.028,.064,.029,leaf)}
  }
  for(let i=0;i<410;i++){
   let a=pi*2*i/410,l=.994+rand()*.054,f=Math.pow(Math.abs(Math.cos(a)),.3)*Math.sign(Math.cos(a)),b=Math.pow(Math.abs(Math.sin(a)),.3)*Math.sign(Math.sin(a));
   let x=f*l*10.14,z=b*l*9.31;
   mesh(p,0x566833,x,.26,z,.31,.23,.33,leaf);
   mesh(p,[0xe9aa5d,0xc44431,0xffedde,0xe59173][i%4],x,.43+rand()*.12,z,.114,.095,.105,leaf)
  }
  for(let x of [-13.25,13.25])for(let z of [-10.4,10.4])for(let n=0;n<(x>0&&z>0?0:3);n++)pin(p,0x3e5934,x+n-1,1.51,z+rand(),.72,2.65+rand(),.063,8);
  for(let s of [-1,1])for(let i=-5;i<=5;i++){
   pin(p,'light',i*2.55,.29,s*12.98,.12,.58);
   if(i!==5)bar(p,'dark',[i*2.55,.49,s*12.98],[i*2.55+2.55,.49,s*12.98],.027)
  }
 }
 function courthouse(){
  // F 6172, before the 1906 upward extension. Five axes, the middle one over the door.
  let g=group(0,0,0,-.08);
  const buff=0xd2b694,ed=0xeed6b3;
  mesh(g,buff,0,6.1,-6,19.6,12.2,12);
  for(let s of [-1,1]){
   let wing=group(s*13.47,0,-1.47,0,g);
   mesh(wing,0xdcc4a1,0,5.51,-10,7.53,11.02,20);
   cap(wing,'roof',0,10.98,-10,20.53,2.21,7.91,2.57).rotation.y=pi/2;
   for(let y of [.6,5.14,10.8])mesh(wing,ed,0,y,0,7.6,.33,.32);
   for(let x of [-1.76,1.76]){
    arch(wing,x,1.65,.08,1.4,2.39,buff);
    mesh(wing,ed,x,7.73,.11,1.95,3.54,.21);mesh(wing,'glass',x,7.73,.24,1.51,3.15,.079);
    mesh(wing,ed,x,7.73,.3,.071,3.12,.071);mesh(wing,ed,x,8.52,.3,1.53,.08,.07);
    cap(wing,ed,x,9.42,.09,.63,.61,2.47).rotation.y=pi/2
   }
   for(let j=0;j<6;j++){
    let w=group(s*3.79,0,-1.85-j*3.28,s*pi/2,wing);
    for(let y of [1.73,6.13])arch(w,0,y,0,1.34,2.68,buff)
   }
  }
  for(let j=0;j<12;j++)mesh(g,0x917456,0,.68+j*.391,.013,19.61,.028,.034);
  for(let [y,h,d] of [[.5,.63,.27],[1.24,.23,.33],[4.92,.17,.27],[5.3,.32,.6],[5.52,.11,.73],[6.26,.15,.46],[9.51,.18,.41],[11.37,.19,.41],[11.77,.44,.49],[12.15,.29,.88],[12.43,.25,.68],[13.31,.19,.71]])mesh(g,ed,0,y,.084,19.72,h,d);
  for(let j=-2;j<=2;j++){
   let x=j*3.47;
   arch(g,x,j===0?.37:1.75,.09,j===0?2.36:1.45,j===0?3.98:2.6,buff,j===0?'wood':'glass',.227);
   arch(g,x,6.22,.092,2.22,4.52,ed,'glass',.242);
   for(let s of [-1,1])mesh(g,ed,x+s*1.52,7.92,.17,.21,3.42,.27);
   mesh(g,ed,x,10.96,.21,.35,.43,.32);
   if(j)mesh(g,'shadow',x,.58,.25,1.38,.47,.12);
   if(j<2){
    let u=x+1.736;round(g,ed,u,10.45,.16,.41,.474,.155);round(g,buff,u,10.45,.23,.256,.33,.152)
   }
  }
  for(let i=-23;i<=23;i++){
   let x=i*.41;mesh(g,ed,x,12.9,.13,.097,.76,.14);round(g,ed,x,12.81,.13,.087,.17,.09);
   mesh(g,buff,x,11.96,.36,.15,.27,.39)
  }
  for(let x of [-9.36,-5.24,5.24,9.36]){
   mesh(g,buff,x,12.96,.14,.56,1.06,.53);mesh(g,ed,x,13.41,.14,.71,.18,.73);
   round(g,buff,x,13.71,.14,.2,.26,.2);
   mesh(g,buff,x,8.51,.13,.56,5.31,.45);mesh(g,ed,x,9.42,.2,.73,.36,.55)
  }
  pin(g,'dark',0,16.3,-.48,.058,7.62,.038);
  for(let s of [-1,1]){
   mesh(g,0x39271f,s*.51,1.64,.177,.91,2.44,.09);mesh(g,'wood',s*.51,1.56,.229,.77,2.02,.049);
   round(g,'brass',s*.17,1.58,.279,.05,.079,.063)
  }
  for(let i=0;i<3;i++)mesh(g,'stone',0,.063+i*.125,.85-i*.3,3.22,.129,.85);
  cap(g,'roof',0,12.1,-7,19.1,1.2,10.8,4.31);
  // St. Martin is visible just beyond the north-west corner of the court.
  const t=group(-23,0,-44);
  mesh(t,'sand',0,9.6,0,7.23,19.2,7.23);
  for(let [y,r,u,h] of [[19,5.25,4,2.49],[21.5,4,2.84,1.5],[23,2.84,2.84,2],[25,3.33,1.43,2.53],[27.5,1.57,1.57,2.1],[29.6,1.82,.85,1.56],[31.15,.89,.06,1.44]])pin(t,'roof',0,y+h/2,0,r,h,u,8);
  pin(t,'dark',0,33,0,.085,2.6)
 }
 function posters(x,z){
  const g=group(x,0,z);
  for(let [y,h,r,u,c] of [[.18,.36,.82,.79,'stone'],[1.65,2.61,.726,.726,'plaster'],[3.04,.21,.88,.79,'dark'],[3.31,.39,.82,.24,'copper'],[3.63,.25,.19,.01,'brass']])pin(g,c,0,y,0,r,h,u,24);
  for(let j=0;j<8;j++){
   let p=group(0,0,0,j*pi/4,g);
   for(let k=0;k<3;k++){
    let y=.84+k*.808;
    mesh(p,[0xe3c395,0xd6cbae,0xd59580,0xe4ccb8][(k+j)%4],0,y,.728,.51,.69,.018);
    for(let n=0;n<5;n++)mesh(p,k%2?'wood':0x81321f,0,y+.183-n*.085,.74,.18+rand()*.225,n===0?.06:.018,.01)
   }
  }
 }
 mesh(scene,'pave',0,-.116,0,550,.222,550);
 if(place==='ludwigsplatz'){
  martin();monument();pond();
  mesh(scene,0x879040,-10,.042,0,19,.096,18.8);
  mesh(scene,0x77873b,5,.04,-20.4,47,.09,4.92);
  for(let x of [-15,-10,-6,1,7,13,16,24,27])pin(scene,0x4a6535,x,1.09,-20.32,.82,2.04+rand(),.05,9);
  for(let z of [-7,7])for(let x of [-17,-12,-6])tree(x,z,5.7+rand()*2);
  row(-37,22.9,pi/2,5,12);row(57,30,pi,9,11.76,true);row(62,-49,-pi/2,7,11.68,true);
  row(-53,-52,0,10,12);
  for(let n=0;n<6;n++)tree(-30+n*1.9,-28-n*.91,11+rand()*3);row(36,-18.48,0,2,11.6,true);
  for(let x of [-24,5,17,38])for(let z of [-15,17.6])lamp(x,z);
  people([[12,6,1.37],[10,-5,-.35],[-24,9,.76],[18.4,16,-2.14],[40,-14,2.08],[9,-14,1.57],[49,8,-.4]])
 }else{
  courthouse();row(-24,43,pi/2,5,10,true);row(17,7,-pi/2,5,10,true);row(24,62,pi,7,10,true);row(-53,-31,0,9,11.4);
  for(let x of [-22.3,15.2])mesh(scene,'stone',x,.056,24,3.54,.146,48);
  for(let i=0;i<5;i++){
   let z=3.8+i*9.4;
   tree(13.13,z,9.3+rand()*1.5,true);tree(-20.1,z+2,10.74,true)
  }
  for(let x of [-6.9,6.9])tree(x,4.6,9.34,true);
  for(let [x,z] of [[-20,13],[13.5,10],[13.5,29],[-20,34]])lamp(x,z);
  mesh(scene,kit.sign('Geschw. Blum'),16.5,7.5,7,7.26,.758,.112).rotation.y=-pi/2;
  posters(-17.47,15.36);people([[-3.8,19,.93],[9.2,16,-1.24],[-15,14.4,-1.08],[-1.3,27,2.76]]);
 }
 for(let i=0;i<55;i++){
  const a=2*pi*i/55;
  tree(Math.cos(a)*86,Math.sin(a)*86,9+rand()*11);
  const x=125*Math.cos(a),z=125*Math.sin(a),b=group(x,0,z,pi/2-a),h=8+rand()*9;
  mesh(b,coats[i%6],0,h*.5,0,14.4,h,12);cap(b,i%2?'tile':'roof',0,h,0,14.65,4.2,12.3,1.45)
 }
 return scene
}
