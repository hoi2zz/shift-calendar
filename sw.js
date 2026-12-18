const CACHE='shift-calendar-v7-2';
const ASSETS=['./','./index.html','./style.css?v=60','./shift-core.js?v=60','./app.js?v=60','./manifest.webmanifest','./icon-192.png','./icon-512.png','./integration.css?v=72','./integration.js?v=72','./gyodaepang/index.html?v=72'];
const BOARD_ART=["./gyodaepang/assets/beacon.png","./gyodaepang/assets/board-atlas-v71.png","./gyodaepang/assets/bomb.png","./gyodaepang/assets/car.png","./gyodaepang/assets/cross-0.png","./gyodaepang/assets/cross-1.png","./gyodaepang/assets/cross-2.png","./gyodaepang/assets/cross-3.png","./gyodaepang/assets/cross-4.png","./gyodaepang/assets/cross-5.png","./gyodaepang/assets/cuffs.png","./gyodaepang/assets/heli-body-0.png","./gyodaepang/assets/heli-body-1.png","./gyodaepang/assets/heli-body-3.png","./gyodaepang/assets/heli-body-4.png","./gyodaepang/assets/heli-body-5.png","./gyodaepang/assets/heli-body.png","./gyodaepang/assets/heli-rotor-0.png","./gyodaepang/assets/heli-rotor-1.png","./gyodaepang/assets/heli-rotor-3.png","./gyodaepang/assets/heli-rotor-4.png","./gyodaepang/assets/heli-rotor-5.png","./gyodaepang/assets/heli-rotor.png","./gyodaepang/assets/heli-static-0.png","./gyodaepang/assets/heli-static-1.png","./gyodaepang/assets/heli-static-3.png","./gyodaepang/assets/heli-static-4.png","./gyodaepang/assets/heli-static-5.png","./gyodaepang/assets/helicopter.png","./gyodaepang/assets/horizontal-0.png","./gyodaepang/assets/horizontal-1.png","./gyodaepang/assets/horizontal-2.png","./gyodaepang/assets/horizontal-3.png","./gyodaepang/assets/horizontal-4.png","./gyodaepang/assets/horizontal-5.png","./gyodaepang/assets/psyche.png","./gyodaepang/assets/radio.png","./gyodaepang/assets/rank.png","./gyodaepang/assets/shield.png","./gyodaepang/assets/vertical-0.png","./gyodaepang/assets/vertical-1.png","./gyodaepang/assets/vertical-2.png","./gyodaepang/assets/vertical-3.png","./gyodaepang/assets/vertical-4.png","./gyodaepang/assets/vertical-5.png"];
const BOARD_URLS=new Set(BOARD_ART.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(async cache=>{await cache.addAll(ASSETS);await Promise.allSettled(BOARD_ART.map(p=>cache.add(p)));}));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('shift-calendar-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const request=event.request;if(request.method!=='GET'||new URL(request.url).origin!==self.location.origin)return;
 if(BOARD_URLS.has(request.url)){
  event.respondWith(caches.open(CACHE).then(async cache=>{
   const hit=await cache.match(request);if(hit&&hit.ok&&hit.headers.get('content-type')?.startsWith('image/'))return hit;
   try{const response=await fetch(request);if(response.ok&&response.headers.get('content-type')?.startsWith('image/')){await cache.put(request,response.clone());return response}return new Response('',{status:503})}catch{return new Response('',{status:503})}
  }));return;
 }
 event.respondWith(fetch(request).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(request,copy)));}return response;}).catch(()=>caches.match(request).then(cached=>cached||(new URL(request.url).pathname.endsWith('/gyodaepang/index.html')?caches.match('./gyodaepang/index.html?v=72').then(game=>game||new Response('',{status:503})):request.destination==='image'||request.destination==='audio'?new Response('',{status:503}):caches.match('./index.html')))));
});

// Update only after the user chooses to apply it.
self.addEventListener('message', event => {if(event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();});
