import {realm,regions,region,road,coverage,spots,goal,hire,change,crew,buildings,refund,rank,kindOf,produce,millTime,siege,step,resolve} from './realm.js'
import {painter,building,cell,colors} from './landscape.js'
import {tools} from './art.js'

const $=s=>document.querySelector(s)
const btn=(a,t,i=0,main=false)=>'<button class="'+(main?'primary':'secondary')+'" data-act="'+a+'" data-id="'+i+'">'+t+'</button>'
const size='width="276" height="220"'
const help='Любой засчитанный повтор или верный ответ в занятиях даёт 1 дерево сразу, ещё 1 на лесопилке и 1 шаг до волны.'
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
    editing=false
    refresh()
  }
  function display(){
    const r=land(),n=r.won,cost=goal(n),s=$('#supply')
    label('#province',region(n)+' ›')
    label('#timber','Дерево · '+r.wood+' ›')
    label('#plots',editing?'Готово':'Строить')
    label('#threat',play?wave(play.plan.won):wave(n))
    label('#orders',play?'Стены · '+play.f.hp+'/'+play.f.max:r.blocked?'Прорыв':r.charge+' / '+cost)
    s.max=play?play.f.enemies.length:cost;s.value=play?play.f.kills:r.charge
    const hint=editing?'Нажми «+» на земле или выбери здание для улучшения.':play?'Оборона идёт сама. '+btn('finishReplay','К итогу ›'):
      r.blocked?'Прорыв! Перестрой защиту. Шаги сохранены. '+btn('replay','Посмотреть ›'):
      produced?'За время работы лесопилка дала '+produced+' дерева. '+btn('sawmill','Заказы ›'):
      r.report?'Волна '+(r.report.won+1)+' отбита'+(n%5===0?' · Новый регион!':' · Стены '+r.report.hp+'/'+(r.report.crew&8?5:3))+' '+btn('replay','Повтор ›'):
      'До атаки ещё '+(cost-r.charge)+'. Делай повторы или отвечай на вопросы.'
    if($('#report').dataset.hint!==hint){$('#report').dataset.hint=hint;$('#report').innerHTML=hint}
  }
  function refresh(){
    if(state.viewer)return
    const r=land()
    const wood=produce(r)
    if(wood)produced+=wood
    ally=party.support()
    const changed=resolve(r,ally?.level||0)
    if(changed||wood)save()
    if(changed){editing=false;produced=0;play=null}
    display()
  }
  function replay(){
    const r=land()
    if(!r.report)return
    editing=false;produced=0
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
    paint(play?.plan||{...r,ally:ally?.level},get(),state.paused?0:t,play?.f,editing)
  }
  function commit(){
    editing=false;produced=0
    save();close();refresh()
  }
  function guide(){
    show('Как растёт замок','<p>'+help+'</p><p>Набери шаги, и враги сами пойдут по дороге слева к замку. Башни стреляют автоматически. Каждый пропущенный враг снимает одно сердце стены. Босс разбивает ворота сразу.</p><p>Каждая пятая победа расширяет замок и открывает новый край. Каждые 30 волн начинается новый круг с теми же постройками. После поражения перестрой защиту или найми бойца. Все шаги сохраняются.</p><p>Нажми «Строить». Точки на дороге покажут, куда достают башни. Нажми на участок для постройки. Разбор возвращает дерево полностью. Деревья и украшения бесплатны.</p>'+btn('practice','К занятиям',0,true)+btn('close','К замку'))
  }
  function sawmill(){
    refresh()
    const r=land()
    show('Лесопилка','<h3>Дерево · '+r.wood+'</h3><p>'+help+'</p><p>Осталось заказов · '+r.logs+'. Один заказ занимает '+Math.ceil(millTime(r)/1000)+' с. Пока ты вне игры, работа продолжается до конца очереди.</p><p>Поставь ещё одну лесопилку или улучши эту, чтобы ускорить производство. Изменение пил начинает текущий заказ заново.</p>'+btn('practice','К занятиям',0,true)+btn('close','К замку'))
    produced=0;display()
  }
  function provinces(){
    const r=land(),n=r.won
    show('Карта похода','<p>Отбито волн · '+n+'. Победи босса на каждой пятой волне, чтобы укрепить замок и сменить край.</p>'+
      regions.map((title,i)=>{
        const start=Math.floor(n/30)*30+i*5
        return '<div class="provinceRow '+(start<=n&&n<start+5?'active':'')+'"><b>'+title+' · '+(start+1)+'–'+(start+5)+'</b><small>'+(n>=start+5?'Завоёван':n>=start?'Отбито '+(n-start)+' / 5':'Впереди')+' · '+['Мороз и мортиры','Маяки и знамёна','Ветряки','Обсерватории','Золотые дубы','Новый круг обороны'][i]+'</small></div>'
      }).join('')+'<h3>Цвет крепости</h3><div class="buildList">'+colors.map((c,i)=>'<button data-act="crest" data-id="'+i+'" style="border-bottom:5px solid '+c+'">'+['Алый','Синий','Золотой','Сирень','Бирюза','Роза'][i]+(r.flag===i?' ✓':'')+'</button>').join('')+'</div>'+btn('close','К замку'))
  }
  function recruit(){
    const r=land()
    show('Гарнизон','<p>Дерево · '+r.wood+'. Бойцы остаются на службе и сами выходят на защиту.</p>'+
      crew.map(([name,price,min,tip],i)=>'<h3>'+name+'</h3><p>'+tip+'</p>'+(r.crew&(1<<i)?'<b>В строю</b>':r.won<min?'<small>После волны '+min+'</small>':r.wood<price?'<small>Нужно дерева · '+price+'</small>':btn('hireUnit','Нанять за '+price,i,true))).join('')+
      '<h3>Подкрепление</h3><p id="aid"></p><p class="note">На подмогу приходит лучник самого продвинутого друга из сохранённых карточек с островом. Его сила растёт с каждым захваченным регионом до IV уровня. Обновите карточки у обоих, чтобы помогать друг другу без одновременного входа.</p>'+btn('close','К замку'))
    $('#aid').textContent=ally?ally.name+' · лучник ур. '+ally.level:'Обменяйтесь карточками во вкладке «Друзья».'
  }
  function plot(i){
    const r=land(),v=r.map[i],k=kindOf(v),l=rank(v)
    selected=i
    const option=(j)=>{
      const [name,cost,min,tip]=buildings[j],price=cost*(v?l+1:1)
      const lock=r.won<min
      const range=j<4?'<small>Клеток под огнём · '+coverage(i,j,v?l+1:1).length+'</small>':''
      return '<button data-act="placeLand" data-id="'+j+'" '+(lock||price>r.wood?'disabled':'')+'><canvas width="42" height="36" data-land="'+j+'"></canvas><b>'+(v?'До ур. '+(l+1):name)+'</b><small>'+tip+'</small>'+range+'<strong>'+(lock?'После волны '+min:price?price+' дерева':'Бесплатно')+'</strong></button>'
    }
    show(v?buildings[k][0]:'Выбери постройку','<p>В запасе · '+r.wood+' дерева'+(v&&k<5?' · Уровень '+l:'')+'</p>'+
      (v?'<p>'+buildings[k][3]+'</p>'+(k<5&&l<4?'<div class="buildList">'+option(k)+'</div>':'')+
        (k===4&&r.map.filter(n=>kindOf(n)===4).length===1?'<p>Нужна хотя бы одна лесопилка.</p>':btn('placeLand','Разобрать'+(refund(v)?' · вернуть '+refund(v):''),-1)):
        '<div class="buildList">'+buildings.slice(0,5).map((_,j)=>option(j)).join('')+'</div><h3>Украшения</h3><div class="buildList">'+buildings.slice(5).map((_,j)=>option(j+5)).join('')+'</div>')+btn('close','Назад'))
    document.querySelectorAll('[data-land]').forEach(el=>building(tools(el.getContext('2d')),21,31,+el.dataset.land,1,0,colors[r.flag]))
  }
  canvas.onclick=e=>{
    if(play||state.viewer)return
    const b=canvas.getBoundingClientRect(),i=cell((e.clientX-b.left)*276/b.width,(e.clientY-b.top)*220/b.height)
    if(spots.includes(i))plot(i)
    else if(i===41)provinces()
    else if(road.includes(i))guide()
  }
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!state.viewer)refresh()})
  setInterval(()=>{if(!document.hidden&&!state.viewer&&!$('dialog[open]'))refresh()},10000)
  function loop(t){requestAnimationFrame(loop);frame(t)}
  requestAnimationFrame(loop)
  return {refresh,actions:{worldMap:()=>tabs(false),march:()=>tabs(true),provinces,replay,finishReplay,recruit,sawmill,landGuide:guide,
    plots:()=>{play=null;editing=!editing;display()},
    crest:i=>{if(colors[i]){land().flag=i;commit()}},
    placeLand:k=>{if(change(land(),selected,k))commit()},
    hireUnit:i=>{if(hire(land(),i))commit()}
  }}
}
