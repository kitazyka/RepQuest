import {position as buildingPoint,pinFor,roomFor,schools,schoolOf,recruitClass,nearestDeposit,campLimit,materialCost,fieldOrder,affordable,resources,deposit,dispatch,recall,inCamp,distance,campSite,setCamp,train,deploy,supplyAt} from './settlement.js'
import {painter} from './valley.js'
import {blueprint,lineBetween,finishJobs} from './masonry.js'
import {mapView} from './mapview.js'
import {harvesting,houseKind,beds,loc,keep,vicinity,lanes,assign,handName,hirePrice,hireLimit,hireHand,jobSites,jobs,fortify,stoneCost,directions,walls} from './frontier.js'
import {realm,regions,region,upgradeable,spots,hire,change,crew,buildings,refund,rank,kindOf,produce,millTime,siege,step,resolve} from './realm.js'
import {building,colors} from './landscape.js'
import {tools} from './art.js'

const $=s=>document.querySelector(s)
const btn=(a,t,i=0,main=false)=>'<button class="'+(main?'primary':'secondary')+'" data-act="'+a+'" data-id="'+i+'">'+t+'</button>'
const size='width="1088" height="774"'
const help='Каждый повтор или верный ответ даёт дерево и заказ на лесопилке. Ещё за каждое занятие рабочий сможет сделать рейс. Коснись рабочего или открой «Поселение». Назначь его на лесопилку, в каменоломню, в мастерскую или отправь за деревом, камнем или углём. Кнопка «Нанять» добавляет до четырёх рабочих. Пока есть рейсы, рабочий будет возвращаться с грузом. Забери его в дозор, когда хватит ресурсов. Новый житель появляется через 12 часов. За каждый повтор и верный ответ ожидание сокращается на 10 минут. Замок даёт первое место, ещё три открывают жилые дома. В режиме «Авто» рабочий выбирает, чего не хватает, и сам тратит доступные рейсы. В разделе «Войска» поставь центр и выбери «Автонабор», чтобы обучить до трёх бойцов за ресурсы. Мечники бьют по группе, щиты удерживают врагов, лучники прикрывают издалека. Кнопка ◑ над картой переключает автоматическую смену дня и ночи, ночь и день.'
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

  let school=0,clockSaved=false,repaint=true,turn=0,brush=4,preview=[],origin=-1
  const hints=['Рисуй стену с поворотами. Блок стоит 1 дерево, до 4 ярусов. Для сдвига карты используй два пальца.','Проведи по земле, чтобы выкопать ров. Подъём замедляет врагов.','Насыпь · 1 дерево за слой. С высоты дозорные стреляют дальше.','Сними верхний блок или отмени чертёж. Дерево вернётся в запас.','Коснись земли для постройки или здания для улучшения.']
  let order=null,message='',lastSupport=0,light=0
  function display(){
    repaint=true
    const r=land(),n=r.won,s=$('#supply')
    label('#province',region(n)+' ›')
    label('#timber','Дерево '+r.wood+'\nКамень '+r.stone+' · Уголь '+r.coal)
    $('#command').hidden=!order?.type
    if(order?.type)company(r)
    label('#daylight',['◑','☾','☀'][light])
    $('#plans').hidden=!editing||!!order
    if(!editing||order){selected=-1;preview=[];origin=-1}
    else{
      document.querySelectorAll('#brushes [data-act="brush"]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.id===brush)))
      tray(r)
    }
    const canReplay=r.report?.map.length===r.map.length
    label('#plots',order?'Отмена':editing?'Готово':'Строить')
    label('#threat',play?wave(play.plan.won):wave(n))
    const remaining=Math.ceil(Math.max(0,r.next-Date.now())/1000)
    const time=[Math.floor(remaining/3600),Math.floor(remaining/60)%60,remaining%60].map(n=>String(n).padStart(2,'0')).join(':')
    label('#orders',play?'Стены · '+play.f.hp+'/'+play.f.max:time)
    label('#lanes',lanes((play?.plan.won??n)%90).map(i=>directions[i]).join(' · '))
    $('#rush').disabled=!!play||!!order
    label('#rush',play?'Осада':r.blocked?'Повторить':'Начать раньше')
    s.max=play?play.f.enemies.length:10800;s.value=play?play.f.kills:10800-remaining
    const hint=message||(order?handName(order.id)+' · Укажи место для дозора на карте.':editing?hints[brush]:play?'Оборона идёт сама. '+btn('finishReplay','К итогу ›'):
      r.queue.some(q=>q.tool==='haul')?'Идёт добыча · рейсов в запасе '+r.shifts:
      r.queue.length?'Рабочие на стройке · в очереди '+r.queue.length:
      r.blocked?'Прорыв! Измени защиту и повтори волну. '+(canReplay?btn('replay','Посмотреть ›'):''):
      r.report?(r.report.count>1?'За время отсутствия отбито '+r.report.count+' волн':'Волна '+(r.report.won+1)+' отбита')+' · Стены '+r.report.hp+'/'+walls(r.report)+' '+(canReplay?btn('replay','Повтор ›'):''):
      produced?'Лесопилка дала '+produced+' дерева. '+btn('sawmill','Заказы ›'):
      'Открой «Поселение» и отправь рабочего за ресурсами.')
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
    const born=r.born
    const changed=resolve(r,ally?.level||0,Date.now(),early===true)
    const now=Date.now()
    const terrainChanged=r.queue.some(q=>q.end<=now&&q.tool!=='haul')
    const done=finishJobs(r,now)+dispatch(r,now)
    if(changed||wood||done||!clockSaved){save();clockSaved=true}
    if(terrainChanged)paint.invalidate()
    if(done)message=born<r.born?'В поселении пополнение! Новый рабочий сам выберет занятие.':''
    if(changed){order=null;message='';editing=false;produced=0;play=null}
    display()
  }
  function replay(){
    const r=land()
    if(!r.report||r.report.map.length!==r.map.length)return
    camera.center(true)
    editing=false;order=null;message='';produced=0
    play={plan:r.report,f:siege(r.report),start:performance.now()}
    if(r.unseen){r.unseen=false;save()}
    display()
  }
  function finishReplay(){play=null;camera.center();display()}
  function frame(t){
    if(!canvas.offsetWidth||document.hidden||$('dialog[open]')||state.viewer){
      if(play)play.start=t-play.f.t*65
      return
    }
    if(!repaint&&!camera.dirty&&t-last<(play?30:45))return
    const r=land()
    if(play&&play.plan!==r.report)play=null
    if(r.unseen&&!play&&!editing)replay()
    last=t
    if(play){
      while(!play.f.done&&play.f.t<(t-play.start)/65)step(play.f)
      if(play.f.done)finishReplay()
      else if(play.f.kills!==+$('#supply').value||play.f.hp!==play.prevHp){play.prevHp=play.f.hp;display()}
    }
    repaint=false
    paint(play?.plan||{...r,ally:ally?.level},get(),state.paused?0:t,play?.f,editing,turn,preview,camera,selected,order?-1:choice,order,light,aimed,school)
  }
  function commit(){
    editing=false;order=null;message='';produced=0
    play=null;save();close();refresh()
  }
  function guide(){
    show('Как растёт замок','<p>'+help+'</p><p>Волны идут раз в три часа. «Начать раньше» запускает атаку и новый отсчёт. Вне игры волны рассчитываются до первого поражения. Противники обходят стены или ломают их, если обход слишком длинный. Рабочие чинят проломы после осады. Башни стреляют автоматически. Каждый пропущенный враг снимает одно сердце стены. Босс разбивает ворота сразу.</p><p>Каждая пятая победа расширяет замок и открывает новый край. Каждые 90 волн начинается новый круг с теми же постройками. После поражения перестрой защиту или найми бойца. Ресурсы и постройки сохраняются.</p><p>Приближай двумя пальцами или кнопкой +. Перетаскивай карту. «Обзор» покажет весь остров. Нажми «Строить», выбери «Стена» и проведи линию. Для ещё одного яруса повтори линию. Выбери «Здания» для отдельных построек. Рабочие сами берут чертежи. При атаке учитываются только готовые блоки. Каждый рабочий помогает со стройкой. Дозорные на высоте стреляют дальше. Разбор возвращает дерево полностью. Деревья и украшения бесплатны.</p>'+btn('practice','К занятиям',0,true)+btn('close','К замку'))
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
      r.orders.map(([job,i],j)=>btn('labor',handName(j)+' · '+jobs[job]+'  ('+position(i)+') ›',j)).join('')+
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
    show(handName(j)+' · назначение',btn('station','Дозор · выбрать точку на карте',-1,true)+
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
    recall(r,j);dispatch(r,Date.now())
    commit()
    message=handName(j)+' · '+jobs[job]+' ('+position(i)+')'
    display()
  }
  function station(i){
    if(i===-1){
      close();play=null;order={id:person};message='';editing=true;display()
    }else post(person,jobSites.indexOf(kindOf(land().map[i])),i)
  }
  function command(type='work',id=0,p=null){
    if(play||state.viewer)return
    order={type,id,p};editing=true;message=''
    selected=-1;preview=[];origin=-1
    display()
    const rail=$('#crewRail'),active=rail.querySelector('[aria-pressed=true]')
    if(active)rail.scrollLeft=active.offsetLeft-(rail.clientWidth-active.offsetWidth)/2
  }
  function chooseHand(id){
    if(order?.p==null)camera.focus(paint.locate('work',id))
    command('work',id,order?.p)
  }
  function hireWorker(){
    const r=land()
    if(hireHand(r)){
      dispatch(r,Date.now())
      save()
      command('work',r.orders.length-1)
      camera.center()
      message='Рабочий в режиме «Авто». Можно выбрать ресурс или производство.'
    }else{
      const {wood,stone}=hirePrice(r)
      message='Для найма нужно '+wood+' дерева'+(stone?' и '+stone+' камня':'')+'.'
    }
    display()
  }
  function company(r){
    const {type,id,p}=order,now=Date.now()
    const time=end=>Math.ceil(Math.max(0,end-now)/1000)+' с'
    const cards=$('#crewRail'),actions=$('#crewActions')
    const button=(act,i,text,off=false,pressed=false)=>'<button data-act="'+act+'" data-id="'+i+'"'+(off?' disabled':'')+(pressed?' aria-pressed="true"':'')+'>'+text+'</button>'
    let title='',rail='',buttons=''
    for(const el of document.querySelectorAll('#command [data-act="rosterTab"]'))el.setAttribute('aria-pressed',String((type==='work'?0:type==='hero'||type==='crew'?-1:1)===+el.dataset.id))
    const growth=$('#growth')
    growth.hidden=type!=='work'
    if(!growth.hidden){
      const min=Math.max(0,Math.ceil((r.nextBirth-now)/60000))
      label('#birthClock',r.nextBirth?'Новый житель через '+Math.floor(min/60)+' ч '+min%60+' мин':r.born===4?'Все дома заселены':'Для роста нужен дом')
      $('#newHouse').hidden=beds(r)===4
    }
    const hiring=$('#hireHand')
    hiring.hidden=type!=='work'||r.hired>=hireLimit
    if(!hiring.hidden){
      const {wood,stone}=hirePrice(r)
      label('#hireHand small',wood+' дер.'+(stone?' · '+stone+' кам.':''))
    }
    if(type==='work'){
      rail=r.orders.map(([job],j)=>{
        const trip=r.queue.find(q=>q.hand===j)
        const status=trip?(trip.tool==='haul'?resources[deposit(trip.i)].name:'Стройка')+' · '+time(trip.end):harvesting(job)?'Ждёт рейс':jobs[job]
        return button('chooseHand',j,handName(j)+'<small>'+status+'</small>',false,j===id)
      }).join('')
      const [job]=r.orders[id]
      if(p!=null){
        const res=resources[supplyAt(r,p)]
        title=res?res.name+' · +'+res.amount+' '+res.label+' за рейс. Выбери рабочего.':'Место занято.'
        buttons=button('sendHand',p,'Отправить · '+handName(id),!res)+button('plotHere',p,'Строить здесь')
      }else{
        title='Рейсы · '+r.shifts+'. '+(!r.shifts?'Занятие даёт рейс и ускоряет рост на 10 мин.':job===7?'Авто · добывает то, чего меньше.':'Выбери добычу или производство на карте.')
        buttons=button('autoWorker',id,'Авто',false,job===7)+resources.map((v,j)=>button('nearest',j,v.name)).join('')+
          button('standDown',id,job>=4?'Отозвать':'Дозор')
      }
    }else if(type==='hero'||type==='crew'){
      title=type==='hero'?'Герой у ворот · Крепость '+r.fort+' / 6':crew[id][0]+' · '+crew[id][3]
      buttons=button('recruit',0,'Гарнизон и укрепления')
    }else{
      rail=r.camps.map((v,j)=>button('chooseCamp',j,schools[v.type??0].name+' '+(j+1)+'<small>'+(v.ready>now?time(v.ready):r.bows.filter(b=>b.camp===j).length+' / 3')+'</small>',false,type==='camp'&&j===id)).join('')
      if(r.camps.length<campLimit)rail+=button('chooseCamp',-1,'+ Центр<small>Выбрать тип</small>',false,type==='camp'&&id===-1)
      rail+=r.bows.map((b,j)=>button('chooseBow',j,schools[schoolOf(r,b)].unit+' '+(j+1)+'<small>'+(b.ready>now?time(b.ready):'В строю')+'</small>',b.ready>now,type==='bow'&&id===j)).join('')
      if(type==='bow'){
        const spec=schools[schoolOf(r,r.bows[id])]
        title=spec.unit+' · '+spec.tip+' Коснись новой позиции.'
        buttons=button('sendBow',id,'На позицию',!p)
      }else if(id===-1||p){
        const ok=p&&campSite(r,p,id),spec=schools[school]
        const valid=id===-1?affordable(r,spec.cost):r.camps[id].ready<=now
        if(id===-1){
          title=materialCost(spec.cost)+' · '+spec.tip+' '+(!valid?'Не хватает ресурсов.':p&&!ok?'Мало места.':'Укажи поляну.')
          buttons=schools.map((v,j)=>button('chooseSchool',j,v.name,false,j===school)).join('')
        }else title=!valid?'Сначала дождись постройки.':!ok?'Не хватает места.':'Перенести центр на эту поляну?'
        buttons+=button('pitch',id,id===-1?'Строить':'Перенести',!ok||!valid)
      }else{
        const camp=r.camps[id],team=r.bows.filter(b=>b.camp===id)
        const spec=schools[camp.type??0],training=team.find(b=>b.ready>now)
        title=camp.ready>now?'Стройка · '+time(camp.ready):training?'Обучение · '+time(training.ready):team.length===3?'Центр заполнен. Бойцы уже в дозоре.':camp.waiting?'Ждём ресурсы':spec.unit+' · 18 с'
        if(team.length<3){
          title+=' · За бойца '+materialCost(spec.training)
          buttons=button('trainBow',id,'Обучить',camp.ready>now||training||camp.auto||!affordable(r,spec.training))+
            button('recruitClass',id,camp.auto?'Стоп набора':'Автонабор до 3',false,camp.auto)
        }
      }
    }
    label('#crewNote',message||title)
    for(const [el,html] of [[cards,rail],[actions,buttons]])if(el.dataset.value!==html){
      // A timer tick must not replace the button under a player's finger.
      const offset=el.scrollLeft
      if(el===cards&&el.dataset.value?.replace(/\d+ с/g,'')===html.replace(/\d+ с/g,'')){
        const labels=[...html.matchAll(/<small>([^<]*)<\/small>/g)]
        el.querySelectorAll('small').forEach((node,j)=>{if(node.textContent!==labels[j][1])node.textContent=labels[j][1]})
      }else el.innerHTML=html
      el.dataset.value=html;el.scrollLeft=offset
    }
  }
  function sendHand(i){
    const r=land(),id=order.id
    if(fieldOrder(r,id,i)){
      recall(r,id)
      dispatch(r,Date.now())
      save()
      order.p=null
      message=handName(id)+' · '+resources[deposit(i)].name+'. '+(r.queue.some(q=>q.hand===id&&q.tool==='haul')?'Новый рейс начался.':'Выйдет после стройки или занятия.')
    }else message='Участок занят. Выбери другой.'
    display()
  }
  function nearest(k){
    const r=land()
    const i=nearestDeposit(r,k)
    if(i!=null)sendHand(i)
    else{message='Нет свободных участков.';display()}
  }
  function autoWorker(id){
    const r=land()
    if(r.orders[id][0]===7)return standDown(id)
    produce(r)
    recall(r,id)
    r.orders[id]=[7,r.orders[id][1]]
    dispatch(r,Date.now())
    save();command('work',id)
  }
  function standDown(id){
    const r=land()
    if(r.orders[id][0]<4){person=id;station(-1);return}
    const post=spots.find(i=>vicinity(i,keep)<=2&&!r.map[i]&&!inCamp(r,i)&&r.heights[i]>=0&&!r.orders.some(o=>o[1]===i))
    recall(r,id);assign(r,id,0,post??40);dispatch(r,Date.now())
    save();command('work',id)
  }
  function pitch(id){
    const r=land()
    if(setCamp(r,order.p,id,Date.now(),school)){
      paint.invalidate();save();command('camp',id<0?r.camps.length-1:id)
    }else{message='Проверь место и запас ресурсов.';display()}
  }
  function trainBow(id){
    const r=land()
    if(train(r,id,Date.now())){save();command('camp',id);$('#crewRail').scrollLeft=$('#crewRail').scrollWidth}
  }
  function sendBow(id){
    if(deploy(land(),id,order.p,Date.now())){
      save();order.p=null;message=schools[schoolOf(land(),land().bows[id])].unit+' '+(id+1)+' держит позицию.'
    }else message='Укажи свободное место вне рва, замка и ворот.'
    display()
  }
  let aimed=null,choice=0,deckKey=''
  const options=[0,20,16,4,5,6,1,14,7,2,18,17,13,3,8,15,19,9,10,11]
  function plot(i,p){
    const r=land()
    aimed=buildingPoint(r,i,r.map[i]?undefined:pinFor(i,p))
    editing=true;brush=4;selected=i;message=''
    display()
  }
  function selectLand(k){
    if(land().map[selected])selected=-1
    choice=k;message=''
    display()
    const deck=$('#blueprints'),card=deck.querySelector('[data-id="'+k+'"]')
    if(card)deck.scrollLeft=card.offsetLeft-(deck.clientWidth-card.offsetWidth)/2
  }
  function tray(r){
    const deck=$('#blueprints'),bar=$('#buildActions'),v=r.map[selected],k=v?kindOf(v):choice
    const l=v?rank(v):0,[name,cost,min,tip]=buildings[k]
    const lock=r.won<min,price=k===12?1:cost*(l+1)
    const lastMill=k===4&&v&&r.map.filter(n=>kindOf(n)===4).length===1
    const showDeck=brush===4&&!v
    $('#shelf').hidden=!showDeck
    if(showDeck){
      const key=[r.flag,r.won].join('/')
      if(key!==deckKey){
        deckKey=key
        deck.innerHTML=options.map(j=>{
          const [title,cost,level]=buildings[j],locked=r.won<level
          return '<button data-act="selectLand" data-id="'+j+'" class="'+(locked?'locked':'')+'">'+
            '<canvas width="42" height="36" data-land="'+j+'"></canvas><b>'+title+'</b><small>'+
            (locked?'Волна '+level:cost?'Дерево '+cost:'Бесплатно')+'</small></button>'
        }).join('')
        deck.querySelectorAll('canvas').forEach(el=>building(tools(el.getContext('2d')),21,31,+el.dataset.land,1,0,colors[r.flag]))
      }
      for(const el of deck.children)el.setAttribute('aria-pressed',String(+el.dataset.id===choice))
    }
    let note=message||hints[brush],buttons=''
    if(brush===4){
      const action=(j,text,disabled=false)=>'<button data-act="placeLand" data-id="'+j+'" '+(disabled?'disabled':'')+'>'+text+'</button>'
      const tight=selected>=0&&!v&&!roomFor(r,selected,aimed)
      const full=k===houseKind&&beds(r)+r.queue.filter(q=>Number.isInteger(q.tool)&&kindOf(q.tool)===houseKind).length>=4
      const blocked=full||selected<0||tight||lock||price>r.wood||!!r.damage[selected]
      const costText=price?' · '+price:''
      if(v){
        note=name+(upgradeable(k)?' · Ур. '+l:'')+' · '+tip
        if(lastMill)note+=' Оставь хотя бы одну лесопилку.'
        if(upgradeable(k)&&l<4)buttons+=action(k,'Улучшить'+costText,blocked)
        const occupied=k===houseKind&&beds(r)<=r.born
        if(occupied)note='Жилой дом · здесь уже живёт рабочий.'
        if(!lastMill&&!occupied)buttons+=action(-1,'Разобрать'+(refund(v)?' +'+refund(v):''))
        buttons+='<button data-act="brush" data-id="4">К списку</button>'
      }else{
        note=full?'Можно построить до трёх жилых домов.':message||(tight?'Слишком близко. Сдвинь постройку. ':lock?'Откроется после волны '+min+'. ':price>r.wood?'Нужно ещё '+(price-r.wood)+' дерева. ':selected<0?'Укажи клетку. ':'')+tip
        buttons=action(k,'Поставить'+costText,blocked)
      }
    }
    label('#planNote',note)
    bar.classList.toggle('occupied',!!v&&brush===4)
    if(bar.dataset.actions!==buttons){bar.dataset.actions=buttons;bar.innerHTML=buttons}
  }
  function placeLand(k){
    const r=land()
    if(!editing||order||brush!==4||selected<0)return
    if(change(r,selected,k,Date.now(),aimed)){
      if(!r.queue.some(q=>q.i===selected))paint.invalidate()
      message=k<0?'Разобрано. Выбери место.':r.queue.some(q=>q.i===selected)?'Чертёж принят. Выбери следующий участок.':'Готово. Выбери следующий участок.'
      selected=-1
      save()
    }else message='Проверь запас дерева и очередь работ.'
    display()
  }
  const camera=mapView(canvas,(x,y,hit)=>{
    if(play||state.viewer)return
    const structure=(!editing||order?.type==='work')&&paint.structure(x,y)
    const i=structure?.i??paint.pick(x,y)
    if(hit&&(!editing||order?.type==='work'||['hero','crew'].includes(order?.type))){
      if(hit.type==='work'&&order?.type==='work'&&order.id===hit.id&&i===land().orders[hit.id][1]&&supplyAt(land(),i)>=0){
        message='Уже работает здесь. Выбери другой участок или отзови рабочего.';display()
        return
      }
      return command(hit.type,hit.id)
    }
    const r=land(),p=structure?buildingPoint(r,i):paint.coords(x,y,i),camp=r.camps.findIndex(v=>distance(v,p)<=1.25)
    if(order?.type){
      if(order.type==='work'){
        const job=jobSites.indexOf(kindOf(r.map[i]))
        if(job>0){
          const id=order.id
          produce(r)
          if(assign(r,id,job,i)){
            recall(r,id);dispatch(r,Date.now());save();command('work',id)
            message=handName(id)+' · '+jobs[job];display()
          }
        }else if(supplyAt(r,i)>=0)sendHand(i)
        else{message='Коснись леса, камня, угля, лесопилки, каменоломни или мастерской.';display()}
      }else if(order.type==='hero'||order.type==='crew'){
        if(spots.includes(i)){order=null;plot(i,p)}
      }else if(i>=0){
        order.p=p;message='';display()
      }
      return
    }
    if(!editing){
      const bow=r.bows.findIndex(b=>b.ready<=Date.now()&&distance(b,p)<.38)
      if(bow>=0)return command('bow',bow)
      if(camp>=0)return command('camp',camp)
      const hand=r.orders.findIndex(([job,j])=>j===i&&harvesting(job))
      if(hand>=0)return command('work',hand)
      if(supplyAt(r,i)>=0)return command('work',0,i)
    }
    if(!order&&editing&&r.orders.some(([job,j])=>j===i&&harvesting(job))){
      message='Здесь идёт добыча. Отзови рабочего в «Поселении».';selected=-1;display();return
    }
    if(!order&&inCamp(r,i))return command('camp',camp>=0?camp:r.camps.findIndex(v=>inCamp({camps:[v]},i)))
    if(r.queue.some(q=>q.i===i)){message='Рабочие уже получили этот чертёж.';display();return}
    if(order){
      if(spots.includes(i))post(order.id,0,i)
      else{message='Выбери участок вне ворот и замка.';display()}
    }else if(spots.includes(i))plot(i,p)
    else if(editing){message='Замок и ворота заняты. Выбери другую клетку.';display()}
    else if(i===keep)recruit()
    else if(i>=0)guide()
  },(x,y,phase)=>{
    const i=paint.pick(x,y)
    if(phase==='cancel'){preview=[];origin=-1;return false}
    if(!editing||order||play||brush===4||state.viewer)return false
    if(phase==='start'){origin=i;preview=i<0?[]:[i]}
    if(origin<0)return false
    if(i>=0&&preview.at(-1)!==i)preview.push(...lineBetween(preview.at(-1),i).slice(1))
    if(phase==='end'){
      const r=land(),held=preview.some(j=>inCamp(r,j)||r.orders.some(([job,k])=>harvesting(job)&&k===j))
      const n=i<0?0:blueprint(r,origin,i,['wall','dig','raise','erase'][brush],Date.now(),[...new Set(preview)])
      message=n?(brush===3?'Разобрано · ':'Чертежей принято · ')+n:'Проверь место, запас дерева и очередь работ.'
      if(held&&brush!==3)message=(n?'Принято · '+n+'. ':'')+'Пропущены лагерь или место добычи. Рабочего можно отозвать.'
      origin=-1;preview=[]
      if(n){if(brush===3)paint.invalidate();save()}
      display()
    }
    return true
  },paint.actor)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!state.viewer)refresh()})
  setInterval(()=>{if(!document.hidden&&!state.viewer)refresh()},1000)
  function loop(t){requestAnimationFrame(loop);frame(t)}
  requestAnimationFrame(loop)
  return {refresh,actions:{zoomMap:camera.zoom,rotateLand:()=>{turn=(turn+1)%4},brush:i=>{brush=i;selected=-1;message='';display()},labor,station,fortify:()=>{if(fortify(land()))commit()},rush:()=>{if(!play&&!order&&!land().unseen)refresh(true)},worldMap:()=>tabs(false),march:()=>tabs(true),provinces,replay,finishReplay,recruit,sawmill,landGuide:guide,
    plots:()=>{play=null;message='';order=null;brush=4;editing=!editing;display()},
    crest:i=>{if(colors[i]){land().flag=i;commit()}},
    rosterTab:k=>command(k?'camp':'work',k&&!land().camps.length?-1:0),
    chooseHand,hireWorker,chooseCamp:id=>command('camp',id),chooseBow:id=>{camera.focus(paint.locate('bow',id));command('bow',id)},
    chooseSchool:k=>{school=k;message='';display()},
    newHouse:()=>{order=null;brush=4;selected=-1;selectLand(houseKind)},
    recruitClass:id=>{if(recruitClass(land(),id,Date.now())){save();command('camp',id)}},
    autoWorker,sendHand,nearest,standDown,pitch,trainBow,sendBow,plotHere:i=>{order=null;plot(i)},
    sunMode:()=>{light=(light+1)%3;message=['Автоматически · сутки за 3 минуты','Ночное освещение','Дневное освещение'][light];display()},
    placeLand,selectLand,pageLand:dir=>{const el=$('#blueprints');el.scrollBy({left:el.clientWidth*dir*.85,behavior:'smooth'})},
    hireUnit:i=>{if(hire(land(),i))commit()}
  }}
}
