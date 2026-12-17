import {secret,bridge,channel} from './relay.js'
import {readCard,encodeCard,decodeCard,roomKey,room,raidCoins} from './friends.js'
import {items,equipment,stock,teamFight,teamStep,build} from './battle.js'
import {names,colors} from './engine.js'
import {animate,dressed,pixel} from './art.js'

const $=s=>document.querySelector(s)
const btn=(action,text,main=false)=>'<button class="'+(main?'primary':'secondary')+'" data-act="'+action+'">'+text+'</button>'
const date=()=>new Date().toLocaleDateString('sv-SE')
const titles={raid:'На босса',duel:'Дуэль'}
const back=btn('friends','← К друзьям')
const privacy='<p class="note">Основной канал — ppng.io. Карточка и сообщения шифруются на телефоне. Запасной — PeerJS с прямым соединением. Сервис подключения и при прямой связи второй игрок могут видеть ваш IP. По коду передаётся карточка героя с именем, уровнем, волной, характеристиками и снаряжением. Камера и история тренировок остаются на устройстве.</p>'
function list(){
  try{
    const rows=JSON.parse(localStorage.getItem('rq-friends')||'[]')
    return rows.filter(r=>readCard(r.card)&&Number.isFinite(r.time))
  }catch{return []}
}
function persist(rows){
  try{localStorage.setItem('rq-friends',JSON.stringify(rows));return true}catch{return false}
}
function remember(card,key){
  const rows=list(),old=rows.find(r=>r.card.id===card.id)
  return persist([{...old,card,time:Date.now(),auto:old?.auto&&(!key||key===old.key),key:key||old?.key},...rows.filter(r=>r.card.id!==card.id)])
}
export function social(getProfile,myCard,show,save){
  let syncKey,notes=[],link,host,me,other,phase='',mine,theirs,finished,offline,selected,nextMode
  function leave(){
    link?.stop();link=null;phase=''
  }
  function friends(note=''){
    leave()
    const rows=list()
    show('Друзья',(note?'<p class="warning">'+note+'</p>':'')+
      '<div class="together"><canvas id="ally"></canvas><div><strong>Вдвоём в бой</strong><small>Победите босса или сразитесь друг с другом.</small></div></div>'+
      btn('createRoom','Создать комнату',true)+btn('directRoom','Запасной способ · PeerJS')+
      '<form id="enterRoom"><input placeholder="Код комнаты" aria-label="Код комнаты" maxlength="64" required autocomplete="off" spellcheck="false"><button class="secondary">Войти</button></form><small id="roomError" role="status"></small>'+
      '<h3>Мои друзья · '+rows.length+'</h3>'+
      (rows.length?rows.map((r,i)=>'<button class="friendRow" data-act="friend" data-id="'+i+'"><canvas></canvas><span class="grow"><b></b><small>Ур. '+r.card.level+' · Волна '+r.card.wave+' · Башня '+(r.card.floor||0)+'/12<br>'+new Date(r.time).toLocaleString('ru',{dateStyle:'short',timeStyle:'short'})+'</small></span>›</button>').join(''):
        '<p class="note">После подтверждения встречи герой друга сохранится здесь. Чтобы обновлять карточки при запуске, оба включите автообмен в карточке друга.</p>')+
      btn('cardCode','Обмен карточками без подключения')+privacy)
    const p=getProfile()
    dressed($('#ally'),p.skin,equipment(p))
    document.querySelectorAll('.friendRow').forEach((el,i)=>{
      const card=rows[i].card
      el.querySelector('b').textContent=card.name
      pixel(el.querySelector('canvas'),'avatar',card.skin,equipment(card))
    })
    $('#enterRoom input').autocapitalize='characters'
    $('#enterRoom').onsubmit=e=>{
      e.preventDefault()
      const key=$('#enterRoom input').value.toUpperCase().replace(/[\s-]/g,'')
      if(!/^[A-HJ-NP-Z2-9]{10}$/.test(key)&&!/^[A-HJ-NP-Z2-9]{26}$/.test(key)){$('#roomError').textContent='Вставьте код целиком. В основном коде 26 знаков, в запасном 10.';return}
      connect(key,false)
    }
  }
  function profile(title,card,extra){
    const s=build(card,card.stats)
    show(title,'<div class="loadout"><canvas id="paper"></canvas><div><strong id="allyName"></strong><br>Ур. '+card.level+' · Волна '+card.wave+
      '<br>Башня '+(card.floor||0)+'/12<br>HP '+s.hp+' · Урон '+s.damage+'<br>Гость '+card.id+'</div></div>'+
      '<div class="miniStats">'+card.stats.map((v,i)=>'<span style="color:'+colors[i]+'">'+names[i]+' <b>'+v.toLocaleString('ru')+'</b></span>').join('')+'</div>'+
      '<p class="note">'+[...Object.values(card.worn).filter(id=>id!==null).map(id=>'<span style="color:'+items[id].color+'">'+items[id].grade+' · '+items[id].name+'</span>'),...card.perks.map(id=>stock[id][0])].join(' / ')+'</p>'+extra)
    $('#allyName').textContent=card.name
    dressed($('#paper'),card.skin,equipment(card))
  }
  function saved(i){
    const row=list()[i]
    if(!row)return friends()
    selected=i;other=row.card;me=myCard();offline=true
    profile('Карточка друга',other,'<p class="note">Сохранено '+new Date(row.time).toLocaleString('ru')+'. Тренировка с копией героя проходит без наград. Для игры вдвоём создайте комнату.</p>'+
      (row.key?btn('syncFriend',row.auto?'Отключить автообмен':'Включить автообмен')+'<p class="note">При включении у обоих игра при запуске и открытии «Друзей» ищет второй телефон через ppng.io до 75 секунд и обменивается карточками. Оба должны быть в игре. После новой комнаты включите обмен снова.</p>':'')+choices()+btn('createRoom','Создать комнату')+btn('forget','Убрать из друзей')+back)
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
    show('Обмен карточками','<p>Передайте другу код своего героя. В нём есть имя, номер гостя, уровень, волна, характеристики и снаряжение. Код можно прочитать и переслать.</p>'+codeBox()+
      '<input id="incoming" placeholder="Вставьте карточку друга RQ1-…" maxlength="810" aria-label="Карточка друга"><small id="roomError" role="status"></small>'+btn('previewCard','Посмотреть героя',true)+back)
    $('#share').value=encodeCard(myCard())
  }
  function preview(){
    other=decodeCard($('#incoming').value.trim())
    if(!other||other.id===myCard().id){$('#roomError').textContent='Нужна корректная карточка другого героя.';return}
    profile('Герой друга',other,btn('storeCard','Сохранить карточку',true)+back)
  }
  function end(reason){
    link=null
    if(phase==='battle'||phase==='result'){
      if($('#sessionNote'))$('#sessionNote').textContent='Соединение закрыто. Для нового боя создайте комнату.'
      if($('#again'))$('#again').hidden=true
    }else friends(reason==='peer-unavailable'?'Комната не найдена. Проверьте код и версию 1.4 на обоих устройствах.':reason==='relay'?'Канал HTTPS недоступен или время ожидания вышло. Создайте запасную комнату PeerJS.':'Связь прервалась или комната недоступна. Проверьте код и интернет. Создайте обычную комнату или обменяйтесь карточками.')
  }
  function connect(key,isHost){
    leave();syncKey=null;notes=[];offline=false;me=myCard();host=isHost;other=null;phase='connect';nextMode=null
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
        link.send({type:'join',card:me})
      }
    },receive,end)
  }
  function receive(m){
    if((host&&phase==='invite'&&m.type==='join')||(!host&&phase==='waiting'&&m.type==='welcome')){
      other=readCard(m.card)
      if(!other||other.id===me.id)return friends('Для боя нужны два разных героя.')
      if(host){
        phase='confirm'
        profile('Запрос в комнату',other,btn('acceptFriend','Принять и показать героя',true)+btn('friends','Отклонить'))
      }else{
        syncKey=typeof m.key==='string'&&/^[A-Z2-9]{26}$/.test(m.key)?m.key:null
        lobby()
      }
    }else if(m.type==='note'&&other&&['lobby','battle','result'].includes(phase)&&typeof m.text==='string'&&m.text.length<=140){
      addNote(other.name,m.text)
    }else if(phase==='lobby'&&m.type==='ready'&&['raid','duel'].includes(m.mode)){
      theirs=m.mode
      check()
    }else if(!host&&phase==='lobby'&&m.type==='start'&&m.mode===mine&&mine===theirs&&mine){
      play(mine)
    }else if(['battle','result'].includes(phase)&&m.type==='done'){
      finished=true
      if($('#again'))$('#again').disabled=false
    }else if(phase==='result'&&finished&&m.type==='ready'&&['raid','duel'].includes(m.mode)){
      nextMode=m.mode
    }else if(m.type==='return'&&phase==='result'){
      if($('#sessionNote'))$('#sessionNote').textContent='Друг ждёт в комнате'
    }
  }
  function addNote(who,text){
    notes=[...notes,who+' · '+text].slice(-6)
    if($('#chatLog'))$('#chatLog').textContent=notes.join('\n')
  }
  function choices(){
    return '<div class="duo">'+btn('raid','На босса')+btn('duel','Дуэль')+'</div>'
  }
  function lobby(){
    phase='lobby';mine=null;theirs=null;finished=false
    const saved=remember(other,syncKey)
    const boss=teamFight([me,other],'raid').mobs[0]
    profile('В комнате',other,'<div class="bossNote">'+boss.name+' · '+boss.hp+' HP</div>'+
      '<p class="note">'+(getProfile().raidDay===date()?'Сегодня награда уже получена.':'Первая победа над боссом за день даёт 25 монет каждому.')+' Дуэль без ставок. Зелья сохраняются.</p>'+
      choices()+'<p id="ready" role="status">Выберите одинаковый режим для старта.</p>'+
      '<div id="chatLog" aria-live="polite"></div><form class="copyBox" id="chat"><input aria-label="Сообщение" maxlength="140" placeholder="Написать другу…" required><button class="secondary">Отправить</button></form>'+
      (saved?'':'<p>Карточку не удалось сохранить.</p>')+btn('friends','Выйти из комнаты'))
    $('#chatLog').textContent=notes.join('\n')
    $('#chat').onsubmit=e=>{
      e.preventDefault()
      const input=$('#chat input'),text=input.value.trim()
      if(text&&link.send({type:'note',text})){addNote('Вы',text);input.value=''}
    }
    if(nextMode){theirs=nextMode;nextMode=null;check()}
  }
  function choose(mode){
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
    document.querySelectorAll('.duo button').forEach(b=>{b.disabled=!!mine;b.classList.toggle('picked',b.dataset.act===(mine||theirs))})
  }
  function play(mode){
    const cards=offline||host?[me,other]:[other,me]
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
  const jobs=new Map()
  function sync(){
    if(document.hidden||!navigator.onLine||!crypto.subtle)return
    for(const row of list().filter(r=>r.key&&r.auto).slice(0,8)){
      if(jobs.has(row.key))continue
      const mine=myCard(),target=row.card.id
      const controller=new AbortController(),signal=controller.signal
      const timer=setTimeout(()=>controller.abort(),75000)
      jobs.set(row.key,controller)
      channel(row.key).then(async pipe=>{
        const [,data]=await Promise.all([pipe.post(mine.id,mine,signal),pipe.get(target,signal)])
        const card=readCard(data)
        if(card?.id!==target||!list().some(r=>r.key===row.key&&r.auto))return
        remember(card)
        if($('#enterRoom')&&$('#modal').open&&!$('#enterRoom input').value&&document.activeElement!==$('#enterRoom input'))friends()
        else if($('#modal').open&&$('[data-act=syncFriend]')&&other?.id===target)saved(0)
      }).catch(()=>{}).finally(()=>{clearTimeout(timer);controller.abort();jobs.delete(row.key)})
    }
  }
  function syncFriend(){
    const rows=list(),r=rows.find(r=>r.card.id===other.id)
    if(!r?.key)return
    r.auto=!r.auto
    persist(rows)
    if(r.auto)sync()
    else jobs.get(r.key)?.abort()
    saved(rows.indexOf(r))
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
  window.addEventListener('pagehide',()=>{for(const job of jobs.values())job.abort()})
  return {leave,sync,actions:{syncFriend,
    shareRoom:()=>navigator.share({text:$('#share').value}).catch(()=>{}),friends:()=>{friends();sync()},friend:saved,cardCode:cards,previewCard:preview,copyCode:copy,
    forget:()=>{jobs.get(list().find(r=>r.card.id===other.id)?.key)?.abort();persist(list().filter(r=>r.card.id!==other.id));friends()},
    storeCard:()=>remember(other)?saved(0):friends('Не удалось сохранить карточку.'),
    createRoom:()=>connect(secret(),true),directRoom:()=>connect(roomKey(),true),
    acceptFriend:()=>{syncKey=secret();if(link.send({type:'welcome',card:me,key:syncKey}))lobby()},
    raid:()=>choose('raid'),duel:()=>choose('duel'),trainingAgain:()=>saved(selected),
    rematch:()=>{if(link?.send({type:'return'}))lobby()}
  }}
}
