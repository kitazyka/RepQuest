import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,earn,progress} from '../public/engine.js'
import {prepare,clearFloor,towerFight} from '../public/campaign.js'
import {heroCard,encodeCard,decodeCard,readCard} from '../public/friends.js'
import {build,ensureGear,encounter,tick,teamFight,teamStep,loot} from '../public/battle.js'
import {mineState,mineRep,newJob,wage,unlockHouse,furnish,decor,runes,learn,upgrade,clockBonus} from '../public/estate.js'

const monday=new Date(2026,11,14,12)
const next=new Date(2026,11,21,12)
function player(coins=0){
  const p=initial()
  ensureGear(p);prepare(p,monday)
  p.coins=coins
  return p
}
function work(p,date=monday,random=()=>0){
  const job=newJob(p,false,date,random)
  job.active=true
  let reward
  for(let n=0;n<job.goal;n++)reward=mineRep(p,job.index,date)
  return reward
}
test('Шахта принимает только нужные повторы и сохраняет незавершённое задание',()=>{
  let p=player()
  const j=newJob(p,false,monday)
  assert.equal(mineRep(p,j.index,monday),null)
  j.active=true
  mineRep(p,3,monday)
  assert.equal(j.count,0)
  for(let n=0;n<5;n++){
    if(n===2){
      p=JSON.parse(JSON.stringify(p))
      assert.equal(newJob(p,true,monday).count,2)
    }
    earn(p,j.index,1)
    mineRep(p,j.index,monday)
  }
  assert.equal(p.coins,7)
  assert.equal(mineRep(p,j.index,monday),null)
  assert.equal(p.totals[j.index],5)
  work(p)
  assert.equal(p.coins,16)
  assert.equal(unlockHouse(p),false)
  work(p);work(p)
  assert.ok(unlockHouse(p))
  assert.equal(p.coins,0)
  assert.equal(unlockHouse(p),false)
})
test('Суточные и недельные награды не дублируются и не сбрасывают начатую смену',()=>{
  const p=player()
  work(p);work(p)
  assert.equal(work(p,monday,()=>.99).shards,5)
  for(let n=3;n<11;n++)work(p)
  assert.equal(p.shards,10)
  const job=newJob(p,false,monday)
  job.active=true
  mineRep(p,job.index,monday)
  assert.equal(mineState(p,next).job.count,1)
  assert.equal(p.mine.jobs,0)
  assert.equal(p.mine.done,0)
  assert.deepEqual(p.mine.types,[])
  assert.equal(p.mine.total,11)
})
test('Комната, 32 предмета и снятие без повторного списания',()=>{
  const p=player(34)
  assert.equal(unlockHouse(p),false)
  assert.equal(furnish(p,0),false)
  p.coins=5000
  unlockHouse(p)
  const before=progress(p)
  for(const item of decor){
    if(p.house[item.zone]!==item.id)assert.ok(furnish(p,item.id))
    const coins=p.coins
    assert.ok(furnish(p,item.id))
    assert.equal(p.house[item.zone],null)
    assert.ok(furnish(p,item.id))
    assert.equal(p.coins,coins)
  }
  assert.equal(new Set(p.furniture).size,32)
  assert.equal(build(p).damage,15)
  assert.equal(build(p).hp,122)
  assert.equal(build(p).armor,4)
  assert.ok(build(p).speed<.77)
  assert.equal(loot(p,()=>0).coins,4)
  assert.equal(clockBonus(p),8)
  assert.deepEqual(progress(p),before)
})
test('Мастерская меняет добычу, время, зелья и награду башни',()=>{
  const p=player(500)
  for(let n=0;n<4;n++){
    assert.ok(upgrade(p,n))
    assert.equal(upgrade(p,n),false)
  }
  assert.equal(wage(p,newJob(p,false,monday)),11)
  assert.equal(clockBonus(p),5)
  p.tower.cleared=2
  const f=towerFight(p)
  f.outcome='won'
  assert.equal(clearFloor(p,f).shards,4)
  p.potions=1
  const solo=encounter(p)
  solo.outcome='running';solo.hero.hp=20
  solo.mobs=solo.mobs.slice(0,1)
  Object.assign(solo.mobs[0],{x:48,y:86,cool:0,power:2})
  tick(solo,.05)
  assert.equal(solo.hero.hp,63)
})
test('Одна руна в бою, снятие бесплатно, нет покупки при нехватке средств',()=>{
  const p=player(75)
  assert.equal(learn(p,5),false)
  assert.equal(learn(p,2),true)
  assert.equal(p.coins,0)
  assert.equal(encounter(p).hero.shield,18)
  assert.ok(learn(p,2))
  assert.equal(p.rune,null)
  assert.ok(learn(p,2))
  assert.equal(p.coins,0)
  assert.equal(learn(p,-1),false)
})
test('Шесть рун реально меняют ход боя',()=>{
  for(let id=0;id<runes.length;id++){
    const p=player(500)
    learn(p,id)
    const f=encounter(p)
    f.outcome='running';f.hero.hp=45;f.hero.hits=id===5?0:({0:2,1:3,2:0,3:4,4:0})[id]
    f.hero.cool=0;f.mobs=f.mobs.slice(0,1)
    const m=f.mobs[0]
    Object.assign(m,{x:id===5?130:51,y:87,hp:id===4?39:100,max:100,cool:id===2?0:1})
    tick(f,.05)
    if(id===0)assert.ok(f.fx.some(e=>e.type==='fire'))
    if(id===1)assert.equal(m.frost,.6)
    if(id===2)assert.equal(f.hero.hp,45)
    if(id===3)assert.equal(f.hero.hp,53)
    if(id===4)assert.equal(m.hp,22)
    if(id===5)assert.equal(m.hp,78)
  }
})
test('Равные герои всегда играют вничью, включая одновременное лечение',()=>{
  for(const weapon of [0,1,8,20,21,22,23])for(let rune=0;rune<6;rune++){
    const p=player(500)
    p.worn.weapon=weapon
    learn(p,rune)
    const f=teamFight([heroCard(p,'01111111'),heroCard(p,'02222222')],'duel')
    for(let i=0;i<2000&&f.outcome==='running';i++)teamStep(f)
    assert.equal(f.outcome,'draw','weapon '+weapon+' rune '+rune)
  }
})
test('Гостевая карточка содержит только установленную обстановку и одну руну',()=>{
  const p=player(600)
  unlockHouse(p);furnish(p,3);learn(p,2)
  const a=heroCard(p,'1234ABCD')
  assert.deepEqual(decodeCard(encodeCard(a)),a)
  assert.equal(a.furniture,undefined)
  assert.equal(a.coins,undefined)
  assert.equal(a.runes,undefined)
  assert.equal(readCard({...a,house:[3]}),null)
  assert.equal(readCard({...a,house:Array(8).fill(3)}),null)
  assert.equal(readCard({...a,rune:6}),null)
  const old=readCard({...a,house:undefined,rune:undefined})
  assert.equal(old.rune,null);assert.equal(old.house,null)
  const b=heroCard(player(),'1234ABCE')
  const f=teamFight([a,b],'duel')
  for(let i=0;i<1000&&f.outcome==='running';i++)teamStep(f)
  assert.equal(f.outcome,'first')
})
