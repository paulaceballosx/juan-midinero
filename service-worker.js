const ROOT=new URL("./",self.location.href);
const PREFIX="mi-dinero-pwa:"+ROOT.pathname+":";
const CACHE=PREFIX+"v1.0.1";
const FILES=["./","./index.html","./styles.css","./store.js","./app.js","./pwa.js","./manifest.json","./icons/icon-192.png","./icons/icon-512.png","./icons/icon-maskable-512.png","./icons/apple-touch-icon.png"];
const URLS=new Set(FILES.map(p=>new URL(p,ROOT).href));
self.addEventListener("install",event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES))));
self.addEventListener("activate",event=>event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);await self.clients.claim()})()));
self.addEventListener("fetch",event=>{
  const r=event.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==ROOT.origin||!u.pathname.startsWith(ROOT.pathname))return;
  // Only the known static files are cached. No backups, API calls, or database records.
  if(r.mode==="navigate"&&(u.pathname===ROOT.pathname||u.pathname===new URL("index.html",ROOT).pathname)){
    event.respondWith((async()=>{const c=await caches.open(CACHE);const shell=await c.match(new URL("index.html",ROOT).href);return shell||fetch(r)})());return;
  }
  if(URLS.has(u.href))event.respondWith((async()=>{const c=await caches.open(CACHE);return await c.match(r)||fetch(r)})())
});
