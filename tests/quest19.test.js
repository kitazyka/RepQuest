import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,progress,earn} from '../public/engine.js'
import {ensureGear,encounter} from '../public/battle.js'
import {prepare,decide,unlocked} from '../public/campaign.js'
import {task,solve,standing,balanceChest,validSchool} from '../public/learning.js'
import {lesson,mark} from '../public/study.js'
import {courses} from '../public/topics.js'
import {secret} from '../public/relay.js'
import {seal,unseal} from '../public/backup.js'
import {Dungeon,record,season,checkpoint,validDungeon} from '../public/dungeon.js'
import {heroCard} from '../public/friends.js'

function player(){
  const p=initial()
  ensureGear(p);prepare(p)
  return p
}
const ids=['AAAA0001','BBBB0002']
function duo(heroes=[player(),player()],strong=true){
  if(strong)for(const p of heroes)p.totals=[70,80,40,60]
  const cards=heroes.map((p,i)=>heroCard(p,ids[i]))
  const pending=[]
  const runs=heroes.map((p,i)=>new Dungeon(p,cards,i,m=>{pending.push([1-i,m]);return true},()=>{}))
  const flush=()=>{while(pending.length){const [i,m]=pending.shift();runs[i].receive(m)}}
  const both=fn=>{runs.forEach(fn);flush()}
  both(r=>r.open())
  return {runs,both,heroes,flush,pending}
}
function play(r){for(let i=0;i<2000&&['first','second'].includes(r.stage);i++)r.tick()}

test('Вход и печать требуют второго игрока, старые и поддельные сообщения не дают наград',()=>{
  const {runs:[a,b],heroes,flush,both}=duo()
  a.choose();flush()
  assert.equal(a.stage,'camp')
  a.receive({event:'ready',round:2})
  assert.equal(a.stage,'camp')
  b.choose();flush()
  play(a);a.choose(1);flush()
  assert.equal(a.stage,'seal')
  play(b);b.choose(0);flush()
  assert.equal(a.f.players[0].shield,Math.ceil(a.f.players[0].max*.6))
  play(a)
  assert.equal(a.stage,'checking')
  a.receive({event:'result',round:1,value:'won'})
  assert.equal(a.stage,'mismatch')
  b.stop();both(play)
  assert.deepEqual(heroes.map(p=>p.coins),[0,0])
  const card=heroCard(player(),ids[0])
  assert.throws(()=>new Dungeon(player(),[card,card],0,()=>true,()=>{}))
})
test('Пять этажей, пропуск кадров, смена пары и единая граница недели',()=>{
  const {runs:[a,b],heroes,both,flush}=duo()
  for(let i=1;i<=5;i++){
    both(r=>r.choose())
    play(a);a.choose(1);flush()
    play(b);b.choose(2);flush()
    play(b);flush();play(a);flush()
    assert.equal(a.floor,i+1)
    assert.equal(b.floor,i+1)
  }
  for(const p of heroes){
    assert.equal(p.coins,107);assert.equal(p.plans,9);assert.equal(p.chests,1)
    assert.equal(validDungeon(p.dungeon),true)
    assert.equal(record(p,season()+1).paid,0)
    assert.equal(checkpoint(p,'CCCC0003'),0)
  }
  assert.equal(duo(heroes).runs[0].stage,'complete')
  const replay=duo([heroes[0],player()])
  assert.equal(replay.runs[0].floor,1)
  replay.both(r=>r.choose());replay.both(play);replay.both(r=>r.choose(1));replay.both(play)
  assert.equal(heroes[0].coins,107)
  assert.equal(replay.heroes[1].coins,12)
  const monday=Date.UTC(2026,11,21)
  assert.equal(season(monday-1)+1,season(monday))
})
test('Отключение, поражение и истечение недели не засчитывают этаж',()=>{
  const {runs:[a,b],both,heroes}=duo()
  both(r=>r.choose());both(play);both(r=>r.choose(2));b.stop();both(play)
  assert.equal(a.stage,'checking');assert.equal(heroes[0].coins,0)
  const pair=duo()
  pair.both(r=>r.choose())
  pair.both(r=>{r.f.players.forEach(v=>{v.hp=1;v.cool=60});play(r)})
  for(const r of pair.runs){
    assert.equal(r.stage,'camp');assert.equal(r.floor,1);assert.equal(r.last.won,false)
    r.cycle--;r.advance();assert.equal(r.stage,'expired')
  }
})
test('Каждая тема имеет правило и пример, варианты уникальны, прогресс и XP начисляются один раз',()=>{
  const p=player()
  for(const [k,topics] of courses.entries())for(const [i,t] of topics.entries()){
    assert.ok(t.rule&&t.example)
    const key=k*100+i
    for(let n=0;n<t.size;n++){
      const before=progress(p)
      const q=task(p,key)
      assert.ok(q.task&&q.why&&q.options.includes(q.answer))
      assert.equal(new Set(q.options).size,q.options.length)
      assert.equal(solve(p,q,q.options.find(a=>a!==q.answer)),false)
      assert.equal(solve(p,q,q.answer),undefined)
      assert.equal(progress(p).xp,before.xp)
      const retry=task(p,key)
      assert.equal(retry.task,q.task)
      assert.equal(solve(p,retry,q.answer),true)
      const after=progress(p)
      const gain=p.school.daily%3===0?2:1
      assert.equal(after.stats[(k+1)%4],before.stats[(k+1)%4]+gain)
      const bonus=Math.floor(after.stats[1]/20)-Math.floor(before.stats[1]/20)
      assert.equal(after.xp,before.xp+5*gain+20*bonus)
      assert.equal(solve(p,retry,q.answer),undefined)
    }
    assert.equal(p.school.topics[key].known.length,t.size)
  }
  assert.ok(validSchool(p.school))
  assert.equal(standing(p,4).n,0)
  assert.deepEqual(p.totals,[0,0,0,0])
})
test('Предыдущие очки английского, отдельные звания, задания и бонус за баланс',()=>{
  const p=player()
  p.study={points:[2,1,1,2],recent:[],today:0}
  assert.equal(standing(p,0).n,5)
  assert.ok(lesson(p,0).card.family>=40)
  for(let i=0;i<5;i++){
    const q=lesson(p,0);mark(p,q,q.answer)
  }
  assert.equal(standing(p,0).level,2)
  assert.equal(standing(p,1).n,0)
  assert.equal(balanceChest(p),false)
  for(let i=0;i<5;i++)earn(p,2,Date.now())
  const n=p.chests
  p.story=Array(18).fill(0)
  assert.equal(balanceChest(p),true);assert.equal(balanceChest(p),false)
  assert.equal(p.chests,n+1);assert.equal(p.plans,1)
})
test('Город на полях и резервная копия всех новых разделов',async()=>{
  const p=player()
  p.story=Array(12).fill(0)
  const bosses=new Set()
  for(let i=12;i<18;i++){
    p.wave=(i+1)*3;p.cleared=p.wave-1
    assert.equal(unlocked(p),i);assert.equal(decide(p,i,0),false)
    bosses.add(encounter(p).mobs[0].name)
    p.cleared++
    assert.ok(decide(p,i,i%2));assert.equal(decide(p,i,0),false)
  }
  assert.equal(bosses.size,6)
  const q=task(p,208);solve(p,q,q.answer)
  p.study.recent=[79];p.dungeon={season:season(),paid:3,pairs:{BBBB0002:3}}
  const code=secret(),data={profile:p,guestId:ids[0]}
  assert.deepEqual(await unseal(await seal(data,code),code),data)
  p.dungeon.pairs.BBBB0002=6
  await assert.rejects(seal(data,code))
})
