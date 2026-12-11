// v2.0.2 — isolamento de cache da versão em produção.
const CACHE='mf202-candidate-001';
const CORE=['./','./index.html','./manifest.webmanifest','./icon.svg'];
const scope=new URL(self.registration.scope);
const corePaths=new Set(CORE.map(p=>new URL(p,scope).pathname));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mf202-candidate-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==scope.origin||!corePaths.has(u.pathname))return;
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  if(e.request.mode==='navigate'){
   try{const response=await fetch(e.request);if(response.ok)await cache.put('./index.html',response.clone());return response;}catch{return (await cache.match('./index.html'))||Response.error();}
  }
  const cached=await cache.match(e.request);if(cached)return cached;
  try{const response=await fetch(e.request);if(response.ok)await cache.put(e.request,response.clone());return response;}catch{return Response.error();}
 })());
});
