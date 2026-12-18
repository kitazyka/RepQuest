import test from 'node:test'
import assert from 'node:assert/strict'
import {Counter,initial,earn,openChest,rollover} from '../public/engine.js'
import {illustration} from '../public/example.js'
import {sky,chance,cast,draw,validSky} from '../public/starlight.js'
import {neighbors,request} from '../public/square.js'
import {advanceJob,mineRep,studyJob,unlockHouse} from '../public/estate.js'
import {mark,lesson} from '../public/study.js'
import {task,solve} from '../public/learning.js'
import {prepare,decide,mail,towerFight,clearFloor,sealType} from '../public/campaign.js'
import {ensureGear,encounter,buy,build} from '../public/battle.js'
import {intercept,resolveTrial} from '../public/trials.js'
import {seal,unseal} from '../public/backup.js'
import {secret} from '../public/relay.js'
import {validSnapshot} from '../public/pair.js'

function player(){
  const p=initial()
  ensureGear(p);prepare(p);p.coins=2000
  return p
}
function sequence(i,steps,adjust=()=>{}){
  const c=new Counter(i)
  let reps=0,t=0
  for(const u of steps)for(let j=0;j<8;j++){
    const pose=illustration(i,u)
    adjust(pose,u,j)
    if(c.step(pose,400,250,t).rep)reps++
    t+=70
  }
  return reps
}
test('Пресс со скрытой стопой и неполным подъёмом, без зачёта качания головы или сдвига камеры',()=>{
  assert.equal(sequence(2,[0,.36,0,.4,0],p=>{p[27].visibility=0}),2)
  assert.equal(sequence(2,[0,.14,0]),0)
  assert.equal(sequence(2,[0,1,0],(p,u)=>{Object.assign(p,illustration(2,0));for(const pt of p)pt.y-=.14*u}),0)
})
test('Отжимание в мягком режиме с частично закрытым запястьем и локтем',()=>{
  assert.equal(sequence(0,[0,.28,.52,0],(p,u,j)=>{if(u===.52)p[j<3?13:15].visibility=0}),1)
})
for(const i of [7,8,9])test('Разминка '+i+' требует полной амплитуды и возврата',()=>{
  assert.equal(sequence(i,[0,.1,0,1]),0)
  assert.equal(sequence(i,[0,1,0,1,0]),2)
})
test('Приоритет действует внутри редкости и независимо для героев и питомцев',()=>{
  const p=player(),s=sky(p)
  s.priority=[29,35]
  assert.equal(validSky(p),true)
  for(const k of [0,1]){
    const all=cast.filter(v=>v.kind===k)
    assert.ok(Math.abs(all.reduce((a,it)=>a+chance(s,it),0)-100)<1e-8)
    const fav=cast[s.priority[k]]
    assert.ok(chance(s,fav)>chance(s,all.find(v=>v.stars===5)))
    let picked=0
    for(let i=0;i<535;i++){
      s.sparks=10;s.pity[k]=[0,49]
      if(draw(p,k,1,()=>(i+.5)/535)[0].id===fav.id)picked++
    }
    assert.equal(picked,135)
  }
  s.priority=[35,29];assert.equal(validSky(p),false)
})
test('Старые заработанные сундуки сохраняются один раз. Новая неделя учитывает уроки',()=>{
  const p=player()
  delete p.weekStudy;p.weekly=[45,5,4,0];p.claimed=[1]
  rollover(p);rollover(p);assert.equal(p.chests,2)
  p.weekStudy[0]=126
  assert.notEqual(openChest(p,0),undefined)
  assert.equal(openChest(p,0),undefined)
  assert.equal(sky(p).sparks,80)
  p.week='old';rollover(p)
  assert.equal(sky(p).sparks,100)
  assert.equal(p.chests,3)
  assert.deepEqual(p.weekStudy,[0,0,0,0])
})
test('Одни и те же уроки идут в шахту и поручение. Покупки работают, награда однократна',async()=>{
  const p=player()
  unlockHouse(p);assert.equal(neighbors(p).length,0)
  assert.equal(request(p,0,0),undefined)
  p.story=[1,0,1]
  for(let i=4;i<=9;i++)assert.equal(buy(p,i),true)
  assert.equal(build(p).shield,8)
  assert.ok(build(p).healer&&build(p).giant)
  assert.ok(encounter(p).mobs[0].cool>1)
  request(p,0,0)
  assert.ok(studyJob(p,0))
  assert.equal(mineRep(p,3),null)
  mark(p,lesson(p,0),'')
  const math=task(p,200);solve(p,math,math.answer)
  assert.equal(p.mine.job.count,0)
  for(let i=0;i<11;i++){
    const q=lesson(p,0);mark(p,q,q.answer)
    if(i===2)assert.equal(studyJob(p,2),false)
  }
  assert.equal(p.mine.job.paid,true);assert.equal(p.shards,2)
  assert.equal(advanceJob(p,3),null)
  assert.equal(p.plans,1)
  const before=sky(p).sparks
  assert.equal(request(p,0,2).paid,true);request(p,0,2)
  assert.equal(p.sky.sparks,before+6)
  request(p,2,1);earn(p,0,45)
  assert.equal(request(p,2).count,1)
  p.errands[2].day='old';assert.deepEqual(request(p,2),{})
  earn(p,9,46);p.theme=11;p.themes=[11]
  p.tower.cleared=29
  assert.ok(validSnapshot({...p,index:9,count:0,weekCount:2,hint:'',running:false}))
  const data={profile:p,guestId:'0123ABCD'},key=secret()
  assert.deepEqual(await unseal(await seal(data,key),key),data)
})
test('Щит переживает критический удар, срабатывает один раз и не влияет на башню',()=>{
  const p=player();p.wave=3
  const f=encounter(p)
  f.mobs[0].hp=0;f.outcome='won'
  assert.ok(intercept(f));assert.equal(f.outcome,'running')
  const hp=f.mobs[0].hp
  resolveTrial(f,true);assert.ok(f.mobs[0].hp<hp&&f.mobs[0].hp>0)
  assert.equal(intercept(f),false)
  const g=encounter(p);g.mobs[0].hp=1
  intercept(g);resolveTrial(g,false);resolveTrial(g,false)
  assert.equal(g.hero.hp,g.hero.max-Math.ceil(g.hero.max*.45))
  p.tower.cleared=2
  const a=towerFight(p);a.mobs[0].hp=0
  assert.equal(intercept(a),false)
  p.tower.cleared=29
  const b=towerFight(p);b.outcome='won'
  assert.ok(clearFloor(p,b))
  assert.equal(clearFloor(p,{...b,floor:31}),null)
})
test('Четвёртая история открывается последовательно, выбор меняет следующее письмо',()=>{
  for(const k of [0,1]){
    const p=player();p.story=Array(18).fill(k)
    for(let i=18;i<24;i++){
      p.wave=(i+1)*3;p.cleared=p.wave-1
      if(p.wave%6===0)assert.equal(sealType(p),'')
      assert.equal(decide(p,i,k),false);p.cleared++
      assert.ok(decide(p,i,k))
    }
    const before=sky(p).sparks
    mail(p);mail(p)
    assert.equal(p.shards,k);assert.equal(p.sky.sparks-before,k?0:2)
  }
})
