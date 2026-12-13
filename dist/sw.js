'use strict';
const cacheName='wormser-zeitpost-v2';
const home=new URL('./',self.registration.scope);
const indexPath=new URL('index.html',home).pathname;

// Retire the automatic v1 cache. Only the explicit offline action creates v2.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  await caches.delete('wormser-zeitpost-v1');
  if(!await caches.has(cacheName))return self.registration.unregister();
  await self.clients.claim()
 })())
});

// Prefer the current deployment and use the last successful response when offline.
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||request.headers.has('range'))return;
 const isHome=url.pathname===home.pathname||url.pathname===indexPath;
 if(!isHome&&!/\.(html|css|js|webmanifest|svg|png|jpg|woff2|glb)$/.test(url.pathname))return;
 const key=isHome?home.href:request;
 const revalidate=isHome||/\.(html|css|js|webmanifest)$/.test(url.pathname);
 const response=fetch(request,revalidate?{cache:'no-cache'}:{});
 event.waitUntil(response.then(r=>{
  if(!r.ok||r.redirected)return;
  const copy=r.clone();
  // An unregistered worker can still control open tabs until the next navigation.
  return caches.has(cacheName).then(active=>active&&caches.open(cacheName).then(cache=>cache.put(key,copy)))
 }).catch(()=>{}));
 event.respondWith(response.catch(async()=>{
  return await caches.match(key,{cacheName})||Response.error()
 }))
});
