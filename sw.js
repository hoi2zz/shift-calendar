const CACHE='shift-calendar-v6-0';
const ASSETS=['./','./index.html','./style.css?v=60','./shift-core.js?v=60','./app.js?v=60','./manifest.webmanifest','./icon-192.png','./icon-512.png','./integration.css?v=60','./integration.js?v=60'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('shift-calendar-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{if(event.request.method!=='GET'||new URL(event.request.url).origin!==self.location.origin)return;event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)));}return response;}).catch(()=>caches.match(event.request).then(cached=>cached||caches.match('./index.html'))));});

// Update only after the user chooses to apply it.
self.addEventListener('message', event => {if(event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();});
