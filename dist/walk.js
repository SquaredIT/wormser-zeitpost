'use strict';
(()=>{
 const walk=$('#walk'),keySet=new Set(),places={marktplatz:'Marktplatz',dom:'Dom',bruecke:'Rheinbrücke',obermarkt:'Obermarkt',ludwigsplatz:'Ludwigsplatz',luther:'Lutherplatz',bahnhof:'Bahnhof'};
 // Camera, target, vertical FOV, original reference. Views from index 3 are elevated.
 const views={
  marktplatz:[
   ['Am Markt',-15.5,1.72,40,1,18,4,73,'marktplatz-alt'],
   ['Gerechtigkeitsbrunnen',-14.2,1.72,34.8,-6.8,3.3,32.4,55,'marktplatz-alt'],
   ['Die Ladenzeile',-3,1.72,-34,-26,9,-7,65,'zeno0'],
   ['Über den Dächern',-65,42,58,0,10,0,56,'1878'],
   ['An der Petersstraße',14,1.72,-25,7,15,-3,92,'marktplatz-alt']
  ],
  dom:[
   ['Südseite',-138,1.74,53,-119,23,-3,81,'suedwest1900'],
   ['Am Südportal',-106.9,1.74,32,-108.6,8,14,62,'sued1890'],
   ['Westchor',-181,1.74,-5,-164,13,-5,88,'dom-westchor'],
   ['Blick von Nordosten',-4,35,-87,-106,25,-5,49,'bild-locdom']
  ],
  bruecke:[
   ['Wormser Tor',52,1.72,-1,0,13,0,58,'bild-postbridge'],
   ['Durch das Tor',-36,1.72,.1,0,14,0,73,'bild-postkopf'],
   ['Der zweite Turm',302,1.72,1.2,349,13,0,61,'bruecke-alt'],
   ['Über dem Rhein',126,6,-160,61,1,0,42,'bild-bridge'],
   ['Am Brückenkopf',47,-11.2,-50,13,7,0,56,'bild-postkopf'],
   ['Drei Stahlbögen',183,22,-310,174,3,0,45,'bild-bridge']
  ],
  obermarkt:[
   ['Am Obermarkt',-5,1.72,43,0,5.6,2,48,'obermarkt-alt'],
   ['Geschwister Blum',-1,1.72,9.3,17,4.87,7,45,'obermarkt-alt'],
   ['Die fünf Fensterachsen',.2,1.72,15,0,6.15,0,58,'obermarkt-neu'],
   ['Blick auf den Platz',-17,21,46,0,5.4,12,52,'obermarkt-rad']
  ],
  ludwigsplatz:[
   ['An der Fontäne',50,1.72,21.9,8,7.8,-7,44,'ludwigsplatz-alt'],
   ['Die beiden Löwen',14.3,1.72,0,0,3.8,0,49,'ludwigsplatz-neu'],
   ['St. Martin',15,1.72,14.4,-5,11,-22,62,'gruss-worms'],
   ['Blick der Fotografie',53,10.2,20,5,10,-10,47,'ludwigsplatz-alt'],
   ['Die Gartenanlage',12,72,26,12,0,-6,51,'ludwigsplatz-plan']
  ],
  luther:[
   ['Am Lutherring',6.9,1.72,21.6,0,3.8,0,36,'luther-alt'],
   ['Luther und die Bibel',0,1.72,8.35,0,5.63,0,43,'lutherdenk'],
   ['Friedrich der Weise',-10.2,1.72,12.6,-4.5,3.05,3,44,'luther1922'],
   ['Über dem Lutherplatz',12,17,19,0,1.9,0,47,'luther1868']
  ],
  bahnhof:[
   ['Bahnhofsvorplatz',5,1.72,34,0,10,0,58,'bahnhof-neu'],
   ['Blick der Postkarte',26,1.72,13,-1,8,0,57,'bahnhof-alt'],
   ['In der Empfangshalle',0,2.77,-3,0,7,-21,68,'bild-empfang'],
   ['Über dem Bahnhof',-23,42,64,-6,5,-11,53,'bahnhof-alt']
  ]
 };
 const obstacles={
  marktplatz:[[-6.8,32.4,2.1,2.55],[-20,-5,.9,.9],[-21,-18,2,2],[-21,-23,1.6,2],[-8,4,1.7,2],[-17,6,1.4,2],[-8,-29,1.5,2],[-13,5],[-18,-14],[-6,21],[-23,-5],[-8,-17],[-18,42],[8,-27,1.5,1.5],[21,-27,1.5,1.5],[34,-27,1.5,1.5],[-2.8,27,.45,.45]],
  dom:[[-119,20,8.35,2.95],[-110,29],[-80,41],[-138,40],[-155,49,2.1,1.55],[-77,52,2,2],[-164,35],[-153,30],[-89,31],[-68,26]],
  bruecke:[[-11,4],[29,-4.2],[118,4.55],[263,-4.1],[333,4]],
  luther:[[-10.5,1.5],[10.6,10.8],[-7.6,19.5],[0,21.74,4,1.9],[0,0,3.16,3.16],[-5.45,0,1.08,6.52],[5.45,0,1.08,6.52],[0,-5.45,6.52,1.08]],
  bahnhof:[[-7,6,1.5,1],[15,5,1.8,1],[9,9,1,1],[-19,7,1,1],[22,9,1,1],[-5,24,.5,.5],[8,24,.5,.5],[-5,33,.52,.52],[8,33,.52,.52]],
  obermarkt:[[-17.47,15.36,1,1],[-3.8,19],[9.2,16],[-15,14.4],[-1.3,27],[-6.9,4.6,.47,.47],[6.9,4.6,.47,.47],[13.5,10,.4,.4],[13.5,29,.4,.4]],
  ludwigsplatz:[[31.5,1.58,16.4,13.43],[-9.65,0,10.49,9.97],[4.49,0,5.09,7.99],[12,6],[10,-5],[-24,9],[18.4,16],[40,-14],[9,-14],[49,8]]
 };
 for(let i=0;i<5;i++)obstacles.obermarkt.push([13.13,3.8+i*9.4,.51,.51]);
 for(let x of [-24,5,17,38])for(let z of [-15,17.6])obstacles.ludwigsplatz.push([x,z,.44,.44]);
 for(let x of [-19.2,-2.61])for(let z of [-32,-13,15,37])obstacles.marktplatz.push([x,z,.44,.44]);
 for(let x=-175;x<=-55;x+=17)obstacles.dom.push([x,54,.44,.44]);
 const allowed=(a,b)=>{
  if(id==='marktplatz'&&(a < -24.5||b< -43||b>45||a>-.2&&(b> -13||a>=39)||a> -3.1&&Math.abs(b)<4||a> -1.3&&Math.abs(b)<12))return false;
  if(id==='dom'&&(a < -181||a> -53||b>57||b<21&&a> -170||b< -21))return false;
  if(id==='bruecke'&&(a< -38||a>384||Math.abs(b)>4.95))return false;
  if(id==='luther'&&(Math.abs(a)>=13.2||b<=-12.6||b>=24))return false;
  if(id==='bahnhof'&&!(b>=1.2&&b<=38&&a>=-46&&a<=35&&(Math.abs(a)<=13||b<=(a<0?34+.43*a:22))||Math.abs(a)<6.45&&b>=-19&&b<=-1||Math.abs(a)<4.2&&b>=-1&&b<1.2))return false;
  if(id==='obermarkt'&&(a< -19.2||a>15.8||b<1.85||b>50))return false;
  if(id==='ludwigsplatz'&&(a< -30||a>56||b< -17.5||b>23))return false;
  return !obstacles[id].some(([x,z,w=1,h=.95])=>Math.abs(a-x)<w&&Math.abs(b-z)<h)
 };
 const mount=()=>'<div class="walktop"><b><img alt="" src="assets/signet.svg">Worms um 1900</b><div class="places">'+Object.entries(places).map(([v,n])=>'<button data-site="'+v+'">'+n+'</button>').join('')+'</div><label class="walkselect"><span>Ort wechseln</span><select id="where3d" aria-label="Ort im Rundgang">'+Object.entries(places).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label><button class="icon" id="walkout" aria-label="Rundgang schließen">'+icon('close')+'</button></div>'+
 '<div class="terrace"><canvas id="ground" tabindex="0" role="application" aria-label="Begehbare Rekonstruktion. Mit WASD bewegen und mit gedrückter Maustaste oder Finger umsehen."></canvas>'+
 '<div class="walkwait" role="status"><img alt="" src="assets/signet.svg"><span>Die Stadt entsteht …</span></div>'+
 '<div class="waction"><button id="restart" class="icon" title="Startblick" aria-label="Zum Startblick">'+icon('repeat')+'</button><button id="tips" class="icon" aria-expanded="false" aria-label="Hilfe zum Rundgang">'+icon('info')+'</button></div>'+
 '<div id="stick" role="group" aria-label="Zum Gehen in die gewünschte Richtung ziehen"><span></span>'+icon('left')+icon('right')+icon('left')+icon('right')+'</div>'+
 '<div class="guide" hidden><h3>So bewegst du dich</h3><p><strong>Umsehen</strong> durch Ziehen im Bild. Mit dem Mausrad oder zwei Fingern zoomst du.</p><p><strong>Gehen</strong> mit dem Steuerkreis, den Pfeiltasten oder W A S D. Du kannst auch direkt auf den Boden tippen. Mit Umschalt gehst du schneller.</p><p>Die Pfeile unten wechseln den Blickpunkt. An festen Blickpunkten kannst du dich umsehen und mit dem Knopf unten wieder gehen. Am Bahnhof gelangst du durch den Haupteingang in die Empfangshalle.</p><p>Freie Rekonstruktionen nach Plänen, Fotos und Postkarten. Farben, Umgebung und Figuren sind ergänzt. Die Bildquellen zeigen teils andere Jahre und Blickwinkel.</p><button class="btn solid">Weiter erkunden</button></div>'+
 '<div class="introhint"></div><button class="recon" id="evidence"></button><button class="landing" hidden>'+icon('down')+'Zum Platz</button></div>'+
 '<div class="walkfoot"><button id="refpic"><img alt=""><span>Archivbild</span></button><div class="lookpoints"><button id="lookprev" class="icon" aria-label="Voriger Blickpunkt">'+icon('left')+'</button><div aria-live="polite"><small></small><strong></strong></div><button id="looknext" class="icon" aria-label="Nächster Blickpunkt">'+icon('right')+'</button></div><button class="walklogo" id="photoSwitch"></button></div>';
 let moved=false;let id,idx=0,x,y,z,yaw,tilt,fov,air,canvas,render,stamp=0,frame=0,last=0,dirty=false,latest=0,forward=0,side=0,target=null,joy=null,pinch=null,entryFocus,hintClock,restoreHash='';
 const pointers=new Map();
 function intro(){
  clearTimeout(hintClock);let hint=$('.introhint');hint.hidden=false;
  hint.textContent=air?'Ziehen zum Umsehen':matchMedia('(pointer:coarse)').matches||innerWidth<740?'Wischen zum Umsehen · Kreis zum Gehen':'Ziehen zum Umsehen · WASD zum Gehen';
  hintClock=setTimeout(()=>hint.hidden=true,5500)
 }
 function resetInput(){
  keySet.clear();target=null;forward=side=0;joy=pinch=null;pointers.clear();
  if($('#stick span'))$('#stick span').style.transform=''
 }
 function pose(n){
  moved=false;idx=(n+views[id].length)%views[id].length;resetInput();
  const hash='#3d/'+id+(idx?'/'+(idx+1):'');
  if(location.hash!==hash)history.replaceState(history.state,'',hash);
  let label,X,Y,Z,imageKey;
  [label,x,y,z,X,Y,Z,fov,imageKey]=views[id][idx];air=y>3||y<0;
  let aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
  if(aspect<.92){
   if(id==='dom'&&!idx){x=-145;z=51;X=-147;Y=23;Z=-5;fov=83}
   if(id==='marktplatz'&&!idx){x=-18;z=41;X=0;Y=19;Z=3;fov=77}
   if(id==='marktplatz'&&idx===1)fov=clamp(Math.atan(.34/aspect)*360/Math.PI,55,80);
   if(id==='luther'&&!idx){x=5.1;z=22.8;fov=Math.max(59,2*Math.atan(.424/aspect)*180/Math.PI)}
   if(id==='luther'&&air)fov=57;
   if(id==='bahnhof'&&!idx){x=0;z=37;Y=12;fov=63}
   if(id==='ludwigsplatz'&&(!idx||idx===3)){x=54;z=22;Y=10;X=-1;Z=-11;fov=58}
   if(id==='ludwigsplatz'&&idx===1){x=15.1;fov=65}
   if(id==='ludwigsplatz'&&idx===4){x=8;y=88;z=23;fov=85}
   if(id==='obermarkt'&&!idx){x=-5;z=42;X=.25;Y=6;fov=60}
   if(id==='obermarkt'&&idx===1)fov=58;
   if(id==='obermarkt'&&idx===2){z=21;fov=81}
   if(id==='bruecke'&&!idx){x=52;Y=13;fov=74}
   if(id==='bruecke'&&idx===1){x=-37;fov=85}
   if(id==='bruecke'&&idx===2){x=292;fov=72}
   if(id==='bruecke'&&idx===3){X=36;Y=-1;fov=70}
   if(id==='dom'&&air){X=-95;fov=66}
   if(id==='dom'&&idx===2){Y=13;fov=89}
  }
  if(id==='bruecke'&&idx===5)fov=clamp(Math.atan(205/(310*aspect))*360/Math.PI,37,97);
  const rec=records[id],photo=$('#photoSwitch');
  $('#evidence').innerHTML=icon('book')+'Modell & Quellen · '+rec.year;
  $('#evidence').onclick=()=>{resetInput();showEvidence(id)};
  photo.hidden=!rec.art;
  if(rec.art){photo.innerHTML=icon('compare')+'Original & KI-Bild';photo.onclick=()=>{resetInput();restoreImage(id)}}
  const imageLabel=/\b(?:199[0-9]|20[0-9]{2})\b/.test(images[imageKey].date)?'Vergleichsfoto':'Archivbild';
  $('#refpic span').textContent=imageLabel==='Vergleichsfoto'?'Vergleich':imageLabel;
  yaw=Math.atan2(X-x,z-Z);tilt=Math.atan2(Y-y,Math.hypot(X-x,z-Z));
  $('.lookpoints strong').textContent=label;$('.lookpoints small').textContent='Blickpunkt '+(idx+1)+' / '+views[id].length;
  $('#refpic img').src=thumb(imageKey);$('#refpic').dataset.image=imageKey;$('#refpic').dataset.album=id;$('#refpic').setAttribute('aria-label',imageLabel+' öffnen · '+images[imageKey].title+' · '+images[imageKey].date);
  $('#stick').hidden=air;$('.landing').hidden=!air;$('.landing').innerHTML=icon('down')+(id==='bruecke'?'Zur Brücke':'Zum Platz');
  $('.introhint').hidden=true;dirty=true;latest=0;draw()
 }
 function toggleHelp(v){
  resetInput();$('.guide').hidden=!v;$('#tips').setAttribute('aria-expanded',v);$('.introhint').hidden=true;
  if(v)$('.guide button').focus({preventScroll:true});else canvas.focus({preventScroll:true})
 }
 function draw(){
  if(!frame&&walk.open&&render)frame=requestAnimationFrame(loop)
 }
 function motion(){moved=true;dirty=true;latest=performance.now();$('.introhint').hidden=true;draw()}
 function loop(t){
  frame=0;if(!walk.open||!render)return;
  const dt=clamp((t-last)/1000,.008,.085);last=t;
  if(panel.open||!$('.guide').hidden){resetInput();latest=0}
  const keys=(...s)=>s.some(k=>keySet.has(k))?1:0;
  let up=forward+keys('w','arrowup')-keys('s','arrowdown'),right=side+keys('d')-keys('a'),turn=keys('arrowright')-keys('arrowleft'),pitch=keys('q')-keys('e');
  if(turn||pitch){yaw+=turn*dt*1.5;tilt=clamp(tilt+pitch*dt,-1.34,1.38);motion()}
  if(target||right||up){
   if(air)pose(0);
   let a=Math.sin(yaw)*up+Math.cos(yaw)*right,b=-Math.cos(yaw)*up+Math.sin(yaw)*right,d=dt*(id==='bruecke'?7.5:4.7)*(keys('shift')?2:1);
   if(target){
    a=target[0]-x;b=target[1]-z;const len=Math.hypot(a,b);
    d=Math.min(len,d*1.34);if(len<.08)target=null;
    a/=len||1;b/=len||1
   }
   const divisor=Math.max(1,Math.hypot(a,b));a*=d/divisor;b*=d/divisor;
   const oldX=x,oldZ=z,steps=1+Math.floor(d/.29);
   for(let j=0;j<steps;j++){if(allowed(x+a/steps,z))x+=a/steps;if(allowed(x,z+b/steps))z+=b/steps}
   if(oldX===x&&oldZ===z)target=null;
   if(tilt>.29)tilt=Math.max(.29,tilt-.44*dt);
   motion()
  }
  let moving=latest&&t-latest<115;
  if(dirty||(!moving&&latest)){
   if(id==='bahnhof'&&!air)y=1.72+1.05*(z<=-1?1:Math.abs(x)<4.8?clamp((2.5-z)/2.3,0,1):0);
   if(id==='luther'&&!air)y=1.72+clamp((6.82-Math.max(Math.abs(x),Math.abs(z)))*.7,0,.405);
   if(id==='marktplatz'){
    const a=.15,c=Math.cos(a),s=Math.sin(a);
    render.paint(-19+c*x+s*z,y,-94-s*x+c*z,yaw-a,tilt,fov,moving)
   }else render.paint(x,y,z,yaw,tilt,fov,moving);
   dirty=false;
   if(!moving)latest=0
  }
  if(moving||keySet.size||target||side||forward)draw()
 }
 function bindInput(){
  const stick=$('#stick'),knob=$('#stick span');
  function steer(e){
   if(joy!==e.pointerId)return;
   let r=stick.getBoundingClientRect(),a=e.clientX-r.left-r.width/2,b=e.clientY-r.top-r.height/2,d=Math.max(Math.hypot(a,b),r.width*.32);
   side=a/d;forward=-b/d;knob.style.transform='translate('+side*r.width*.29+'px,'+(-forward*r.width*.29)+'px)';target=null;motion()
  }
  stick.onpointerdown=e=>{if(joy!==null||air)return;joy=e.pointerId;stick.setPointerCapture(joy);steer(e)};
  stick.onpointermove=steer;
  stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{if(joy===e.pointerId){joy=null;forward=side=0;knob.style.transform='';motion()}};
  const dist=()=>{let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
  canvas.onpointerdown=e=>{
   if(!$('.guide').hidden){toggleHelp(false);return}
   canvas.setPointerCapture(e.pointerId);target=null;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,m:0});
   if(pointers.size===2)pinch=[dist(),fov]
  };
  canvas.onpointermove=e=>{
   let pt=pointers.get(e.pointerId);if(!pt)return;
   let a=e.clientX-pt.x,b=e.clientY-pt.y;pt.x=e.clientX;pt.y=e.clientY;pt.m+=Math.hypot(a,b);
   if(pinch&&pointers.size===2)fov=clamp(pinch[1]*pinch[0]/Math.max(1,dist()),26,99);
   else if(!pinch){const ratio=Math.max(.0023,1.6*fov*Math.PI/180/canvas.clientHeight);yaw-=a*ratio;tilt=clamp(tilt+b*ratio,-1.34,1.38)}
   motion()
  };
  canvas.onpointerup=canvas.onpointercancel=e=>{
   let pt=pointers.get(e.pointerId);pointers.delete(e.pointerId);
   if(pt&&pt.m<6&&!air&&!pinch&&e.type==='pointerup'){
    let r=canvas.getBoundingClientRect(),l=r.height*.5/Math.tan(fov*Math.PI/360),a=(e.clientX-r.left-r.width/2)/l,b=(r.height/2-e.clientY+r.top)/l;
    let down=-(Math.sin(tilt)+b*Math.cos(tilt)),f=Math.cos(tilt)-b*Math.sin(tilt);
    if(down>.013){let d=Math.min(32,y/down);target=[x+d*(f*Math.sin(yaw)+a*Math.cos(yaw)),z+d*(a*Math.sin(yaw)-f*Math.cos(yaw))];motion()}
   }
   if(!pointers.size)pinch=null
  };
  canvas.onwheel=e=>{e.preventDefault();fov=clamp(fov+e.deltaY*.034,26,99);motion()};
  canvas.oncontextmenu=e=>e.preventDefault();
  $('#where3d').onchange=e=>load(e.target.value);
  $('#walkout').onclick=()=>walk.close();
  $('#looknext').onclick=()=>pose(idx+1);$('#lookprev').onclick=()=>pose(idx-1);
  $('#restart').onclick=$('.landing').onclick=()=>pose(0);
  $('#tips').onclick=()=>toggleHelp($('.guide').hidden);$('.guide button').onclick=()=>toggleHelp(false);
  $$('[data-site]').forEach(b=>b.onclick=()=>load(b.dataset.site));
  $('#refpic').onpointerdown=resetInput
 }
 async function load(site,view=0){
  id=site;$('#where3d').value=id;const own=++stamp;cancelAnimationFrame(frame);frame=0;resetInput();
  $('.guide').hidden=true;$('#tips').setAttribute('aria-expanded',false);
  $('.walkwait').hidden=false;$('.walkwait span').textContent=places[id]+' wird aufgebaut …';
  $$('[data-site]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.site===id));
  $('.walkfoot').inert=true;$('.terrace').inert=true;
  try{
   const lib=await import('./world/atelier.js');
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   if(stamp!==own||!walk.open)return;
   render??=lib.atelier(canvas,()=>{if(walk.open&&!$('.terrace').inert){dirty=true;draw()}});
   render.load(site);pose(view);intro();cancelAnimationFrame(frame);loop(performance.now());
   $('.walkwait').hidden=true;$('.walkfoot').inert=false;$('.terrace').inert=false;
   canvas.focus({preventScroll:true})
  }catch(error){
   if(stamp!==own||!walk.open)return;
   console.error(error);$('.walkwait span').textContent='Die Szene konnte nicht geladen werden. Wähle einen Ort, um es nochmals zu versuchen.';
  }
 }
 function open(site,view=0){
  entryFocus=document.activeElement;
  if(!location.hash.startsWith('#3d/'))history.pushState({fromWorms:true},'','#3d/'+site);
  else if(!history.state?.fromWorms&&curr().id!==site)choose(get(site),false);
  restoreHash='#'+curr().id;
  walk.innerHTML=mount();walk.showModal();document.body.classList.add('walking');canvas=$('#ground');bindInput();load(site,view)
 }
 walk.onclose=()=>{
  stamp++;cancelAnimationFrame(frame);frame=0;clearTimeout(hintClock);
  resetInput();render?.dispose();render=null;canvas=null;walk.replaceChildren();
  if(location.hash.startsWith('#3d/')){
   if(history.state?.fromWorms)history.back();else history.replaceState(null,'',restoreHash)
  }
  document.body.classList.remove('walking');
  if(!panel.open)ensureMap();
  if(!panel.open&&entryFocus?.isConnected)entryFocus.focus({preventScroll:true})
 };
 walk.oncancel=e=>{if(!$('.guide').hidden){e.preventDefault();toggleHelp(false)}};
 window.addEventListener('keydown',e=>{
  if(!walk.open||!render||e.target.tagName==='SELECT'||$('.terrace').inert||panel.open||e.altKey||e.ctrlKey||e.metaKey||!$('.guide').hidden)return;
  const k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowright','arrowleft','q','e','shift'].includes(k)){
   e.preventDefault();keySet.add(k);target=null;motion()
  }
 });
 window.addEventListener('keyup',e=>keySet.delete(e.key.toLowerCase()));
 window.addEventListener('blur',resetInput);
 window.addEventListener('resize',()=>{if(walk.open&&render&&!$('.terrace').inert){if(!moved)pose(idx);else{dirty=true;draw()}}});
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-walk],#show3d');if(!b)return;
  if(panel.open)panel.close();open(b.dataset.walk||(Object.hasOwn(places,curr().id)?curr().id:'marktplatz'))
 });
 const route=()=>{
  const [,dest,number]=location.hash.match(/^#3d\/([a-z]+)(?:\/(\d+))?$/)||[];
  if(Object.hasOwn(places,dest)){
   const view=number>0&&number<=views[dest].length?number-1:0;
   if(panel.open)panel.close();
   if(walk.open)load(dest,view);else open(dest,view);
   return
  }
  if(walk.open){if(panel.open)panel.close();walk.close()}
  const air=airRoute(location.hash);
  if(air){showAir(air);return}
  if(isArchiveHash(location.hash)){
   showArchive(location.hash==='#innenstadt'?'innen':'archiv');
   return
  }
  if(panel.open)panel.close();
  ensureMap();
  const index=get(location.hash.slice(1));
  if(index>=0&&index!==selected)navigate(index)
 };
 window.addEventListener('hashchange',route);route();
})();
