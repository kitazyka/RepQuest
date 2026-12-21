import {encounter} from './battle.js'
import {engage,order,target,inside} from './tactics.js'

export function practiceFight(p){
  const basic={wave:3,totals:[0,0,0,0],worn:{weapon:p.worn?.weapon??0}}
  const f=engage(encounter(basic),p.look?.hero)
  // Keep the player's moves, with the same practice damage for all levels.
  Object.assign(f.stats,{damage:14,pulse:6,hp:125})
  f.hero.hp=f.hero.max=f.stats.hp
  const guard=engage(encounter({...basic,wave:1})).mobs[0]
  Object.assign(guard,{x:110,y:75})
  Object.assign(f.mobs[0],{x:151,y:100})
  f.mobs.push(guard)
  f.demo=true;f.outcome='running'
  return f
}
const $=s=>document.querySelector(s)
function label(el,value){if(el.textContent!==value)el.textContent=value}
export function controls(state,get,show,close,reset){
  let auto=false,start=null,previous=null
  try{auto=localStorage.getItem('rq-auto')==='1'}catch{}
  const stage=$('.stage'),world=$('.world'),mode=$('#controlMode'),bar=$('#actionBar')
  const hp=$('#vital'),intent=$('#intent'),keys=[...bar.querySelectorAll('.fightKeys button')]
  function create(p){
    const f=auto?encounter(p):engage(encounter(p),p.look?.hero)
    if(f.boss){
      const boss=f.mobs[0]
      boss.hp=boss.max=Math.ceil(boss.max*(auto?1.8:1.35))
      boss.power=Math.ceil(boss.power*1.17)
    }
    return f
  }
  function available(){
    const f=state.fight
    return !state.viewer&&!state.paused&&f?.tactics&&!f.trial&&f.outcome==='running'&&
      document.body.dataset.screen==='home'&&!$('dialog[open]')
  }
  function ability(id){if(available())order(state.fight,'skill',id)}
  function evade(){
    if(!available())return
    const f=state.fight,h=f.hero
    const lane=f.mobs.some(m=>m.hp&&m.cast?.type==='lane'&&inside(m.cast,h))
    order(f,'dash',lane?0:h.x>115?-1:1,h.y>92?-1:1)
  }
  world.addEventListener('pointerdown',e=>{
    if(!available()||e.target.closest('button')||!e.isPrimary||e.button!==0)return
    start={x:e.clientX,y:e.clientY,id:e.pointerId,f:state.fight}
    world.setPointerCapture(e.pointerId)
  })
  world.addEventListener('lostpointercapture',()=>{start=null})
  world.addEventListener('pointerup',e=>{
    if(!start||e.pointerId!==start.id||!available()||start.f!==state.fight)return
    const r=world.getBoundingClientRect(),dx=e.clientX-start.x,dy=e.clientY-start.y
    start=null
    if(Math.hypot(dx,dy)>19)order(state.fight,'dash',dx*230/r.width,dy*128/r.height)
    else order(state.fight,'tap',(e.clientX-r.left)*230/r.width,(e.clientY-r.top)*128/r.height)
  })
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||!available()||e.target.matches('input,textarea,select,[contenteditable]'))return
    const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.code]
    if(dir)order(state.fight,'dash',...dir)
    else if(e.code==='Digit1'||e.code==='Digit2')ability(Number(e.code.at(-1))-1)
    else return
    e.preventDefault()
  })
  function render(f,viewer){
    const running=f.outcome==='running',a=f.tactics,manual=running&&!!a&&!viewer
    const layout=manual?'combat':viewer||running||f.outcome==='won'||f.demo?'hidden':auto?'auto':'ready'
    if(previous!==layout){
      previous=layout
      stage.classList.toggle('steer',manual)
      mode.hidden=layout==='combat'||layout==='hidden'
      bar.hidden=!manual
      if(!mode.hidden)for(const b of mode.querySelectorAll('[data-act=combatMode]'))b.setAttribute('aria-pressed',String(Number(b.dataset.id)===Number(auto)))
    }
    if(!manual)return
    const h=f.hero
    label(hp,(f.demo?'Проба · ':'')+h.hp+'/'+h.max+' HP')
    const cast=f.mobs.find(m=>m.hp&&m.cast&&m.cast.type!=='heal'&&inside(m.cast,h))
    const ally=f.mobs.find(m=>m.hp&&m.cast?.type==='heal')
    label(intent,state.paused?'На паузе':a.freeze?'Время замерло':a.block?'Блок':cast?'Уходи из зоны!':ally?'Ведьма лечит!':target(f)?.name||'')
    keys.forEach((b,i)=>{
      const skill=a.skills[i],left=skill?skill.left:a.dash
      if(skill)label(b.children[1],skill.name)
      label(b.lastElementChild,left?left.toFixed(1)+' с':i===2?'Свайп':i?'Оружие':'Герой')
      const off=state.paused||left>0
      if(b.disabled!==off)b.disabled=off
    })
  }
  function end(){
    if(!state.fight.demo)return
    if($('#modal').open)close()
    state.fight=null
    reset()
  }
  function combatHelp(){
    const f=state.fight,a=f.tactics||engage(encounter(get()),get().look?.hero).tactics
    show('Как играть',(f.demo?'<p><b>Проба</b> · Урон и здоровье выровнены. Зелья не расходуются, наград нет.</p>':'')+'<p>Герой сам сближается и бьёт. Коснись врага, чтобы выбрать цель, или земли, чтобы отойти. Красная область показывает, куда ударит враг. Смотри на кольцо под ногами героя.</p>'+
      '<p><b>Свайп</b> — рывок в нужную сторону. Кнопка «Рывок» выбирает направление сама. На ПК работают стрелки и клавиши 1 и 2.</p>'+
      a.skills.map(s=>'<p><b>'+s.name+' · '+s.delay+' с</b> — '+s.tip+'</p>').join('')+
      (f.wave<=3?'<p>Гриб прикрывает соседей. Ведьма лечит раненых. Подведи врага под колбу алхимика и отпрыгни. У пня чередуются удары вдоль и поперёк поля.</p>':'')+
      '<button class="primary" data-act="close">Понятно</button>'+
      (f.demo?'<button class="secondary" data-act="endDemo">Выйти из пробы</button>':''))
  }
  function combatMode(i){
    if(state.viewer||state.fight.demo||state.fight.outcome==='running'||get().prize)return
    auto=!!i
    try{localStorage.setItem('rq-auto',String(+auto))}catch{}
    reset()
  }
  function forestDemo(){
    if(state.viewer||state.fight.outcome==='running'||get().prize)return
    state.fight=practiceFight(get())
    state.paused=false
    reset()
  }
  return {create,render,end,actions:{combatMode,forestDemo,combatHelp,ability,evade,endDemo:end}}
}
