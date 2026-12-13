import {makePeople} from './strasse.js';

// Worms, 1905. Stand on the Siegfriedstraße axis, facing along -Z.
// +X is NNW. Footprint lengths and offsets estimated from the project's
// OpenFreeMap extract (OpenMapTiles / © OpenStreetMap contributors).
// Elevation studies: Postkarte Worms Bahnhof.jpg, Hauptbahnhof Worms.jpg.
// Hall: Stadtarchiv Worms N 23835. Missing details are interpretations.
export function makeBahnhof(T,kit){
 const root=new T.Group(),pi=Math.PI,box=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(1,0),pair=[-1,1],cache=new Map();
 root.name='Worms · Empfangsgebäude um 1905';
 const cream=0xf3ddad,buff=0xd2ab76,pale=0xeed3a3,ash=0xb9a183,bronze=0x5e4930,iron=0x30363b,
  mahogany=0x70381d,beamcol=0x43332a,shadow=0x362b26,blue=0x42576a,blue2=0x526576,blue3=0x83949a,
  plaster=0xfff1d5,gold=0xc39c52,clay=0x943e28,moss=0x37665e,white=0xfff6dd;
 function mat(c){
  if(typeof c==='string')return kit.mat(c);
  if(!cache.has(c))cache.set(c,new T.MeshStandardMaterial({color:c,roughness:.89}));
  return cache.get(c)
 }
 function add(p,o,x,y,z,rot=0){o.position.set(x,y,z);o.rotation.y=rot;p.add(o);return o}
 const group=(p,x,y,z,r=0)=>add(p,new T.Group(),x,y,z,r);
 function mesh(p,c,g,x=0,y=0,z=0){return add(p,new T.Mesh(g,mat(c)),x,y,z)}
 function slab(p,c,x,y,z,w,h,d){let o=mesh(p,c,box,x,y,z);o.scale.set(w,h,d);return o}
 function oval(p,c,x,y,z,w,h=w,d=w){let o=mesh(p,c,leaf,x,y,z);o.scale.set(w,h,d);return o}
 function pin(p,c,x,y,z,r,h,t=r,n=10){return mesh(p,c,new T.CylinderGeometry(t,r,h,n),x,y,z)}
 function beam(p,c,a,b,w,d=w){
  const v=new T.Vector3(...a),dir=new T.Vector3(...b).sub(v);
  const o=slab(p,c,...v.addScaledVector(dir,.5).toArray(),w,dir.length(),d);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return o
 }
 function polygon(p,c,points,z,depth){
  let s=new T.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
  return mesh(p,c,new T.ExtrudeGeometry(s,{depth,bevelEnabled:false}),0,0,z)
 }
 function ring(p,c,x,y,z,r,t,d,n=22,a=0,b=pi){
  const pts=[];
  for(let i=0;i<=n;i++){let f=a+(b-a)*i/n;pts.push([x+(r+t)*Math.cos(f),y+(r+t)*Math.sin(f)])}
  for(let i=n;i>=0;i--){let f=a+(b-a)*i/n;pts.push([x+r*Math.cos(f),y+r*Math.sin(f)])}
  polygon(p,c,pts,z,d)
 }
 function disc(p,c,x,y,z,r,d=.045,n=24){return pin(p,c,x,y,z,r,d,r,n).rotation.x=pi/2}
 function arch(p,x,z,y,w,s,c,trim,div=2,rows=2,bar=bronze,t=.18){
  const r=w*.5,top=y+s,n=w>6?32:w>2?16:10;
  let points=[[x-r,y],[x+r,y]];
  for(let i=0;i<=n;i++)points.push([x+r*Math.cos(pi*i/n),top+r*Math.sin(pi*i/n)]);
  polygon(p,c,points,z,.052);
  for(let j=1;j<div;j++){
   let a=w*j/div-r,h=s+Math.sqrt(r*r-a*a);
   slab(p,bar,x+a,y+h*.5,z+.091,w>6?.062:.047,h,.059);
  }
  for(let i=1;i<rows;i++){
   let h=(s+r)*i/rows,d=h<s?w:Math.sqrt(r*r-(h-s)**2)*2;
   slab(p,bar,x,y+h,z+.084,d,.048,.042)
  }
  if(trim){
   ring(p,trim,x,top,z+.011,r,t,.175,n);
   for(let k of pair){
    slab(p,trim,x+k*(r+t*.5),y+s/2,z+.091,t,s,.175);
    slab(p,trim,x+k*(r+t*.5),top,z+.102,t*1.52,t*.77,.27)
   }
   slab(p,trim,x,y-.06,z+.089,w+2.55*t,.18,.35)
  }
 }
 // Hipped wings and slate breaks. Front edge at Z=z.
 function roof(p,x,z,y,w,d,h,cut,c='tile'){
  const left=x-w/2,right=x+w/2,rear=z-d,mid=z-d/2;
  const a=[left,y,z],b=[right,y,z],l=[left,y,rear],r=[right,y,rear],
   e=[left+cut,y+h,mid],f=[right-cut,y+h,mid];
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([a,b,e,b,f,e,l,e,r,r,e,f,l,a,e,b,r,f].flat(),3));g.computeVertexNormals();
  mesh(p,c,g);beam(p,clay,e,f,.19);
  for(const [u,v] of [[a,e],[b,f],[l,e],[r,f]])beam(p,c,u,v,.12);
  slab(p,beamcol,x,y-.08,z-d/2,w,.19,d);
  slab(p,'light',x,y-.25,z-d/2,w-.44,.19,d-.45)
 }
 // Main volume is hollow, with stairs and doorway continuous to the square.
 slab(root,'pave',0,-.105,0,540,.21,520);
 slab(root,'stone',-4,.027,-5,96,.126,17.4);
 slab(root,'light',-4,.045,3.64,96,.14,.21);
 slab(root,'stone',0,.52,-11,18.55,1.05,22);
 for(let i=0;i<7;i++)slab(root,'light',0,.0875+i*.145,2.38-i*.356,9.8-.1*i,.176,.392);
 slab(root,'light',0,.97,.123,9,.16,.3);
 for(let k of pair) {
  slab(root,'light',k*6.92,2.675,-.34,4.84,5.35,.68);
  slab(root,'stone',k*7,.7,.027,4.68,1.4,.1);
  slab(root,'light',k*8.6,7.85,-11,1.4,15.7,21.98);
  slab(root,'wood',k*4.44,2.94,-.32,.19,3.77,.85);
  slab(root,bronze,k*4.36,2.85,-1.62,.11,3.44,2.08);
  slab(root,blue,k*4.27,3.41,-1.61,.074,1.91,1.85);
  for(let n=0;n<3;n++)slab(root,gold,k*4.22,3.41,-.94-.64*n,.03,1.91,.03);
  slab(root,bronze,k*5.96,2.94,.09,.69,2.47,.22);
  slab(root,iron,k*5.96,2.94,.21,.56,2.34,.04);
  slab(root,white,k*5.96,2.94,.24,.46,2.26,.025);
  for(let n=0;n<15;n++)slab(root,ash,k*5.96,3.95-n*.132,.27,.39,.029,.017)
 }
 slab(root,'light',0,10.32,-.34,18.62,10.25,.68);
 slab(root,'light',0,7.6,-21.5,18.61,15.2,1.3);
 polygon(root,'light',[[-9.32,15.2],[9.32,15.2],[0,28]],-22,22.05);
 for(let k of pair){
  slab(root,'tile',4.72*k,21.27,-11,16.13,.23,22.36).rotation.z=-k*.932;
  slab(root,bronze,9.495*k,14.81,-11,.255,.24,22.45);
  beam(root,'light',[0,28.17,.23],[9.43*k,15.31,.23],.45,.52);
  beam(root,buff,[0,27.68,.51],[9.31*k,15.02,.51],.089,.091);
  for(let n=0;n<3;n++)slab(root,'light',k*(9.25-n*.06),14.7+n*.38,.15,.78-n*.12,.38,.82);
  for(let n=0;n<2;n++){
   slab(root,'tile',k*7.31,18.53,-5.7-n*10,2.4,.23,1.86).rotation.z=-k*.29;
   slab(root,shadow,k*8.16,17.71,-5.7-n*10,.15,.94,1.79)
  }
 }
 slab(root,'tile',0,27.86,-11,.37,.45,22.36);
 // Large arched hall window, finer glazing and clock suspended from the head.
 arch(root,0,.068,7.12,10.66,2.55,blue2,'light',20,8,iron,.45);
 for(let i of [-3,-1,1,3]){
  let x=i*1.066,h=2.55+Math.sqrt(5.33**2-x*x);
  slab(root,pale,x,7.12+h/2,.27,.18,h,.19)
 }
 slab(root,'light',0,6.99,.23,11.38,.29,.45);
 for(let i=-5;i<=5;i++){
  slab(root,blue,i*.97,6.045,.04,.74,1.49,.16);
  slab(root,bronze,i*.97,6.045,.14,.044,1.49,.07);
  slab(root,bronze,i*.97,6.045,.14,.74,.042,.07)
 }
 ring(root,buff,0,9.67,.17,5.78,.18,.165,37);
 ring(root,'light',0,9.67,.19,5.96,.51,.28,37);
 ring(root,'light',0,9.67,.28,6.46,.21,.27,44);
 for(let i=0;i<35;i++){
  let a=(i+.5)*pi/35,x=6.21*Math.cos(a),y=9.67+6.21*Math.sin(a);
  oval(root,i%2?buff:ash,x,y,.472,.215,.218,.088);
  oval(root,cream,x,y,.534,.145,.145,.078);
  slab(root,buff,5.56*Math.cos(a),9.67+5.56*Math.sin(a),.258,.38,.045,.086).rotation.z=a
 }
 for(let k of pair){
  pin(root,'light',k*5.64,7.72,.21,.27,3.76,.27,16);
  pin(root,buff,k*5.64,9.55,.21,.33,.2,.48,12);
  beam(root,'light',[k*5.1,13.83,.23],[k*6.93,13.34,.23],.34,.48);
  slab(root,'light',k*8.05,13.34,.215,2.42,.34,.48);
  pin(root,buff,3.24*k,20.54,.26,.282,4.46,.282,12);
  for(let y of [18.4,22.67])pin(root,'light',3.24*k,y,.27,.37,.51,.45,10);
  oval(root,'light',k*3.24,17.96,.27,.44,.49,.5)
 }
 for(let x of [-1.6,0,1.6]){
  arch(root,x,.07,19.1,1.13,1.63,shadow,'light',1,1,bronze,.14);
  for(let i=0;i<8;i++)slab(root,bronze,x,19.2+i*.211,.15,1.12,.091,.101).rotation.x=.29
 }
 slab(root,'light',0,18.8,.26,6.62,.47,.45);
 for(let i=-10;i<=10;i++)oval(root,buff,i*.279,18.81,.49,.105);
 polygon(root,buff,[[-1.28,25.9],[-1.04,23.71],[0,22.72],[1.04,23.71],[1.28,25.9]],.14,.47);
 for(let k of pair){
  disc(root,buff,k*1.97,23.82,.31,.52,.33);disc(root,pale,k*1.97,23.82,.51,.39,.18);
  for(let i=0;i<6;i++)oval(root,buff,1.97*k+.24*Math.cos(i*pi/3),23.82+.24*Math.sin(i*pi/3),.62,.115);
  beam(root,cream,[k*1.1,25.9,.65],[k*.89,23.8,.65],.125);
  beam(root,cream,[k*.89,23.8,.65],[0,22.93,.65],.125)
 }
 disc(root,'light',0,27.84,.12,.92,.86);
 slab(root,'light',0,27.37,.19,2.15,.42,1.12);
 // Thin curved riveted metal entrance hood with arched braces.
 for(let i=-8;i<=8;i++){
  let x=i*.647,a=-x*.052,y=5.63-.026*x*x;
  slab(root,moss,x,y,2.02,.68,.108,4.16).rotation.z=a;
  slab(root,iron,x,y,4.094,.685,.22,.11).rotation.z=a;
  slab(root,bronze,x,y+.062,2.05,.043,.115,4.15)
 }
 for(let x of [-4.47,4.47]){
  for(let i=0;i<8;i++){
   const brace=f=>[x,3.19+1.85*Math.sin(f*pi/16),.175+3.68*(1-Math.cos(f*pi/16))];
   beam(root,iron,brace(i),brace(i+1),.101);
   if(i<7){let q=brace(i);beam(root,iron,q,[x,5.05,q[2]],.047)}
  }
  beam(root,iron,[x,5.04,.01],[x,5.04,4.08],.115)
 }
 slab(root,iron,0,13.56,.29,.078,2.97,.115);
 disc(root,bronze,0,11.9,.59,.907,.26,32);disc(root,cream,0,11.9,.74,.774,.064,32);
 for(let i=0;i<12;i++){
  let a=i*pi/6;
  slab(root,iron,.661*Math.sin(a),11.9+.661*Math.cos(a),.79,.047,.131,.042).rotation.z=-a
 }
 beam(root,iron,[0,11.9,.804],[.52,12.21,.804],.056);
 beam(root,iron,[0,11.9,.805],[-.38,12.13,.805],.078);
 // Street wings. South with three large waiting-room windows, north
 // set further back, linked to the hall by a faceted, arcaded bay.
 function wing(x,z,w,h,top,cut=4,c='tile'){
  const d=22+z;
  slab(root,plaster,x,h*.5,z-d/2,w,h,d);
  slab(root,'light',x,2.1,z-d/2,w+.067,4.2,d+.096);
  slab(root,'stone',x,.82,z-d/2,w+.15,1.64,d+.17);
  slab(root,'light',x,1.64,z-d/2,w+.2,.19,d+.31);
  roof(root,x,z+.53,h,w+1,d+1,top,cut,c)
 }
 function framed(x,z,y,w,h,triangle=true){
  if(triangle)polygon(root,plaster,[[x-w/2,y],[x+w/2,y],[x,y+h]],z-.38,.53);
  else slab(root,plaster,x,y+h*.5,z-.15,w,h,.55);
  let num=Math.round(w/2);
  for(let i=-num;i<=num;i++){
   let H=h*(triangle?1-Math.abs(i/num):1);
   if(H>.1)slab(root,beamcol,x+i*w/(num*2),y+.5*H,z+.19,.15,H,.195)
  }
  for(let dy of [0,h*.36,h*.67]){
   slab(root,beamcol,x,y+dy,z+.22,w*(triangle?1-dy/h:1),.2,.23)
  }
  for(let k of pair)if(triangle)beam(root,beamcol,[x+k*w/2,y,z+.25],[x,y+h,z+.25],.28,.32);
  for(let i=-1;i<=1;i++)slab(root,blue,x+i*.81,y+h*.51,z+.306,.63,h*.27,.078)
 }
 function upper(x,z){
  slab(root,'light',x,7.36,z+.05,2.79,2.64,.225);
  for(let k of pair)slab(root,blue,x+k*.56,7.36,z+.184,.943,2.19,.126);
  slab(root,buff,x,8.52,z+.245,2.74,.22,.21)
 }
 for(let k of pair){
  wing(k*10.47,-2.36,2.32,8.63,3.54,1);
  slab(root,'light',k*10.48,4.13,-2.32,2.35,8.14,.31);
  for(let a of [-.49,.49])arch(root,k*10.48+a,-2.14,6.45,.63,.77,shadow,'light',1,1,bronze,.09);
  let chamfer=group(root,k*10.38,0,-1.14,k*pi/4);
  slab(chamfer,'light',0,4.15,-.6,3.18,8.3,1.3);
  slab(chamfer,'stone',0,.82,-.5,3.22,1.64,1.25);
  arch(chamfer,0,.135,2.1,2.1,2.32,blue,'light',3,3);
  for(let u of [-.94,0,.94])arch(chamfer,u,.123,6.45,.73,.77,shadow,'light',1,1,bronze,.09);
  roof(chamfer,0,.46,8.42,3.81,5.25,3,1.4);
  let ret=group(root,k*11.68,0,-6.5,k*pi/2);
  slab(ret,'light',0,4.14,-.38,8.37,8.24,.79);
  slab(ret,'stone',0,.82,-.32,8.37,1.64,.79);
  for(let j=-1;j<=1;j++){
   arch(ret,j*2.7,.095,2.16,2.16,2.31,blue,'light',3,3);
   for(let i=-1;i<=1;i++)arch(ret,j*2.7+i*.89,.083,6.45,.63,.77,shadow,'light',1,1,bronze,.092)
  }
 }
 wing(-19.1,-2.8,14.95,9.76,8.24,1.86);
 for(let i=0;i<3;i++){
  const x=-14.03-i*4.89;
  arch(root,x,-2.69,1.85,4.04,3.26,i===1?blue:blue2,'light',6,5,beamcol,.34);
  ring(root,buff,x,5.11,-2.476,2.05,.081,.09);
  slab(root,bronze,x,4.15,-2.53,4.08,.14,.1);
  for(let k of pair)pin(root,'light',x+2.277*k,3.42,-2.38,.141,3.3,.14)
 }
 wing(-34.19,-3.18,15.2,12.41,6.55,3.9,'roof');
 framed(-34.19,-3.16,9.27,15.12,3.07,false);
 framed(-35.04,-2.92,9.16,7.76,6.1);
 for(let k of pair){
  slab(root,'roof',-35.04+2*k,12.15,-7,7.66,.214,9.3).rotation.z=-k*.995;
  beam(root,'tile',[-35.04,15.36,-2.36],[-35.04+4.18*k,8.98,-2.36],.21)
 }
 for(let x of [-29.13,-33.5,-36.57,-39.84])upper(x,-3.116);
 for(let x of [-29.13,-33.5,-36.57,-39.84])arch(root,x,-3.08,1.68,2.48,2.29,blue,'light',3,3,beamcol,.274);
 wing(-43.8,-3.26,4.46,9.54,4.6,2.08);
 for(let i of [-44.79,-42.79]){
  arch(root,i,-3.165,1.63,1.51,1.76,blue,'light');
  arch(root,i,-3.165,6.02,1.51,1.54,blue,'light')
 }
 wing(17.39,-10.65,11.59,9.58,7.56,1.25);
 for(let i of [13.61,17.39,21.17]){
  arch(root,i,-10.54,1.77,3.02,1.97,blue,'light',4,3);
  upper(i,-10.65)
 }
 wing(28.05,-8.49,9.88,12.83,5.37,4.39);
 framed(28.05,-8.5,9.46,9.79,3.1,false);
 for(let i of [25.82,30.28]){
  arch(root,i,-8.38,1.73,3.21,2.03,blue,'light',4,3);
  upper(i,-8.47)
 }
 wing(35.1,-8.71,4.34,8.85,4.57,2.1);
 arch(root,35.1,-8.6,1.43,2.67,1.97,shadow,'light',2,3);
 // Recessed ceremonial portal, far southern end.
 wing(-47.78,-15.86,4.07,5.83,2.1,1.75,'roof');
 wing(-54.94,-11.41,10.48,8.33,4.73,2,'roof');
 for(let i of [-58.26,-51.62])arch(root,i,-11.27,1.65,1.19,2.83,blue,'light');
 let pavilion=group(root,-54.94,0,-10.91);
 slab(pavilion,'light',0,3,-.17,5.34,6,.82);
 polygon(pavilion,'light',[[-2.8,5.9],[2.8,5.9],[0,10.11]],-1.42,1.747);
 arch(pavilion,0,.25,.12,3.13,3.48,shadow,'light',2,1,bronze,.56);
 for(let k of pair)beam(pavilion,'light',[k*2.76,5.91,.427],[0,10.17,.427],.24);
 // Entrance hall: barrel vault, coffer bands and service windows.
 const hall=group(root,0,1.045,0);
 slab(hall,0xe3d6c1,0,-.013,-10,15.92,.055,20);
 for(let x=-7;x<=7;x+=1.02)slab(hall,ash,x,.02,-10,.025,.02,20);
 for(let i=1;i<=20;i++)slab(hall,ash,0,.021,-i,15.75,.019,.023);
 for(let i=0;i<28;i++){
  let a=(i+.5)*pi/28;
  slab(hall,white,7.92*Math.cos(a),8.43+7.92*Math.sin(a),-10.62,.927,.16,20.44).rotation.z=a-pi/2;
  for(let z of [-3.6,-10.6,-17.6]){
   slab(hall,cream,7.783*Math.cos(a),8.43+7.783*Math.sin(a),z,.9,.16,.51).rotation.z=a-pi/2;
   if(i%2===0)oval(hall,gold,7.653*Math.cos(a),8.43+7.653*Math.sin(a),z,.095,.095,.14)
  }
 }
 for(let k of pair){
  const side=group(hall,k*7.9,0,-10.62,-k*pi/2);
  slab(side,white,0,4.21,-.087,20.46,8.52,.23);
  for(let y of [1.71,7.88,8.22,8.44])slab(side,y===7.88?gold:cream,0,y,.15,20.45,.133,.28);
  for(let x of [-7.64,7.64])arch(side,x,.04,.12,2.69,3.41,shadow,'light',2,2);
  arch(side,0,.04,.04,9.09,2.94,blue2,cream,13,9,bronze,.3);
  slab(side,mahogany,0,1.56,.24,9.03,3,.19);
  for(let i=-2;i<=2;i++){
   let x=i*1.77;
   slab(side,blue,x,1.97,.377,1.48,1.54,.145);
   slab(side,shadow,x,1.19,.48,1.31,.38,.14);
   slab(side,white,x,2.95,.437,.9,.25,.051);
   slab(side,bronze,x,1.04,.593,1.73,.12,.87);
   slab(side,bronze,x,1.84,.462,.056,1.61,.045)
  }
  for(let n=0;n<11;n++){
   let x=n*1.72-8.6;
   oval(side,moss,x,9.17,.19,.207,.335,.072);
   for(let a of pair)beam(side,buff,[x,9.17,.195],[x+a*.66,9.57,.214],.102)
  }
 }
 arch(hall,0,-20.832,7.4,10.44,2.13,0xffedc4,cream,15,8,bronze,.21);
 for(let k of pair){
  slab(hall,'wood',k*4.25,1.93,-20.69,3.44,3.84,.296);
  for(let i of pair){
   let x=k*4.25+i*.796;
   slab(hall,mahogany,x,1.81,-20.51,1.51,3.5,.16);
   slab(hall,cream,x,2.05,-20.39,.51,.51,.11);
   slab(hall,bronze,x,1.06,-20.39,.99,.73,.072);
   slab(hall,gold,x-.56*i,1.21,-20.37,.078,.38,.11)
  }
  for(let i=0;i<3;i++)slab(hall,cream,k*(.61+1.09*i),6.02,-20.77,.84,1.21,.23)
 }
 const inside=group(hall,0,0,-.729,pi);
 arch(inside,0,0,6.05,10.66,2.55,white,'light',20,8,bronze,.37);
 for(let z of [-6,-14]){
  pin(hall,bronze,0,13.13,z,.031,6.48);
  pin(hall,gold,0,9.9,z,.36,.33,.138);
  oval(hall,white,0,9.44,z,.422,.501,.422);
  pin(hall,bronze,0,9.045,z,.04,.17,.22)
 }
 // Luggage carts from the early postcard. A trunk sits between the wheels.
 function cart(x,z,a){
  const g=group(root,x,0,z,a);
  slab(g,'wood',0,.591,0,1.66,.111,1.03);
  for(let k of pair){
   const w=group(g,0,.487,k*.63);
   mesh(w,bronze,new T.TorusGeometry(.446,.039,6,24));
   for(let i=0;i<6;i++)slab(w,mahogany,0,0,0,.029,.87,.035).rotation.z=i*pi/6;
   disc(w,iron,0,0,0,.071,.228,10);
   beam(g,'wood',[-.88,.59,k*.425],[1.82,.9,k*.425],.075);
   beam(g,'wood',[.64,.04,k*.425],[.64,.6,k*.425],.072);
   slab(g,buff,0,.785,k*.49,1.55,.252,.047);
   slab(g,'wood',k*.77,.785,0,.04,.256,.96)
  }
  slab(g,0x965227,0,.911,0,1.3,.616,.795);
  for(let k of pair){
   slab(g,beamcol,k*.437,.93,0,.064,.61,.811);
   slab(g,gold,k*.437,1.05,.42,.103,.111,.042)
  }
 }
 cart(-7,6,-.13);cart(15,5,pi-.22);
 for(let [x,z,r] of [[9,9,2.14],[-19,7,1.42],[22,9,-2.16]]){
  add(root,makePeople(T,kit),x,0,z,r);
  const c=group(root,x,0,z,r);
  slab(c,mahogany,.72,.24,.14,.53,.45,.29);
  for(let s of pair)slab(c,gold,.72+s*.17,.24,.14,.036,.47,.303);
  slab(c,bronze,.72,.49,.14,.17,.048,.045)
 }
 // Open street towards Siegfriedstraße. The neighboring townscape,
 // roofscape behind the station and platform equipment are illustrative.
 const walls=[0xd5a878,0xbaa086,0xd2c7ae,0xc1916b,0xe7d2ab,0xc6a292];
 function house(x,z,a,w,i,detail=true){
  let g=group(root,x,0,z,a),h=10.4+(i%3)*1.78;
  slab(g,walls[i%6],0,h*.5,-6,w,h,12);
  roof(g,0,.216,h,w+.326,12.58,4.14+(i%3),i%2===0?2:0,i%3===0?'roof':'tile');
  slab(g,'sand',w*.26,h+4.4,-5.7,.76,4.13,.77);
  if(!detail)return;
  for(let k of pair)slab(g,'light',k*(w*.5-.31),h*.5,.1,.54,h,.37);
  for(let f=0;f<=2;f++)slab(g,'light',0,.6+f*h/3,.07,w,.19,.35);
  for(let n=0;n<4;n++){
   const X=(n-1.5)*(w-1.26)/4;
   if(i%2===1)arch(g,X,.025,.79,1.6,1.84,blue,'light',2,2);
   else slab(g,blue,X,1.92,.099,1.67,2.76,.18);
   for(let n=1;n<3;n++){
    let y=(n+.5)*h/3+.18;
    slab(g,'light',X,y,.115,1.55,2.53,.22);
    slab(g,blue,X,y,.262,1.27,2.17,.124);
    slab(g,buff,X,y,.34,.077,2.23,.066);
    slab(g,buff,X,y+.34,.34,1.27,.086,.073);
    slab(g,'light',X,y-1.24,.25,1.86,.16,.46)
   }
  }
 }
 // The southwest edge is set at an angle to the entrance hall.
 for(let j=0;j<7;j++)house(-16-j*10.86,33-j*4.29,pi-.377,11.67,j,j<5);
 for(let j=0;j<8;j++){
  house(-10,43+j*12,pi*.5,12,j+2,j<3);
  house(13,44+j*12,-pi*.5,12,j+5,j<3)
 }
 for(let j=0;j<6;j++)house(19+j*12,35,pi,12,j+2,j<4);
 for(let x of [-85,-73,-61,56,68,80])house(x,-10,0,12,Math.abs(x)%5,false);
 for(let i=0;i<16;i++)house(-115+i*15,-82,0,14.7,i,false);
 function tree(x,z,h){
  pin(root,'wood',x,h*.235,z,.26,h*.47,.156);
  for(let i=0;i<9;i++){
   let a=i*2.39,y=h*(.51+i*.047),r=h*.196,reach=i===8?0:h*.165;
   const ex=x+reach*Math.sin(a),ez=z+reach*Math.cos(a);
   beam(root,'wood',[x,h*.332,z],[ex,y,ez],.096);
   oval(root,[0x485f31,0x798341,0x627b38,0x607238][i%4],ex,y,ez,r,r*1.17,r).rotation.y=a
  }
  slab(root,ash,x,.071,z,1.48,.137,1.48)
 }
 for(let j=0;j<7;j++){
  tree(-5,24+j*9,8.5+(j%3));tree(8,24+j*9,8.9+(j%2))
 }
 for(let j=0;j<6;j++){
  tree(18+j*10,28,8+j%3);
  tree(-52-j*9,1,7.5+j%3)
 }
 function lamp(x,z){
  pin(root,iron,x,1.89,z,.141,3.8,.072);
  pin(root,iron,x,.527,z,.224,1.073,.176);
  for(let y of [1.01,3.42,3.73])pin(root,gold,x,y,z,.149,.081);
  pin(root,iron,x,3.86,z,.098,.207,.249,6);
  pin(root,white,x,4.21,z,.202,.537,.34,6);
  pin(root,iron,x,4.635,z,.399,.323,.021,6);
  for(let i=0;i<6;i++){
   const a=i*pi/3;
   beam(root,iron,[x+.201*Math.sin(a),3.93,z+.201*Math.cos(a)],[x+.34*Math.sin(a),4.49,z+.34*Math.cos(a)],.023)
  }
 }
 for(let k of pair)for(let i=0;i<3;i++)lamp(k<0?-5:8,40+i*18);
 for(let n=0;n<3;n++){
  let z=-26.5-n*16;
  slab(root,'stone',0,.365,z,246,.73,8.72);
  slab(root,'roof',0,5.43,z,165,.17,9.26);
  for(let x=-78;x<81;x+=10){
   slab(root,iron,x,3,z,.194,4.71,.192);
   for(let k of pair)beam(root,iron,[x,4.05,z],[x,5.34,z+3.99*k],.121)
  }
  for(let d of [6.15,9.79]){
   for(let k of pair)slab(root,iron,0,.149,z-d+k*.72,358,.155,.132);
   for(let x=-86;x<=86;x+=1.46)slab(root,'wood',x,.057,z-d,.243,.113,2.59)
  }
 }
 return root
}
