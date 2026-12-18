import test from 'node:test'
import assert from 'node:assert/strict'
import {Counter,readPose,initial,earn,progress,openChest,rollover,week,quests} from '../public/engine.js'

function skeleton(i,peak=false,side=0){
  const coords=[
    peak?[[620,580],[489,610],[600,700],[420,590],[280,605],[120,620]]:
      [[600,400],[600,550],[600,700],[400,460],[280,510],[120,550]],
    peak?[[490,310],null,null,[380,510],[580,540],[550,800]]:
      [[550,110],null,null,[550,330],[550,540],[550,800]],
    peak?[[470,410],null,null,[390,600],[540,440],[720,600]]:
      [[180,600],null,null,[390,600],[540,440],[720,600]],
    peak?[[395,235],[260,300],[310,140],[395,440]]:
      [[395,425],[343,290],[310,140],[395,630]]
  ][i]
  const points=Array(33).fill(null).map(()=>({visibility:0,x:0,y:0}))
  coords.forEach((v,j)=>{
    if(!v)return
    const id=[11,13,15,23,25,27][j]
    points[id+side]={x:v[0]/1000,y:v[1]/1000,visibility:.99}
    if(i===3)points[id+1-side]={...points[id+side],x:1-points[id+side].x}
  })
  return points
}
for(const [i,name] of ['отжимания','приседания','пресс','подтягивания'].entries()){
  for(const s of [0,1])test(name+' / сторона '+s,()=>{
    const a=skeleton(i,false,s),b=skeleton(i,true,s)
    assert.ok(readPose(a,1000,1000,i)?.base)
    assert.ok(readPose(b,1000,1000,i)?.peak)
    const counter=new Counter(i)
    let t=0,reps=0
    function feed(points,n=6){
      for(let j=0;j<n;j++){
        if(counter.step(points,1000,1000,t).rep)reps++
        t+=100
      }
    }
    feed(b);feed(a);feed(b,1);feed(a)
    assert.equal(reps,0)
    feed(b);feed(a);feed(a)
    assert.equal(reps,1)
    feed(b);feed(null);feed(a)
    assert.equal(reps,1)
    feed(b);feed(a)
    assert.equal(reps,2)
  })
}
test('Неполное движение, смена стороны, дрожание и сдвиг телефона',()=>{
  const c=new Counter(1),a=skeleton(1),b=skeleton(1,true),stolen=skeleton(1,true,1)
  let t=0
  for(const frame of [a,stolen,a,skeleton(1,true).map(pt=>({...pt,x:pt.x+.19})),a]){
    for(let j=0;j<8;j++)assert.equal(c.step(frame,1000,1000,t+=100).rep,false)
  }
  for(const frame of [a,b,a]){
    assert.equal(c.step(frame,1000,1000,t+=5).rep,false)
  }
})
test('Игровой баланс и защита от повторного открытия',()=>{
  const p=initial()
  assert.equal(openChest(p,1),undefined)
  for(let i=0;i<5;i++)earn(p,0,1)
  for(let i=0;i<5;i++)earn(p,3,2)
  const before=progress(p)
  assert.deepEqual(before.stats,[25,10,0,2])
  assert.equal(before.xp,175)
  assert.equal(before.level,2)
  assert.equal(p.history.length,2)
  assert.equal(openChest(p,1),undefined)
  p.weekStudy[0]=35
  assert.equal(openChest(p,1,()=>0),1)
  assert.equal(p.sky.sparks,65)
  assert.equal(openChest(p,1),undefined)
  assert.deepEqual(progress(p),before)
})
test('В понедельник сохраняются заработанные награды и параметры',()=>{
  assert.equal(week(new Date(2026,11,20)),week(new Date(2026,11,14)))
  assert.notEqual(week(new Date(2026,11,20)),week(new Date(2026,11,21)))
  const p=initial()
  for(let i=0;i<60;i++)earn(p,i%3,i)
  assert.equal(progress(p).zone,1)
  assert.equal(quests(p)[2][1],3)
  openChest(p,0)
  p.week='old';rollover(p)
  assert.equal(p.chests,3)
  assert.equal(quests(p)[0][1],0)
  assert.equal(progress(p).zone,1)
})
test('Бонусы за специализацию и сундук на границе локации',()=>{
  const p=initial()
  for(let i=0;i<10;i++)earn(p,0,1)
  assert.equal(progress(p).distance,54)
  for(let i=0;i<10;i++)earn(p,1,2)
  assert.equal(progress(p).xp,220)
  for(let i=0;i<10;i++)earn(p,2,3)
  assert.equal(progress(p).stats[3],8)
  for(let i=0;i<20;i++)earn(p,0,4)
  assert.equal(p.chests,1)
  assert.ok(openChest(p,-1))
  assert.equal(openChest(p,-1),undefined)
})
