const version='repquest-v42'
const files=['./','index.html','stride.js','stride.css','logo.svg','logo.svg?v=41','manifest.webmanifest','quest-192.png','quest-512.png','quest-mask-512.png','quest-touch-180.png','pixelcast.js','questpath.js','horizon.js','wildlife.js','badges.js','fonts/russo.ttf','motion.js','topics.js','lessons.js','camera.js','demo.js','glyphs.js','remind.js','routine.js','runway.js']
const models=['vendor/pose.task','vendor/vision_bundle.mjs',...['vision_wasm_internal','vision_wasm_nosimd_internal'].flatMap(x=>['js','wasm'].map(ext=>'vendor/wasm/'+x+'.'+ext))]
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version)
  for(const name of await caches.keys())if(name.startsWith('repquest-')&&name!==version){
    const old=await caches.open(name)
    for(const f of models){const r=await old.match(f);if(r)await cache.put(f,r)}
    await caches.delete(name)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url)
  if(req.method!=='GET'||u.origin!==location.origin)return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    if(u.href===self.registration.scope+'manifest.webmanifest'){
      try{
        const fresh=await fetch(req,{cache:'no-cache'})
        if(fresh.ok){await cache.put(req,fresh.clone());return fresh}
      }catch{}
    }
    const page=req.mode==='navigate'&&[self.registration.scope,self.registration.scope+'index.html'].includes(u.origin+u.pathname)
    const hit=await cache.match(page?'./':req)
    if(hit)return hit
    const response=await fetch(req)
    if(response.ok&&models.some(f=>u.href===self.registration.scope+f))await cache.put(req,response.clone())
    return response
  })())
})
self.addEventListener('push',event=>event.waitUntil(self.registration.showNotification('RepQuest · Время размяться',{
  body:'Герой уже в пути. Начни с одного короткого подхода.',tag:'daily',icon:'./quest-192.png',silent:true
})))
self.addEventListener('notificationclick',event=>{
  event.notification.close()
  event.waitUntil((async()=>{
    const tabs=await self.clients.matchAll({type:'window'})
    const game=tabs.find(t=>t.url.startsWith(self.registration.scope))
    if(game){await game.focus();game.postMessage('today')}
    else await self.clients.openWindow(self.registration.scope)
  })())
})
