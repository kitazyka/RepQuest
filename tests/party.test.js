import test from 'node:test'
import assert from 'node:assert/strict'
import {initial} from '../public/engine.js'
import {ensureGear,loot,buy,build,teamFight,teamStep,encounter,tick} from '../public/battle.js'
import {heroCard,encodeCard,decodeCard,readCard,raidCoins,roomKey} from '../public/friends.js'

function player(){
  const p=initial()
  ensureGear(p)
  return p
}
const first=heroCard(player(),'1234ABCD')
const second=heroCard(player(),'1234DCBA')
function resolve(cards,mode){
  const f=teamFight(cards,mode)
  for(let n=0;n<2000&&f.outcome==='running';n++)teamStep(f)
  assert.notEqual(f.outcome,'running')
  return f
}
test('Постоянные шансы, заполненный ранг заменяется монетами',()=>{
  const counts=Array(11).fill(0)
  const sample=player()
  for(let n=0;n<20000;n++){
    sample.gear=[0,1]
    const result=loot(sample,()=>(n+.5)/20000)
    counts[result.item?.rank??10]++
  }
  assert.deepEqual(counts,[6360,2400,800,300,100,20,10,6,3,1,10000])
  const p=player()
  p.gear=[...Array(16).keys(),...Array.from({length:20},(_,i)=>20+i)]
  assert.equal(loot(p,()=>.48).coins,22)
  assert.equal(loot(p,()=>.495).item.rank,4)
  assert.equal(p.coins,22)
})
test('Покупки проверяют баланс, постоянные эффекты и бонус питомца',()=>{
  const p=player()
  assert.equal(buy(p,2),false)
  p.coins=310
  for(const id of [0,1,3]){
    assert.equal(buy(p,id),true)
    assert.equal(buy(p,id),false)
  }
  assert.equal(p.coins,0)
  assert.equal(loot(p,()=>.02).coins,5)
  assert.equal(loot(p,()=>.75).coins,32)
  assert.equal(p.coins,37)
  assert.ok(build(p).bolt&&build(p).arrow)
  p.wave=4
  const f=encounter(p),seen=new Set()
  f.outcome='running'
  while(f.outcome==='running'){tick(f,.05);f.fx.forEach(e=>seen.add(e.type))}
  assert.ok(seen.has('bolt')&&seen.has('arrow'))
})
test('Зелье применяется только раз и только при низком здоровье',()=>{
  const p=player()
  p.coins=24
  buy(p,2);buy(p,2)
  assert.equal(p.potions,2)
  const f=encounter(p)
  f.outcome='running'
  tick(f,.05)
  assert.equal(f.drink,undefined)
  f.hero.hp=20
  for(const v of f.mobs){v.x=f.hero.x;v.y=f.hero.y;v.cool=0}
  tick(f,.05)
  assert.equal(f.drink,true)
  assert.ok(f.hero.hp>20)
  assert.equal(f.potion,false)
})
test('Карточка друга не содержит историю, монеты и исходные повторы',()=>{
  const p=player()
  p.name='Ёжик 🦊'
  const card=heroCard(p,'12ABCDEF')
  assert.deepEqual(decodeCard(encodeCard(card)),card)
  assert.deepEqual(readCard({...card,history:[1],coins:300,totals:[2]}),card)
  assert.equal(decodeCard('RQ1-????'),null)
  for(const d of [{wave:0},{skin:-1},{stats:[1,2,3,Infinity]},{worn:{...card.worn,weapon:3}},{perks:[4]}])
    assert.equal(readCard({...card,...d}),null)
  assert.match(roomKey(),/^[A-HJ-NP-Z2-9]{10}$/)
})
test('Дуэль учитывает снаряжение и характеристики без преимущества первого хода',()=>{
  const strong={...second,stats:[100,100,100,100]}
  assert.equal(resolve([first,second],'duel').outcome,'draw')
  assert.equal(resolve([first,strong],'duel').outcome,'second')
  assert.equal(resolve([strong,first],'duel').outcome,'first')
  assert.equal(resolve([first,{...second,worn:{...second.worn,weapon:16}}],'duel').outcome,'second')
})
test('Одинаковый результат босса на двух экранах, одна награда в день',()=>{
  const p=player()
  const a=resolve([first,second],'raid')
  const b=resolve([first,second],'raid')
  assert.deepEqual(a,b)
  assert.equal(a.outcome,'won')
  assert.equal(raidCoins(p,'duel','won','today'),0)
  assert.equal(raidCoins(p,'raid','lost','today'),0)
  assert.equal(raidCoins(p,'raid','won','today'),25)
  assert.equal(raidCoins(p,'raid','won','today'),0)
  assert.equal(raidCoins(p,'raid','won','tomorrow'),25)
  assert.equal(p.coins,50)
  assert.equal(p.wave,1)
  assert.equal(p.prize,false)
})
test('Новичок может пройти две волны, босс требует усилений',()=>{
  for(const wave of [1,2,3]){
    const f=encounter({...player(),wave})
    f.outcome='running'
    while(f.outcome==='running')tick(f,.05)
    assert.equal(f.outcome,wave===3?'lost':'won')
  }
})
