// Daily, opt-in Web Push. The service worker supplies the text locally.
const origin='https://kitazyka.github.io'
export const publicKey='BBb3qG07KcrfLG4wqjBE9klG3U8AFCqfeM0pg9AdvVB7ZtAp0d9dR-aCcMmjCDP0yOaouKCuiOM1gEcJ8cK3qe0'
const day=86400000
export function nextTime(now,minute){
  const at=Math.floor(now/day)*day+minute*60000
  return at>now?at:at+day
}
export function supported(endpoint){
  if(typeof endpoint!=='string'||endpoint.length>1800)return false
  try{
    const u=new URL(endpoint)
    if(u.protocol!=='https:'||u.port||u.username||u.password||u.hash||u.pathname.length<12)return false
    return (u.hostname==='fcm.googleapis.com'&&/^\/(fcm|wp)\//.test(u.pathname))||
      u.hostname==='web.push.apple.com'||u.hostname==='updates.push.services.mozilla.com'||
      u.hostname.endsWith('.notify.windows.com')
  }catch{return false}
}
const b64=data=>btoa(typeof data==='string'?data:String.fromCharCode(...new Uint8Array(data))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
export async function authorization(key,aud,now){
  const head=b64('{"typ":"JWT","alg":"ES256"}')
  const body=b64(JSON.stringify({aud,exp:Math.floor(now/1000)+3600,sub:origin+'/RepQuest/public/'}))
  const input=head+'.'+body
  const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,new TextEncoder().encode(input))
  return 'vapid t='+input+'.'+b64(sig)+', k='+publicKey
}
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'}
const reply=status=>new Response(null,{status,headers})
export default {
  async fetch(req,env){
    if(req.headers.get('Origin')!==origin||new URL(req.url).pathname!=='/daily')return reply(403)
    if(req.method==='OPTIONS')return reply(204)
    if(req.method!=='POST'||!req.headers.get('Content-Type')?.startsWith('application/json'))return reply(405)
    if(!(await env.LIMIT.limit({key:req.headers.get('CF-Connecting-IP')||'unknown'})).success)return reply(429)
    if(Number(req.headers.get('Content-Length')||Infinity)>2800)return reply(413)
    const {token,endpoint,minute,remove}=await req.json().catch(()=>null)||{}
    if(typeof token!=='string'||!/^([a-f0-9]{64})$/.test(token))return reply(400)
    if(remove){
      await env.DB.prepare('DELETE FROM reminders WHERE token=?').bind(token).run()
    }else{
      if(!supported(endpoint)||!Number.isInteger(minute)||minute<0||minute>=1440)return reply(400)
      const now=Date.now()
      await env.DB.prepare('INSERT OR REPLACE INTO reminders VALUES (?,?,?,?,?)')
        .bind(token,endpoint,minute,nextTime(now,minute),now+day*90).run()
    }
    return reply(204)
  },
  async scheduled(event,env){
    const now=event.scheduledTime
    const {results}=await env.DB.prepare('SELECT * FROM reminders WHERE due<=? ORDER BY due LIMIT 25').bind(now).all()
    if(!results.length)return
    const key=await crypto.subtle.importKey('jwk',JSON.parse(env.VAPID),{name:'ECDSA',namedCurve:'P-256'},false,['sign'])
    const auth=new Map()
    for(const row of results){
      const {token,due,endpoint,expires,minute}=row
      if(expires<now||!supported(endpoint)){
        await env.DB.prepare('DELETE FROM reminders WHERE token=? AND due=?').bind(token,due).run()
        continue
      }
      const next=nextTime(now,minute)
      const claim=await env.DB.prepare('UPDATE reminders SET due=? WHERE token=? AND due=?').bind(next,token,due).run()
      if(!claim.meta.changes||now-due>1800000)continue
      const host=new URL(endpoint).origin
      if(!auth.has(host))auth.set(host,await authorization(key,host,now))
      const res=await fetch(endpoint,{method:'POST',redirect:'error',headers:{Authorization:auth.get(host),TTL:'1800',Urgency:'normal'}}).catch(()=>null)
      if(res?.status===410||res?.status===404)await env.DB.prepare('DELETE FROM reminders WHERE token=? AND due=?').bind(token,next).run()
    }
  }
}
