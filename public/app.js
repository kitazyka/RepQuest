import {realm} from './realm.js'
import {kingdom} from './kingdom.js'
import {version,releaseFeed,agenda,todayPanel,collectToday} from './notice.js'
import {trials,resolveTrial} from './trials.js'
import {trails} from './trails.js'
import {pathIcons} from './field.js'
import {observatory} from './observatory.js'
import {cast,extra,sky} from './starlight.js'
import {learning} from './learning.js'
import {classroom,drills} from './study.js'
import {backups} from './backup.js'
import {village} from './village.js'
import {mineRep} from './estate.js'
import {prepare,curse,unlocked,chapters} from './campaign.js'
import {journey} from './journey.js'
import {social} from './social.js'
import {heroCard} from './friends.js'
import {initial,progress,rollover,earn,quests,openChest,exercises,names,colors,skins,palette,sum,instruction} from './engine.js'
import {adventure,planButton} from './adventure.js'
import {ensureGear,loot,slots} from './battle.js'
import {animate,pixel} from './art.js'
import icons from './icons.js'
import {startCamera,stopCamera} from './camera.js'
import {connect,leave,validSnapshot} from './pair.js'
import {runExample} from './example.js'

const $=s=>document.querySelector(s)
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+icons[k].map(([tag,attr])=>'<'+tag+' '+Object.entries(attr).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
const art=type=>'<canvas data-pixel="'+type+'"></canvas>'
function decorate(root){
  root.querySelectorAll('i[data-icon]').forEach(e=>e.outerHTML=icon(e.dataset.icon))
  root.querySelectorAll('[data-pixel]').forEach(e=>pixel(e,e.dataset.pixel))
}
const modal=$('#modal'),content=$('#content'),workout=$('#workout')
const pages=location.hostname.endsWith('.github.io')
const num=v=>v.toLocaleString('ru-RU')
let installEvent,cacheState='Загружаем файлы для игры без интернета…'
window.addEventListener('beforeinstallprompt',event=>{
  if(!pages)return
  event.preventDefault()
  installEvent=event
  if($('#installStatus'))installGuide()
})
window.addEventListener('appinstalled',()=>{
  installEvent=null
  if($('#installStatus'))installGuide()
})
function installGuide(){
  const url=new URL('./',location.href).href
  const code=window.qrcode(0,'M')
  code.addData(url);code.make()
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone
  show('Игра на телефоне',
    (standalone?'<p>RepQuest открыт как приложение.</p>':
      (installEvent?'<button class="primary" data-act="install">Установить RepQuest</button>':'')+
      '<p><b>Android</b> · В Chrome откройте меню ⋮ → «Добавить на главный экран» → «Установить».</p><p><b>iPhone</b> · В Safari нажмите «Поделиться» → «На экран Домой» → «Добавить».</p>')+
    '<p id="installStatus"></p><div id="qr">'+code.createImgTag(5,20,'Ссылка на игру')+'</div><p>QR-код открывает игру на телефоне. Прогресс хранится на устройстве. Для показа тренировки на ПК используйте локальную версию с Play.cmd.</p>')
  $('#installStatus').textContent=cacheState
}
function setCacheState(message){
  cacheState=message
  if($('#installStatus'))$('#installStatus').textContent=message
}
const state={skin:0,zone:0,paused:matchMedia('(prefers-reduced-motion: reduce)').matches,burst:0}
let p=initial(),sound=true,index=0,count=0,session,hint='',facing='user',mode='',remote=null,noticeTimer,before
let returning=false
const profileKey='repquest-v1'
let soft=true,easy=false,guestId='',explained=false,persistent=false,readError=false
function loadGuest(saved){
  if(!saved?.profile||!Array.isArray(saved.profile.totals)||!Array.isArray(saved.profile.history))throw Error('profile')
  p=saved.profile
  ensureGear(p);prepare(p)
  easy=saved.easy===true
  sound=saved.sound!==false
  soft=saved.soft!==false
  guestId=saved.guestId||''
  explained=!!saved.explained
  index=exercises[saved.index]?saved.index:0
  facing=saved.facing==='environment'?'environment':'user'
  if(typeof saved.paused==='boolean')state.paused=saved.paused
  rollover(p)
}
function notify(s){
  const el=$('#toast')
  el.textContent=s;el.hidden=false;clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>el.hidden=true,3200)
}
try{
  const saved=JSON.parse(localStorage.getItem(profileKey))
  if(saved){loadGuest(saved);returning=true}
}catch{readError=true;notify('Не удалось прочитать сохранение. Запись отключена.')}
if(!guestId)guestId=Array.from(crypto.getRandomValues(new Uint8Array(4)),x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()
ensureGear(p);prepare(p);curse(p);realm(p)
const school=learning(()=>p,show,save,drawProfile)
const academy=classroom(()=>p,show,save,drawProfile)
const path=journey(state,()=>p,show,save,drawProfile,close)
const party=social(()=>p,()=>heroCard(p,guestId),show,()=>{save();drawProfile()})
const town=village(state,()=>p,show,save,drawProfile,i=>{
  index=i;save();drawProfile();close();train()
},v=>{if(typeof v==='boolean')easy=v;return easy},(action,id=0)=>actions[action](id))
const trail=trails(()=>p,show,save,drawProfile)
const stars=observatory(()=>p,show,save,drawProfile,state)
const trial=trials(state,()=>p,show,i=>{
  index=i;save();drawProfile();modal.close();train()
},save)
const domain=kingdom(()=>p,save,show,close,party,state)
const game=adventure(state,()=>p,save,show,()=>{drawProfile();drawPause()},outfits,close,path,trial)
save()
function save(){
  if(readError)return
  try{
    localStorage.setItem(profileKey,JSON.stringify({profile:p,guestId,sound,soft,easy,explained,paused:state.paused,index,facing}))
    persistent=true
    party.changed()
  }catch{persistent=false;notify('Браузер не сохраняет прогресс. Проверьте доступ к хранилищу.')}
}
function gain(i){
  if(i===0&&easy)return '+0,25 к силе'
  return exercises[i].gain.map((v,j)=>v?'+'+num(v)+' к '+['силе','выносливости','ловкости'][j]:'').filter(Boolean).join(' · ')
}
function ratio(n,total,unit=''){
  return '<b>'+num(n)+'</b> / '+total+unit
}
// The last play or practice screen stays underneath the three full-page sections.
let baseScreen='home'
try{if(localStorage.getItem('rq-screen')==='practice')baseScreen='practice'}catch{}
function screen(name){
  document.body.dataset.screen=name
  for(const button of document.querySelectorAll('nav button')){
    const current=name===button.dataset.act
    button.classList.toggle('active',current)
    if(current)button.setAttribute('aria-current','page')
    else button.removeAttribute('aria-current')
  }
}
function navigate(name){
  if(modal.open)close()
  if(modal.open)return
  if(name==='practice'||name==='home'){
    baseScreen=name
    try{localStorage.setItem('rq-screen',name)}catch{}
    screen(name)
  }else{
    modal.classList.add('sectionPage')
    screen(name)
    actions[name]()
    if(!modal.open)restoreScreen()
  }
  scrollTo(0,0)
}
function restoreScreen(){
  modal.classList.remove('sectionPage')
  screen(baseScreen)
}
function theme(i){
  const light=i===1
  document.documentElement.dataset.theme=light?'light':'dark'
  $('meta[name=theme-color]').content=light?'#f2f6f9':'#0a1525'
  try{localStorage.setItem('rq-theme',light?'light':'dark')}catch{notify('Тема сохранится только до закрытия игры')}
  document.querySelectorAll('[data-act=theme]').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
}
function show(title,html){
  $('#modalTitle').textContent=title
  content.innerHTML=html
  decorate(content)
  if(!modal.open){
    if(modal.classList.contains('sectionPage'))modal.show()
    else modal.showModal()
  }
  modal.scrollTop=0
}
function close(){
  if(path.interrupt())return
  if(state.fight?.trial&&!workout.open){
    if(state.fight.trial.camera){trial.stop();return}
    resolveTrial(state.fight,false);game.hud()
  }
  party.leave()
  if(mode==='waiting')disconnect()
  modal.close()
  restoreScreen()
  welcomeUpdate()
}
function drawProfile(){
  rollover(p);prepare(p)
  $('#paths').hidden=!!remote
  $('#journalLabel').textContent=p.story.length<unlocked(p)?'Новая глава':p.story.length&&p.paidDay!==new Date().toLocaleDateString('sv-SE')?'Письмо +'+((p.gadgets.includes(8)?13:8)+extra(p,3)):'Сюжет'
  const next=$('#storyNext')
  next.hidden=!!remote||p.story.length>=unlocked(p)
  if(!next.hidden){
    next.dataset.id=p.story.length
    next.textContent='Читать главу '+(p.story.length+1)+' · '+chapters[p.story.length][0]+' ›'
  }
  $('#towerLabel').textContent='Башня '+p.tower.cleared+'/30'
  const data=remote||p
  const {stats,xp,level}=progress(data)
  state.skin=data.skin
  game.redraw(data,remote)
  if(!remote)domain.refresh()
  if(!remote)stars.checkIn()
  stars.redraw()
  $('#wallet').textContent=p.coins
  $('#mineLabel').textContent=p.mine?.job?.active?'Шахта '+p.mine.job.count+'/'+p.mine.job.goal:'Шахта'
  refreshToday()
  $('#store').hidden=!!remote
  $('#name').textContent=data.name
  $('.hero h2').textContent=cast[data.look?.hero]?.name||'Герой'
  $('#guest').hidden=!!remote
  $('#level').textContent='Уровень '+level
  $('#xp').innerHTML=ratio(xp%100,100,' XP')
  $('#experience').style.width=xp%100+'%'
  pixel($('#avatar'),'avatar',data.skin,state.gear)
  $('#stats').innerHTML=stats.map((v,i)=>'<div class="stat" style="--c:'+colors[i]+'">'+art(['sword','heart','bolt','gem'][i])+names[i]+'<b>'+num(v)+'</b></div>').join('')
  decorate($('#stats'))
  if(remote)$('#live p').textContent=(remote.running?remote.hint:'Выберите упражнение на телефоне')+' · За неделю '+remote.weekCount
  $('#dot').hidden=remote||!(p.prize||p.chests||quests(p).some(([,v,t],i)=>v>=t&&!p.claimed.includes(i)))
  $('#variants').hidden=!!remote||index!==0
  document.querySelectorAll('#variants button').forEach((el,i)=>el.setAttribute('aria-pressed',String(Boolean(i)===easy)))
  trail.redraw(remote)
  academy.redraw();school.redraw()
  const light=(remote?remote.index:index)>=4
  $('#choices').classList.toggle('lightSet',light)
  document.querySelectorAll('#exerciseTypes button').forEach((el,i)=>{
    el.setAttribute('aria-pressed',String(!!i===light));el.disabled=!!remote
  })
  const push=$('.choice[data-id="0"]')
  push.querySelector('small').textContent=(remote?.easy??easy)?'+0,25 к силе':'+2 к силе'
  push.title=push.querySelector('small').textContent
  $('#start').disabled=Boolean(remote)
  $('#start').innerHTML=remote?icon('Smartphone')+'Управление на телефоне':icon('Camera')+'Начать тренировку'
  document.querySelectorAll('#choices .choice').forEach((el,i)=>{
    el.hidden=(i>=4)!==light
    el.setAttribute('aria-pressed',String(i===(remote?remote.index:index)));el.disabled=!!remote
  })
}
function drawPause(){
  $('#pause').innerHTML=icon(state.paused?'Play':'Pause')
  $('#pause').setAttribute('aria-label',state.paused?'Продолжить игру':'Поставить игру на паузу')
}
function tasks(){
  rollover(p)
  show('Задания недели','<button class="secondary" data-act="mine">Испытания шахты · осколки</button><p>До понедельника, 00:00. За каждое задание — сундук и искры. В сундуке — монеты или предмет, а также цвет плаща. Заработанные сундуки сохраняются.</p>'+
    (p.prize?'<button class="secondary" data-act="wavePrize">Открыть сундук волны</button>':'')+
    (p.chests?'<button class="secondary" data-act="claim" data-id="-1">Открыть сундук · в запасе '+p.chests+'</button>':'')+
    quests(p).map(([title,n,t,desc],i)=>{
      const done=p.claimed.includes(i)
      return '<div class="reward">'+art('chest')+'<div class="grow"><b>'+title+'</b><small>'+desc+' · '+Math.min(n,t)+' / '+t+'</small>'+
      (done?'<small>Получено ✓</small>':n>=t?'<button class="secondary" data-act="claim" data-id="'+i+'">Открыть</button>':'<div class="track"><div style="width:'+100*n/t+'%"></div></div>')+'</div></div>'
    }).join('')+'<p>За собранный ранг дают монеты и чертёж. Звёзды за полную палитру меняются на искры в «Призыве».</p>')
}
function outfits(){
  show('Цвет плаща','<button class="link" data-act="inventory">← Инвентарь</button><p>Цвета · '+p.inventory.length+' / '+skins.length+' &nbsp; Звёзды плаща · '+(p.stars||0)+'</p>'+skins.map((s,i)=>{
    const has=p.inventory.includes(i)
    return '<button class="reward" data-act="wear" data-id="'+i+'" '+(has?'':'disabled')+'><span class="swatch" style="background:'+palette[i]+'"></span><span class="grow">'+s+'</span>'+(!has?icon('Lock'):p.skin===i?icon('Check'):'Надеть')+'</button>'
  }).join('')+'<button class="secondary" data-act="quests">К заданиям</button>')
}
let shown=50
function historyView(){
  shown=50
  show('История тренировок','<p>Всего повторов — '+sum(p.totals)+'. Пройдено '+progress(p).distance+' м.</p>'+
    exercises.map((ex,i)=>'<p class="row">'+ex.name+'<b>'+(p.totals[i]||0)+'</b></p>').join('')+
    '<h3>Последние подходы</h3><div id="sessions"></div><button class="secondary" data-act="more">Показать ещё</button>')
  renderSessions()
}
function renderSessions(){
  $('#sessions').innerHTML=p.history.slice(0,shown).map(r=>'<div class="reward">'+art(r.i)+'<div class="grow">'+exercises[r.i].name+(r.easy?' с колен':'')+'<small>'+new Date(r.session).toLocaleString('ru-RU')+'</small></div>× '+r.count+'</div>').join('')||'<p>Здесь появятся подходы с засчитанными повторами.</p>'
  decorate($('#sessions'))
  $('[data-act="more"]').hidden=p.history.length<=shown
}
function guest(){
  show('Гостевой профиль','<div class="guest-card"><canvas id="portrait"></canvas><div><h3 id="guestName"></h3><small id="guestId"></small></div></div>'+
    '<p class="row">Уровень <b>'+progress(p).level+'</b></p><p class="row">Всего повторов <b>'+sum(p.totals)+'</b></p>'+
    (persistent?'<p>Прогресс, история и настройки сохраняются автоматически в этом браузере на устройстве. Вход не требуется.</p>':'<p class="warning">Сохранение недоступно. Проверьте свободное место и доступ к хранилищу браузера.</p>')+
    '<p class="note">Облачной копии нет. Очистка данных сайта удалит профиль. Номер гостя не восстанавливает его на другом устройстве.</p>'+
    '<button class="secondary" data-act="name">Изменить имя</button><button class="secondary" data-act="history">История тренировок</button>')
  pixel($('#portrait'),'avatar',p.skin,state.gear)
  $('#guestName').textContent=p.name
  $('#guestId').textContent='Гость · '+guestId
}
function modes(){
  return '<h3>Подсчёт повторов</h3><div class="modes" role="group" aria-label="Режим подсчёта">'+
    ['Мягкий','Строгий'].map((name,i)=>'<button data-act="sensitivity" data-id="'+i+'" aria-pressed="'+(soft===(i===0))+'">'+name+'</button>').join('')+
    '</div><p class="note">В мягком режиме допустима меньшая амплитуда. При обычных отжиманиях он сверяет колени с исходной планкой и положением стоп. В строгом режиме угол коленей проверяется жёстче. Вариант с колен выбирается отдельно в «Занятиях».</p>'
}
function settings(){
  const light=document.documentElement.dataset.theme==='light'
  show('Настройки','<h3>Оформление</h3><div class="modes paletteChoice" role="group" aria-label="Тема">'+
    ['☾ Тёмная','☀ Светлая'].map((title,i)=>'<button data-act="theme" data-id="'+i+'" aria-pressed="'+(Boolean(i)===light)+'">'+title+'</button>').join('')+'</div>'+(remote?'':'<button class="secondary" data-act="guest">'+icon('Smartphone')+'Гостевой профиль</button><button class="secondary" data-act="backups">Резервная копия</button>'+modes())+
    '<button class="secondary" data-act="sound">'+icon(sound?'Volume2':'VolumeX')+'Голосовой счёт · '+(sound?'вкл':'выкл')+'</button><button class="secondary" data-act="pause">'+icon(state.paused?'Play':'Pause')+(state.paused?'Продолжить игру':'Поставить игру на паузу')+'</button><button class="secondary" data-act="about">Как устроена игра</button><button class="secondary" data-act="walletGuide">Ресурсы и обмен</button><button class="secondary" data-act="news">Что нового</button><p class="note">RepQuest '+version+' · Видео обрабатывается на устройстве без записи. При подключении ПК передаются только игровые данные и подсказки.</p>')
}
function news(){
  show('Что нового',releaseFeed())
}
function today(){
  rollover(p)
  show('Дела на сегодня','<div id="agendaMessage" role="status"></div><div id="agenda"></div>')
  refreshToday()
}
function refreshToday(){
  const button=$('#todayButton')
  button.hidden=!!remote
  if(remote)return
  const list=agenda(p),ready=list.ready.length>0
  button.classList.toggle('available',ready)
  button.setAttribute('aria-label',ready?'Дела на сегодня, есть награды':'Дела на сегодня')
  const el=$('#agenda')
  if(el&&modal.open){
    const html=todayPanel(list)
    if(el.innerHTML!==html)el.innerHTML=html
  }
}
function takeToday(id){
  if(remote||!$('#agenda'))return
  const message=collectToday(p,id)
  if(message)save()
  drawProfile()
  $('#agendaMessage').textContent=message||'Уже получено'
  modal.scrollTop=0
}
function welcomeUpdate(){
  if(join||p.cursed||remote||modal.open||workout.open||readError)return
  try{
    if(localStorage.getItem('rq-news')===version)return
    if(returning)news()
    localStorage.setItem('rq-news',version)
  }catch{}
}
function walletGuide(){
  const s=sky(p)
  const rows=[
    ['Монеты',p.coins,'Сундуки и смены в шахте','shop','Лавка'],
    ['Искры',s.sparks,'Тренировки, уроки и победы','summon','Случайный призыв'],
    ['Звёздная пыль',s.dust,'Повторы при призыве','album','Выбрать героя или питомца'],
    ['Чертежи',p.plans,'Сундуки без вещей','catalog','Заказать конкретную вещь'],
    ['Осколки',p.shards,'Башня и испытания шахты','relics','Случайная вещь по рангу'],
    ['Звёзды плаща',p.stars||0,'Сундуки после сбора цветов','summon','Обменять на искры']
  ]
  show('Ресурсы и обмен',rows.map(([name,n,from,act,way])=>'<button class="resource" data-act="'+act+'"><strong>'+name+' · '+n+'</strong><small>'+from+'</small><b>'+way+' ›</b></button>').join('')+
    '<p class="note">Зелья срабатывают сами при низком здоровье. Уровень и звания показывают прогресс, их нельзя потратить.</p>')
}
function about(){
  show('Как устроена игра','<p>Выберите упражнение и разрешите камеру. Когда скелет станет зелёным, следуйте подсказкам. Засчитывается движение с возвратом в исходное положение.</p><p>В инвентаре выберите героя и питомцев. Их бонусы работают в бою и не меняют очки тренировок.</p><p>Каждый третий верный ответ за день даёт дополнительное очко характеристики. За 3, 6, 10 и 15 ответов совёнок приносит награды.</p><p>В «Званиях» можно забрать ежедневный сундук за пять повторов и пять верных ответов. Уроки русского, математики, логики и грамматики дают по очку за верный ответ. Английский даёт очки за верные ответы, включая 2 маны за собранную фразу. За каждое очко английского начисляется 5 XP. Разминка даёт 0,5 очка за повтор.</p><h3>Один повтор</h3>'+
    exercises.map((ex,i)=>'<p>'+ex.name+' — '+(i===0?'+2 к силе, с колен +0,25':gain(i))+'</p>').join('')+
    '<p>Каждые 5 повторов дают 1 ману. Каждая единица силы, выносливости или ловкости приносит 5 XP. За 100 XP герой получает уровень.</p><h3>Умения героя</h3>'+
    '<p>Рывок — за каждые 20 силы герой пробегает ещё 10 м.</p><p>Второе дыхание — за каждые 20 выносливости герой получает ещё 20 XP.</p><p>Искра — каждые 20 ловкости дают ещё 2 маны.</p>'+
    '<p>Каждое очко даёт 2 м пути. Через каждые 200 м в заданиях появляется сундук. Выберите «Вручную» или «Авто» и нажмите «В бой». Кнопка «?» под полем покажет приёмы героя. В каждой локации три волны, в третьей вас ждёт босс. За победу — сундук, за поражение штрафов нет.</p><p>Камера оценивает позу приблизительно. Для обоих вариантов отжиманий покажите ноги целиком.</p>')
}
let mined
function miningStatus(){
  const job=p.mine?.job
  const label=$('#mining')
  const challenge=state.fight?.trial
  if(challenge?.camera){label.hidden=false;label.textContent='Щит босса · '+challenge.done+' / '+challenge.goal;return}
  label.hidden=!mined&&(!job?.active||job.index!==index)
  if(!label.hidden)label.textContent=mined?'Добыто · +'+mined.coins+' монет'+(mined.shards?' · +'+mined.shards+' оск.':''):'Шахта · '+job.count+' / '+job.goal
}
function camera(){
  $('#guide').textContent=instruction(index,easy)
  startCamera(index,facing,(text,rep,message,status)=>{
    hint=text
    if($('#coach').textContent!==text)$('#coach').textContent=text
    $('#movement').hidden=!status?.phase
    if(status?.phase){
      $('#phaseLabel').textContent=!status.tracking?'Ищу позу':status.phase===2?'Возврат':'Амплитуда'
      $('#range').style.width=Math.round(100*status.depth)+'%'
    }
    if(message)$('#guide').textContent=message
    if(rep){
      earn(p,index,session,easy)
      if(!mined&&p.mine?.job?.active)mined=mineRep(p,index)
      const challenge=state.fight?.trial
      if(challenge?.camera)challenge.done++
      save();miningStatus()
      $('#count').textContent=++count
      $('#count').animate([{color:'#44f7ae',transform:'scale(1.2)'},{color:'#fff',transform:'scale(1)'}],{duration:380})
      if(challenge?.camera&&challenge.done>=challenge.goal){stop();return}
      if(sound&&'speechSynthesis' in window){
        const voice=new SpeechSynthesisUtterance(String(count))
        voice.lang='ru-RU';voice.rate=1.25
        speechSynthesis.cancel();speechSynthesis.speak(voice)
      }
    }
  },soft,easy)
}
function train(){
  if(remote||workout.open)return
  if(!explained){
    show('Камера RepQuest','<p>'+instruction(index,easy)+'</p><p>Браузер запросит доступ к камере для <b id="origin"></b>. Это адрес игры. Видео остаётся на устройстве. Микрофон не нужен.</p>'+
      (index<2?modes():'')+'<button class="primary" data-act="allow">'+icon('Camera')+'Включить камеру</button>')
    $('#origin').textContent=location.hostname
    return
  }
  count=0;session=Date.now();before={...progress(p),sparks:sky(p).sparks};mined=null;miningStatus()
  $('#count').textContent=0
  $('#exercise').textContent=exercises[index].name+(index===0&&easy?' с колен':'')
  workout.showModal();camera()
}
function stop(){
  if(!workout.open)return
  stopCamera();window.speechSynthesis?.cancel();workout.close()
  if(state.fight?.trial?.camera){drawProfile();trial.stop();return}
  if(count){
    drawProfile()
    state.burst=performance.now()+800
    const now=progress(p)
    show('Подход завершён','<div class="reward">'+art(index)+'<div>'+$('#exercise').textContent+' × '+count+'<small>+'+num(now.xp-before.xp)+' XP · +'+num(now.distance-before.distance)+' м · +'+(sky(p).sparks-before.sparks)+' ✦</small></div></div>'+
      '<p>Замок · +'+count+' дерева, заказов на лесопилке · +'+count+'</p><button class="secondary" data-act="toLand">Посмотреть владения</button>'+
      (mined?'<div class="gold">Шахта · +'+mined.coins+' монет'+(mined.shards?' · +'+mined.shards+' оск.':'')+'</div><button class="secondary" data-act="mine">В шахту</button>':
        p.mine?.job?.active&&p.mine.job.index===index?'<button class="secondary" data-act="mine">В шахту · '+p.mine.job.count+' / '+p.mine.job.goal+'</button>':'')+
      now.stats.map((v,j)=>v>before.stats[j]?'<p>'+names[j]+' +'+num(v-before.stats[j])+'</p>':'').join('')+
      (now.level>before.level?'<h3>Новый уровень · '+now.level+'</h3>':'')+
      (now.zone>before.zone?'<button class="secondary" data-act="quests">Замок достигнут! Забрать награду</button>':'')+
      '<button class="primary" data-act="close">Вернуться к герою</button>')
  }
}
function snapshot(){
  return {name:p.name,skin:p.skin,look:p.look,study:p.study?{points:p.study.points}:undefined,totals:p.totals,kneeling:p.kneeling||0,easy,wave:p.wave,worn:p.worn,rune:p.rune,house:p.house,perks:p.perks,weekCount:sum(p.weekly),index,count,running:workout.open,hint}
}
function connectionUI(){
  $('#pair').innerHTML=icon(mode?'Link2':'Smartphone')+'<span>'+(pages?'Установить игру':mode?'Соединение':'Подключить телефон')+'</span>'
  document.body.classList.toggle('viewer',!!remote)
  $('#live').hidden=!remote
  if(remote){
    $('#live').innerHTML='<div class="row"><b></b><button data-act="disconnect">Отключить</button></div><p></p>'
    $('#live').classList.toggle('running',remote.running)
    $('#live b').textContent=remote.running?exercises[remote.index].name+' × '+remote.count:'Телефон подключён'
    $('#live p').textContent=remote.running?remote.hint:'Выберите упражнение на телефоне'
  }
  drawProfile()
}
function disconnect(){
  mode='';remote=null;leave();connectionUI()
}
function lost(){
  const waiting=mode==='waiting'
  disconnect()
  if(waiting)modal.close()
  notify('Связь завершена. На телефоне прогресс сохраняется локально.')
}
function view(d){
  if(!validSnapshot(d))return
  if(mode==='waiting'){mode='viewer';modal.close()}
  if(JSON.stringify(remote)===JSON.stringify(d))return
  if(remote&&remote.count<d.count)state.burst=performance.now()+700
  remote=d;connectionUI()
}
async function pair(){
  if(pages)return installGuide()
  if(mode){
    show('Устройства связаны','<p>Управление и сохранение прогресса — на телефоне. Компьютер показывает тренировку в реальном времени.</p><button class="secondary" data-act="disconnect">Отключить</button>')
    return
  }
  show('Подключить телефон','<p>Создаём одноразовый код…</p>')
  mode='waiting'
  try{
    const {id,hosts}=await connect(null,snapshot,view,lost)
    if(!modal.open||mode!=='waiting'){leave();return}
    const local=['localhost','127.0.0.1'].includes(location.hostname)
    if(local&&!hosts.length)throw Error('lan')
    show('Подключить телефон','<p>Откройте QR-код камерой телефона в той же сети. Подтвердите подключение в игре. Код действует 5 минут.</p><div id="qr"></div>'+
    (hosts.length>1?'<select id="host" aria-label="Адрес компьютера">'+hosts.map(x=>'<option>'+x+'</option>').join('')+'</select>':'')+
    '<p id="address"></p><p>Телефон хранит прогресс. ПК показывает героя и повторы. Видео остаётся на телефоне.</p>'+
    (local?'<p>Локальный сертификат тестовый. Сверьте его отпечаток с окном запуска. Если браузер блокирует камеру, нужен доверенный HTTPS.</p>':''))
    function qr(){
      const host=$('#host')?.value||hosts[0]||location.origin
      const code=window.qrcode(0,'M')
      code.addData(host+'/#join='+id);code.make()
      $('#qr').innerHTML=code.createImgTag(6,24,'Код подключения')
      $('#address').textContent=host
    }
    qr()
    if($('#host'))$('#host').onchange=qr
  }catch{
    disconnect()
    show('Подключить телефон','<p>Для связи через Wi-Fi запустите Play.cmd на компьютере и откройте указанный в нём адрес. На удалённом сервере нужен общий HTTPS-адрес с поддержкой /pair.</p>')
  }
}
const join=!pages&&location.hash.match(/^#join=([a-f0-9]{36})$/)?.[1]
async function joinPhone(){
  try{
    await connect(join,snapshot,view,lost)
    mode='writer';connectionUI();modal.close();notify('Экран ПК подключён')
  }catch{
    show('Нет соединения','<p>Откройте на ПК новый QR-код и повторите подключение.</p>')
  }
}
const actions={
  ...backups(show,profileKey,save),guest,
  more:()=>{shown+=50;renderSessions()},
  allow:()=>{explained=true;save();modal.close();restoreScreen();train()},
  sensitivity:i=>{
    soft=i===0;save()
    document.querySelectorAll('[data-act="sensitivity"]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.id)===i)))
  },
  install:async()=>{
    const request=installEvent
    if(!request)return
    installEvent=null
    await request.prompt()
    await request.userChoice
    if(modal.open)installGuide()
  },
  today,collectToday:takeToday,goPractice:i=>{navigate('practice');actions.discipline(i)},
  ...domain.actions,...trial.actions,walletGuide,news,...trail.actions,...stars.actions,...school.actions,...game.actions,...party.actions,...path.actions,...town,
  toLand:()=>{navigate('home');domain.actions.worldMap()},home:()=>navigate('home'),practice:()=>navigate('practice'),theme,close,quests:tasks,history:historyView,settings,about,train,stop,pair,join:joinPhone,
  variant:i=>{easy=i===1;save();drawProfile()},
  example:()=>{
    const i=remote?remote.index:index
    const knees=remote?.easy??easy
    show(exercises[i].name+(i===0&&knees?' с колен':''),'<p>'+instruction(i,knees)+'</p><canvas id="example" width="400" height="250"></canvas><h3 id="phase"></h3><p>Демонстрация счётчика без камеры и наград.</p>'+(remote?'':'<button data-act="begin" class="primary">'+icon('Camera')+'Начать тренировку</button>'))
    runExample($('#example'),$('#phase'),i,soft,knees)
  },
  begin:()=>{close();train()},
  disconnect:()=>{disconnect();modal.close()},
  drill:i=>{if(!remote)academy.begin(i)},
  choose:i=>{index=i;save();drawProfile()},
  pause:()=>{state.paused=!state.paused;save();drawPause();game.hud();if(modal.open)settings()},
  sound:()=>{sound=!sound;save();settings()},
  flip:()=>{facing=facing==='user'?'environment':'user';save();camera()},
  name:()=>{
    show('Имя героя','<form><input aria-label="Имя героя" maxlength="16" required><button class="primary">Сохранить</button></form>')
    const input=content.querySelector('input')
    input.value=p.name;input.select()
    content.querySelector('form').onsubmit=e=>{
      e.preventDefault();if(!input.value.trim())return
      p.name=input.value.trim();save();drawProfile();close()
    }
  },
  claim:i=>{
    const item=openChest(p,i)
    if(item===undefined){tasks();return}
    const {item:gear,coins}=loot(p)
    save();drawProfile()
    show('Сундук открыт',(i>=0?'<p class="gold">Недельное задание · +'+[30,10,20,20][i]+' искр</p>':'')+'<div class="loot">'+art('chest')+'</div>'+(gear?'<h3 style="color:'+gear.color+'">'+gear.grade+' · '+gear.name+'</h3>':'')+(coins?'<p class="gold">+'+coins+' монет</p><button class="secondary" data-act="shop">В магазин</button>':'')+
    '<p>'+(gear?gear.effect+'<br>':'')+(item<0?'+1 звезда плаща · обмен в «Призыве»':'Цвет · '+skins[item])+'</p>'+
    (gear?'':planButton(p,true))+(item<0?'':'<button class="secondary" data-act="wear" data-id="'+item+'">Применить цвет</button>')+(gear?'<button class="primary" data-act="gearTab" data-id="'+slots.indexOf(gear.slot)+'">В инвентарь</button>':''))
  },
  wear:i=>{if(p.inventory.includes(i)){p.skin=i;save();drawProfile();close();state.burst=performance.now()+700}}
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]')
  if(!b||b.disabled)return
  const action=b.dataset.act
  if(remote&&['today','roster','packInspect','packPet','packWear','calendar','summon','album','house','mine','friends','shop','journal','book','tower','name','inventory','history','quests','claim','wear'].includes(action)){notify('Откройте на телефоне');return}
  if(b.closest('nav')){
    if(!remote&&action==='home'&&state.fight?.outcome!=='running')domain.actions.worldMap()
    if(!remote)navigate(action)
    return
  }
  if(modal.classList.contains('sectionPage')&&b.closest('header')){
    close()
    if(modal.open)return
  }
  if(!modal.open&&['inventory','house','friends'].includes(action))return navigate(action)
  actions[action](Number(b.dataset.id))
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&modal.open&&modal.classList.contains('sectionPage')){e.preventDefault();close()}
})
modal.oncancel=e=>{e.preventDefault();close()}
workout.oncancel=e=>{e.preventDefault();stop()}
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(p.exam||$('#seconds'))path.interrupt();stop()}else {path.warning();if(!remote){stars.checkIn();stars.redraw();trail.redraw(false);refreshToday()}}})
window.addEventListener('pageshow',path.warning)
window.addEventListener('pagehide',()=>{if(p.exam||$('#seconds'))path.interrupt();party.leave();stop();disconnect()})
$('#choices').innerHTML=exercises.map((ex,i)=>'<button data-act="choose" class="choice" data-id="'+i+'" style="--c:'+(i===3?'#bd9cff':colors[i%4])+'" title="'+gain(i)+'">'+icon('Check')+art(i)+ex.name+'<small>'+(i===3?'Сила +3 · Выносл. +2':gain(i))+'</small></button>').join('')
$('#drills').innerHTML=drills.map(([title,gain],i)=>'<button data-act="drill" data-id="'+i+'" style="--c:'+colors[i]+'"><span class="flashcard">'+['Aa','A_','Яа','A B'][i]+'</span><b>'+title+'</b><small>'+gain+'</small></button>').join('')
decorate(document)
pathIcons($('#paths'))
restoreScreen()
if(pages){
  $('#pair').setAttribute('aria-label','Установить игру на телефон')
  connectionUI()
}
if('serviceWorker' in navigator&&window.isSecureContext){
  navigator.serviceWorker.register('./sw.js').then(registration=>{
    const installing=registration.installing
    installing?.addEventListener('statechange',()=>{
      if(installing.state==='redundant'&&!registration.active)
        setCacheState('Загрузка прервалась. Обновите страницу при стабильном соединении.')
    })
    return navigator.serviceWorker.ready
  }).then(()=>setCacheState('Готово. Игра и камера доступны без интернета.'))
    .catch(()=>setCacheState('Автономный режим недоступен в этом браузере.'))
}else setCacheState('Автономный режим недоступен в этом браузере.')
drawProfile();drawPause();party.sync();animate($('#scene'),state,game.advance)
setInterval(()=>{if(!remote&&!workout.open){const week=p.week;drawProfile();if(p.week!==week)save()}},60000)
window.addEventListener('storage',e=>{
  if(e.key===profileKey&&e.newValue&&!workout.open&&!p.exam){
    loadGuest(JSON.parse(e.newValue));drawProfile();drawPause()
  }
})
if(join&&!p.cursed){
  history.replaceState(null,'',location.pathname)
  show('Показать игру на ПК?','<p>Компьютер увидит имя, облик героя, снаряжение, руну, обстановку, результаты и текущий счёт. Видео останется на телефоне.</p><button class="primary" data-act="join">Подключить</button><button class="secondary" data-act="close">Отмена</button>')
}
welcomeUpdate()
