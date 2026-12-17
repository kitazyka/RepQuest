import {readCard} from './friends.js'

const cloud='https://repquest-mail.repquest.workers.dev/v1/mail'
export const endpoint=globalThis.location?.hostname.endsWith('.github.io')?cloud:'/v1/mail'
const enc=new TextEncoder()
const day=86400000
export const recent=(notes,now=Date.now())=>notes.filter(m=>m.time>now-30*day)
const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('')
const digest=text=>crypto.subtle.digest('SHA-256',enc.encode(text))
export const hash=async text=>hex(await digest(text))
const validNote=m=>m&&typeof m.id==='string'&&/^[a-f0-9]{24}$/.test(m.id)&&
  typeof m.text==='string'&&m.text.trim()&&m.text.length<=140&&Number.isSafeInteger(m.time)&&m.time>0

export function startMail(owner){
  return {owner,out:[],inbox:[],seen:'',revision:0,received:0,sentAt:0,lastCard:''}
}
export function queue(mail,text,now=Date.now()){
  text=text.trim()
  mail.out=recent(mail.out,now)
  const pending=mail.out.filter(m=>!m.sent)
  if(!text||text.length>140||pending.length>=16)return false
  mail.out=[...mail.out,{text,id:hex(crypto.getRandomValues(new Uint8Array(12))),time:now}].slice(-16)
  return true
}
export const unread=m=>!!m?.inbox?.length&&m.inbox.at(-1).time>Date.now()-30*day&&m.inbox.at(-1).id!==m.seen

// The code shared after a confirmed meeting never travels to the storage service.
// Separate encryption keys, write and read capabilities for each direction.
export async function envelope(secret,from,to){
  if(!/^[A-Z2-9]{26}$/.test(secret)||from===to)throw Error('pair')
  const context='RepQuest/mail/v1/'+from+'/'+to+'/'+secret
  const write=await hash('write/'+context),read=await hash(write)
  const key=await crypto.subtle.importKey('raw',await digest('key/'+context),'AES-GCM',false,['encrypt','decrypt'])
  const params=(iv,revision)=>({name:'AES-GCM',iv,additionalData:enc.encode(read+'/'+revision)})
  return {
    get:{op:'get',token:read},erase:{op:'erase',token:write},
    async put(card,notes,revision){
      const iv=crypto.getRandomValues(new Uint8Array(12))
      const data=enc.encode(JSON.stringify({card:readCard(card),notes:notes.map(({text,id,time})=>({text,id,time}))}))
      const bytes=await crypto.subtle.encrypt(params(iv,revision),key,data)
      return {op:'put',token:write,revision,payload:btoa(String.fromCharCode(...iv,...new Uint8Array(bytes)))}
    },
    async open(box){
      if(!Number.isSafeInteger(box?.revision)||box.revision<1||!Number.isSafeInteger(box.updated)||
         typeof box.payload!=='string'||box.payload.length>24576)throw Error('format')
      const bytes=Uint8Array.from(atob(box.payload),c=>c.charCodeAt(0))
      const data=await crypto.subtle.decrypt(params(bytes.slice(0,12),box.revision),key,bytes.slice(12))
      const packet=JSON.parse(new TextDecoder().decode(data))
      const card=readCard(packet.card),notes=packet.notes
      if(card?.id!==from||!Array.isArray(notes)||notes.length>16||!notes.every(validNote))throw Error('format')
      return {card,notes:notes.map(({text,id,time})=>({text,id,time}))}
    }
  }
}

export const signedIn=()=>!!localStorage.getItem('rq-access')
export async function request(packet){
  if(!endpoint)throw Error('disabled')
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000)
  try{
    const access=packet.access||localStorage.getItem('rq-access')
    if(!access)throw Error('access')
    const res=await fetch(endpoint,{method:'POST',body:JSON.stringify({...packet,access}),signal:ctrl.signal,
      cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true})
    if(res.status===403)throw Error('access')
    if(res.status===429)throw Error('limit')
    if(res.status===409)throw Error('conflict')
    if(!res.ok)throw Error('server')
    const data=await res.json()
    if(packet.op==='get'?!Object.hasOwn(data,'box'):data.ok!==true)throw Error('response')
    return data
  }finally{clearTimeout(timer)}
}

// Commit each network result against the current row. A new friend with the same
// guest number, a deleted contact, or a disabled mailbox must not inherit it.
export function postOffice({list,persist,myCard,notify,send=request}){
  const active=new Map()
  const pair=r=>r.pair||r.key
  const enabled=(r,owner)=>r?.mail?.owner===owner&&!!r.key
  function change(row,fn){
    const rows=list(),current=rows.find(r=>r.card.id===row.card.id)
    if(!enabled(current,row.mail.owner)||pair(current)!==pair(row))return false
    fn(current.mail,current)
    if(!persist(rows))throw Error('storage')
    return true
  }
  async function exchange(row,card){
    const id=row.card.id,secret=pair(row),now=Date.now(),snapshot=JSON.stringify(card)
    const m=row.mail
    if(m.erasing){
      await send((await envelope(secret,card.id,id)).erase)
      change(row,(_,r)=>{delete r.mail})
      return 'Почта отключена. Ваша отправка удалена с сервера.'
    }
    if(m.inbox.length!==recent(m.inbox,now).length)change(row,current=>{current.inbox=recent(current.inbox,now)})
    const notes=recent(m.out,now)
    if(m.lastCard!==snapshot||notes.some(n=>!n.sent)||now-m.sentAt>=day||notes.length!==m.out.length){
      const box=await envelope(secret,card.id,id)
      let rev
      if(!change(row,current=>{
        if(!current.erasing)rev=current.revision=Math.max(now,current.revision+1)
      })||!rev)return
      await send(await box.put(card,notes,rev))
      if(!change(row,current=>{
        if(current.revision!==rev)return
        current.lastCard=snapshot;current.sentAt=now
        current.out=recent(current.out,now)
        for(const n of current.out)if(notes.some(v=>v.id===n.id))n.sent=true
      }))return
    }
    const pipe=await envelope(secret,id,card.id)
    const {box}=await send(pipe.get)
    if(!box)return 'Ваша карточка в облаке. Ждём, когда друг включит почту и выйдет на связь.'
    if(!Number.isSafeInteger(box.revision))throw Error('format')
    if(box.revision>m.received){
      const {card:incoming,notes}=await pipe.open(box)
      change(row,(current,r)=>{
        if(box.revision<=current.received||current.erasing)return
        current.inbox=recent(notes,now)
        current.received=box.revision
        if(box.updated>=r.time){r.card=incoming;r.time=box.updated}
      })
    }
    return 'Проверено в '+new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})
  }
  async function run(id){
    const row=list().find(r=>r.card.id===id)
    if(!row?.mail)return
    const card=myCard()
    if(!enabled(row,card.id))return
    const running=active.get(id)
    if(running){running.again=true;return running.promise}
    const job={}
    active.set(id,job)
    job.promise=(async()=>{
      try{
        const message=await exchange(row,card)
        if(message)notify(id,message)
      }catch(err){
        if(err.message==='access')notify(id,'В разделе «Друзья» введите приглашение.')
        else if(err.message==='limit')notify(id,'Лимит запросов. Попробуйте позже.')
        else if(err.message==='conflict')notify(id,'Ящик занят или сервер заполнен. Проверьте подключение.')
        else notify(id,err.message==='storage'?'Нет места на устройстве.':'Нет связи с почтой. Повторим при подключении или по кнопке.')
      }finally{
        active.delete(id)
        if(job.again)await run(id)
      }
    })()
    return job.promise
  }
  function sync(){
    const ids=list().filter(r=>r.mail).map(r=>r.card.id)
    return Promise.all(ids.map(run))
  }
  return {run,sync}
}
