import test from 'node:test'
import assert from 'node:assert/strict'
import {initial} from '../public/engine.js'
import {ensureGear,loot,rankLoot,craft,items,equip,build,encounter,tick,teamFight,teamStep} from '../public/battle.js'
import {prepare,decide,unlocked,mail,memory} from '../public/campaign.js'
import {heroCard} from '../public/friends.js'
import {secret} from '../public/relay.js'
import {seal,unseal} from '../public/backup.js'

function player(){
  const p=initial()
  ensureGear(p);prepare(p)
  return p
}
test('Чертёж за монеты и собранный ранг, без повторного списания и без фарма в башне',()=>{
  const p=player()
  assert.equal(p.plans,0)
  loot(p,()=>.55)
  assert.equal(p.plans,1)
  assert.equal(craft(p,90),false)
  p.gear=items.filter(i=>i.rank===1||i.id<2).map(i=>i.id)
  rankLoot(p,1)
  assert.equal(p.plans,1)
  loot(p,()=>.44)
  assert.equal(p.plans,2)
  assert.equal(craft(p,'90'),false)
  assert.equal(craft(p,90),true)
  assert.equal(p.plans,0)
  p.plans=105
  assert.equal(craft(p,90),false)
  assert.equal(craft(p,149),true)
  assert.equal(p.plans,0)
  loot(p,()=>.54)
  assert.equal(p.plans,0)
})
test('Каждый из трёх новых видов оружия активирует свой эффект',()=>{
  for(const id of [90,91,92]){
    const p=player()
    p.worn.weapon=id
    const f=encounter(p)
    f.outcome='running';f.hero.hp=20
    f.hero.hits=id-90;f.hero.cool=0
    for(const m of f.mobs)Object.assign(m,{hp:200,x:48,y:87,cool:10})
    tick(f,.05)
    if(id===90)assert.deepEqual(f.mobs.map(m=>200-m.hp),[f.stats.damage,Math.ceil(f.stats.damage*.4),Math.ceil(f.stats.damage*.4)])
    if(id===91)assert.equal(200-f.mobs[0].hp,f.stats.damage*2)
    if(id===92)assert.equal(f.hero.hp,20+Math.ceil(f.hero.max*.06))
  }
})
test('Набор разных рангов, суммирование с руной и симметрия дуэли',()=>{
  const p=player()
  p.gear.push(93,100,149,92)
  for(const id of [93,100,92])equip(p,id)
  assert.equal(build(p).armor,3)
  assert.equal(build(p).shield,0)
  equip(p,149);p.rune=2
  const f=encounter(p)
  assert.equal(f.hero.shield,Math.ceil(f.hero.max*.35))
  const duel=teamFight(['AABBCCDD','BBCCDDAA'].map(id=>heroCard(p,id)),'duel')
  assert.equal(duel.players[0].shield,f.hero.shield)
  for(let i=0;i<2000&&duel.outcome==='running';i++)teamStep(duel)
  assert.equal(duel.outcome,'draw')
})
test('Две развязки, старые герои, новые боссы, память выбора и ежедневное письмо',async()=>{
  for(const choice of [0,1]){
    const p=player(),bosses=new Set()
    p.story=[1,0,1,0,1,choice];p.cleared=18
    assert.equal(unlocked(p),6)
    for(let i=6;i<12;i++){
      p.wave=(i+1)*3
      bosses.add(encounter(p).mobs[0].name)
      assert.equal(decide(p,i,choice),false)
      p.cleared=p.wave
      assert.notEqual(memory(p,i),memory({...p,story:p.story.map(v=>1-v)},i))
      assert.equal(decide(p,i,choice),true)
      assert.equal(decide(p,i,choice),false)
    }
    assert.equal(bosses.size,6)
    assert.equal(p.plans,choice?5:15)
    assert.equal(p.coins,choice?200:0)
    assert.equal(p.potions,choice?4:5)
    assert.equal(mail(p,'a'),true)
    assert.equal(mail(p,'a'),false)
    assert.equal(p.plans,choice?5:16)
    assert.equal(p.potions,5)
    craft(p,91);equip(p,91)
    const code=secret(),data={profile:p,guestId:'0123ABCD'}
    assert.deepEqual(await unseal(await seal(data,code),code),data)
  }
})
