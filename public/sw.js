const version='repquest-v40'
const files=['./','index.html','stride.js','stride.css','logo.svg','logo.svg?v=4','manifest.webmanifest','icon192.png?v=4','icon512.png?v=4','fonts/russo.ttf','motion.js','topics.js','lessons.js','camera.js','demo.js','glyphs.js','remind.js','routine.js','runway.js']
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
    const page=req.mode==='navigate'&&[self.registration.scope,self.registration.scope+'index.html'].includes(u.origin+u.pathname)
    const hit=await cache.match(page?'./':req)
    if(hit)return hit
    const response=await fetch(req)
    if(response.ok&&models.some(f=>u.href===self.registration.scope+f))await cache.put(req,response.clone())
    return response
  })())
})
self.addEventListener('push',event=>event.waitUntil(self.registration.showNotification('RepQuest · Время размяться',{
  body:'Лисёнок уже на тропе. Начни с одного короткого подхода.',tag:'daily',icon:'./icon192.png?v=4',silent:true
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
