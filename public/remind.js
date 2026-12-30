const url='https://repquest-reminders.repquest.workers.dev/daily'
const key='BBb3qG07KcrfLG4wqjBE9klG3U8AFCqfeM0pg9AdvVB7ZtAp0d9dR-aCcMmjCDP0yOaouKCuiOM1gEcJ8cK3qe0'
const available=()=>window.isSecureContext&&'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window
export function support(){
  if(!available())return 'Для напоминаний нужен браузер с Web Push. На iPhone добавь игру на экран «Домой» и открой оттуда.'
  if(Notification.permission==='denied')return 'Уведомления отключены в настройках браузера. Разреши их для этого сайта.'
  return ''
}
async function post(data){
  const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(12000)})
  if(!res.ok)throw Error('Не удалось сохранить расписание. Проверь подключение.')
}
export async function schedule(old,time){
  if(time&&support())throw Error(support())
  if(!time){
    if(old)await post({token:old.token,remove:true})
    if(available()){
      const sub=await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription()
      await sub?.unsubscribe().catch(()=>{})
    }
    return null
  }
  if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('Выбери время.')
  if(Notification.permission!=='granted'&&await Notification.requestPermission()!=='granted')throw Error('Уведомления не разрешены.')
  const reg=await navigator.serviceWorker.getRegistration()
  if(!reg?.active)throw Error('Игра ещё устанавливается. Попробуй через минуту.')
  const current=await reg.pushManager.getSubscription()
  const sub=current||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')),a=>a.charCodeAt(0))})
  const [h,m]=time.split(':').map(Number),offset=new Date().getTimezoneOffset()
  const token=old?.token||Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join('')
  try{await post({token,endpoint:sub.endpoint,minute:(h*60+m+offset+1440)%1440})}
  catch(e){if(!current)await sub.unsubscribe().catch(()=>{});throw e}
  return {token,time,offset,synced:Date.now()}
}
