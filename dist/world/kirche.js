// Dreifaltigkeitskirche, Worms. Freie Rekonstruktion des Außenbaus nach
// Christian Herbsts Ansicht vom Markt und den Bauangaben der Kirchengemeinde.
// Lokale Fassaden: x nach rechts, y nach oben, z zum Betrachter.
export function makeChurch(T,kit) {
  const root = new T.Group(), pi=Math.PI, west=-pi/2, R=4.8;
  root.name='Dreifaltigkeitskirche · um 1900';
  const cube=new T.BoxGeometry(), materials={};
  function mesh(parent,g,m,x=0,y=0,z=0) {
    const obj=new T.Mesh(g,typeof m==='string'?(materials[m]??=kit.mat(m)):m);
    obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function box(p,m,x,y,z,w,h,d){
    const o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);return o;
  }
  function wall(x,z,rot){
    const o=new T.Group();o.position.set(x,0,z);o.rotation.y=rot;root.add(o);return o;
  }
  function shaft(p,m,x,y,z,r0,r1,h,n=12){
    return mesh(p,new T.CylinderGeometry(r1,r0,h,n),m,x,y,z);
  }
  function disc(p,m,x,y,z,r,d,n=24){
    const o=shaft(p,m,x,y,z,r,r,d,n);o.rotation.x=pi/2;return o;
  }
  function line(p,m,a,b,w,d=w){
    const v=new T.Vector3(...a),end=new T.Vector3(...b),dir=end.clone().sub(v);
    const o=box(p,m,...v.lerp(end,.5).toArray(),w,dir.length(),d);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return o;
  }
  function quads(p,m,faces) {
    const g=new T.BufferGeometry(),pts=[],uv=[],indices=[];
    for(const f of faces){
      const offset=pts.length/3;
      for(let j=0;j<4;j++){pts.push(...f[j]);uv.push(j===1||j===2?1:0,j>=2?1:0)}
      indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3);
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pts,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(indices);g.computeVertexNormals();return mesh(p,g,m);
  }
  // Volumetric archivolts with a return on each edge. Infill uses r0=0.
  function arch(p,m,x,y,z,r0,r1,d,a=0,b=pi,n=16) {
    const at=(angle,r,h)=>[x+Math.cos(angle)*r,y+Math.sin(angle)*r,z+h];
    const faces=[];
    for(let i=0;i<n;i++){
      const s=a+(b-a)*i/n,t=a+(b-a)*(i+1)/n;
      const A=at(s,r0,d),B=at(s,r1,d),C=at(t,r1,d),D=at(t,r0,d);
      faces.push([A,B,C,D]);
      if(d>0){
        faces.push([B,at(s,r1,0),at(t,r1,0),C]);
        if(r0)faces.push([A,D,at(t,r0,0),at(s,r0,0)]);
        if(i===0)faces.push([A,at(s,r0,0),at(s,r1,0),B]);
        if(i===n-1)faces.push([D,C,at(t,r1,0),at(t,r0,0)]);
      }
    }
    return quads(p,m,faces)
  }
  function arched(p,m,x,base,c,r,depth){
    box(p,m,x,(c+base)/2,depth/2,2*r,c-base,depth);
    arch(p,m,x,c,0,0,r,depth);
  }
  function frame(p,m,x,base,c,r,w,d){
    for(const s of [-1,1])box(p,m,x+s*(r+w*.5),(base+c)/2,d/2, w,c-base,d);
    arch(p,m,x,c,0,r,r+w,d)
  }
  function cap(p,x,y,w,d,m='sand'){
    box(p,m,x,y,d/2,w,.17,d);
    box(p,'light',x,y+.108,d/2,w+.08,.055,d+.1);
    box(p,'sand',x,y-.128,d/2,w-.13,.1,d-.06)
  }
  function windowBay(p,x,base,top,r,style='long'){
    const c=top-r,h=c-base,big=style!=='little',oriel=style==='long';
    const fw=big?.19:.115;
    arched(p,'glass',x,base,c,r,.048);
    frame(p,'dark',x,base,c,r-.06,.085,.097);
    frame(p,'sand',x,base,c,r+.025,fw,big?.246:.145);
    if(big)frame(p,'light',x,base,c,r+.16,.047,.269);
    box(p,'sand',x,base-.09,.154,2*r+fw*3.1,.18,.335);
    if(style==='bell'){
      for(let i=0;i<10;i++)box(p,'dark',x,base+(i+.63)*h/10,.117,2*r-.08,h/12,.15).rotation.x=.34;
    }else{
      const k=oriel?3:2;
      for(let j=1;j<k;j++){
        const dx=r*(2*j/k-1),dh=Math.sqrt(r*r-dx*dx);
        box(p,big?'dark':'light',x+dx,base+(h+dh)/2,.087,big?.055:.045,h+dh,.058);
      }
      const n=oriel?Math.round(h/1.12):2;
      for(let j=1;j<=n;j++)box(p,big?'dark':'light',x,base+h*j/n,.091,2*r-.055,.056,.055);
      if(oriel){
        for(let j=1;j<6;j++)line(p,'dark',[x,c,.09],[x+r*Math.cos(j*pi/6),c+r*Math.sin(j*pi/6),.09],.037);
        arch(p,'dark',x,c,.085,r*.42,r*.42+.048,.044);
        for(let j=1;j<6;j++)box(p,'dark',x+r*(j/3-1),base+h/2,.067,.017,h,.022);
        for(let j=0;j<n;j++)box(p,'dark',x,base+h*(j+.5)/n,.067,2*r-.05,.018,.024);
      }
    }
    if(big){
      for(const s of [-1,1])box(p,'sand',x+s*(r+.09),c,.142,.32,.16,.32);
      box(p,'sand',x,top+.128,.174,.36,.48,.384);
      cap(p,x,top+.39,.51,.425);
    }
  }
  function hood(p,x,y,w){
    const r=w*.62,a=.715;
    arch(p,'sand',x,y-r*.737,0,r-.16,r,.29,a,pi-a,11);
    arch(p,'light',x,y-r*.737,0,r,r+.054,.36,a,pi-a,11);
    cap(p,x,y-.02,w,.293);
  }
  function pilaster(p,x,b,t,w=1){
    const h=t-b;
    box(p,'sand',x,b+h/2,.122,w+.24,h,.28);
    box(p,'sand',x,b+h/2,.224,w,h,.283);
    for(const s of [-1,1])box(p,'light',x+s*(w*.5-.035),b+h/2,.37,.056,h,.05);
    for(const [y,ww,hh,d] of [[b+.18,w+.32,.37,.47],[b+.42,w+.21,.13,.43],
      [t-.97,w+.13,.12,.43],[t-.5,w+.24,.64,.44],[t-.17,w+.39,.15,.55],[t-.042,w+.54,.11,.603]]){
      box(p,'sand',x,y,d/2,ww,hh,d)
    }
    for(const s of [-1,1]) {
      disc(p,'sand',x+s*w*.41,t-.44,.473,.155,.14,10);
      disc(p,'light',x+s*w*.41,t-.44,.552,.08,.05,8);
    }
  }
  function portal(p,x){
    for(let i=0;i<5;i++){
      const d=2.35-i*.34;
      box(p,'stone',x,.096+i*.19,d/2,6.8-i*.33,.198,d);
      box(p,'light',x,.18+i*.19,d-.022,6.81-i*.33,.045,.086);
    }
    arched(p,'shadow',x,.94,3.54,1.42,.09);
    arched(p,'wood',x,.94,3.51,1.23,.118);
    frame(p,'dark',x,.94,3.51,1.23,.095,.16);
    frame(p,'sand',x,.94,3.51,1.325,.215,.296);
    frame(p,'light',x,.94,3.51,1.52,.053,.346);
    box(p,'wood',x,2.24,.15,.101,2.58,.12);
    for(let s of [-1,1]){
      const u=x+s*.62;
      for(let i=0;i<3;i++){
        const y=1.41+i*.836;
        box(p,'dark',u,y,.13,.94,.674,.069);
        box(p,'wood',u,y,.162,.883,.613,.061);
        box(p,'wood',u,y,.2,.723,.461,.045);
        box(p,'brass',u,y,.233,.125,.125,.039).rotation.z=pi/4;
        for(const v of [-1,1])disc(p,'brass',u+.498*v,y,.16,.026,.067,8);
      }
      box(p,'brass',x+s*.18,2.1,.224,.103,.38,.065);
      disc(p,'brass',x+s*.18,2.11,.291,.075,.08,12);
      pilaster(p,x+s*1.95,.89,5.19,.54)
    }
    for(let i=1;i<12;i++){
      const a=i*pi/12;
      line(p,'dark',[x,3.51,.153],[x+1.215*Math.cos(a),3.51+1.215*Math.sin(a),.153],.043);
    }
    arch(p,'brass',x,3.51,.159,.64,.676,.036);
    box(p,'wood',x,3.51,.202,2.48,.168,.132);
    box(p,'sand',x,4.943,.234,.431,.597,.512);
    box(p,'sand',x,5.41,.174,4.7,.53,.45);
    cap(p,x,5.728,4.98,.63);
    for(const s of [-1,1])box(p,'light',x+1.96*s,5.406,.445,.452,.452,.135);
  }
  function dado(p,x,w){
    box(p,'sand',x,2.175,.07,w,2.834,.18);
    box(p,'light',x,2.175,.171,w-.39,2.453,.056);
    box(p,'plaster',x,2.175,.198,w-.566,2.26,.056);
    for(const s of [-1,1])for(const v of [-1,1])
      box(p,'sand',x+s*(w/2-.229),2.175+v*1.143,.221,.374,.39,.07)
  }
  // Horizontal courses are continuous around the corners.
  function course(x0,x1,w,y,h,d,m='sand'){
    box(root,m,(x0+x1)/2,y,0,x1-x0+2*d,h,w+2*d);
  }
  function entablature(x0,x1,w,top){
    for(const [dy,h,d,m] of [[-1.583,.14,.245],[-1.42,.2,.361],[-1.294,.064,.412,'light'],
      [-.806,.781,.112,'sand'],[-.45,.167,.334],[-.309,.14,.448,'light'],[-.137,.21,.576],
      [.004,.08,.644,'roof']])course(x0,x1,w,top+dy,h,d,m);
  }
  for(const [x0,x1,w] of [[1.8,42,22],[0,9.6,9.6]]){
    const active=x0>0;
    course(x0,x1,w,9.1,18.2,0,'plaster');
    for(const [y,h,d,m] of [[.285,.57,.289,'stone'],[.654,.221,.319],[3.77,.184,.198],[4.057,.42,.273],[4.31,.127,.37,'light']]){
      if(!active && y>3){
        // The stringcourse returns at the jambs, leaving the transom clear.
        const outer=w/2+d, inner=2.19;
        for(const s of [-1,1])box(root,m||'sand',.94-d/2,y+.014,s*(inner+outer)/2,1.88+d,h,outer-inner)
      }else course(x0,x1,w,y,h,d,m)
    }
    // Keep the tower's main entablature just proud of the side aisles.
    entablature(x0,x1,w,active?18.5:18.55);
  }
  const front=wall(0,0,west),wings=wall(1.8,0,west);
  portal(front,0);
  windowBay(front,0,6.22,15.113,1.64);
  hood(front,0,15.89,4.1);
  for(const s of [-1,1]){
    for(const x of [3.04,4.224])pilaster(front,x*s,4.359,16.932,.876);
    dado(front,s*3.52,2.06);
    windowBay(wings,7.785*s,4.687,15.26,1.374);
    hood(wings,7.785*s,15.988,3.77);
    for(const x of [5.477,10.278])pilaster(wings,x*s,4.332,16.872,.941);
    for(const x of [6.097,9.183])dado(wings,x*s,2.41);
    const side=wall(21.9,s*11,s>0?0:pi);
    for(let i=0;i<8;i++){
      const x=(i-3.5)*5.49;
      pilaster(side,x,4.34,16.91,1.125);
      box(side,'sand',x,2.139,.114,1.394,3.157,.292);
    }
    for(let i=-3;i<=3;i++){
      const x=i*5.49;
      windowBay(side,x,4.714,14.986,1.488);
      dado(side,x,3.522);
    }
  }
  // Polygonaler Ostschluss. Die drei kurzen Abschrägungen am Ende
  // entsprechen dem Umriss in Rühls Stadtplan und der heutigen Bauflucht.
  const apse=[[42,11],[46.9,8.35],[49.5,3.15],[49.5,-3.15],[46.9,-8.35],[42,-11]];
  for(let j=1;j<apse.length;j++){
    const [a,b]=apse[j-1],[c,d]=apse[j],w=Math.hypot(a-c,b-d);
    const face=wall((a+c)/2,(b+d)/2,Math.atan2(b-d,c-a));
    box(face,'plaster',0,9.1,-1.8,w+.04,18.2,3.6);
    for(const [y,h,off,m] of [[.35,.7,.25,'stone'],[4,.35,.27,'sand'],[4.27,.13,.33,'light'],[17.1,.42,.3,'sand'],[17.7,.74,.16,'sand'],[18.2,.42,.54,'sand'],[18.49,.18,.61,'roof']]){
      box(face,m,0,y,off*.5,w+off*.84,h,off+.02)
    }
    pilaster(face,-w*.5+.15,4.34,16.91,.73);
    windowBay(face,0,4.67,15,1.28);
    dado(face,0,3.55);
    quads(root,'roof',[[[a+.07,18.55,b*1.035],[c+.07,18.55,d*1.035],[32.69,28.28,0],[32.69,28.28,0]]]);
    line(root,'dark',[a+.07,18.57,b*1.035],[32.69,28.28,0],.125);
  }
  // Walmdach: hipped roof, with raised lead seams and two rows of roof lights.
  const A=[1.49,18.55,11.38],B=[42.39,18.55,11.38],C=[42.39,18.55,-11.38],D=[1.49,18.55,-11.38];
  const E=[12.3,28.28,0],F=[32.69,28.28,0];
  quads(root,'roof',[[A,B,F,E],[C,D,E,F],[D,A,E,E]]);
  for(const [a,b] of [[A,E],[B,F],[C,F],[D,E],[E,F]])line(root,'dark',a,b,.19,.177);
  for(const s of [-1,1]){
    for(let i=0;i<24;i++){
      const x=2.2+i*1.711;
      const t=Math.min((x-1.49)/(12.3-1.49),(42.39-x)/(42.39-32.69),1);
      line(root,'roof',[x,18.569,s*11.38],[x,18.566+t*9.73,s*11.38*(1-t)],.045,.047)
    }
    const p=wall(21.9,0,s>0?0:pi);
    function dormer(x,y,w){
      const z=11.38*(1-(y-18.55)/9.73);
      const h=w*.72;
      box(p,'roof',x,y+h*.494,z-.722,w,h,1.479);
      box(p,'shadow',x,y+h*.488,z+.034,w*.791,h*.793,.05);
      box(p,'light',x,y+h*.488,z+.059,.063,h*.815,.053);
      for(const s of [-1,1]){
        box(p,'roof',x+w*.31*s,y+h*.989,z-.539,w*.784,.103,1.55).rotation.z=-s*.493;
      }
      quads(p,'roof',[[[x-w*.5,y+h,z+.027],[x+w*.5,y+h,z+.027],[x,y+h*1.46,z+.027],[x,y+h*1.46,z+.027]]]);
    }
    for(let i=-3;i<=3;i++)dormer(i*4.352,21.38,1.1);
    for(let i=-2;i<=2;i++)dormer(i*4.348+1.2,24.229,.874)
  }
  shaft(root,'dark',32.69,28.645,0,.05,.04,.814);
  mesh(root,new T.SphereGeometry(.144,10,7),'brass',32.69,28.93,0);
  // Balusters on the west parapet and on all four sides of the bell gallery.
  const profile=[[.137,0],[.137,.085],[.092,.15],[.075,.25],[.129,.439],[.138,.513],[.094,.592],[.062,.69],[.098,.787],[.118,.824]];
  const turned=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),7);
  function gallery(p,x,y,z,len){
    box(p,'sand',x,y+.114,z,len,.234,.424);
    box(p,'sand',x,y+1.134,z,len+.035,.218,.476);
    box(p,'roof',x,y+1.267,z,len+.08,.061,.543);
    const count=Math.round(len/.438);
    for(let i=0;i<=count;i++){
      const xx=x-len*.5+.227+i*(len-.454)/count;
      if(i===0||i===count||i===Math.floor(count*.5)) {
        box(p,'sand',xx,y+.633,z,.449,.859,.444);
        box(p,'light',xx,y+.639,z+.207,.294,.586,.066);
      }else mesh(p,turned,'sand',xx,y+.216,z)
    }
  }
  for(const s of [-1,1]){
    gallery(wings,7.931*s,18.52,.308,6.209);
    gallery(wall(4.05,s*11.27,s>0?0:pi),0,18.52,0,4.59)
  }
  // Square belfry and deeply modelled sound openings.
  course(0,R*2,R*2,24.559,12.107,0,'plaster');
  for(const [y,h,d,m] of [[19.51,1.935,.118,'sand'],[20.48,.126,.42,'roof'],
    [20.667,.207,.272,'sand'],[29.722,.146,.304,'sand'],[29.86,.122,.348,'light']])
    course(0,R*2,R*2,y,h,d,m);
  entablature(0,9.6,9.6,31.495);
  function radial(a,r) {return wall(R+Math.sin(a)*r,Math.cos(a)*r,a)}
  for(let i=0;i<4;i++){
    const p=radial(west+i*pi*.5,R);
    for(const s of [-1,1]){
      pilaster(p,s*4.108,20.619,29.921,1.218);
      box(p,'sand',s*4.108,19.5,.217,1.487,1.802,.478)
    }
    windowBay(p,0,22.367,26.975,.986,'bell');
    hood(p,0,27.807,2.911);
    gallery(p,0,31.55,.088,10.156);
    for(let n=-9;n<=9;n++)box(p,'sand',n*.505,30.928,.384,.2,.202,.274)
  }
  // The octagon is specified by its apothem to align the eight wall planes.
  const ca=Math.cos(pi/8);
  function oct(m,y0,y1,r0,r1=r0){
    const o=shaft(root,m,R,(y0+y1)/2,0,r0/ca,r1/ca,y1-y0,8);
    o.rotation.y=pi/8;return o
  }
  function clock(p) {
    const y=39.42,r=1.485;
    disc(p,'sand',0,y,.126,r+.171,.269,48);
    disc(p,'brass',0,y,.284,r+.061,.078,48);
    disc(p,'dark',0,y,.334,r,.067,48);
    arch(p,'brass',0,y,.367,1.001,1.024,.018,0,2*pi,48);
    for(let i=0;i<60;i++){
      const a=i*pi/30,maj=i%5===0;
      box(p,'brass',Math.sin(a)*1.422,y+Math.cos(a)*1.422,.383,maj?.034:.017,maj?.117:.056,.023).rotation.z=-a;
      if(maj){
        const letters=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i/5];
        const digit=new T.Group();
        p.add(digit);digit.position.set(Math.sin(a)*1.213,y+Math.cos(a)*1.213,.397);
        digit.rotation.z=-a;
        [...letters].forEach((ch,j)=>{
          const u=(j-(letters.length-1)/2)*.154;
          if(ch==='I'){
            box(digit,'light',u,0,0,.042,.289,.033);
            for(const s of [-1,1])box(digit,'light',u,s*.133,.003,.085,.023,.034);
          }else{
            for(const s of [-1,1])line(digit,'light',[u+s*.071,.136,0],[ch==='V'?u:u-s*.071,-.136,0],.035);
          }
        })
      }
    }
    for(const [a,l,w,d] of [[-11*pi/36,.746,.091,.421],[pi/3,1.147,.068,.472]]){
      const dx=Math.sin(a),dy=Math.cos(a);
      line(p,'brass',[-dx*.226,y-dy*.226,d],[dx*l,y+dy*l,d],w,.048);
      box(p,'brass',dx*l*.86,y+dy*l*.86,d,.142,.142,.047).rotation.z=pi/4-a;
    }
    disc(p,'brass',0,y,.499,.13,.084,16)
  }
  oct('sand',31.41,41.298,3.951);
  oct('stone',31.491,32.507,4.045);
  oct('light',32.488,32.61,4.122);
  oct('sand',37.155,37.287,4.022);
  for(let i=0;i<8;i++){
    const p=radial(i*pi/4,3.951);
    windowBay(p,0,34.019,36.371,.556,'little');
    if(i%2===0)clock(p);
    else windowBay(p,0,38.349,40.641,.547,'little');
    box(p,'sand',1.551,36.947,.035,.111,8.589,.126)
  }
  // Slate double cupola, interrupted by an open bell lantern.
  function cupola(points){
    for(let j=1;j<points.length;j++){
      const [y0,r0,m='roof']=points[j-1],[y1,r1]=points[j];
      oct(m,y0,y1,r0,r1);
    }
    for(let i=0;i<8;i++){
      const a=(i+.5)*pi/4;
      const at=([y,r])=>[R+Math.sin(a)*(r+.026)/ca,y,Math.cos(a)*(r+.026)/ca];
      for(let j=1;j<points.length;j++){
        line(root,'dark',at(points[j-1]),at(points[j]),.056)
      }
    }
  }
  cupola([[41.18,3.96,'sand'],[41.391,4.104,'sand'],[41.606,4.393,'dark'],[41.734,4.617],
    [41.94,4.644],[42.122,4.074],[42.465,3.706],[43.018,3.495],[43.653,3.353],
    [44.028,3.126],[44.71,2.151],[44.974,1.989],[45.097,2.028]]);
  const rad=1.832;
  for(let i=0;i<8;i++){
    const p=radial(i*pi/4,rad);
    frame(p,'light',0,45.081,47.108,.571,.198,.164);
    arch(p,'roof',0,47.108,-.038,.789,.958,.222);
    box(p,'roof',0,48.084,.055,1.549,.631,.211);
    box(p,'roof',rad*Math.tan(pi/8)-.006,46.636,-.123,.207,3.104,.362)
  }
  shaft(root,'dark',R,47.326,0,.062,.063,1.903);
  shaft(root,'copper',R,46.666,0,.471,.302,.681,14);
  shaft(root,'copper',R,46.268,0,.639,.465,.156,14);
  shaft(root,'dark',R,46.127,0,.078,.081,.278,8);
  cupola([[48.26,1.855,'dark'],[48.453,2.086,'dark'],[48.61,2.301],
    [48.823,2.339],[49.128,1.932],[49.692,1.706],[50.047,1.602],[50.41,1.359],[50.683,1.039]]);
  oct('roof',50.667,52.196,1.053);
  for(let i=0;i<8;i++){
    const p=radial(i*pi/4,1.053);
    box(p,'dark',0,51.408,.024,.591,.847,.051);
    for(let j=0;j<5;j++)box(p,'stone',0,51.087+j*.161,.066,.552,.059,.089).rotation.x=.29;
  }
  cupola([[52.024,1.093,'dark'],[52.217,1.467],[52.39,1.493],[52.735,1.106],[53.226,.995],[53.65,.764],[54.021,.319],[54.326,.154]]);
  shaft(root,'dark',R,56.077,0,.067,.028,3.846,10);
  mesh(root,new T.SphereGeometry(.396,16,10),'brass',R,55.098,0).scale.y=1.182;
  for(const y of [54.513,55.674,57.761])shaft(root,'brass',R,y,0,.111,.111,.11);
  const vane=wall(R,0,west+.292);
  box(vane,'brass',0,57.032,0,1.468,.066,.068);
  box(vane,'brass',.555,57.031,0,.418,.418,.052).rotation.z=pi/4;
  return root;
}
