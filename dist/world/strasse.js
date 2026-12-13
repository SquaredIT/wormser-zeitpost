/**
 * Wormser Markt um 1900. Frei komponierte Staffage in Metern.
 * Alle drei Objekte stehen auf Y=0, ihre Schauseite zeigt nach +Z.
 */
const palettes = new WeakMap()
const ensembles = new WeakMap()
const both = [-1,1]
const pi = Math.PI
function atelier(T,kit,name) {
  const root = new T.Group()
  root.name = name
  let mats = palettes.get(kit)
  if (!mats) {
    mats = { wood:kit.mat('wood'), metal:kit.mat('dark'), brass:kit.mat('brass') }
    const colors = {
      oak:0xa26b3c, willow:0xc49156, umber:0x603919, cream:0xf9e7bc, wine:0x8a3026,
      apple:0xbf3624, pear:0xb8b441, carrot:0xef8833, leaf:0x647b36, cabbage:0x93aa50,
      ink:0x252326, navy:0x374050, ochre:0xd19c44, berry:0x66253a, linen:0xede0c2,
      hair:0x422a20, skin:0xc88b66, rose:0xe5ad88, brow:0x513226, pine:0x325348
    }
    for (const [key,color] of Object.entries(colors))
      mats[key] = new T.MeshStandardMaterial({name:'Markt · '+key,color,roughness:.88})
    palettes.set(kit,mats)
  }
  const cube = new T.BoxGeometry(), fruit = new T.IcosahedronGeometry(1,0)
  const up = new T.Vector3(0,1,0)
  function add(g,geo,mat,x,y,z) {
    const mesh = new T.Mesh(geo,mats[mat])
    mesh.position.set(x,y,z)
    g.add(mesh)
    return mesh
  }
  function place(g,x,y,z,angle=0) {
    const h = new T.Group()
    h.position.set(x,y,z)
    h.rotation.y=angle
    g.add(h)
    return h
  }
  function box(g,m,x,y,z,w,h,d) {
    const o = add(g,cube,m,x,y,z)
    o.scale.set(w,h,d)
    return o
  }
  function beam(g,m,a,b,r,d=r) {
    const v = new T.Vector3(...a), dir=new T.Vector3(...b).sub(v)
    const o=box(g,m,...v.addScaledVector(dir,.5).toArray(),r,dir.length(),d)
    o.quaternion.setFromUnitVectors(up,dir.normalize())
    return o
  }
  function round(g,m,x,y,z,w,h=w,d=w) {
    const o=add(g,fruit,m,x,y,z)
    o.scale.set(w,h,d)
    return o
  }
  function pin(g,m,x,y,z,r,h,top=r,n=8) {
    return add(g,new T.CylinderGeometry(top,r,h,n),m,x,y,z)
  }
  // Loft between oval sections. Each section is [height,width radius,depth radius,cx,cz].
  function loft(g,m,rows,n=10) {
    const p=[],uv=[],index=[]
    rows.forEach(([y,w,d,x=0,z=0],j)=>{
      for(let i=0;i<n;i++) {
        const a=i*2*pi/n
        p.push(x+w*Math.sin(a),y,z+d*Math.cos(a))
        uv.push(i/n,j/(rows.length-1))
        const b=(j+1)*n+i, c=(j+1)*n+(i+1)%n
        if(j<rows.length-1) index.push(b-n,c-n,c,b-n,c,b)
      }
    })
    const last=(rows.length-1)*n
    for(let i=1;i<n-1;i++) index.push(0,i+1,i,last,last+i,last+i+1)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geo.setIndex(index)
    geo.computeVertexNormals()
    return add(g,geo,m,0,0,0)
  }
  // Produce in shallow, slatted fruit crates. A deterministic pattern avoids
  // a uniformly spaced grid and keeps the arrangement identical on reload.
  function crate(g,x,y,z,w,d,kind,full=true) {
    const a=place(g,x,y,z)
    box(a,'oak',0,.024,0,w,.048,d)
    for(const s of both) {
      for (const t of both) box(a,'willow',s*(w*.5-.045),.113,t*(d*.5-.044),.053,.218,.048)
      for (const level of [.082,.158]) {
        box(a,'willow',0,level,s*(d*.5-.012),w,.063,.024)
        box(a,'oak',s*(w*.5-.014),level,0,.028,.063,d-.048)
      }
    }
    if (!full) return
    const greens=kind==='cabbage', carrots=kind==='carrot'
    const nx=Math.max(2,Math.floor(w/(greens?.189:.151))), nz=Math.max(2,Math.floor(d/(greens?.19:.157)))
    box(a,greens?'leaf':'umber',0,.101,0,w-.076,.092,d-.069)
    for(let i=0;i<nx;i++) for(let j=0;j<nz;j++) {
      const t=19*i+37*j+11, u=(i+.5-nx*.5)*(w-.067)/nx+.009*Math.sin(t)
      const v=(j+.5-nz*.5)*(d-.069)/nz+.008*Math.cos(t)
      const Y=.198+.018*Math.sin(.63*t), r=(greens?.098:.073)+.006*Math.sin(t*2)
      if(carrots) {
        const b=pin(a,'carrot',u,Y,v,.009,.181,.045,5)
        b.rotation.x=-.83
        round(a,'leaf',u,Y+.08,v-.082,.033,.052,.03).rotation.x=-.7
      } else {
        round(a,kind,u,Y,v,r,greens?r*.88:r*1.03,r).rotation.y=t*.38
        if(greens) round(a,'leaf',u+r*.39,Y+.022,v,r*.68,r*.84,r*.9).rotation.z=.42
        else if((i+j)%3===1)
          round(a,'leaf',u+.01,Y+r*.94,v,.035,.01,.019).rotation.z=.42
      }
    }
  }
  return {root,add,place,box,beam,round,pin,loft,crate}
}

export function makeCart(T,kit) {
  const {root,place,add,box,beam,pin,crate}=atelier(T,kit,'Handkarren mit Marktgemüse')
  const wagon=place(root,-.55,0,0)
  pin(wagon,'metal',0,.526,0,.045,1.58,.045,10).rotation.x=pi/2
  for(const s of both) {
    const w=place(wagon,0,.526,s*.681)
    add(w,new T.TorusGeometry(.476,.043,6,24),'oak',0,0,0)
    add(w,new T.CylinderGeometry(.526,.526,.072,24,1,true),'metal',0,0,0).rotation.x=pi/2
    for(let i=0;i<12;i++){
      const a=i*pi/6
      beam(w,'oak',[0,0,0],[.47*Math.sin(a),.47*Math.cos(a),0],.033,.036)
    }
    pin(w,'wood',0,0,0,.099,.206,.099,12).rotation.x=pi/2
    pin(w,'metal',0,0,s*.105,.08,.035,.08,10).rotation.x=pi/2
    pin(w,'brass',0,0,s*.129,.038,.03,.038,6).rotation.x=pi/2
    box(wagon,'wood',0,.622,s*.36,2.13,.124,.113)
    beam(wagon,'oak',[.56,.60,s*.38],[2.12,.813,s*.466],.086,.081)
    pin(wagon,'wood',2.03,.797,s*.461,.048,.29,.047,8).rotation.z=pi/2+.136
    box(wagon,'wood',.83,.327,s*.37,.086,.654,.085)
    beam(wagon,'oak',[.83,.121,s*.37],[.395,.61,s*.37],.044)
    for(const y of [.786,.93]) {
      box(wagon,'oak',0,y,s*.551,2.03,.124,.04)
      box(wagon,'wood',s*.994,y,0,.046,.124,1.06)
    }
    for(const x of [-.923,0,.923]) {
      box(wagon,'wood',x,.856,s*.585,.071,.472,.056)
      for(const y of [.786,.925]) pin(wagon,'metal',x,y,s*.618,.014,.025,.014,6).rotation.x=pi/2
    }
  }
  for(let i=0;i<7;i++) box(wagon,'willow',0,.705,(i-3)*.153,2.07,.049,.147)
  box(wagon,'wood',0,.804,0,1.9,.15,1.017)
  crate(wagon,-.628,.88,-.25,.592,.478,'carrot')
  crate(wagon,-.628,.88,.25,.592,.478,'apple')
  crate(wagon,0,.88,0,.616,.884,'cabbage')
  crate(wagon,.639,.88,-.244,.609,.467,'apple',false)
  crate(wagon,.639,1.106,-.244,.597,.465,'pear')
  crate(wagon,.639,.88,.26,.605,.488,'carrot')
  return root
}

export function makeStand(T,kit) {
  const {root,box,beam,pin,crate}=atelier(T,kit,'Obststand mit gestreifter Markise')
  for(const s of both) {
    for(const t of both) {
      const x=1.28*s,z=.615*t
      box(root,'wood',x,1.087,z,.079,2.174,.086)
      box(root,'metal',x,.064,z,.097,.128,.098)
      beam(root,'oak',[x,1.65,z],[s*.88,2.09,z],.05)
      box(root,'wood',x,.808,z,.107,.099,.117)
    }
    box(root,'wood',1.281*s,1.994,0,.076,.084,1.97)
    box(root,'wood',0,2.076,s*.62,2.782,.082,.068)
    box(root,'oak',0,.248,s*.616,2.64,.084,.079)
    box(root,'wood',1.28*s,2.296,0,.069,.695,.063)
    pin(root,'brass',1.28*s,2.771,0,.054,.15,.014,8)
    for(const t of both)
      beam(root,'oak',[1.28*s,2.008,.996*t],[1.28*s,2.573,0],.061)
  }
  box(root,'wood',0,2.583,0,2.943,.079,.081)
  const width=3/13
  for(let i=-6;i<=6;i++) {
    const m=i%2?'cream':'wine'
    for(const s of both) {
      const x=i*width
      box(root,m,x,2.352,s*.511,width,.049,1.193).rotation.x=s*.531
      // A folded valance below the canvas hides the end of the rafters.
      box(root,m,x,1.973,s*1.014,width,.194,.036)
      const hem=pin(root,m,x,1.884,s*1.014,width*.495,.036,width*.495,10)
      hem.rotation.x=pi/2
    }
  }
  box(root,'oak',0,.855,0,2.766,.089,1.343)
  box(root,'wine',0,.508,.608,2.451,.64,.04)
  for(const y of [.241,.776]) box(root,'cream',0,y,.636,2.463,.032,.024)
  for(let j=-1;j<=1;j++){
    box(root,'oak',j*.799,.973,-.296,.759,.15,.55)
    crate(root,j*.799,1.05,-.298,.746,.542,['pear','carrot','cabbage'][j+1])
    crate(root,j*.799,.901,.318,.747,.549,['apple','cabbage','pear'][j+1])
  }
  return root
}

export function makePeople(T,kit) {
  const {root,place,box,beam,round,pin,loft}=atelier(T,kit,'Ein Spaziergang zu zweit')
  const lady=place(root,-.34,0,.054,.285)
  const man=place(root,.348,0,-.059,-.247)
  // Faces are built around the chin, with separate cheek, hair and hat profiles.
  function portrait(g,y,female) {
    const h=place(g,0,y,.024,female?.21:-.16)
    const complexion=female?'rose':'skin'
    pin(h,complexion,0,-.018,-.015,.057,.127,.053,9)
    loft(h,complexion,[
      [0,.038,.047,0,.042],[.037,.071,.082,0,.019],[.095,.087,.102,0,.009],
      [.153,.089,.104],[.201,.079,.084],[.234,.043,.045]
    ],12)
    loft(h,'hair',[
      [.049,.066,.059,0,-.051],[.124,.095,.086,0,-.034],[.171,.099,.108,0,-.004],
      [.206,.089,.106],[.237,.043,.07]
    ],10)
    for(const s of both) {
      round(h,complexion,.084*s,.093,-.012,.018,.034,.021)
      round(h,'brow',.034*s,.107,.102,.008,.006,.005)
      round(h,'brow',.033*s,.125,.101,.017,.004,.004).rotation.z=-s*.12
    }
    round(h,complexion,0,.085,.11,.015,.026,.023)
    round(h,female?'wine':'brow',0,.045,.099,.018,.004,.004)
    if(female) {
      round(h,'hair',0,.126,-.122,.087,.071,.062)
      for(const s of both) round(h,'hair',.073*s,.157,.034,.039,.042,.061)
      const hat=place(h,0,.207,-.005)
      hat.rotation.z=-.089
      loft(hat,'willow',[
        [-.015,.207,.185],[.006,.21,.188],[.011,.125,.123],
        [.077,.107,.106],[.088,.072,.076]
      ],14)
      pin(hat,'berry',0,.032,0,.13,.033,.122,14)
      for(const [x,y,z,m] of [[-.115,.033,.074,'wine'],[-.132,.05,.016,'cream'],[-.088,.051,.095,'berry']])
        round(hat,m,x,y,z,.038,.032,.039)
      round(hat,'pine',-.158,.093,.027,.029,.085,.019).rotation.z=.64
    } else {
      for(const s of both) round(h,'brow',s*.02,.062,.109,.033,.012,.011).rotation.z=-s*.2
      loft(h,'ink',[
        [.172,.137,.138],[.183,.141,.15],[.19,.103,.119],
        [.243,.099,.113],[.27,.079,.091],[.282,.045,.058]
      ],14)
      loft(h,'navy',[[.188,.106,.12],[.209,.105,.119]],12)
    }
  }
  function shoe(g,x,z) {
    loft(g,'ink',[[0,.054,.12,x,z+.042],[.029,.056,.124,x,z+.042],[.066,.052,.095,x,z+.026],[.101,.045,.056,x,z-.008]],8)
  }
  for(const s of both) {
    shoe(lady,s*.083,s*.042)
    const x=s*.112,z=-s*.044
    shoe(man,x,z)
    loft(man,'navy',[
      [.073,.075,.078,x,z],[.116,.069,.079,x,z],[.452,.075,.077,x,z+.022],
      [.521,.069,.076,x,z+.027],[.81,.091,.098,x*.85,z*.52],[.966,.092,.093,x*.75,z*.35]
    ],9)
  }
  // Walking skirt and the fitted waistband of a high-necked shirtwaist.
  loft(lady,'berry',[
    [.046,.315,.331,0,-.051],[.158,.272,.269,0,-.04],[.52,.184,.174,0,-.016],
    [.849,.176,.141,0,-.018],[.989,.124,.103]
  ],16)
  loft(lady,'wine',[[.086,.303,.314,0,-.046],[.121,.292,.3,0,-.044]],16)
  loft(lady,'linen',[
    [.97,.124,.108],[1.029,.136,.112],[1.181,.175,.133,0,.022],
    [1.251,.182,.123,0,.023],[1.313,.192,.086],[1.364,.086,.073]
  ],12)
  loft(lady,'pine',[[.942,.144,.123],[.989,.13,.112],[1.013,.138,.119]],12)
  pin(lady,'linen',0,1.375,.006,.077,.064,.071,12)
  round(lady,'brass',0,1.356,.084,.019,.024,.014)
  for(const s of both) {
    round(lady,'pine',s*.032,1.34,.086,.038,.018,.016).rotation.z=s*.31
    const a=place(lady,s*.195,0,0)
    loft(a,'linen',[
      [.995,.043,.048,s*.041,.006],[1.056,.055,.062,s*.044,.006],
      [1.211,.069,.072,s*.03],[1.285,.087,.087,s*.016],[1.338,.059,.067]
    ],9)
    const wrist=s===1?[.118,.957,.199]:[-.269,.823,.109]
    const elbow=[s*.237,1.029,.014]
    beam(lady,'linen',elbow,wrist,.084,.086)
    round(lady,'cream',...wrist,.049,.043,.042)
    const hand=s===1?[.067,.955,.216]:[-.266,.763,.118]
    round(lady,'umber',...hand,.04,.063,.042).rotation.z=s===1?-1.35:0
  }
  for(const s of both) beam(lady,'umber',[-.27,.75,.115],[-.275,.613,.111+s*.076],.014)
  const bag=place(lady,-.284,0,.11,.195)
  loft(bag,'umber',[[.451,.071,.12],[.507,.074,.138],[.627,.045,.087]],8)
  box(bag,'brass',0,.624,0,.082,.016,.176)
  portrait(lady,1.409,true)
  // Dark lounge coat, front lapels, watch chain and a cane.
  loft(man,'navy',[
    [.763,.214,.143,0,-.013],[.896,.194,.126],[1.019,.174,.122],
    [1.268,.213,.139],[1.385,.227,.122],[1.426,.129,.09]
  ],12)
  loft(man,'linen',[[1.166,.021,.022,0,.126],[1.392,.103,.062,0,.073],[1.473,.068,.076,0,.015]],8)
  for(const s of both) {
    beam(man,'ink',[s*.107,1.403,.106],[s*.017,1.143,.136],.047,.027)
    box(man,'ink',s*.137,.945,.099,.089,.022,.028)
    const x=s*.239
    const elbow=[s*.262,1.118,s===1?.021:-.027]
    const hand=s===1?[.267,.925,.187]:[-.256,.808,.059]
    loft(man,'navy',[
      [1.087,.052,.061,elbow[0],elbow[2]], [1.159,.062,.065,elbow[0],elbow[2]],
      [1.336,.08,.092,x*.948],[1.39,.068,.076,x*.865]
    ],9)
    beam(man,'navy',elbow,[hand[0],hand[1]+.045,hand[2]-.033],.1,.105)
    round(man,'linen',hand[0],hand[1]+.048,hand[2]-.027,.05,.042,.054)
    round(man,'skin',...hand,.041,.067,.042)
  }
  beam(man,'berry',[0,1.401,.144],[0,1.232,.151],.041,.023)
  round(man,'berry',0,1.409,.141,.034,.04,.026)
  for(const y of [.863,.973,1.083]) round(man,'brass',.014,y,.134,.011)
  beam(man,'brass',[0,1.085,.14],[.091,1.037,.127],.007)
  beam(man,'brass',[.091,1.037,.127],[.143,1.072,.09],.007)
  beam(man,'umber',[.313,.012,.242],[.27,.921,.203],.021)
  pin(man,'brass',.313,.026,.242,.016,.052,.015,8)
  round(man,'brass',.27,.946,.208,.032,.034,.038)
  portrait(man,1.479,false)
  let count=ensembles.get(kit)||0
  ensembles.set(kit,count+1)
  const n=count%5
  const swap=[{}, {berry:0x375146,linen:0xcebcaa,navy:0x544238}, {navy:0x303131,berry:0x55546a,linen:0xcacdd1}, {berry:0x775337,navy:0x504843}, {navy:0x324344,berry:0x283642,linen:0xb3a188}][n]
  const dyed={}
  root.traverse(ob=>{
   if(!ob.isMesh)return
   const c=ob.material.name.split(' · ')[1]
   if(!swap[c])return
   if(!dyed[c]){dyed[c]=ob.material.clone();dyed[c].color.setHex(swap[c])}
   ob.material=dyed[c]
  })
  if(n===1)root.remove(lady)
  if(n===4)root.remove(man)
  root.scale.setScalar([1,.96,1.024,.956,.979][n])
  return root
}
