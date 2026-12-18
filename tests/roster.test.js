import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,progress} from '../public/engine.js'
import {prepare,towerFight} from '../public/campaign.js'
import {ensureGear,build,encounter,teamFight,teamStep} from '../public/battle.js'
import {heroCard,encodeCard,decodeCard} from '../public/friends.js'
import {cast,sky,combatBonus,wearLook} from '../public/starlight.js'
import {roster,comparison} from '../public/roster.js'

function player(){
  const p=initial()
  ensureGear(p);prepare(p)
  sky(p).owned=cast.map(it=>it.id)
  return p
}
test('Все 24 участника коллекции влияют на бой. Дубликаты и расцветка не усиливают персонажа',()=>{
  const p=player(),base=build(p),earned=progress(p)
  assert.deepEqual(build({...p,sky:undefined}),base)
  assert.equal(new Set(cast.slice(0,12).map(it=>it.effect)).size,12)
  for(const it of cast){
    p.look={}
    assert.ok(it.role&&it.effect)
    assert.ok(comparison(p,it))
    assert.ok(wearLook(p,it.id))
    const stats=build(p)
    assert.notDeepEqual(stats,base)
    for(const [k,n] of Object.entries(it.bonus)){
      if(k==='haste')assert.ok(Math.abs(base.speed/stats.speed-(1+n/100))<1e-8)
      else assert.equal(stats[k]-base[k],n)
    }
    assert.equal(comparison(p,it),'')
    wearLook(p,it.id,2)
    assert.deepEqual(build(p),stats)
    assert.deepEqual(progress(p),earned)
  }
  assert.deepEqual(combatBonus({hero:12,pet:9}),combatBonus())
})
test('Щит, урон и здоровье суммируются с руной и обычным питомцем',()=>{
  const p=player(),base=build(p)
  p.rune=2;p.pet=4
  wearLook(p,9);wearLook(p,22)
  for(const f of [encounter(p),towerFight(p)]){
    assert.equal(f.stats.shield,44)
    assert.equal(f.hero.shield,Math.ceil(f.hero.max*.44))
    assert.equal(f.hero.max,base.hp+8)
    assert.equal(f.stats.armor,base.armor+3)
    assert.equal(f.stats.damage,base.damage+5)
  }
  wearLook(p,11)
  assert.equal(build(p).damage,base.damage)
  assert.equal(build(p).shield,32)
  assert.equal(build(p).armor,base.armor+6)
  assert.equal(build(p).hp,base.hp+40)
})
test('В дуэли и рейде бонусы одинаковы после передачи карточек, баланс и коллекция остаются локальными',()=>{
  const cards=[player(),player()].map((p,i)=>{
    wearLook(p,i?10:9);wearLook(p,i?23:21)
    const card=heroCard(p,i?'BBBB2222':'AAAA1111')
    assert.ok(!card.sky)
    assert.deepEqual(build(card,card.stats),build(p))
    return card
  })
  for(const mode of ['raid','duel']){
    const f=teamFight(cards,mode)
    const copy=teamFight(cards.map(c=>decodeCard(encodeCard(c))),mode)
    assert.equal(f.players[0].stats.shield,12)
    assert.equal(f.players[1].stats.weaken,8)
    for(let i=0;i<1800&&f.outcome==='running';i++){teamStep(f);teamStep(copy)}
    assert.deepEqual(f,copy)
    assert.notEqual(f.outcome,'running')
  }
})
test('Быстрый выбор блокируется в бою и не покупает закрытых участников',()=>{
  const p=player()
  p.sky.owned=[0,12];p.coins=250;p.pets=[0]
  const state={fight:{outcome:'running'}}
  const fail=()=>assert.fail('Недоступное действие изменило инвентарь')
  const actions=roster(state,()=>p,fail,fail,fail,fail)
  actions.packWear(0);actions.packWear(12);actions.packPet(0)
  state.fight.outcome='ready'
  actions.packWear(11);actions.packWear(21);actions.packPet(1)
  assert.equal(p.coins,250)
  assert.equal(p.look?.hero,undefined)
  assert.equal(p.look?.pet,undefined)
  assert.deepEqual(p.pets,[0])
})
