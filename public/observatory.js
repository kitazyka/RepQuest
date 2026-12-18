import {roster,talent,comparison} from './roster.js'
import {cast,sky,stamp,monthId,gift,login,rate,chance,draw,wearLook,melt,exchangeDust} from './starlight.js'
import {flame,crystal,cameo,portal,halos} from './portal.js'
const $=s=>document.querySelector(s)
const btn=(a,t,id=0,primary=false,disabled=false)=>'<button class="'+(primary?'primary':'secondary')+'" data-act="'+a+'" data-id="'+id+'" '+(disabled?'disabled':'')+'>'+t+'</button>'
const board='<canvas class="portal" width="192" height="98"></canvas>'
const stars=it=>'<span class="starLevel" style="color:'+halos[it.stars-3]+'">'+'★'.repeat(it.stars)+'</span>'
const wallets=s=>'<div class="starCash"><span>✦ Искры · '+s.sparks+'</span><span>✧ Пыль · '+s.dust+'</span></div>'
const price=10
const label=k=>k?'Питомцы':'Герои'
function tabs(kind,act){
  return '<div class="modes starTabs">'+[0,1].map(k=>'<button data-act="'+act+'" data-id="'+k+'" aria-pressed="'+(kind===k)+'">'+label(k)+'</button>').join('')+'</div>'
}
function faceCards(rows){
  return '<div class="castGrid">'+rows.map(({id,tag,locked})=>{
    const it=cast[id]
    return '<button data-act="inspectStar" data-id="'+id+'" style="--h:'+halos[it.stars-3]+'" class="'+(locked?'missing':'')+'">'+
      '<canvas data-star="'+id+'" width="56" height="47"></canvas>'+stars(it)+'<b>'+it.name+'</b><small>'+tag+'</small></button>'
  }).join('')+'</div>'
}
function drawCards(p){
  document.querySelectorAll('[data-star]').forEach(c=>{
    const id=Number(c.dataset.star)
    cameo(c.getContext('2d'),id,29,44,0,id===p.look?.hero?p.look.dye:0,1,p.skin)
  })
}
function summonButtons(s){
  return '<div class="pulls">'+[1,5].map(n=>btn('pullStars','Призвать ×'+n+'<small>'+price*n+' ✦</small>',n,n===5,s.sparks<n*price)).join('')+'</div>'+
    (s.sparks<price?'<p class="note">До призыва ещё '+(price-s.sparks)+' ✦. Каждые два повтора или три верных ответа дают по искре.</p>':'')
}
const rewardText=r=>'+'+r.sparks+' ✦'+(r.dust?' · +'+r.dust+' пыли':'')
export function observatory(get,show,save,refresh,state){
  let kind=0,focus=9,skip=null,dye=0,returnPage='album'
  const still=()=>state.paused||matchMedia('(prefers-reduced-motion: reduce)').matches
  const scene=(id,config={})=>portal($('.portal'),{id,kind:cast[id].kind,skin:get().skin,still:still(),...config})
  function checkIn(){
    if(document.hidden)return
    if(login(get()))save()
  }
  function redraw(){
    const p=get(),s=sky(p)
    $('#constellation').hidden=!!state.viewer
    $('#embers').textContent=s.streak
    $('#sparkBalance').textContent=s.sparks+' ✦'
    $('#albumCount').textContent=s.owned.length+' / '+cast.length
    $('#streakBtn').classList.toggle('fresh',s.seen!==s.last)
    flame($('#fireBadge'),s.streak>=7);crystal($('#starBadge'))
    const c=$('#miniCast').getContext('2d')
    c.clearRect(0,0,50,45);cameo(c,p.look?.pet??22,24,43,0,0,1.22)
  }
  function calendar(){
    checkIn()
    const date=new Date(),day=date.getDate(),p=get(),s=sky(p)
    if(s.seen!==s.last){s.seen=s.last;save();redraw()}
    const m=date.getMonth(),year=date.getFullYear(),end=new Date(year,m+1,0).getDate()
    const offset=(new Date(year,m,1).getDay()+6)%7
    const days=s.month===monthId(date)?s.days:[]
    const current=s.last===stamp(date)
    const reward=current?gift(day,s.streak,days.length):null
    show('Огонёк','<div class="camp"><canvas id="bonfire" width="15" height="16"></canvas><div><strong>'+s.streak+'</strong> дн. подряд<small>Рекорд · '+s.best+' дн.</small></div></div>'+
      (reward?'<div class="paid">За вход уже начислено '+rewardText(reward)+'</div>':'<p class="note">Проверьте дату устройства. Повторная награда недоступна.</p>')+
      '<div class="month"><b>'+date.toLocaleDateString('ru',{month:'long',year:'numeric'})+'</b><span>'+days.length+' / '+end+' дн.</span></div>'+
      '<div class="dates">'+['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(d=>'<small>'+d+'</small>').join('')+'<i></i>'.repeat(offset)+
      Array.from({length:end},(_,i)=>{
        const n=i+1
        return '<div class="'+(days.includes(n)?'kept':n<day?'missed':'')+(n===day?' current':'')+'">'+n+'<small>'+(days.includes(n)?'✓':n<day?'—':n%5===0?'10 ✦':'4 ✦')+'</small></div>'
      }).join('')+'</div>'+
      '<div class="milestones"><span>До +20 ✦ за 7 дней</span><b>'+ (7-s.streak%7)+' дн.</b><span>20 входов за месяц · +30 ✦</span><b>'+Math.min(20,days.length)+'/20</b></div>'+
      '<p class="note">Награды приходят автоматически. В даты, кратные трём, ещё +2 пыли. Пропуск прерывает серию, но сохраняет дни месяца. Серия продолжается и в следующем месяце.</p>'+btn('summon','К призыву · '+s.sparks+' ✦',kind,true))
    flame($('#bonfire'),s.streak>=7)
  }
  function summon(k){
    if(k===0||k===1)kind=k
    const s=sky(get()),pity=s.pity[kind]
    focus=s.priority?.[kind]??(kind?21:9)
    show('Звёздный призыв',wallets(s)+tabs(kind,'summon')+board+
      '<div class="summonSwitch">'+btn('cycleStar','‹',-1)+'<div id="featured"></div>'+btn('cycleStar','›',1)+'</div>'+
      '<div id="priority"></div><div class="pity"><span>До 4★ или выше · '+(5-pity[0])+'</span><b>До 5★ · '+(50-pity[1])+'</b></div>'+
      '<progress class="wishing" value="'+pity[1]+'" max="50"></progress>'+summonButtons(s)+
      '<div class="starLinks">'+btn('oddsStar','Шансы')+btn('album','Коллекция',kind)+btn('historyStar','История')+'</div>'+
      (get().stars?btn('meltStars','Обменять звёзды плаща ×'+get().stars+' на '+get().stars*2+' искр'):'')+
      btn('roster','Инвентарь · '+label(kind),kind)+
      '<p class="note">Стрелки меняют только просмотр. Призыв случайный. Приоритет повышает шанс внутри редкости, без гарантии. За дубликат дают пыль для обмена.</p>')
    cycleStar(0)
  }
  function cycleStar(dir){
    const pool=cast.filter(v=>v.kind===kind)
    focus=pool[(pool.findIndex(v=>v.id===focus)+dir+pool.length)%pool.length].id
    const it=cast[focus]
    $('.portal').outerHTML=board
    $('#featured').innerHTML=stars(it)+'<b>'+it.name+'</b><small>'+it.effect+'</small>'
    const s=sky(get()),fav=cast[s.priority?.[kind]]
    $('#priority').innerHTML=btn('prefer',fav===it?'★ Снять приоритет':'☆ В приоритет · '+it.name,it.id)+
      '<small>Случайный призыв · шанс '+chance(s,it).toLocaleString('ru',{maximumFractionDigits:2})+'%'+(fav&&fav!==it?' · ★ '+fav.name:'')+'</small>'
    scene(focus)
  }
  function prefer(id){
    if(cast[id]?.kind!==kind)return
    const s=sky(get())
    s.priority??=[null,null]
    s.priority[kind]=s.priority[kind]===id?null:id
    save()
    if($('#priority'))cycleStar(0)
    else summon(kind)
  }
  function oddsStar(){
    const s=sky(get()),rates=rate(s.pity[kind])
    show('Правила призыва',wallets(s)+'<h3>'+label(kind)+' · ближайший призыв</h3>'+
      [3,4,5].map((n,i)=>'<div class="rate"><span>'+stars({stars:n})+'</span><b>'+rates[i]+'%</b><small>Обычно '+[79,20,1][i]+'%</small></div>').join('')+
      '<p>Сначала выпадает редкость. Внутри неё у выбранного героя или питомца вес 1,35 вместо 1. Приоритет сохраняется до смены. После 4 попыток без 4★ и выше следующая даст 4★ (99%) или 5★ (1%). После 49 без 5★ следующая всегда 5★. Получение нужной редкости обнуляет соответствующий счётчик.</p>'+
      '<p>У героев и питомцев отдельные гарантии. Набор ×5 — пять последовательных призывов. Повторы приносят 1, 3 или 8 пыли за 3★, 4★ или 5★. Обменяйте пыль на любого недостающего в коллекции.</p>'+
      '<h3>Как получать искры</h3><p>На старте +50. Затем за вход от 4 в день, за 2 повтора +1 ('+s.reps+'/2), за 3 верных ответа в уроках +1 ('+s.lessons+'/3). За первую победу на волне +3, на волне босса +6, за этаж башни +4, за недельную награду склепа +5.</p>'+btn('summon','К призыву',kind))
  }
  function historyStar(){
    const s=sky(get())
    returnPage='historyStar'
    show('Последние 30 призывов',wallets(s)+(s.history.length?faceCards(s.history.map(r=>({...r,tag:r.dust?'+'+r.dust+' пыли':'Новый'}))):'<p>История появится после первого призыва.</p>')+btn('summon','К призыву',kind))
    drawCards(get())
  }
  function pullStars(count){
    if(skip&&$('#skipStar'))return
    const p=get(),s=sky(p),rows=draw(p,kind,count)
    if(!rows)return summon(kind)
    // Commit the whole batch before the first frame. Skipping and reloading cannot reroll it.
    save();refresh()
    const best=rows.reduce((a,b)=>cast[b.id].stars>cast[a.id].stars?b:a)
    const id=best.id
    show('Звёздный призыв',board+'<p class="gold">Созвездие пробуждается…</p><button class="secondary" data-act="skipReveal" id="skipStar">Пропустить</button>')
    const current=$('#skipStar')
    const finish=()=>{
      if(!current.isConnected||!$('#modal').open)return
      skip=null
      returnPage='album'
      const it=cast[id]
      show(count===1?it.name:'Результаты призыва',wallets(s)+(count===1?board+'<div class="displayName">'+stars(it)+'<strong>'+(best.dust?'Повтор · +'+best.dust+' пыли':'В коллекции!')+'</strong></div>'+talent(it)+'<p class="note">'+it.story+'</p>'+btn('inspectStar',it.kind?'К питомцу':'К герою',id,true):
        '<div class="revealed">'+faceCards(rows.map(r=>({...r,tag:r.dust?'+'+r.dust+' пыли':'Новый!'})))+'</div>'+'<p class="note">Выберите карточку, чтобы взять героя или питомца с собой.</p>')+
        summonButtons(s)+btn('summon','Вернуться к призыву',kind))
      if(count===1)scene(id)
      else drawCards(p)
    }
    skip=finish
    if(still())finish()
    else scene(id,{opening:true,finish})
  }
  function album(k){
    if(k===0||k===1)kind=k
    const p=get(),s=sky(p)
    returnPage='album'
    show('Коллекция · '+s.owned.length+'/'+cast.length,wallets(s)+tabs(kind,'album')+
      '<div class="packTools">'+btn('roster','В инвентарь',kind)+btn('summon','Призыв · 10 ✦',kind)+'</div><p class="packHelp">Нажми на карточку, чтобы увидеть бонусы. За пыль ✧ можно выбрать недостающего '+(kind?'питомца':'героя')+'.</p>'+
      faceCards(cast.filter(it=>it.kind===kind).map(({id,cost})=>{
        const owned=s.owned.includes(id),used=id===p.look?.[kind?'pet':'hero']
        return {id,locked:!owned,tag:used?'С вами':owned?'Открыто':cost+' ✧'}
      }))+btn('summon','К призыву',kind,true))
    drawCards(p)
  }
  function inspectStar(id,colour){
    const it=cast[id],p=get(),s=sky(p)
    if(!it)return
    kind=it.kind
    const active=p.look?.[kind?'pet':'hero']===id,owned=s.owned.includes(id)
    dye=colour??(active?p.look.dye||0:0)
    const wearing=active&&(kind||(p.look.dye??0)===dye)
    show(it.name,wallets(s)+board+'<div class="displayName">'+stars(it)+'<b>'+(owned?'В коллекции':'Не получен')+'</b></div>'+
      talent(it)+comparison(p,it)+
      (kind?'<p class="packHelp">Можно взять вместе с питомцем из лавки.</p>':
        '<div class="modes starTabs">'+['Родной','Иней','Закат'].map((name,i)=>'<button data-act="starDye" data-id="'+i+'" aria-pressed="'+(dye===i)+'">'+name+'</button>').join('')+'</div><p class="note">Расцветка меняет только внешность. Бонус героя работает во всех боях.</p>')+
      (!owned?'<p class="packHelp">Случайный '+(kind?'питомец':'герой')+' за 10 искр. Для точного выбора нужно '+it.cost+' пыли. Пыль дают за дубликаты.</p>'+
        btn('prefer',s.priority?.[kind]===id?'★ Снять приоритет':'☆ В приоритет · '+it.name,id)+btn('summon','Призыв · '+label(kind),kind,true)+btn('dustTrade','Получить за '+it.cost+' пыли',id,false,s.dust<it.cost):
        state.fight.outcome==='running'?'<p>Смена доступна после боя.</p>':
        btn('starWear',wearing?(kind?'Отпустить отдыхать':'Вернуть Странника'):kind?'Взять с собой':active?'Сменить расцветку':'Выбрать героя',id,true))+
      btn('roster','В инвентарь · '+label(kind),kind)+
      (returnPage==='roster'?'':btn(returnPage,returnPage==='album'?'К коллекции':'К истории',kind))+
      '<p class="note">'+it.story+'</p>')
    focus=id;scene(id,{dye})
  }
  function starWear(id){
    if(state.fight.outcome==='running'||focus!==id)return
    const p=get(),key=kind?'pet':'hero'
    if(p.look?.[key]===id&&(kind||(p.look.dye??0)===dye))delete p.look[key]
    else if(!wearLook(p,id,dye))return
    save();refresh();inspectStar(id)
  }
  const pack=roster(state,get,show,save,refresh,id=>{returnPage='roster';inspectStar(id)})
  return {checkIn,redraw,actions:{...pack,prefer,calendar,summon,album,inspectStar:id=>inspectStar(id),cycleStar,starWear,starDye:i=>inspectStar(focus,i),
    meltStars:()=>{if(melt(get())){save();refresh();summon(kind)}},
    dustTrade:id=>{if(exchangeDust(get(),id)){save();refresh();inspectStar(id,dye)}},
    pullStars,skipReveal:()=>skip?.(),oddsStar,historyStar}}
}
