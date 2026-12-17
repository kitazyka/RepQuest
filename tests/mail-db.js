import {createHash} from 'node:crypto'
import {localDB} from '../mail/local.js'
import worker from '../mail/worker/index.js'

export function database(){
  const DB=localDB(':memory:')
  const access='a'.repeat(64)
  const digest=createHash('sha256').update(access).digest('hex')
  DB.prepare('INSERT INTO invites(digest,owner,expires,device) VALUES (?,1,1,?)').bind('seed',digest).run()
  function call(body,origin='https://kitazyka.github.io'){
    const req=new Request('https://example.test/v1/mail',{method:'POST',headers:{origin},body:JSON.stringify({access,...body})})
    return worker.fetch(req,{DB})
  }
  async function send(packet){
    const res=await call(packet)
    if(!res.ok)throw Error('http '+res.status)
    return res.json()
  }
  return {db:DB,call,send}
}
