import {postOffice,queue,recent,startMail,unread,endpoint,signedIn} from './mail.js'

const $=s=>document.querySelector(s)
const stamp=time=>new Date(time).toLocaleString('ru',{dateStyle:'short',timeStyle:'short'})
export function mailbox({myCard,list,persist,show,btn,selected,back,refresh}){
  const status=new Map()
  const current=()=>list().find(r=>r.card.id===selected())
  const office=postOffice({list,persist,myCard,notify(id,text){
    status.set(id,text)
    badge()
    if(!$('#modal').open)return
    if($('#letters')&&id===selected())render()
    else if(($('#mailState')&&id===selected())||$('#enterRoom'))refresh(id)
  }})
  function badge(){
    $('#mailDot').hidden=!list().some(r=>unread(r.mail))
  }
  function controls(r){
    if(!endpoint)return ''
    if(!signedIn())return btn('cloudPanel','Ввести приглашение для почты')
    if(!r.key)return '<p class="note">Для почты один раз встретьтесь в комнате по коду.</p>'
    const action=!r.mail?'Подключить почту':r.mail.erasing?'Проверить удаление':unread(r.mail)?'Почта · новое письмо':'Почта'
    const note=r.mail?status.get(r.card.id)||'Обмен через сервер':'Письма, прогресс и дом доступны, даже если друг вышел из игры.'
    return btn('openPost',action,true)+'<small id="mailState" role="status">'+note+'</small>'
  }
  function update(fn){
    const rows=list(),r=rows.find(item=>item.card.id===selected())
    if(!r||!r.key||fn(r)===false)return false
    return persist(rows)
  }
  function openPost(){
    const row=current()
    if(!row?.key||row.blocked||!signedIn()||!endpoint)return back()
    const toCard=btn('backToFriend','К карточке друга')
    if(!row.mail){
      show('Почта героев','<p>Включите почту на обоих телефонах. Это можно сделать в разное время.</p>'+
        '<p>Игра будет отправлять этому другу вашу карточку с именем, уровнем, экипировкой, характеристиками, волной, башней, домом, питомцем, станками, планом замка и волной обороны, а также письма. Камера и журнал тренировок останутся здесь.</p>'+
        '<p class="note">Телефон шифрует данные до отправки. Сервер видит сетевой адрес, размер и время обмена. Пакет доступен 30 дней с обновления. В нём до 16 последних писем от вас за месяц. Ключ хранится в браузере. Если очистить данные, доступ пропадёт.</p>'+
        btn('enablePost','Включить для этого друга',true)+'<small id="mailWarning" role="alert"></small>'+toCard)
      return
    }
    if(row.mail.erasing){
      show('Отключение почты','<p>Обмен остановлен. Для удаления вашей копии с сервера нужен интернет.</p><small id="mailState" role="status"></small>'+btn('checkPost','Повторить удаление')+toCard)
      $('#mailState').textContent=status.get(selected())||'Удаляем…'
      return
    }
    show('Почта героев','<strong id="penpal"></strong><small id="mailState" role="status"></small>'+
      '<div id="letters" role="log"></div><form class="copyBox" id="compose"><input aria-label="Письмо" placeholder="Написать…" autocomplete="off" maxlength="140" required><button class="primary">Послать</button></form>'+
      '<small id="mailWarning" role="alert"></small><p class="note">До 16 писем от каждого за 30 дней. «На сервере» означает, что друг сможет получить письмо при входе.</p>'+
      btn('checkPost','Проверить почту')+toCard+btn('stopPost','Отключить и удалить'))
    render()
    $('#compose').onsubmit=e=>{
      e.preventDefault()
      const input=$('#compose input')
      if(!input.value.trim())return
      if(!update(r=>r.mail&&!r.mail.erasing?queue(r.mail,input.value):false)){
        $('#mailWarning').textContent='Не удалось сохранить письмо. Проверьте свободное место и очередь отправки.'
        return
      }
      input.value='';$('#mailWarning').textContent=''
      render();checkPost()
    }
    checkPost()
  }
  function render(){
    const row=current(),log=$('#letters')
    if(!log||!row?.mail||row.mail.erasing)return back()
    const m=row.mail
    $('#penpal').textContent=row.card.name
    $('#mailState').textContent=status.get(selected())||'Проверяем почту…'
    const entries=recent([...m.inbox,...m.out.map(n=>({...n,mine:true}))]).sort((a,b)=>a.time-b.time)
    const key=entries.map(n=>n.id+!!n.sent).join()
    if(log.dataset.entries!==key){
      log.dataset.entries=key
      log.replaceChildren()
      if(!entries.length)log.textContent='Здесь появятся ваши письма. Друга можно позвать на босса или поздравить с новым уровнем.'
      for(const entry of entries){
        const bubble=document.createElement('div'),label=document.createElement('small')
        bubble.className=entry.mine?'outgoing':'incoming'
        bubble.textContent=entry.text
        label.textContent=stamp(entry.time)+(entry.mine?entry.sent?' · На сервере':' · В очереди':'')
        bubble.append(label);log.append(bubble)
      }
      log.scrollTop=log.scrollHeight
    }
    if(unread(m)&&!document.hidden){
      update(r=>{r.mail.seen=m.inbox.at(-1).id})
      badge()
    }
  }
  function checkPost(){
    if($('#mailState'))$('#mailState').textContent='Связываемся с сервером…'
    office.run(selected())
  }
  function enablePost(){
    if(!crypto.subtle||!window.isSecureContext){$('#mailWarning').textContent='Откройте игру по HTTPS.';return}
    if(!update(r=>{r.mail??=startMail(myCard().id)})){
      $('#mailWarning').textContent='Не удалось сохранить настройки на телефоне.'
      return
    }
    openPost()
  }
  function stopPost(){
    if(current()?.mail?.erasing)return openPost()
    show('Отключить почту?','<p>Удалим переписку на этом устройстве, включая очередь, и вашу отправку на сервере. Уже полученные другом копии останутся у него. Чтобы удалить его отправку, друг должен отключить почту у себя.</p>'+
      btn('erasePost','Отключить и удалить',true)+btn('openPost','Отмена'))
  }
  function erasePost(){
    if(update(r=>{if(!r.mail)return false;r.mail.erasing=true})){
      openPost();checkPost()
    }
  }
  let timer
  function sync(){
    clearTimeout(timer);timer=null
    if(endpoint&&signedIn()&&navigator.onLine&&crypto.subtle)office.sync()
  }
  function changed(){
    if(!timer&&endpoint&&list().some(r=>r.mail))timer=setTimeout(sync,3500)
  }
  setInterval(()=>{
    if(!document.hidden&&$('#modal').open&&($('#letters')||$('#enterRoom')||$('#mailState')))sync()
  },30000)
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer)sync()})
  window.addEventListener('storage',e=>{if(e.key==='rq-friends')badge()})
  window.addEventListener('pagehide',()=>{if(timer)sync()})
  badge()
  return {sync,changed,badge,controls,stopPost,actions:{openPost,enablePost,checkPost,stopPost,erasePost}}
}
