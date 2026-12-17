let room,timeout
export async function call(action,body={}){
  const r=await fetch('/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,action}),signal:AbortSignal.timeout(6000)})
  if(!r.ok)throw Error(String(r.status))
  return r.json()
}
export function leave(){
  clearTimeout(timeout)
  if(room)call('close',room).catch(()=>{})
  room=null
}
export async function connect(id,snapshot,onView,onLost){
  leave()
  const writer=Boolean(id)
  const credentials=writer?{id,...await call('join',{id})}:await call('new')
  room=credentials
  let failures=0
  async function poll(){
    if(room!==credentials)return
    try{
      const answer=writer?await call('send',{...credentials,data:snapshot()}):await call('view',credentials)
      if(room!==credentials)return
      if(!writer&&answer.data)onView(answer.data)
      failures=0
    }catch(error){
      if(room!==credentials)return
      if(error.message==='410'||++failures>=3){room=null;onLost();return}
    }
    timeout=setTimeout(poll,writer?410:460)
  }
  poll()
  return credentials
}
export function validSnapshot(d){
  return d&&Number.isInteger(d.skin)&&d.skin>=0&&d.skin<7&&Array.isArray(d.totals)&&d.totals.length===4&&
    d.totals.every(n=>Number.isSafeInteger(n)&&n>=0&&n<1e8)&&typeof d.name==='string'&&d.name.length<=30&&
    typeof d.hint==='string'&&d.hint.length<120&&Number.isInteger(d.index)&&d.index>=0&&d.index<4&&
    Number.isInteger(d.count)&&Number.isInteger(d.weekCount)&&typeof d.running==='boolean'
}
