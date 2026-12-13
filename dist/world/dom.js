/**
 * St. Peter zu Worms, Außenmodell um 1900. In Metern, Westchor bei −X.
 * Grundform nach dem Plan von 1854 und den Aufnahmen vor dem Abtrag des
 * Westchors, Gliederung nach Dehio. Profilhöhen und Schmuck sind angenähert.
 * Stand unmittelbar vor dem Abtrag von 1901. Kontrollquellen:
 * Dehio (Dom St. Peter, Eingänge), O. Rühl (1878), ETH Zürich,
 * Baugeschichte I, Romanik II, Folien 100–101. Südportal und
 * Nikolauskapelle nach der Aufnahme von 1890 (Bildindex, Commons).
 * Bauschmuck und Pflanzungen sind stilisiert.
 */
export function makeDom(T, kit) {
  const root = new T.Group();
  root.name = 'Dom St. Peter · Worms';
  const pi = Math.PI, sin = Math.sin, cos = Math.cos, tau = 2*pi;
  const materials = {}, buffers = new Map();
  for (const name of ['sand','light','dark','glass','roof','wood','brass','shadow','stone']) {
    materials[name] = kit.mat(name);
  }
  // Mit derselben Quadermauer-Textur erhalten Lisenen und Gesimse eigene Töne.
  function tint(id, ref, r, g, b) {
    const m = materials[ref].clone();
    m.name = id;
    m.color.r *= r; m.color.g *= g; m.color.b *= b;
    materials[id] = m;
  }
  tint('red','sand',.73,.65,.68);
  tint('umber','sand',.41,.36,.39);
  tint('pink','sand',1.22,1.31,1.34);
  tint('buff','light',.89,.81,.76);
  tint('grass','light',.175,.32,.115);
  tint('sage','sand',.23,.57,.225);
  tint('slate','roof',.61,.62,.65);
  // Je Werkstoff ein Dreiecksnetz. Lokale Fassaden liegen in XY und schauen
  // nach +Z. Ein gedrehter Bezugsrahmen folgt den Polygonen der Chöre.
  let ox=0,oz=0,ax=1,az=0;
  function local(x,z,a,fn) {
    const saveX=ox,saveZ=oz,saveC=ax,saveS=az;
    ox+=ax*x+az*z; oz+=ax*z-az*x;
    ax=saveC*cos(a)-saveS*sin(a); az=saveS*cos(a)+saveC*sin(a);
    fn();
    ox=saveX;oz=saveZ;ax=saveC;az=saveS;
  }
  function point(out,p) {
    out.push(ox+p[0]*ax+p[2]*az,p[1],oz+p[2]*ax-p[0]*az);
  }
  function polygon(m,a,b,c,d) {
    let dst=buffers.get(m);
    if(!dst){dst=[];buffers.set(m,dst);}
    point(dst,a);point(dst,b);point(dst,c);
    if(d){point(dst,a);point(dst,c);point(dst,d);}
  }
  function panel(m,x,y,z,w,h) {
    const l=x-w/2,r=x+w/2;
    polygon(m,[l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z]);
  }
  function box(m,x,y,z,w,h,d) {
    const l=x-w/2,r=x+w/2,f=z+d/2,k=z-d/2,t=y+h;
    panel(m,x,y,f,w,h);
    polygon(m,[r,y,k],[l,y,k],[l,t,k],[r,t,k]);
    polygon(m,[l,y,k],[l,y,f],[l,t,f],[l,t,k]);
    polygon(m,[r,y,f],[r,y,k],[r,t,k],[r,t,f]);
    polygon(m,[l,t,f],[r,t,f],[r,t,k],[l,t,k]);
    polygon(m,[l,y,k],[r,y,k],[r,y,f],[l,y,f]);
  }
  // Radii of regular polygons are measured to the centre of each face.
  function round(m,x,z,y,h,r,rt=r,n=12,cap=true) {
    const q=1/cos(pi/n),top=y+h;
    let a=[x-r*q*sin(pi/n),y,z+r],b=[x-rt*q*sin(pi/n),top,z+rt];
    for(let i=0;i<n;i++) {
      const t=(i+.5)*tau/n,s=q*sin(t),c=q*cos(t);
      const d=[x+r*s,y,z+r*c],e=[x+rt*s,top,z+rt*c];
      if(!rt) polygon(m,a,d,b);
      else {
        polygon(m,a,d,e,b);
        if(cap)polygon(m,[x,top,z],b,e);
      }
      a=d;b=e;
    }
  }
  function faces(n,r,fn,first=0,last=n) {
    const w=2*r*Math.tan(pi/n);
    for(let j=first;j<last;j++) {
      const a=j*tau/n;
      local(sin(a)*r,cos(a)*r,a,()=>fn(w,j));
    }
  }
  function band(m,x1,y1,x2,y2,z,w) {
    const k=w*.5/Math.hypot(x1-x2,y1-y2),u=k*(y1-y2),v=k*(x2-x1);
    polygon(m,[x1-u,y1-v,z],[x2-u,y2-v,z],[x2+u,y2+v,z],[x1+u,y1+v,z]);
  }
  function circle(m,x,y,z,r,inner=0,count=20,offset=0) {
    let a=[x+r,y,z], b=[x+inner,y,z+offset];
    for(let j=1;j<=count;j++) {
      const t=tau*j/count;
      const c=[x+r*cos(t),y+r*sin(t),z],d=[x+inner*cos(t),y+inner*sin(t),z+offset];
      if(inner)polygon(m,a,c,d,b);
      else polygon(m,a,c,b);
      a=c;b=d;
    }
  }
  // An arch with vertical jambs, optional Gothic point and splayed reveals.
  function curve(x,y,w,h,z,n,gothic=false) {
    const r=w/2,peak=gothic?1.67:1,rise=Math.min(h*.98,r*peak),k=y+h-rise;
    const p=[[x+r,y,z]];
    for(let i=0;i<=n;i++) {
      const a=i*pi/n;
      const b=gothic?Math.sign(cos(a))*(2*cos(Math.min(a,pi-a)*2/3)-1):cos(a);
      const c=gothic?1.67*sin(Math.min(a,pi-a)*2/3)/sin(pi/3):sin(a);
      p.push([x+r*b,k+rise*c/peak,z]);
    }
    p.push([x-r,y,z]);
    return p;
  }
  function arch(m,x,y,w,h,z=.036,n=8,gothic=false) {
    const a=curve(x,y,w,h,z,n,gothic);
    for(let i=1;i<a.length-1;i++) polygon(m,a[0],a[i],a[i+1]);
  }
  function frame(m,x,y,w,h,z,b,depth=0,n=8,gothic=false) {
    const a=curve(x,y,w,h,z,n,gothic);
    const c=curve(x,y,w+b*2,h+b*(gothic?1.55:1),z+depth,n,gothic);
    for(let j=1;j<a.length;j++) polygon(m,a[j-1],c[j-1],c[j],a[j]);
  }
  function frieze(x,y,z,length,count,h=.88) {
    const dx=length/count;
    for(let j=0;j<count;j++) {
      const a=x-length/2+dx*(j+.5);
      arch('umber',a,y,dx*.92,h,z,4);
      arch('red',a,y,dx*.73,h*.78,z+.022,4);
    }
  }
  function light(x,y,w,h,gothic=false) {
    // Tall round-headed lights of the nave, and three-light chapel tracery.
    const n=12, k=y+h-w*(gothic?.835:.5);
    arch('dark',x,y,w,h,.043,n,gothic);
    arch('glass',x,y+.08,w*.94,h-.18,.055,n,gothic);
    frame('umber',x,y,w,h,.046,.2,.08,n,gothic);
    frame('pink',x,y,w+.39,h+.2*(gothic?1.55:1),.124,.142,.085,n,gothic);
    frame('red',x,y,w+.67,h+.34*(gothic?1.55:1),.209,.09,-.18,n,gothic);
    box('pink',x,y-.14,.065,w+.91,.17,.42);
    const count=gothic?3:2;
    for(let i=1;i<count;i++)panel(gothic?'buff':'stone',x-w/2+w*i/count,y,.082,gothic?.085:.05,k-y);
    for(let yy=y+.93;yy<k-.23;yy+=1.02)panel('stone',x,yy,.078,w,.048);
    for(let j=0;j<count;j++){
      const d=w/count,xx=x-w/2+d*(j+.5);
      frame(gothic?'buff':'stone',xx,k-.57*d,d-.12,d*(gothic?1.09:.95),.086,gothic?.078:.04,0,8,gothic);
    }
    if(gothic){
      circle('buff',x,k+w*.436,.098,.189*w,.155*w,16);
      for(let j=0;j<3;j++){
        const a=tau*j/3;
        circle('buff',x+.087*w*sin(a),k+.436*w+.087*w*cos(a),.105,w*.08,w*.061,10);
      }
    }
  }
  function tracery(x,y,z,r,petals) {
    circle('dark',x,y,z,r,0,32);
    circle('glass',x,y,z+.02,r*.95,0,32);
    const spoke=petals>8;
    for(let j=0;j<petals;j++) {
      const a=tau*j/petals,s=sin(a),c=cos(a);
      if(spoke) {
        band('pink',x+.24*r*c,y+.24*r*s,x+r*c,y+r*s,z+.07,.11*r);
        const b=a+pi/petals;
        circle('pink',x+.74*r*cos(b),y+.74*r*sin(b),z+.075,.185*r,.148*r,12);
      }else {
        circle('pink',x+.54*r*s,y+.54*r*c,z+.07,.36*r,.28*r,14);
      }
    }
    circle('pink',x,y,z+.094,r*.295,r*.211,18);
    circle('red',x,y,z+.1,r,r*.9,32);
    circle('umber',x,y,z+.1,r*1.12,r,32);
    circle('pink',x,y,z+.175,r*1.19,r*1.11,32,-.075);
    circle('red',x,y,z+.02,r*1.24,r*1.19,32,.155);
  }
  // Stone colonnettes stand in front of the nearly black gallery recess.
  function gallery(length,n,y,h) {
    const d=length/n,r=Math.min(d*.1,.145),cy=y+h-d*.48;
    panel('umber',0,y,.022,length,h);
    for(let j=0;j<n;j++){
      const x=-length*.5+(j+.5)*d;
      arch('shadow',x,y,d*.92,h-.12,.048,6);
      frame('red',x,cy-.025,d*.8,h+y-cy-.082,.055,d*.104,.24,6);
      box('pink',x-d*.5,y,.16,r*2,cy-y,r*2);
      box('sand',x-d*.5,cy-.22,.19,r*3.4,.235,r*3.4);
      box('sand',x-d*.5,y,.18,r*3,.145,r*3.2);
    }
  }
  function ridge(m,x,z0,z1,y,w,h) {
    const l=x-w/2,r=x+w/2,k=y+h;
    polygon(m,[l,y,z1],[x,k,z1],[x,k,z0],[l,y,z0]);
    polygon(m,[x,k,z1],[r,y,z1],[r,y,z0],[x,k,z0]);
  }
  function gable(m,x,z,y,w,h) {
    polygon(m,[x-w/2,y,z],[x+w/2,y,z],[x,y+h,z]);
  }
  function dormer(x,z,y,w,h,m,depth=2,finial=false) {
    box(m,x,y,z-depth*.5,w,h*.68,depth);
    gable(m,x,z,y+h*.68,w,h*.4);
    ridge(m,x,z-depth,z+.085,y+h*.66,w*1.15,h*.47);
    arch('shadow',x,y+.03,w*.5,h*.73,z+.04,6);
    band('red',x-w*.54,y+h*.65,x,y+h*1.13,z+.09,.07);
    band('red',x+w*.54,y+h*.65,x,y+h*1.13,z+.09,.07);
    if(finial) round('umber',x,z-.08,y+h*1.08,.51,.15,0,6);
  }
  function cross(y,h) {
    round('umber',0,0,y,.38*h,.19,.075,8);
    box('brass',0,y+.34*h,0,.082,.66*h,.082);
    box('brass',0,y+.79*h,0,.39*h,.083,.086);
    round('brass',0,0,y+.23*h,.09*h,.18,.1,8);
  }

  function tower(east,north) {
    const r=east?4.7:4.08,wall=east?'red':'sand',base=east?53:47.35;
    const floors=east?[0,11.6,22.7,33.6,40.5,47.5,base]:[0,8.5,16.3,25.2,33.85,37.3,41,base];
    round('red',0,0,0,.94,r+.42,r+.42,24);
    round('sand',0,0,.94,.33,r+.39,r+.1,24);
    for(let i=1;i<floors.length;i++){
      const lo=floors[i-1],hi=floors[i],h=hi-lo,belfry=i===floors.length-1;
      const isGallery=!east&&i===5;
      const sides=isGallery?24:8;
      round(wall,0,0,lo,h,r,r,24,false);
      round('umber',0,0,hi-.41,.19,r+.04,r+.27,24,false);
      round('pink',0,0,hi-.22,.22,r+.26,r+.25,24);
      if(!isGallery) faces(24,r,(d)=>frieze(0,hi-.99,.035,d,2,.61));
      faces(sides,r,(d,j)=>{
        if(isGallery) {
          gallery(d,1,lo+.09,h-.48);
          return;
        }
        // Masonry strips between the eight fields of the tower.
        local(0,-r,pi/8,()=>box(east?'sand':'red',0,lo,r,.38,h-.4,.26));
        if(east&&i>=5 || belfry) {
          const triple=!east&&!north;
          if(triple) {
            if(j%2)return;
            for(let u=-1;u<=1;u++){
              const ht=3.35-(u?.55:0);
              arch('shadow',u*.73,lo+.83,.57,ht,.048);
              frame('red',u*.73,lo+.83,.57,ht,.05,.106,.064,6);
            }
          } else {
            arch('shadow',0,lo+.67,1.35,h-2,.067,10,!east);
            frame('umber',0,lo+.67,1.35,h-2,.073,.22,.11,10,!east);
            frame('sand',0,lo+.67,1.8,h-1.74,.17,.13,-.09,10,!east);
            if(east&&!belfry)for(let k=1;k<7;k++) panel('wood',0,lo+.67+k*.42,.09,1.3,.072);
          }
        } else if((east||i!==6)&&((j+i)%2===0||!east)){
          const x=j%2?.32:-.32;
          arch('umber',x,hi-3.55,.65,1.35,.04,6);
          arch('dark',x,hi-3.55,.46,1.21,.06,6);
          if(h>=7.7)arch('dark',-x,lo+1.92,.51,1.26,.04,6);
        }
      });
    }
    const crown=east?62.8:56.2;
    round('red',0,0,base,crown-base,r+.13,0,24);
    for(let j=1;j<5;j++){
      const f=j/5, a=(r+.13)*(1-f);
      round('sand',0,0,base+(crown-base)*f,.145,a+.04,a-.04,24,false);
    }
    if(east){
      faces(4,r-.11,()=>{
        dormer(0,0,base,1.84,3.38,'sand',1.82,true);
        for(let s of [-1,1]){
          round('buff',s*.874,-.095,base,.45,.12,.145,7);
          band('pink',s*.933,base+2.32,0,base+3.83,.107,.115);
        }
      });
      local(0,0,pi/4,()=>faces(4,r-.19,()=>{
        round('red',0,0,base,2.97,.384,.243,6);
        round('sand',0,0,base+2.97,.39,.298,.078,6);
        round('umber',0,0,base+3.36,.41,.115,0,6);
      }));
    }
    else faces(4,r-.66,()=>{
      round('red',0,0,base+.5,1.39,.24,.125,6);
      round('umber',0,0,base+1.89,.57,.17,0,6);
    });
    cross(crown-.32,east?2.52:2.12);
  }
  for(const s of [-1,1]){
    local(-39.4,9.34*s,0,()=>tower(false,s===-1));
    local(50.85,10.43*s,0,()=>tower(true,s===-1));
  }

  function lantern(east) {
    const r=east?7.34:6.42,top=east?40.55:39.6;
    const wall=east?'red':'sand';
    round(wall,0,0,27,top-27,r,r,8);
    round('umber',0,0,top-3.55,.25,r+.04,r+.29,8);
    round('pink',0,0,top-3.30,.26,r+.27,r+.24,8);
    faces(8,r,(d)=>{
      gallery(d,5,top-3.04,2.56);
      for(let s of [-1,1]){
        box('pink',s*(d/2-.24),27.06,.104,.147,top-30.61,.256);
        box('red',s*(d/2-.24),top-4.1,.135,.39,.244,.391);
      }
      for(const x of [-.42,0,.42])box(wall,x*d,27,.02,.36,top-30.5,.28);
      frieze(0,top-4.25,.04,d,6,.72);
    });
    round('red',0,0,top-.48,.26,r+.26,r+.43,8);
    round('pink',0,0,top-.22,.22,r+.45,r+.45,8);
    const h=east?8.82:7.37;
    round(east?'roof':'red',0,0,top,h,r+.39,0,8);
    // Grate der achteckigen Dachpyramiden.
    faces(8,r+.39,(d)=>{
      const p=[-d*.5,top,.048],q=[0,top+h,-r-.39];
      polygon(east?'slate':'umber',p,[p[0]+.112,top,.048],q);
      polygon(east?'slate':'umber',[d*.5-.112,top,.048],[d*.5,top,.048],q);
    });
    faces(8,r-.99,()=>{
      dormer(0,0,top+1.12,east?1.54:1.75,2.03,east?'roof':'sand',1.82,true);
    });
    cross(top+h-.14,2.36);
  }
  local(31.3,0,0,()=>lantern(true));
  local(-40.8,0,0,()=>lantern(false));

  // Westchor: 5/8-Schluss, Radfenster und zwei kleinere Passfenster.
  local(-49.54,0,0,()=>{
    const r=6.7;
    round('sand',0,0,0,24.32,r,r,8);
    round('red',0,0,0,.65,r+.42,r+.42,8);
    round('pink',0,0,.65,.31,r+.42,r+.22,8);
    round('red',0,0,6.42,.24,r+.31,r+.38,8);
    round('pink',0,0,6.66,.26,r+.42,r+.35,8);
    round('umber',0,0,20.87,.31,r+.1,r+.42,8);
    round('pink',0,0,21.18,.24,r+.44,r+.41,8);
    round('red',0,0,24.18,.21,r+.36,r+.56,8);
    round('pink',0,0,24.39,.29,r+.56,r+.5,8);
    round('red',0,0,24.68,9.12,r+.42,0,8);
    cross(33.47,1.58);
    faces(8,r,(d,j)=>{
      box('red',-d/2,.7,0,.33,20.4,.51);
      for(const x of [-d/4,d/4]){
        frame('umber',x,1.16,2.02,4.76,.033,.098,.052);
        frame('pink',x,1.06,2.25,4.98,.088,.103,.08);
        frame('sand',x,1.04,2.48,5.14,.167,.08,-.13);
      }
      if(j===6){
        // Rad mit zwölf Speichen. Die obere und die schrägen Maßwerköffnungen sind verschieden.
        tracery(0,10.83,.052,2.27,12);
        for(let i=0;i<36;i++){
          const a=tau*i/36;
          band(i%2?'umber':'buff',2.364*sin(a),10.83+2.364*cos(a),
            2.63*sin(a),10.83+2.63*cos(a),.218,.041);
        }
        local(0,0,0,()=>{
          circle('buff',0,16.96,.122,1.395,0,28);
          for(let j=0;j<4;j++) {
            const a=(j+.5)*pi/2;
            circle('glass',.65*sin(a),16.96+.65*cos(a),.134,.45,0,18);
            circle('sand',.65*sin(a),16.96+.65*cos(a),.155,.511,.44,18);
            circle('glass',1.104*sin(a+pi/4),16.96+1.104*cos(a+pi/4),.159,.199,0,14);
          }
          circle('glass',0,16.96,.145,.42);
          circle('pink',0,16.96,.16,.46,.38);
          circle('red',0,16.96,.161,1.54,1.3,36);
          circle('pink',0,16.96,.21,1.681,1.52,36,-.055);
        });
        frame('red',0,15.2,4.34,4.96,.053,.29,.135,12);
      }else if(j===5||j===7){
        for(let i=0;i<4;i++)frame(i%2?'sand':'umber',0,12.37,3.04+i*.407,3.65+i*.21,.04+i*.064,.197,.064,12);
        panel('red',0,12.22,.051,3.1,.19);
        tracery(0,13.93,.077,1.19,6);
        frieze(0,18.48,.06,d-.37,4,1.94);
      }else{
        light(0,7.36,2.1,8.63);
        frame('red',0,7.36,3.38,9.23,.055,.23,.09,12);
        frieze(0,18.46,.06,d-.4,4,2.07);
      }
      gallery(d,4,21.42,2.8);
      for(let xx of [-d/2+.1,d/2-.1]){
        round('red',xx,.034,1,20,.14,.14,8);
        for(let y of [6.45,6.83,20.78])round('pink',xx,.086,y,.15,.224,.19,8);
      }
      for(let y of [6.96,21.44,24.27]){
        const count=21;
        for(let i=0;i<count;i++){
          const t=d*((i+.5)/count-.5);
          panel(i%2?'red':'umber',t,y-.17,.536,d/count*.93,.129);
        }
      }
      for(let x of [-d*.25,d*.25]){
        arch('red',x,1.12,2.035,4.76,.026);
        frame('umber',x,1.19,1.79,4.54,.073,.113,.034);
        for(let s of [-1,1]){
          round('sand',x+s*1.08,.175,1.08,3.669,.094,.094,8);
          round('pink',x+s*1.08,.179,4.664,.179,.121,.154,8);
        }
      }
      dormer(0,-.87,25.72,1.38,2.07,'sand',1.83,true);
    },4,9);
  });

  // Einfaches, im Stein gearbeitetes Figurenrelief.
  function relief(m,x,y,z,w,h,d){
    const l=7;
    for(let i=0;i<4;i++){
      const a=i*pi/4-pi/2,b=a+pi/4;
      for(let j=0;j<l;j++){
        const p=(u,v)=>[x+w*cos(u)*cos(v),y+h*sin(u),z+d*cos(u)*sin(v)];
        const t=j*tau/l,r=t+tau/l;
        if(i===0)polygon(m,p(a,t),p(b,t),p(b,r));
        else if(i===3)polygon(m,p(a,t),p(b,t),p(a,r));
        else polygon(m,p(a,t),p(b,t),p(b,r),p(a,r));
      }
    }
  }
  function statue(x,y,z,k,m='buff') {
    round(m,x,z,y,1.05*k,.24*k,.145*k,8);
    relief(m,x,y+1.05*k,z,.214*k,.217*k,.165*k);
    for(let s of [-1,1]){
      band('pink',x+s*.2*k,y+.95*k,x+s*.06*k,y+.61*k,z+.17*k,.096*k);
      for(let j=1;j<=2;j++)band('pink',x+s*j*.042*k,y+.59*k,x+s*j*.069*k,y+.08*k,z+.217*k,.031*k);
    }
    relief(m,x,y+1.37*k,z,.139*k,.186*k,.154*k);
    round('pink',x,z,y+1.455*k,.08*k,.158*k,.15*k,7);
  }
  function ecclesia(y){
    // Reitende Ecclesia am Wimperg, vor der Abnahme 2026.
    box('umber',0,y-.28,.93,1.94,.27,.87);
    box('buff',0,y-.1,.95,2.1,.13,1.05);
    for(let j=-3;j<=3;j++)round('red',.24*j,1.3,y-.39,.3,.04,.12,6);
    relief('buff',-.1,y+.86,1.03,.82,.34,.29);
    for(let s of [-1,1]){
      for(let f of [-1,1]){
        let x=f*.58+s*.081;
        band('pink',x,y+.79,x+.11*f,y+.31,1.04+s*.15,.134);
        round('buff',x+.11*f,1.04+s*.15,y+.03,.33,.079,.063,7);
        box('umber',x+.11*f+.027,y,1.04+s*.15,.191,.072,.126);
      }
    }
    relief('buff',.62,y+1.13,1.03,.23,.49,.221);
    relief('buff',.85,y+1.48,1.03,.353,.152,.19);
    round('buff',.63,1.02,y+1.54,.236,.093,.017,6);
    band('pink',-.72,y+.97,-1.03,y+.29,1.11,.12);
    statue(-.15,y+.66,1.2,.89);
    round('buff',-.15,1.2,y+2.01,.124,.135,.17,7);
    band('pink',0,y+1.69,.55,y+1.51,1.38,.096);
  }

  function portal(x,z,gothic,ground,scale=1) {
    local(x,z,0,()=>{
      const w=2.58*scale,ht=4.05*scale;
      const steps=gothic?9:7;
      for(let j=0;j<steps;j++){
        const d=.315*(steps-j)+.97;
        box('stone',0,ground*j/steps,d/2,(gothic?8.21:5.92)-.21*j,ground/steps,d);
        box('buff',0,ground*(j+1)/steps-.042,d,(gothic?8.25:5.96)-.21*j,.042,.085);
      }
      arch('shadow',0,ground,w+.16,ht+1.42,.06,14,gothic);
      panel('wood',0,ground,.096,w,ht);
      for(let s of [-1,1]){
        for(let i=0;i<3;i++) {
          const y=ground+.22+ht*i/3;
          panel('dark',w*s/4,y,.125,w*.412,ht*.27);
          panel('wood',w*s/4,y+.075,.135,w*.36,ht*.222);
        }
        panel('dark',s*.047,ground,.151,.078,ht);
        for(let j=0;j<4;j++) {
          const yy=ground+ht*(.15+j*.235);
          panel('dark',s*w*.342,yy,.17,w*.268,.085);
          circle('brass',s*w*.23,yy,.177,.054,0,8);
        }
        circle('brass',s*.21,ground+1.13,.185,.094,.045,12);
        if(gothic) {
          box('wood',s*.5*w,ground,.13,.115,ht,.157);
          box('dark',s*.25*w,ground+.146,.14,.465*w,.175,.094);
          for(let j=1;j<=3;j++) {
            const yy=ground+ht*j/3-.055;
            box('wood',s*.25*w,yy,.13,.467*w,.092,.096);
            for(let u=0;u<4;u++)circle('brass',s*(.225+u*.256),yy,.19,.021,0,6);
          }
        }
      }
      const y=ground+ht;
      if(gothic) {
        // Das vierbahnige Fenster und das Tympanon liegen in derselben Spitzbogennische.
        arch('glass',0,y,w,6.12,.082,18,true);
        for(let j=0;j<4;j++){
          const cx=(j-1.5)*w/4;
          frame('buff',cx,y,w*.25-.06,3.98,.15,.062,.015,8,true);
          for(let t=1;t<=3;t++)panel('stone',cx+(t-2)*w/16,y,.094,.018,3.32);
        }
        for(let j=1;j<=8;j++)panel(j%2?'stone':'buff',0,y+j*.405,.105,w,j%2?.023:.05);
        for(let s of [-1,1]){
          frame('pink',s*w*.25,y,w*.5-.084,4.82,.169,.083,.045,12,true);
          tracery(s*w*.25,y+4.055,.128,.296,4);
        }
        tracery(0,y+5.057,.128,.41,3);
      }
      arch('red',0,y,w,1.35,.17,16,false);
      frame('buff',0,y,w,1.35,.176,.11,.08,16,false);
      box('buff',0,y-.088,.14,w+.16,.17,.27);
      for(let i=-2;i<=2;i++){
        const k=.71-Math.abs(i)*.152,xx=i*.443;
        statue(xx,y+.042,.236,k);
        circle('buff',xx,y+.042+k*1.35,.205,k*.253,k*.214,14);
      }
      const portalH=gothic?ht+6.12:ht+1.34;
      for(let j=0;j<5;j++) {
        const d=.115+j*.127;
        frame(['buff','umber','pink','red','buff'][j],0,ground,w+.19+j*.356,portalH+.08+j*(gothic?.265:.177),d,.18,.13,22,gothic);
      }
      frame('red',0,ground,w+1.97,portalH+(gothic?1.39:.98),.75,.125,-.7,22,gothic);
      if(gothic){
        gable('sand',0,.034,ground+7.13,6.42,9.55);
        for(let s of [-1,1]){
          for(let j=0;j<3;j++){
            const xx=s*(w/2+.198+j*.346);
            round('pink',xx,.248+.237*j,ground,ht+.35,.105,.1,8);
            round('buff',xx,.248+.237*j,ground,.36,.15,.135,8);
            round('buff',xx,.248+.237*j,ground+ht+.22,.209,.121,.149,8);
          }
          band('red',s*3.22,ground+7.04,0,ground+16.73,.79,.37);
          band('buff',s*3.22,ground+7.04,0,ground+16.73,.81,.19);
          for(let k=1;k<14;k++){
            const cx=s*(3.45-k*.238),cy=ground+7.02+.713*k;
            relief('buff',cx,cy,.8,.148,.194,.154);
            band('pink',cx,cy,cx+s*.184,cy+.205,.889,.123);
          }
          for(let j=0;j<3;j++){
            // Gruppen unter steinernen Baldachinen.
            const xx=s*(1.9+.628*j),zz=.585+.228*j;
            box('red',xx,ground,.26,.56,2.43,.88);
            frame('pink',xx,ground+.12,.343,1.95,.731,.073,.053,8,true);
            for(let u=0;u<2;u++){
              const yy=ground+2.44+u*2.35;
              box('red',xx,yy,zz-.189,.63,.184,.81);
              statue(xx,yy+.185,zz+.082,1.08-u*.1);
              round('sand',xx,zz,yy+1.96,.14,.247,.322,8);
              round('buff',xx,zz,yy+2.1,.31,.316,.044,7);
            }
          }
          box('red',s*3.47,ground,.064,.47,12.41,.84);
          for(let yy of [2.4,6.93,11.02,12.38])box('pink',s*3.47,ground+yy,.161,.689,.136,1.04);
          round('sand',s*3.47,.155,ground+12.48,2.43,.308,.011,5);
          for(let j=0;j<2;j++){
            const a=curve(0,ground,w+.58+j*.714,portalH+.345+j*.53,.32+j*.25,16,true);
            for(const [xx,yy,zz] of a.slice(1,-1))if(s*xx>.01)
              relief('buff',xx,yy,zz+.124,.083,.118,.089);
          }
        }
        ecclesia(ground+12.21);
        round('buff',0,.75,ground+16.55,1.13,.187,0,6);
      }
    });
  }

  // Langhaus und Seitenschiffe. Fünf Doppeljoche, je zwei Fenster.
  const west=-35.95,east=23.23,len=east-west,mid=(east+west)*.5,bay=len/10;
  box('sand',-40.13,0,0,13.43,27.75,13.04);
  box('sand',mid,0,0,len,28.25,14.05);
  box('sand',mid,0,0,len,14.51,29.24);
  local(0,0,pi/2,()=>ridge('roof',0,-41.41,31.4,28.19,14.94,6.38));
  box('roof',-5,34.49,0,66.4,.155,.245);
  for(const s of [-1,1]) {
    local(mid,0,s===1?0:pi,()=>{
      box('umber',0,27.73,7.1,len,.3,.43);
      box('pink',0,28.02,7.18,len,.21,.56);
      box('red',0,19.1,7.05,len,.31,.52);
      box('slate',0,28.12,7.46,len,.148,.176);
      box('slate',0,14.48,15.03,len,.13,.194);
      frieze(0,26.64,7.061,len,65,1.05);
      for(let j=0;j<10;j++){
        let x=(j-4.5)*bay;
        local(x,7.026,0,()=>{
          light(0,19.67,2.42,5.81);
          frame('red',0,19.52,3.54,6.58,.075,.22,.134,12);
          frame('sand',0,19.52,3.96,6.79,.21,.195,-.16,12);
          if(j%2===0)box('red',-bay*.5,19.24,.07,.49,8.49,.42);
          if(j%2===0)dormer(.18,-2.73,30.77,1.19,.96,'slate',1.25);
          for(let k=1;k<=5;k++)panel('dark',0,19.65+k*.815,.095,2.29,.061);
        });
      }
      const a=len*.5;
      polygon('roof',[-a,14.54,15.04],[a,14.54,15.04],[a,19.36,6.98],[-a,19.36,6.98]);
      for(const x of [-a,a]){
        const end=[[x,14.46,14.73],[x,14.46,7.02],[x,19.32,7.02]];
        if(x<0)end.reverse();
        polygon('red',...end);
      }
      box('red',0,14.19,14.69,len,.37,.52);
      box('umber',0,13.92,14.64,len,.27,.39);
      box('red',0,0,14.65,len,.75,.49);
      box('pink',0,.75,14.63,len,.24,.63);
      frieze(0,13.12,14.68,len,62,.81);
      for(let j=0;j<10;j++){
        const x=(j-4.5)*bay;
        if(s===1&&j>2)continue;
        local(x,14.62,0,()=>{
          box('red',-bay*.5,1.02,.08,.51,12.95,.36);
          if(s===-1){
            if(j===3)portal(0,0,false,1.07);
            else{
              frame('red',0,1.13,4.53,11.38,.056,.22,.134,12);
              if(j>4)box('pink',0,6.17,.085,bay,.143,.441);
            }
            light(0,7.54,2.16,4.55);
          }else{
            // Alter Kreuzgang, dessen Blendarkaden an der Südwand erhalten blieben.
            for(let u of [-1.4,1.4]) {
              frame('umber',u,9.25,2.24,2.74,.043,.15,.122);
              frame('red',u,6.25,2.24,2.66,.038,.15,.117);
            }
            box('pink',0,8.91,.068,bay,.23,.39);
            if(j===2)portal(0,0,false,.96,.78);
            else frame('red',0,.98,4.23,5.02,.047,.31,.18);
          }
        });
      }
    });
  }

  // Querhaus und gerader Ostabschluss.
  function gableEnd(x,y,z,w,h,rose=false) {
    gable('red',x,z,y,w,h);
    box('pink',x,y-.18,z,w,.21,.54);
    for(const s of [-1,1]){
      band('pink',x,y+h-.21,x+s*w*.49,y-.01,z+.049,.146);
      for(let j=0;j<9;j++){
        const t=(j+.75)/10;
        arch('umber',x+s*w*.49*t,y+h*(1-t)-1.44,.65,.76,z+.039,5);
      }
    }
    if(rose)tracery(x,y+h*.38,z+.055,1.36,6);
    else {
      circle('umber',x,y+h*.385,z+.051,1.83,0,28);
      circle('sand',x,y+h*.385,z+.071,1.61,0,28);
    }
    frieze(x,y-1.42,z+.044,w-.75,14,1.18);
  }
  box('red',31.3,0,0,16.14,28.24,39.12);
  ridge('roof',31.3,-19.85,19.85,28.21,16.79,6.66);
  for(const s of [-1,1]){
    local(31.3,s*19.56,s===1?0:pi,()=>{
      gableEnd(0,28.24,0,16.47,6.72,s===-1);
      box('umber',0,0,.053,16.29,1.18,.56);
      box('pink',0,1.18,.113,16.35,.27,.73);
      for(let u of [-1,1]){
        box('sand',u*7.61,1.46,.09,.715,26.52,.38);
        light(u*2.39,8.24,2.03,7.44);
      }
      light(0,18.62,2.53,5.76);
      for(let sign of [-1,1]){
        const u=sign*6.26;
        box('red',u,1.38,.072,.288,25.25,.25);
        box('pink',u,25.86,.13,.43,.153,.279);
      }
      if(s===1){
        portal(0,.325,false,1.52,.79);
        circle('umber',0,12.51,.086,.987);
        circle('glass',0,12.51,.105,.796);
        circle('pink',0,12.51,.146,.947,.818);
      }
    });
    local(east,s*13.53,-pi/2,()=>{
      light(0,19.51,2.18,5.26);
      light(0,9.14,2.18,6.43);
      frieze(0,26.52,.053,11.38,11,1.08);
    });
    local(39.37,s*13.32,pi/2,()=>{
      light(-s*.16,18.75,2.38,5.9);
      light(-s*4.43,8.35,1.65,7.22);
      frieze(0,26.55,.053,11.59,12,1.08);
      box('pink',0,27.78,.046,12.41,.2,.29);
      if(s===1)dormer(1.09,-2.62,30.69,1.15,.85,'roof',1.31);
    });
    box('red',42.75,0,s*11.52,7,11.8,9.5);
    // Eckpilaster und die abgesetzte Sockelzone der Sakristeien.
    box('sand',42.75,0,s*11.52,7.25,1.08,9.69);
    box('pink',42.75,1.08,s*11.52,7.31,.16,9.72);
    local(42.75,s*16.27,s===1?0:pi,()=>{
      for(let i=-1;i<=1;i++)light(i*2.14,5.77,1.04,3.93);
      box('pink',0,11.51,0,7.27,.28,.388);
      polygon('roof',[-3.72,11.8,.26],[3.72,11.8,.26],[3.72,15.81,-9.6],[-3.72,15.81,-9.6]);
      const side=[[s*3.5,11.8,0],[s*3.5,11.8,-9.6],[s*3.5,15.81,-9.6]];
      if(s<0)side.reverse();
      polygon('red',...side);
    });
  }
  box('sand',47.67,0,0,16.88,28.21,14.08);
  local(0,0,pi/2,()=>ridge('roof',0,31.29,56.31,28.12,14.74,6.38));
  local(56.11,0,pi/2,()=>{
    gableEnd(0,28.21,0,14.31,6.43);
    box('red',0,0,0,14.1,.94,.68);
    box('pink',0,.94,0,14.1,.32,.71);
    for(const x of [-4,0,4]) {
      light(x,12.19,1.83,6.87);
      frame('red',x,1.45,3.17,18.14,.043,.24,.11);
    }
    box('red',0,21.03,.046,13.98,.22,.52);
    gallery(12.32,9,21.32,3.52);
    box('pink',0,24.84,.115,12.49,.192,.421);
    for(const x of [-4,0,4]) {
      for(let j=1;j<=3;j++)frame(j%2?'red':'pink',x,12.19,1.83+j*.26,6.87+j*.127,.113+j*.062,.139,.064,14);
      for(let j=-1;j<2;j++)panel('dark',x+j*.48,12.22,.11,.048,6);
    }
  });
  for(let s of [-1,1])local(43.19,s*7.04,s===1?0:pi,()=>light(0,18.69,2.54,5.97));
  local(17.69,-17.24,pi,()=>{
    box('red',0,0,-1.34,11.11,12.43,2.75);
    box('pink',0,12.22,.04,11.24,.23,.49);
    box('sand',0,0,.07,11.29,.83,.44);
    for(let i=-1;i<=1;i++)light(i*3.39,4.28,1.76,6.75,true);
    polygon('roof',[-5.65,12.45,.32],[5.65,12.45,.32],[5.65,16.52,-4.76],[-5.65,16.52,-4.76]);
    polygon('red',[5.55,12.41,0],[5.55,12.41,-4.76],[5.55,16.4,-4.76]);
  });

  // Die Nikolauskapelle ist in ihrer kürzeren Form vor 1920 angedeutet.
  function chapel(a,b,z,westSide) {
    const x=(a+b)/2,w=b-a,depth=z-14.54;
    const h=14.85,top=westSide?19.14:18.44;
    local(x,z,0,()=>{
      box('sand',0,0,-depth/2,w,h,depth);
      box('red',0,0,.012,w,1.22,.44);
      box('pink',0,1.22,.073,w,.24,.53);
      box('pink',0,4.36,.084,w,.18,.38);
      box('umber',0,h-.34,.06,w,.37,.45);
      box('pink',0,h-.15,.09,w,.17,.51);
      const n=3;
      for(let j=0;j<n;j++){
        const xx=(j-(n-1)/2)*w/n;
        light(xx,4.69,westSide?(j===2?2.75:2.27):3.1,westSide?8.21:7.91,true);
        panel('dark',xx,.33,.264,1.63,.65);
        for(let i=-3;i<=3;i++)panel('red',xx+i*.24,.31,.277,.056,.71);
        panel('red',xx,.573,.283,1.66,.081);
      }
      for(let j=0;j<=n;j++){
        const xx=(j/n-.5)*w;
        box('red',xx,0,.36,1.05,1.58,1.16);
        box('sand',xx,1.58,.29,.88,h-1.6,.96);
        box('red',xx,h,.18,.64,1.08,.72);
        for(let y of [1.52,4.28,11.27,14.64])box('pink',xx,y,.39,.98,.17,1.04);
        round('sand',xx,.22,h+1.07,1.16,.31,0,5);
      }
      const d=depth+4.28,k=w/2+.24;
      if(westSide){
        // Die nahezu fensterlose Westwand ist bereits auf der Aufnahme vor 1901 sichtbar.
        local(-w/2,-depth/2,-pi/2,()=>{
          box('red',0,0,.052,depth,1.24,.232);
          for(let yy of [1.23,4.34,14.61])box('pink',0,yy,.058,depth+.103,.146,.271);
          box('red',depth*.31,1.31,.18,.82,13.55,.47);
        });
      }
      polygon('roof',[-k,h,.35],[k,h,.35],[k,top,-d],[-k,top,-d]);
      for(let s of [-1,1]) {
        const end=[[s*w/2,h,0],[s*w/2,h,-d],[s*w/2,top,-d]];
        if(s<0)end.reverse();
        polygon('red',...end);
        if(westSide&&s===1)local(w/2,-depth+2.30,pi/2,()=>light(0,4.67,2.25,7.91,true));
      }
      if(westSide)dormer(-1.09,-2.62,15.54,1.06,.92,'roof',2.24);
    });
  }
  chapel(-15.53,-1.32,25.31,true);
  chapel(6.12,23.21,19.65,false);
  box('sand',2.4,0,16.58,7.44,12.85,4.66);
  polygon('roof',[-1.32,12.85,19.05],[6.12,12.85,19.05],[6.12,17.64,11.05],[-1.32,17.64,11.05]);
  portal(2.4,18.915,true,1.45);

  // Abgeschrägte Ostseite der älteren Nikolauskapelle nach der Fotografie von 1890.
  local(-1.32,22.105,pi/2,()=>{
    const w=4.46,z=1.36;
    for(let s of [-1,1]){
      polygon('sand',[0,.01,z],[s*w/2,.01,0],[s*w/2,14.84,0],[0,14.84,z]);
      polygon('roof',[0,14.84,z],[s*w/2,14.84,0],[0,16.39,-3.93]);
      local(s*w/4,z/2,s*Math.atan2(z,w/2),()=>{
        light(0,4.69,1.52,7.92,true);
        for(let y of [1.26,4.32,14.63])box('pink',0,y,.045,2.66,.19,.26);
      });
    }
    box('red',0,0,z,.47,14.85,.436);
    for(let y of [1.26,4.32,11.75,14.63])box('pink',0,y,z,.61,.19,.6);
  });

  // Niedrige Schmuckbeete südöstlich vom Dom. Ihre Lage folgt dem Rühl-Plan
  // von 1878. Verlauf und Bepflanzung um 1900 bleiben Annäherungen.
  function bed(x,z,a,w,h,skew) {
    local(x,z,a,()=>{
      const count=40;
      const edge=(t,f,y)=>[sin(t)*w*(1+skew*cos(t))*f,y,cos(t)*h*f];
      for(let i=0;i<count;i++){
        const a=tau*i/count,b=tau*(i+1)/count;
        polygon('stone',edge(a,1,-.03),edge(b,1,-.03),edge(b,1,.082),edge(a,1,.082));
        polygon('buff',edge(a,1,.082),edge(b,1,.082),edge(b,.95,.082),edge(a,.95,.082));
        polygon('sage',edge(a,.95,.082),edge(b,.95,.082),edge(b,.78,.135),edge(a,.78,.135));
        polygon('grass',edge(a,.78,.135),edge(b,.78,.135),[0,.168,0]);
        if(i%2===0) {
          const [u,,v]=edge(a,.83,.11);
          round('grass',u,v,.108,.13,.18,.108,6);
          for(let j=0;j<3;j++){
            const t=j*tau/3+i;
            round(i%4?'buff':'red',u+.075*sin(t),v+.075*cos(t),.212,.078,.051,.035,5);
          }
        }
      }
    });
  }
  bed(-4.18,45.6,-.148,2.2,8.95,-.082);
  bed(5.35,47.5,-.235,3.38,11.86,-.124);
  bed(19.51,46.81,-.44,6.33,10.86,-.31);
  bed(38.26,43.32,-.63,3.07,8.72,.05);

  for(const [name,positions] of buffers) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.computeVertexNormals();
    const mesh=new T.Mesh(g,materials[name]);
    mesh.name='St. Peter / '+name;
    mesh.castShadow=mesh.receiveShadow=true;
    root.add(mesh);
  }
  return root;
}
