import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,earn,progress} from '../public/engine.js'
import {ensureGear,loot,settle,build,teamFight,equipment} from '../public/battle.js'
import {wage} from '../public/estate.js'
import {prepare,mail,clearFloor} from '../public/campaign.js'
import {task,solve} from '../public/learning.js'
import {heroCard,encodeCard,decodeCard,readCard} from '../public/friends.js'
import {validSnapshot} from '../public/pair.js'
import {secret} from '../public/relay.js'
import {seal,unseal} from '../public/backup.js'
import {sky,login,draw,exchangeDust,wearLook,cast,rate,melt,validSky} from '../public/starlight.js'
function player(){
 const p=initial()
 ensureGear(p);prepare(p)
 return p
}
test('Огонёк · один вход за дату, через Новый год, новый месяц, пропуск, возврат часов',()=>{
 const p=player()
 login(p,new Date(2026,11,31,23,59))
 assert.equal(p.sky.sparks,54)
 assert.equal(login(p,new Date(2026,11,31,23,59,59)),false)
 login(p,new Date(2027,0,1))
 assert.deepEqual(p.sky.days,[1])
 assert.equal(p.sky.streak,2)
 for(let i=2;i<=5;i++)login(p,new Date(2027,0,i))
 assert.deepEqual(login(p,new Date(2027,0,6)),{sparks:24,dust:2})
 assert.equal(p.sky.streak,7)
 assert.deepEqual(login(p,new Date(2027,0,8)),{sparks:4,dust:0})
 assert.equal(p.sky.best,7);assert.equal(p.sky.streak,1)
 assert.equal(login(p,new Date(2027,0,7)),false)
 assert.equal(p.sky.days.includes(7),false)
 for(let i=9;i<=20;i++)login(p,new Date(2027,0,i))
 assert.equal(p.sky.days.length,19)
 assert.deepEqual(login(p,new Date(2027,0,21)),{sparks:54,dust:2})
 assert.equal(login(p,new Date(2027,0,21)),false)
})
test('Каждый из двух призывов содержит 18 карт трёх рангов с точными шансами',()=>{
 assert.equal(new Set(cast.map(c=>c.name)).size,36)
 for(const kind of [0,1]){
  const counts=[0,0,0],seen=new Set()
  for(let i=0;i<1000;i++){
   const p={}
   let first=true
   const [{id}]=draw(p,kind,1,()=>{if(first){first=false;return (i+.5)/1000}return (i%10+.5)/10})
   counts[cast[id].stars-3]++
   assert.equal(cast[id].kind,kind);seen.add(id)
  }
  assert.equal(seen.size,18);assert.deepEqual(counts,[790,200,10])
 }
})
test('Гарантии независимы, действуют внутри пятёрки, сбрасываются после раннего выпадения',()=>{
 const p=player()
 sky(p).sparks=550
 for(let i=0;i<10;i++){
   const rows=draw(p,0,5,()=>0)
   assert.deepEqual(rows.map(r=>cast[r.id].stars),[3,3,3,3,i===9?5:4])
 }
 assert.deepEqual(p.sky.pity,[[0,0],[0,0]])
 for(let i=0;i<4;i++)draw(p,1,1,()=>0)
 assert.deepEqual(rate(p.sky.pity[1]),[0,99,1])
 assert.deepEqual(rate(p.sky.pity[0]),[79,20,1])
 assert.equal(cast[draw(p,1,1,()=>.995)[0].id].stars,5)
 assert.deepEqual(p.sky.pity[1],[0,0])
 assert.equal(p.sky.sparks,0)
 const snapshot=structuredClone(p)
 for(const [k,n] of [[0,1],[1,5],[2,1],[0,-1]])assert.equal(draw(p,k,n),undefined)
 assert.deepEqual(p,snapshot)
})
test('Повторы, фиксированный обмен, старые звёзды и выбор героя без изменения прогресса',()=>{
 const p=player(),before=build(p),earned=progress(p)
 draw(p,0,5,()=>0)
 assert.equal(p.sky.dust,3)
 assert.deepEqual(p.sky.owned,[0,5])
 assert.equal(wearLook(p,10),false)
 assert.equal(exchangeDust(p,10),false)
 p.sky.dust=31
 assert.equal(exchangeDust(p,10),true)
 assert.equal(wearLook(p,10,2),true)
 assert.equal(exchangeDust(p,10),false)
 assert.equal(p.sky.dust,1)
 assert.deepEqual(progress(p),earned)
 assert.ok(build(p).speed<before.speed)
 assert.equal(build(p).weaken,before.weaken+5)
 assert.equal(equipment(p).look.hero,10)
 p.stars=3;assert.equal(melt(p),true);assert.equal(melt(p),false)
 assert.equal(p.sky.sparks,6)
})
test('Искры начисляются только за настоящие события прогресса',()=>{
 const p=player()
 earn(p,2,1);earn(p,2,1)
 assert.equal(p.sky.sparks,51)
 for(let i=0;i<3;i++){const q=task(p,100);solve(p,q,q.answer);solve(p,q,q.answer)}
 assert.equal(p.sky.sparks,52)
 assert.equal(settle(p,{outcome:'lost',wave:1}),false)
 settle(p,{outcome:'won',wave:1})
 assert.equal(p.sky.sparks,55)
 p.wave=1;p.prize=false
 settle(p,{outcome:'won',wave:1})
 assert.equal(p.sky.sparks,55)
 p.wave=3;settle(p,{outcome:'won',wave:3})
 assert.equal(p.sky.sparks,61)
 const run={week:p.tower.week,tower:true,outcome:'won',floor:1}
 clearFloor(p,run);clearFloor(p,run)
 assert.equal(p.sky.sparks,65)
})
test('Бонусы питомцев работают вместе со старыми, не меняют физические характеристики',()=>{
 const p=player(),base=progress(p)
 sky(p).owned=[12,13,22,23]
 wearLook(p,12);p.pet=0
 assert.equal(loot(p,()=>0).coins,3)
 wearLook(p,13);p.pet=2
 assert.equal(wage(p,{tier:0}),13)
 wearLook(p,22)
 assert.equal(clearFloor(p,{tower:true,week:p.tower.week,floor:1,outcome:'won'}).coins,6)
 wearLook(p,23);p.story=[0];p.gadgets=[8]
 const coins=p.coins;mail(p);mail(p)
 assert.equal(p.coins-coins,16)
 assert.deepEqual(progress(p),base)
})
test('Сохранение, карточка и ПК передают корректные данные. Баланс и история остаются локальными',async()=>{
 const p=player(),code=secret(),guestId='ABCD1234'
 login(p)
 draw(p,1,1,()=>.999);draw(p,0,1,()=>.999)
 wearLook(p,29,1);wearLook(p,35)
 const card=heroCard(p,guestId)
 assert.deepEqual(decodeCard(encodeCard(card)),card)
 assert.deepEqual(card.look,p.look)
 assert.equal(card.sky,undefined)
 assert.deepEqual(teamFight([card,card],'raid').players[0].gear.look,p.look)
 assert.equal(readCard({...card,look:{pet:5}}),null)
 const desktop={...p,index:0,count:0,weekCount:0,hint:'',running:false}
 assert.equal(validSnapshot(desktop),true)
 assert.equal(validSnapshot({...desktop,look:{hero:23}}),false)
 const data={profile:p,guestId}
 assert.deepEqual(await unseal(await seal(data,code),code),data)
 p.look.hero=1;assert.equal(validSky(p),false)
 await assert.rejects(seal(data,code))
})
