import {readCard,encodeCard,decodeCard,roomKey,room,raidCoins} from './friends.js'
import {items,equipment,stock,teamFight,teamStep,build} from './battle.js'
import {names,colors} from './engine.js'
import {animate,dressed,pixel} from './art.js'

const $=s=>document.querySelector(s)
const btn=(action,text,main=false)=>'<button class="'+(main?'primary':'secondary')+'" data-act="'+action+'">'+text+'</button>'
const date=()=>new Date().toLocaleDateString('sv-SE')
const titles={raid:'На босса',duel:'Дуэль'}
const back=btn('friends','← К друзьям')
const privacy='<p class="note">Во время подключения PeerJS и второй игрок могут видеть ваш IP. По коду передаётся карточка героя с именем, уровнем, волной, характеристиками и снаряжением. Камера и история тренировок остаются на устройстве.</p>'
function list(){
  try{
    const rows=JSON.parse(localStorage.getItem('rq-friends')||'[]')
    return rows.filter(r=>readCard(r.card)&&Number.isFinite(r.time))
  }catch{return []}
}
function persist(rows){
  try{localStorage.setItem('rq-friends',JSON.stringify(rows));return true}catch{return false}
}
function remember(card){
  return persist([{card,time:Date.now()},...list().filter(r=>r.card.id!==card.id)])
}
export function social(getProfile,myCard,show,save){
  let link,host,me,other,phase='',mine,theirs,finished,offline,selected,nextMode
  function leave(){
    link?.stop();link=null;phase=''
  }
  function friends(note=''){
    leave()
    const rows=list()
    show('Друзья',(note?'<p class="warning">'+note+'</p>':'')+
      '<div class="together"><canvas id="ally"></canvas><div><strong>Вдвоём в бой</strong><small>Победите босса или сразитесь друг с другом.</small></div></div>'+
      btn('createRoom','Создать комнату',true)+
      '<form id="enterRoom"><input placeholder="Код комнаты" aria-label="Код комнаты" maxlength="64" required autocomplete="off" spellcheck="false"><button class="secondary">Войти</button></form><small id="roomError" role="status"></small>'+
      '<h3>Мои друзья · '+rows.length+'</h3>'+
      (rows.length?rows.map((r,i)=>'<button class="friendRow" data-act="friend" data-id="'+i+'"><canvas></canvas><span class="grow"><b></b><small>Ур. '+r.card.level+' · Волна '+r.card.wave+' · '+new Date(r.time).toLocaleDateString('ru')+'</small></span>›</button>').join(''):
        '<p class="note">После подтверждения встречи герой друга сохранится здесь. При следующем подключении карточка обновится.</p>')+
      btn('cardCode','Обмен карточками без подключения')+privacy)
    const p=getProfile()
    dressed($('#ally'),p.skin,equipment(p))
    document.querySelectorAll('.friendRow').forEach((el,i)=>{
      const card=rows[i].card
      el.querySelector('b').textContent=card.name
      pixel(el.querySelector('canvas'),'avatar',card.skin,equipment(card))
    })
    $('#enterRoom').onsubmit=e=>{
      e.preventDefault()
      const key=$('#enterRoom input').value.toUpperCase().replace(/[\s-]/g,'')
      if(!/^[A-HJ-NP-Z2-9]{10}$/.test(key)){$('#roomError').textContent='Нужно 10 символов из комнаты друга.';return}
      connect(key,false)
    }
  }
  function profile(title,card,extra){
    const s=build(card,card.stats)
    show(title,'<div class="loadout"><canvas id="paper"></canvas><div><strong id="allyName"></strong><br>Ур. '+card.level+' · Волна '+card.wave+
      '<br>HP '+s.hp+' · Урон '+s.damage+'<br>Гость '+card.id+'</div></div>'+
      '<div class="miniStats">'+card.stats.map((v,i)=>'<span style="color:'+colors[i]+'">'+names[i]+' <b>'+v.toLocaleString('ru')+'</b></span>').join('')+'</div>'+
      '<p class="note">'+[...Object.values(card.worn).filter(id=>id!==null).map(id=>'<span style="color:'+items[id].color+'">'+items[id].grade+' · '+items[id].name+'</span>'),...card.perks.map(id=>stock[id][0])].join(' / ')+'</p>'+extra)
    $('#allyName').textContent=card.name
    dressed($('#paper'),card.skin,equipment(card))
  }
  function saved(i){
    const row=list()[i]
    if(!row)return friends()
    selected=i;other=row.card;me=myCard();offline=true
    profile('Карточка друга',other,'<p class="note">Сохранено '+new Date(row.time).toLocaleString('ru')+'. Тренировочный бой с копией героя проходит без наград. Для игры вдвоём создайте комнату.</p>'+
      choices()+btn('createRoom','Создать комнату')+btn('forget','Убрать из друзей')+back)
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
  function end(){
    link=null
    if(phase==='battle'||phase==='result'){
      if($('#sessionNote'))$('#sessionNote').textContent='Соединение закрыто. Для нового боя создайте комнату.'
      if($('#again'))$('#again').hidden=true
    }else friends('Связь прервалась или комната недоступна. Проверьте код и интернет. Можно обменяться карточками для тренировочного боя.')
  }
  function connect(key,isHost){
    leave();offline=false;me=myCard();host=isHost;other=null;phase='connect';nextMode=null
    show('Игра вдвоём','<p>Подключаемся…</p>'+back)
    link=room(key,host,()=>{
      if(host){
        phase='invite'
        show('Комната на двоих','<p>Передайте этот код брату. Пусть введёт его в разделе «Друзья» и нажмёт «Войти».</p>'+codeBox()+
          '<p class="note">Ожидаем второго игрока до 5 минут. Оставьте комнату открытой. Поделитесь кодом только с другом.</p>'+back)
        $('#share').value=key.slice(0,5)+'-'+key.slice(5)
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
      }else lobby()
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
  function choices(){
    return '<div class="duo">'+btn('raid','На босса')+btn('duel','Дуэль')+'</div>'
  }
  function lobby(){
    phase='lobby';mine=null;theirs=null;finished=false
    const saved=remember(other)
    const boss=teamFight([me,other],'raid').mobs[0]
    profile('В комнате',other,'<div class="bossNote">'+boss.name+' · '+boss.hp+' HP</div>'+
      '<p class="note">'+(getProfile().raidDay===date()?'Сегодня награда уже получена.':'Первая победа над боссом за день даёт 25 монет каждому.')+' Дуэль без ставок. Зелья сохраняются.</p>'+
      choices()+'<p id="ready" role="status">Выберите одинаковый режим для старта.</p>'+
      (saved?'':'<p>Карточку не удалось сохранить.</p>')+btn('friends','Выйти из комнаты'))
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
  return {leave,actions:{
    friends:()=>friends(),friend:saved,cardCode:cards,previewCard:preview,copyCode:copy,
    forget:()=>{persist(list().filter(r=>r.card.id!==other.id));friends()},
    storeCard:()=>remember(other)?saved(0):friends('Не удалось сохранить карточку.'),
    createRoom:()=>connect(roomKey(),true),
    acceptFriend:()=>{if(link.send({type:'welcome',card:me}))lobby()},
    raid:()=>choose('raid'),duel:()=>choose('duel'),trainingAgain:()=>saved(selected),
    rematch:()=>{if(link?.send({type:'return'}))lobby()}
  }}
}
