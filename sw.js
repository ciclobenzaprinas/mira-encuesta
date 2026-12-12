const C='mira-v17';
const FILES=['./','./index.html','./manifest.json','./places-CL.json','./places-UK.json','./places-BR.json','./logo.svg?v=3','./favicon.svg?v=3','./icon-192.png?v=3','./icon-192.png','./icon-512.png','./icon-512.png?v=3'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Solo se guardan en caché los archivos de la app. Las llamadas a la base de datos
// (otro dominio) y los POST nunca se guardan en caché.
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
// La app (index.html): primero la red, para recibir actualizaciones; sin señal, la copia guardada.
if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put('./index.html',cp));return res}).catch(()=>caches.match('./index.html')));return}
e.respondWith(caches.match(r).then(h=>h||fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{});return res})))});
