import {areas,items,grades,tints,ensureGear,equipment,equip,build,encounter,tick,settle,claimWave} from './battle.js'
import {equipmentIcon,dressed} from './art.js'
import {progress} from './engine.js'

const $=s=>document.querySelector(s)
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
    '<div class="grow"><strong>'+item.name+'</strong><small>'+item.effect+'</small></div>'+
    (showAction?'<button data-act="equip" data-id="'+item.id+'" '+(active&&item.slot==='weapon'?'disabled':'')+'>'+label+'</button>':'')+'</div>'
}
export function adventure(state,getProfile,save,show,refresh,outfits,close){
  let key='',viewer=false
  function redraw(data,remote){
    viewer=!!remote
    ensureGear(data)
    state.gear=equipment(data)
    const next=JSON.stringify([viewer,data.wave,data.prize,data.worn,data.totals,data.kneeling])
    if(key!==next&&(!state.fight||state.fight.outcome!=='running'||viewer!==state.viewer)){
      key=next
      state.fight=encounter(data.prize?{...data,wave:data.wave-1}:data)
      if(data.prize){
        state.fight.mobs=[]
        state.fight.hero.x=92
        state.fight.outcome='won'
      }
      state.viewer=viewer
    }
    const f=state.fight
    $('#zone').textContent='Локация '+String(Math.ceil(f.wave/3)).padStart(2,'0')+' · '+((f.wave-1)%3+1)+'/3'
    $('#area').textContent=areas[f.zone]
    const gear=state.gear
    $('#equipment').innerHTML='Снаряжение <span class="slots">'+slot(gear.weapon)+slot(gear.helm)+slot(gear.cloak)+'</span>'
    $('#equipment').disabled=viewer
    paint()
    hud()
  }
  function hud(){
    const f=state.fight
    const active=f.outcome==='running'
    const won=f.outcome==='won'
    const lost=f.outcome==='lost'
    const label=won?'Победа · волна '+f.wave:lost?'Поражение · '+f.wave:'Волна '+f.wave+(f.boss?' · Босс':'')
    const hint=viewer?'Управление на телефоне':won?'Сундук с экипировкой':lost?'Смените вещи или потренируйтесь':active?
      'HP '+f.hero.hp+' / '+f.hero.max+' · Врагов '+f.mobs.filter(m=>m.hp>0).length:
      f.boss?f.mobs[0].name+' и стражи':[...new Set(f.mobs.map(m=>m.name))].join(' · ')
    const action=viewer?'На телефоне':won?'Открыть':lost?'Повторить':active?(state.paused?'Продолжить':'В бою'):'В бой'
    for(const [id,value] of [['#waveLabel',label],['#waveHint',hint],['#fight',action]]){
      if($(id).textContent!==value)$(id).textContent=value
    }
    $('#fight').disabled=viewer||active&&!state.paused
  }
  function advance(dt){
    const f=state.fight
    if(viewer||f.outcome==='ready')return
    if(f.outcome!=='running'){
      f.fx=f.fx.filter(v=>(v.life-=dt)>0)
      for(const v of [f.hero,...f.mobs]){v.hit=0;v.swing=0;v.walk=false}
      return
    }
    tick(f,dt)
    if(settle(getProfile(),f)){
      save()
      $('#dot').hidden=false
    }
    hud()
  }
  function fight(){
    if(viewer)return
    const p=getProfile()
    if(p.prize){
      const it=claimWave(p)
      save();refresh()
      show('Награда за волну '+(p.wave-1),'<div class="loot"><canvas data-pixel="chest"></canvas></div>'+
        (it?itemRow(it,p):'<h3>Звезда коллекции ✦</h3>')+
        '<button class="primary" data-act="inventory">Инвентарь</button><button class="secondary" data-act="close">К следующей волне</button>')
      paint()
      return
    }
    if(state.paused){state.paused=false;refresh()}
    if(state.fight.outcome!=='running'){
      state.fight=encounter(p)
      state.fight.outcome='running'
    }
    hud()
  }
  function inventory(tab=0){
    if(viewer)return
    if(tab===3){outfits();return}
    const p=getProfile(),s=build(p)
    const type=['weapon','helm','cloak'][tab]
    const owned=p.gear.map(id=>items[id]).filter(it=>it.slot===type).sort((a,b)=>b.rank-a.rank)
    const info=progress(p)
    show('Инвентарь',
      '<div class="loadout"><canvas id="paper"></canvas><div><strong>'+ (s.magic?'Маг':'Рыцарь')+'</strong><br>HP '+s.hp+' · Броня '+s.armor+
      '<br>Урон '+s.damage+' · '+(1/s.speed).toFixed(2).replace('.',',')+' уд/с<br>Ослабление '+s.weaken+'%</div></div>'+
      (p.prize?'<button class="secondary" data-act="wavePrize">Открыть сундук волны</button>':'')+
      '<div class="gearTabs">'+['Оружие','Шлем','Плащ','Цвет'].map((name,i)=>'<button data-act="gearTab" data-id="'+i+'" aria-pressed="'+(i===tab)+'">'+name+'</button>').join('')+'</div>'+
      (owned.map(it=>itemRow(it,p,state.fight.outcome!=='running')).join('')||'<p>Пока пусто. Зачистите волну или выполните задание, чтобы получить снаряжение.</p>')+
      (state.fight.outcome==='running'?'<p class="warning">Снаряжение можно менять между боями.</p>':'')+
      '<p class="note">Сила усиливает меч, мана — посох. Выносливость даёт здоровье, ловкость ускоряет атаки. Эффекты вещей действуют только в бою.</p>'+
      '<div class="rankline">'+grades.map((g,i)=>'<b style="color:'+tints[i]+'">'+g+' · '+[50,28,14,6,2][i]+'%</b>').join('')+'</div>'+
      '<p class="note">Начальные шансы рангов. S — легендарный. Собранные ранги исключаются, их шанс распределяется между остальными. Вещи не повторяются. После полной коллекции выпадают звёзды.</p>'+
      '<p>Собрано '+p.gear.length+' / '+items.length+' · До замка '+(200-info.distance%200).toLocaleString('ru-RU')+' м</p>')
    dressed($('#paper'),p.skin,state.gear)
    paint()
  }
  function dress(id){
    if(viewer||state.fight.outcome==='running')return
    const p=getProfile()
    if(!equip(p,id))return
    save();refresh()
    inventory(['weapon','helm','cloak'].indexOf(items[id].slot))
  }
  return {redraw,advance,hud,actions:{fight,inventory:()=>inventory(),gearTab:inventory,equip:dress,wavePrize:()=>{close();fight()}}}
}
