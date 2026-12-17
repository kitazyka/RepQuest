// A mailbox holds a single opaque envelope. No public directory or guest-ID lookup.
// H(write capability) = read capability. Only H(read capability) is stored.
async function hash(value){
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
  return Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')
}
const origin='https://kitazyka.github.io'
const headers={'Access-Control-Allow-Origin':origin,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
const reply=(data,status=200)=>Response.json(data,{headers,status})
const ttl=30*86400000
const codePattern=/^[A-HJ-NP-Z2-9]{26}$/
const hexPattern=/^[a-f0-9]{64}$/
const day=86400000
async function authorize(db,packet,now){
  if(typeof packet?.access!=='string'||!hexPattern.test(packet.access))return null
  const device=await hash(packet.access)
  if(packet.op==='join'){
    if(typeof packet.invite!=='string'||!codePattern.test(packet.invite))return null
    const invite=await hash(packet.invite)
    // An interrupted registration may be retried by that same device only.
    await db.prepare('UPDATE invites SET device=? WHERE digest=? AND device IS NULL AND expires>? AND NOT EXISTS (SELECT 1 FROM invites WHERE device=?)')
      .bind(device,invite,now,device).run()
    return db.prepare('SELECT owner,device FROM invites WHERE device=? AND digest=?').bind(device,invite).first()
  }
  return db.prepare('SELECT owner,device FROM invites WHERE device=?').bind(device).first()
}
export async function handle(request,db,allowedOrigin=origin,limiter){
  const path=new URL(request.url).pathname
  if(path==='/'&&request.method==='GET')return new Response('RepQuest · Почта героев\nОткройте раздел «Друзья» в игре https://kitazyka.github.io/RepQuest/public/\nСервер принимает зашифрованные пакеты. Срок доступа — 30 дней с последней отправки.',{headers:{'Content-Type':'text/plain; charset=utf-8'}})
  if(path!=='/v1/mail')return reply({},404)
  if(request.headers.get('Origin')!==allowedOrigin)return reply({},403)
  if(limiter){
    const key=request.headers.get('CF-Connecting-IP')||'unknown'
    if(!(await limiter.limit({key})).success)return reply({},429)
  }
  if(request.method!=='POST'||!/^text\/plain(;|$)/i.test(request.headers.get('Content-Type')||''))return reply({},405)
  if(Number(request.headers.get('Content-Length'))>25000)return reply({},413)
  let body=''
  const decoder=new TextDecoder()
  const reader=request.body?.getReader()
  while(reader){
    const {value,done}=await reader.read()
    if(done)break
    body+=decoder.decode(value,{stream:true})
    if(body.length>25000){await reader.cancel();return reply({},413)}
  }
  let packet
  try{packet=JSON.parse(body)}catch{return reply({},400)}
  const now=Date.now(),date=Math.floor(now/day)
  const user=await authorize(db,packet,now)
  if(!user)return reply({},403)
  const {op,token,payload,revision}=packet
  const usage=await db.prepare(`INSERT INTO daily(day,requests) VALUES (?,1)
    ON CONFLICT(day) DO UPDATE SET requests=requests+1 WHERE requests<20000 RETURNING requests`).bind(date).first()
  if(!usage)return reply({},429)
  if(op==='join'||op==='usage')return reply({ok:true,owner:!!user.owner,requests:usage.requests,day:date})
  if(op==='invite'){
    if(!user.owner)return reply({},403)
    if(typeof packet.digest!=='string'||!hexPattern.test(packet.digest))return reply({},400)
    const [,created]=await db.batch([
      db.prepare('DELETE FROM invites WHERE device IS NULL AND expires<=?').bind(now),
      db.prepare('INSERT OR IGNORE INTO invites(digest,expires) SELECT ?,? WHERE (SELECT COUNT(*) FROM invites)<64').bind(packet.digest,now+day)
    ])
    return created.meta.changes?reply({ok:true}):reply({},409)
  }
  if(!['get','put','erase'].includes(op)||typeof token!=='string'||!/^[a-f0-9]{64}$/.test(token))return reply({},400)
  const id=await hash(op==='get'?token:await hash(token))
  const cutoff=now-ttl
  if(op==='get'){
    const box=await db.prepare('SELECT payload,revision,updated FROM boxes WHERE id=? AND updated>?').bind(id,cutoff).first()
    return reply({box})
  }
  if(op==='erase'){
    await db.prepare('DELETE FROM boxes WHERE id=? AND writer=?').bind(id,user.device).run()
    return reply({ok:true})
  }
  if(typeof payload!=='string'||payload.length>24576||payload.length<40||!/^[A-Za-z0-9+/]+={0,2}$/.test(payload)||
     !Number.isSafeInteger(revision)||revision<1)return reply({},400)
  // Limit total storage, even if a caller fabricates many unrelated secrets.
  const [,write]=await db.batch([
    db.prepare('DELETE FROM boxes WHERE updated<=?').bind(cutoff),
    db.prepare(`INSERT INTO boxes(id,payload,revision,updated,writer)
      SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM boxes WHERE id=?) OR (SELECT COUNT(*) FROM boxes)<256
      ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,revision=excluded.revision,updated=excluded.updated,writer=excluded.writer
      WHERE excluded.revision>boxes.revision AND (boxes.writer IS NULL OR boxes.writer=excluded.writer)`).bind(id,payload,revision,now,user.device,id)
  ])
  return write.meta.changes?reply({ok:true}):reply({},409)
}
export default {
  async fetch(request,env){
    try{return await handle(request,env.DB,origin,env.LIMITER)}
    catch{return reply({},503)}
  }
}
