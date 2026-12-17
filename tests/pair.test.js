import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import {serve} from '../server.js'
import {validSnapshot} from '../public/pair.js'

test('Сеанс с одноразовым кодом и раздельным доступом для экрана и телефона',async t=>{
  const server=http.createServer(serve)
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(()=>server.close())
  const host='http://127.0.0.1:'+server.address().port
  const post=async(action,body={})=>fetch(host+'/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...body})})
  const {id,key}=await (await post('new')).json()
  const phone=await (await post('join',{id})).json()
  assert.ok(phone.key)
  assert.equal((await post('join',{id})).status,403)
  const data={name:'Странник',skin:1,totals:[10,0,0,0],weekCount:10,index:0,count:10,running:true,hint:'Согните руки'}
  assert.equal(validSnapshot(data),true)
  assert.equal(validSnapshot({...data,skin:500}),false)
  assert.equal((await post('send',{id,key,data})).status,403)
  assert.equal((await post('send',{id,key:phone.key,data})).status,200)
  assert.equal((await post('view',{id})).status,403)
  assert.deepEqual((await (await post('view',{id,key})).json()).data,data)
  await post('close',{id,key})
  assert.equal((await post('view',{id,key})).status,410)
  assert.equal((await fetch(host+'/.local/lan.pfx')).status,404)
  assert.equal((await fetch(host+'/vendor/wasm/vision_wasm_internal.wasm',{method:'HEAD'})).headers.get('content-type'),'application/wasm')
})
