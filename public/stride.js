import {moves,findMove,replaceMove,day,levels,groups,record,stats,daily,migrate,question,answer} from './routine.js'
import {courses} from './topics.js'
import {instruction} from './motion.js'
import {startCamera,stopCamera} from './camera.js'
import {landscape,postcard,places,level,power,region,coats} from './runway.js'
import {heroes,classOf,portrait} from './pixelcast.js'
import {badge} from './badges.js'
import {demo} from './demo.js'
import {support,schedule} from './remind.js'
import {icon,toggle} from './glyphs.js'
const $=s=>document.querySelector(s)
const key='repquest-v4',sheet=$('#sheet'),cam=$('#cam'),body=$('#body'),page=$('#page')
const num=n=>Number(n.toFixed(2)).toLocaleString('ru-RU')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,t,v='',cl='secondary',more='')=>'<button class="'+cl+'" data-do="'+a+'" data-v="'+v+'" '+more+'>'+t+'</button>'
const bar=n=>'<div class="meter"><i style="width:'+Math.min(100,n*100)+'%"></i></div>'
const tabs=[['today','Сегодня','home'],['list','Упражнения','weight'],['learn','Учёба','book'],['hero','Герой','hero']]
const subjects=['Английский','Русский язык','Математика']
const label=m=>m.timed?'сек':'повт.'
let p,readonly=false,tab='today',filter=0,difficulty=-1,subject=-1,toastId,lastDay=day(),lesson=null
let sparring=false,current=null,runSession=null,timer=null,demoPlay=false,freeze=0,preview=0,still=false
try{
  const saved=localStorage.getItem(key)
  p=saved?JSON.parse(saved):migrate(JSON.parse(localStorage.getItem('repquest-v1')),localStorage.getItem('rq-theme')==='dark')
  if(!p||!Array.isArray(p.stats)||!p.days||!Array.isArray(p.history))throw Error()
  if(!saved)p.quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
}catch{p=migrate();readonly=true}
function notify(text){
  const el=$('#toast');el.hidden=false;el.textContent=text;clearTimeout(toastId)
  toastId=setTimeout(()=>el.hidden=true,3200)
}
function save(){
  if(!readonly)try{localStorage.setItem(key,JSON.stringify(p));return true}catch{}
  notify('Не удалось сохранить прогресс. Проверь хранилище браузера.');return false
}
function theme(){
  document.documentElement.classList.toggle('dark',p.dark)
  $('meta[name=theme-color]').content=p.dark?'#122533':'#f7faf6'
}
function stopTime(){clearInterval(timer);timer=null}
function close(){stopTime();sheet.close();demoPlay=false;lesson=null}
function show(title,html){
  stopTime();$('#heading').textContent=title;body.innerHTML=html;paintFaces(body)
  if(!sheet.open)sheet.showModal()
  sheet.scrollTop=0
}
const streak=()=>p.last>=day()-1?p.streak:0
function avatar(id=classOf(p),full=false){
  return '<canvas class="avatar" data-avatar="'+id+'" '+(full?'data-full':'')+' aria-hidden="true" style="--pale:'+heroes[id].pale+'"></canvas>'
}
function paintFaces(root){
  for(const el of root.querySelectorAll('[data-avatar]'))portrait(el,+el.dataset.avatar,p.coat,el.hasAttribute('data-full'))
}
function summary(){
  return btn('hero',avatar()+'<span><span class="line"><strong>'+esc(p.name)+'</strong><span class="level">Ур. '+level(p)+'</span><small>'+num(p.xp%100)+' / 100 XP</small></span>'+bar(p.xp%100/100)+'</span>'+icon('next',16),'','xp')
}
function profile(){
  return btn('hero','<span class="row"><b>'+heroes[classOf(p)].name+'</b><span>Мощь '+num(power(p))+'</span>'+icon('next',16)+'</span>'+statLine(),'','panel')
}
function statLine(){
  return '<div class="stats">'+stats.map((s,i)=>'<div><b>'+badge(['weight','shield','bolt','gem'][i],18)+num(p.stats[i])+'</b><small>'+s+'</small></div>').join('')+'</div>'
}
function roster(){
  const id=classOf(p),h=heroes[id]
  const choices=heroes.map((item,i)=>btn('selectHero',avatar(i,true)+'<b>'+item.name+'</b>'+(i===id?icon('check',14):''),i,'heroPick','style="--tone:'+item.tone+';--pale:'+item.pale+'" aria-pressed="'+(i===id)+'"')).join('')
  return '<div class="roster">'+choices+'</div><div class="card sheetStats"><div class="row"><h3>'+h.weapon+'</h3><b>Мощь '+num(power(p))+'</b></div><p class="sub">'+h.move+'</p>'+statLine()+'</div>'
}
function today(){
  const path=daily(p),done=p.days[day()]||{},next=path.find(m=>!(done[m.id]>=m.target))
  const n=path.filter(m=>done[m.id]>=m.target).length
  const trail='<div class="trail"><svg viewBox="0 0 127 282" preserveAspectRatio="none" aria-hidden="true"><path d="M53 46 C53 92 88 95 88 140S53 188 53 234" stroke="currentColor" stroke-width="9" stroke-dasharray="3 15" stroke-linecap="round" fill="none"/></svg>'+
    path.map((m,i)=>{
      const complete=done[m.id]>=m.target,active=m===next
      const color=complete?['#1fb68c','#078162']:[['#0abc90','#078667'],['#4ba7f1','#287bc7'],['#9981ee','#7358c6']][i]
      const text=complete?'Готово':active?(done[m.id]?'Продолжить':'Начать'):['Разминка','Подход 2','Подход 3'][i]
      return btn('exercise','<span class="orb" style="--orb:'+color[0]+';--rim:'+color[1]+'">'+badge(complete?'check':['boot','weight','star'][i],36)+'</span><span><span class="hint">'+text+'</span><span class="heavy">'+m.name+'</span><small>'+(done[m.id]?done[m.id]+' / ':'')+m.target+' '+label(m)+' · '+groups[m.tags[0]]+'</small></span>'+icon('next',17),m.id,'node '+(complete?'done':active?'current':''))
    }).join('')+'</div>'
  return '<div class="head row"><div><h1>Тренировка дня</h1><small>'+(n===3?'Всё готово. Пора отдохнуть!':n+' из 3 · '+(done.bonus?'Бонус получен':'Бонус +20 XP'))+'</small></div>'+btn('tier',levels[p.tier]+icon('next',14),'','pill')+'</div>'+trail+profile()
}
function exerciseList(){
  const options=['Все уровни',...levels].map((s,i)=>'<option value="'+(i-1)+'" '+(difficulty===i-1?'selected':'')+'>'+s+'</option>').join('')
  const list=moves.filter(m=>(!filter||m.tags.includes(filter))&&(difficulty<0||m.tier===difficulty))
  return '<div class="head row"><h1>Упражнения</h1><select id="difficulty" aria-label="Сложность">'+options+'</select></div><div class="filters">'+groups.map((s,i)=>btn('filter',s,i,'chip','aria-pressed="'+(i===filter)+'"')).join('')+'</div>'+
    (list.length?list.map(m=>btn('exercise','<canvas width="480" height="348" data-demo="'+m.id+'" aria-hidden="true"></canvas><div><span class="tag">'+levels[m.tier]+'</span><br><b>'+m.name+'</b><small>'+m.muscles+'</small></div>'+icon('next',16),m.id,'item')).join(''):
    '<p class="card">Нет упражнений с таким сочетанием фильтров.</p>'+btn('reset','Сбросить фильтры'))
}
function learn(){
  if(subject<0)return '<div class="head"><h1>Учёба</h1><small>Три вопроса за урок. За верный ответ +1 к мане и +5 XP.</small></div>'+
    subjects.map((s,i)=>btn('chooseSubject','<span class="badge">'+['Aa','Я','π'][i]+'</span><div><b>'+s+'</b><small>Ур. '+(1+Math.floor(p.wins[i]/10))+' · Верных ответов '+p.wins[i]+'</small></div>'+icon('next',18),i,'item')).join('')
  return '<div class="head row"><h1>'+subjects[subject]+'</h1>'+btn('subjects','Все темы','','pill')+'</div>'+
    (subject===0?btn('lesson','<span class="badge">A</span><div><b>Слова и фразы</b><small>Повторение и новые слова</small></div>'+icon('next',18),-1,'item'):'')+
    courses[subject].map((c,i)=>{
      const n=p.topics[subject*100+i]?.known?.length||0
      return btn('lesson','<span class="badge">'+(n===c.size?icon('check'):i+1)+'</span><div><b>'+c.title+'</b><small>'+(n?'Пройдено '+n+' из '+c.size:'Правило и практика')+'</small></div>'+icon('next',18),i,'item')
    }).join('')
}
const nextZone=()=> (region(p)+1)%places.length
function hero(){
  const hist=p.history.slice(0,12).map(h=>{
    const m=findMove(h.id)
    return '<div class="row"><div><b>'+m.name+'</b><br><small>'+new Date(h.at).toLocaleDateString('ru-RU')+'</small></div><b>'+h.n+' '+label(m)+'</b></div>'
  })
  return '<div class="head row"><h1>Мой герой</h1>'+btn('settings','Настроить','','pill')+'</div>'+roster()+
    '<div class="card route"><div><canvas id="postcard" aria-hidden="true"></canvas><div><small>Дальше · ур. '+(4+3*Math.floor(p.xp/300))+'</small><h3>'+places[nextZone()]+'</h3>'+bar(p.xp%300/300)+'<small>Осталось '+num(300-p.xp%300)+' XP</small></div></div>'+
    '<p class="sub">У героев общие уровень и характеристики. Чем выше мощь, тем быстрее бой.</p></div>'+
    '<div class="card"><h3>Цвет экипировки</h3><div class="paints">'+coats.map((color,i)=>btn('coat',i===p.coat?icon('check'):level(p)<1+i*2?1+i*2:'',i,'','style="--tone:'+color+'" aria-label="Цвет '+(i+1)+'" aria-pressed="'+(p.coat===i)+'" '+(level(p)<1+i*2?'disabled':''))).join('')+'</div><small>Число на цвете означает нужный уровень.</small></div>'+
    '<div class="card"><div class="row"><b>Серия · '+streak()+' дн.</b><span>Рекорд · '+p.best+'</span></div><p class="sub">Тренируйся каждый день, чтобы поддерживать огонёк.</p><div class="row"><b>Подходов · '+num(p.sets)+'</b><b>Повторов · '+num(p.reps)+'</b></div></div><h3>Последние подходы</h3><div class="history">'+(hist.join('')||'<p class="sub">Здесь появится первая тренировка.</p>')+'</div>'
}
function render(){
  still=false;lastDay=day()
  const h=heroes[classOf(p)]
  $('#fire').innerHTML=badge('flame',24)+streak()
  $('#fire').setAttribute('aria-label','Дней подряд · '+streak())
  $('#run').setAttribute('aria-label',h.name+(tab==='hero'&&!sparring?' · '+h.weapon:' в бою · '+h.move))
  $('#hud').innerHTML=tab==='today'||tab==='hero'?summary():''
  paintFaces($('#hud'))
  $('#land').innerHTML=tab==='hero'?btn('spar',sparring?icon('next',12)+'Портрет':icon('play',12)+'В бою','','preview'):badge('flag',16)+places[region(p)]
  $('nav').innerHTML=tabs.map(([id,text,g])=>btn(id,'<span>'+(g==='hero'?avatar():badge(g,24))+'</span>'+text,'','',tab===id?'aria-current="page"':'')).join('')
  paintFaces($('nav'))
  page.innerHTML=({today,list:exerciseList,learn,hero})[tab]()
  paintFaces(page)
  if(tab==='hero')postcard($('#postcard'),nextZone())
  page.querySelectorAll('canvas[data-demo]').forEach(el=>demo(el,el.dataset.demo,1020))
  if(tab==='list')$('.filters [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'})
}
function go(name){close();sparring=false;subject=-1;tab=name;render();scrollTo(0,0)}
function tier(){
  show('Сложность дня','<p>Выбери удобную нагрузку. Любое упражнение доступно отдельно, даже если ты пропустил подход.</p>'+levels.map((s,i)=>btn('setTier',s+(p.tier===i?icon('check'):''),i,'choice','aria-pressed="'+(p.tier===i)+'"')).join(''))
}
function exercise(id){
  const m=current=findMove(id)
  demoPlay=!p.quiet;preview=performance.now();freeze=demoPlay?0:1050
  show(m.name,'<div class="row"><span class="tag">'+levels[m.tier]+'</span><b>'+m.target+' '+label(m)+'</b></div>'+
    '<div class="explain"><canvas id="demo" aria-label="Пример упражнения"></canvas>'+btn('pauseDemo',icon(demoPlay?'pause':'play',16),'','','aria-label="Анимация"')+'</div>'+
    '<div><span class="tag">Работают</span><h3>'+m.muscles+'</h3></div><p>'+m.tip+'</p><small>'+stats[m.stat]+' +'+num(m.gain)+' за '+(m.timed?'5 секунд':'повтор')+(m.pose===3||id==='chin'?' · Выносливость +2':'')+'</small>'+
    (m.pose!=null?btn('camera',icon('camera')+'Считать камерой','','primary'):'')+
    btn('manual',m.timed?icon('time')+'Запустить таймер':'Без камеры · на доверии','',m.pose==null?'primary':'secondary')+
    (tab==='today'&&daily(p).includes(m)&&!(p.days[day()]?.[id]>=m.target)?btn('swap','Заменить упражнение',id,'link'):'')+
    '<small>'+(m.pose!=null?'Камера включается по нажатию. Видео остаётся на устройстве. ':'')+'Выбери комфортный темп. Если больно, остановись.</small>')
  demo($('#demo'),m.id,freeze)
}
function begin(){
  runSession={stamp:Date.now(),n:0,xp:0,before:level(p),bonus:p.days[day()]?.bonus}
}
function award(n){
  runSession.xp+=record(p,current.id,n,runSession.stamp)
  runSession.n+=n;save()
}
function finish(){
  stopTime();if(cam.open){stopCamera();cam.close()}
  if(!runSession?.n){runSession=null;return exercise(current.id)}
  const {n,xp,before,bonus}=runSession;runSession=null
  render()
  const next=daily(p).find(m=>!(p.days[day()]?.[m.id]>=m.target))
  show('Подход завершён','<div class="reward">'+avatar(classOf(p),true)+'<h1>+'+num(xp)+' XP</h1><b>'+current.name+' · '+n+' '+label(current)+'</b><p>'+stats[current.stat]+' +'+num(n*current.gain/(current.timed?5:1))+'</p></div>'+
    (p.days[day()]?.bonus&&!bonus?'<b class="tag">Включён бонус дня +20 XP</b>':'')+
    (level(p)>before?'<h3>Новый уровень · '+level(p)+'</h3>':'')+summary()+
    (next?btn('exercise','Дальше · '+next.name,next.id,'primary'):'<p>Тренировка дня пройдена. Отличная работа!</p>')+btn('close','Готово'))
}
function manual(){
  if(cam.open){stopCamera();cam.close();render()}
  else begin()
  const m=current,amount=Math.max(1,m.target-runSession.n)
  runSession.extra=amount
  if(m.timed){
    const start=Date.now()+5000,end=start+amount*1000
    show(m.name,'<p>'+m.tip+'</p><div class="tally heavy" id="time">Старт через 5 с</div>'+btn('finishTime','Закончить раньше','','primary'))
    runSession.end=end
    timer=setInterval(()=>{
      const now=Date.now()
      if(now<start){$('#time').textContent='Старт через '+Math.ceil((start-now)/1000)+' с';return}
      const left=Math.max(0,Math.ceil((end-now)/1000))
      $('#time').textContent=left+' с'
      if(!left)endTime()
    },200)
  }else show(m.name,'<p>'+m.tip+'</p><div class="tag">'+(runSession.n?'Засчитано камерой · '+runSession.n+'. Сколько добавить?':'Сколько повторов ты сделал?')+'</div>'+
    '<div class="stepper">'+btn('bump',icon('minus'),-1,'','aria-label="Меньше"')+'<b id="extra">'+amount+'</b>'+btn('bump',icon('plus'),1,'','aria-label="Больше"')+'</div>'+btn('confirm','Засчитать подход','','primary')+btn('exercise','Показать технику',m.id,'link'))
}
function endTime(){
  if(!runSession?.end)return
  const n=Math.max(0,runSession.extra-Math.max(0,Math.ceil((runSession.end-Date.now())/1000)))
  if(n)award(n)
  finish()
}
let facing='user'
function camera(flip=false){
  if(!flip){begin();close();cam.showModal()}
  $('#counter').textContent=runSession.n
  $('#camName').textContent=current.name;$('#depth').value=0
  $('#coach').textContent=instruction(current.pose,current.id==='knees')
  startCamera(current.pose,facing,(text,rep,message,status)=>{
    if(!cam.open||!runSession)return
    $('#coach').textContent=message||((!status?.tracking?instruction(current.pose,current.id==='knees')+' ':'')+text)
    $('#depth').value=status?.depth||0
    if(rep){award(1);$('#counter').textContent=runSession.n}
  },true,current.id==='knees')
}
function startLesson(topic){
  const unit=courses[subject][topic]
  lesson={topic,seen:[],n:0,correct:0}
  show(unit?.title||'Слова и фразы',unit?'<p>'+esc(unit.rule)+'</p><div class="feedback">'+esc(unit.example)+'</div>'+btn('question','Попробовать','','primary'):
    '<p>Переведи три слова или выражения. Сложные слова вернутся на повторение.</p>'+btn('question','Начать','','primary'))
}
function ask(){
  if(lesson.n===3){
    render()
    return show('Урок завершён','<div class="reward"><h1>'+lesson.correct+' из 3</h1><p>Мана +'+lesson.correct+' · Опыт +'+lesson.correct*5+'</p></div>'+btn('lesson','Ещё три вопроса',lesson.topic,'primary')+btn('close','К темам'))
  }
  const q=lesson.q=question(p,subject,lesson.topic,lesson.seen)
  if(q.topic===-1)lesson.seen.push(q.id)
  show(subjects[subject]+' · '+(lesson.n+1)+' / 3',bar(lesson.n/3)+'<div class="sub">'+esc(q.label||courses[subject][q.topic].title)+'</div>'+
    '<h2 class="question">'+esc(q.task)+'</h2>'+q.options.map((a,i)=>btn('answer',esc(a),i,'choice')).join('')+'<div id="result"></div>')
}
function choose(i){
  const q=lesson.q
  if(q.done)return
  const ok=answer(p,q,i)
  if(ok)lesson.correct++
  lesson.n++;save();render()
  body.querySelectorAll('.choice').forEach((el,j)=>{
    el.disabled=true
    if(q.answer===q.options[j])el.setAttribute('aria-pressed','true')
    else if(i===j)el.classList.add('bad')
  })
  $('#result').innerHTML='<div class="feedback"><b>'+(ok?'Верно! Мана +1 · Опыт +5':'Ответ · '+esc(q.answer))+'</b><p>'+esc(q.why)+'</p></div>'+btn('question',lesson.n===3?'К итогу':'Дальше','','primary')
  sheet.scrollTop=sheet.scrollHeight
}
function settings(){
  const why=support()
  show('Настройки','<div class="tag">Имя героя</div><div class="lineinput"><input type="text" id="name" maxlength="24" aria-label="Имя" value="'+esc(p.name)+'">'+btn('rename','Сохранить','','pill')+'</div>'+
    '<div class="card">'+toggle('dark','Тёмная тема',p.dark)+toggle('quiet','Уменьшить движение',p.quiet)+'</div>'+
    '<div class="card"><h3 class="bits">'+icon('bell')+'Напоминания</h3><p class="sub">Ежедневно по местному времени. Сервису передаются адрес подписки, случайный код и время. Отключение удаляет подписку.</p>'+
    '<div class="row"><input type="time" aria-label="Время напоминания" id="when" value="'+(p.push?.time||'19:00')+'">'+btn('remind',p.push?'Изменить':'Включить','','pill',why?'disabled':'')+'</div>'+
    (p.push?btn('unsub','Отключить напоминания','','link'):'')+'<p class="sub" id="pushStatus" role="status">'+(why||(p.push?'Включены на '+p.push.time:'Выключены'))+'</p></div>'+
    '<p class="sub">RepQuest 4.1 · Гостевой профиль на этом устройстве. Данные прежней версии хранятся отдельно. Серия растёт за дни с тренировками.</p>'+
    '<a href="vendor/open-ui-LICENSE.txt">Open UI · лицензия MIT</a>')
}
async function remind(remove){
  const el=$('#pushStatus')
  const controls=body.querySelectorAll('#when,[data-do=remind],[data-do=unsub]')
  controls.forEach(b=>b.disabled=true)
  try{
    if(!remove&&!$('#when').value)throw Error('Выбери время.')
    const sub=await schedule(p.push,remove?null:$('#when').value)
    p.push=sub;save()
    if(el.isConnected)settings()
  }catch(e){controls.forEach(b=>b.disabled=false);el.textContent=e.message;el.classList.add('error')}
}
const actions={
  close,tier,setTier:v=>{p.tier=+v;save();close();render()},
  filter:v=>{filter=+v;render()},reset:()=>{filter=0;difficulty=-1;render()},
  settings,rename:()=>{p.name=$('#name').value.trim().slice(0,24)||'Странник';save();close();render()},
  spar:()=>{sparring=!sparring;render();$('#land button').focus({preventScroll:true})},
  selectHero:v=>{
    if(!heroes[+v]||classOf(p)===+v)return
    p.hero=+v;save();render()
    page.querySelector('.heroPick[aria-pressed=true]').focus({preventScroll:true})
  },
  coat:v=>{if(level(p)>=1+v*2){p.coat=+v;save();render()}},
  exercise,swap:id=>{const next=replaceMove(p,id);if(!next){close();notify('Других упражнений этого уровня нет');return}save();render();exercise(next)},pauseDemo:()=>{
    if(demoPlay)freeze=performance.now()-preview
    else preview=performance.now()-freeze
    demoPlay=!demoPlay;$('[data-do=pauseDemo]').innerHTML=icon(demoPlay?'pause':'play',16)
  },
  camera:()=>camera(),flip:()=>{facing=facing==='user'?'environment':'user';camera(true)},
  stop:finish,manual,bump:v=>{$('#extra').textContent=runSession.extra=Math.max(1,Math.min(999,runSession.extra+Number(v)))},
  finishTime:endTime,confirm:()=>{if(runSession){award(runSession.extra);finish()}},
  chooseSubject:v=>{subject=+v;render();scrollTo(0,0)},subjects:()=>go('learn'),
  lesson:v=>startLesson(+v),question:ask,answer:v=>choose(+v),remind:()=>remind(false),unsub:()=>remind(true)
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]')
  if(!b||b.disabled)return
  const a=b.dataset.do
  if(tabs.some(t=>t[0]===a))go(a)
  else actions[a]?.(b.dataset.v)
})
document.addEventListener('change',({target:el})=>{
  if(el.id==='difficulty'){difficulty=+el.value;render()}
  if(el.id==='dark'||el.id==='quiet'){p[el.id]=el.checked;theme();save();render()}
})
sheet.addEventListener('cancel',e=>{e.preventDefault();close()})
cam.addEventListener('cancel',e=>{e.preventDefault();finish()})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&cam.open)finish()
  if(document.hidden&&timer)endTime()
  if(!document.hidden&&lastDay!==day())render()
})
window.addEventListener('pagehide',()=>{if(cam.open)stopCamera()})
const draw=landscape($('#run'))
let last=0
function frame(t){
  requestAnimationFrame(frame)
  if(cam.open||document.hidden||t-last<32)return
  if(sheet.open){
    if(demoPlay&&$('#demo'))demo($('#demo'),current.id,t-preview)
    last=t;return
  }
  if(p.quiet&&still&&t-last<500)return
  if($('#run').getBoundingClientRect().bottom>=0)draw(t,p,tab==='hero'&&!sparring,sparring)
  still=true;last=t
}
$('#gear').innerHTML=icon('setting',23)
$('#cross').innerHTML=$('#endCam').innerHTML=icon('close',18)
theme();render();save();requestAnimationFrame(frame)
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>{
    if(p.push&&window.Notification?.permission==='granted'&&(p.push.offset!==new Date().getTimezoneOffset()||Date.now()-p.push.synced>2592000000)){
      schedule(p.push,p.push.time).then(s=>{p.push=s;save()}).catch(()=>{})
    }
  }).catch(()=>{})
  navigator.serviceWorker.addEventListener('message',e=>{if(e.data==='today'&&!cam.open&&!sheet.open)go('today')})
}
