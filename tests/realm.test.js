import test from 'node:test'
import assert from 'node:assert/strict'
import {realm,change,hire,effort,resolve,produce,goal,validRealm,simulate,unpack} from '../public/realm.js'
import {initial,earn} from '../public/engine.js'
import {prepare} from '../public/campaign.js'
import {ensureGear} from '../public/battle.js'
import {heroCard,encodeCard,decodeCard} from '../public/friends.js'
import {mark,lesson} from '../public/study.js'
import {task,solve} from '../public/learning.js'

function guest(){
  const p=initial()
  prepare(p);ensureGear(p);realm(p)
  return p
}
test('Only accepted activities grant wood and waves, no retroactive purchase with coins',()=>{
  const p=guest(),r=p.realm
  p.coins=999999;p.totals[3]=5000
  assert.equal(resolve(r),0)
  assert.equal(produce(r,Date.now()+1e9),0)
  for(const key of [0,100,200,300]){
    const q=task(p,key)
    solve(p,q,q.options.find(a=>a!==q.answer))
    solve(p,q,q.answer)
  }
  assert.equal(r.charge,0)
  const q=lesson(p,0)
  mark(p,q,q.answer);mark(p,q,q.answer)
  for(const key of [100,200,300]){
    const q=task(p,key)
    solve(p,q,q.answer);solve(p,q,q.answer)
  }
  earn(p,3,1)
  assert.deepEqual([r.charge,r.wood,r.logs],[5,13,5])
  assert.equal(resolve(r),1)
  assert.equal(r.won,1)
  assert.equal(resolve(JSON.parse(JSON.stringify(r))),0)
})
test('Timber orders survive reloads, do not accrue before activity or double pay',()=>{
  const p={},r=realm(p,0)
  for(let i=0;i<6;i++)effort(p,1e8)
  assert.equal(produce(r,1e8+89999),0)
  assert.equal(produce(r,1e8+90000),1)
  assert.equal(produce(r,0),0)
  const copy=structuredClone(r)
  assert.equal(produce(copy,2e8),5)
  assert.equal(produce(copy,3e8),0)
  assert.equal(copy.wood,20)
  assert.equal(copy.won,0)
})
test('Defeat preserves progress, redesign costs no extra actions, replay awards nothing',()=>{
  const p=guest(),r=p.realm
  for(let i=0;i<35;i++)effort(p)
  resolve(r)
  assert.equal(r.won,3);assert.equal(r.blocked,true)
  assert.equal(resolve(r),0)
  assert.ok(change(r,18,0))
  resolve(r)
  assert.equal(r.won,4)
  assert.ok(change(r,17,1))
  resolve(r)
  assert.equal(r.won,5)
  const copy=structuredClone(r)
  simulate(r.report)
  assert.deepEqual(r,copy)
  assert.equal(r.charge,0)
})
test('Refunds, road, upgrades and recruitment rules',()=>{
  const r=realm({})
  assert.ok(!change(r,7,0)&&!change(r,6,-1)&&!change(r,18,2))
  assert.ok(change(r,18,0));assert.equal(r.wood,0)
  assert.ok(!change(r,18,0))
  r.wood=16;assert.ok(change(r,18,0));assert.ok(change(r,18,-1))
  assert.equal(r.wood,24)
  assert.ok(!hire(r,0))
  r.won=1
  assert.ok(hire(r,0));assert.ok(!hire(r,0));assert.equal(r.wood,6)
})
test('Friends receive a bounded layout, no orders, timestamps or report',()=>{
  const p=guest()
  const card=heroCard(p,'AABBCCDD')
  assert.deepEqual(decodeCard(encodeCard(card)),card)
  assert.deepEqual(unpack(card.land).map,p.realm.map)
  assert.equal(unpack(card.land).at,undefined)
  assert.equal(unpack(['!'.repeat(23),0,0,0]),undefined)
  assert.equal(unpack([card.land[0],99,0,0]),undefined)
  assert.ok(validRealm(p.realm))
  p.realm.map[7]=3;assert.ok(!validRealm(p.realm))
})
test('Every single discipline can take all six regions without gear, friends or buying stats',()=>{
  for(const subject of [-1,0,100,200]){
    const p=guest(),r=p.realm
    const plan=[[18,0],[17,1],[30,2],[15,2],[32,2],[31,2],[3,2],[4,2],[2,2],[16,0],[33,2],[1,2],[28,3],[35,3],[5,3],[13,3],[14,3],[27,3]]
    change(r,31,-1)
    let count=0
    while(count<800&&r.won<30){
      const amount=Math.max(15,goal(r.won)-r.charge)
      for(let j=0;j<amount;j++){
        if(subject<0)earn(p,1,1)
        else if(!subject){const q=lesson(p,0);mark(p,q,q.answer)}
        else{const q=task(p,subject);solve(p,q,q.answer)}
        count++
        resolve(r)
      }
      produce(r,Date.now()+1e7)
      for(let i=1;i<=4;i++)for(const [pos,k] of plan){
        if(!r.map[pos]&&i===1||i>1&&r.map[pos]===k*4+i-1)change(r,pos,k)
        resolve(r)
      }
    }
    assert.ok(r.won>=30,'discipline '+subject+' reached '+r.won)
  }
})
