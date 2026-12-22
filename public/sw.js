const cacheName='repquest-v26'
const files=['./','index.html','app.js','notice.js','realm.js','frontier.js','settlement.js','masonry.js','valley.js','mapview.js','realm.css','landscape.js','kingdom.js','controls.js','controls.css','arena.js','tactics.js','trials.js','square.js','example.js','engine.js','camera.js','art.js','pair.js','icons.js','style.css','twilight.css','field.css','roster.js','roster.css','sections.css','appearance.js','scholar.js','field.js','trails.js','actors.js','impacts.js','observatory.js','starlight.js','costumes.js','portal.js','battle.js','interiors.js','estate.js','village.js','relay.js','campaign.js','journey.js','lessons.js','friends.js','social.js','dungeon.js','vault.js','mail.js','post.js','access.js','backup.js','lodge.js','market.js','sprites.js','study.js','learning.js','topics.js','vendor/peerjs.min.js','adventure.js',
  'manifest.webmanifest','logo.svg','icon192.png','icon512.png','fonts/pixel.ttf','fonts/russo.ttf',
  'vendor/qr.js','vendor/vision_bundle.mjs','vendor/pose.task',
  ...['vision_wasm_internal','vision_wasm_nosimd_internal'].flatMap(x=>['js','wasm'].map(ext=>'vendor/wasm/'+x+'.'+ext))]
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName)
  await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('repquest-')&&key!==cacheName)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).origin!==location.origin)return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    return await cache.match(event.request)||fetch(event.request)
  })())
})
