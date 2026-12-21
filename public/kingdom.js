import {painter} from './valley.js'
import {blueprint,lineBetween,finishJobs} from './masonry.js'
import {mapView} from './mapview.js'
import {routes,loc,keep,lanes,assign,workerNames,jobSites,jobs,fortify,stoneCost,directions,walls} from './frontier.js'
import {realm,regions,region,upgradeable,coverage,spots,hire,change,crew,buildings,refund,rank,kindOf,produce,millTime,siege,step,resolve} from './realm.js'
import {building,colors} from './landscape.js'
import {tools} from './art.js'

const $=s=>document.querySelector(s)
const btn=(a,t,i=0,main=false)=>'<button class="'+(main?'primary':'secondary')+'" data-act="'+a+'" data-id="'+i+'">'+t+'</button>'
const size='width="1088" height="774"'
const help='Каждый повтор или верный ответ даёт дерево и заказ на лесопилке. Назначь рабочих в «Отряде», чтобы добывать камень, усиливать крепость и защищать любой участок.'
const wave=n=>'Волна '+(n+1)+(n%5===4?' · Босс':'')
const allies=r=>crew.filter((_,i)=>r.crew&(1<<i)).map(c=>c[0]).join(', ')||'Только герой'

export function visitLand(r,p,show){
  if(!r)return
  show('Владения друга','<canvas class="visiting" '+size+'></canvas><h3>'+region(r.won)+' · '+wave(r.won)+'</h3><p>Отряд · '+allies(r)+'</p><p>Сохранённый план острова. За каждые пять отбитых волн лучник этого друга становится сильнее, до IV уровня.</p>'+btn('backToFriend','К карточке друга'))
  const canvas=$('.visiting'),paint=painter(canvas)
  function frame(t){
    if(!canvas.isConnected||!$('#modal').open)return
    paint(r,p,t)
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)setTimeout(()=>requestAnimationFrame(frame),80)
  }
  frame(0)
}

export function kingdom(get,save,show,close,party,state){
  const stage=$('.stage'),canvas=$('#island'),paint=painter(canvas)
  const land=()=>realm(get())
  let ally=null,editing=false,selected=-1,play=null,last=0,produced=0
  const label=(id,value)=>{const e=$(id);if(e.textContent!==value)e.textContent=value}
  function tabs(march){
    if(state.viewer)return
    stage.classList.toggle('march',march)
    $('#worldTabs button').setAttribute('aria-pressed',String(!march))
    $('#worldTabs button:last-child').setAttribute('aria-pressed',String(march))
    editing=false;order=null;message=''
    refresh()
  }

  let turn=0,brush=4,preview=[],origin=-1
  const hints=['Проведи линию или коснись клетки. Блок стоит 1 дерево. Высота до 4 блоков.','Проведи по земле, чтобы выкопать ров. Подъём замедляет врагов.','Насыпь · 1 дерево за слой. С высоты дозорные стреляют дальше.','Сними верхний блок или отмени чертёж. Дерево вернётся в запас.','Коснись участка для постройки или улучшения здания.']
  let order=null,message='',lastSupport=0
  function display(){
    const r=land(),n=r.won,s=$('#supply')
    label('#province',region(n)+' ›')
    label('#timber','Дерево '+r.wood+' · Камень '+r.stone)
    $('#plans').hidden=!editing||!!order
    document.querySelectorAll('#brushes button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===brush)))
    label('#plots',order?'Отмена':editing?'Готово':'Строить')
    label('#threat',play?wave(play.plan.won):wave(n))
    const remaining=Math.ceil(Math.max(0,r.next-Date.now())/1000)
    const time=[Math.floor(remaining/3600),Math.floor(remaining/60)%60,remaining%60].map(n=>String(n).padStart(2,'0')).join(':')
    label('#orders',play?'Стены · '+play.f.hp+'/'+play.f.max:time)
    label('#lanes',lanes((play?.plan.won??n)%90).map(i=>directions[i]).join(' · '))
    $('#rush').disabled=!!play||!!order
    label('#rush',play?'Осада':r.blocked?'Повторить':'Начать раньше')
    s.max=play?play.f.enemies.length:10800;s.value=play?play.f.kills:10800-remaining
    const hint=message||(order?workerNames[order.id]+' · Укажи место для дозора на карте.':editing?hints[brush]:play?'Оборона идёт сама. '+btn('finishReplay','К итогу ›'):
      r.queue.length?'Рабочие на стройке · в очереди '+r.queue.length:
      r.blocked?'Прорыв! Измени защиту и повтори волну. '+btn('replay','Посмотреть ›'):
      r.report?(r.report.count>1?'За время отсутствия отбито '+r.report.count+' волн':'Волна '+(r.report.won+1)+' отбита')+' · Стены '+r.report.hp+'/'+walls(r.report)+' '+btn('replay','Повтор ›'):
      produced?'Лесопилка дала '+produced+' дерева. '+btn('sawmill','Заказы ›'):
      'Нажми «Строить» и проведи пальцем, чтобы возвести стену.')
    if($('#report').dataset.hint!==hint){$('#report').dataset.hint=hint;$('#report').innerHTML=hint}
  }
  function refresh(early=false){
    if(state.viewer)return
    const r=land()
    const wood=produce(r)
    if(wood)produced+=wood
    if(early===true||r.next<=Date.now()||Date.now()-lastSupport>8000){
      ally=party.support();lastSupport=Date.now()
    }
    const changed=resolve(r,ally?.level||0,Date.now(),early===true)
    const done=finishJobs(r,Date.now())
    if(changed||wood||done)save()
    if(done)message=''
    if(changed){order=null;message='';editing=false;produced=0;play=null}
    display()
  }
  function replay(){
    const r=land()
    if(!r.report)return
    editing=false;order=null;message='';produced=0
    play={plan:r.report,f:siege(r.report),start:performance.now()}
    if(r.unseen){r.unseen=false;save()}
    display()
  }
  function finishReplay(){play=null;display()}
  function frame(t){
    if(!canvas.offsetWidth||document.hidden||$('dialog[open]')||state.viewer){
      if(play)play.start=t-play.f.t*65
      return
    }
    const r=land()
    if(play&&play.plan!==r.report)play=null
    if(r.unseen&&!play&&!editing)replay()
    if(t-last<(play?32:75))return
    last=t
    if(play){
      while(!play.f.done&&play.f.t<(t-play.start)/65)step(play.f)
      if(play.f.done)finishReplay()
      else display()
    }
    paint(play?.plan||{...r,ally:ally?.level},get(),state.paused?0:t,play?.f,editing,turn,preview)
  }
  function commit(){
    editing=false;order=null;message='';produced=0
    play=null;save();close();refresh()
  }
  function guide(){
    show('Как растёт замок','<p>'+help+'</p><p>Волны идут раз в три часа. «Начать раньше» запускает атаку и новый отсчёт. Вне игры волны рассчитываются до первого поражения. Противники обходят стены или ломают их, если обход слишком длинный. Рабочие чинят проломы после осады. Башни стреляют автоматически. Каждый пропущенный враг снимает одно сердце стены. Босс разбивает ворота сразу.</p><p>Каждая пятая победа расширяет замок и открывает новый край. Каждые 90 волн начинается новый круг с теми же постройками. После поражения перестрой защиту или найми бойца. Ресурсы и постройки сохраняются.</p><p>Приближай двумя пальцами или кнопкой +. Перетаскивай карту. Нажми «Строить». Проведи линию стены. Для ещё одного яруса повтори линию. Выбери «Здания» для отдельных построек. Рабочие сами берут чертежи. При атаке учитываются только готовые блоки. Каждый рабочий помогает со стройкой. Дозорные на высоте стреляют дальше. Разбор возвращает дерево полностью. Деревья и украшения бесплатны.</p>'+btn('practice','К занятиям',0,true)+btn('close','К замку'))
  }
  function sawmill(){
    refresh()
    const r=land()
    show('Лесопилка','<h3>Дерево · '+r.wood+'</h3><p>'+help+'</p><p>Осталось заказов · '+r.logs+'. Один заказ занимает '+Math.ceil(millTime(r)/1000)+' с. Пока ты вне игры, работа продолжается до конца очереди.</p><p>Назначь рабочего, поставь ещё одну лесопилку или улучши эту, чтобы ускорить производство. Изменение пил начинает текущий заказ заново.</p>'+btn('practice','К занятиям',0,true)+btn('close','К замку'))
    produced=0;display()
  }
  function provinces(){
    const r=land(),n=r.won
    show('Карта похода','<p>Отбито волн · '+n+'. Победи босса на каждой пятой волне, чтобы укрепить замок и сменить край.</p>'+
      regions.map((title,i)=>{
        const start=Math.floor(n/90)*90+i*5
        return '<div class="provinceRow '+(start<=n&&n<start+5?'active':'')+'"><b>'+title+' · '+(start+1)+'–'+(start+5)+'</b><small>'+(n>=start+5?'Завоёван':n>=start?'Отбито '+(n-start)+' / 5':'Впереди')+' · '+lanes(start%90+4).length+' направления у босса'+'</small></div>'
      }).join('')+'<h3>Цвет крепости</h3><div class="buildList">'+colors.map((c,i)=>'<button data-act="crest" data-id="'+i+'" style="border-bottom:5px solid '+c+'">'+['Алый','Синий','Золотой','Сирень','Бирюза','Роза'][i]+(r.flag===i?' ✓':'')+'</button>').join('')+'</div>'+btn('close','К замку'))
  }

  function recruit(){
    const r=land()
    ally=party.support()
    show('Отряд','<div class="crewHead">Дерево '+r.wood+' · Камень '+r.stone+'</div><h3>Рабочие</h3>'+
      r.orders.map(([job,i],j)=>btn('labor',workerNames[j]+' · '+jobs[job]+'  ('+position(i)+') ›',j)).join('')+
      '<h3>Крепость · '+r.fort+' / 6</h3><p>Уровень даёт +1 к стенам и +7% к урону. На уровнях 2 и 4 приходит ещё по рабочему. Камень добывают на каменоломне за повторы и верные ответы.</p>'+
      (r.fort===6?'<b>Крепость достроена</b>':r.stone>=stoneCost(r)?btn('fortify','Укрепить за '+stoneCost(r)+' камня',0,true):'<b>Нужно камня · '+r.stone+' / '+stoneCost(r)+'</b>')+
      '<h3>Гарнизон</h3>'+
      crew.map(([name,price,min,tip],i)=>'<h3>'+name+'</h3><p>'+tip+'</p>'+(r.crew&(1<<i)?'<b>В строю</b>':r.won<min?'<small>После волны '+min+'</small>':r.wood<price?'<small>Нужно дерева · '+price+'</small>':btn('hireUnit','Нанять за '+price,i,true))).join('')+
      '<h3>Подкрепление</h3><p id="aid"></p><p class="note">На подмогу приходит лучник самого продвинутого друга из сохранённых карточек с островом.</p>'+btn('close','К замку'))
    $('#aid').textContent=ally?ally.name+' · лучник ур. '+ally.level:'Обменяйтесь карточками во вкладке «Друзья».'
  }
  const position=i=>loc(i).map(x=>x+1).join(', ')
  let person=0
  function labor(j){
    person=j
    const r=land()
    show(workerNames[j]+' · назначение',btn('station','Дозор · выбрать точку на карте',-1,true)+
      '<p>Во время осады дозорный стреляет по врагам. Поставь его на стену для дальности. В мирное время все помогают строить. На производстве он помогает между волнами.</p>'+
      jobSites.slice(1).map((k,id)=>{
        const sites=spots.filter(i=>kindOf(r.map[i])===k)
        return '<h3>'+jobs[id+1]+'</h3>'+(!sites.length?'<p>Сначала построй здание на острове.</p>':sites.map(i=>{
          const tip=['Скорость распила +50% от базовой','Камень +'+rank(r.map[i])+' за действие','Заказов +'+rank(r.map[i])+' за действие'][id]
          return btn('station',tip+' · '+position(i),i)
        }).join(''))
      }).join('')+btn('recruit','Назад к отряду'))
  }
  function post(j,job,i){
    const r=land()
    produce(r)
    if(!assign(r,j,job,i))return
    commit()
    message=workerNames[j]+' · '+jobs[job]+' ('+position(i)+')'
    display()
  }
  function station(i){
    if(i===-1){
      close();play=null;order={id:person};message='';editing=true;display()
    }else post(person,jobSites.indexOf(kindOf(land().map[i])),i)
  }
  function plot(i){
    const r=land(),v=r.map[i],k=kindOf(v),l=rank(v)
    selected=i
    const option=(j)=>{
      const [name,cost,min,tip]=buildings[j],price=j===12?1:cost*(v?l+1:1)
      const lock=r.won<min
      const range=(j<4||j===13||j===14)?'<small>Клеток на пути · '+coverage(i,j,v?l+1:1,routes(r.map,r.heights)).length+'</small>':''
      return '<button data-act="placeLand" data-id="'+j+'" '+(lock||price>r.wood?'disabled':'')+'><canvas width="42" height="36" data-land="'+j+'"></canvas><b>'+(v?'До ур. '+(l+1):name)+'</b><small>'+tip+'</small>'+range+'<strong>'+(lock?'После волны '+min:price?price+' дерева':'Бесплатно')+'</strong></button>'
    }
    show(v?buildings[k][0]:'Выбери постройку','<p id="plotWarning" role="status"></p><p>В запасе · '+r.wood+' дерева'+(v&&upgradeable(k)?' · Уровень '+l:'')+'</p>'+
      (v?'<p>'+buildings[k][3]+'</p>'+(upgradeable(k)&&l<4?'<div class="buildList">'+option(k)+'</div>':'')+
        (k===4&&r.map.filter(n=>kindOf(n)===4).length===1?'<p>Нужна хотя бы одна лесопилка.</p>':btn('placeLand','Разобрать'+(refund(v)?' · вернуть '+refund(v):''),-1)):
        '<div class="buildList">'+[0,12,16,4,1,14,2,17,13,3,15].map(option).join('')+'</div><h3>Украшения</h3><div class="buildList">'+[5,6,7,8,9,10,11,18,19].map(option).join('')+'</div>')+btn('close','Назад'))
    document.querySelectorAll('[data-land]').forEach(el=>building(tools(el.getContext('2d')),21,31,+el.dataset.land,1,0,colors[r.flag]))
  }
  const zoomMap=mapView(canvas,(x,y)=>{
    if(play||state.viewer)return
    const i=paint.pick(x,y)
    if(land().queue.some(q=>q.i===i)){message='Рабочие уже получили этот чертёж.';display();return}
    if(order){
      if(spots.includes(i))post(order.id,0,i)
      else{message='Выбери участок вне ворот и замка.';display()}
    }else if(spots.includes(i))plot(i)
    else if(i===keep)recruit()
    else if(i>=0)guide()
  },(x,y,phase)=>{
    const i=paint.pick(x,y)
    if(phase==='cancel'){preview=[];origin=-1;return false}
    if(!editing||order||play||brush===4||state.viewer)return false
    if(phase==='start')origin=i
    if(origin<0)return false
    if(i>=0)preview=lineBetween(origin,i)
    if(phase==='end'){
      const r=land(),n=i<0?0:blueprint(r,origin,i,['wall','dig','raise','erase'][brush])
      message=n?(brush===3?'Разобрано · ':'Чертежей принято · ')+n:'Проверь место, запас дерева и очередь работ.'
      origin=-1;preview=[]
      if(n)save()
      display()
    }
    return true
  })
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!state.viewer)refresh()})
  setInterval(()=>{if(!document.hidden&&!state.viewer)refresh()},1000)
  function loop(t){requestAnimationFrame(loop);frame(t)}
  requestAnimationFrame(loop)
  return {refresh,actions:{zoomMap,rotateLand:()=>{turn=(turn+1)%4},brush:i=>{brush=i;message='';display()},labor,station,fortify:()=>{if(fortify(land()))commit()},rush:()=>{if(!play&&!order&&!land().unseen)refresh(true)},worldMap:()=>tabs(false),march:()=>tabs(true),provinces,replay,finishReplay,recruit,sawmill,landGuide:guide,
    plots:()=>{play=null;message='';order=null;brush=0;editing=!editing;display()},
    crest:i=>{if(colors[i]){land().flag=i;commit()}},
    placeLand:k=>{if(change(land(),selected,k))commit();else{$('#plotWarning').textContent='Проверь запас дерева и очередь работ.';$('#modal').scrollTop=0}},
    hireUnit:i=>{if(hire(land(),i))commit()}
  }}
}
