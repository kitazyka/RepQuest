import {blueprint,finishJobs} from '../public/masonry.js'
import {at,gates,routes,assign,interval,lanes,fortify,keep,loc,vicinity,spots} from '../public/frontier.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {realm,change,hire,effort,resolve,produce,validRealm,simulate,outpost,unpack} from '../public/realm.js'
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
test('Only accepted activities grant wood and production orders, no retroactive purchase with coins',()=>{
  const p=guest(),r=p.realm
  p.coins=999999;p.totals[3]=5000
  assert.equal(resolve(r),0)
  assert.equal(produce(r,Date.now()+1e9),0)
  for(const key of [0,100,200,300]){
    const q=task(p,key)
    solve(p,q,q.options.find(a=>a!==q.answer))
    solve(p,q,q.answer)
  }
  assert.equal(r.logs,0)
  const q=lesson(p,0)
  mark(p,q,q.answer);mark(p,q,q.answer)
  for(const key of [100,200,300]){
    const q=task(p,key)
    solve(p,q,q.answer);solve(p,q,q.answer)
  }
  earn(p,3,1)
  assert.deepEqual([r.wood,r.logs],[13,5])
  assert.equal(resolve(r),0)
  assert.equal(resolve(r,0,Date.now(),true),1)
  assert.equal(r.won,1)
  assert.equal(resolve(JSON.parse(JSON.stringify(r))),0)
})
test('Timber orders survive reloads, do not accrue before activity or double pay',()=>{
  const p={},r=realm(p,0)
  for(let i=0;i<6;i++)effort(p,1e8)
  assert.equal(produce(r,1e8+59999),0)
  assert.equal(produce(r,1e8+60000),1)
  assert.equal(produce(r,0),0)
  const copy=structuredClone(r)
  assert.equal(produce(copy,2e8),5)
  assert.equal(produce(copy,3e8),0)
  assert.equal(copy.wood,20)
  assert.equal(copy.won,0)
})

test('The three-hour clock survives restart, early waves reset it and offline catch-up stops at a breach',()=>{
  const r=realm({},100)
  r.fort=6
  assert.equal(resolve(r,0,100+interval-1),0)
  assert.equal(resolve(r,0,100+interval),1)
  assert.equal(r.next,100+interval*2)
  const copy=JSON.parse(JSON.stringify(r))
  assert.equal(resolve(copy,0,100+interval),0)
  assert.equal(resolve(copy,0,500+interval,true),1)
  assert.equal(copy.next,500+2*interval)
  const away=500+12*interval
  assert.ok(resolve(copy,0,away)>=1)
  assert.ok(copy.won>=2);assert.ok(copy.blocked)
  assert.equal(copy.next,away+interval)
  const before=structuredClone(copy)
  simulate(copy.report)
  assert.deepEqual(copy,before)
  assert.equal(resolve(copy,0,away),0)
})
test('Legacy plots and wood carry over, a closed ring forces a breach and automatic repair',()=>{
  const old=realm({},200)
  const p={realm:{map:old.map.slice(0,42),crew:1,wood:18,charge:4,won:17,at:1,logs:0,flag:0}}
  const r=realm(p,500)
  assert.equal(r.map.length,1813);assert.equal(r.map[16],1);assert.equal(r.wood,22)
  assert.equal(realm(p,501).wood,22);assert.equal(r.won,17)
  for(const i of [at(23,18),at(25,18),at(24,17),at(24,19)])assert.ok(change(r,i,12,100))
  assert.equal(r.queue.length,4)
  finishJobs(r,50000)
  const attack=simulate(r)
  assert.ok(Object.keys(attack.damage).length>0)
  resolve(r,0,50000,true)
  assert.ok(r.queue.some(q=>q.tool==='repair'))
  finishJobs(r,1e6)
  assert.deepEqual(r.damage,{})
  assert.ok(routes(r.map).every(p=>p.at(-1)===keep))
  assert.equal(lanes(17).length,3);assert.equal(lanes(89).length,4)
  assert.deepEqual(loc(keep),[24,18])
})
test('Orders move workers between guard posts and production. Stone unlocks a third worker',()=>{
  const p=guest(),r=p.realm
  assert.ok(change(r,18,16));finishJobs(r,Date.now()+1e6)
  assert.ok(!assign(r,0,2,17))
  assert.ok(assign(r,0,2,18))
  assert.ok(assign(r,1,0,17))
  for(let i=0;i<24;i++)effort(p)
  assert.equal(r.stone,24)
  assert.ok(fortify(r)&&fortify(r))
  assert.equal(r.orders.length,3)
  assert.equal(r.stone,0)
  assert.ok(change(r,18,-1))
  assert.equal(r.orders[0][0],0)
  assert.ok(validRealm(r))
})
test('Refunds, road, upgrades and recruitment rules',()=>{
  const r=realm({})
  assert.ok(!change(r,gates[0],0)&&!change(r,6,-1)&&!change(r,18,2))
  assert.ok(change(r,18,0));assert.equal(r.wood,0)
  assert.ok(!change(r,18,0))
  finishJobs(r,Date.now()+1e6)
  r.wood=16;assert.ok(change(r,18,0));finishJobs(r,Date.now()+1e6);assert.ok(change(r,18,-1))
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
  p.realm.map[gates[0]]=3;assert.ok(!validRealm(p.realm))
})
test('All 90 waves are reachable through any one discipline, without buying stats',()=>{
  for(const subject of [-1,0,100,200]){
    const p=guest(),r=p.realm
    change(r,18,16);finishJobs(r,Date.now()+1e6);assign(r,0,2,18)
    const plan=[...new Set(routes(r.map,r.heights).flat())].filter(i=>spots.includes(i)).sort((a,b)=>vicinity(a,keep)-vicinity(b,keep))
    for(let i=0;i<110&&r.won<90;i++){
      for(let j=0;j<24;j++){
        if(subject<0)earn(p,1,1)
        else if(!subject){const q=lesson(p,0);mark(p,q,q.answer)}
        else{const q=task(p,subject);solve(p,q,q.answer)}
      }
      produce(r,Date.now()+1e7)
      fortify(r)
      if(r.won>9)for(const a of [at(24,17),at(23,18),at(25,19),at(25,17)])change(r,a,15)
      for(let l=0;l<4;l++)for(const a of plan){
        if((!r.map[a]&&l===0)||r.map[a]===56+l)change(r,a,14)
      }
      finishJobs(r,Date.now()+1e6)
      resolve(r,0,Date.now(),true)
    }
    assert.equal(r.won,90,'discipline '+subject+' reached '+r.won)
  }
})
test('Wall plans reserve lumber, support cancellation, stack layers and finish while away',()=>{
  const r=realm({},0)
  const a=at(22,19),b=at(25,19)
  assert.equal(blueprint(r,a,b,'wall',100),4)
  assert.equal(r.wood,4)
  assert.equal(blueprint(r,a,a,'erase',100),1)
  assert.equal(r.wood,5)
  const copy=structuredClone(r)
  assert.equal(finishJobs(copy,1e6),3)
  assert.equal(copy.map[b],49)
  assert.equal(blueprint(copy,b,b,'wall',1e6),1)
  assert.equal(blueprint(copy,a,a,'dig',1e6),1)
  finishJobs(copy,2e6)
  assert.equal(copy.map[b],50)
  assert.equal(copy.heights[a],-1)
  assert.ok(validRealm(copy))
})
test('Расширение острова 2.7 сохраняет стройку, рельеф, часы и старые карточки',()=>{
  const p=guest(),r=p.realm
  r.map.length=r.heights.length=221
  r.heights[37]=4
  assert.ok(change(r,37,0,500))
  const old=outpost(r),next=r.next
  assert.equal(old[0].length,216)
  assert.ok(validRealm(r))
  assert.deepEqual(unpack(old).map.slice(0,221),r.map)
  assert.equal(unpack(old).heights[37],4)
  realm(p);realm(p)
  assert.equal(r.map.length,1813)
  assert.equal(spots.length,1808)
  assert.equal(r.next,next)
  finishJobs(r,50000)
  assert.equal(r.map[37],1)
  for(const i of [at(0,0),at(48,36),at(48,0),at(0,36)])assert.ok(change(r,i,5))
  assert.deepEqual(unpack(outpost(r)).map,r.map)
  assert.ok(validRealm(r))
})
