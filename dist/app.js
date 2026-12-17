"use strict";
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const icons={
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0m-2.4 5.6L22 22',
 cube:'M2.8 7l9.2-5 9.2 5v10L12 22l-9.2-5zM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5',
 play:'M6 4l13 8-13 8z',pause:'M8 5v14m8-14v14',
 map:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3z M9 2v17 M15 5v17',
 pen:'M3 21l1-5L17 3a2.8 2.8 0 014 4L8 20zM14 6l4 4M12 21h9',
 info:'M22 12a10 10 0 11-20 0 10 10 0 1120 0M11 11h1v6m-1 0h2m-1-10v.3',
 history:'M3 11a9 9 0 119 10 9 9 0 01-8-4M3 4v7h6M12 7v5l4 2',
 mute:'M4 3l16 18M10 6l2-2v4M7 8H3v8h4l5 4v-8M16 8a6 6 0 011 5m2-8a10 10 0 012 11',
 sound:'M3 8h4l5-4v16l-5-4H3zM16 8q4 4 0 8M19 5q6 7 0 14',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',fit:'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5L5 19',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 compare:'M12 2v20M8 5H3v14h5M16 5h5v14h-5M7 10l-2 2 2 2m10-4 2 2-2 2',
 pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1116 0m-5 0a3 3 0 11-6 0 3 3 0 016 0',
 down:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',check:'M4 12l5 5L20 6',
 image:'M3 4h18v16H3zM3 18l7-7 4 4 3-3 4 4M17 8a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0',
 mail:'M2 5h20v14H2zM2 6l10 8L22 6',speak:'M3 13v-2m4 6V7m5 14V3m5 14V7m4 7v-4',stop:'M5 5h14v14H5Z',
 repeat:'M20 10a8 8 0 10-2 8M20 4v6h-6',share:'M12 16V3L8 7m4-4 4 4M5 10H3v11h18V10h-2',
};
const icon=k=>'<svg aria-hidden="true" class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
$$('[data-icon]').forEach(x=>x.outerHTML=icon(x.dataset.icon));
const file=k=>k==='1878'?'assets/1878.jpg':'images/'+k+'.jpg';
const thumb=k=>'mini/'+k+'.jpg';
function mainImage(k,focus='50% 50%'){
 return '<picture><source media="(max-width:760px)" srcset="'+thumb(k)+'"><img class="mainImg" alt="'+images[k].title+'" style="object-position:'+focus+'" fetchpriority="high" src="'+file(k)+'"></picture>'
}
const link=(url,txt)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+txt+'</a>';
const zoomBtn=(k,detail='Bild im Vollformat')=>'<button class="icon enlarge" aria-label="'+detail+'" title="'+detail+'" data-image="'+k+'">'+icon('fit')+'</button>';
const btn=(cls,txt,ic,attrs='')=>'<button class="btn '+cls+'" '+attrs+'>'+(ic?icon(ic):'')+txt+'</button>';
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const panel=$('#panel'),inside=$('#inside'),canvas=$('#canvas'),map=$('#map'),feature=$('#feature'),strip=$('#strip');
let selected=0,mode='map',layer=0,picked=0,modal='',viewReturn='',notice,prevFocus,audio=$('#river');
function notify(msg){const t=$('#toast');(panel.open?panel:document.body).append(t);t.hidden=false;t.textContent=msg;clearTimeout(notice);notice=setTimeout(()=>t.hidden=true,3200)}
const get=(id)=>stops.findIndex(s=>s.id===id);
const curr=()=>stops[selected];
function stamp(year){return '<svg class="postmark" viewBox="0 0 124 124" aria-hidden="true"><defs><path id="arc1" d="M17 64a45 45 0 0 1 90 0"/><path id="arc2" d="M11 62a51 51 0 0 0 102 0"/></defs><g stroke="currentColor" fill="none"><circle cx="62" cy="62" r="59" stroke-width="2.3"/><circle cx="62" cy="62" r="55"/><path d="M11 43H113M11 81H113" stroke-width="2"/><path d="M17 40H107M17 84H107"/></g><g fill="currentColor" text-anchor="middle" font-family="Mono,monospace"><text font-size="15" letter-spacing="3"><textPath href="#arc1" startOffset="50%">WORMS</textPath></text><text font-size="12" letter-spacing="2"><textPath href="#arc2" startOffset="50%">AM RHEIN</textPath></text><text x="62" y="69" font-size="'+(year.length>5?16:24)+'">'+year+'</text></g></svg>'}
strip.innerHTML=stops.map((s,i)=>'<button data-idx="'+i+'" class="stop"><img src="thumb/'+s.id+'-alt.jpg" alt="" style="object-position:'+s.focus+'"><span>'+s.name+'<small>'+s.year+'</small></span></button>').join('');
function renderFeature(){
 const s=curr(), k=s.id+'-alt';
 const walkLabel=['dom','bruecke','marktplatz','luther','bahnhof','obermarkt','ludwigsplatz'].includes(s.id)?'<button class="postwalk" aria-label="'+s.name+' in 3D erkunden" data-walk="'+s.id+'">'+icon('cube')+'<span>In </span>3D<span> erkunden</span></button>':'';
 const extraPhoto=s.tall?'<button class="artbtn later" data-image="'+s.id+'-neu" aria-label="Ansicht von '+s.to+' vergrößern"><img class="mainImg" loading="lazy" alt="'+images[s.id+'-neu'].title+'" src="'+file(s.id+'-neu')+'"><small>'+s.to+'</small></button>':'';
 feature.innerHTML='<div class="art '+(s.tall?'diptych ':'')+s.id+'"><button class="artbtn" aria-label="Ansicht vergrößern" data-image="'+k+'">'+mainImage(k,s.focus)+'</button>'+extraPhoto+'<button class="enlarge album" aria-label="Bildarchiv öffnen, '+(2+s.archive.length)+' Bilder">'+icon('image')+(2+s.archive.length)+'<span> Bilder</span></button>'+stamp(s.year)+walkLabel+'</div><div class="desc"><div class="kicker">'+icon('pin')+s.name+'</div><h1>'+s.title+'</h1><p>'+s.intro+'</p><div class="actions">'+btn('solid read','Geschichte lesen','book')+btn('line compare','Bilder vergleichen','compare')+'</div></div>';
 paint();
}
function syncSelection(){
 $$('.stop, .pin').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.idx===selected));
 const el=strip.children[selected];
 if(el.offsetLeft-strip.scrollLeft<0 || el.offsetLeft-strip.scrollLeft+el.offsetWidth>strip.clientWidth)strip.scrollTo({left:el.offsetLeft-(strip.clientWidth-el.offsetWidth)/2,behavior:reduce?'instant':'smooth'});
}
function choose(index,change=true){
 if(index!==selected)lastFrac=49;
 selected=(index+stops.length)%stops.length;
 if(change&&location.hash!=='#'+curr().id)history.replaceState(null,'','#'+curr().id);
 if(mode==='map'){const [x,y]=pos(curr());const w=canvas.clientWidth,h=canvas.clientHeight;if(Math.abs((x-cx)*scale)>w/2-50||Math.abs((y-cy)*scale)>h/2-65){cx=x;cy=y}}
 syncSelection();
 if(mode==='map')renderFeature();
}
function navigate(i){if(mode==='map')choose(i);else switchMode('map',i)}
$('#prev').onclick=()=>navigate(selected-1);$('#next').onclick=()=>navigate(selected+1);
$('.brand').onclick=e=>{e.preventDefault();switchLayer(0);switchMode('map',0)};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
// Geographic drawing space uses the same Web Mercator origin at all zoom levels.
const oldAng=-79.34*Math.PI/180, ca=Math.cos(oldAng), sa=Math.sin(oldAng), ratio=1.647;
function oldPoint([x,y]){x-=1746.52;y-=1255.35;return [1508.3+(x*ca-y*sa)/ratio,1684.3+(x*sa+y*ca)/ratio]}
const pos=s=>layer?oldPoint(s.old):s.coord;
let cx=1830,cy=1500,scale=1,minimum=.5,W=0,H=0;
const pins=$('#pins'),tile=$('#tiles'),labels=$('#labels');
pins.innerHTML=stops.map((s,i)=>'<button class="pin '+s.side+'" data-idx="'+i+'" aria-label="'+s.name+' anzeigen"><span class="anchor"><span class="actual"></span><span class="bubble"><img alt="" draggable="false" style="object-position:'+s.focus+'" src="thumb/'+s.id+'-alt.jpg"></span><span class="pinname">'+s.name+'</span></span></button>').join('');
const topography=[['Rhein',2372,1220,74,'water'],['Rhein',2585,1810,74,'water'],['Innenstadt',1752,1574,-9,'district'],['Albert-Schulte-Park',1458,1126,-6,'park'],['Liebfrauenkirche',1917,1032,-8,'district'],['Hochheim',410,558,0,'district'],['Neuhausen',1090,581,0,'district'],['Rhein',2651,2406,77,'water'],...[["Meinertzstraße", 11.52, 211.34, 74.5, "street", 0.9], ["Carl-Muth-Straße", 608.61, 739.77, 60.3, "street", 1.0078740157480315], ["Ernst-Handschuch-Straße", 484.42, 737.14, -3.9, "street", 1.5862068965517242], ["Emil-Stumpp-Straße", 669.7, 785.37, -79.1, "street", 0.9], ["Herrnsheimer Hauptstraße", 378.94, 107.98, 31.0, "street", 0.9], ["Richard-Kirn-Straße", 406.22, 807.98, 38.8, "street", 1.4205607476635513], ["Ernst-Ludwig-Straße", 468.05, 54.9, 22.7, "street", 0.9], ["Hessenweg", 585.83, 148.88, -62.0, "street", 0.9], ["Slevogtstraße", 933.38, 199.51, -80.4, "street", 0.9], ["Pfrimmanlage", 744.48, 1087.81, -19.9, "street", 0.9], ["Feuerbachstraße", 1104.14, 160.76, 46.5, "street", 0.9], ["Hans-Thoma-Straße", 1059.77, 260.26, 22.6, "street", 0.9251700680272109], ["Grünewaldstraße", 1035.69, 178.88, -67.8, "street", 0.9090909090909091], ["Dürerstraße", 984.22, 164.37, -67.1, "street", 0.9], ["John-F.-Kennedy-Straße", 741.31, 464.13, -29.9, "street", 0.9], ["Theodor-Heuss-Straße", 836.85, 456.36, 36.9, "street", 0.9], ["Robert-Schuman-Straße", 813.53, 537.81, 42.5, "street", 0.9], ["Heinrich-von-Gagern-Straße", 714.93, 503.9, 61.6, "street", 0.9], ["Wagnerstraße", 461.18, 99.95, -58.6, "street", 1.0786516853932584], ["Raiffeisenstraße", 176.38, 148.38, 72.3, "street", 1.2190476190476192], ["Sophienstraße", 200.86, 74.23, 63.8, "street", 0.9], ["Neuhäuser Straße", 290.61, 162.76, -26.6, "street", 0.9], ["Sambugastraße", 249.61, 103.44, -25.6, "street", 0.9], ["Kurfürstenstraße", 953.62, 765.42, -27.6, "street", 0.9], ["Holderbaumstraße", 968.59, 862.62, -33.3, "street", 0.9], ["Samuelstraße", 1037.87, 787.22, 69.3, "street", 0.9], ["Seekatzstraße", 877.89, 50.66, -36.8, "street", 0.9], ["Klingweg", 383.92, 940.39, 77.1, "street", 0.9], ["Rudolf-Heilgers-Straße", 586.6, 878.19, -58.8, "street", 0.9], ["Am Kirschberg", 67.53, 236.97, 61.3, "street", 0.9], ["Dreihornmühlgasse", 493.55, 1014.24, 4.4, "street", 0.9], ["Jean-Völker-Straße", 451.25, 777.56, 4.0, "street", 0.9], ["Raiserstraße", 28.94, 361.69, -32.2, "street", 0.9], ["Dyckerhoffstraße", 91.56, 156.58, 76.5, "street", 1.0078740157480315], ["Frauenstraße", 272.87, 1052.96, 0.4, "street", 0.9], ["Konventstraße", 138.78, 970.43, 3.8, "street", 0.9], ["Engelmannstraße", 946.74, 1030.73, -14.6, "street", 0.9], ["Binger Straße", 316.88, 965.62, 45.1, "street", 0.9], ["Gabriel-von-Seidl-Straße", 49.12, 102.75, -15.8, "street", 1.136094674556213], ["Hantalgasse", 49.12, 933.66, -11.5, "street", 0.9], ["Haingasse", 180.66, 803.99, -5.6, "street", 0.9], ["Pipinstraße", 246.24, 715.48, -4.6, "street", 0.9], ["Herrnsheimer Straße", 1035.88, 589.0, 76.5, "street", 1.5353535353535352], ["Eckenbertstraße", 678.7, 673.84, -3.2, "street", 0.9], ["Virchowstraße", 51.41, 302.08, -14.4, "street", 0.9], ["Celtesstraße", 68.38, 1038.5, -5.2, "street", 0.9], ["Höhenstraße", 278.34, 504.8, 76.2, "street", 0.9], ["Von-Steuben-Straße", 720.48, 642.27, 57.1, "street", 0.9], ["Berggasse", 277.82, 802.88, -61.9, "street", 0.9], ["Dr.-Carl-Sonnenschein-Straße", 331.26, 238.9, -14.3, "street", 0.9], ["Gaustraße", 839.66, 404.08, 36.3, "street", 0.9], ["Wachenheimer Straße", 698.06, 1795.13, 5.9, "street", 0.9], ["Brauereistraße", 722.23, 1557.4, -25.5, "street", 0.9], ["Spanheimerstraße", 483.46, 1070.26, 80.1, "street", 1.1228070175438596], ["Leimenkautweg", 1045.26, 1767.3, -35.6, "street", 0.9], ["Monsheimer Straße", 751.09, 1701.44, 9.2, "street", 0.9], ["Weinbietstraße", 989.37, 1762.0, 82.6, "street", 1.087378640776699], ["Mörikestraße", 604.02, 1671.76, -87.3, "street", 0.9], ["Hammanstraße", 849.75, 1633.38, -77.7, "street", 0.9], ["Sebastian-Münster-Straße", 688.19, 1601.92, -86.6, "street", 1.0847457627118644], ["Carl-Villinger-Straße", 559.69, 1667.88, -86.7, "street", 0.9], ["Ulrich-von-Hutten-Straße", 947.37, 1460.44, -0.3, "street", 0.9], ["Brucknerstraße", 832.42, 1480.68, 14.3, "street", 1.037037037037037], ["Röderstraße", 570.7, 1331.96, 15.9, "street", 0.9], ["Paul-Gerhardt-Straße", 631.83, 1578.97, 59.1, "street", 1.1510791366906474], ["Liebenauer Straße", 1112.95, 1363.06, 12.9, "street", 0.9], ["Carl-Schurz-Straße", 1023.44, 1338.76, -77.6, "street", 1.2521739130434784], ["Windthorststraße", 701.41, 1197.64, -87.6, "street", 0.9], ["Parsevalstraße", 629.37, 1212.01, 63.2, "street", 0.9], ["Eugen-Richter-Straße", 652.18, 1192.85, -17.1, "street", 0.9], ["Der Breite Michelsweg", 842.25, 2101.41, -36.0, "street", 0.9], ["Brunnerstraße", 58.13, 1573.26, 85.3, "street", 0.9], ["Klosterweg", 114.26, 1137.92, -22.1, "street", 0.9], ["Rietschelstraße", 229.47, 1136.51, -18.1, "street", 0.9], ["Hermann-Löns-Straße", 198.3, 1602.99, 5.0, "street", 0.9], ["Fauthstraße", 38.53, 1578.04, 11.6, "street", 0.9], ["Am Mondscheinweg", 661.55, 1869.17, 10.1, "street", 0.9], ["Fritz-Gernsheim-Straße", 227.57, 1363.88, 89.5, "street", 1.3643410852713178], ["Weißheimerstraße", 184.0, 1368.68, -90.0, "street", 1.0666666666666667], ["Carl-Maria-von-Weber-Straße", 142.09, 1373.78, 87.3, "street", 1.9285714285714286], ["Rudi-Stephan-Allee", 330.0, 1372.88, -88.4, "street", 0.9], ["Richard-Wagner-Straße", 495.98, 1402.24, 8.1, "street", 0.9], ["Straußstraße", 185.62, 1385.99, -1.0, "street", 0.9], ["Johann-Sebastian-Bach-Straße", 270.2, 1364.75, 88.9, "street", 1.5238095238095237], ["Dürkheimer Straße", 887.5, 1796.08, -88.2, "street", 0.9], ["Im Römergarten", 132.45, 1080.14, 79.8, "street", 1.1789473684210525], ["Agnesstraße", 73.72, 1082.29, -5.2, "street", 0.9], ["Riesenmühlgasse", 462.29, 1133.85, -13.4, "street", 0.9], ["Nassauer Straße", 433.75, 1074.0, 81.2, "street", 0.9230769230769231], ["Schreinergasse", 429.23, 1096.1, -12.3, "street", 0.9739130434782609], ["Schillingstraße", 204.29, 1193.08, -13.0, "street", 0.9], ["Freiligrathstraße", 158.38, 1533.5, -1.1, "street", 1.3333333333333333], ["Denkstraße", 19.12, 1570.24, -81.6, "street", 0.9], ["Neuhauser Weg", 927.39, 1147.67, -51.8, "street", 0.9], ["Alicestraße", 854.52, 1177.18, -85.9, "street", 0.9], ["Benediktinerstraße", 874.18, 1110.23, 16.8, "street", 0.9], ["Rößlinstraße", 931.45, 1076.74, -52.8, "street", 0.9], ["Glockengießerstraße", 964.48, 1081.75, 35.9, "street", 1.4074074074074074], ["Mönchstraße", 804.17, 1222.32, 6.1, "street", 0.9263157894736842], ["Pestalozzistraße", 814.67, 1201.44, -85.9, "street", 0.9], ["Bennigsenstraße", 758.55, 1187.96, -86.5, "street", 0.9], ["Händelstraße", 505.62, 1359.0, -80.7, "street", 1.0909090909090908], ["Hans-Kummer-Straße", 449.0, 1351.75, -84.6, "street", 1.5824175824175823], ["Lindenallee", 399.27, 1370.72, 84.3, "street", 0.9], ["Am Wolfsgraben", 1086.27, 1848.88, -24.3, "street", 0.9], ["Erenburger Straße", 784.81, 1449.8, -76.0, "street", 0.9577464788732394], ["Heinrich-Heine-Straße", 110.42, 1605.31, 86.6, "street", 0.9], ["Gewerbeschulstraße", 1126.26, 1545.97, 13.3, "street", 0.9], ["Droste-Hülshoff-Straße", 288.3, 1617.49, -85.0, "street", 0.9], ["Gudastraße", 198.07, 1098.92, 84.5, "street", 0.9], ["Ludwig-Uhland-Straße", 209.54, 1533.12, 88.2, "street", 1.1267605633802817], ["Bebelstraße", 949.53, 1190.1, -51.0, "street", 0.9], ["Alzeyer Straße", 435.31, 1468.22, 3.5, "street", 0.9], ["Nievergoltstraße", 69.23, 1254.21, 65.7, "street", 0.9], ["Kirschgartenweg", 951.45, 1844.26, 89.7, "street", 0.9], ["Hochheimer Straße", 846.22, 1411.15, 37.8, "street", 0.9], ["Friedrich-Ebert-Straße", 863.51, 1326.49, 39.0, "street", 0.9], ["Donnersbergstraße", 234.38, 1297.6, -10.6, "street", 0.9], ["Kolpingstraße", 311.68, 2311.63, -45.1, "street", 0.9], ["Weinsheimer Straße", 717.35, 2972.48, -46.9, "street", 0.9], ["Max-Planck-Straße", 303.62, 2976.75, -18.4, "street", 0.9], ["Schreberstraße", 229.99, 2977.65, 78.4, "street", 0.9], ["Einsteinstraße", 519.27, 2994.12, 68.8, "street", 0.9], ["Benzstraße", 550.45, 2913.73, 49.3, "street", 0.9], ["Rheingoldstraße", 2861.83, 1216.06, 38.2, "street", 0.9], ["Hospitalstraße", 46.23, 2938.59, -9.8, "street", 1.2043010752688172], ["Daimlerstraße", 456.31, 2844.71, 73.7, "street", 0.9], ["Gaußstraße", 294.57, 2854.5, -26.9, "street", 0.9], ["Leibnizstraße", 394.19, 2878.72, 63.7, "street", 0.9], ["Liebigstraße", 328.81, 2888.4, 74.3, "street", 0.9], ["Röntgenstraße", 290.66, 2979.02, 80.6, "street", 0.9], ["Keplerstraße", 430.88, 2985.38, 70.4, "street", 0.9142857142857143], ["Kopernikusstraße", 603.88, 2847.24, 65.3, "street", 0.9], ["Zeißstraße", 575.19, 2882.78, 72.9, "street", 0.9], ["Bobenheimer Straße", 1020.44, 2933.93, -86.0, "street", 0.9], ["Niedesheimer Straße", 891.45, 2945.13, -84.7, "street", 1.2357723577235773], ["Karl-Kübel-Straße", 47.77, 2836.29, 66.2, "street", 0.9], ["Wormser Straße", 59.9, 2970.23, -37.8, "street", 0.9], ["Horchheimer Straße", 456.77, 2763.94, -18.7, "street", 0.9], ["Kleine Weide", 1499.6, 551.99, 86.9, "street", 0.9], ["Küchlerstraße", 1860.5, 723.28, 49.2, "street", 0.9], ["Mainzer Straße", 1645.43, 534.47, 53.8, "street", 0.9], ["Bensheimer Straße", 1846.59, 806.89, -4.8, "street", 0.9], ["Hafenstraße", 1985.26, 475.79, 80.9, "street", 0.9], ["Dr.-Otto-Röhm-Straße", 1705.16, 250.07, -11.0, "street", 0.9], ["Heidenhainstraße", 1759.09, 873.07, -3.3, "street", 0.9], ["Begardistraße", 1773.72, 941.56, 82.6, "street", 0.9], ["Spießstraße", 1775.1, 771.57, 84.2, "street", 0.9], ["Kiesstraße", 1590.9, 747.87, -0.4, "street", 0.9], ["Ahornweg", 1488.77, 680.34, 64.4, "street", 0.9], ["Große Weide", 1551.51, 638.75, -0.6, "street", 0.9], ["Erlenstraße", 1572.88, 588.75, 87.3, "street", 0.9], ["Radgrubenweg", 1557.36, 540.1, -4.8, "street", 0.9], ["Birkenweg", 1531.79, 549.67, 86.5, "street", 0.9], ["Am Holzhof", 1420.19, 253.4, -86.3, "street", 0.9], ["Talstraße", 1165.13, 759.14, -15.3, "street", 0.9], ["Güterhallenstraße", 1287.8, 1137.53, -75.0, "street", 0.9], ["Petrus-Dorn-Straße", 1878.13, 621.9, -3.7, "street", 0.9], ["Schäferstraße", 1145.87, 531.66, -46.5, "street", 0.9], ["Böcklinstraße", 1224.62, 215.11, -81.5, "street", 0.9], ["Lenbachstraße", 1136.76, 256.93, -73.8, "street", 1.0505050505050506], ["Holbeinstraße", 1083.94, 212.03, -70.6, "street", 0.9541284403669725], ["Kaulbachring", 1150.23, 69.88, -78.2, "street", 0.9], ["Kirchgasse", 1154.68, 569.75, -49.5, "street", 0.9], ["Stiftstraße", 1152.55, 623.15, 22.9, "street", 0.9], ["Müllerstraße", 1101.37, 566.44, 13.0, "street", 0.9696969696969697], ["Cyriakusstraße", 1204.94, 665.99, -40.0, "street", 1.0980392156862746], ["Schoppstraße", 1312.07, 521.27, -87.8, "street", 0.9], ["Nikolaus-Reuß-Straße", 1273.16, 510.04, -44.6, "street", 1.5238095238095237], ["Sixtus-Meyer-Straße", 1222.0, 508.88, -88.1, "street", 1.7078651685393258], ["Liebfrauenring", 1783.42, 1010.47, -5.5, "street", 0.9], ["Wolframstraße", 1309.76, 656.02, 86.4, "street", 0.9], ["Mörschstraße", 1337.99, 781.22, 80.7, "street", 0.9], ["Grenzstraße", 1271.51, 837.88, -22.0, "street", 0.9], ["Luperkusstraße", 1187.64, 791.76, -19.0, "street", 1.018181818181818], ["Stralenbergstraße", 1209.24, 900.68, 70.5, "street", 0.9], ["Thomasstraße", 1181.37, 977.54, 72.3, "street", 0.9], ["Würdtweinstraße", 1192.89, 1036.86, 6.5, "street", 0.9], ["Prinz-Carl-Anlage", 1578.3, 916.24, -0.5, "street", 0.9], ["Kasimirstraße", 1233.38, 692.88, -32.5, "street", 1.04], ["Semmelweisstraße", 1725.4, 933.53, 10.7, "street", 1.3195876288659794], ["Textorstraße", 1968.07, 751.5, -0.6, "street", 0.9], ["In der Muld", 1896.64, 674.2, 71.1, "street", 0.9], ["Pfortenring", 1586.85, 1016.33, -0.3, "street", 0.9], ["Nibelungenring", 2001.67, 1105.96, 84.4, "street", 0.9], ["Karolingerstraße", 1825.85, 1463.26, -48.2, "street", 0.9], ["Petersstraße", 1714.76, 1669.82, 19.7, "street", 0.9], ["Rheinstraße", 2132.51, 1585.95, 0.5, "street", 0.9], ["Römerstraße", 1739.76, 1602.34, -64.0, "street", 0.9], ["Rheintorgasse", 1914.98, 1502.52, -80.9, "street", 0.9], ["Schannatstraße", 1144.62, 1081.88, -83.5, "street", 1.1313131313131313], ["Bärengasse", 1893.08, 1462.2, -69.2, "street", 0.9], ["Philosophenstraße", 1892.48, 2004.96, 52.9, "street", 0.9], ["Wollstraße", 1687.97, 1860.92, 24.4, "street", 0.9], ["Mittelstraße", 1972.93, 1665.88, -80.1, "street", 0.9], ["Adenauerring", 1581.16, 1455.34, -43.4, "street", 0.9504950495049505], ["Pankratiusgasse", 1614.97, 1867.16, 21.0, "street", 0.9917355371900827], ["Schifferstraße", 2003.49, 1552.45, -71.5, "street", 1.2727272727272727], ["Am Ziegelofen", 2042.65, 1672.13, 69.9, "street", 0.9], ["Weihergasse", 1785.71, 1888.97, 26.2, "street", 0.9], ["Töpferstraße", 1148.46, 1666.43, -79.7, "street", 0.9411764705882353], ["Leininger Straße", 1093.9, 1661.73, -82.6, "street", 1.0666666666666667], ["Paulusstraße", 1828.96, 1623.62, 24.5, "street", 0.9], ["Hagenstraße", 1768.33, 1798.68, 27.5, "street", 0.9], ["Turnerstraße", 1736.71, 2010.04, 19.6, "street", 0.9], ["Jahnstraße", 1767.03, 1966.04, -61.0, "street", 0.9], ["Gernotstraße", 2030.67, 1971.58, -33.3, "street", 0.9], ["Gibichstraße", 2022.18, 1858.51, 57.7, "street", 0.9], ["Fischmarkt", 1763.07, 1821.22, -58.7, "street", 0.9], ["Bauhofgasse", 1816.35, 1649.12, -58.5, "street", 0.9], ["Mathildenstraße", 1898.58, 1815.21, 69.6, "street", 1.1764705882352942], ["Giselherstraße", 2931.63, 1216.51, 37.8, "street", 0.9], ["Augustinerstraße", 1716.84, 1823.57, -61.4, "street", 1.4065934065934067], ["Große Fischerweide", 1967.44, 1471.5, -69.8, "street", 0.9], ["Eulenburgstraße", 1775.58, 1168.0, 10.6, "street", 0.9], ["Liebfrauenstift", 1895.29, 1101.67, -73.7, "street", 0.9], ["Kapuzinerstraße", 1791.76, 1107.44, 9.6, "street", 0.9], ["Remeyerhofstraße", 1797.52, 1264.85, 82.0, "street", 0.9], ["Wonsamstraße", 1848.05, 1318.68, 26.7, "street", 1.0105263157894737], ["Hermannstraße", 1834.67, 1269.17, 26.6, "street", 0.9], ["Friesenstraße", 1954.77, 1309.5, -61.0, "street", 0.9], ["Johanniterstraße", 1631.94, 1093.56, -1.4, "street", 0.9922480620155039], ["Steinstraße", 1526.72, 1223.33, -72.4, "street", 0.9], ["Martinsgasse", 1649.69, 1436.11, -44.7, "street", 0.9], ["Seidenbenderstraße", 1150.02, 1422.61, -76.4, "street", 0.9], ["Kantstraße", 1103.38, 1310.0, 13.7, "street", 0.9], ["Wasserturmstraße", 1105.12, 1482.5, 14.6, "street", 0.9], ["Luginsland", 1368.59, 1755.02, -60.5, "street", 0.9], ["Dirolfstraße", 1086.66, 1420.81, -76.2, "street", 0.9], ["Schönauer Straße", 1571.94, 1914.83, 6.8, "street", 0.9], ["Eisenberger Straße", 1319.21, 1887.41, -49.1, "street", 1.152], ["Wielandstraße", 1643.19, 1310.81, 84.2, "street", 1.0947368421052632], ["Goethestraße", 1531.09, 1283.19, 17.5, "street", 0.9], ["Humboldtstraße", 1550.56, 1192.79, 18.5, "street", 0.9739130434782609], ["Schillerstraße", 1559.42, 1239.55, 17.9, "street", 0.9], ["Gymnasiumstraße", 1588.93, 1265.91, -73.9, "street", 0.9], ["Berggartenstraße", 1381.89, 1564.38, 28.2, "street", 0.9142857142857143], ["Rathenaustraße", 1353.22, 1583.99, -68.6, "street", 0.9], ["Rosengasse", 1317.05, 2038.95, 40.8, "street", 0.9], ["Eisbachstraße", 1338.16, 1973.3, -38.0, "street", 0.9], ["Nordanlage", 1889.12, 1430.75, 42.5, "street", 0.9], ["Torturmstraße", 1739.99, 1739.63, 24.9, "street", 1.0], ["Gutenbergstraße", 1275.2, 1533.91, -73.8, "street", 1.188118811881188], ["Burkhardstraße", 1203.91, 1483.45, -72.1, "street", 0.9], ["Knappenstraße", 1184.9, 1939.33, -60.5, "street", 0.9], ["Schöfferstraße", 1107.0, 1998.0, -0.6, "street", 1.1666666666666667], ["Stelzengasse", 1423.07, 1826.39, 29.2, "street", 0.9504950495049505], ["Ludwigstraße", 1894.86, 1711.29, -72.1, "street", 0.9], ["Gartenstraße", 1949.36, 1945.37, 64.4, "street", 0.9], ["Klosterstraße", 1505.6, 2273.19, -65.8, "street", 0.9], ["Speyerer Straße", 1257.3, 2216.68, -51.3, "street", 0.9], ["Friedrichsweg", 2524.05, 2686.71, 38.4, "street", 0.9], ["Hochstraße", 1347.89, 1906.3, 39.4, "street", 0.9], ["Andreasstraße", 1330.22, 1661.39, 16.0, "street", 1.0612244897959184], ["Stephansgasse", 1539.56, 1611.94, 44.1, "street", 0.9043478260869565], ["Valckenbergstraße", 1484.22, 1825.62, -55.0, "street", 0.9], ["Lutherring", 1431.69, 1612.13, -50.7, "street", 0.9], ["Willy-Brandt-Ring", 1313.23, 1799.05, 48.7, "street", 0.9], ["Arndtstraße", 1660.5, 1168.67, -15.2, "street", 0.9263157894736842], ["Renzstraße", 1478.41, 1219.52, -69.0, "street", 0.9], ["Pfauentorstraße", 1759.67, 1965.33, 22.3, "street", 0.9], ["Bahnhofstraße", 1322.8, 1521.9, -72.2, "street", 0.9], ["Siegfriedstraße", 1522.5, 1351.23, 3.1, "street", 0.9], ["Kriemhildenstraße", 1435.72, 1520.84, 37.2, "street", 1.402061855670103], ["Friedrichstraße", 1749.43, 1475.4, 82.2, "street", 0.9302325581395349], ["Kyffhäuserstraße", 2092.19, 1732.77, -19.9, "street", 0.9], ["Wallstraße", 1935.87, 1486.48, -74.3, "street", 0.9], ["Cornelius-Heyl-Straße", 1252.66, 2407.56, -86.1, "street", 0.9], ["Berliner Ring", 1869.05, 1373.12, 7.6, "street", 0.9], ["Hammelsdamm", 2138.82, 2530.33, -24.0, "street", 0.9], ["In den Waaggärten", 2141.48, 2221.99, 50.6, "street", 0.9], ["Der Alte Postweg", 1342.69, 2830.52, 14.8, "street", 1.1130434782608696], ["Eduard-David-Straße", 1263.73, 2919.42, -63.4, "street", 0.9], ["Stauffenbergstraße", 1401.88, 2978.0, 85.9, "street", 1.1900826446280992], ["Mittelochsenplatz", 1652.64, 2667.44, 70.4, "street", 0.9], ["Am Landgraben", 1668.5, 2518.81, 65.1, "street", 0.9], ["Kimmelhorstweg", 1825.54, 2358.25, -69.9, "street", 0.9], ["Am Langen Rech", 1752.58, 2584.17, 66.1, "street", 0.9], ["Heinrich-Beth-Straße", 1521.1, 2363.54, -67.7, "street", 0.9090909090909091], ["Am Aulweg", 1591.54, 2294.65, -7.8, "street", 0.9], ["Scheidtstraße", 1482.45, 2145.84, 32.8, "street", 0.9], ["Im Winkel", 1170.12, 2605.34, -40.0, "street", 0.9], ["Im Pohlen", 1758.57, 2361.79, -33.4, "street", 0.9], ["Gärtnerweg", 1559.23, 2392.49, 15.6, "street", 0.9], ["Gutleutstraße", 1340.03, 2132.41, 2.6, "street", 0.9], ["Speyerer Schlag", 1243.42, 2201.09, -85.4, "street", 0.9], ["Roxheimer Straße", 1061.11, 2866.12, -48.1, "street", 1.3061224489795917], ["Friedrich-Engels-Straße", 1321.89, 2967.13, -74.0, "street", 0.9], ["Boosstraße", 1095.58, 2515.52, 26.6, "street", 0.9], ["Am Rhein", 2194.58, 1123.51, 78.8, "street", 0.9], ["Hofheimer Straße", 2600.59, 914.22, -52.1, "street", 0.9], ["Nibelungenbrücke", 2489.71, 1573.75, -16.6, "street", 0.9], ["Alte Wormser Straße", 3171.84, 1458.75, 37.7, "street", 0.9], ["Rüdigerstraße", 3140.5, 1254.92, -12.4, "street", 0.9], ["Gießenstraße", 2080.87, 1675.44, 79.4, "street", 0.9], ["Hohenstaufenring", 2100.17, 1805.59, 30.7, "street", 0.9], ["Vangionenstraße", 2194.21, 1898.34, 63.7, "street", 0.9], ["Kastanienallee", 2172.78, 1299.54, 56.7, "street", 0.9], ["Floßhafenstraße", 2525.58, 2166.03, -73.6, "street", 0.9], ["Alemannenstraße", 2288.7, 2163.36, 35.8, "street", 0.9], ["Nibelungenstraße", 3379.26, 1280.4, -12.4, "street", 0.9], ["Brückenstraße", 3158.38, 1371.82, -16.7, "street", 0.9], ["Auf der Laubwiese", 3420.67, 1166.05, 72.7, "street", 0.9], ["RWE-Siedlung", 3776.7, 1253.67, 37.0, "street", 0.9], ["Wingertsgewann", 3340.74, 1403.92, 34.2, "street", 0.9]]];
labels.innerHTML=topography.map(l=>'<span class="'+l[4]+'">'+l[0]+'</span>').join('');
// Keep the single caption on a narrow map clear of neighbouring photo pins.
function placeCaptions(points){
 const radius=scale<.41?19:scale<.5?21:scale<.76?25:29;
 const centers=points.map(([x,y])=>[x,y-.76*radius]);
 const narrow=innerWidth<=760;
 centers.forEach(([x,y],i)=>{
  const half=stops[i].name.length*3.8+10,gap=radius*1.2+6;
  const beside=gap+half,above=gap+12;
  const offsets=[[0,-above],[0,above],[-beside,0],[beside,0],[-half,-above],[half,-above],[-half,above],[half,above]];
  const spot=offsets.find(([dx,dy])=>{
   const tx=x+dx,ty=y+dy;
   if(tx<half+4||tx>W-half-4||ty<16||ty>H-80)return false;
   if(ty<83&&(tx-half<182||tx+half>W-62))return false;
   if(!narrow&&ty>H-200&&tx+half>W-76)return false;
   return centers.every(([a,b],j)=>i===j||Math.abs(tx-a)>half+radius||Math.abs(ty-b)>14+radius)
  });
  // When there is no space around the marker, use the gap between year and north arrow.
  const [dx,dy]=spot||[W/2+(narrow?49:60)-x,(narrow?36:48)-y];
  const pin=pins.children[i];
  pin.style.setProperty('--caption-x',dx+'px');
  pin.style.setProperty('--caption-y',dy-.76*radius+'px')
 })
}
function paint(){
 if(!W||mode!=='map')return;
 const half=Math.min(2020,W/scale/2),high=Math.min(1510,H/scale/2);
 cx=clamp(cx,half,4096-half);cy=clamp(cy,high,3072-high);
 if(layer){cx=clamp(cx,1080,2440);cy=clamp(cy,735,2365)}
 const tx=W/2-cx*scale,ty=H/2-cy*scale;
 tile.style.transform='translate3d('+tx+'px,'+ty+'px,0) scale('+scale+')';
 const compact=scale<.5,points=[];
 map.classList.toggle('dense',scale<.86);
 map.classList.toggle('compact',compact);map.classList.toggle('tiny',scale<.41);map.classList.toggle('medium',scale<.76);
 stops.forEach((s,i)=>{
   const [x,y]=pos(s),p=pins.children[i];let xx=x*scale+tx,yy=y*scale+ty;
   // Spread densely clustered symbols only when necessary. Lines lead to their true location.
   const D=scale<.41?40:compact?49:scale<.76?59:69;
   const delta=(id1,id2)=>Math.max(0,D-Math.abs(pos(stops[get(id1)])[0]-pos(stops[get(id2)])[0])*scale);
   const adjust=delta('dom','marktplatz')/2;
   let dx=0,dy=0;
   if(s.id==='dom')dx=-adjust;
   if(s.id==='marktplatz')dx=adjust;
   if(s.id==='luther')dx=-delta('obermarkt','luther');
   if(s.id==='ludwigsplatz')dx=delta('obermarkt','ludwigsplatz');
   if(s.id==='synagoge')dx=Math.max(0,D+delta('obermarkt','ludwigsplatz')-(x-pos(stops[get('ludwigsplatz')])[0])*scale);
   if(s.id==='bahnhof')dy=-Math.max(0,D-(pos(stops[get('luther')])[1]-y)*scale);
   if(s.id==='obermarkt')dy=-Math.max(0,D-(pos(stops[get('dom')])[1]-y)*scale);
   p.style.setProperty('--stem',Math.hypot(dx,dy)+'px');p.style.setProperty('--angle',Math.atan2(-dy,-dx)+'rad');
   xx+=dx;yy+=dy;
   if(s.id==='hagen'&&layer)yy-=Math.max(0,(compact?54:78)-107*scale);
   points.push([xx,yy]);
   p.style.transform='translate3d('+xx+'px,'+yy+'px,0)';p.style.visibility=xx<-18||xx>W+18||yy<-18||yy>H+18?'hidden':'';
   if(compact||s.id==='dom'||s.id==='marktplatz')p.classList.toggle('flip',xx<W*.26||xx>W*.75);
 });
 const clustered=compact||(innerWidth<=760&&scale<.86);
 map.classList.toggle('clustered',clustered);
 if(clustered)placeCaptions(points);
 for(let i=0;i<topography.length;i++){const [title,x,y,a,kind,threshold]=topography[i];const label=labels.children[i];
 const xi=x*scale+tx,yi=y*scale+ty;
 const reach=Math.max(22,Math.cos(a*Math.PI/180)*title.length*(kind==='street'?3.6:5.7));
 label.hidden=(kind==='street'&&scale<threshold)||xi<reach||xi>W-reach||yi<36||yi>H-25||(kind==='park'&&scale<.49);
 if(label.hidden)continue;label.style.transform='translate('+(x*scale+tx)+'px,'+(y*scale+ty)+'px) translate(-50%,-50%) rotate('+a+'deg)'}
 let meters=scale<.65?200:scale<1.6?100:50;
 $('#scale').style.width=meters/1.55*scale+'px';$('#scale').textContent=meters+' m';
 $('#plus').disabled=scale>3.99;$('#minus').disabled=scale<=minimum+.0001;
}
function fit(){
 W=canvas.clientWidth;H=canvas.clientHeight;
 if(!W||!H)return;
 const pad=W<520?100:170;
 scale=Math.min((W-pad)/1020,(H-(H<410?153:182))/403,1.35);
 if(W<=760&&H<418)scale=Math.min(scale,(H-180)/403);
 scale=Math.max(.212,scale);minimum=Math.min(scale,Math.max(.22,W/3900,H/2930));
 cx=1836;cy=1495-(W<761?0:9)/scale;paint()
}
function switchLayer(l){
 layer=l;map.classList.toggle('legacy',!!l);
 $('#past').setAttribute('aria-pressed',!!l);$('#now').setAttribute('aria-pressed',!l);
 const hist=$('#historic');if(l&&!hist.getAttribute('src'))hist.src=file('1878');
 hist.style.transform='translate(1508.3px,1684.3px) rotate('+oldAng+'rad) scale('+(1/ratio)+') translate(-1746.52px,-1255.35px)';
 $('#mapcredit').innerHTML=l?'Heutige Orte · '+link(images['1878'].url,'O. Rühl, 1878 · BnF') : link('https://openfreemap.org/','OpenFreeMap')+' · '+link('https://www.openmaptiles.org/','© OpenMapTiles')+' · '+link('https://www.openstreetmap.org/copyright','© OpenStreetMap');
 if(l&&scale<minimum)fit();else paint()
}
function zoom(f,x=W/2,y=H/2){let z=clamp(scale*f,minimum,4);cx+=(x-W/2)*(1/scale-1/z);cy+=(y-H/2)*(1/scale-1/z);scale=z;paint()}
$('#past').onclick=()=>switchLayer(1);$('#now').onclick=()=>switchLayer(0);
$('#reset').onclick=fit;$('#plus').onclick=()=>zoom(1.38);$('#minus').onclick=()=>zoom(1/1.38);
const pointers=new Map();
let moved=false,origin,prevD=0;
function xy(e){let r=canvas.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-150,150)*.0028),...xy(e))},{passive:false});
canvas.ondblclick=e=>{if(!e.target.closest('button'))zoom(1.48,...xy(e))};
canvas.onpointerdown=e=>{
 if(e.button!==0)return;
 if(!pointers.size){moved=false;origin=xy(e)}
 pointers.set(e.pointerId,xy(e));
 if(!e.target.closest('button'))canvas.setPointerCapture(e.pointerId);
 if(pointers.size===2)prevD=distance();
};
function distance(){let [[a,b],[x,y]]=[...pointers.values()];return Math.max(1,Math.hypot(a-x,b-y))}
canvas.onpointermove=e=>{
 const last=pointers.get(e.pointerId);if(!last)return;
 const [x,y]=xy(e);if(!moved&&Math.hypot(x-origin[0],y-origin[1])<4&&pointers.size===1)return;
 moved=true;canvas.setPointerCapture(e.pointerId);canvas.classList.add('moving');
 pointers.set(e.pointerId,[x,y]);
 if(pointers.size===2){let d=distance(),[[u,v],[p,q]]=[...pointers.values()];zoom(d/prevD,(u+p)/2,(v+q)/2);prevD=d}
 else{cx-=(x-last[0])/scale;cy-=(y-last[1])/scale;paint()}
};
canvas.onpointerup=canvas.onpointercancel=e=>{pointers.delete(e.pointerId);if(!pointers.size)canvas.classList.remove('moving')};
canvas.addEventListener('click',e=>{if(moved&&e.detail){e.stopPropagation();e.preventDefault()}},true);
canvas.onkeydown=e=>{
 if(e.target!==canvas)return;
 const v={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!v)return;
 cx+=v[0]*80/scale;cy+=v[1]*80/scale;paint();e.preventDefault();e.stopPropagation()
};
new ResizeObserver(()=>{if(mode==='map'&&(canvas.clientWidth!==W||canvas.clientHeight!==H))fit()}).observe(canvas);


const timeline=$('#timeline');
function switchMode(m,index=selected){
 mode=m;timeline.hidden=m!=='time';map.hidden=m!=='map';
 $('#showtime').setAttribute('aria-pressed',mode==='time');$('#showmap').setAttribute('aria-pressed',mode==='map');
 if(m==='time'){
 timeline.innerHTML='<div class="chronhead"><h2>Stadtchronik</h2><button class="watch">'+icon('play')+'Zeitreise abspielen</button></div>'+chronology.map(([y,n,id,k,d],i)=>'<button data-entry="'+i+'" class="entry"><em>'+y+'</em><span>'+n+'</span><img src="'+thumb(k)+'" alt="" loading="lazy"></button>').join('');
 showEntry(picked);timeline.children[picked+1].scrollIntoView({block:'nearest'});
 }else{fit();choose(index)}
}
function showEntry(i){
 picked=i;const [y,n,id,k,d]=chronology[i];choose(get(id));
 $$('.entry').forEach((el,j)=>el.setAttribute('aria-pressed',i===j));
 feature.innerHTML='<div class="art"><button class="artbtn" data-image="'+k+'" aria-label="Ansicht vergrößern">'+mainImage(k)+'</button>'+zoomBtn(k)+stamp(y)+'</div><div class="desc"><div class="kicker">'+icon('history')+y+' · '+curr().name+'</div><h1>'+n+'</h1><p>'+d+'</p><div class="actions">'+btn('solid read','Geschichte lesen','book')+btn('line place','Ort auf der Karte','map')+'</div></div>'
}
$('#showmap').onclick=()=>switchMode('map');$('#showtime').onclick=()=>switchMode('time');
const credit=k=>{
 const a=images[k];if(!a)return '';
 const name=a.credit.replace(' (photo.martinkraft.com)','').replace(', via Wikimedia Commons','');
 return '<span class="piccredit">'+link(a.url,a.title)+' · '+a.date+' · '+(name==='Martin Kraft'?link('https://photo.martinkraft.com',name):name)+' · '+link(a.licenseUrl,a.license.startsWith('Public')?'Gemeinfrei':a.license)+(a.url.includes('commons.wikimedia.org')&&!name.includes('Wikimedia Commons')?' · Wikimedia Commons':'')+'</span>'
};
let releaseReader,backgroundMusic=true;
function stopReading(){
 releaseReader?.();
 releaseReader=null
}

function setupReading(s){
 const player=$('#narration'),button=$('#talk'),time=$('#readTime'),seek=$('#readSeek');
 const musicButton=$('#readMusic'),originalSound=!audio.paused;
 let disposed=false,fallback=false,utterance=null,music=backgroundMusic,score=null;
 function syncMusic(){
  musicButton.setAttribute('aria-pressed',music);
  musicButton.title=music?'Musik ausschalten':'Musik einschalten';
  musicButton.innerHTML=icon(music?'sound':'mute')+'Musik';
  const speaking=utterance||(!fallback&&!player.paused&&!player.ended);
  if(!speaking){
   score?.pause();
   if(originalSound&&audio.paused)audio.play().catch(()=>{});
   return
  }
  audio.pause();
  if(!music){score?.pause();return}
  // A quiet local mix works on phones with hardware-only media volume.
  if(!score){score=new Audio('assets/rhein-leise.mp3');score.loop=true}
  if(score.paused)score.play().catch(error=>{
   if(!disposed&&error.name!=='AbortError'){music=false;syncMusic()}
  })
 }
 musicButton.onclick=()=>{music=!music;backgroundMusic=music;syncMusic()};
 syncMusic();
 const clock=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
 function label(symbol,text){
  button.innerHTML=icon(symbol)+text
 }
 function update(){
  if(disposed||fallback)return;
  const playing=!player.paused&&!player.ended;
  syncMusic();
  if(playing)label('pause','Pause');
  else if(player.currentTime>0&&!player.ended)label('play','Weiter');
  else label('speak','Vorlesen');
  time.textContent=playing&&player.readyState<2?'Lädt …':'KI-Stimme';
  progress()
 }
 function progress(){
  if(disposed||fallback||!Number.isFinite(player.duration)||!player.duration)return;
  const pos=player.ended?0:player.currentTime;
  seek.hidden=false;
  seek.max=player.duration;
  seek.value=pos;
  const stamp=clock(pos)+' / '+clock(player.duration);
  seek.setAttribute('aria-valuetext',stamp);
  time.textContent=stamp
 }
 function unavailable(){
  if(disposed||fallback)return;
  fallback=true;
  player.pause();
  syncMusic();
  seek.hidden=true;
  time.textContent='Aufnahme nicht verfügbar';
  if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
   label('speak','Gerätestimme')
  }else{
   label('repeat','Erneut laden')
  }
 }
 function deviceVoice(){
  if(utterance){speechSynthesis.cancel();utterance=null;syncMusic();label('speak','Gerätestimme');return}
  const text=s.title+(/[.!?]$/.test(s.title)?' ':'. ')+s.story+' '+s.fact;
  const voice=new SpeechSynthesisUtterance(text);
  voice.lang='de-DE';voice.rate=.94;
  voice.onend=voice.onerror=e=>{
   if(disposed||utterance!==voice)return;
   utterance=null;syncMusic();label('speak','Gerätestimme');
   if(e.type==='error')notify('Auf diesem Gerät ist keine Vorlesestimme verfügbar.')
  };
  utterance=voice;syncMusic();
  label('stop','Anhalten');speechSynthesis.speak(voice)
 }
 button.onclick=()=>{
  if(fallback&&window.speechSynthesis&&window.SpeechSynthesisUtterance){deviceVoice();return}
  if(!player.paused){player.pause();syncMusic();return}
  if(fallback||!player.src){
   fallback=false;
   player.src='audio/'+s.id+'.mp3'
  }
  player.play().catch(error=>{
   if(error.name!=='AbortError')unavailable()
  });
  syncMusic()
 };
 player.onplay=player.onplaying=player.onpause=player.onended=update;
 player.ontimeupdate=player.ondurationchange=progress;
 player.onerror=unavailable;
 seek.oninput=()=>{player.currentTime=+seek.value;progress()};
 releaseReader=()=>{
  disposed=true;
  if(utterance)speechSynthesis.cancel();
  player.pause();
  player.removeAttribute('src');player.load();
  if(score){score.pause();score.removeAttribute('src');score.load()}
  if(originalSound&&audio.paused)audio.play().catch(()=>{})
 }
}
function show(type,title,body,back=''){
 stopReading();
 if(!panel.open){prevFocus=document.activeElement;panel.showModal();document.body.classList.add('locked')}
 modal=type;viewReturn=back;
 panel.className=type;
 inside.innerHTML='<div class="dialogbar">'+(back?'<button class="back">'+icon('left')+'Zurück</button>':'')+'<h2 id="modal-title">'+title+'</h2><button class="icon close" title="Schließen" aria-label="Schließen">'+icon('close')+'</button></div>'+body;
 panel.scrollTop=0;$('.close').focus({preventScroll:true});
}
panel.onkeydown=e=>{
 if(e.key==='Escape'&&viewReturn){e.preventDefault();goBack()}
};
panel.onclose=()=>{
 if(panel.open)return;
 if(!$('#walk').open)ensureMap();
 if(isArchiveHash(location.hash)||airRoute(location.hash)){
  if(history.state?.fromWorms)history.back();else history.replaceState(null,'','#'+curr().id)
 }
 modal='';if($('#toast'))document.body.append($('#toast'));stopReading();document.body.classList.remove('locked');if(!$('#walk').open&&prevFocus?.isConnected)prevFocus.focus({preventScroll:true})};
panel.onclick=e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}};
function album(){
 const s=curr(),list=placePictures(s);
 show('albumview',s.name+' · '+list.length+' Bilder',(records[s.id]?.art?'<div class="plate-link">'+btn('line','Original und KI-Bild vergleichen','compare','data-plate="'+s.id+'" data-parent="albumview"')+'</div>':'')+photoList(list))
}
function gallery(keys){return '<div class="gallery">'+keys.map(k=>'<button data-image="'+k+'"><img loading="lazy" src="'+thumb(k)+'" alt="'+images[k].title+'"><small>'+images[k].date+'</small></button>').join('')+'</div>'}
function sourceLinks(s){return '<div class="slinks">'+(sources[s.id]||[]).map((u,i)=>link(u,i?'Weiterlesen':'Geschichtsquelle')).join('')+'</div>'}
const answers={};
function routeTo(s){
 const [x,y]=s.coord;
 const lon=((x/1024+8571)/16384-.5)*360, lat=Math.atan(Math.sinh(Math.PI*(1-2*(y/1024+5581)/16384)))*180/Math.PI;
 return link('https://www.google.com/maps/dir/?api=1&travelmode=walking&destination='+lat.toFixed(6)+','+lon.toFixed(6),'Fußweg planen')
}
function tell(){
 const s=curr(),k=s.id+'-alt',a=answers[s.id];
 show('story',s.name,'<div class="storybody"><div class="storypic"><button data-image="'+k+'" aria-label="Bild öffnen"><img src="'+file(k)+'" alt="'+images[k].title+'"></button>'+zoomBtn(k)+'<div>'+credit(k)+'</div></div><div class="copy"><div class="kicker">'+s.area+' · '+s.year+'</div><h3>'+s.title+'</h3>'+
 '<div class="reader">'+btn('light','Vorlesen','speak','id="talk"')+'<button id="readMusic" aria-label="Hintergrundmusik"></button><span id="readTime">KI-Stimme</span><input id="readSeek" hidden type="range" min="0" step="0.1" value="0" aria-label="Position in der Geschichte"><audio id="narration" preload="none"></audio></div><p>'+s.story+'</p>'+
 (s.choices?'<div class="q"><strong>'+s.question+'</strong><div class="choices">'+s.choices.map((x,i)=>'<button data-answer="'+i+'">'+x+'</button>').join('')+'</div><div class="fact" role="status" hidden></div></div>':'<p>'+s.fact+'</p>')+
 '<div class="row">'+btn('solid compare','Bilder vergleichen','compare')+'</div></div></div>'+
 '<div class="more"><h4>Im Bildarchiv</h4>'+gallery([k,s.id+'-neu',...s.archive])+'<div class="row storyend">'+sourceLinks(s)+routeTo(s)+btn('line nextstory','Nächster Ort · '+stops[(selected+1)%stops.length].name,'book')+'</div></div>');
 if(a!=null)answer(a);
 setupReading(s);
}
function answer(i){
 const s=curr(),ok=i===s.answer;answers[s.id]=i;
 const fact=$('.fact');fact.hidden=false;
 fact.innerHTML='<b>'+(ok?'Richtig. ':'Die Auflösung. ')+'</b>'+s.fact+(s.id==='bruecke'?'<br><button data-image="photo4-print" class="under">Abbruchfoto von 1951 ansehen</button>':'');
 $$('[data-answer]').forEach((el,j)=>{el.setAttribute('aria-pressed',i===j);el.classList.toggle('right',j===s.answer)});
}
// Drag on the whole photo. Keep the native range for keyboard and assistive input.
function bindComparison(label,remember){
 const input=$('#swipe'),pair=input.closest('.pair');
 function setPosition(pos){
  pair.style.setProperty('--pos',pos+'%');
  const percent=Math.round(pos);
  input.value=percent;
  input.setAttribute('aria-valuetext',percent+' Prozent '+label);
  remember(percent)
 }
 input.oninput=()=>setPosition(+input.value);
 input.oninput();
 let drag;
 const moveTo=x=>setPosition(clamp((x-drag.left)*100/drag.width,0,100));
 pair.onpointerdown=e=>{
  if(drag||!e.isPrimary||e.button!==0)return;
  const {left,width}=pair.getBoundingClientRect();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,left,width,active:e.pointerType!=='touch'};
  pair.setPointerCapture(e.pointerId);
  if(drag.active){e.preventDefault();input.focus({preventScroll:true});moveTo(e.clientX)}
 };
 pair.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  // Wait for horizontal intent so scrolling over a photo never moves the divider.
  if(!drag.active){
   const dx=Math.abs(e.clientX-drag.x),dy=Math.abs(e.clientY-drag.y);
   if(dx<4||dy>dx)return;
   drag.active=true
  }
  moveTo(e.clientX)
 };
 pair.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  if(drag.active||Math.abs(e.clientY-drag.y)<6)moveTo(e.clientX);
  drag=null
 };
 pair.onpointercancel=pair.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
 return setPosition
}
let compareReturn='',lastFrac=49;
let secondPair=false;
function compare(back='',extra=false){
 compareReturn=back;let s=curr(),l=s.id+'-alt',r=s.id+'-neu';
 secondPair=extra;
 let pairButton='';
 if(s.id==='bruecke'){
  pairButton='<div class="morepairs group"><button data-pair="bridge" aria-pressed="'+!extra+'">Brückenbögen</button><button data-pair="tower" aria-pressed="'+extra+'">Turm bis 2026</button></div>';
  if(extra){l='bild-postbridge';r='turm2026';s={...s,id:'tower',to:'2026',year:'um 1922',tall:true,clue:'Der Blick geht vom Rhein auf das Wormser Tor. Achte auf die kleinen Ecktürme und die Uhr über dem Bogen. Im ganzen Bild von 1922 siehst du unten noch den Dampfer.'}}
 }
 show('comparison',s.name+' im Vergleich','<div class="comparewrap">'+pairButton+'<div class="pair '+(s.tall?'tall ':'')+s.id+'"><img src="'+file(r)+'" alt="'+images[r].title+'"><div class="before"><img src="'+file(l)+'" alt="'+images[l].title+'"></div><div class="divider"><span>'+icon('left')+icon('right')+'</span></div><input id="swipe" aria-label="Anteil der früheren Ansicht in Prozent" type="range" min="0" max="100" step="1" value="'+lastFrac+'"></div><div class="row pairbar"><button data-frac="100">'+s.year+'</button><button data-frac="50">Vergleichen</button><button data-frac="0">'+s.to+'</button></div><p>'+s.clue+'</p><div class="comparefoot"><button class="under" data-image="'+l+'">Früheres Bild öffnen</button><button class="under" data-image="'+r+'">Späteres Bild öffnen</button></div><h4>Weitere Ansichten</h4>'+gallery(s.archive.filter(k=>![l,r].includes(k)))+'<details><summary>Bildquellen und Perspektiven</summary><p>Die Aufnahmen zeigen das Motiv aus unterschiedlichen Blickwinkeln. Die Ausschnitte sind nicht deckungsgleich.</p>'+credit(l)+credit(r)+'</details></div>',back);
 $$('[data-pair]').forEach(b=>b.onclick=()=>{lastFrac=49;compare(back,b.dataset.pair==='tower')});
 const setPosition=bindComparison('frühere Ansicht',value=>{lastFrac=value});
 $$('[data-frac]').forEach(b=>b.onclick=()=>setPosition(+b.dataset.frac))
}
const pictureNote={
...Object.fromEntries(Object.entries(images).filter(([,v])=>v.short).map(([k,v])=>[k,v.short])),
'bild-cornel':'1934 steht hier der Siegfriedbrunnen. Der Gerechtigkeitsbrunnen aus dem Rundgang musste 1908 dem Bau des Cornelianums weichen. 1977 kam er vor das Rathaus zurück.',
'bild-bridge':'Verfolge die drei Bögen von Ufer zu Ufer. An jedem Ende der Brücke stand ein Turm. In der Vergrößerung kannst du das Panorama seitlich verschieben.',
'bild-postbridge':'Hinter dem Dampfer führt die Fahrbahn in den Wormser Turm. Erkennst du rechts im Hintergrund die Türme des Doms?',
'bild-postkopf':'Der Blick vom Ufer zeigt, wie weit der steinerne Sockel des Turms unter die Fahrbahn reicht.',
'turm2026':'Vom hessischen Ufer kommend fährt man heute noch durch das Wormser Tor. Sein Gegenstück am anderen Ufer ist verschwunden.',
'zeno0':'Hinter den Häusern am Markt ragen die Türme des Doms auf. Die Apotheke links und die Litfaßsäule davor findest du auch im Modell.',
'bild-loc':'Die farbige Stadtansicht stammt aus der Zeit vor dem Ersten Weltkrieg. Schau, wie der Dom die Dächer der Stadt überragt.',
'dom-alt':'Den Westchor hatte man 1901 und 1902 abgetragen und danach wieder aufgebaut. Die Sanierung des gesamten Doms dauerte bis 1935.',
'bild-postdom1':'Folge der Reihe von Fenstern zur Mitte der Südseite. Hier öffnet sich das gotische Portal.',
'bild-locdom':'Die Farben dieses Photochroms entstanden im Druck. Sie geben einen Eindruck davon, wie man den Dom um 1900 zeigen wollte.',
'marktplatz-alt':'Rechts vor der alten Wache steht der Gerechtigkeitsbrunnen. Er wurde 1908 versetzt. Ab 1906 konnte man mit der Elektrischen zum Markt fahren.',
'bruecke-alt':'Am Ende der Stahlbögen steht der hessische Turm. Die Brücke wurde 1945 gesprengt, der Turm über der Fahrbahn 1951 abgetragen.'
};
function viewerPictures(k,back,site){
 if(back==='innen')return townPictures;
 if(back==='archiv')return archiveResults;
 if(back==='evidence')return records[openModel].photos;
 if(back==='restoration'||back==='post')return [k];
 if(!back&&!site&&mode==='time')return chronology.map(entry=>entry[3]);
 const list=placePictures(site?stops[get(site)]:curr());
 return list.includes(k)?list:[...list,k]
}
function enlarge(k,back,list){
 const i=list.indexOf(k);
 show('viewer',images[k].title,'<div id="viewPort"><img draggable="false" alt="'+images[k].title+'" src="'+file(k)+'"></div><div class="viewerfoot"><div class="row"><button id="vprev" class="icon" aria-label="Vorheriges Bild">'+icon('left')+'</button><button class="icon" id="shrink" aria-label="Verkleinern">'+icon('minus')+'</button><button id="whole" title="Bild einpassen" aria-label="Einpassen">100 %</button><button class="icon" id="grow" aria-label="Vergrößern">'+icon('plus')+'</button><button id="vnext" class="icon" aria-label="Nächstes Bild">'+icon('right')+'</button></div>'+(pictureNote[k]?'<p class="bildtext">'+pictureNote[k]+'</p>':'')+credit(k)+'</div>',back);
 const vp=$('#viewPort'),img=$('#viewPort img');let z=1,pt;
 const set=f=>{let nz=clamp(z*f,1,6),sx=(vp.scrollLeft+vp.clientWidth/2)/z,sy=(vp.scrollTop+vp.clientHeight/2)/z;z=nz;
 img.style.width=img.style.height=100*z+'%';vp.scrollLeft=sx*z-vp.clientWidth/2;vp.scrollTop=sy*z-vp.clientHeight/2;$('#whole').textContent=Math.round(z*100)+' %';$('#shrink').disabled=z===1;$('#grow').disabled=z===6;img.style.cursor=z>1?'grab':'zoom-in'};
 $('#grow').onclick=()=>set(1.5);$('#shrink').onclick=()=>set(1/1.5);$('#whole').onclick=()=>set(1/z);set(1);if(k==='bild-bridge')img.decode().then(()=>{if(vp.isConnected&&z===1)set(clamp(vp.clientHeight*img.naturalWidth/img.naturalHeight/vp.clientWidth,1.15,4.5))}).catch(()=>{});
 if(vp)vp.parentNode.querySelector('#shrink').insertAdjacentHTML('beforebegin','<span class="imno">'+(i+1)+' / '+list.length+'</span>');
 $('#vnext').onclick=()=>enlarge(list[(i+1)%list.length],back,list);$('#vprev').onclick=()=>enlarge(list[(i+list.length-1)%list.length],back,list);
 if(list.length<2){$('#vnext').hidden=$('#vprev').hidden=$('.imno').hidden=true}
 const points=new Map(),length=()=>{let [a,b]=points.values();return Math.hypot(a[0]-b[0],a[1]-b[1])};let pinch;
 vp.onpointerdown=e=>{points.set(e.pointerId,[e.clientX,e.clientY]);pt=[e.clientX,e.clientY,vp.scrollLeft,vp.scrollTop];vp.setPointerCapture(e.pointerId);if(points.size===2)pinch=[length(),z]};
 vp.onpointermove=e=>{if(!pt)return;points.set(e.pointerId,[e.clientX,e.clientY]);if(pinch){if(points.size===2)set(length()*pinch[1]/Math.max(pinch[0],1)/z);return}vp.scrollLeft=pt[2]-e.clientX+pt[0];vp.scrollTop=pt[3]-e.clientY+pt[1]};
 vp.onpointerup=vp.onpointercancel=e=>{
  let d=pt?e.clientX-pt[0]:0,dy=pt?e.clientY-pt[1]:0;points.delete(e.pointerId);
  if(pt&&!pinch&&e.type==='pointerup'){
   if(z===1&&Math.abs(d)>42&&Math.abs(dy)<Math.abs(d)*.7)$(d<0?'#vnext':'#vprev').click();
   else if(Math.hypot(d,dy)<5)set(z===1?2:1/z)
  }
  pt=null;if(!points.size)pinch=null
 };
}
function about(){
 show('about','Die Wormser Zeitpost','<div class="aboutbody"><img class="engraving" alt="Worms im Kupferstich" src="images/merian.jpg"><h3>Neun Orte und zwei Stadtpläne</h3><p>Wähle ein Motiv auf der Karte oder in der Bildleiste. Öffne die Geschichte, zieh den Trennstrich über das Bildpaar oder erkunde die Stadt in der Zeitleiste. Mit den Pfeiltasten kannst du durch die Orte blättern.</p><p>Diese unabhängige Zeitreise arbeitet mit historischen Bildern und datierten Vergleichsfotos. Die Markierungen stehen auch im Plan von 1878 für die heutigen Orte und sind dort angenähert. Gebäude und Ufer haben sich verändert.</p><h4>Worms um 1900 in 3D</h4><p>Für die Außenansichten haben wir Postkarten und Fotos mit historischen Plänen verglichen. Die sieben Modelle zeigen ausgewählte Bauzustände um 1900. Der Bahnhof ist um 1905 dargestellt. „Modell & Quellen“ erklärt die Auswahl bei jedem Ort. Im Bildarchiv findest du über die Suche Fotos, Karten und Pläne nach Motiv, Ort oder Jahr. Unter „Innenstadt & KI“ lassen sich drei separate KI-Rekonstruktionen mit ihren Vorlagen vergleichen. Abstände und Höhen sind angenähert. Farben, Geschäfte, Menschen und Teile der Umgebung sind frei gestaltet. Die Ansichten fassen mehrere Jahre zusammen.</p><p>'+link('https://wormsverlag.de/images/worms_2010_9783936118209_fl.pdf#page=21','Marktplatz im Bild')+' · '+link('https://www.worms.de/neu-de-wAssets/docs/zukunft-gestalten/planen-und-bauen/hochbau/Brunnen-Innenstadt/Formblatt_Gerechtigkeitsbrunnen.pdf','Gerechtigkeitsbrunnen')+' · '+link('https://www.worms-erleben.de/erleben/erleben-und-feiern/kultur/Geschichte/persoenlichkeiten/hoffmann_karl.php','Karl Hofmann und der Nibelungenstil')+' · '+link('world/LICENSE.txt','Three.js (MIT)')+'</p><h4>Karten und Musik</h4><p>Aktuelle Karte vom November 2026 aus '+link('https://openfreemap.org/','OpenFreeMap')+', '+link('https://openmaptiles.org/','© OpenMapTiles')+', '+link('https://www.openstreetmap.org/copyright','© OpenStreetMap-Mitwirkende (ODbL)')+'. Der historische Plan ist zur Orientierung gedreht. Die Musik „Rheinufer“ wurde für diese Anwendung komponiert. Die Geschichten und die Zeitreise liest die KI-Stimme „Hendryk“ von ElevenLabs v4. Die Musik kannst du separat ausschalten. Die Aufnahmen liegen direkt bei der Zeitpost. Falls eine Ortsgeschichte nicht geladen werden kann, kannst du die Gerätestimme wählen.</p><h4>Quellen und Bildrechte</h4><p>Die historischen Vorlagen und neueren Fotos stammen unter anderem aus dem Stadtarchiv Worms, der Library of Congress und Wikimedia Commons. KI-Bilder sind gesondert gekennzeichnet. Sie werden verkleinert und je nach Bildschirm in Ausschnitten gezeigt. Es gilt jeweils die am Bild genannte Lizenz. Die Postkarten zum Herunterladen verwenden gemeinfreie historische Motive.</p>'+stops.map(s=>'<details><summary>'+s.name+'</summary>'+sourceLinks(s)+[s.id+'-alt',s.id+'-neu',...s.archive].map(credit).join('')+'</details>').join('')+credit('1878')+'<p class="fine">Schriften unter SIL Open Font License · '+['grenze-gotisch','alegreya','dm-sans','dm-mono','caveat'].map(f=>link('fonts/License-'+f+'.txt',f)).join(' · ')+'</p></div>');
 $('.aboutbody').prepend($('footer .byline').cloneNode(true));
 if('serviceWorker' in navigator&&'caches' in window&&window.isSecureContext){
  $('.aboutbody h3').insertAdjacentHTML('beforebegin','<section class="offline"><p>Für die Offline-Nutzung speichert die Zeitpost die Startkarte und danach aufgerufene Bilder und 3D-Modelle auf diesem Gerät. Du kannst diese Daten hier wieder löschen.</p><button id="offline" class="btn line" disabled>Offline-Speicher prüfen</button><div role="status"></div></section>');
  setupOffline($('#offline'))
 }
 if(installPrompt){
  $('.aboutbody h3').insertAdjacentHTML('afterend',btn('line','Zeitpost installieren','down','id="installApp"'));
  $('#installApp').onclick=async e=>{
   const prompt=installPrompt;
   installPrompt=null;e.currentTarget.remove();
   await prompt.prompt()
  }
 }
}

let installPrompt;
window.addEventListener('beforeinstallprompt',event=>{installPrompt=event});
window.addEventListener('appinstalled',()=>{installPrompt=null;$('#installApp')?.remove()});
async function setupOffline(button){
 const cacheName='wormser-zeitpost-v2',status=button.nextElementSibling;
 const workers=navigator.serviceWorker;
 async function refresh(){
  const active=await caches.has(cacheName);
  button.textContent=active?'Offline-Speicher löschen':'Offline-Nutzung aktivieren';
  button.disabled=false;
  button.onclick=async()=>{
   button.disabled=true;
   status.textContent=active?'Lösche Daten …':'Speichere die Startkarte …';
   try{
    if(active){
     await (await workers.getRegistration())?.unregister();
     await caches.delete(cacheName)
    }else{
     const cache=await caches.open(cacheName);
     const current=curr().id;
     const assets=['./','impressum.html','datenschutz.html','style.css','zeitpost.css','daten.js','app.js','bildarchiv.js','luftbilder.js','walk.js',
      'manifest.webmanifest','assets/signet.svg','assets/icon-192.png','assets/icon-512.png','assets/worms.svg',
      'fonts/GrenzeGotisch.woff2','fonts/Alegreya.woff2','fonts/DMSans_400Regular.woff2','fonts/DMSans_700Bold.woff2','fonts/DMMono_400Regular.woff2',
      file('bruecke-alt'),file(current+'-alt'),...stops.flatMap(s=>['thumb/'+s.id+'-alt.jpg',thumb(s.id+'-alt')])];
     if(curr().tall)assets.push(file(current+'-neu'));
     await cache.addAll([...new Set(assets)]);
     await workers.register('./sw.js');
     await workers.ready
    }
    status.textContent=active?'Offline-Speicher gelöscht.':'Die Startkarte ist offline verfügbar.'
   }catch{
    if(!active)await caches.delete(cacheName);
    status.textContent='Änderung fehlgeschlagen. Prüfe Verbindung und Speicherplatz.'
   }
   await refresh()
  }
 }
 try{await refresh()}catch{button.textContent='Offline-Speicher nicht verfügbar'}
}

let cardIndex=0,paintID=0,draft='',isDraft=false,cardFormat='';
function writePost(returning=false){
 if(!returning)cardIndex=selected;
 if(!cardFormat)cardFormat=matchMedia('(max-width:760px)').matches?'portrait':'landscape';
 show('post','Postkarte schreiben','<div class="postbody"><div class="preview"><canvas width="1200" height="1500" id="card" role="img" aria-label="Vorschau der persönlichen Postkarte"></canvas></div><div class="posteditor"><div class="formats" role="group" aria-label="Kartenformat"><button data-format="portrait">Hochformat</button><button data-format="landscape">Querformat</button></div><label>Dein Motiv<select id="motive">'+stops.map((s,i)=>'<option value="'+i+'" '+(cardIndex===i?'selected':'')+'>'+s.name+' · '+s.year+'</option>').join('')+'</select></label><label>Dein Gruß<textarea maxlength="148" rows="4" id="greet" placeholder="Grüße aus Worms …"></textarea></label><div class="postmeta"><button class="under" id="example">Textvorschlag</button><small id="rem"></small></div><div class="col">'+btn('solid','Als Bild speichern','down','id="save" disabled')+(navigator.canShare&&navigator.share?btn('line','Teilen','share','id="share" hidden'):'')+'</div><p class="fine">Der Gruß bleibt auf deinem Gerät. Du kannst die Karte als PNG herunterladen.</p><button class="under" data-image="zeno1">Originalrückseite von 1915</button></div></div>');
 for(const option of $$('[data-format]')){
  option.setAttribute('aria-pressed',option.dataset.format===cardFormat);
  option.onclick=()=>{
   cardFormat=option.dataset.format;
   $$('[data-format]').forEach(other=>other.setAttribute('aria-pressed',other===option));
   draw()
  }
 }
 const msg=$('#greet');msg.value=isDraft?draft:stops[cardIndex].greeting;
 $('#motive').onchange=e=>{cardIndex=+e.target.value;if(!isDraft)msg.value=stops[cardIndex].greeting;draw()};
 msg.oninput=()=>{draft=msg.value;isDraft=true;draw()};
 $('#example').onclick=()=>{isDraft=false;msg.value=stops[cardIndex].greeting;draw()};draw();
}
const cache={};
function useImage(k){if(!cache[k]){const im=new Image();im.src=file(k);cache[k]=im.decode().then(()=>im)}return cache[k]}
// Wrap each paragraph using the same font and metrics as the PNG export.
function greetingLines(ctx,text,width){
 const lines=[];
 const segmenter=typeof Intl.Segmenter==='function' ? new Intl.Segmenter('de') : null;
 for(const part of text.split('\n')){
  let line='';
  for(const word of part.trim().split(/\s+/)){
   const next=line?line+' '+word:word;
   if(ctx.measureText(next).width<=width){line=next;continue}
   if(line)lines.push(line);
   line=word;
   if(ctx.measureText(word).width<=width)continue;
   line='';
   const letters=segmenter?Array.from(segmenter.segment(word),s=>s.segment):Array.from(word);
   for(const letter of letters){
    if(line&&ctx.measureText(line+letter).width>width){lines.push(line);line=''}
    line+=letter
   }
  }
  lines.push(line)
 }
 return lines
}
function drawGreeting(ctx,text,x,y,w,h,largest){
 const value=text.trim().replace(/\n{3,}/g,'\n\n');
 if(!value)return;
 // Prefer explicit line breaks. Compact excess breaks before shrinking very long greetings.
 let lines,size,step,ascent,descent,height;
 for(size=largest;size>=24;size-=2){
  ctx.font=size+'px Hand';
  const compact=size<56;
  lines=greetingLines(ctx,compact?value.replace(/\s+/g,' '):value,w-24);
  const metrics=lines.map(line=>ctx.measureText(line));
  ascent=Math.max(size*.73,...metrics.map(m=>m.actualBoundingBoxAscent));
  descent=Math.max(size*.24,...metrics.map(m=>m.actualBoundingBoxDescent));
  step=Math.max(size*1.12,ascent+descent+size*.06);
  height=ascent+descent+step*(lines.length-1);
  if(height<=h)break
 }
 ctx.save();
 ctx.fillStyle=ctx.strokeStyle='#163a60';ctx.lineJoin='round';ctx.lineWidth=size*.009;
 const first=y+(h-height)/2+ascent;
 lines.forEach((line,i)=>{
  const base=first+i*step;
  ctx.strokeText(line,x+12,base);ctx.fillText(line,x+12,base)
 });
 ctx.restore()
}
function paintCard(ctx,s,photo,post,value,portrait){
 const width=portrait?1200:1800,height=portrait?1500:1120;
 ctx.canvas.width=width;ctx.canvas.height=height;
 ctx.imageSmoothingQuality='high';
 // Blank paper and the actual Worms postmark come from separate parts of the 1915 scan.
 ctx.drawImage(post,52,224,735,1024,0,0,width,height);
 function postmark(cx,cy,r){
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.clip();
  ctx.drawImage(post,1474,178,442,442,cx-r,cy-r,r*2,r*2);
  ctx.restore()
 }
 function picture(x,y,w,h){
  ctx.fillStyle='#fffbf0';ctx.fillRect(x-12,y-12,w+24,h+24);
  const scale=Math.max(w/photo.width,h/photo.height);
  const sx=(photo.width-w/scale)*(s.id==='bruecke' ? .12 : .5);
  const sy=(photo.height-h/scale)*(s.id==='hagen'||s.id==='marktplatz' ? .20 : .44);
  ctx.drawImage(photo,sx,sy,w/scale,h/scale,x,y,w,h)
 }
 function title(name,x,y,width,size){
  ctx.fillStyle='#1b342f';ctx.font='620 '+size+'px Post';ctx.fillText(name,x,y,width)
 }
 function date(x,y){
  ctx.font='44px Mono';ctx.fillStyle='#8c402b';ctx.fillText(s.year,x,y)
 }
 function rule(x,y,w){
  ctx.fillStyle='#a6744680';ctx.fillRect(x,y,w,2)
 }
 if(portrait){
  if(photo.height>photo.width){
   const w=Math.min(622,Math.round(770*photo.width/photo.height));
   picture(48,48,w,770);
   ctx.textAlign='center';
   const mid=(w+1248)/2;
   postmark(mid,237,147);
   title('Worms',mid,526,1030-w,116);
   title(s.name,mid,630,1060-w,84);
   date(mid,729);
   ctx.textAlign='left'
  }else{
   picture(48,48,1104,620);
   title('Worms · '+s.name,62,772,808,80);
   date(66,838);
   postmark(1028,770,96)
  }
  rule(62,887,1076);
  drawGreeting(ctx,value,55,922,1090,526,94)
 }else{
  picture(49,49,852,876);
  title('Worms · '+s.name,45,1034,604,62);
  ctx.textAlign='right';date(908,1032);ctx.textAlign='left';
  title('Postkarte',992,204,440,92);
  postmark(1601,181,139);
  rule(992,346,743);
  drawGreeting(ctx,value,973,374,777,696,80)
 }
}
async function draw(){
 const canvas=$('#card'),ctx=canvas.getContext('2d'),s=stops[cardIndex],k=s.id+'-alt',save=$('#save'),share=$('#share'),value=$('#greet').value,token=++paintID;
 $('#rem').textContent=value.length+' / 148';save.disabled=true;if(share)share.hidden=true;
 try{
 const [photo,post]=await Promise.all([useImage(k),useImage('zeno1'),document.fonts.load('68px Hand'),document.fonts.load('600 48px Post'),document.fonts.load('24px Mono')]);if(token!==paintID||!canvas.isConnected)return;
 canvas.classList.toggle('portrait',cardFormat==='portrait');
 canvas.setAttribute('aria-label','Postkarte · '+s.name+' · '+s.year+' · '+value);
 paintCard(ctx,s,photo,post,value,cardFormat==='portrait');
 canvas.toBlob(b=>{
 if(token!==paintID||!canvas.isConnected)return;
 if(!b){notify('Die Karte konnte nicht gespeichert werden.');return}
 const name='Wormser-Zeitpost-'+s.id+'.png';save.disabled=false;
 save.onclick=()=>{const el=document.createElement('a');el.href=URL.createObjectURL(b);el.download=name;document.body.appendChild(el);el.click();setTimeout(()=>{URL.revokeObjectURL(el.href);el.remove()},5000)};
 if(share){const payload={files:[new File([b],name,{type:'image/png'})]};if(navigator.canShare(payload)){share.hidden=false;share.onclick=()=>navigator.share(payload).catch(e=>{if(e.name!=='AbortError')notify('Bitte die Karte zuerst als Bild speichern.')})}}
 },'image/png');
 }catch(e){if(token!==paintID||!canvas.isConnected)return;notify('Vorschau konnte nicht geladen werden. Bitte Motiv erneut wählen.')}
}
function goBack(){
 if(!viewReturn){panel.close();return}
 if(viewReturn==='innen'||viewReturn==='archiv')showArchive(viewReturn);else if(viewReturn==='evidence')showEvidence(openModel);else if(viewReturn==='restoration')restoreImage(plate,plateBack,false);else if(viewReturn==='albumview')album();else if(viewReturn==='story')tell();else if(viewReturn==='comparison')compare(compareReturn,secondPair);else if(viewReturn==='post')writePost(true);else panel.close()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.matches('.watch'))startFilm();
 else if(b.dataset.idx!=null)navigate(+b.dataset.idx);
 else if(b.dataset.entry!=null)showEntry(+b.dataset.entry);
 else if(b.dataset.answer!=null)answer(+b.dataset.answer);
 else if(b.dataset.image)enlarge(b.dataset.image,modal,viewerPictures(b.dataset.image,modal,b.dataset.album));
 else if(b.matches('.read'))tell();
 else if(b.matches('.album'))album();
 else if(b.matches('.nextstory')){navigate(selected+1);tell()}
 else if(b.matches('.compare'))compare(modal);
 else if(b.matches('.close'))panel.close();
 else if(b.matches('.back'))goBack();
 else if(b.matches('.place'))switchMode('map');
 else if(b.matches('.write'))writePost();
});
document.addEventListener('keydown',e=>{
 if(($('#walk').open&&!modal)||e.altKey||e.ctrlKey||e.metaKey||!['ArrowRight','ArrowLeft'].includes(e.key)||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;
 let n=e.key==='ArrowRight'?1:-1;
 if(modal==='film')filmMove(n);
 else if(modal==='viewer')$(n>0?'#vnext':'#vprev').click();
 else if(!modal&&mode==='map'){navigate(selected+n);e.preventDefault()}
 else if(!modal&&mode==='time'){showEntry((picked+n+chronology.length)%chronology.length);timeline.children[picked+1].scrollIntoView({block:'nearest'})}
});
$('#about').onclick=about;
audio.volume=.55;
$('#sound').onclick=async e=>{
 const b=e.currentTarget;
 try{if(audio.paused)await audio.play();else audio.pause();
 b.innerHTML=icon(audio.paused?'mute':'sound');b.setAttribute('aria-pressed',!audio.paused);b.title=audio.paused?'Klang einschalten':'Klang ausschalten';b.setAttribute('aria-label',b.title);
 }catch{notify('Klang ist auf diesem Gerät nicht verfügbar.')}
};
// Direct links to the archive and 3D only need the map once their dialog closes.
function ensureMap(){
 const modern=$('#modern');
 if(modern.hasAttribute('src'))return;
 modern.src='assets/worms.svg';
 switchLayer(0);fit();choose(selected,false)
}
selected=Math.max(0,get(location.hash.replace(/^#(?:3d\/)?/,'').split('/')[0]));


// Slideshow. One media element keeps the user's playback permission across scenes.
let film;
function endFilm(){film?.close();film=null}
function filmMove(n){film?.move(n)}
function startFilm(){
 const originalSound=!audio.paused;
 show('film','Worms im Wandel','<div class="cinema"><div id="still"></div><div class="filmcopy"><div id="filmyear"></div><h3 id="filmhead"></h3><p id="subtitle"></p></div></div>'+
  '<div id="progress"></div><div class="filmcontrols">'+
  '<button id="fprev" class="icon" aria-label="Vorige Szene">'+icon('left')+'</button><button id="play" class="icon"></button><button id="fnext" class="icon" aria-label="Nächste Szene">'+icon('right')+'</button><span id="counter"></span>'+
  '<button id="fvoice" class="filmoption">'+icon('speak')+'KI-Stimme</button><button id="fvolume" class="filmoption">'+icon('sound')+'Musik</button>'+
  '<button id="fgoto" class="btn">Zum Ort</button></div><div id="fcredit"></div><audio id="filmVoice" preload="none"></audio>');
 const voice=$('#filmVoice'),musicButton=$('#fvolume'),voiceButton=$('#fvoice'),play=$('#play'),cinema=$('.cinema');
 const last=chronology.length-1,rest=.45;
 let index=0,step=0,playing=true,narrated=true,music=backgroundMusic,unavailable=false,notified=false,closed=false;
 let lastTick=0,stalled=0,lastPosition=0,serial=0;
 // On devices with hardware-only volume use the same music mixed down by 18 dB.
 audio.volume=.12;
 const score=audio.volume<.2 ? audio : new Audio('assets/rhein-leise.mp3');
 if(score!==audio){audio.pause();score.loop=true;score.currentTime=audio.currentTime}
 const active=()=>playing&&!document.hidden&&!closed;
 const reading=()=>narrated&&!unavailable;
 function syncMusic(){
  musicButton.title=music?'Musik ausschalten':'Musik einschalten';
  musicButton.setAttribute('aria-pressed',music);
  musicButton.innerHTML=icon(music?'sound':'mute')+'Musik';
  if(score===audio)score.volume=reading() ? .12 : .55;
  if(!active()||!music){score.pause();return}
  if(score.paused)score.play().catch(error=>{
   if(!closed&&error.name!=='AbortError'){music=false;syncMusic()}
  })
 }
 function withoutVoice(){
  if(!reading()||closed)return;
  unavailable=true;
  voice.pause();syncMusic();
  if(!notified){notify('Aufnahme nicht verfügbar. Die Zeitreise läuft mit Text weiter.');notified=true}
 }
 function sync(){
  lastTick=performance.now();stalled=0;
  play.setAttribute('aria-label',playing?'Pause':step===1?'Wiederholen':'Abspielen');
  play.innerHTML=icon(playing?'pause':step===1?'repeat':'play');
  cinema.classList.toggle('paused',!active());
  voiceButton.setAttribute('aria-pressed',narrated);
  voiceButton.title=narrated?'KI-Stimme ausschalten':'KI-Stimme einschalten';
  if(active()&&reading()&&!voice.ended){
   const request=serial;
   voice.play().catch(error=>{
    if(serial===request&&active()&&error.name!=='AbortError')withoutVoice()
   })
  }else voice.pause();
  syncMusic()
 }
 function loadFrame(i){
  serial++;index=i;step=lastPosition=0;unavailable=false;
  const [year,title,,key,detail]=chronology[i];
  $('#fprev').disabled=i===0;$('#fnext').disabled=i===last;
  $('#counter').textContent=(i+1)+' / '+chronology.length;
  $('#filmyear').textContent=year;$('#filmhead').textContent=title;$('#subtitle').textContent=detail;
  $('#fcredit').innerHTML=credit(key);
  $$('#progress span').forEach((el,j)=>el.style.transform='scaleX('+(j<i?1:0)+')');
  $('#still').innerHTML='<img class="shot" alt="'+images[key].title+'" src="'+file(key)+'">';
  $('#still').style.backgroundImage='url("'+file(key)+'")';
  if(i<last)useImage(chronology[i+1][3]).catch(()=>{});
  voice.pause();
  voice.src='audio/zeitreise/'+String(i+1).padStart(2,'0')+'.mp3';
  sync()
 }
 function tick(){
  if(!active())return;
  const now=performance.now(),dt=(now-lastTick)/1000;
  lastTick=now;
  if(reading()){
   // The clip, not the old fixed timer, determines the cut. Allow a short breath.
   const length=voice.duration;
   if(voice.ended)step=Math.max(step,length/(length+rest))+dt/(length+rest);
   else{
    stalled=voice.currentTime===lastPosition?stalled+dt:0;
    lastPosition=voice.currentTime;
    if(stalled>7||voice.error)withoutVoice();
    else if(Number.isFinite(length))step=lastPosition/(length+rest)
   }
  }else if($('#still img').complete)step+=dt/10.5;
  step=Math.min(1,step);
  $('#progress').children[index].firstChild.style.transform='scaleX('+step+')';
  if(step===1){
   if(index===last){playing=false;sync()}
   else loadFrame(index+1)
  }
 }
 voice.onloadedmetadata=()=>{
  if(!closed&&Number.isFinite(voice.duration))$('#still img').style.animationDuration=(voice.duration+rest)+'s'
 };
 $('#progress').innerHTML=chronology.map(([y,n],i)=>'<button aria-label="'+y+' · '+n+'" data-film="'+i+'"><span></span></button>').join('');
 $$('[data-film]').forEach((el,i)=>el.onclick=()=>loadFrame(i));
 play.onclick=()=>{playing=!playing;if(playing&&step===1)loadFrame(0);else sync()};
 $('#fprev').onclick=()=>filmMove(-1);$('#fnext').onclick=()=>filmMove(1);
 $('#fgoto').onclick=()=>{panel.close();navigate(get(chronology[index][2]))};
 musicButton.onclick=()=>{music=!music;backgroundMusic=music;syncMusic()};
 voiceButton.onclick=()=>{
  narrated=!narrated;
  if(narrated)loadFrame(index);
  else sync()
 };
 document.addEventListener('visibilitychange',sync);
 const timer=setInterval(tick,70);
 film={
  move(n){loadFrame(clamp(index+n,0,last))},
  close(){
   closed=true;clearInterval(timer);document.removeEventListener('visibilitychange',sync);
   voice.pause();voice.removeAttribute('src');voice.load();
   if(score!==audio){score.pause();score.removeAttribute('src');score.load()}
   audio.volume=.55;
   if(!originalSound)audio.pause();else audio.play().catch(()=>{})
  }
 };
 releaseReader=endFilm;
 loadFrame(0)
}
