// Marktbrunnen vor der alten Wache, nach der Postkarte Christian Herbst Nr. 109
// (1899) und Der Wormsgau Bd. 12, S. 134–135, Abb. von 1907. Der Brunnen vor
// der Erneuerung 1908 hatte noch kein Zierbecken. Entfernung des Schwengels
// und Verlust der Attribute sind bis 1907, nicht auf den Tag genau, belegt.
export function makeFountain(T,kit) {
  const root=new T.Group(), p=new T.Group(), pi=Math.PI;
  root.name='Gerechtigkeitsbrunnen · Worms';
  p.rotation.y=-pi/2;root.add(p);
  const stone=kit.mat('stone'),sand=kit.mat('sand'),
    light=kit.mat('light'),patina=kit.mat('copper');
  const worn=new T.MeshStandardMaterial({color:0x967762,roughness:.98});
  const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,8,6),small=new T.SphereGeometry(1,6,4);
  function put(g,m,x=0,y=0,z=0,par=p) {
    const o=new T.Mesh(g,m);par.add(o);o.position.set(x,y,z);return o
  }
  function box(m,x,y,z,w,h,d,par){
    const o=put(cube,m,x,y,z,par);o.scale.set(w,h,d);return o
  }
  function ball(m,x,y,z,rx,ry=rx,rz=rx,par=p){
    const o=put(rx<.081?small:round,m,x,y,z,par);o.scale.set(rx,ry,rz);return o;
  }
  function link(m,a,b,ra,rb=ra,n=7,par=p){
    const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);
    const o=put(new T.CylinderGeometry(rb,ra,d.length(),n,1,true),m,...v.addScaledVector(d,.5).toArray(),par);
    o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
    return o;
  }
  function ring(m,x,y,z,r,w,par=p) {
    const o=put(new T.TorusGeometry(r,w,4,14),m,x,y,z,par);return o;
  }
  function lathe(m,x,y,z,profile,depth=1,par=p,n=10){
    const g=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n);
    const o=put(g,m,x,y,z,par);o.scale.z=depth;return o
  }
  // Vier kurze steinerne Poller um den frei stehenden Pumpbrunnen.
  for(const s of [-1,1])for(const v of [-1,1]){
    lathe(stone,s*1.93,0,v*1.5,[[0,0],[.213,0],[.178,.12],[.137,.891],[.134,.93],[0,.952]],1,p,8)
  }
  box(stone,0,.068,-.357,2.4,.136,1.04);
  box(sand,0,.328,-.357,2.195,.396,.816);
  // Rückwärtige Eimerablage mit seitlichem Rohr.
  for (let x of [-.22,-.72]) {
    link(patina,[x,.039,-1.2],[x,.342,-1.2],.023);
    link(patina,[x,.342,-.746],[x,.342,-1.259],.024);
  }
  for(let n=0;n<5;n++)link(patina,[-.74,.346,-.86-.089*n],[-.2,.346,-.86-.089*n],.016);
  link(patina,[-.47,1.027,-.616],[-.47,1.027,-1.088],.043);
  ball(patina,-.47,1.029,-1.076,.071,.06,.114);
  for(let d of [-1,1])ball(patina,-.47+.051*d,1.058,-1.113,.016,.018,.02);
  // Plinth below the figures
  for(const [m,w,y,h,d] of [
    [stone,2.194,.543,.26,.767],[sand,2.048,.803,.242,.708],
    [sand,2.137,1.045,.079,.76],[light,2.218,1.124,.068,.813],
    [sand,2.273,1.192,.085,.912],[light,2.301,1.277,.037,.935],
    [sand,.938,1.314,.126,.797],[stone,.875,1.431,.143,.749],
    [sand,.834,1.571,.135,.729],[sand,.782,1.698,2.846,.681],
    [light,.905,4.466,.103,.794],[sand,1.012,4.566,.139,.928],
    [stone,1.172,4.697,.057,1.016],[light,1.203,4.752,.069,1.049],
    [sand,.708,4.821,.136,.701],[light,.583,4.955,.114,.562]]){
    box(m,0,y+h/2,-.357,w,h,d);
  }
  for(const s of [-1,1]){
    for(const z of [-.04,-.673])box(light,s*.346,3.069,z,.092,2.755,.098);
    for(const z of [-.009,-.709]){
      const side=z<-.1?-1:1;
      if(s===1){
        box(light,0,3.106,z,.45,2.088,.036);
        box(sand,0,3.106,z+side*.023,.389,1.978,.033);
      }
      box(light,s*.144,3.978,z+side*.044,.09,.121,.043);
      box(light,s*.144,2.227,z+side*.044,.09,.121,.043);
    }
    box(light,s*.387,3.052,-.363,.045,2.04,.446);
    box(sand,s*.419,3.052,-.363,.025,1.96,.367);
    link(sand,[s*.366,4.268,-.035],[s*.425,4.474,-.035],.058,.084);
    ball(light,s*.391,4.412,-.035,.059,.044,.072)
  }
  // Liegender Schlüssel auf beiden Seiten des Aufsatzes und Girlande.
  for(const s of [-1,1]){
    const z=-.357+s*.372;
    ring(light,-.157,4.929,z,.05,.011);
    link(light,[-.11,4.929,z],[.198,4.929,z],.011);
    for(let i=0;i<2;i++)link(light,[.124+.047*i,4.929,z],[.124+.047*i,4.881,z],.015);
  }
  for(let j=-9;j<=9;j++){
    const t=j/9;
    ball(sand,t*.328,4.157+.207*t*t,.077,.039,.061,.052);
    ball(light,t*.328,4.181+.207*t*t,.117,.022,.035,.021)
  }
  // Inscription field and weathered fish mask. No running jet was inferred.
  for (let [i,w] of [.29,.093,.27,.12,.25,.34,.23,.26,.33,.32,.27,.14,.29,.12,.31,.29].entries()) {
    box(worn,0,3.83-i*.092,.041,w,.016,.012)
  }
  ball(sand,0,.9,.097,.192,.202,.095);
  for(let i=0;i<8;i++)ball(light,.156*Math.sin(i*pi/4),.891+.131*Math.cos(i*pi/4),.114,.061,.053,.04);
  for(const v of [-1,1])ball(worn,.097*v,.964,.179,.033,.031,.029);
  ball(worn,0,.857,.202,.091,.052,.016);
  ring(sand,0,.86,.206,.081,.017).scale.y=.68;
  // Flanking sandstone figures. Limbs are assembled in local coordinates.
  function sculpt(x,y,z,turn,scale,female=false){
    const group=new T.Group();p.add(group);group.position.set(x,y,z);group.rotation.y=turn;group.scale.setScalar(scale);
    const m=female?worn:sand,highlight=female?worn:light;
    function joining(a,b,r,s=r,mat=m,sides=7){return link(mat,a,b,r,s,sides,group)}
    function mass(x,y,z,w,h,d,mat=m){return ball(mat,x,y,z,w,h,d,group)}
    function relief(points,d,mat=m){return lathe(mat,0,0,0,points,d,group)}
    relief([[.275,0],[.277,.053],[.229,.086],[0,.086]],.826,highlight);
    if(female){
      relief([[0,.074],[.29,.078],[.234,.169],[.193,.474],[.159,.733],[.184,.91],[.138,1.029]],.857);
      for(let j=-3;j<=3;j++)joining([j*.067,.085,.182-Math.abs(j)*.032],[j*.034+.036,.896,.158-Math.abs(j)*.019],.033,.013);
    }else{
      for(const s of [-1,1]){
        const ankle=[s*.161,.157,s<0?.045:-.094],knee=[s*.121,.481,s<0?.122:-.012],hip=[s*.091,.877,0];
        mass(s*.161,.124,ankle[2]+.051,.075,.05,.127);
        joining(ankle,knee,.046,.076);
        mass(ankle[0],.317,ankle[2]-.011,.072,.126,.066);
        mass(...knee,.071,.082,.078);
        joining(knee,hip,.075,.117);
      }
      relief([[.205,.686],[.218,.759],[.191,.898],[.148,.947]],.812,highlight);
      for(let j=0;j<3;j++)joining([-.19,.827+.042*j,.075],[.179,.693+.045*j,.11],.024,.027,highlight);
    }
    relief([[.146,.85],[.166,.915],[.139,1.04],[.213,1.207],[.221,1.29],[.112,1.344],[.071,1.374]],.722);
    mass(0,1.386,.014,.078,.092,.078);
    mass(.011,1.506,.032,.115,.149,.121);
    mass(.013,1.583,.002,.128,.108,.128);
    mass(.019,1.493,.142,.024,.044,.04);
    for(const s of [-1,1]){
      mass(s*.106,1.508,.043,.023,.037,.024);
      joining([s*.097,1.518,.117],[s*.026,1.524,.144],.012,.015);
      mass(s*.095,1.56,-.05,.049,.097,.077);
    }
    if(female){
      mass(-.027,1.636,-.094,.079,.091,.069);
      joining([-.166,1.293,.112],[.12,.931,.125],.046,.029);
      joining([-.142,1.322,.112],[.135,.986,.12],.033,.021);
      joining([-.161,1.31,-.068],[-.265,.559,-.079],.091,.028);
      mass(.012,1.515,.107,.116,.026,.057);
      joining([-.093,1.518,-.068],[-.191,1.356,-.13],.024,.014)
    }else{
      mass(.011,1.408,.132,.085,.093,.069);
      for(let j=-2;j<=2;j++)mass(j*.042,1.409+Math.abs(j)*.015,.147,.029,.081,.038);
      for(const s of [-1,1])mass(s*.089,1.229,.109,.106,.066,.059);
    }
    function arm(s,elbow,hand){
      const shoulder=[s*.209,1.252,0];
      mass(...shoulder,.083,.086,.084);
      joining(shoulder,elbow,.082,.05);
      mass(...elbow,.055,.054,.053);
      joining(elbow,hand,.061,.037);
      mass(...hand,.049,.067,.046);
    }
    if(female){
      arm(1,[.346,1.262,.073],[.492,1.539,.121]);
      arm(-1,[-.295,1.018,.033],[-.351,.941,.173]);
      // Verwitterter Zustand vor den 1908 erneuerten Attributen.
    }else if(x<0){
      arm(-1,[-.298,1.032,.041],[-.396,1.222,.167]);
      arm(1,[.286,1.014,.1],[.142,.827,.172]);
      // Fisch am Fuß der linken Figur.
      mass(.042,.19,.134,.159,.119,.133);
      mass(.177,.159,.213,.124,.092,.114);
      joining([-.061,.167,.085],[-.226,.306,.091],.064,.124);
    }else{
      arm(1,[.313,1.012,.105],[.287,.842,.193]);
      arm(-1,[-.251,1.017,.152],[.059,1.138,.192]);
      joining([.309,.084,.093],[.293,.925,.196],.102,.034,highlight);
      joining([-.148,.725,.099],[.189,1.303,.092],.063,.079,highlight)
    }
    return group
  }
  sculpt(-.784,1.313,-.287,-.166,1.19);
  sculpt(.784,1.313,-.287,.156,1.19);
  sculpt(0,5.067,-.334,-.112,.92,true);
  return root;
}
