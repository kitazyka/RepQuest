import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,progress,earn} from '../public/engine.js'
import {areas,items,grades,ensureGear,equip,build,encounter,tick,settle,claimWave,loot} from '../public/battle.js'
import {validSnapshot} from '../public/pair.js'

function player(){
  const p=initial()
  ensureGear(p)
  return p
}
function run(p){
  const f=encounter(p)
  f.outcome='running'
  for(let n=0;n<2000&&f.outcome==='running';n++)tick(f,.05)
  return f
}
test('Старые отжимания сохраняют цену, лёгкие дают ровно четверть',()=>{
  const p=initial()
  p.totals[0]=10
  ensureGear(p)
  assert.equal(progress(p).stats[0],20)
  earn(p,0,100,true)
  assert.equal(progress(p).stats[0],20.25)
  assert.equal(p.history[0].easy,true)
  earn(p,0,101,false)
  earn(p,3,102,true)
  assert.equal(progress(p).stats[0],25.25)
  assert.equal(p.totals[0],12)
  assert.equal(p.kneeling,1)
  assert.equal(p.weekly[0],2)
})
test('Сундук за победу переживает перезапуск, повторного открытия нет',()=>{
  const p=player(),before=progress(p)
  const f=run(p)
  assert.equal(f.outcome,'won')
  assert.equal(settle(p,f),true)
  assert.equal(settle(p,f),false)
  const copy=JSON.parse(JSON.stringify(p))
  ensureGear(copy)
  assert.equal(copy.wave,2)
  assert.equal(claimWave(copy,()=>0).item.kind,2)
  assert.equal(claimWave(copy),undefined)
  assert.equal(copy.gear.length,3)
  assert.deepEqual(progress(copy),before)
})
test('За поражение нет награды, следующая попытка с полным здоровьем',()=>{
  const p=player()
  p.wave=30
  const f=run(p)
  assert.equal(f.outcome,'lost')
  assert.equal(settle(p,f),false)
  assert.equal(p.prize,false)
  assert.equal(p.wave,30)
  assert.equal(encounter(p).hero.hp,build(p).hp)
})
test('Три биома и разные боссы, рост сложности за цикл',()=>{
  const p=player(),bosses=new Set()
  for(let j=1;j<=areas.length;j++){
    p.wave=j*3
    const f=encounter(p)
    assert.equal(f.boss,true)
    assert.equal(f.mobs[0].kind,2)
    bosses.add(f.mobs[0].name)
  }
  assert.equal(bosses.size,3)
  assert.ok(encounter({...p,wave:10}).mobs[0].max>encounter({...p,wave:1}).mobs[0].max)
})
test('Ранги, выпадение без дублей и защита экипировки',()=>{
  const p=player()
  assert.equal(equip(p,18),false)
  assert.equal(loot(p,()=>.544).item.grade,'S')
  for(const n of [.01,.35,.48,.53,.544,.548,.549,.5495,.54985,.54999]){
    while(loot(p,()=>n).item){}
  }
  assert.equal(new Set(p.gear).size,items.length)
  assert.deepEqual(new Set(items.map(it=>it.grade)),new Set(grades))
  assert.equal(loot(p).item,undefined)
  assert.ok(p.coins>=55&&p.coins<=110)
  const base=build(p)
  equip(p,18);equip(p,19);equip(p,17)
  const mage=build(p)
  assert.ok(mage.magic&&mage.armor===5&&mage.weaken===30&&mage.hp>base.hp)
  equip(p,19)
  assert.equal(build(p).weaken,0)
})
test('Плащ снижает урон, меч бьёт дважды, посох поражает группу',()=>{
  const p=player()
  p.wave=9
  const a=run(p)
  p.gear.push(19);equip(p,19)
  assert.ok(run(p).elapsed>a.elapsed)
  for(const id of [0,1]){
    equip(p,id)
    const f=encounter(p)
    f.outcome='running'
    while(f.hits<3&&f.outcome==='running')tick(f,.05)
    if(id===1)assert.ok(f.fx.filter(v=>v.type==='pulse').length>=2)
    else assert.ok(f.fx.some(v=>v.type==='crit'&&v.damage===f.stats.damage*2))
  }
})
test('При подключении ПК отклоняются неправильные слоты и число лёгких повторов',()=>{
  const p=player()
  const data={...p,index:0,count:0,weekCount:0,running:false,hint:''}
  assert.equal(validSnapshot(data),true)
  assert.equal(validSnapshot({...data,kneeling:1}),false)
  assert.equal(validSnapshot({...data,worn:{...p.worn,weapon:3}}),false)
})
