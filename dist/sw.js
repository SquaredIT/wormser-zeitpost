'use strict';
const cacheName='wormser-zeitpost-v1';
const home=new URL('./',self.registration.scope).href;
const shell=['./','style.css','zeitpost.css','daten.js','app.js','bildarchiv.js','walk.js',
 'manifest.webmanifest','assets/signet.svg','assets/icon-192.png','assets/icon-512.png'];

self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(shell)))
});
self.addEventListener('activate',event=>{
 event.waitUntil(self.clients.claim())
});

// Warm the first map only after a visitor opens it. Full albums and models stay on demand.
self.addEventListener('message',event=>{
 if(event.data!=='map')return;
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll([
  'assets/worms.svg','images/bruecke-alt.jpg','mini/bruecke-alt.jpg',
  ...['bruecke','hagen','synagoge','marktplatz','dom','luther','bahnhof','obermarkt','ludwigsplatz']
   .map(id=>'thumb/'+id+'-alt.jpg')
 ])).catch(()=>{}))
});

// Prefer the current deployment and use the last successful response when offline.
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||request.headers.has('range'))return;
 const isHome=url.pathname===new URL(home).pathname||url.pathname===new URL('index.html',home).pathname;
 if(!isHome&&!/\.(css|js|webmanifest|svg|png|jpg|woff2)$/.test(url.pathname))return;
 const key=isHome?home:request;
 const response=fetch(request);
 event.waitUntil(response.then(r=>{
  if(!r.ok||r.redirected)return;
  const copy=r.clone();
  return caches.open(cacheName).then(cache=>cache.put(key,copy))
 }).catch(()=>{}));
 event.respondWith(response.catch(async()=>{
  const cache=await caches.open(cacheName);
  return await cache.match(key)||Response.error()
 }))
});
