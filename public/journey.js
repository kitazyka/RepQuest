import {clockBonus} from './estate.js'
import {chapters,delivery,memory,prepare,unlocked,decide,mail,daily,curse,sealType,towerFight,clearFloor,costs,exchange} from './campaign.js'
import {items,grades,tints,equipment,tick} from './battle.js'
import {lessons,math,english,review} from './lessons.js'
import {animate,equipmentIcon} from './art.js'

const $=s=>document.querySelector(s)
const btn=(a,t,id='',main=false)=>'<button data-act="'+a+'" data-id="'+id+'" class="'+(main?'primary':'secondary')+'">'+t+'</button>'
function portrait(i){
  i=[0,1,2,3,4,5,0,6,4,7,8,8,0,9,10,9,11,10,0,9,4,2,2,5][i]
  const c=$('#speaker').getContext('2d')
  const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
  const dark='#171331',gold='#ffd46d',hair=['#e65e40','#eef3ff','#5362a9','#de8b38','#9b6ee2','#582761','#4a3041','#f5e1b5','#7f483f','#efa451','#68324a','#fb94a8'][i]
  const suit=['#2fbb9f','#905fb2','#96c7ed','#df4c55','#535892','#bc384f','#ee8641','#479667','#476cbb','#59adb4','#cd704b','#b44676'][i]
  const skin=i===5?'#b98bdf':'#ffc489'
  for(let n=0;n<40;n++)box(n*47%150,n*13%48,n%3?1:2,1,n%3?'#ad94cd':'#fff3be')
  for(let n=0;n<4;n++){
    box(n*5,25+n*2,15,28,dark);box(135-n*6,27+n,15,24,dark)
    box(4+n*5,32+n*2,2,4,gold);box(142-n*6,33+n,2,4,gold)
  }
  c.save();c.translate(75,0)
  box(-15,13,30,29,dark);box(-13,15,26,26,hair)
  box(-19,42,38,12,dark);box(-15,39,30,9,dark);box(-17,44,34,10,suit)
  box(-13,40,26,8,suit);box(-10,39,20,3,gold);box(-2,42,4,10,gold)
  box(-11,20,22,14,skin);box(-9,33,18,4,skin)
  box(-4,34,7,1,'#ae4e5e');box(2,32,1,1,'#cc7053')
  for(const d of [-1,1]){
    box(d*6-2,25,5,5,'#fff');box(d*6-1,25,3,5,dark);box(d*6-3,24,7,2,dark)
    box(d*8-2,31,4,1,'#eb816e')
    if(i===5)for(let k=0;k<8;k++)box(d*(10+k)-2,18-2*k,5-Math.floor(k/3),4,gold)
    if(i===2){box(d*12-2,20,5,17,suit);box(d*13-1,19,3,3,gold)}
  }
  box(-11,14,22,6,hair);box(-11,19,8,4,hair);box(-3,19,5,2,hair)
  box(-9,16,12,2,'#ffffff60')
  if(i===0){box(-14,12,23,5,suit);box(-8,9,15,3,suit);box(-14,17,29,2,gold)}
  if(i===1||i===4)for(const d of [-1,1]){box(d*6-4,24,9,8,dark);box(d*6-3,25,7,6,'#a9ebfe');box(d*6-1,26,2,4,dark)}
  if(i===3){box(-12,10,24,7,gold);for(const n of [-12,-2,8])box(n,5,4,6,gold);box(-2,11,4,4,suit)}
  if(i===4){box(-18,15,36,3,suit);for(let n=0;n<6;n++)box(-12+2*n,13-n*2,24-n*4,2,suit)}
  if(i===2){box(-14,12,28,8,suit);box(-8,9,16,3,suit);box(-3,3,6,9,'#ff485a');box(-15,19,30,2,gold)}
  if(i===6){
    box(-14,15,28,3,dark)
    for(const d of [-1,1]){box(d*6-5,12,10,9,gold);box(d*6-4,13,8,7,'#39698c');box(d*6-3,14,4,2,'#acffff')}
  }
  if(i===7){
    box(-20,15,40,4,gold);box(-12,10,24,6,gold);box(-10,7,20,4,gold);box(-12,13,24,2,suit)
    box(9,12,6,5,'#ff7789');box(11,13,2,2,gold)
  }
  if(i===8){
    box(-15,10,30,8,dark);box(-16,9,32,6,suit);box(-14,8,28,4,suit)
    box(-13,15,26,2,gold);box(-11,18,22,3,dark);box(-2,10,5,4,gold)
    box(-8,32,17,2,hair);box(-1,32,2,2,skin)
  }
  if(i===9){box(-15,14,30,4,suit);for(let n=0;n<6;n++)box(-12+2*n,12-n*2,24-n*4,2,'#fff0c9');box(6,9,3,7,gold)}
  if(i===10){box(6,5,11,12,hair);box(5,13,13,2,gold);box(-12,23,24,2,gold);box(-10,26,8,4,'#59e4fa90');box(2,26,8,4,'#59e4fa90')}
  if(i===11){
    box(-18,10,36,32,dark);box(-16,12,32,28,hair);box(-16,12,32,7,'#ffb1b9')
    for(const d of [-1,1]){box(d*7-2,24,4,6,dark);box(d*7,24,2,2,'white');box(d*10-2,31,5,2,suit)}
    box(-3,33,6,2,dark)
  }
  c.restore()
}
export function journey(state,get,show,save,refresh,close){
  let active,interval,chapter,session,practice=false
  const commit=()=>{save();refresh()}
  const banner='<canvas id="speaker" width="150" height="52"></canvas>'
  function journal(){
    const p=get()
    prepare(p)
    show('Летопись','<div class="lore"><b>I · Похищенный рассвет</b><p>Владыка демонов спрятал солнце в башне. Странник идёт по следам пропавшей почты. Побеждайте боссов, чтобы найти свидетелей и вернуть миру утро.</p></div>'+
      (p.story.length<unlocked(p)?btn('scene','Читать · '+chapters[p.story.length][0],p.story.length,true):'')+
      (p.story.length?btn('mail',p.paidDay===daily()?'Мира вернётся завтра':'Забрать письмо Миры · '+delivery(p)):'')+
      chapters.map(([title],i)=>(i===6?'<div class="lore"><b>II · Поезд без завтра</b><p>Мира семнадцать раз приносит одно и то же письмо. На вокзале без часов уже свистит паровоз.</p></div>':i===12?'<div class="lore"><b>III · Город на полях</b><p>Кто-то стирает дома, улицы и даже слова. На поиски пропавшего города вы отправитесь с бумажным мальчиком.</p></div>':i===18?'<div class="lore"><b>IV · Море с изнанки</b><p>За переправой зажёгся второй маяк. Кому он светит?</p></div>':'')+'<button class="chapter" data-act="scene" data-id="'+i+'" '+(i>p.story.length||i>=unlocked(p)?'disabled':'')+'><span>'+String(i+1).padStart(2,'0')+'</span>'+title+'<small>'+(i<p.story.length?'✓':i===p.story.length&&i<unlocked(p)?'Читать':'Босс '+(i*3+3))+'</small></button>').join('')+
      (p.story.length===chapters.length?'<p>Переправа открыта. Каждый день Мира приносит '+delivery(p)+'. Впереди свободные странствия с новыми печатями.</p>':'')+btn('book','Учебник · '+Object.keys(p.words).length+' / '+lessons.length))
  }
  function scene(i){
    const p=get()
    if(i>p.story.length||i>=unlocked(p))return journal()
    chapter=i
    const [title,who,intro,line,a,b]=chapters[i]
    const ending=i===23?'<p class="note">Ежедневное письмо Миры навсегда получит +2 искры за второй огонь или +1 осколок за мост.</p>':i===11?'<p class="note">Выбор сохранится. Почтовая линия добавит к ежедневному письму 1 чертёж, горная аптека — 1 зелье жизни.</p>':i===17?'<p class="note">Постоянный бонус за баланс дня. Школа даёт +1 чертёж, ярмарка +15 монет.</p>':''
    show(title,banner+'<p class="note">'+memory(p,i)+' '+intro+'</p><div class="lore"><b>'+who+'</b><p>'+line+'</p></div>'+
      (p.story[i]===undefined?ending+btn('respond',a[0],0)+btn('respond',b[0],1):
      '<p>Вы · '+[a,b][p.story[i]][0]+'</p><p>'+[a,b][p.story[i]][1]+'</p>'+(i+1<unlocked(p)?btn('scene','Дальше · '+chapters[i+1][0],i+1,true):'')+(i<6&&p.house?btn('square','На площадь · новое поручение'):'')+btn('journal','В летопись')))
    portrait(i)
  }
  function book(){
    const p=get(),known=lessons.filter(l=>p.words[l.id])
    show('Учебник','<p>Слова возвращаются через 1, 3, 7 и 14 дней. Два верных ответа в разные дни открывают следующий уровень — от слова до предложения.</p>'+
      '<p class="note">Знакомых карточек · '+known.length+' / '+lessons.length+' · К повторению '+known.filter(l=>p.words[l.id].due<=Date.now()).length+'</p>'+
      btn('drill','Быстрый перевод · +1 к силе',0,true)+btn('study','Повторить английский',0)+btn('study','Решить пример',1)+
      '<p class="note">Повторение и примеры без наград. В разделе «Английский» на главной есть четыре режима с наградами.</p>'+
      known.map(l=>'<div class="vocab"><b>'+l.en+'</b><br>'+l.ru+'</div>').join(''))
  }
  function openSeal(){
    const type=sealType(get())
    if(!type)return
    if(get().realm?.pass>=8){
      get().realm.pass=0
      get().openWave=get().wave
      commit()
      $('#fight').click()
      return
    }
    show('Печать Владыки','<p>Сними печать любыми занятиями · '+(get().realm?.pass||0)+' / 8. Подходит каждый повтор или верный ответ. Когда наберёшь восемь, просто войди в бой.</p>'+btn('practice','К занятиям',0,true)+'<h3>Или решить сейчас</h3><div class="lore"><b>'+(type==='math'?'Счётный замок':'Язык рун')+'</b><p>'+(type==='math'?'Решите один пример.':'Переведите три карточки по очереди.')+' На ответ даётся от 30 секунд. Бонус времени +'+clockBonus(get())+' с. За ошибку можно повторить попытку.</p></div>'+
      '<p class="warning">Если во время вопроса закрыть окно, обновить страницу или свернуть игру, порча вернёт вас к первой волне этой локации. Прежние награды сохранятся.</p>'+
      btn('beginSeal','Начать испытание',0,true)+btn('close','Позже'))
  }
  function begin(type,training=false){
    if(!type)return
    practice=training
    session={type,ids:[],total:type==='math'?1:3}
    ask()
  }
  function ask(){
    if(!session||active)return
    const p=get()
    const q=session.type==='math'?math(p.wave):english(p,session.ids)
    q.seconds+=clockBonus(p)
    active=q
    if(!practice){p.exam={wave:p.wave};save()}
    const until=Date.now()+q.seconds*1000
    q.deadline=until
    show(practice?'Тренировка':'Печать Владыки',
      '<div class="wallet"><b>'+(session.ids.length+1)+' / '+session.total+'</b><strong id="seconds">'+q.seconds+' с</strong></div>'+
      '<div class="track"><div id="clock"></div></div><p>'+q.label+'</p><h3 class="question">'+q.task+'</h3>'+
      (q.options?q.options.map((x,i)=>btn('answer',x,i)).join(''):'<form id="solve"><input aria-label="Ответ" inputmode="numeric" pattern="[0-9]+" maxlength="8" required autocomplete="off" placeholder="Ответ"><button class="primary">Проверить</button></form>')+
      (practice?'':'<p class="note">Не сворачивайте игру до ответа.</p>'))
    if(!q.options)$('#solve').onsubmit=e=>{e.preventDefault();answer(Number($('#solve input').value))}
    interval=setInterval(()=>{
      const left=Math.max(0,until-Date.now())
      if(!left){answer(null);return}
      $('#seconds').textContent=Math.ceil(left/1000)+' с'
      $('#clock').style.width=100*left/(q.seconds*1000)+'%'
    },200)
  }
  function answer(value){
    const q=active,p=get()
    if(!q)return
    const expired=Date.now()>=q.deadline||value===null
    const ok=!expired&&(q.options?q.options[value]:String(value))===q.answer
    clearInterval(interval);active=null;delete p.exam
    if(q.options)review(p,q.id,ok)
    if(ok)session.ids.push(q.id)
    const done=session.ids.length===session.total
    if(done&&!practice)p.openWave=p.wave
    commit()
    show(expired?'Время вышло':ok?done?practice?'Готово':'Печать снята':'Верно':'Попробуйте ещё',
      '<div class="lore"><p>'+q.tip+'</p></div>'+
      (done?practice?btn('book','К учебнику'):btn('unsealed','В бой',0,true):
      btn('nextQuestion',ok?'Дальше':'Ещё попытка',0,true)))
  }
  function interrupt(){
    if(!active){
      if(get().cursed&&$('#speaker')?.dataset.curse&&$('#modal').open&&!document.hidden){delete get().cursed;save()}
      return false
    }
    clearInterval(interval);active=null
    if(practice)return false
    if(curse(get()))commit()
    warning()
    return true
  }
  function warning(){
    if(!get().cursed||document.hidden)return
    show('Порча Владыки',banner+'<div class="lore"><b>«Ага! Жульничество!»</b><p>Владыка демонов заметил выход во время вопроса. Вы вернулись на первый этап этой локации. Герой, вещи, монеты и башня сохранены.</p></div>'+btn('close','Снова в путь',0,true))
    portrait(5);$('#speaker').dataset.curse='true'
  }
  function tower(){
    const p=get()
    prepare(p);save()
    const n=p.tower.cleared
    const f=n<30?towerFight(p):null
    const active=state.fight.outcome==='running'
    show('Башня эха','<div class="wallet"><b>Пройдено '+n+' / 30</b><span>✦ '+p.shards+' оск.</span></div>'+
      '<div class="steps">'+Array.from({length:30},(_,i)=>'<span class="'+(i<n?'cleared':i===n?'current':'')+'">'+(i%3===2?'♛ ':'')+(i+1)+'</span>').join('')+'</div>'+
      (f?'<div class="lore"><b>Этаж '+f.floor+' · '+f.mobs[0].name+'</b><p>'+f.blessing+'</p></div>'+
        (active?'<p>Сначала завершите бой в сюжете.</p>':btn('ascend','Штурм этажа '+f.floor,0,true)):'<p>Вершина взята! Новые испытания откроются в понедельник.</p>')+
      '<p class="note">Каждый понедельник этажи и усиления меняются. Монеты и осколки остаются. Этаж даёт 1 осколок, босс — '+(p.gadgets.includes(3)?4:3)+'. Зелья здесь не расходуются.</p>'+btn('relics','Обменять осколки'))
  }
  function ascend(){
    const p=get()
    prepare(p)
    if(p.tower.cleared>=30||state.fight.outcome==='running')return tower()
    const f=towerFight(p)
    f.outcome='running'
    show('Башня · '+f.floor+' / 30','<canvas id="arena"></canvas><p class="note">'+f.blessing+'</p><div id="floorResult"></div>')
    const result=$('#floorResult')
    animate($('#arena'),{fight:f,arena:true,gear:equipment(p),skin:p.skin},dt=>{
      if(f.outcome!=='running')return
      tick(f,dt)
      if(f.outcome==='running'){result.textContent='HP '+f.hero.hp+' · Врагов '+f.mobs.filter(m=>m.hp>0).length;return}
      prepare(get())
      const reward=clearFloor(get(),f)
      commit()
      result.innerHTML=(reward?'<p class="gold">Этаж пройден · +'+reward.coins+' монет · +'+reward.shards+' оск. · +4 искры</p>':'<p>Этаж не пройден. Можно попробовать снова.</p>')+btn('tower','К этажам',0,true)
    })
  }
  function relics(i){
    const p=get()
    const found=exchange(p,i)
    if(found)commit()
    show('Кузница башни','<p>Осколков · '+p.shards+'. За обмен получите одну случайную недостающую вещь выбранного ранга.</p>'+
      (found?'<div class="reward"><canvas id="made"></canvas><div>'+found.grade+' · '+found.name+'<small>'+found.effect+'</small></div></div>'+btn('inventory','В инвентарь'):'')+
      costs.map((n,j)=>{
        const full=items.every(item=>item.rank!==j+5||p.gear.includes(item.id))
        return '<button class="secondary" data-act="relics" data-id="'+(j+5)+'" style="color:'+tints[j+5]+'" '+(full||n>p.shards?'disabled':'')+'>'+grades[j+5]+' · '+(full?'Собрано':n+' осколков')+'</button>'
      }).join('')+btn('tower','К этажам'))
    if(found)equipmentIcon($('#made'),found)
  }
  return {interrupt,warning,openSeal,scene,actions:{journal,scene,tower,ascend,relics,book,
    respond:i=>{if(decide(get(),chapter,i))commit();scene(chapter)},
    mail:()=>{if(mail(get()))commit();journal()},
    study:i=>begin(i?'math':'english',true),beginSeal:()=>begin(sealType(get())),answer,nextQuestion:ask,
    unsealed:()=>{close();$('#fight').click()}
  }}
}
