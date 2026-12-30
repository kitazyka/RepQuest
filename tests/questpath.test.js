import test from 'node:test'
import assert from 'node:assert/strict'
import {activeDays,answer,canWear,migrate,question,record} from '../public/routine.js'
import {available,companion,element,milestone,nightRoute,region,result} from '../public/questpath.js'

test('First companion, technique and new zone unlock on their exact XP boundaries',()=>{
  for(const [xp,kind,left,pet,art,area] of [
    [0,'pet',15,-1,-1,0],[14.5,'pet',.5,-1,-1,0],[15,'art',85,0,-1,0],
    [100,'boss',200,0,0,0],[299.75,'boss',.25,0,0,0],[300,'pet',15,0,0,1],
    [315,'art',85,1,0,1],[400,'boss',200,1,1,1],
    [1200,'art',100,3,3,0],[1515,'art',85,1,0,1]
  ]){
    const p=Object.freeze({xp})
    const m=milestone(p)
    assert.deepEqual([m.kind,m.left,companion(p),element(p),region(p)],[kind,left,pet,art,area])
  }
  assert.ok(nightRoute({xp:1200}))
  assert.equal(nightRoute({xp:2400}),false)
})

test('Selection cannot bypass progress and dismissing a companion persists across zones',()=>{
  assert.equal(companion({xp:350,companion:0}),0)
  assert.equal(companion({xp:350,companion:2}),1)
  assert.equal(companion({xp:2300,companion:-1}),-1)
  for(const value of [-1,4,0.5,'1',null])assert.equal(available({xp:1500},value),false)
  for(let i=0;i<4;i++)assert.equal(available({xp:1500},i),true)
})

test('Recap keeps overflow XP, names every rescue and never grants rewards itself',()=>{
  const p=Object.freeze({xp:315})
  const e=result(295,p)
  assert.deepEqual([e.area,e.won,e.from,e.to,e.saved,e.learned],[0,1,5,0,[1],false])
  assert.deepEqual(result(295,p),e)
  const next=result(315,{xp:325})
  assert.deepEqual([next.from,next.to,next.area,next.saved],[285,275,1,[]])
  const skip=result(0,{xp:1220})
  assert.deepEqual([skip.won,skip.area,skip.saved,skip.learned],[4,3,[0,1,2,3],true])
  assert.deepEqual(result(1220,{xp:2415}).saved,[])
  assert.ok(result(299,{xp:400}).learned)
  assert.ok(!result(100,{xp:290}).learned)
})

test('Three right answers, including across subjects, light one flame without a workout',()=>{
  const p=migrate()
  function reply(subject,ok,date){
    const q=question(p,subject,0)
    const i=q.options.findIndex(x=>(x===q.answer)===ok)
    assert.equal(answer(p,q,i,date),ok)
    assert.equal(answer(p,q,i,date),undefined)
  }
  reply(0,true,500);reply(1,true,500);reply(2,false,500)
  assert.equal(p.streak,0)
  assert.equal(activeDays(p),0)
  reply(2,true,500)
  assert.equal(activeDays(p),1)
  assert.deepEqual([p.streak,p.sets,p.reps,p.xp],[1,0,0,15])
  reply(2,true,500)
  record(p,'march',1,1,500)
  assert.equal(p.streak,1)
  record(p,'march',1,2,501)
  assert.equal(p.streak,2)
  reply(0,true,502);reply(0,true,502);reply(0,true,503)
  assert.equal(activeDays(p),2)
  assert.equal(canWear(p,1),false)
  reply(1,true,503);reply(1,true,503)
  assert.deepEqual([p.streak,p.best,activeDays(p)],[1,2,3])
  assert.equal(canWear(p,1),true)
})

test('Earlier workout days count once for outfits even with gaps and multiple sets',()=>{
  const p=migrate()
  p.days={22:{push:1,pull:3},33:{plank:10},45:{march:5},48:{study:2},49:{}}
  assert.equal(activeDays(p),3)
  assert.ok(canWear(p,1))
  assert.ok(!canWear(p,2))
  for(let d=50;d<54;d++)record(p,'push',1,d,d)
  assert.ok(canWear(p,2))
  assert.ok(!canWear(p,3))
})
