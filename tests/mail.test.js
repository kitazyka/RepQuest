import test from 'node:test'
import assert from 'node:assert/strict'
import {database} from './mail-db.js'
import {initial} from '../public/engine.js'
import {ensureGear} from '../public/battle.js'
import {heroCard} from '../public/friends.js'
import {secret} from '../public/relay.js'
import {envelope,postOffice,startMail,queue,unread} from '../public/mail.js'

function hero(id){
  const p=initial()
  ensureGear(p)
  return heroCard(p,id)
}
const a=hero('11111111'),b=hero('22222222'),pair=secret()
function device(me,friend,send){
  const state={me:structuredClone(me),row:{key:pair,card:structuredClone(friend),time:1}}
  state.office=postOffice({list:()=>structuredClone([state.row]),persist:rows=>{state.row=rows[0];return true},
    myCard:()=>state.me,notify:(_,s)=>{state.status=s},send})
  state.enable=()=>{state.row.mail=startMail(me.id)}
  return state
}
test('Письмо, новая волна и обстановка приходят после выхода отправителя',async()=>{
  const {send,db}=database(),first=device(a,b,send),second=device(b,a,send)
  await first.office.sync()
  assert.equal(db.prepare('SELECT count(*) AS n FROM boxes').bind().first().n,0)
  first.enable()
  first.me.name='Маг'
  first.me.wave=44
  first.me.house=[0,null,null,null,null,null,24,null]
  queue(first.row.mail,'В башню вечером?')
  await first.office.sync()
  assert.equal(first.row.mail.out[0].sent,true)
  const data=JSON.stringify(db.prepare('SELECT * FROM boxes').bind().first())
  for(const field of [pair,a.id,b.id,'башню','Маг','house'])assert.ok(!data.includes(field))
  second.enable()
  await second.office.sync()
  assert.deepEqual(second.row.card,first.me)
  assert.equal(second.row.mail.inbox[0].text,'В башню вечером?')
  assert.equal(unread(second.row.mail),true)
  second.row.mail.seen=second.row.mail.inbox[0].id
  await second.office.sync()
  assert.equal(unread(second.row.mail),false)
  queue(second.row.mail,'Да!')
  await second.office.sync()
  await first.office.sync()
  assert.equal(first.row.mail.inbox[0].text,'Да!')
  assert.equal(first.row.mail.out.length,1)
  first.row.mail.erasing=true
  await first.office.sync()
  assert.equal(first.row.mail,undefined)
  assert.equal((await send((await envelope(pair,a.id,b.id)).get)).box,null)
  assert.ok((await send((await envelope(pair,b.id,a.id)).get)).box)
})
test('Другой ключ, подмена пакета, неверная карточка и откат версии',async()=>{
  const {call,send}=database()
  const box=await envelope(pair,a.id,b.id)
  const alt=await envelope(secret(),a.id,b.id)
  await send(await box.put(a,[],5))
  assert.equal((await send(alt.get)).box,null)
  const msg=(await send(box.get)).box
  await assert.rejects(alt.open(msg))
  await assert.rejects(box.open({...msg,revision:6}))
  await assert.rejects(box.open({...msg,payload:'xxxx'+msg.payload.slice(4)}))
  await assert.rejects(box.open({...await box.put(b,[],6),updated:1}))
  assert.equal((await call(await box.put(a,[],4))).status,409)
  await send({...box.get,op:'erase'})
  assert.deepEqual((await send(box.get)).box,msg)
})
test('Лимит, срок хранения и проверка доступа',async()=>{
  const {db,call,send}=database()
  const box=await envelope(pair,a.id,b.id)
  assert.equal((await call(box.get,'https://another.example')).status,403)
  assert.equal((await call({op:'get',token:a.id})).status,400)
  assert.equal((await call({payload:'x'.repeat(26000)})).status,413)
  const m=startMail(a.id)
  for(let i=0;i<16;i++)assert.equal(queue(m,'я'.repeat(140)),true)
  assert.equal(queue(m,'переполнение'),false)
  await send(await box.put(a,m.out,1))
  assert.equal((await box.open((await send(box.get)).box)).notes.length,16)
  db.prepare('UPDATE boxes SET updated=1').bind().run()
  assert.equal((await send(box.get)).box,null)
  await send(await box.put(b,[],2))
  assert.equal(db.prepare('SELECT count(*) AS n FROM boxes').bind().first().n,1)
})
test('Очередь переживает оборванный ответ, смену ключа сеанса и не создаёт дублей',async()=>{
  const {send}=database()
  let failed=true
  const p=device(a,b,async packet=>{
    const data=await send(packet)
    if(failed){failed=false;throw Error('offline')}
    return data
  })
  p.enable()
  queue(p.row.mail,'Привет')
  await p.office.sync()
  assert.ok(!p.row.mail.out[0].sent)
  p.row.pair=p.row.key
  p.row.key=secret()
  await p.office.sync()
  assert.ok(p.row.mail.out[0].sent)
  const second=device(b,a,send)
  second.enable()
  await second.office.sync()
  assert.equal(second.row.mail.inbox.length,1)
})
test('Поздний ответ не восстанавливает отключённую почту',async()=>{
  const {send}=database()
  const user=device(a,b,async packet=>{
    const response=await send(packet)
    delete user.row.mail
    return response
  })
  user.enable()
  await user.office.sync()
  assert.equal(user.row.mail,undefined)
})
test('Приглашение одноразовое, с повтором тем же устройством, и только владелец выдаёт новое',async()=>{
  const {send,call,db}=database()
  const invite=secret(),access='b'.repeat(64)
  const digest=Buffer.from(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(invite))).toString('hex')
  assert.equal((await call({op:'usage',access})).status,403)
  await send({op:'invite',digest})
  const join={op:'join',invite,access}
  assert.equal((await send(join)).owner,false)
  assert.equal((await send(join)).ok,true)
  assert.equal((await call({...join,access:'e'.repeat(64)})).status,403)
  assert.equal((await call({op:'invite',digest,access})).status,403)
  assert.equal((await send({op:'usage',access})).requests,5)
  const pipe=await envelope(pair,a.id,b.id)
  await send(await pipe.put(a,[],1))
  assert.equal((await call({...await pipe.put(a,[],2),access})).status,409)
  await send({...pipe.erase,access})
  assert.ok((await send(pipe.get)).box)
  db.prepare('UPDATE daily SET requests=20000').bind().run()
  assert.equal((await call({op:'usage'})).status,429)
})
