import test from 'node:test'
import assert from 'node:assert/strict'
import {Counter,progress,initial,earn} from '../public/engine.js'
import {illustration} from '../public/example.js'
import {build,ensureGear,encounter,tick,loot} from '../public/battle.js'
import {sky} from '../public/starlight.js'
import {nextBonus} from '../public/learning.js'
import {lesson,mark} from '../public/study.js'
import {lessons} from '../public/lessons.js'
import {purchase,collections,dailyUse} from '../public/market.js'
import {prepare,clearFloor,towerFight,mail} from '../public/campaign.js'
import {heroCard,encodeCard,decodeCard,readCard} from '../public/friends.js'
import {tools,unlockHouse,upgrade,clockBonus,newJob,mineRep,wage} from '../public/estate.js'
import {seal,unseal} from '../public/backup.js'
import {secret} from '../public/relay.js'
import {route,free,places} from '../public/lodge.js'
import {validSnapshot} from '../public/pair.js'

function hero(coins=5000){
  const p=initial()
  ensureGear(p);prepare(p);p.coins=coins
  return p
}
test('Четыре урока дают очки ровно один раз и не заменяют работу камеры',()=>{
  const p=hero()
  for(let mode=0;mode<4;mode++){
    const q=lesson(p,mode)
    if(mode===3)assert.notEqual(q.options.join(' '),q.answer)
    else assert.equal(new Set(q.options).size,3)
    assert.equal(mark(p,q,q.answer).correct,true)
    assert.equal(mark(p,q,q.answer),null)
    const wrong=lesson(p,mode)
    assert.equal(mark(p,wrong,'').correct,false)
    assert.equal(p.words[wrong.card.id].wins,0)
  }
  assert.deepEqual(progress(p).stats,[1,1,2,2])
  assert.equal(progress(p).xp,30)
  assert.equal(p.study.today,4)
  assert.deepEqual(p.totals,[0,0,0,0])
  assert.deepEqual(p.weekly,[0,0,0,0])
  assert.deepEqual(p.history,[])
  const q=lesson(p,0)
  upgrade(p,4)
  const before=p.coins
  mark(p,q,q.answer)
  assert.equal(p.coins,before+3)
})
test('Старые 80 номеров сохранены, пропуски однозначны, длинные фразы открываются после повторения',()=>{
  assert.equal(lessons[79].en,'I want to travel around the world.')
  const p=hero()
  for(const l of lessons){
    assert.equal(lessons[l.id],l)
    if(l.stage===1)assert.ok(l.en.includes(lessons[l.id-20].en))
    if(l.stage===2)p.words[l.id]={wins:2,due:0}
  }
  assert.equal(lesson(p,3).card.stage,3)
  const q=lesson(p,1)
  assert.equal(q.gap.replace('____',q.answer),q.card.en)
})
for(const i of [4,5,6])test('Разминка '+i+' требует целого цикла, отбрасывает неподвижность и потерю ориентиров',()=>{
  const counter=new Counter(i)
  let t=0,n=0
  function feed(pos,frames=8){
    for(let j=0;j<frames;j++)if(counter.step(pos,400,250,t+=65).rep)n++
  }
  const low=illustration(i,0),high=illustration(i,1)
  feed(high);feed(low);feed(high,1);feed(low)
  const hidden=structuredClone(high)
  hidden[i===5?25:16].visibility=0
  feed(hidden);feed(low)
  assert.equal(n,0)
  feed(high);feed(low);feed(high);feed(low)
  assert.equal(n,2)
  const p=hero()
  earn(p,i,Date.now())
  const expected=[0,0,0,0];expected[i-4]=.5
  assert.deepEqual(progress(p).stats,expected)
  assert.equal(p.weekly[i],1)
})
test('Покупки проверяют баланс, смена питомца и отделки не списывает монеты повторно',()=>{
  const p=hero(0)
  assert.equal(purchase(p,1,0),false)
  p.coins=5000
  assert.equal(purchase(p,2,1),false)
  assert.equal(purchase(p,3,1),false)
  unlockHouse(p)
  assert.equal(collections.flatMap(v=>v.goods).length+tools.length-4,36)
  for(const [tab,section] of collections.entries()){
    for(const [id,item] of section.goods.entries()){
      const before=p.coins
      assert.equal(purchase(p,tab,id),true)
      purchase(p,tab,id);purchase(p,tab,id)
      assert.equal(p.coins,before-item[1])
    }
  }
  assert.equal(p.pet,5)
  assert.equal(p.theme,11)
  assert.equal(p.charm,5)
  assert.equal(p.stations.length,6)
  assert.deepEqual(progress(p).stats,[0,0,0,0])
})
test('Станки и домашние награды работают один раз за день с проверкой условий',()=>{
  const p=hero()
  unlockHouse(p)
  for(let i=0;i<6;i++)purchase(p,2,i)
  p.house[2]=9
  p.coins=0
  dailyUse(p,3,'day')
  dailyUse(p,5,'day')
  assert.equal(p.shards+p.chests,0)
  p.study={today:5,day:'day'}
  for(let n=0;n<2;n++)for(const key of ['bed','plant',0,1,2,4,3,5])dailyUse(p,key,'day')
  assert.deepEqual([p.coins,p.shards,p.potions,p.chests],[6,3,2,1])
  dailyUse(p,1,'tomorrow')
  assert.equal(p.coins,12)
})
test('Талисманы меняют параметры, отражают удар, задерживают врагов и воскрешают один раз',()=>{
  const p=hero(),base=build(p)
  purchase(p,0,0);assert.equal(build(p).hp,base.hp+30)
  purchase(p,0,1);assert.equal(build(p).damage,base.damage+6)
  purchase(p,0,2);assert.ok(build(p).speed<base.speed)
  purchase(p,0,4);assert.equal(encounter(p).mobs[0].cool,2.15)
  for(const id of [3,5]){
    purchase(p,0,id)
    const f=encounter(p)
    f.outcome='running';f.mobs=f.mobs.slice(0,1)
    const m=f.mobs[0]
    Object.assign(m,{x:48,y:86,power:id===5?999:4,cool:0})
    tick(f,.05)
    if(id===3)assert.equal(m.hp,m.max-5)
    else{
      assert.equal(f.hero.hp,Math.ceil(base.hp/4))
      m.cool=0;tick(f,.05)
      assert.equal(f.outcome,'lost')
    }
  }
})
test('Питомцы и новые улучшения влияют на бой, шахту, сундуки, печати, письмо и башню',()=>{
  const p=hero()
  for(let i=5;i<10;i++)upgrade(p,i)
  purchase(p,1,0)
  assert.equal(loot(p,()=>0).coins,8)
  const speed=build(p).speed
  purchase(p,1,1);assert.ok(build(p).speed<speed)
  purchase(p,1,2)
  for(let i=0;i<3;i++){
    const job=newJob(p)
    assert.equal(wage(p,job),[12,14,17][i])
    job.active=true
    for(let n=0;n<job.goal;n++)mineRep(p,job.index)
  }
  assert.ok(p.mine.job.shards>=3)
  purchase(p,1,3);assert.equal(clockBonus(p),8)
  purchase(p,1,4);assert.equal(build(p).armor,3)
  purchase(p,1,5)
  const f=encounter(p)
  f.hero.cool=0;f.hero.hits=2;f.mobs[0].x=48;f.mobs[0].y=86;f.outcome='running'
  tick(f,.05)
  assert.ok(f.fx.some(v=>v.type==='fire'&&v.damage===12))
  p.story=[1]
  const before=p.coins
  mail(p);assert.equal(p.coins,before+13)
  assert.equal(clearFloor(p,{...towerFight(p),outcome:'won'}).coins,7)
})
test('Обход мебели не пересекает препятствия в обеих комнатах',()=>{
  const p=hero()
  p.house=[3,6,9,14,19,21,26,30]
  for(const wing of [true,false]){
    const objects=places(p,wing)
    let pos={x:128,y:135}
    for(const o of objects){
      const target={x:o.x,y:Math.max(82,o.y+(o.w?o.h+11:12))}
      const path=route(pos,target,objects)
      assert.ok(path.every(v=>free(v.x,v.y,objects)))
      pos=path.at(-1)||pos
      assert.ok(Math.hypot(pos.x-target.x,pos.y-target.y)<6)
    }
  }
})
test('Перенос очков, комнаты и спутника через копию, карточку и экран ПК',async()=>{
  const p=hero(),id='1234ABCD',code=secret()
  unlockHouse(p)
  purchase(p,3,1);purchase(p,1,5);purchase(p,2,4)
  const q=lesson(p,3);mark(p,q,q.answer)
  earn(p,6,Date.now())
  const saved={profile:p,guestId:id}
  assert.deepEqual(await unseal(await seal(saved,code),code),saved)
  const card=heroCard(p,id)
  assert.deepEqual(card.interior,{theme:1,pet:5,stations:[4]})
  assert.deepEqual(decodeCard(encodeCard(card)),card)
  assert.equal(readCard({...card,interior:{pet:9}}),null)
  assert.equal(validSnapshot({...p,index:6,count:1,weekCount:1,hint:'',running:true}),true)
})

test('Совёнок награждает за учёбу без камеры и обнуляет только дневной прогресс',()=>{
  const p=hero(0),start=sky(p).sparks
  for(let n=1;n<=16;n++){
    if(n===3)mark(p,lesson(p,0),'')
    const q=lesson(p,0)
    assert.equal(nextBonus(p),Number(n%3===0))
    mark(p,q,q.answer)
    assert.equal(mark(p,q,q.answer),null)
    assert.equal(p.school.daily,n)
    assert.equal(p.study.points[0],n+Math.floor(n/3))
    assert.equal(p.coins,n>=3?6:0)
    assert.equal(p.chests,n>=10?1:0)
    assert.equal(sky(p).sparks-start,Math.floor(n/3)+(n>=6?5:0)+(n>=15?10:0))
  }
  p.school.day='2000-01-01'
  for(let i=0;i<3;i++){
    const q=lesson(p,3)
    mark(p,q,q.answer)
  }
  assert.equal(p.school.daily,3)
  assert.equal(p.school.wins[0],19)
  assert.equal(p.study.points[3],7)
  assert.equal(p.coins,12)
  assert.deepEqual(p.history,[])
})
