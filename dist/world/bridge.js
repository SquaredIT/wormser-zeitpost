/**
 * Ernst-Ludwig-Brücke, Worms, um 1900. Freie räumliche Interpretation
 * der historischen Ansichtskarten und des erhaltenen westlichen Portals.
 * Achsen in Metern, Oberkante Fahrbahn bei 0, Wasserspiegel bei -16.
 */
export function makeBridge(T, kit) {
  const bridge = new T.Group()
  bridge.name = 'Ernst-Ludwig-Brücke · 1900'
  const pi = Math.PI, sin = Math.sin, cos = Math.cos, V = T.Vector3
  const sides = [-1, 1], up = new V(0, 1, 0)
  const materials = new Map()
  for (const k of ['sand','light','roof','wood','glass','dark','brass','plaster','stone','shadow','copper','pave'])
    materials.set(k, kit.mat(k))
  materials.set('iron', new T.MeshStandardMaterial({ color:0x364845, metalness:.53, roughness:.54 }))
  materials.set('opal', new T.MeshStandardMaterial({ color:0xffe6b6, emissive:0xffac4c, emissiveIntensity:.42, roughness:.34 }))
  materials.set('enamel', new T.MeshStandardMaterial({ color:0x782d26, roughness:.56 }))
  for(const [name,color] of [['basalt',0x776b5f],['rose',0xb87861]]) {
    const m=new T.MeshStandardMaterial({color,map:materials.get('sand').map,roughness:.98})
    m.name=name; materials.set(name,m)
  }
  materials.set('tile',kit.mat('tile'))
  const cube = new T.BoxGeometry()
  const shapes = new Map()
  function shape(key, create) {
    if (!shapes.has(key)) shapes.set(key, create())
    return shapes.get(key)
  }
  function put(g, geometry, material, x, y, z) {
    const m = new T.Mesh(geometry, materials.get(material))
    m.position.set(x,y,z)
    g.add(m)
    return m
  }
  function group(g,x,y,z,angle=0) {
    const h = new T.Group()
    h.position.set(x,y,z)
    h.rotation.y = angle
    g.add(h)
    return h
  }
  function box(g,m,x,y,z,w,h,d) {
    const o = put(g,cube,m,x,y,z)
    o.scale.set(w,h,d)
    return o
  }
  function pin(g,m,x,y,z,r,h,top=r,n=8) {
    const geo = shape([r,top,h,n].join('/'), () => new T.CylinderGeometry(top,r,h,n))
    return put(g,geo,m,x,y,z)
  }
  function bar(g,m,a,b,w,d=w) {
    const axis = new V(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const length = axis.length()
    const o = box(g,m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,length,d)
    o.quaternion.setFromUnitVectors(up,axis.multiplyScalar(1/length))
    return o
  }
  // Polygon profiles use local X for width, +Z points towards the viewer.
  function profile(g,m,xy,x,y,z,depth) {
    const geo = shape('p'+xy.flat().join(',')+'/'+depth, () => {
      const outline = new T.Shape(xy.map(v=>new T.Vector2(v[0],v[1])))
      return new T.ExtrudeGeometry(outline, { depth, bevelEnabled:false, steps:1 })
    })
    return put(g,geo,m,x,y,z)
  }
  function arc(radius,a=0,b=pi,steps=16) {
    return Array.from({length:steps+1},(_,i) => {
      const u = a + (b-a)*i/steps
      return [cos(u)*radius, sin(u)*radius]
    })
  }
  function archBand(g,m,x,y,z,r,R,d,a=0,b=pi,n=20) {
    return profile(g,m,[...arc(r,a,b,n),...arc(R,b,a,n)],x,y,z,d)
  }
  function disc(g,m,x,y,z,r,h,n=16) {
    const o = pin(g,m,x,y,z,r,h,r,n)
    o.rotation.x = pi/2
    return o
  }
  function hipRoof(g,m,x,y,z,w,d,h,tw,td) {
    const geo = shape('h'+[w,d,h,tw,td].join('/'), () => {
      const p = [], uv = []
      const a = [[-w/2,0,d/2],[w/2,0,d/2],[w/2,0,-d/2],[-w/2,0,-d/2]]
      const b = [[-tw/2,h,td/2],[tw/2,h,td/2],[tw/2,h,-td/2],[-tw/2,h,-td/2]]
      for(let i=0;i<4;i++) {
        const j=(i+1)%4
        p.push(...a[i],...a[j],...b[j],...a[i],...b[j],...b[i])
        uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
      }
      p.push(...b[0],...b[1],...b[2],...b[0],...b[2],...b[3])
      uv.push(0,0,1,0,1,1,0,0,1,1,0,1)
      const geom = new T.BufferGeometry()
      geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
      geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      geom.computeVertexNormals()
      return geom
    })
    return put(g,geo,m,x,y,z)
  }
  function finial(g,x,y,z,h=1.5) {
    pin(g,'dark',x,y+h*.45,z,.054,h*.95,.023,6)
    pin(g,'brass',x,y+h*.42,z,.14,.21,.08,8)
    pin(g,'brass',x,y+h*.91,z,.084,h*.32,0,6)
  }
  function windowArch(g,x,y,z,w,h,frame=true) {
    const r=w/2, spring=h-r
    const arch = [[-r,-spring],[r,-spring],...arc(r,0,pi,7)]
    profile(g,'shadow',arch,x,y+spring,z-.045,.092)
    box(g,'glass',x,y+spring*.5,z+.053,w*.8,spring*.85,.025)
    if(frame) {
      archBand(g,'light',x,y+spring,z,r,r+.14,.14,0,pi,8)
      for (const s of sides) {
        box(g,'light',x+s*(r+.062),y+spring/2,z+.07,.122,spring,.15)
        box(g,'sand',x+s*(r+.062),y+spring,z+.112,.21,.13,.2)
      }
      box(g,'dark',x,y+spring*.5,z+.08,.055,spring,.048)
    }
    box(g,'light',x,y-.07,z+.075,w+.35,.14,.25)
  }
  function clock(g,y) {
    disc(g,'sand',0,y,.10,1.56,.37,32)
    disc(g,'light',0,y,.28,1.41,.2,32)
    disc(g,'brass',0,y,.39,1.24,.12,32)
    disc(g,'shadow',0,y,.453,1.15,.06,32)
    for (let i=0;i<12;i++) {
      const t=i*pi/6, letters=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i]
      const mark=group(g,.928*sin(t),y+.928*cos(t),.513)
      mark.rotation.z=-t
      for(let j=0;j<letters.length;j++) {
        const c=letters[j],x=(j-.5*(letters.length-1))*.097
        if(c==='I')box(mark,'brass',x,0,0,.026,.188,.041)
        else for(const s of sides)bar(mark,'brass',[x+(c==='V'?0:-s*.039),-.103,0],[x+s*.039,.103,0],.021,.031)
      }
    }
    archBand(g,'brass',0,y,.487,.769,.803,.024,0,2*pi,32)
    bar(g,'brass',[0,y,.546],[-.57,y+.33,.546],.095)
    bar(g,'brass',[0,y,.55],[.75,y+.46,.55],.066)
    disc(g,'brass',0,y,.58,.106,.08,8)
  }
  function shield(g,x,y,z,style) {
    const crest = group(g,x,y,z)
    const shape = [[-.54,.57],[.54,.57],[.54,-.055],[.42,-.34],[0,-.63],[-.42,-.34],[-.54,-.055]]
    profile(crest,'light',shape,0,0,0,.17)
    profile(crest,style===0?'enamel':'rose',shape.map(([u,v])=>[u*.85,v*.85]),0,0,.17,.06)
    if(style===0) {
      disc(crest,'brass',-.26,.273,.242,.077,.061,6)
      // Schlüssel von Worms
      disc(crest,'brass',-.14,-.16,.247,.154,.05,12)
      disc(crest,'enamel',-.14,-.16,.278,.081,.025,12)
      bar(crest,'brass',[-.08,-.11,.26],[.22,.37,.26],.071)
      bar(crest,'brass',[.2,.34,.26],[.052,.423,.26],.085)
      bar(crest,'brass',[.105,.207,.26],[-.048,.305,.26],.07)
    } else if (style===2) {
      // Stilisierter, nach heraldisch rechts steigender Löwe.
      profile(crest,'brass',[
        [-.28,.32],[-.16,.33],[-.09,.4],[-.07,.34],[.02,.37],[.01,.22],
        [.09,.07],[.15,-.08],[.23,-.16],[.27,-.33],[.11,-.36],[.12,-.29],
        [.18,-.26],[.01,-.16],[-.13,-.32],[-.29,-.29],[-.27,-.21],[-.16,-.22],
        [-.08,-.06],[-.14,.02],[-.3,-.05],[-.34,.04],[-.18,.13],[-.32,.19],
        [-.36,.3],[-.29,.29],[-.24,.23],[-.12,.19],[-.12,.24],[-.25,.25]
      ],0,0,.235,.052)
      profile(crest,'brass',[
        [.11,-.12],[.27,.09],[.27,.23],[.16,.21],[.1,.33],[.24,.4],
        [.19,.33],[.31,.31],[.35,.24],[.34,.07],[.16,-.15]
      ],0,0,.233,.051)
    } else {
      for (let i=0;i<3;i++) box(crest,'light',0,.32-i*.21,.245,.7,.082,.038)
      box(crest,'brass',0,.012,.27,.112,.81,.055)
    }
    return crest
  }
  function portal(face,citySide) {
    for(const s of sides) {
      // Quader und Pfeiler, die Leibungen bleiben hinter der Portalebene offen.
      box(face,'rose',s*6.66,2.52,.1,1.50,5.04,.29)
      for (let i=0;i<9;i++)
        box(face,i%3?'sand':'rose',s*7.52,.275+i*.536,.19,.52,.509,.58)
      for(const [u,r,m] of [[6.05,.154,'rose'],[6.39,.191,'sand'],[6.84,.216,'rose'],[7.17,.155,'sand']]) {
        pin(face,m,s*u,2.46,.262,r,4.35,r,10)
        box(face,'rose',s*u,.32,.24,r*2.35,.49,r*2.57)
        pin(face,'rose',s*u,4.6,.27,r,.35,r*1.35,8)
      }
      for(const [y,h,d] of [[.135,.27,.68],[4.685,.23,.7],[4.912,.223,.88]])
        box(face,'rose',s*6.88,y,d*.39,1.99,h,d)
      for(let j=0;j<7;j++) box(face,'sand',s*8.46,1.03+j*1.36,.097,.96,1.31,.27)
      box(face,'rose',s*8.46,4.889,.14,1.15,.24,.46)
    }
    archBand(face,'shadow',0,4.9,.004,5.9,7.53,.152,0,pi,40)
    archBand(face,'rose',0,4.9,.1,5.90,6.12,.34,0,pi,40)
    archBand(face,'sand',0,4.9,.098,6.18,6.45,.24,0,pi,40)
    archBand(face,'rose',0,4.9,.12,6.45,6.63,.43,0,pi,40)
    archBand(face,'rose',0,4.9,.082,7.39,7.59,.48,0,pi,40)
    for(let i=0;i<35;i++) {
      const a=i*pi/35
      archBand(face,i%4===0?'rose':'sand',0,4.9,.14,6.67,7.36,.29,a+.0019,a+pi/35-.0019,2)
    }
    profile(face,'rose',[[-.44,0],[.44,0],[.65,1.17],[-.65,1.17]],0,11.31,.34,.35)
    // West: hessischer Löwe. Ost: Schlussstein und Wormser Schlüssel über der Uhr.
    if(citySide) {
      shield(face,0,13.16,.22,2).scale.setScalar(1.47)
      box(face,'sand',0,12.54,.18,4.2,.51,.28)
      for(const s of sides)for(const y of [12.42,12.65])
        box(face,'rose',s*1.35,y,.34,1.56,.055,.05)
    } else {
      shield(face,0,18.61,.12,0).scale.setScalar(2.1)
      for(const s of sides){
        disc(face,'rose',s*.29,11.94,.76,.17,.17,8)
        disc(face,'shadow',s*.24,11.97,.865,.068,.07,8)
      }
      pin(face,'sand',0,11.82,.77,.08,.42,.18,6)
      archBand(face,'rose',0,11.49,.77,.12,.19,.09,0,pi,7)
    }
    clock(face,15.1)
    // Paired transom windows after the frontal photograph and the Glaser postcard.
    for(const s of sides){
      const x=s*3.48
      profile(face,'rose',[[-1.71,-2.16],[1.71,-2.16],...arc(1.71,0,pi,16)],x,15.16,.01,.18)
      archBand(face,'sand',x,15.16,.11,1.65,1.82,.19)
      box(face,'sand',x,18.61,.1,3.55,2.88,.27)
      box(face,'rose',x,18.64,.26,3.21,2.62,.12)
      for(const u of sides){
        for(const [y,h] of [[14.16,1.41],[18.06,.86],[19.22,.71]]) {
          box(face,'shadow',x+u*.72,y,.38,1.28,h,.11)
          box(face,'glass',x+u*.72,y-.054,.44,1.08,h*.75,.04)
        }
      }
      pin(face,'sand',x,14.18,.43,.18,1.45,.104)
      for(const y of [13.41,14.88])box(face,'sand',x,y,.39,.39,.17,.36)
      box(face,'shadow',x,15.59,.23,1.24,.62,.16)
      box(face,'glass',x,15.54,.325,1.02,.37,.05)
      for (const y of [13,17.22,20.03]) box(face,'sand',x,y,.25,3.64,.15,.57)
      for(const h of [13.52,17.5]) box(face,'shadow',s*6.16,h,.033,.23,1.04,.082)
    }
    // Arkadenfries, darüber drei quadratische Fenster oder Stadtwappen.
    box(face,'sand',0,21.14,.095,18.96,2.03,.22)
    for(let i=-6;i<=6;i++){
      const x=i*1.23
      profile(face,'shadow',[[-.44,-1],[.44,-1],...arc(.44,0,pi,7)],x,21.39,.21,.068)
      if(Math.abs(i)>=2 && Math.abs(i)<=4) {
        box(face,'glass',x,21.02,.288,.71,1.03,.046)
        for(const y of [20.82,21.24])box(face,'wood',x,y,.333,.77,.065,.044)
      }
      archBand(face,'rose',x,21.39,.23,.44,.56,.11,0,pi,8)
    }
    box(face,'sand',0,23.71,.145,19.5,3.13,.37)
    for(const [y,h] of [[22.12,.24],[25.15,.22]])box(face,'rose',0,y,.24,19.86,h,.62)
    for(let j=-1;j<=1;j++){
      const x=j*3.66
      box(face,'rose',x,24.1,.37,1.61,1.97,.19)
      box(face,'shadow',x,24.1,.48,1.04,1.51,.13)
      box(face,'glass',x,24.02,.56,.8,1.14,.06)
      box(face,'sand',x,23.31,.49,1.64,.15,.48)
      if(citySide)shield(face,x,22.72,.38,1).scale.setScalar(.81)
    }
  }
  function dormer(g,x,y,z,w=1.66,h=1.69) {
    box(g,'roof',x,y+h*.38,z-.71,w,h*.82,1.44)
    box(g,'shadow',x,y+h*.37,z+.018,w*.89,h*.65,.08)
    box(g,'glass',x,y+h*.34,z+.068,w*.63,h*.41,.05)
    box(g,'wood',x,y+h*.36,z+.092,.081,h*.58,.07)
    box(g,'roof',x,y+h*.96,z-.51,w+.35,.19,1.87).rotation.x=.39
  }
  function buildGate() {
    const g = new T.Group()
    g.name = 'Brückentor'
    const wall = group(g,-5.7,0,0,pi/2)
    const opening = [[-9.75,-.26],[-5.9,-.26],...arc(5.9,pi,0,40).map(([x,y])=>[x,y+4.9]),
      [5.9,-.26],[9.75,-.26],[9.75,25.17],[-9.75,25.17]]
    profile(wall,'basalt',opening,0,0,0,11.4)
    for(const s of sides) {
      const face=group(g,s*5.7,0,0,s*pi/2)
      portal(face,s===-1)
      for (const at of [1.01,4.15]) {
        archBand(face,'sand',0,4.90,-at,5.827,5.93,.36,0,pi,40)
        for(const z of sides) box(face,'sand',z*5.876,2.45,-at+.18,.106,4.9,.36)
      }
      const flank=group(g,0,0,s*9.75,s===1?0:pi)
      for(let k=-1;k<=1;k++) {
        for(const y of [12.6,15.3,17.41])box(flank,'shadow',k*1.96,y,.038,.52,.97,.081)
        if(k)windowArch(flank,k*2.35,22.81,.38,.76,1.62)
        windowArch(flank,k*2.15,1.74,.026,.81,1.38)
      }
      box(flank,'sand',0,23.52,.184,11.41,3.53,.39)
      for(let i=-4;i<=4;i++) windowArch(flank,i*1.06,20.28,.07,.63,1.35,false)
      box(flank,'rose',0,22.06,.21,11.63,.32,.61)
      box(flank,'basalt',0,2.34,.4,11.4,4.58,.82)
      for(let j=-1;j<=1;j++)windowArch(flank,j*1.89,2.28,.82,.75,1.62)
      hipRoof(flank,'tile',0,4.53,.3,11.18,1.95,2.51,10.6,.25)
      // Kassenstube hinter dem Straßenbogen, noch keine nachträglichen Seitendurchbrüche.
      const inner=group(g,0,0,s*5.9,s===1?pi:0)
      for(const j of sides) {
        box(inner,'wood',j*2.72,1.72,.095,2.21,1.68,.17)
        box(inner,'shadow',j*2.72,1.75,.2,1.88,1.35,.08)
        box(inner,'glass',j*2.72,1.91,.25,1.73,.73,.05)
        for(let l=-2;l<=2;l++)box(inner,'iron',j*2.72+l*.32,1.81,.299,.041,1.12,.046)
        box(inner,'sand',j*2.72,1.08,.23,2.38,.13,.61)
      }
      windowArch(inner,0,.15,.02,1.23,2.89)
      box(inner,'wood',0,1.29,.19,1.16,2.31,.12)
      for(const h of [.59,2.05])box(inner,'iron',0,h,.28,1.12,.115,.054)
      disc(inner,'brass',.35,1.14,.33,.069,.083,8)
      // Tall round stair turrets face inland. Small gabled oriels and toll annexes face the river.
      const stair=group(g,-5.14,0,s*9.16)
      pin(stair,'basalt',0,11.8,0,1.8,23.9,1.83,16)
      pin(stair,'sand',0,23.62,0,1.83,3.47,1.99,12)
      for(const [y,h,r,m] of [[.45,1.1,2.0,'stone'],[1.16,.29,1.97,'sand'],[4.9,.19,1.94,'rose'],[19.8,.4,1.91,'rose'],[22.04,.28,2.03,'sand'],[25.29,.36,2.11,'rose']])
        pin(stair,m,0,y,0,r,h,r,12)
      for(let j=0;j<7;j++){
        const slit=group(stair,0,0,0,-pi/2+s*(j%2?.63:0))
        box(slit,'shadow',0,1.83+2.55*j,1.809,.39,.91,.061)
      }
      for(let i=0;i<5;i++){
        const slit=group(stair,0,0,0,-pi/2+s*(.69-i*.62))
        box(slit,'shadow',0,23.84,1.935,.63,1.21,.08)
        box(slit,'rose',0,22.52,1.952,.28,.7,.21)
      }
      pin(stair,'roof',0,25.93,0,2.47,1.1,1.84,8)
      pin(stair,'roof',0,31.11,0,1.84,9.26,.07,8)
      finial(stair,0,35.57,0,1.22)
      const oriel=group(g,5.57,0,s*8.15,pi/2)
      for(let i=0;i<30;i++)box(oriel,'rose',s*(.87+(i%2)*.13),10.18+i*.342,.187,1.18,.331,.49)
      for(let j=-1;j<=1;j++){
        box(oriel,'rose',j*1.12,21,.51,.48,2.03,.39)
        box(oriel,'sand',j*1.12,21.53,.79,.52,1.12,.56)
      }
      box(oriel,'sand',0,22.03,.57,3.64,.39,1.85)
      box(oriel,'sand',0,24.26,.57,3.42,4.19,1.75)
      windowArch(oriel,0,23.43,1.448,.78,1.73)
      hipRoof(oriel,'roof',0,26.24,.52,4.11,2.58,4.33,.07,.08)
      finial(oriel,0,30.52,.52,.85)
      const toll=group(g,5.34,0,s*9.6)
      pin(toll,'basalt',0,2.98,0,1.99,6.05,1.91,16)
      for(const y of [.23,2.98,3.49,5.75])pin(toll,'rose',0,y,0,2.04,.23,2.04,16)
      for(let j=0;j<4;j++) {
        const a=group(toll,0,0,0,pi/2+s*(.72-j*.69))
        box(a,'shadow',0,4.58,1.94,.52,.91,.14)
      }
      for(let j=0;j<7;j++)pin(toll,'stone',0,6.22+j*.52,0,2.16-j*.29,.54,1.8-j*.29,16)
      box(g,'basalt',0,31.3,s*6.52,1.31,9.52,1.29)
      box(g,'rose',0,36.03,s*6.52,1.65,.46,1.56)
      for(const t of sides)pin(g,'tile',t*.31,36.56,s*6.52,.19,.78)
    }
    box(g,'rose',0,25.22,0,12.47,.38,20.85)
    hipRoof(g,'roof',0,25.39,0,12.8,21.21,13.23,.37,7.16)
    box(g,'copper',0,38.62,0,.39,.23,7.42)
    for(const s of sides) {
      finial(g,0,38.64,s*3.59,1.78)
      box(g,'iron',0,39.89,s*3.59,.06,.37,.84)
      const roof=group(g,0,0,0,s*pi/2)
      for(const u of sides)dormer(roof,u*3.54,28.28,5.12,1.58,1.53)
      dormer(roof,0,33.35,2.97,1.41,1.55)
    }
    return g
  }
  function masonry() {
    // Layered sandstone abutments. Round ends divide the river current.
    for(const x of [0,131,245,349]) {
      const gate = x===0 || x===349
      const w = gate ? 13.41 : 8.6
      const half = gate ? 9.02 : 4.49
      const pier = group(bridge,x,0,0)
      function course(y,h,extra,material) {
        const d=w+extra
        box(pier,material,0,y,0,d,h,half*2)
        for(const s of sides) {
          if(gate) {
            pin(pier,material,0,y,s*half,d/2,h,d/2,4).scale.z=.45
          } else {
            pin(pier,material,0,y,s*half,d/2,h,d/2,12)
          }
        }
      }
      course(-16,4.76,2.4,'stone')
      course(-13.45,.31,2.57,'light')
      course(-12.98,.65,1.31,'stone')
      course(-12.52,.31,1.51,'light')
      course(-6.48,11.8,0,'sand')
      course(-.51,.76,.44,'stone')
      for(let j=0;j<12;j++) {
        const y=-11.80+j*.939
        for(const s of sides) {
          if (!gate) {
            pin(pier,j%4?'sand':'light',0,y,s*half,w/2+.059,.89,w/2+.059,12)
          }
          for(const t of sides) box(pier,'light',t*(w*.5-.24),y,s*(half-.51),.61,.91,1.21)
        }
      }
      if(gate) {
        for(const s of sides) {
          const wall=group(pier,0,0,s*half,s===1?0:pi)
          for(const u of [-1,1]) {
            const facet = group(wall,u*1.35,0,(w/2-1.35)*.45,u*Math.atan(.45))
            windowArch(facet,0,-8,.008,.69,1.73)
            windowArch(facet,0,-4.04,.008,.69,1.73)
          }
          for(const t of sides) {
            const towerBase=group(pier,t*5.5,0,s*9.04)
            pin(towerBase,'sand',0,-6.27,0,1.67,12.6,1.67,12)
            pin(towerBase,'light',0,-11.91,0,1.95,.36,1.89,12)
            pin(towerBase,'stone',0,-13.02,0,2.31,1.91,1.95,12)
            pin(towerBase,'light',0,-.55,0,1.95,.31,1.91,12)
          }
        }
      } else {
        for(const s of sides) {
          const z=s*(half+2.16)
          box(pier,'rose',0,-.11,z,4.51,2.05,1.91)
          box(pier,'sand',0,1.06,z,4.73,.34,2.09)
          // Small projecting lookouts and corbelled shoulders over the river piers.
          pin(pier,'rose',0,-1.62,8.22*s,1.03,3.98,2.52,10)
          pin(pier,'sand',0,.61,8.22*s,2.53,.81,2.53,10)
          pin(pier,'rose',0,1.11,8.22*s,2.68,.22,2.68,10)
          for(const j of [-2,-1,0,1,2]){
            const a=j*pi/5
            box(pier,'sand',2.24*sin(a),1.48,s*(8.22+2.24*cos(a)),1.0,.62,.74).rotation.y=s*a
          }
          lamp(pier,0,1.19,7.19*s)
        }
      }
    }
  }
  function span(x1,x2,count) {
    // Parabolic open-spandrel lattice arches below both edges of the deck.
    const bottom = t => -1.61 - (x2-x1)*.105*(2*t-1)**2
    const width=x2-x1, step=width/count
    const arch = group(bridge,x1,0,0)
    for (let j=0;j<count;j++) {
      const a=j*step,b=(j+1)*step,ya=bottom(j/count),yb=bottom((j+1)/count)
      for (const s of sides) {
        const z=s*5
        bar(arch,'iron',[a,ya,z],[b,yb,z],.41,.57)
        bar(arch,'dark',[a,ya-1.42,z],[b,yb-1.42,z],.26,.52)
        bar(arch,'iron',[a,ya-1.42,z],[b,yb,z],.15,.22)
        bar(arch,'iron',[a,ya,z],[b,yb-1.42,z],.15,.22)
        box(arch,'iron',a,ya-.72,z,.205,1.43,.34)
        const height=-.91-ya
        if(j%2===0)box(arch,'iron',a,ya+height/2,z,.24,height,.34)
        box(arch,'dark',a,ya,z,.49,.59,.59)
      }
      if (j%2===0) {
        bar(arch,'iron',[a,ya-.52,-5],[b+step,bottom((j+2)/count)-.52,5],.17)
        bar(arch,'iron',[a,ya-.52,5],[b+step,bottom((j+2)/count)-.52,-5],.17)
        box(arch,'dark',a,ya-.67,0,.29,.26,10)
      }
      box(arch,'iron',a,-.82,0,.23,.47,11.9)
    }
  }
  function lamp(g,x,y,z) {
    const post=group(g,x,y,z)
    pin(post,'iron',0,.31,0,.174,.62,.155)
    pin(post,'dark',0,.064,0,.232,.13,.215)
    pin(post,'brass',0,.67,0,.167,.096,.128)
    pin(post,'iron',0,1.86,0,.103,2.36,.063)
    pin(post,'dark',0,2.90,0,.109,.16,.124)
    pin(post,'brass',0,3.051,0,.074,.11,.086)
    pin(post,'dark',0,3.177,0,.091,.18,.245,6)
    pin(post,'opal',0,3.536,0,.214,.571,.302,6)
    for(let i=0;i<6;i++) {
      const u=i*pi/3
      bar(post,'iron',[.23*sin(u),3.251,.23*cos(u)],[.308*sin(u),3.822,.308*cos(u)],.028)
    }
    pin(post,'iron',0,3.839,0,.355,.072,.362,6)
    pin(post,'dark',0,3.994,0,.36,.25,.041,6)
    pin(post,'brass',0,4.161,0,.066,.148,.016,6)
  }
  function railing(start,end,z) {
    const r=group(bridge,start,.12,z)
    const length=end-start, n=Math.round(length/2.42), step=length/n
    box(r,'iron',length*.5,.135,0,length,.079,.081)
    box(r,'iron',length*.5,.977,0,length,.081,.087)
    box(r,'dark',length*.5,1.077,0,length,.097,.14)
    for(let i=0;i<=n;i++) {
      const x=i*step
      box(r,'iron',x,.535,0,.092,1.087,.092)
      box(r,'dark',x,.106,0,.154,.212,.149)
      if(i===n) continue
      for(const s of sides) {
        const y=.554+.402*s
        bar(r,'iron',[x,y,0],[x+step*.5,.554-.402*s,0],.039,.044)
        bar(r,'iron',[x+step*.5,.554-.402*s,0],[x+step,y,0],.039,.044)
      }
      box(r,'iron',x+step*.5,.551,0,.045,.84,.05)
    }
  }
  function roadway() {
    box(bridge,'stone',174.5,-.391,0,433,.528,11.81)
    box(bridge,'pave',174.5,-.066,0,433,.132,8.52)
    for(const s of sides) {
      box(bridge,'stone',174.5,-.009,s*5.057,433,.258,1.594)
      box(bridge,'light',174.5,.038,s*4.34,433,.18,.19)
      box(bridge,'iron',174.5,-.641,s*5.808,433,.67,.23)
      for(const y of [-.38,-.94]) box(bridge,'dark',174.5,y,s*5.843,433,.078,.31)
      box(bridge,'stone',174.5,-.07,s*5.828,433,.41,.19)
      const intervals=[[-42,-6.77],[6.77,26.01],[31.99,128.81],[133.19,242.81],[247.19,342.23],[355.77,391]]
      for(const [a,b] of intervals) railing(a,b,s*5.735)
      for(const x of [-36,-15,14,41,61,81,101,121,139,159,179,197,217,237,253,273,293,313,333,364,385])
        lamp(bridge,x,.12,s*5.41)
    }
  }
  masonry()
  // DIB 4/2021, S. 29. Historic openings measured between arch bearings.
  span(32.3,126.7,32)
  span(135.3,240.9,36)
  span(249.5,343.9,32)
  roadway()
  const gate = buildGate()
  bridge.add(gate)
  const eastGate=gate.clone()
  eastGate.rotation.y=pi
  eastGate.position.x=349
  bridge.add(eastGate)
  return bridge
}
