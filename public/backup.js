import {validRealm} from './realm.js'
import {validTrail} from './trails.js'
import {validSky} from './starlight.js'
import {validSchool} from './learning.js'
import {validDungeon} from './dungeon.js'
import {secret} from './relay.js'
import {heroCard} from './friends.js'
import {ensureGear,items} from './battle.js'
import {prepare,chapters} from './campaign.js'

const enc=new TextEncoder()
const tag=enc.encode('RepQuest/guest/v1')
const max=5*1024*1024
async function keyFor(code){
  const clean=code.toUpperCase().replace(/[\s-]/g,'')
  if(!/^[A-HJ-NP-Z2-9]{26}$/.test(clean))throw Error('code')
  const raw=await crypto.subtle.digest('SHA-256',enc.encode('backup/'+clean))
  return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])
}
const natural=n=>Number.isSafeInteger(n)&&n>=0
const ids=(a,max)=>Array.isArray(a)&&a.every(n=>natural(n)&&n<max)
function checked(data){
  const p=data?.profile
  if(!p||typeof data.guestId!=='string'||!ids(p.totals,1e8)||p.totals.length<4||p.totals.length>10||
     !ids(p.weekly,1e8)||p.weekly.length<4||p.weekly.length>10||!ids(p.inventory,7)||!ids(p.claimed,4)||p.weekStudy&&(!ids(p.weekStudy,1e8)||p.weekStudy.length!==4)||
     !Array.isArray(p.history)||!p.history.every(r=>natural(r?.i)&&r.i<10&&natural(r.session)&&natural(r.count)))throw Error('profile')
  ensureGear(p);prepare(p)
  if(!validRealm(p.realm)||!validTrail(p.trail)||!validSky(p)||!validSchool(p.school)||!validDungeon(p.dungeon)||!ids(p.gear,items.length)||!ids(p.furniture,32)||!ids(p.runes,6)||!ids(p.gadgets,10)||
    !ids(p.story,2)||p.story.length>chapters.length||!p.words||typeof p.words!=='object'||
    ![p.plans,p.potions,p.chests,p.coins,p.shards,p.cleared,p.kneeling??0,p.stars??0].every(natural)||
    !heroCard(p,data.guestId)||p.exam)throw Error('profile')
  if(p.study&&(!ids(p.study.points,1e8)||p.study.points.length!==4||!ids(p.study.recent,80)||!natural(p.study.today)))throw Error('study')
  for(const key of ['charm','theme','station','pet']){
    if(!ids(p[key+'s']||[],key==='theme'?12:6)||p[key]!=null&&!p[key+'s']?.includes(p[key]))throw Error('collection')
  }
  if(p.mine){
    const m=p.mine,j=m.job
    if(![m.done,m.jobs,m.total].every(natural)||!ids(m.types,7)||!Array.isArray(m.paid)||
       j&&(!ids([j.index],7)||!ids([j.tier],3)||!natural(j.count)||!natural(j.goal)))throw Error('mine')
  }
  return data
}
export async function seal(data,code){
  const bytes=enc.encode(JSON.stringify(checked(data)))
  if(bytes.length>max-28)throw Error('size')
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:tag},await keyFor(code),bytes)
  const file=new Uint8Array(12+encrypted.byteLength)
  file.set(iv);file.set(new Uint8Array(encrypted),12)
  return file
}
export async function unseal(bytes,code){
  if(bytes.length>max||bytes.length<29)throw Error('size')
  const raw=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12),additionalData:tag},await keyFor(code),bytes.slice(12))
  const data=JSON.parse(new TextDecoder().decode(raw),(k,v)=>{
    if(['__proto__','prototype','constructor'].includes(k)||typeof v==='string'&&k!=='name'&&/[<>"'&]/.test(v))throw Error('format')
    return v
  })
  return checked(data)
}

const $=s=>document.querySelector(s)
export function backups(show,profileKey,save){
  const back='<button class="secondary" data-act="backups">К резервным копиям</button>'
  function menu(){
    show('Резервная копия','<p>Сохраните героя, тренировки, дом и инвентарь в зашифрованном файле. Для восстановления нужен файл и его код.</p><p class="note">Храните код отдельно. Друзья, ключи сервера и переписка остаются на устройстве. После переноса на новый телефон потребуется новое приглашение.</p>'+
      '<button class="primary" data-act="exportGuest">Создать копию</button><button class="secondary" data-act="importGuest">Восстановить из файла</button><p role="status" id="backupHint"></p>')
  }
  async function exportGuest(){
    const hint=$('#backupHint')
    try{
      save()
      const code=secret(),data=JSON.parse(localStorage.getItem(profileKey)),file=await seal(data,code)
      if(!hint.isConnected||!$('#modal').open)return
      show('Код восстановления','<p>Запишите этот код отдельно от файла. После закрытия окна посмотреть его снова нельзя.</p><input aria-label="Код восстановления" id="restoreKey" readonly><button class="secondary" id="copyKey">Копировать код</button><button class="primary" id="downloadGuest">Скачать файл героя</button>'+back)
      const input=$('#restoreKey')
      input.value=code.match(/.{1,5}/g).join('-')
      $('#copyKey').onclick=async e=>{
        const b=e.currentTarget
        input.select()
        try{await navigator.clipboard.writeText(input.value);b.textContent='Скопировано'}catch{b.textContent='Скопируйте выделенный код'}
      }
      $('#downloadGuest').onclick=()=>{
        const a=document.createElement('a')
        a.href=URL.createObjectURL(new Blob([file],{type:'application/octet-stream'}))
        a.download='RepQuest-'+data.guestId+'-'+Date.now()+'.rqsave'
        document.body.append(a);a.click();a.remove()
        setTimeout(()=>URL.revokeObjectURL(a.href),60000)
      }
    }catch{hint.textContent='Не удалось создать копию. Проверьте сохранение и подключение по HTTPS.'}
  }
  function importGuest(){
    show('Восстановить героя','<p>Выберите свою копию .rqsave и введите её код. Сначала покажем героя для проверки.</p><form id="restoreForm"><input type="file" aria-label="Файл героя" required><input type="password" placeholder="Код восстановления" autocomplete="off" maxlength="64" required><button class="primary">Проверить копию</button></form><p id="backupHint" role="status"></p>'+back)
    const form=$('#restoreForm'),hint=$('#backupHint')
    form.onsubmit=async e=>{
      e.preventDefault()
      try{
        const file=form.elements[0].files[0]
        if(file.size>max)throw Error()
        const data=await unseal(new Uint8Array(await file.arrayBuffer()),form.elements[1].value)
        if(!form.isConnected||!$('#modal').open)return
        const current=JSON.parse(localStorage.getItem(profileKey))
        if(current?.guestId!==data.guestId&&JSON.parse(localStorage.getItem('rq-friends')||'[]').length){
          hint.textContent='На устройстве есть друзья другого героя. Чтобы не смешивать профили, восстановите копию в отдельном браузере.'
          return
        }
        show('Заменить текущего героя?','<strong id="incomingGuest"></strong><p>Волна '+data.profile.wave+' · '+data.profile.coins+' монет</p><p>Текущий прогресс заменится данными из файла. Перед заменой сохраните копию своего героя.</p><button class="primary" id="applyRestore">Заменить и перезапустить</button><p id="restoreError"></p>'+back)
        $('#incomingGuest').textContent=data.profile.name+' · '+data.guestId
        $('#applyRestore').onclick=()=>{
          try{localStorage.setItem(profileKey,JSON.stringify(data));location.reload()}
          catch{$('#restoreError').textContent='Не хватает места для сохранения.'}
        }
      }catch{hint.textContent='Неверный код или повреждённая копия. Текущий герой сохранён.'}
    }
  }
  return {backups:menu,exportGuest,importGuest}
}
