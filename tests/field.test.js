import test from 'node:test'
import assert from 'node:assert/strict'
import {initial} from '../public/engine.js'
import {prepare} from '../public/campaign.js'
import {ensureGear} from '../public/battle.js'
import {sky,stamp} from '../public/starlight.js'
import {register} from '../public/learning.js'
import {finishTrail,claimTrail,trailStatus,trailWords,validTrail} from '../public/trails.js'
import {secret} from '../public/relay.js'
import {seal,unseal} from '../public/backup.js'
import {impacts} from '../public/impacts.js'

function player(){
  const p=initial()
  ensureGear(p);prepare(p)
  return p
}
const day=()=>stamp(new Date())
function active(){
  const p=player()
  p.history.push({session:Date.now(),i:0,count:3})
  for(const k of [0,1,3])register(p,k)
  return p
}
test('Тропа · старый профиль, смена дня, разные уроки, одна награда за дату',()=>{
  const p=active(),start=sky(p).sparks
  assert.ok(validTrail(p.trail))
  assert.equal(claimTrail(p),false)
  assert.equal(finishTrail(p,day()-1),false)
  assert.equal(trailStatus(p).n,2)
  assert.ok(finishTrail(p,day()))
  assert.equal(trailStatus(p).n,3)
  assert.ok(claimTrail(p))
  assert.equal(claimTrail(p),false)
  assert.equal(finishTrail(p,day()),false)
  assert.equal(sky(p).sparks,start+8)
  p.trail.solved--;p.trail.claimed--;p.school.day=''
  p.history[0].session=new Date().setHours(0,0,0,0)-1
  assert.equal(trailStatus(p).n,0)
  assert.equal(claimTrail(p),false)
})
test('Каждое седьмое дерево приносит 20 искр, пропуск сохраняет рощу',()=>{
  const p=active(),start=sky(p).sparks
  p.trail={total:6,claimed:day()-5,solved:day()-5}
  assert.equal(trailStatus(p).reward,20)
  finishTrail(p,day())
  assert.ok(claimTrail(p))
  assert.equal(sky(p).sparks,start+20)
  assert.equal(p.trail.total,7)
  assert.equal(trailStatus(p).reward,8)
})
test('Пары · 80 разных слов, приоритет повторения и ошибки перевода после дозора',()=>{
  const p=player(),pool=new Set()
  for(let i=0;i<80;i++){
    const deck=trailWords(p,Date.UTC(2026,0,i+1,12))
    assert.equal(new Set(deck.map(w=>w.ru)).size,4)
    for(const w of deck)pool.add(w.en)
  }
  assert.equal(pool.size,80)
  p.words[0]={wins:1,due:2}
  const deck=trailWords(p)
  assert.equal(deck[0].id,0)
  assert.ok(finishTrail(p,day()))
  assert.ok(finishTrail(p,day(),deck,new Set([0])))
  assert.equal(p.words[0].wins,0)
  assert.equal(p.words[deck[1].id].wins,1)
  assert.equal(finishTrail(p,day(),deck),false)
  assert.equal(p.words[0].wins,0)
  assert.equal(claimTrail(p),false)
})
test('Роща и личный рекорд попадают в резервную копию. Некорректные данные отклоняются',async()=>{
  const profile=active(),code=secret()
  finishTrail(profile,day());profile.trail.record=5;claimTrail(profile)
  const data={profile,guestId:'BEEFAA00'}
  const result=await unseal(await seal(data,code),code)
  assert.deepEqual(result.profile.trail,profile.trail)
  for(const change of [{record:13},{total:-1},{claimed:day()+1},{reviewed:'x'}]){
    assert.equal(validTrail({...profile.trail,...change}),false)
  }
})
test('Боевые эффекты рисуют конечные координаты от первого до последнего кадра',()=>{
  const draw=(...args)=>assert.ok(args.slice(0,-1).every(Number.isFinite))
  const c={save(){},restore(){}}
  for(const life of [.55,.49,.39,.2,.01]){
    const fx=['fire','bolt','pulse','spell','enemy','heal','ward','arrow','crit','slash','frost'].map((type,i)=>({
      type,life,damage:12,x:i*20,y:90,...(i<5||i>6?{fromX:50,fromY:100}:{}),killed:i===2
    }))
    impacts(c,{box:draw,line:draw,disk:draw},fx,x=>x,230)
  }
})
