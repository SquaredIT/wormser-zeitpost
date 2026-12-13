// The Rhine at Worms, circa 1900. A scenic interpretation with compressed distances.
// X runs from the city across the river. Water and bridge are separate models.
export function makeRhine(T, kit) {
  const scene = new T.Group()
  scene.name = 'Rheinufer und Raddampfer'
  const pi = Math.PI, sides = [-1,1]
  let seed = 1899
  function rand() { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296 }
  const pick = a => a[Math.floor(rand()*a.length)]
  const palette = {}
  for(const [name,color] of Object.entries({
    turf:0x85885c, meadow:0x9ca16c, pasture:0xa3a072, quay:0xb6a389, clay:0x977659,
    ochre:0xe1b783, pearl:0xc2b7a3, rose:0xc49178, brick:0x9d6450,
    ridge:0x667669, alder:0x435f44, poplar:0x75844c, leaf:0x657947, lime:0x88934f,
    enamel:0xf9eed5, hull:0x243b41, vermilion:0xa13d28, boot:0xa5613f,
    porthole:0x24414b, sail:0xdfcfaf, steam:0x9d9a90, smoke:0x656562, haze:0xb6b0a1
  })) {
    const m = new T.MeshStandardMaterial({color,roughness:.89})
    m.name = 'Rhein.'+name
    palette[name] = m
  }
  const cube = new T.BoxGeometry(), rock = new T.IcosahedronGeometry(1,0)
  const geos = new Map()
  function mesh(g,m,geo,x,y,z,w=1,h=1,d=1) {
    const obj = new T.Mesh(geo,palette[m] || kit.mat(m))
    obj.position.set(x,y,z); obj.scale.set(w,h,d); g.add(obj)
    return obj
  }
  function group(g,x,y,z,ry=0) {
    const obj = new T.Group()
    obj.position.set(x,y,z); obj.rotation.y=ry; g.add(obj)
    return obj
  }
  function box(g,m,x,y,z,w,h,d) { return mesh(g,m,cube,x,y,z,w,h,d) }
  function ball(g,m,x,y,z,w,h,d) { return mesh(g,m,rock,x,y,z,w,h,d) }
  function pole(g,m,x,y,z,r,h,k=1,n=8) {
    const key = k+'-'+n
    if(!geos.has(key)) geos.set(key,new T.CylinderGeometry(k,1,1,n))
    return mesh(g,m,geos.get(key),x,y,z,r,h,r)
  }
  function line(g,m,p,q,w,d=w) {
    const a = new T.Vector3(...p), b = new T.Vector3(...q)
    const mid = a.clone().lerp(b,.5), v = b.sub(a)
    const o = box(g,m,mid.x,mid.y,mid.z,w,v.length(),d)
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
    return o
  }
  // Loft closed, clockwise footprints (viewed in the X/Z plane).
  function loft(g,m,levels) {
    const pos=[], uv=[]
    function tri(a,b,c) { pos.push(...a,...b,...c); uv.push(0,0,1,0,0,1) }
    const last=levels.length-1, n=levels[0].length
    for(let i=0;i<n;i++) {
      const j=(i+1)%n
      for(let k=0;k<last;k++) {
        const a=levels[k], b=levels[k+1]
        tri(a[i],b[i],b[j]); tri(a[i],b[j],a[j])
      }
      if(i && i<n-1) {
        tri(levels[0][0],levels[0][i],levels[0][j])
        tri(levels[last][0],levels[last][j],levels[last][i])
      }
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.computeVertexNormals()
    return mesh(g,m,geo,0,0,0)
  }
  const rectangle=(w,d,y)=>[[-w,y,-d],[w,y,-d],[w,y,d],[-w,y,d]]
  function roof(g,m,x,y,z,w,h,d,tw=.1,td=.78) {
    const r=loft(g,m,[rectangle(w/2,d/2,0),rectangle(w*tw/2,d*td/2,h)])
    r.position.set(x,y,z)
  }

  // Visible widths follow the surviving works recorded by IWS in 2010–13.
  // Distribution, arch profiles, approach gradients and colours are interpretations.
  function vault(g,start,end,high,low) {
    const n=20, span=end-start,r=span/2
    const base=low-1.6, rise=Math.min(r*.66,base+11.79)
    const points=Array.from({length:n+1},(_,i)=>{
      const t=pi*i/n
      return [(1-Math.cos(t))*r,base-rise*(1-Math.sin(t))]
    })
    const front=[[0,high-.62],...points,[span,low-.62]]
    const geo=new T.ExtrudeGeometry(new T.Shape(front.map(([a,b])=>new T.Vector2(a,b))),{depth:11.5,bevelEnabled:false})
    mesh(g,'brick',geo,start,0,-5.75)
    for(const s of sides) {
      for(let j=0;j<n;j++) {
        const [u,y]=points[j], [v,z]=points[j+1]
        line(g,j%3?'sand':'rose',[start+u,y+.33,s*5.77],[start+v,z+.33,s*5.77],.73,.27)
      }
      line(g,'stone',[start,high-.71,s*5.81],[end,low-.71,s*5.81],.43,.34)
    }
  }
  // Extra span between the Worms tower and the ironwork and its two flanking pavilions.
  // Louis Glaser, Brückenkopf der Straßenbrücke über den Rhein, ca. 1900.
  vault(scene,6.42,25.79,0,0)
  box(scene,'brick',29,-7.2,0,6.6,13.21,12.37)
  box(scene,'stone',29,-14.71,0,8.48,4.2,15)
  box(scene,'rose',29,-12.97,0,7.77,.62,14.4)
  for(const s of sides) {
    const g=group(scene,29,0,s*7.37,s===1?0:pi)
    box(g,'brick',0,-6.11,0,5.66,12.61,3.8)
    for(let i=0;i<5;i++){
      box(g,'rose',0,-12.81+i*.68,0,7.72-i*.42,.65,6.16-i*.42)
      box(g,'sand',(i-2)*1.12,-.94,1.92,.51,1.14,.73)
    }
    for(let n=0;n<10;n++){
      for(const u of sides)box(g,'sand',2.69*u,-1.97-n*.89,1.84,.5+n%2*.34,.795,.32)
    }
    for(let n=0;n<3;n++)box(g,'rose',0,-2.16-n*.19,1.845,5.93,.14,.37)
    box(g,'sand',0,-.42,0,6.34,.41,4.29)
    box(g,'rose',0,1.31,0,5.91,3.22,4.07)
    box(g,'stone',0,2.95,0,6.34,.33,4.44)
    roof(g,'roof',0,3.11,0,6.74,2.97,4.88,.43,.04)
    for(const d of sides) {
      for(let i=-1;i<=1;i++) {
        box(g,'shadow',i*1.72,1.53,d*2.047,.79,1.23,.09)
        box(g,'glass',i*1.72,1.57,d*2.109,.62,1.04,.05)
        box(g,'sand',i*1.72,.87,d*2.08,.96,.16,.29)
      }
      box(g,'shadow',d*2.98,1.55,0,.09,1.37,.91)
    }
    box(g,'wood',0,1.17,-2.16,1.23,2.34,.12)
    box(g,'dark',0,2.34,-2.27,1.54,.12,.43)
  }
  for(const side of sides) {
    const bank=group(scene,side===1?349:0,0,0,side===1?0:pi)
    const widths=side===1?[35,33,31,29,27,25,24,23,21]:[32,30,28]
    const grade=side===1?.021:.033, at=x=>-Math.max(0,x-42)*grade
    let x=6.54
    for(const [j,width] of widths.entries()){
      const end=x+width, h=at(end)
      vault(bank,x,end,at(x),h)
      const w=j===widths.length-1?11.2:4.22
      box(bank,'brick',end+w/2,h-7,0,w,13.13,11.51)
      box(bank,'stone',end+w/2,-11.89,0,w+.8,2.57,12.32)
      box(bank,'sand',end+w/2,h-.91,0,w+.4,.91,12.15)
      x=end+w
    }
    const ramp=x+128
    const layer=(start,finish,w,a,b)=>[[a,start,-w],[b,finish,-w],[b,finish,w],[a,start,w]]
    loft(bank,'stone',[layer(-13.7,-13.7,9,x,ramp),layer(at(x)-.27,-12.75,5.95,x,ramp)])
    for(const [a,b,ha,hb] of [[42,x,0,at(x)],[x,ramp,at(x),-12.5]]){
      loft(bank,'pave',[layer(ha-.83,hb-.83,5.92,a,b),layer(ha,hb,5.92,a,b)])
      for(const s of sides){
        const z=5.64*s
        line(bank,'sand',[a,ha+.45,z],[b,hb+.45,z],.93,.52)
        line(bank,'rose',[a,ha+.97,z],[b,hb+.97,z],.19,.67)
        let n=Math.round((b-a)/13)
        for(let i=0;i<n;i++){
          const px=a+i*(b-a)/n, y=ha+i*(hb-ha)/n
          box(bank,'sand',px,y+.56,z,.86,1.31,.84)
          box(bank,'stone',px,y+1.25,z,1.03,.22,1.03)
          if(i%2===0) {
            pole(bank,'dark',px,y+2.53,z,.066,2.36,.74)
            pole(bank,'brass',px,y+3.68,z,.26,.23,.69)
            pole(bank,'plaster',px,y+4.03,z,.24,.56,1.34,6)
            pole(bank,'dark',px,y+4.48,z,.43,.38,0,6)
          }
        }
      }
    }
    box(bank,'pave',ramp+100,-12.59,0,200,.3,11.7)
  }
  // Three flanking stair flights on the west bank.
  for(const s of sides) {
    for(let j=0;j<13;j++){
      box(scene,'stone',7.9+j*.44,-14.53-j*.124,s*9.34,.57,4.1-j*.25,6.53)
    }
    for(const offset of [0,3.17,-3.17]){
      line(scene,'sand',[7.71,-12.49,9.34*s+offset],[13.46,-15.71,9.34*s+offset],.35,.27)
    }
  }
  // West quay, retaining wall, a towpath and the grass of the eastern floodplain.
  box(scene,'pasture',-585,-17,0,1180,9,3700)
  box(scene,'quay',-4,-12.69,0,24,.46,950)
  box(scene,'stone',7,-15.58,0,3.8,6.12,950)
  box(scene,'light',8.49,-12.53,0,1.17,.43,950)
  box(scene,'pave',-18,-12.56,0,10,.21,940)
  box(scene,'meadow',952,-17,0,1218,9,3700)
  box(scene,'quay',360,-12.56,0,5,.2,850)
  for(const s of sides) {
    for(let j=0;j<25;j++) {
      const z=s*(16+j*11.2)
      box(scene,'quay',8.89,-14.5,z,.38,3.74,.7)
      pole(scene,'dark',7.72,-12.1,z,.21,.76,.9,6)
      pole(scene,'dark',7.72,-11.73,z,.32,.16,1,6)
      if(j%4===0) {
        for(const x of [3.3,1.64]) {
          box(scene,'clay',x,-11.82,z,1.45,1.29,1.6)
          for(const d of sides) box(scene,'wood',x,-11.82,z+d*.58,1.48,1.34,.1)
        }
      }
    }
  }
  for(let i=-34;i<=34;i++) {
    const z=i*29
    if(Math.abs(z)>14) {
      ball(scene,'quay',345+rand()*2,-16.44,z,8+rand()*7,4.1,30)
      ball(scene,'turf',350+rand()*3,-15.8,z,10+rand()*5,4.3,27)
      if(Math.abs(z)>476) ball(scene,'turf',1,-16,z,8+rand()*8,4,36)
    }
  }
  function tree(x,z,h,narrow=false,near=false) {
    const y=-12.52
    const r=h*(narrow?.15:.37)
    pole(scene,'wood',x,y+h*.24,z,h*.033,h*.53,.63,5)
    const col=pick(['alder','leaf','poplar','lime'])
    ball(scene,col,x,y+h*.63,z,r,h*.43,r*.93).rotation.y=rand()*4
    if(near) {
      for (const s of sides) {
        ball(scene,s>0?col:'leaf',x+r*.41*s,y+h*(.52+.22*rand()),z+r*.32*s,r*.8,h*.26,r*.76)
      }
    }
  }
  for(const sign of sides) {
    for(let i=0;i<26;i++) {
      const z=sign*(16+14*i)
      tree(-8+rand()*2,z,12+rand()*4,false,i<11)
      tree(366+rand()*3,z,16+rand()*5,true,i<11)
    }
    for(let i=0;i<23;i++) {
      const x=47+9.3*i
      for(const side of sides) tree(side===1?349+x:-x,sign*(14+rand()*1.7),15+rand()*3,true)
    }
    for(let j=0;j<58;j++) {
      const z=sign*(22+rand()*406)
      tree(373+rand()*88,z,9+rand()*19,j%4===0)
    }
  }
  // Irregular, overlapping groups of foliage at the horizon.
  for(const side of sides) {
    for(let j=-22;j<=22;j++) {
      const x=side===1?610+rand()*87:-602-rand()*54
      ball(scene,pick(['ridge','alder','turf']),x,-12,j*46,115,22+rand()*19,77)
    }
    for(let j=0;j<12;j++) {
      ball(scene,'ridge',-302+j*92,-29,side*(915+rand()*108),204,49+rand()*21,124)
    }
  }
  // Riverside buildings. Each front faces the water.
  function house(x,z,w,d,h,close=false) {
    const g=group(scene,x,-12.5,z)
    const face=pick(['pearl','ochre','rose','plaster','brick','plaster'])
    const top=pick(['tile','tile','roof','roof','brick'])
    box(g,face,0,h*.5,0,w,h,d)
    roof(g,top,0,h,0,w+1.3,3+rand()*4,d+1.3,.04,rand()>.5?.97:.68)
    box(g,'brick',-1,h+3,d*.27,1.3,6.2,1.56)
    if(!close) return
    box(g,'stone',0,.76,0,w+.3,1.5,d+.3)
    box(g,'light',0,h-.19,0,w+.42,.37,d+.42)
    const rows=Math.floor(h/3.5), cols=Math.floor(d/3.45)
    for(let r=0;r<rows;r++) {
      for(let i=0;i<cols;i++) {
        const zz=d*((i+.5)/cols-.5), y=(r+.51)*h/rows
        const door=r===0 && i===Math.floor(cols/2)
        box(g,door?'wood':'glass',w/2+.1,door?1.54:y,zz,.21,door?3.08:1.9,door?2.36:1.25)
        if(!door && Math.abs(z)<130) box(g,'light',w/2+.19,y-1,zz,.3,.16,1.51)
      }
    }
    for(const s of sides) {
      for(let j=-1;j<2;j++) {
        box(g,'glass',j*w*.26,h-2,s*(d/2+.03),1.27,1.9,.14)
      }
    }
  }
  for(const s of sides) {
    for(let i=0;i<14;i++) house(-36-rand()*6,s*(40+25*i),14+rand()*6,16+rand()*7,9+rand()*6,true)
    for(let i=0;i<58;i++) {
      const x=-(76+32*(i%4)+rand()*12), z=s*(40+Math.floor(i/4)*24+rand()*7)
      house(x,z,16+rand()*7,16+rand()*6,8+rand()*10)
    }
  }
  // Cathedral with two octagonal crossing roofs and two pairs of round towers.
  // The cathedral is north of the bridge axis when seen from the river.
  // Preserve the bearing, shorten distances to keep the skyline legible through haze.
  const cathedral=group(scene,-517,-12.5,-116,-.23)
  cathedral.name='Dom St. Peter • Stadtsilhouette'
  box(cathedral,'sand',0,12,0,91,24,29)
  box(cathedral,'brick',0,15,0,77,30,18)
  roof(cathedral,'roof',0,30,0,80,10,20,.96,.04)
  for(const s of sides) {
    const x=37*s
    box(cathedral,'sand',x,15,0,21,30,42)
    roof(cathedral,'roof',x,30,0,24,11,45,.03,.94)
    pole(cathedral,'sand',x,36,0,12,13,1,8)
    pole(cathedral,'light',x,42.4,0,12.5,.8,1,8)
    pole(cathedral,'roof',x,49,0,13,13,.08,8)
    for(const a of sides) {
      const tx=x+6*s,z=a*16, h=s===1?49:46
      pole(cathedral,'sand',tx,h/2,z,4.25,h,1,12)
      for(const y of [28,35,h-7,h]) pole(cathedral,'light',tx,y,z,4.54,.56,1,12)
      for(let k=0;k<9;k++) {
        const ang=2*pi*k/9
        box(cathedral,'shadow',tx+4.18*Math.cos(ang),h-3.6,z+4.18*Math.sin(ang),.46,3.75,1.34).rotation.y=-ang
      }
      pole(cathedral,'roof',tx,h+8.5,z,4.87,17,.018,8)
      pole(cathedral,'brass',tx,h+17.6,z,.16,2)
    }
  }
  for(const [x,z,h] of [[-451,-191,39],[-409,183,45],[-427,-82,34],[-396,-283,33]]) {
    const g=group(scene,x,-12.5,z)
    box(g,'pearl',-19,9,0,34,18,16)
    roof(g,'roof',-19,18,0,36,10,17,.93,.04)
    box(g,'brick',0,h/2,0,10,h,10)
    box(g,'light',0,h-.28,0,11,.83,11)
    for(const s of sides) box(g,'shadow',5.03,h-5,s*1.52,.23,5.38,1.69)
    pole(g,'roof',0,h+11,0,7,22,.03,8)
    box(g,'brass',0,h+23,0,.24,4,.24)
    box(g,'brass',0,h+24,0,.24,.24,2.4)
  }
  // Passenger steamer. The tapered bow is on +Z, heading upstream.
  function hull(g,m,y0,y1,b,d,flare) {
    function ring(y,r) {
      return [[-.44,-1],[.44,-1],[.83,-.93],[1,-.74],[1,.59],[.83,.79],[.48,.93],
        [.018,1],[-.018,1],[-.48,.93],[-.83,.79],[-1,.59],[-1,-.74],[-.83,-.93]]
        .map(([x,z])=>[x*b*r,y,z*d*r])
    }
    return loft(g,m,[ring(y0,flare),ring(y1,1)])
  }
  const boat=group(scene,76,-16,-58,.12)
  boat.name='Rheinischer Raddampfer'
  hull(boat,'vermilion',-.91,.46,4.52,25,.89)
  hull(boat,'hull',.43,2.1,4.92,26,.917)
  hull(boat,'brass',1.73,1.88,4.91,25.9,.997)
  hull(boat,'enamel',2.08,2.46,5.04,26.24,.975)
  hull(boat,'boot',2.45,2.53,4.99,26.19,1)
  box(boat,'enamel',0,2.32,0,14.4,.51,12.4)
  for(const s of sides) {
    for(let i=0;i<16;i++) {
      pole(boat,'brass',4.72*s,1.17,-17.5+i*2.15,.22,.15,1,8).rotation.z=pi/2
    }
    // Paddle wheel with a half-round painted casing over the moving parts.
    const wheel=group(boat,s*5.96,1.72,0)
    pole(wheel,'hull',0,0,0,3.83,1.96,1,24).rotation.z=pi/2
    for(let i=0;i<18;i++) {
      const t=i*pi/9
      const y=Math.cos(t),z=Math.sin(t)
      box(wheel,'vermilion',s*1.04,y*2.13,z*2.13,.14,3.54,.21).rotation.x=t
      box(wheel,'boot',0,y*3.86,z*3.86,1.89,.32,.61).rotation.x=t
    }
    for(const [color,x,r] of [['brass',1.1,3.53],['vermilion',1.16,3.23]]) {
      const rim=new T.TorusGeometry(r,.125,4,24)
      mesh(wheel,color,rim,s*x,0,0).rotation.y=pi/2
    }
    for(let i=0;i<14;i++) {
      const t=(i+.5)*pi/14-pi/2
      box(wheel,'enamel',0,Math.cos(t)*4.23,Math.sin(t)*4.23,2.48,.33,1.02).rotation.x=t
      box(wheel,'vermilion',s*1.25,Math.cos(t)*4.26,Math.sin(t)*4.26,.14,.22,1.04).rotation.x=t
    }
    pole(wheel,'brass',s*1.09,0,0,.92,.35,1,14).rotation.z=pi/2
    pole(wheel,'vermilion',s*1.34,0,0,.63,.24,1,14).rotation.z=pi/2
    for(const a of sides) {
      const z=11.6*a
      box(boat,'enamel',0,3.75,z,6.12,2.51,10.64)
      box(boat,'enamel',0,5.23,z,8.55,.29,11.86)
      box(boat,'hull',0,5.05,z,8.49,.18,11.77)
      for(let j=0;j<7;j++) {
        const zz=z+(j-3)*1.46
        box(boat,'porthole',s*3.08,4,zz,.11,1.24,1.05)
        box(boat,'brass',s*3.12,3.36,zz,.2,.11,1.29)
        pole(boat,'enamel',s*4.06,3.77,zz,.062,2.51,1,5)
      }
      for(const off of [-2,-.68,.68,2]) box(boat,'porthole',off,4,a*16.95,.94,1.11,.1)
      for(let j=0;j<10;j++) box(boat,'enamel',s*4.56,3, a*(4.41+j*1.48),.089,1,.086)
      for(const y of [2.91,3.46]) box(boat,'wood',s*4.56,y,a*11.05,.1,.09,13.43)
      for(const y of [5.82,6.3]) box(boat,'wood',s*4.16,y,z,.091,.087,11.78)
      for(let i=0;i<7;i++) box(boat,'enamel',s*4.16,5.83,z+1.93*(i-3),.084,.99,.084)
      mesh(boat,'vermilion',new T.TorusGeometry(.45,.116,5,14),s*4.23,5.88,z).rotation.y=pi/2
    }
    // Mast, rigging and tricolour at the stern.
    const z=s*20.8,h=s>0?13.5:7.7
    pole(boat,'wood',0,2.51+h/2,z,.135,h,.45)
    line(boat,'dark',[0,h+2,z],[0,2.5,s*25.6],.048)
    for(const a of sides) line(boat,'dark',[0,h+1,z],[a*3.92,2.51,s*16.7],.047)
    if(s<0) ['vermilion','enamel','hull'].forEach((m,j)=>{
      box(boat,m,-.25,h+1.05+j*.46,z-1.42,.05,.47,2.93).rotation.y=.17
    })
  }
  // Bridge, saloon, funnel and two curved ventilators.
  box(boat,'enamel',0,4.03,0,7.44,3.08,12.46)
  box(boat,'boot',0,5.62,0,7.84,.24,12.88)
  box(boat,'wood',0,6.78,4.4,4.4,2.19,3.02)
  box(boat,'enamel',0,8,4.4,5.04,.34,3.76)
  for(const s of sides) {
    for(let i=-1;i<=1;i++) box(boat,'porthole',i*1.25,7.12,4.4+s*1.54,1.09,1,.12)
    box(boat,'porthole',s*2.2,7.12,4.4,.17,1,2.46)
    pole(boat,'enamel',s*2.22,7,-2.62,.26,2.73)
    pole(boat,'enamel',s*2.22,8.34,-2.36,.55,1,.45).rotation.x=-pi/2
    pole(boat,'vermilion',s*2.22,8.34,-1.84,.456,.06).rotation.x=pi/2
  }
  const funnel=group(boat,0,5.64,-.8)
  funnel.rotation.x=-.096
  for(const [m,y,r,h] of [['hull',4.82,1.13,9.78],['brass',1.16,1.24,.39],
    ['vermilion',7.13,1.17,2.36],['enamel',7.1,1.19,.66],['dark',9.67,1.23,.29],['shadow',9.83,.94,.06]]) {
    pole(funnel,m,0,y,0,r,h,1,16)
  }
  for(const s of sides) line(boat,'dark',[0,13,-1.53],[s*3,5.77,-5.7],.051)
  for(let i=0;i<15;i++) {
    const t=i/14, r=.57+t*.91
    ball(boat,i<2?'smoke':i<7?'steam':'haze',t*7+rand()*.78,16.11+5.33*Math.sqrt(t)+rand()*.77,-1.97-15*t,
      r*(.64+rand()*.36),r*.69,r*1.17).rotation.y=rand()*.7
  }
  for(let i=0;i<13;i++) {
    const p=group(boat,pick(sides)*(2+rand()*1.7),5.37,pick(sides)*(7.5+rand()*8.5))
    pole(p,pick(['wood','hull','dark','rose','pearl']),0,.64,0,.32,1.27,.77,6)
    ball(p,'ochre',0,1.44,0,.21,.27,.21)
    pole(p,'dark',0,1.66,0,.3,.13,.83,6)
  }
  // Two smaller barges on the far channel, one under sail.
  for(const [x,z,r] of [[237,105,-.18],[253,131,.11]]) {
    const p=group(scene,x,-16,z,r)
    hull(p,'wood',-.64,1.32,3.25,16,.91)
    hull(p,'boot',1.31,1.56,3.39,16.35,1)
    box(p,'pearl',0,2.51,-8,4.82,2.15,5.73)
    box(p,'roof',0,3.7,-8,5.3,.28,6.1)
    for(const s of sides) for(let j=-1;j<2;j++) box(p,'glass',2.42*s,2.63,-8+j*1.6,.18,.84,1)
    box(p,'clay',0,2,4,4.83,1.14,14)
    if(x===237) {
      pole(p,'wood',0,11,3,.18,21,.58)
      line(p,'wood',[0,4,3],[0,5.9,-9],.21)
      line(p,'wood',[0,16.5,3],[0,19,-6],.22)
      line(p,'dark',[0,21,3],[0,2,15],.048)
      loft(p,'sail',[
        [[-.035,5.9,-9],[.035,5.9,-9],[.035,4,2.9],[-.035,4,2.9]],
        [[1.1,12,-7.5],[1.17,12,-7.5],[.035,10,2.9],[-.035,10,2.9]],
        [[-.035,19,-6],[.035,19,-6],[.035,16.5,2.9],[-.035,16.5,2.9]]
      ])
    }
  }
  return scene
}
