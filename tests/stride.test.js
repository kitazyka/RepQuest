import test from 'node:test'
import assert from 'node:assert/strict'
import {daily,moves,migrate,replaceMove,record,answer,question} from '../public/routine.js'
import {courses} from '../public/topics.js'
import {progress,exercises} from '../public/motion.js'
import {power,level} from '../public/runway.js'
import {authorization,nextTime,supported} from '../reminders/worker.js'

test('Migration retains guest performance, study and last flame without the old world',()=>{
  const profile={totals:[10,4,0,2,2,5,3],study:{points:[3,0,0,1]},name:'Лис',sky:{last:250,streak:3,best:9},school:{wins:[2,4,6,0],topics:{100:{known:[1],cursor:1}}},realm:{won:7},history:[{i:0,count:10,session:1}]}
  const p=migrate({profile})
  assert.equal(p.xp,progress(profile).xp)
  assert.deepEqual(p.stats,progress(profile).stats)
  assert.deepEqual(p.wins,[2,4,6])
  assert.equal(p.realm,undefined)
  assert.equal(p.name,profile.name)
  assert.equal(p.history[0].id,'push')
  record(p,'knees',4,2,251)
  assert.equal(p.stats[0],progress(profile).stats[0]+1)
  assert.equal(p.streak,4)
  assert.equal(profile.realm.won,7)
})
test('Daily exercises vary, can be exchanged and cover every tier',()=>{
  assert.equal(moves.length,new Set(moves.map(m=>m.id)).size)
  for(const m of moves){
    assert.ok(m.target>0&&m.muscles&&m.tip&&m.tags.length)
    if(m.pose!=null)assert.ok(exercises[m.pose])
  }
  for(let tier=0;tier<5;tier++)for(let d=1;d<32;d++){
    const p={...migrate(),tier}
    const path=daily(p,d)
    assert.equal(new Set(path).size,3)
    assert.ok(path[0].tier===0&&path[1].tier===tier&&path[2].tier===tier)
    assert.ok(new Set(path.flatMap(m=>m.tags)).size>=2)
    const replacement=replaceMove(p,path[1].id,d)
    assert.equal(daily(p,d)[1].id,replacement)
    assert.ok(!path.some(m=>m.id===replacement))
  }
})
test('Single daily bonus, saved progress, streak gap and one entry per camera session',()=>{
  const p=migrate(),before=power(p)
  const path=daily(p,22)
  let xp=0
  for(const m of path){
    for(let i=0;i<m.target;i++)record(p,m.id,1,123,22)
    xp+=5*m.gain*m.target
  }
  assert.equal(p.xp,xp+20)
  assert.equal(p.history.length,3)
  assert.equal(p.sets,3)
  assert.equal(p.streak,1)
  assert.ok(power(p)>before)
  assert.equal(level(p),1+Math.floor(p.xp/100))
  assert.equal(record(p,'march',1,456,22),2.5)
  record(p,'plank',10,500,23)
  assert.equal(p.streak,2)
  record(p,'march',2,501,25)
  assert.equal(p.streak,1)
  assert.equal(p.best,2)
})
test('Short lessons use accurate answer keys and cannot pay twice',()=>{
  const p=migrate()
  for(let s=0;s<3;s++)for(let i=s===0?-1:0;i<courses[s].length;i++){
    const q=question(p,s,i)
    assert.ok(q.task&&q.why&&q.options.includes(q.answer))
    const xp=p.xp
    assert.ok(answer(p,q,q.options.indexOf(q.answer)))
    assert.equal(answer(p,q,q.options.indexOf(q.answer)),undefined)
    assert.equal(p.xp,xp+5)
    const retry=question(p,s,i)
    assert.equal(answer(p,retry,retry.options.findIndex(x=>x!==retry.answer)),false)
    assert.equal(p.xp,xp+5)
  }
  assert.equal(p.stats[3],p.xp/5)
})
test('Daily push uses a future UTC slot, restricted endpoints and a signed VAPID header',async()=>{
  assert.equal(nextTime(86400000+60200,1),86400000*2+60000)
  assert.equal(nextTime(0,55),55*60000)
  assert.ok(supported('https://fcm.googleapis.com/fcm/send/abcdefghijk'))
  for(const endpoint of ['http://fcm.googleapis.com/fcm/send/abc123','https://fcm.googleapis.com.evil.example/fcm/send/abc123','https://localhost/push','https://user@web.push.apple.com/abcdef123456'])assert.ok(!supported(endpoint))
  const key=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify'])
  const auth=await authorization(key.privateKey,'https://web.push.apple.com',0)
  const [header,data,sig]=auth.split(',')[0].slice(8).split('.')
  assert.equal(JSON.parse(Buffer.from(data,'base64url')).aud,'https://web.push.apple.com')
  assert.ok(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key.publicKey,Buffer.from(sig,'base64url'),Buffer.from(header+'.'+data)))
})
