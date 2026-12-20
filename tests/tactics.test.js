import test from 'node:test'
import assert from 'node:assert/strict'
import {encounter,tick,settle} from '../public/battle.js'
import {engage,order,target,guarded,inside} from '../public/tactics.js'
import {intercept,resolveTrial} from '../public/trials.js'
import {practiceFight} from '../public/controls.js'

function start(wave=1,id){
  const f=engage(encounter({wave,totals:[0,0,0,0]}),id)
  f.outcome='running'
  return f
}
test('manual targeting, walking and bounded dash respect cooldown and trial',()=>{
  const f=start(),a=f.tactics,m=f.mobs[1]
  assert.ok(order(f,'tap',m.x,m.y-13))
  assert.equal(target(f),m)
  m.hp=0
  assert.notEqual(target(f),m)
  order(f,'tap',1,1);tick(f,.1)
  assert.ok(f.hero.x<47)
  assert.ok(order(f,'dash',-1,0))
  assert.equal(f.hero.x,15)
  assert.equal(order(f,'dash',1,0),false)
  const left=a.dash
  f.trial={}
  tick(f,.1)
  assert.equal(a.dash,left)
  assert.equal(order(f,'skill',0),false)
  delete f.trial
  for(let i=0;i<23;i++)tick(f,.1)
  assert.ok(order(f,'dash',1,0))
})
test('forest guard can be stunned and a witch heal interrupted',()=>{
  const f=start(1,0),[g,w]=f.mobs
  assert.ok(guarded(f,w))
  g.stun=1
  assert.equal(guarded(f,w),false)
  g.hp=10
  w.cast={type:'heal',ally:g,left:.02}
  order(f,'tap',w.x,w.y-13)
  assert.ok(order(f,'skill',0))
  tick(f,.05)
  assert.equal(w.cast,null)
  assert.equal(g.hp,10)
  assert.equal(order(f,'skill',0),false)
  assert.ok(w.stun>2)
})
test('a locked flask can hit allies after the hero evades',()=>{
  const f=start(),[g,,b]=f.mobs,h=f.hero
  Object.assign(g,{x:h.x,y:h.y})
  b.cast={type:'flask',r:29,x:h.x,y:h.y,left:.01}
  order(f,'dash',1,0)
  assert.ok(!inside(b.cast,h))
  tick(f,.05)
  assert.equal(h.max,h.hp)
  assert.equal(g.hp,g.max-b.power*2)
})
test('boss alternates lanes, trial clears pending damage, then faster phase',()=>{
  const f=start(3),m=f.mobs[0]
  m.cool=0;tick(f,.1)
  assert.equal(m.cast.type,'lane')
  const duration=m.cast.duration
  m.hp=1
  assert.ok(intercept(f))
  assert.equal(m.cast,null)
  resolveTrial(f,true)
  m.cool=0;tick(f,.1)
  assert.equal(m.cast.type,'thorns')
  assert.ok(m.cast.duration<duration)
  assert.ok(!intercept(f))
})
test('practice is winnable and never spends a potion, advances or awards loot',()=>{
  const p={wave:3,potions:4,totals:[100,100,100,100]},before=structuredClone(p)
  const f=practiceFight(p)
  for(let i=0;i<800&&f.outcome==='running';i++){
    if(i%5===0)order(f,'skill',i%2)
    tick(f,.05)
    assert.equal(intercept(f),false)
  }
  assert.equal(f.outcome,'won')
  assert.ok(!f.drink&&!f.potion)
  assert.equal(settle(p,f),false)
  assert.deepEqual(p,before)
})
test('auto is untouched, later campaign waves retain their native enemies',()=>{
  const auto=encounter({wave:1,totals:[0,0,0,0]})
  auto.outcome='running'
  assert.equal(order(auto,'skill',0),false)
  for(let i=0;i<400&&auto.outcome==='running';i++)tick(auto,.05)
  assert.equal(auto.outcome,'won')
  assert.ok(!auto.tactics)
  const later=start(40)
  assert.ok(later.mobs.every(m=>!m.role&&m.atlas))
})
