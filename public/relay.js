// Paired HTTPS requests for networks that don't support a WebRTC data channel.
// Only a path digest goes to the relay. The capability itself stays on the phones.
const utf=new TextEncoder()
export function secret(){
  return Array.from(crypto.getRandomValues(new Uint8Array(26)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('')
}
export async function channel(code){
  const key=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',utf.encode('key/'+code)),'AES-GCM',false,['encrypt','decrypt'])
  async function address(route){
    const hash=await crypto.subtle.digest('SHA-256',utf.encode('route/'+code+'/'+route))
    return 'https://ppng.io/rq-'+Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
  }
  async function post(route,data,signal){
    const iv=crypto.getRandomValues(new Uint8Array(12))
    const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:utf.encode(route)},key,utf.encode(JSON.stringify(data)))
    const body=btoa(String.fromCharCode(...iv,...new Uint8Array(encrypted)))
    const r=await fetch(await address(route),{method:'POST',body,signal,credentials:'omit',referrerPolicy:'no-referrer'})
    if(!r.ok||!(await r.text()).includes('Sent successfully'))throw Error('delivery')
  }
  async function get(route,signal){
    const r=await fetch(await address(route),{cache:'no-store',signal,credentials:'omit',referrerPolicy:'no-referrer'})
    if(!r.ok||Number(r.headers.get('content-length'))>5120)throw Error('receive')
    const body=await r.text()
    if(body.length>5120)throw Error('size')
    const bytes=Uint8Array.from(atob(body),c=>c.charCodeAt(0))
    const decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:utf.encode(route)},key,bytes.slice(12))
    return JSON.parse(new TextDecoder().decode(decoded))
  }
  async function retry(action){
    for(let i=0;;i++){
      try{return await action()}
      catch(e){
        if(i===2||e.name!=='TypeError')throw e
        await new Promise(resolve=>setTimeout(resolve,750*(i+1)))
      }
    }
  }
  return {post:(...args)=>retry(()=>post(...args)),get:(...args)=>retry(()=>get(...args))}
}
export function bridge(code,host,onReady,onMessage,onEnd){
  let pipe,seq=0,next=0,queue=Promise.resolve(),timer,pulse
  const stopSignal=new AbortController(),signal=stopSignal.signal
  const outgoing=host?'a':'b',incoming=host?'b':'a'
  function stop(){
    clearTimeout(timer);clearInterval(pulse)
    stopSignal.abort()
  }
  function fail(){
    if(signal.aborted)return
    stop();onEnd('relay')
  }
  async function retry(action){
    for(let i=0;;i++){
      try{return await action()}
      catch(e){
        if(signal.aborted||i===2||e.name!=='Error')throw e
        await new Promise(resolve=>setTimeout(resolve,750*(i+1)))
      }
    }
  }
  function send(data){
    if(signal.aborted||!pipe)return false
    const route=outgoing+seq++
    queue=queue.then(()=>retry(()=>pipe.post(route,data,signal))).catch(fail)
    return true
  }
  async function listen(){
    pipe=await channel(code)
    if(signal.aborted)return
    timer=setTimeout(fail,host?300000:45000)
    onReady()
    while(!signal.aborted){
      const route=incoming+next
      let message
      try{message=await retry(()=>pipe.get(route,signal))}
      catch(err){
        if(!signal.aborted&&err.name==='TypeError'&&next===0&&host){
          await new Promise(r=>setTimeout(r,2000));continue
        }
        throw err
      }
      if(signal.aborted)return
      next++
      if(!message||typeof message.type!=='string')throw Error('data')
      clearTimeout(timer)
      timer=setTimeout(fail,65000)
      if(!pulse)pulse=setInterval(()=>send({type:'ping'}),16000)
      if(message.type!=='ping')onMessage(message)
      else if(!host&&next===1)send({type:'ping'})
      if(host&&next===1)send({type:'ping'})
    }
  }
  listen().catch(fail)
  return {send,stop}
}
