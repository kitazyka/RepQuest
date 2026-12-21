import {unpack} from './realm.js'
import {visitLand} from './kingdom.js'
import {cast} from './starlight.js'
import {vaultView,vaultBanner,paintGate,resetLabel} from './vault.js'
import {checkpoint,record,floors} from './dungeon.js'
import {accessPanel} from './access.js'
import {mailbox} from './post.js'
import {unread} from './mail.js'
import {visit} from './village.js'
import {runes} from './estate.js'
import {secret,bridge,channel} from './relay.js'
import {readCard,encodeCard,decodeCard,roomKey,room,raidCoins} from './friends.js'
import {items,equipment,stock,teamFight,teamStep,build} from './battle.js'
import {names,colors} from './engine.js'
import {animate,dressed,pixel} from './art.js'

const $=s=>document.querySelector(s)
const btn=(action,text,main=false)=>'<button class="'+(main?'primary':'secondary')+'" data-act="'+action+'">'+text+'</button>'
const date=()=>new Date().toLocaleDateString('sv-SE')
const titles={raid:'На босса',duel:'Дуэль',vault:'Склеп двух клятв'}
const modes=Object.keys(titles)
const chat='<div id="chatLog" aria-live="polite"></div><form class="copyBox" id="chat"><input aria-label="Сообщение" maxlength="140" placeholder="Написать другу…" required><button class="secondary">Отправить</button></form>'
const back=btn('friends','← К друзьям')
const privacy='<p class="note">Основной канал — ppng.io. Карточка и сообщения шифруются на телефоне. Запасной — PeerJS с прямым соединением. Сервис подключения и при прямой связи второй игрок могут видеть ваш IP. По коду передаётся карточка героя с именем, уровнем, волной, характеристиками, снаряжением, руной, питомцем, звёздным обликом и обстановкой обеих комнат, планом замка и волной обороны. Камера и история тренировок остаются на устройстве.</p>'
function list(){
  try{
    const rows=JSON.parse(localStorage.getItem('rq-friends')||'[]')
    return rows.filter(r=>readCard(r.card)&&Number.isFinite(r.time)).map(r=>({...r,card:readCard(r.card)}))
  }catch{return []}
}
function persist(rows){
  try{localStorage.setItem('rq-friends',JSON.stringify(rows));return true}catch{return false}
}
async function proof(id,nonce,side){
  const key=list().find(r=>r.card.id===id)?.key
  if(!key||!crypto.subtle)return ''
  const bytes=new TextEncoder()
  const mac=await crypto.subtle.importKey('raw',bytes.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign'])
  const tag=await crypto.subtle.sign('HMAC',mac,bytes.encode(side+'/'+nonce))
  return btoa(String.fromCharCode(...new Uint8Array(tag)))
}
function remember(card,key,verified=false){
  const rows=list(),old=rows.find(r=>r.card.id===card.id)
  if(old?.blocked)return false
  const trusted=!key||key===old?.key||verified
  if(old?.mail&&(!trusted||(!key&&!verified)))return false
  const pair=trusted?(old?.pair||old?.key||key):key
  return persist([{card,time:Date.now(),auto:old?.auto&&trusted,key:key||old?.key,pair,mail:trusted?old?.mail:undefined},...rows.filter(r=>r.card.id!==card.id)])
}
export function social(getProfile,myCard,show,save){
  let syncKey,verified=false,expected='',notes=[],link,host,me,other,phase='',mine,theirs,finished,offline,selected,nextMode
  let showing=[],vault=null,canEnter=false
  const returnToCard=()=>saved(list().findIndex(r=>r.card.id===selected))
  const cloud=accessPanel(show,btn,()=>sync())
  const blocked=id=>list().some(r=>r.card.id===id&&r.blocked)
  const post=mailbox({list,persist,myCard,btn,show,selected:()=>selected,back:returnToCard,refresh(id){
    if($('#enterRoom')){
      const i=showing.indexOf(id),row=list().find(r=>r.card.id===id)
      if(i>=0&&row)drawFriend(document.querySelectorAll('.friendRow')[i],row)
    }else{
      const scroll=$('#modal').scrollTop
      returnToCard()
      $('#modal').scrollTop=scroll
    }
  }})
  function drawFriend(el,row){
    const card=row.card
    el.querySelector('b').textContent=card.name+(row.blocked?' · Заблокирован':unread(row.mail)?' · Новое письмо':'')
    el.querySelector('small').textContent='Ур. '+card.level+' · Волна '+card.wave+' · Башня '+(card.floor||0)+'/30 · '+new Date(row.time).toLocaleString('ru',{dateStyle:'short',timeStyle:'short'})
    pixel(el.querySelector('canvas'),'avatar',card.skin,equipment(card))
  }
  function leave(){
    vault?.stop();vault=null;canEnter=false
    link?.stop();link=null;phase=''
  }
  function friends(note=''){
    leave()
    const rows=list()
    showing=rows.map(r=>r.card.id)
    show('Друзья',(note?'<p class="warning">'+note+'</p>':'')+
      '<div class="together"><canvas id="ally"></canvas><div><strong>Вдвоём в бой</strong><small>Склеп двух клятв · 5 этажей для двух друзей. Создайте комнату или введите код друга.</small></div></div>'+
      btn('createRoom','Создать комнату',true)+btn('directRoom','Запасной способ · PeerJS')+
      '<form id="enterRoom"><input placeholder="Код комнаты" aria-label="Код комнаты" maxlength="64" required autocomplete="off" spellcheck="false"><button class="secondary">Войти</button></form><small id="roomError" role="status"></small>'+
      btn('vaultGuide','Совместный данж · '+record(getProfile()).paid+'/5 наград')+
      cloud.link()+'<h3>Мои друзья · '+rows.length+'</h3>'+
      (rows.length?rows.map((r,i)=>'<button class="friendRow" data-act="friend" data-id="'+i+'"><canvas></canvas><span class="grow"><b></b><small></small></span>›</button>').join(''):
        '<p class="note">После первой встречи здесь появится карточка друга. Откройте её, чтобы настроить обмен.</p>')+
      btn('cardCode','Обмен карточками без подключения')+privacy)
    const p=getProfile()
    dressed($('#ally'),p.skin,equipment(p))
    document.querySelectorAll('.friendRow').forEach((el,i)=>drawFriend(el,rows[i]))
    $('#enterRoom input').autocapitalize='characters'
    $('#enterRoom').onsubmit=e=>{
      e.preventDefault()
      const key=$('#enterRoom input').value.toUpperCase().replace(/[\s-]/g,'')
      if(!/^[A-HJ-NP-Z2-9]{10}$/.test(key)&&!/^[A-HJ-NP-Z2-9]{26}$/.test(key)){$('#roomError').textContent='Вставьте код целиком. В основном коде 26 знаков, в запасном 10.';return}
      connect(key,false)
    }
  }
  function vaultGuide(){
    show(titles.vault,vaultBanner()+'<h3>Пять этажей для двоих</h3><p>Создайте комнату и передайте код другу. Примите запрос, затем оба выберите «Склеп двух клятв». Сохранённая копия героя войти не может.</p>'+
      '<p>Каждый страж возвращается после первой победы. Пока бой на паузе, выберите усиление друг для друга. Искра поднимет павшего героя.</p>'+
      '<p class="gold">За весь поход · 107 монет, 9 чертежей и сундук</p><p class="note">Прогресс сохраняется для каждой пары. Награду за этаж можно забрать один раз в неделю. Обновление · '+resetLabel()+'.</p>'+
      btn('createRoom','Создать комнату',true)+back)
    paintGate()
  }
  function profile(title,card,extra){
    const s=build(card,card.stats)
    const pair=[cast[card.look?.hero],cast[card.look?.pet]].filter(Boolean)
    show(title,'<div class="loadout"><canvas id="paper"></canvas><div><strong id="allyName"></strong><br>Ур. '+card.level+' · Волна '+card.wave+
      '<br>Башня '+(card.floor||0)+'/30<br>HP '+s.hp+' · Урон '+s.damage+'<br>Гость '+card.id+'</div></div>'+
      pair.map(it=>'<p class="note"><strong>'+it.name+'</strong> · '+it.effect+'</p>').join('')+
      '<div class="miniStats">'+card.stats.map((v,i)=>'<span style="color:'+colors[i]+'">'+names[i]+' <b>'+v.toLocaleString('ru')+'</b></span>').join('')+'</div>'+
      '<p class="note">'+[...Object.values(card.worn).filter(id=>id!==null).map(id=>'<span style="color:'+items[id].color+'">'+items[id].grade+' · '+items[id].name+'</span>'),...card.perks.map(id=>stock[id][0]),...(runes[card.rune]?[runes[card.rune][0]]:[])].join(' / ')+'</p>'+extra)
    $('#allyName').textContent=card.name
    dressed($('#paper'),card.skin,equipment(card))
  }
  function saved(i){
    const row=list()[i]
    if(!row)return friends()
    selected=row.card.id;other=row.card;me=myCard();offline=true
    if(row.blocked){
      show('Игрок заблокирован','<p>Гость '+other.id+' не может присоединиться к вам с этим номером. Обмен карточками и письмами остановлен.</p>'+
        (row.mail?'<p id="mailState">Удаление отправки ожидает подключения.</p>'+btn('retryErase','Повторить удаление'):'')+btn('unblockFriend','Разблокировать')+back)
      return
    }
    profile('Карточка друга',other,'<p class="note">Сохранено '+new Date(row.time).toLocaleString('ru')+'. Тренировка с копией героя проходит без наград. Для игры вдвоём создайте комнату.</p><p class="gold">Склеп вместе · '+checkpoint(getProfile(),other.id)+'/'+floors.length+'</p>'+
      (other.land?btn('visitLand','Владения · '+other.land[3]+' волн'):'')+(other.house?btn('visit','В гости к герою'):'')+post.controls(row)+
      (row.key?(row.auto?btn('syncNow','Обновить сейчас')+'<small id="syncState" role="status"></small>':'')+btn('syncFriend',row.auto?'Отключить автообмен':'Включить автообмен')+'<p class="note">При включении у обоих игра при запуске и открытии «Друзей» ищет второй телефон через ppng.io до 75 секунд и обменивается карточками. Оба должны быть в игре. Прежняя карточка доступна без сети.</p>':'')+choices()+btn('createRoom','Создать комнату')+btn('forget','Убрать из друзей')+btn('blockFriend','Заблокировать')+back)
    if(row.auto)reportSync(row.card.id,jobs.has(row.key)?'Ищем друга…':status.get(row.card.id)||'')
  }
  function copy(){
    const input=$('#share')
    input.select()
    const done=()=>{if($('#copyNote'))$('#copyNote').textContent='Скопировано'}
    const manual=()=>{if($('#copyNote'))$('#copyNote').textContent='Скопируйте выделенный код'}
    if(navigator.clipboard)navigator.clipboard.writeText(input.value).then(done,manual)
    else manual()
  }
  function codeBox(){
    return '<div class="copyBox"><input id="share" aria-label="Код для друга" readonly><button data-act="copyCode" class="secondary">Копировать</button></div><small id="copyNote" role="status"></small>'
  }
  function cards(){
    show('Обмен карточками','<p>Передайте другу код своего героя. В нём есть имя, номер гостя, уровень, волна, характеристики и снаряжение, а также руна, питомец и обстановка обеих комнат, план замка и волна обороны. Код можно прочитать и переслать.</p>'+codeBox()+
      '<input id="incoming" placeholder="Вставьте карточку друга RQ1-…" maxlength="1160" aria-label="Карточка друга"><small id="roomError" role="status"></small>'+btn('previewCard','Посмотреть героя',true)+back)
    $('#share').value=encodeCard(myCard())
  }
  function preview(){
    other=decodeCard($('#incoming').value.trim())
    if(!other||other.id===myCard().id){$('#roomError').textContent='Нужна корректная карточка другого героя.';return}
    if(blocked(other.id))return friends('Этот номер гостя заблокирован.')
    profile('Герой друга',other,btn('storeCard','Сохранить карточку',true)+back)
  }
  function end(reason){
    link=null
    if(phase==='vault')return friends('Связь с другом потеряна. Создайте комнату заново. Поход продолжится с последнего общего этажа.')
    if(phase==='battle'||phase==='result'){
      if($('#sessionNote'))$('#sessionNote').textContent='Соединение закрыто. Для нового боя создайте комнату.'
      if($('#again'))$('#again').hidden=true
    }else friends(reason==='peer-unavailable'?'Комната не найдена. Проверьте код и версию 2.4 на обоих устройствах.':reason==='relay'?'Канал HTTPS недоступен или время ожидания вышло. Создайте запасную комнату PeerJS.':'Связь прервалась или комната недоступна. Проверьте код и интернет. Создайте обычную комнату или обменяйтесь карточками.')
  }
  function connect(key,isHost){
    leave();verified=false;expected='';syncKey=null;notes=[];offline=false;me=myCard();host=isHost;other=null;phase='connect';nextMode=null
    if(!window.isSecureContext&&key.length===26)return friends('Для этой комнаты откройте игру по HTTPS. Можно создать запасную комнату PeerJS.')
    show('Игра вдвоём','<p>Подключаемся…</p>'+back)
    link=(key.length===26?bridge:room)(key,host,()=>{
      if(host){
        phase='invite'
        show('Комната на двоих','<p>Передайте этот код брату. Пусть введёт его в разделе «Друзья» и нажмёт «Войти».</p>'+codeBox()+
          (navigator.share?btn('shareRoom','Поделиться кодом'):'')+
          '<p class="note">Ожидаем второго игрока до 5 минут. Оставьте комнату открытой. Поделитесь кодом только с другом.</p>'+back)
        $('#share').value=key.match(/.{1,5}/g).join('-')
      }else{
        phase='waiting'
        show('Игра вдвоём','<p>Ждём подтверждения от создателя комнаты…</p>'+back)
        link.send({type:'join',card:me,version:19})
      }
    },receive,end)
  }
  async function acceptFriend(){
    if(phase!=='confirm')return
    const current=link
    phase='linking'
    syncKey=secret()
    const [tag,reply]=await Promise.all([proof(other.id,syncKey,'host'),proof(other.id,syncKey,'guest')])
    if(link!==current)return
    expected=reply
    link.send({type:'welcome',version:19,card:me,key:syncKey,tag})
    show('Игра вдвоём','<p>Подтверждаем подключение…</p>'+back)
  }
  async function receive(m){
    if(phase==='vault'&&m.type==='vault'){
      if(m.event==='leave'){
        vault?.stop();vault=null
        lobby();$('#ready').textContent='Друг вернулся в комнату.'
      }else vault?.receive(m)
      return
    }
    if(phase==='linking'&&host&&m.type==='linked'){
      verified=!!expected&&expected===m.tag
      return lobby()
    }
    if((host&&phase==='invite'&&m.type==='join')||(!host&&phase==='waiting'&&m.type==='welcome')){
      if(m.version!==19)return friends('Обновите игру до версии 2.4 на обоих устройствах и создайте новую комнату.')
      other=readCard(m.card)
      if(other&&blocked(other.id))return friends('Этот номер гостя заблокирован.')
      if(!other||other.id===me.id)return friends('Для боя нужны два разных героя.')
      if(host){
        phase='confirm'
        profile('Запрос в комнату',other,btn('acceptFriend','Принять и показать героя',true)+btn('friends','Отклонить'))
      }else{
        syncKey=typeof m.key==='string'&&/^[A-Z2-9]{26}$/.test(m.key)?m.key:null
        if(!syncKey)return friends('Создайте новую комнату.')
        const current=link
        phase='linking'
        const [tag,reply]=await Promise.all([proof(other.id,syncKey,'host'),proof(other.id,syncKey,'guest')])
        if(link!==current)return
        verified=!!tag&&tag===m.tag
        if(link.send({type:'linked',tag:verified?reply:''}))lobby()
      }
    }else if(m.type==='note'&&other&&['lobby','battle','result','vault'].includes(phase)&&typeof m.text==='string'&&m.text.length<=140){
      addNote(other.name,m.text)
    }else if(phase==='lobby'&&m.type==='ready'&&modes.includes(m.mode)){
      theirs=m.mode
      check()
    }else if(!host&&phase==='lobby'&&m.type==='start'&&m.mode===mine&&mine===theirs&&mine){
      play(mine)
    }else if(['battle','result'].includes(phase)&&m.type==='done'){
      finished=true
      if($('#again'))$('#again').disabled=false
    }else if(phase==='result'&&finished&&m.type==='ready'&&modes.includes(m.mode)){
      nextMode=m.mode
    }else if(m.type==='return'&&phase==='result'){
      if($('#sessionNote'))$('#sessionNote').textContent='Друг ждёт в комнате'
    }
  }
  function addNote(who,text){
    notes=[...notes,who+' · '+text].slice(-6)
    if($('#chatLog'))$('#chatLog').textContent=notes.join('\n')
  }
  function bindChat(){
    $('#chatLog').textContent=notes.join('\n')
    $('#chat').onsubmit=e=>{
      e.preventDefault()
      const input=$('#chat input'),text=input.value.trim()
      if(text&&link.send({type:'note',text})){addNote('Вы',text);input.value=''}
    }
  }
  function choices(){
    return '<div class="duo">'+btn('raid','На босса')+btn('duel','Дуэль')+'</div>'
  }
  function lobby(){
    phase='lobby';mine=null;theirs=null;finished=false
    const saved=remember(other,syncKey,verified)
    canEnter=saved&&!blocked(other.id)
    post.badge()
    const boss=teamFight([me,other],'raid').mobs[0]
    profile('В комнате',other,'<button class="vaultDoor" data-act="vault" '+(canEnter?'':'disabled')+'>'+vaultBanner()+'<span>Склеп двух клятв</span><small>Данж для двоих · вместе пройдено '+checkpoint(getProfile(),other.id)+'/5</small></button><div class="bossNote">'+boss.name+' · '+boss.hp+' HP</div>'+
      '<p class="note">'+(getProfile().raidDay===date()?'Сегодня награда уже получена.':'Первая победа над боссом за день даёт 25 монет каждому.')+' Дуэль без ставок. Зелья сохраняются.</p>'+
      choices()+'<p id="ready" role="status">Выберите одинаковый режим для старта.</p>'+
      chat+
      (saved?'':'<p>Карточку не удалось сохранить. Если ключ друга изменился, сначала отключите старую почту.</p>')+btn('friends','Выйти из комнаты'))
    paintGate()
    bindChat()
    if(nextMode){theirs=nextMode;nextMode=null;check()}
  }
  function choose(mode){
    if(mode==='vault'&&(offline||!canEnter||!link))return
    if(offline)return play(mode)
    if(phase!=='lobby'||mine)return
    mine=mode
    if(link.send({type:'ready',mode}))check()
  }
  function check(){
    if(mine&&theirs&&mine!==theirs){
      mine=null;theirs=null
      $('#ready').textContent='Вы выбрали разные режимы. Выберите ещё раз.'
    }else if(mine&&theirs){
      if(host&&link.send({type:'start',mode:mine}))play(mine)
      return
    }else $('#ready').textContent=theirs?'Друг предлагает «'+titles[theirs]+'». Подтвердите выбор.':'Ваш выбор — «'+titles[mine]+'». Ждём друга…'
    document.querySelectorAll('.duo button,.vaultDoor').forEach(b=>{b.disabled=!!mine||b.dataset.act==='vault'&&!canEnter;b.classList.toggle('picked',b.dataset.act===(mine||theirs))})
  }
  function play(mode){
    const cards=offline||host?[me,other]:[other,me]
    if(mode==='vault'){
      if(offline||!link||!canEnter||blocked(other.id)||!list().some(r=>r.card.id===other.id&&r.key===syncKey)){
        return friends('Для данжа нужно сохранить друга и подключиться к нему в комнате.')
      }
      phase='vault'
      vault=vaultView({p:getProfile(),cards,seat:host?0:1,save,show,chat,bindChat,send:data=>link?.send({type:'vault',...data})})
      return
    }
    const f=teamFight(cards,mode)
    phase='battle'
    show(offline?'Тренировочный бой':mode==='raid'?'Вместе против босса':'Дуэль',
      '<canvas id="arena"></canvas><div class="fighters"><b></b><b></b></div><p id="battleText" role="status"></p><div id="result"></div><small id="sessionNote"></small>')
    const labels=document.querySelectorAll('.fighters b')
    let time=performance.now()
    const canvas=$('#arena')
    animate(canvas,{arena:true,fight:f},()=>{
      if(phase!=='battle')return
      const now=performance.now()
      while(now-time>=50&&f.outcome==='running'){teamStep(f);time+=50}
      labels.forEach((el,i)=>el.textContent=cards[i].name+(cards[i]===me?' (вы)':'')+' · '+f.players[i].hp+' HP')
      const desc=$('#battleText')
      if(f.outcome==='running'){
        desc.textContent=mode==='duel'?'Дуэль · '+Math.floor(f.elapsed)+' с':f.mobs[0].name+' · '+f.mobs[0].hp+' HP'
        return
      }
      phase='result'
      const winner=f.outcome==='first'?cards[0]:cards[1]
      desc.textContent=mode==='raid'?(f.outcome==='won'?'Босс повержен!':'Отряд побеждён'):f.outcome==='draw'?'Ничья':winner.name+' побеждает!'
      if(!offline&&raidCoins(getProfile(),mode,f.outcome,date())){
        save();desc.textContent+='  +25 монет'
      }
      if(offline)$('#result').innerHTML=btn('trainingAgain','К карточке друга')+back
      else{
        link?.send({type:'done'})
        $('#result').innerHTML=(link?'<button id="again" class="primary" data-act="rematch" '+(finished?'':'disabled')+'>Сыграть ещё</button>':'')+back
      }
    })
  }
  const jobs=new Map(),status=new Map()
  function reportSync(id,text){
    status.set(id,text)
    if($('#syncState')&&other?.id===id)$('#syncState').textContent=text
  }
  function sync(id){
    if(!id)post.sync()
    if(document.hidden||!navigator.onLine||!crypto.subtle){
      if(id)reportSync(id,'Нет связи. Откройте игру по HTTPS и проверьте интернет.')
      return
    }
    for(const row of list().filter(r=>r.key&&r.auto&&(!id||r.card.id===id)).slice(0,8)){
      if(jobs.has(row.key))continue
      const mine=myCard(),target=row.card.id
      reportSync(target,'Ищем друга… Откройте «Друзья» на втором телефоне.')
      const controller=new AbortController(),signal=controller.signal
      const timer=setTimeout(()=>controller.abort(),75000)
      jobs.set(row.key,controller)
      channel(row.key).then(async pipe=>{
        const [,data]=await Promise.all([pipe.post(mine.id,mine,signal),pipe.get(target,signal)])
        const card=readCard(data)
        if(card?.id!==target||!list().some(r=>r.key===row.key&&r.auto))return
        if(!remember(card,null,true))return reportSync(target,'Нет места для сохранения карточки.')
        reportSync(target,'Обновлено · '+new Date().toLocaleTimeString('ru'))
        if($('#enterRoom')&&$('#modal').open&&!$('#enterRoom input').value&&document.activeElement!==$('#enterRoom input'))friends()
        else if($('#modal').open&&$('[data-act=syncFriend]')&&other?.id===target)saved(0)
      }).catch(()=>{
        if(jobs.get(row.key)===controller)reportSync(target,'Друг не ответил. Нажмите «Обновить сейчас» на обоих телефонах.')
      }).finally(()=>{
        clearTimeout(timer);controller.abort()
        if(jobs.get(row.key)===controller)jobs.delete(row.key)
      })
    }
  }
  function setBlock(value){
    const rows=list(),row=rows.find(r=>r.card.id===selected)
    if(!row)return friends()
    row.blocked=value
    row.auto=false
    if(value&&row.mail)row.mail={owner:row.mail.owner,erasing:true}
    if(!persist(rows))return friends('Не удалось сохранить изменение.')
    jobs.get(row.key)?.abort()
    post.badge()
    if(row.mail)post.sync()
    returnToCard()
  }
  function blockFriend(){
    show('Заблокировать игрока?','<p>Этот номер гостя не сможет подключиться к вам. Удалим переписку на этом устройстве и вашу отправку с сервера. Уже полученные другом копии сохранятся. После разблокировки почту можно включить заново.</p>'+btn('confirmBlock','Заблокировать',true)+btn('backToFriend','Отмена'))
  }
  function syncFriend(){
    const rows=list(),r=rows.find(r=>r.card.id===other.id)
    if(!r?.key)return
    r.auto=!r.auto
    persist(rows)
    if(r.auto)sync(r.card.id)
    else {jobs.get(r.key)?.abort();jobs.delete(r.key)}
    saved(rows.indexOf(r))
  }
  window.addEventListener('online',()=>sync())
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
  window.addEventListener('pagehide',()=>{for(const job of jobs.values())job.abort()})
  function support(){
    const row=list().filter(v=>!v.blocked&&v.card.land).sort((a,b)=>b.card.land[3]-a.card.land[3])[0]
    return row?{name:row.card.name,level:Math.min(4,1+Math.floor(row.card.land[3]/5))}:null
  }
  return {leave,sync,support,changed:post.changed,actions:{visitLand:()=>visitLand(unpack(other.land),other,show),...cloud.actions,...post.actions,blockFriend,confirmBlock:()=>setBlock(true),unblockFriend:()=>setBlock(false),retryErase:post.sync,syncFriend,syncNow:()=>sync(other.id),visit:()=>visit(other,show),backToFriend:returnToCard,
    shareRoom:()=>navigator.share({text:$('#share').value}).catch(()=>{}),friends:()=>{friends();sync()},friend:i=>saved(list().findIndex(r=>r.card.id===showing[i])),cardCode:cards,previewCard:preview,copyCode:copy,
    forget:()=>{if(list().find(r=>r.card.id===other.id)?.mail)return post.stopPost();jobs.get(list().find(r=>r.card.id===other.id)?.key)?.abort();persist(list().filter(r=>r.card.id!==other.id));post.badge();friends()},
    storeCard:()=>remember(other)?saved(0):friends('Не удалось сохранить карточку. Карточку с почтой можно обновить только по защищённому соединению.'),
    createRoom:()=>connect(secret(),true),directRoom:()=>connect(roomKey(),true),
    acceptFriend,vaultGuide,vault:()=>choose('vault'),
    vaultReady:()=>vault?.ready(),vaultGift:i=>vault?.gift(i),
    vaultExit:()=>{
      if(phase!=='vault'||!link)return
      vault?.stop();vault=null
      if(link.send({type:'vault',event:'leave'}))lobby()
    },
    raid:()=>choose('raid'),duel:()=>choose('duel'),trainingAgain:returnToCard,
    rematch:()=>{if(link?.send({type:'return'}))lobby()}
  }}
}
