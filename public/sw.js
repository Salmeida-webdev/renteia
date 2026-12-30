// Cache only the public application shell. API responses and mutations require a network.
const CACHE='renteia-shell-v11';
const SHELL=['/index.html','/style.css?v=11','/product.css?v=11','/cards.css?v=11','/catalog.js?v=11','/product.js?v=11','/app.js?v=11','/renteia-logo-olive.png','/renteia-logo-peach.png','/renteia-icon.png','/renteia-icon-192.png','/manifest.webmanifest','/images/renteia-hero-small.webp','/images/renteia-hero.webp','/atkinson-hyperlegible-next-latin-wght-normal.woff2','/zalando-sans-expanded-latin-wght-normal.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('renteia-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 let u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin||u.pathname.startsWith('/api/'))return;
 if(e.request.mode==='navigate'){
  e.respondWith(fetch(e.request).catch(()=>caches.match('/index.html')));return;
 }
 if(u.searchParams.get('v')==='11'||/\.(png|webp|woff2)$/.test(u.pathname)){
  e.respondWith(caches.open(CACHE).then(async c=>{
   let hit=await c.match(e.request);if(hit)return hit;
   let r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r;
  }));
 }
});
