import {request,endpoint,signedIn,hash} from './mail.js'
import {secret} from './relay.js'

const $=s=>document.querySelector(s)
function trouble(err){
  return ({access:'Нет доступа. Проверьте код приглашения и срок действия.',limit:'Лимит запросов. Попробуйте позже.',conflict:'Нет свободных приглашений.'})[err.message]||'Проверьте интернет и доступ к хранилищу браузера.'
}
export function accessPanel(show,btn,sync){
  const back=btn('friends','К друзьям')
  function joinCloud(){
    show('Вход по приглашению','<p>Введите одноразовый код владельца сервера. Сохранение героя останется на телефоне. Обмен с каждым другом включается отдельно.</p>'+
      '<form id="grant"><input aria-label="Приглашение" placeholder="Код из 26 знаков" maxlength="64" required autocomplete="off" spellcheck="false"><button class="primary">Подключить устройство</button></form><p id="accessNote" role="status"></p>'+back)
    const form=$('#grant')
    form.onsubmit=async e=>{
      e.preventDefault()
      const invite=form.querySelector('input').value.replace(/[\s-]/g,'').toUpperCase()
      const label=$('#accessNote'),submit=form.querySelector('button')
      if(!/^[A-HJ-NP-Z2-9]{26}$/.test(invite)){label.textContent='Нужно 26 знаков из приглашения.';return}
      submit.disabled=true
      try{
        const access=localStorage.getItem('rq-pending')||await hash(secret()+secret())
        localStorage.setItem('rq-pending',access)
        await request({op:'join',invite,access})
        localStorage.setItem('rq-access',access)
        localStorage.removeItem('rq-pending')
        sync()
        if(form.isConnected&&$('#modal').open)cloudPanel()
      }catch(err){label.textContent=trouble(err)}
      finally{submit.disabled=false}
    }
  }
  async function cloudPanel(){
    if(!endpoint)return
    if(!signedIn())return joinCloud()
    show('Сервер RepQuest','<p id="cloudUsage" role="status">Проверяем подключение…</p><div id="issue"></div>'+back)
    const usage=$('#cloudUsage'),issue=$('#issue')
    try{
      const data=await request({op:'usage'})
      if(!Number.isInteger(data.requests))throw Error()
      usage.textContent=(data.owner?'Вы владелец. ':'Устройство подключено. ')+'За сегодня сервер принял '+data.requests.toLocaleString('ru')+' из 20 000 запросов с авторизацией.'
      issue.innerHTML='<progress aria-label="Использование сервера" max="20000" value="'+data.requests+'"></progress><p class="note">Общий лимит игры на все устройства. Сброс в '+new Date((data.day+1)*86400000).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})+' по вашему времени. Расход Cloudflare может отличаться.</p>'
      if(data.owner)issue.insertAdjacentHTML('beforeend',btn('makeInvite','Пригласить игрока',true)+'<div id="inviteCode"></div>')
    }catch(err){
      usage.textContent=trouble(err)
      if(err.message==='access')issue.innerHTML=btn('joinCloud','Новое приглашение')
    }
  }
  async function makeInvite(){
    const el=$('#inviteCode'),button=$('[data-act=makeInvite]')
    button.disabled=true
    try{
      const invite=secret()
      await request({op:'invite',digest:await hash(invite)})
      el.innerHTML='<p>На другом телефоне откройте «Друзья», затем «Ввести приглашение». Код для одного устройства действует 24 часа.</p><input aria-label="Код приглашения" readonly><button class="secondary">Копировать код</button>'
      const input=el.querySelector('input')
      input.value=invite.match(/.{1,5}/g).join('-')
      el.querySelector('button').onclick=async e=>{
        const b=e.currentTarget
        input.select()
        try{await navigator.clipboard.writeText(input.value);b.textContent='Скопировано'}catch{b.textContent='Скопируйте выделенный код'}
      }
    }catch(err){el.textContent=trouble(err);button.disabled=false}
  }
  return {link:()=>endpoint?btn('cloudPanel',signedIn()?'Сервер · расход и доступ':'Ввести приглашение'):'',actions:{cloudPanel,joinCloud,makeInvite}}
}
