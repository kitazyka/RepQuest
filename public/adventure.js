import {controls} from './controls.js'
import {intercept,hasTrial} from './trials.js'
import {equipmentHeader,paintMembers} from './roster.js'
import {charms} from './market.js'
import {familiar} from './sprites.js'
import {departments} from './village.js'
import {runes} from './estate.js'
import {sealType,unlocked} from './campaign.js'
import {slots,prices,craft,route,armory,forge,odds,stock,buy,areas,items,grades,tints,ensureGear,equipment,equip,build,encounter,tick,settle,claimWave} from './battle.js'
import {equipmentIcon,dressed,shopIcon} from './art.js'
import {progress} from './engine.js'

const $=s=>document.querySelector(s)
const slotLabels=['Оружие','Шлем','Плащ','Кольцо']
const setHint='Странник · любые ранги. Две вещи дают +3 брони, три ещё и щит на 15% HP в начале боя.'
export function planButton(p,earned=false){
  return '<button class="secondary" data-act="catalog">'+(earned?'Чертёж +1 · ':'')+'Заказать вещь · чертежей '+p.plans+'</button>'
}
function compare(p,item){
  const before=build(p)
  const after=build({...p,worn:{...p.worn,[item.slot]:item.id}})
  return [['damage','урон'],['hp','HP'],['armor','броня'],['weaken','защита','%'],['shield','щит','%'],['speed','уд/с']].map(([key,title,unit=''])=>{
    const d=key==='speed'?Number((1/after.speed-1/before.speed).toFixed(2)):after[key]-before[key]
    return d?'<span class="'+(d>0?'gain':'cost')+'">'+title+' '+(d>0?'+':'')+d.toLocaleString('ru')+unit+'</span>':''
  }).filter(Boolean).join(' · ')
}
function slot(item){
  return item?'<span class="slot" style="--t:'+item.color+'"><canvas data-gear="'+item.id+'"></canvas><b>'+item.grade+'</b></span>':'<span class="slot"><em>+</em></span>'
}
function paint(){
  document.querySelectorAll('canvas[data-gear]').forEach(c=>equipmentIcon(c,items[c.dataset.gear]))
}
function itemRow(item,p,showAction=true){
  const active=p.worn[item.slot]===item.id
  const label=active?(item.slot==='weapon'?'В руке':'Снять'):item.slot==='weapon'?'Взять':'Надеть'
  return '<div class="gearRow" style="--t:'+item.color+'">'+slot(item)+
    '<div class="grow"><strong>'+item.name+'</strong><small>'+item.effect+'</small>'+
      (showAction&&!active?'<small>'+compare(p,item)+'</small>':'')+'</div>'+
    (showAction?'<button data-act="equip" data-id="'+item.id+'" '+(active&&item.slot==='weapon'?'disabled':'')+'>'+label+'</button>':'')+'</div>'
}
export function adventure(state,getProfile,save,show,refresh,outfits,close,path,trial){
  let key='',viewer=false
  const pad=controls(state,getProfile,show,close,()=>{key='';refresh()})
  function redraw(data,remote){
    viewer=!!remote
    ensureGear(data)
    state.gear=equipment(data)
    const next=JSON.stringify([viewer,data.wave,data.prize,data.look,data.worn,data.totals,data.study?.points,data.charm,data.pet,data.kneeling,data.perks,data.potions,data.rune,data.gadgets,data.house])
    if(key!==next&&(!state.fight||!state.fight.demo&&state.fight.outcome!=='running'||viewer!==state.viewer)){
      key=next
      state.fight=!viewer&&!data.prize?pad.create(data):encounter(data.prize?{...data,wave:data.wave-1}:data)
      if(data.prize){
        state.fight.mobs=[]
        state.fight.hero.x=92
        state.fight.outcome='won'
      }
      state.viewer=viewer
    }
    const f=state.fight
    $('#zone').textContent='Локация '+String(Math.ceil(f.wave/3)).padStart(2,'0')+' · '+((f.wave-1)%3+1)+'/3'
    Array.from($('#routeMarks').children).forEach((el,i)=>el.classList.toggle('filled',i<=(f.wave-1)%3))
    $('#area').textContent=route[Math.floor((f.wave-19)/3)]?.[0]||({4:'Замок Тео',5:'Зал рукописей',6:'Тронный зал'})[Math.ceil(f.wave/3)]||areas[f.zone]
    const gear=state.gear
    $('#equipment').innerHTML='Инвентарь <span class="slots">'+slot(gear.weapon)+slot(gear.helm)+slot(gear.cloak)+slot(gear.ring)+'</span>'
    $('#equipment').disabled=viewer
    paint()
    hud()
  }
  function hud(){
    const f=state.fight
    const active=f.outcome==='running'
    const won=f.outcome==='won'
    const lost=f.outcome==='lost'
    const seal=!f.demo&&!viewer&&!active&&!won&&sealType(getProfile())
    const pass=seal&&getProfile().realm?.pass>=8
    const label=f.demo?'Проба · '+(won?'Победа':lost?'Поражение':'Лес'):seal?'Волна '+f.wave+(pass?' · Проход открыт':' · Печать'):won?'Победа · волна '+f.wave:lost?'Поражение · '+f.wave:'Волна '+f.wave+(f.boss?' · Босс':'')
    const hint=f.demo&&!active?(lost?'Попробуй сначала убрать ведьму':'Проба завершена · без наград'):seal?(pass?'За занятия':'Любые занятия · '+(getProfile().realm?.pass||0)+' / 8'):viewer?'Управление на телефоне':won?'Сундук за победу':lost?'Смените вещи или потренируйтесь':active?
      'HP '+f.hero.hp+' / '+f.hero.max+' · Врагов '+f.mobs.filter(m=>m.hp>0).length:
      f.boss?f.mobs[0].name+(hasTrial(f.wave)?' · испытание':' и стражи'):[...new Set(f.mobs.map(m=>m.name))].join(' · ')
    const action=f.demo&&!active?'Вернуться':seal?(pass?'В бой':'Снять'):viewer?'На телефоне':won?'Открыть':lost?'Повторить':active?(state.paused?'Продолжить':'В бою'):'В бой'
    for(const [id,value] of [['#waveLabel',label],['#waveHint',hint],['#fight',action]]){
      if($(id).textContent!==value)$(id).textContent=value
    }
    pad.render(f,viewer)
    $('#fight').disabled=viewer||active&&!state.paused
  }
  function advance(dt){
    const f=state.fight
    if(viewer||f.trial||f.outcome==='ready')return
    if(f.outcome!=='running'){
      f.fx=f.fx.filter(v=>(v.life-=dt)>0)
      for(const v of [f.hero,...f.mobs]){v.hit=0;v.swing=0;v.walk=false}
      return
    }
    tick(f,dt)
    if(f.demo){hud();return}
    if(f.drink){
      f.drink=false
      const p=getProfile()
      p.potions=Math.max(0,p.potions-1)
      save()
    }
    if(intercept(f)){trial.choose();hud();return}
    if(settle(getProfile(),f)){
      if(!getProfile().prize){save();refresh();return}
      save()
      $('#dot').hidden=false
      $('#todayButton').classList.add('available')
      $('#todayButton').setAttribute('aria-label','Дела на сегодня, есть награды')
    }
    hud()
  }
  function fight(){
    if(viewer)return
    const p=getProfile()
    if(state.fight.demo)return pad.end()
    if(p.prize){
      const {item:it,coins}=claimWave(p)
      save();refresh()
      show('Награда за волну '+(p.wave-1),'<div class="loot"><canvas data-pixel="chest"></canvas></div>'+
        '<p class="gold">За победу · '+((p.wave-1)%3?'+3 искры':'+6 искр')+'</p>'+(it?itemRow(it,p):planButton(p,true))+(coins?'<p class="gold">+'+coins+' монет</p><button class="secondary" data-act="shop">В магазин</button>':'')+
        '<button class="primary" data-act="inventory">Инвентарь</button><button class="secondary" data-act="close">К следующей волне</button>')
      paint()
      if((p.wave-1)%3===0&&p.story.length<unlocked(p)){
        const button=document.createElement('button')
        button.className='primary';button.dataset.act='scene';button.dataset.id=p.story.length
        button.textContent='Новая глава · читать сейчас →'
        $('#content').prepend(button)
      }
      return
    }
    if(sealType(p))return path.openSeal()
    if(state.paused){state.paused=false;refresh()}
    if(state.fight.outcome!=='running'){
      state.fight=pad.create(p)
      state.fight.outcome='running'
    }
    hud()
  }
  function inventory(tab=0){
    if(viewer)return
    if(tab===4){outfits();return}
    const p=getProfile(),s=build(p)
    const type=slots[tab]
    const owned=p.gear.map(id=>items[id]).filter(it=>it.slot===type).sort((a,b)=>b.rank-a.rank)
    const info=progress(p)
    const job=['Рыцарь','Маг','','','Стрелок','Налётчик','Копейщик','Разведчик','','Берсерк','Арбалетчик','Чародей'][s.kind]
    show('Инвентарь',equipmentHeader(p,s,job)+
      (p.prize?'<button class="secondary" data-act="wavePrize">Открыть сундук волны</button>':'')+
      '<div class="gearTabs">'+['Оружие','Шлем','Плащ','Кольцо','Цвет'].map((name,i)=>'<button data-act="gearTab" data-id="'+i+'" aria-pressed="'+(i===tab)+'">'+name+'</button>').join('')+'</div>'+
      (owned.map(it=>itemRow(it,p,state.fight.outcome!=='running')).join('')||'<p>Пока пусто. Зачистите волну или выполните задание, чтобы получить снаряжение.</p>')+
      '<div class="packTools"><button data-act="runes">Руна · '+(runes[p.rune]?.[0]||'выбрать')+'</button>'+
      '<button data-act="charms">'+(charms[p.charm]?.[0]||'Талисман · выбрать')+'</button></div>'+
      '<div class="packTools">'+planButton(p)+'<button data-act="shop">Магазин · ◉ '+p.coins+'</button></div>'+
      (s.set?'<p class="note">'+s.set+'/3 · '+setHint+'</p>':'')+
      (state.fight.outcome==='running'?'<p class="warning">Снаряжение можно менять между боями.</p>':'')+
      '<details class="effects"><summary>Боевые эффекты и шансы из сундуков</summary><p class="note">Сила усиливает меч, булаву и секиру, ловкость — лук, кинжал и арбалет, мана — посох и сферу. Выносливость даёт здоровье, ловкость ускоряет атаки. Эффекты вещей действуют только в бою.</p>'+
      '<div class="rankline">'+grades.map((g,i)=>'<b style="color:'+tints[i]+'">'+g+' · '+odds[i].toLocaleString('ru')+'%</b>').join('')+'</div>'+
      '<p class="note">55% на снаряжение и 45% на 5–10 монет и чертёж. Полностью собранный ранг тоже даёт монеты и чертёж.</p>'+
      '<p>Собрано '+p.gear.length+' / '+items.length+' · До замка '+(200-info.distance%200).toLocaleString('ru-RU')+' м</p></details>')
    paintMembers(p)
    dressed($('#paper'),p.skin,state.gear)
    paint()
  }
  function dress(id){
    if(viewer||state.fight.outcome==='running')return
    const p=getProfile()
    if(!equip(p,id))return
    save();refresh()
    inventory(slots.indexOf(items[id].slot))
  }
  function shop(id){
    const p=getProfile(),active=state.fight.outcome==='running'
    const bought=!active&&Number.isInteger(id)&&buy(p,id)
    const scroll=$('#modal').scrollTop
    if(bought){save();refresh()}
    show('Магазин',departments(0)+'<div class="wallet"><strong>◉ '+p.coins+' монет</strong><span>Зелья × '+p.potions+'</span></div>'+
      '<button class="secondary" data-act="walletGuide">Мои ресурсы · как потратить ›</button>'+
      (active?'<p>Покупки доступны между боями.</p>':'')+
      (bought?'<p role="status">Куплено · '+stock[id][0]+'</p>':'')+
      '<button class="shopBanner" data-act="pets"><canvas id="companions" width="72" height="32"></canvas><span><b>Спутники героя</b><small>Шесть питомцев · от 24 монет</small></span></button>'+
      '<button class="secondary" data-act="armory">Оружейная · от 20 монет</button>'+
      [2,4,5,6,7,8,9,0,1,3].map(i=>{
        const [name,price,desc]=stock[i]
        const owned=p.perks.includes(i)
        return '<div class="goods"><canvas data-shop="'+i+'"></canvas><div><small>'+(['Напарник','Питомец','Расходник','Способность'][i]||'Улучшение')+'</small><strong>'+name+'</strong></div>'+
          '<button data-act="shop" data-id="'+i+'" '+(owned||active||p.coins<price?'disabled':'')+'>'+(owned?'Активно':'◉ '+price)+'</button><p>'+desc+'</p></div>'
      }).join('')+'<p class="note">Монеты выпадают из сундуков. Нажмите на цену для покупки. Покупки из лавки действуют автоматически. Зелья расходуются по одному.</p>')
    const petsCanvas=$('#companions').getContext('2d')
    for(const [i,id] of [1,0,5].entries())familiar(petsCanvas,id,13+i*22,28-i%2*4,120)
    if(bought)$('#modal').scrollTop=scroll
    document.querySelectorAll('[data-shop]').forEach(c=>shopIcon(c,Number(c.dataset.shop)))
  }
  let rank=0,section=0
  function catalog(){
    if(viewer)return
    const p=getProfile()
    const list=items.filter(it=>it.rank===rank&&it.slot===slots[section])
    show('Заказ снаряжения','<div class="wallet"><strong>✧ '+p.plans+' черт.</strong><span>Собрано '+p.gear.length+' / '+items.length+'</span></div>'+
      '<p class="note">Сундук без вещи даёт 1 чертёж. Выберите ранг и предмет, чтобы примерить его перед заказом.</p>'+
      '<div class="ranks">'+grades.map((g,i)=>'<button data-act="catalogRank" data-id="'+i+'" style="--tier:'+tints[i]+'" aria-pressed="'+(rank===i)+'">'+g+'<small>'+prices[i]+' ✧</small></button>').join('')+'</div>'+
      '<div class="gearTabs">'+slotLabels.map((t,i)=>'<button data-act="catalogSlot" data-id="'+i+'" aria-pressed="'+(i===section)+'">'+t+'</button>').join('')+'</div>'+
      (section?'<p class="note">'+setHint+'</p>':'')+
      list.map(it=>'<button class="gearRow offer" style="--t:'+it.color+'" data-act="previewGear" data-id="'+it.id+'">'+slot(it)+
        '<span class="grow"><strong>'+it.name+'</strong><small>'+it.effect+'</small></span><b>'+(p.gear.includes(it.id)?'✓':prices[rank]+' ✧')+'</b></button>').join('')+
      '<button class="secondary" data-act="gearTab" data-id="'+section+'">К инвентарю</button>')
    paint()
  }
  function previewGear(id,made=false){
    if(viewer)return
    const p=getProfile(),it=items[id]
    const owned=p.gear.includes(id),price=prices[it.rank],balance=p.plans-price
    const next={...p,worn:{...p.worn,[it.slot]:id}},s=build(next)
    const current=items[p.worn[it.slot]]
    const active=state.fight.outcome==='running'
    show(made?'Заказ готов':'Примерка',itemRow(it,p,false)+
      '<div class="loadout"><canvas id="paper"></canvas><div>Урон '+s.damage+' · '+(1/s.speed).toLocaleString('ru',{maximumFractionDigits:2})+' уд/с<br>HP '+s.hp+' · Броня '+s.armor+'<br>Ослабление '+s.weaken+'% · Щит '+s.shield+'%</div></div>'+
      '<p>Сейчас · '+(current?.name||'пусто')+'</p><p>'+(compare(p,it)||'Базовые показатели без изменений')+'</p>'+
      (section?'<p class="note">'+setHint+'</p>':'')+
      (active?'<p>Заказы и смена вещей доступны между боями.</p>':owned?
        (current===it?'<p>Уже надето</p>':'<button class="primary" data-act="equip" data-id="'+id+'">Экипировать</button>'):
        '<button class="primary" data-act="makeGear" data-id="'+id+'" '+(balance<0?'disabled':'')+'>'+(balance<0?'Не хватает '+(-balance)+' ✧':'Создать за '+price+' ✧')+'</button>')+
      '<button class="secondary" data-act="catalog">К заказам · '+p.plans+' ✧</button>')
    dressed($('#paper'),p.skin,equipment(next))
    paint()
  }
  function makeGear(id){
    if(viewer||state.fight.outcome==='running'||!craft(getProfile(),id))return
    save();refresh();previewGear(id,true)
  }
  function weapons(id){
    const p=getProfile(),active=state.fight.outcome==='running'
    if(!active&&forge(p,id)){save();refresh()}
    show('Оружейная',planButton(p)+'<div class="wallet">◉ '+p.coins+' монет</div>'+
      armory.map(n=>itemRow(items[n],p,false)+
        (p.gear.includes(n)?'<button class="secondary" data-act="gearTab" data-id="'+slots.indexOf(items[n].slot)+'">В инвентаре →</button>':
        '<button class="secondary" data-act="armory" data-id="'+n+'" '+(active||p.coins<20?'disabled':'')+'>Купить за 20 монет</button>')).join('')+
        '<button class="secondary" data-act="shop">К магазину</button>')
    paint()
  }
  return {redraw,advance,hud,actions:{...pad.actions,fight,shop,catalog,catalogRank:i=>{rank=i;catalog()},catalogSlot:i=>{section=i;catalog()},previewGear,makeGear,armory:weapons,inventory:()=>inventory(),gearTab:inventory,equip:dress,wavePrize:()=>{close();fight()}}}
}
