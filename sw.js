// Keeps a copy of the app on the device so it opens without signal.
// Each file is served from that copy at once and refreshed in the background, so an update shows on the next opening.
const CACHE='ger-shopping-list';
const FILES=['./','manifest.json','qrcode.js','figtree.woff2','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
  const key=r.mode==='navigate'?self.registration.scope:r.url;
  const fresh=fetch(key,{cache:'no-cache'}).then(async res=>{if(res.ok)await(await caches.open(CACHE)).put(key,res.clone());return res});
  e.waitUntil(fresh.catch(()=>{}));
  e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(hit=>hit||fresh));
});
