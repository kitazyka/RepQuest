import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,Counter} from '../public/engine.js'
import {illustration} from '../public/example.js'
import {items,slots,ensureGear,encounter,tick,settle,forge,equip,build} from '../public/battle.js'
import {heroCard,readCard} from '../public/friends.js'
import {lessons,math,english,review} from '../public/lessons.js'
import {prepare,decide,mail,curse,sealType,towerFight,clearFloor,exchange} from '../public/campaign.js'

function player(){
 const p=initial()
 ensureGear(p);prepare(p)
 return p
}
test('Потерянный кадр колена не ломает отжимание, устойчивое сгибание сбрасывает его',()=>{
 for(const bad of [1,3]){
  let count=0,t=0
  const c=new Counter(0,true)
  for(const u of [0,.5,1,.6,0]){
   for(let j=0;j<7;j++){
    const pose=illustration(0,u)
    if(u===1&&j<bad)pose[27].y=.44
    if(c.step(pose,400,250,t).rep)count++
    t+=60
   }
  }
  assert.equal(count,bad===1?1:0)
 }
})
test('Отжимание под углом, локоть не доходит до старого порога',()=>{
 const c=new Counter(0,true)
 let count=0,t=0
 for(const u of [0,.55,0,.55,0]){
  for(let j=0;j<8;j++){
   const pose=illustration(0,u)
   if(u){pose[13].x=.72;pose[13].y=.70}
   if(c.step(pose,400,250,t).rep)count++
   t+=65
  }
 }
 assert.equal(count,2)
})
test('Миграция 1.3, все 150 вещей, проверка слотов в карточке',()=>{
 const p=player()
 assert.equal(new Set(items.map(x=>x.name)).size,150)
 for(const it of items){
  p.gear.push(it.id)
  if(p.worn[it.slot]!==it.id)equip(p,it.id)
  assert.equal(p.worn[it.slot],it.id)
  const c=heroCard(p,'AABBCCDD')
  assert.ok(c&&Number.isFinite(build(p).damage))
  for(const slot of slots)if(slot!==it.slot)assert.equal(readCard({...c,worn:{...c.worn,[slot]:it.id}}),null)
 }
 p.worn={weapon:17,helm:18,cloak:19};ensureGear(p)
 assert.equal(build(p).magic,true)
 assert.equal(p.worn.ring,null)
})
test('Оружейная и покупка кольца',()=>{
 const p=player()
 assert.equal(forge(p,20),false)
 p.coins=40
 assert.equal(forge(p,20),true)
 assert.equal(forge(p,20),false)
 assert.equal(forge(p,24),true)
 const before=build(p)
 equip(p,24)
 assert.equal(build(p).damage,before.damage+1)
 assert.equal(p.coins,0)
})
test('Летопись нельзя пройти раньше босса или получить награду дважды',()=>{
 const p=player()
 assert.equal(decide(p,0,1),false)
 p.cleared=18
 assert.equal(decide(p,0,1),true)
 assert.equal(mail(p,'a'),true)
 assert.equal(mail(p,'a'),false)
 assert.equal(mail(p,'b'),true)
 for(let i=1;i<6;i++)assert.equal(decide(p,i,0),true)
 assert.equal(decide(p,4,0),false)
 assert.equal(p.coins,184)
})
test('Порча сохраняет башню и вещи и не даёт фармить сундуки',()=>{
 const p=player()
 p.wave=6;p.cleared=5;p.tower.cleared=3;p.totals=[100,50,100,50]
 assert.equal(sealType(p),'english')
 p.exam={wave:p.wave}
 assert.ok(curse(p))
 assert.equal(p.wave,4);assert.equal(p.tower.cleared,3)
 for(let i=4;i<=6;i++){
  const f=encounter(p)
  f.outcome='running'
  while(f.outcome==='running')tick(f,.05)
  assert.ok(settle(p,f))
  assert.equal(p.prize,i===6)
 }
 assert.equal(p.wave,7)
})
test('Сброс башни в понедельник, награда за этаж однократна и старый бой устаревает',()=>{
 const p=player()
 prepare(p,new Date(2026,11,20))
 const f=towerFight(p)
 f.outcome='won'
 assert.equal(clearFloor(p,f).shards,1)
 assert.equal(clearFloor(p,f),null)
 const stale=towerFight(p);stale.outcome='won'
 prepare(p,new Date(2026,11,21))
 assert.equal(p.tower.cleared,0)
 assert.equal(clearFloor(p,stale),null)
 assert.equal(p.wave,1)
 assert.equal(p.shards,1)
 p.shards=100
 assert.equal(exchange(p,9).grade,'Z')
 assert.equal(exchange(p,9),undefined)
})
test('Английские карточки повторяются, затем открывается фраза',()=>{
 const p=player()
 const day=86400000
 for(let j=0;j<4;j++)review(p,j,true,0)
 const q=english(p,[],day)
 assert.ok(q.task==='ключ'&&q.answer==='key'&&q.options.includes(q.answer))
 review(p,q.id,true,day)
 assert.equal(p.words[0].due,day*4)
 const phrase=english(p,[0],day)
 assert.equal(phrase.task,'a silver key')
 assert.equal(lessons.length,320)
 assert.equal(new Set(lessons.map(l=>l.ru)).size,320)
 review(p,0,false,day)
 assert.equal(p.words[0].wins,0)
})
test('Сложность и длительность примеров растут, ответы целые',()=>{
 const a=math(5,()=>0)
 assert.equal(a.seconds,30)
 assert.equal(a.task,'(3 × 2) − 1')
 assert.equal(a.answer,'5')
 for(let n=0;n<100;n++){
  const q=math(30,()=>n/100)
  assert.equal(q.seconds,80)
  assert.ok(/^\d+$/.test(q.answer))
 }
})
