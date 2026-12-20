import {guarded,direct,enemyTurn} from './tactics.js'
import {extra as petBonus,charge,combatBonus} from './starlight.js'
import {bonus,initEstate} from './estate.js'
import {progress} from './engine.js'

export const areas=['Сумеречный лес','Лазурные скалы','Лунный перевал']
export const enemies=[
  ['Росток','Ядовитый слизень','Древний пень'],
  ['Ледяной краб','Морозный дух','Страж утёса'],
  ['Нетопырь','Теневой глаз','Князь ночи']
]
export const route=[
  ['Вокзал Ноль','Кусачий билет','Блуждающий гудок','Ржавый компостер'],
  ['Мост минут','Дозорный винт','Стрелка часов','Хранитель моста'],
  ['Почта теней','Сургучный бес','Летучее письмо','Пожиратель писем'],
  ['Сад вчерашнего дня','Репейник','Сонная пчела','Садовник забвения'],
  ['Депо гроз','Угольный жук','Шаровая молния','Громовой котёл'],
  ['Конечная «Завтра»','Часовой','Малая полночь','Последний поезд'],
  ['Белая граница','Клякса','Летучее перо','Кнопочный барон'],
  ['Тихий переулок','Словоед','Злая запятая','Вопросительный знак'],
  ['Бюро карт','Чернильник','Самолётик','Инспектор полей'],
  ['Бумажная река','Бумажный краб','Мокрая марка','Корабль в бутылке'],
  ['Роща ошибок','Огрызок','Шальная скобка','Великий Ластик'],
  ['Переправа Тима','Комок бумаги','Оживший рисунок','Белый лист'],
  ['Солёный перрон','Сундук с жабрами','Краб-носильщик','Капитан без тени'],
  ['Мёртвый штиль','Медуза','Чайка с веслом','Адмирал штиля'],
  ['Рынок эха','Шёпот','Стеклянный угорь','Торговец именами'],
  ['Молчаливый порт','Немая сирена','Призрак ноты','Пожиратель голосов'],
  ['Зеркальный мол','Блик','Страж линзы','Отражение Ивора'],
  ['Остров двух огней','Искра шторма','Соляной вихрь','Ложный маяк']
]
export const grades=['D','C','B','A','S','S+','SS','SSS','X','Z']
export const tints=['#bbc0ce','#61e28a','#62aaff','#ff6867','#ffcf43','#ff9843','#ec73ff','#b89cff','#67f6f9','#fffbdc']
const titles=[
 ['Меч дозорного','Посох ученика','Шлем ополченца','Дорожный плащ'],
 ['Клинок терновника','Жезл леса','Шлем охотника','Плащ крапивы'],
 ['Ледяная кромка','Посох прилива','Шлем хранителя','Плащ инея'],
 ['Меч вулкана','Посох углей','Шлем дракона','Багровая мантия'],
 ['Клинок зари','Солнечный посох','Корона титана','Плащ затмения']
]
const suffix=['следопыта','терновника','прилива','вулкана','зари','звездопада','судьбы','вечности','пустоты','мироздания']
const forms=['Меч','Посох','Шлем','Плащ','Лук','Булава','Копьё','Кинжал','Кольцо']
const resistance=[6,10,15,21,30,33,36,39,42,45]
export const slots=['weapon','helm','cloak','ring']
export const items=[]
// Preserve the IDs of all legacy items. Further IDs are independent of slot.
const extra=['Секира','Арбалет','Сфера','Венец','Накидка','Перстень']
const lines=['почтальона','ветра','бури','маяка','феникса','полуночи','хранителя времён','кометы','безмолвия','первого света']
function add(rank,kind){
  const name=kind>=9?extra[kind-9]+' '+lines[rank]:titles[rank]?.[kind]||forms[kind]+' '+suffix[rank]
  const power=[2,4,7,11,17,22,28,35,43,54][rank]
  const effect=['+'+power+' к удару · каждый 3-й удар двойной',
    '+'+power+' к заклинанию · всплеск по всем каждые 3 атаки',
    '+'+power*4+' HP · броня '+(rank+1),
    'Враги наносят на '+resistance[rank]+'% меньше урона',
    '+'+power+' к урону · дальний бой, урон от ловкости',
    '+'+power+' к урону · каждый 3-й удар ×3, атака медленнее',
    '+'+power+' к урону · каждый 3-й удар пронзает весь отряд',
    '+'+power+' к урону · быстрые атаки, каждый 5-й удар двойной',
    'Все атаки оружием получают +'+(rank+1)+' к урону',
    '+'+power+' к урону · каждый удар задевает остальных на 40%',
    '+'+power+' к урону · каждый 2-й выстрел двойной',
    '+'+power+' к заклинанию · каждая 3-я атака лечит на 6% HP',
    '+'+power*6+' HP · Странник',
    'Урон врагов −'+Math.ceil(resistance[rank]*.7)+'% · скорость атак +10% · Странник',
    '+'+(rank+1)*8+' HP · Странник'][kind]
  const slot=kind===2||kind===12?'helm':kind===3||kind===13?'cloak':kind===8||kind===14?'ring':'weapon'
  items.push({id:items.length,kind,rank,grade:grades[rank],color:tints[rank],name,power,effect,slot})
}
for(let r=0;r<5;r++)for(let k=0;k<4;k++)add(r,k)
for(let r=0;r<grades.length;r++)for(let k=r<5?4:0;k<forms.length;k++)add(r,k)
for(let r=0;r<grades.length;r++)for(let k=9;k<=14;k++)add(r,k)
export const prices=[2,4,7,11,16,24,36,52,75,105]
export function craft(p,id){
  const it=items[id]
  if(!Number.isInteger(id)||!it||p.gear.includes(id)||!Number.isSafeInteger(p.plans)||p.plans<prices[it.rank])return false
  p.plans-=prices[it.rank]
  p.gear.push(id)
  return true
}
export function ensureGear(p){
  initEstate(p)
  p.plans??=0
  p.coins??=0
  p.potions??=0
  p.perks??=[]
  p.wave??=1
  p.cleared??=p.wave-1
  p.gear??=[0,1]
  p.worn??={weapon:0,helm:null,cloak:null}
  p.worn.ring??=null
  p.prize??=false
}
export function equipment(p){
  const w=p.worn||{weapon:0}
  return {...Object.fromEntries(slots.map(key=>[key,items[w[key]]])),look:p.look}
}
export function equip(p,id){
  const it=items[id]
  if(!it||!p.gear.includes(id))return false
  p.worn[it.slot]=it.slot!=='weapon'&&p.worn[it.slot]===id?null:id
  return true
}
export const odds=[33,14,5,2,.75,.12,.065,.037,.020,.008]
export const armory=[20,21,22,23,24]
export function forge(p,id){
  if(!armory.includes(id)||p.gear.includes(id)||p.coins<20)return false
  p.gear.push(id);p.coins-=20
  return true
}
export const stock=[
  ['Лучница Руна',100,'Раз в 2 секунды стреляет в цель. Урон растёт вместе с силой.'],
  ['Лис Искра',60,'Приносит ещё 5 монет из каждого сундука, даже с вещью.'],
  ['Зелье жизни',12,'В одиночном бою при HP ниже 40% восстанавливает 35% здоровья. Одно за бой.'],
  ['Цепная молния',150,'Каждый четвёртый удар поражает всех врагов. Урон растёт вместе с маной.'],
  ['Линза охотника',135,'В начале каждого одиночного боя замедляет первый удар врагов на 0,7 с.'],
  ['Знак лекаря',170,'В одиночных боях каждый шестой удар лечит на 4% максимального HP.'],
  ['Щит часового',215,'Начинаешь бой с дополнительным щитом на 8% HP.'],
  ['Клык великана',270,'Основная атака наносит боссам на 12% больше урона.'],
  ['Фонарь шахтёра',185,'За первую полную смену каждого дня получаешь ещё 2 осколка для башни.'],
  ['Полевой дневник',240,'После 12 верных ответов за день получаешь 1 чертёж для заказа вещи.']
]
export function buy(p,id){
  if(!Number.isInteger(id)||!stock[id]||p.coins<stock[id][1]||p.perks.includes(id))return false
  p.coins-=stock[id][1]
  if(id===2)p.potions++
  else p.perks.push(id)
  return true
}
export function loot(p,random=Math.random){
  let roll=Math.floor(random()*100000),rank=0
  while(rank<odds.length&&roll>=Math.round(odds[rank]*1000))roll-=Math.round(odds[rank++]*1000)
  const reward=rankLoot(p,rank,random)
  const petCoins=petBonus(p,0)
  p.coins+=petCoins;reward.coins+=petCoins
  if(!reward.item)p.plans=(p.plans??0)+1
  return reward
}
export function rankLoot(p,rank,random=Math.random){
  const pool=items.filter(it=>it.rank===rank&&!p.gear.includes(it.id))
  const item=pool[Math.floor(random()*pool.length)]
  if(item)p.gear.push(item.id)
  const premium=item?(p.gadgets?.includes(9)?6:0):(p.gadgets?.includes(5)?3:0)
  const coins=premium+(p.pet===0?2:0)+bonus(p,6)+(p.perks.includes(1)?5:0)+(item?0:5+Math.floor(random()*6))
  p.coins+=coins
  return {item,coins}
}
export function claimWave(p,random=Math.random){
  if(!p.prize)return
  p.prize=false
  return loot(p,random)
}
export function build(p,stats=progress(p).stats){
  const [str,end,agi,mana]=stats
  const team=combatBonus(p.look)
  const {weapon,helm,cloak,ring}=equipment(p)
  const kind=weapon.kind
  const magic=kind===1||kind===11
  const set=[helm,cloak,ring].filter(it=>it?.kind>=12).length
  const shield=team.shield+(p.perks?.includes(6)?8:0)+(p.rune===2?20:0)+(set===3?15:0)
  const hp=90+team.hp+(p.charm===0?30:0)+8*bonus(p,2)+end*2+(helm?.power||0)*(helm?.kind===12?6:4)+(ring?.kind===14?(ring.rank+1)*8:0)
  const damage=team.damage+weapon.power+(p.charm===1?6:0)+bonus(p,0)+(ring?.kind===8?ring.rank+1:0)+(magic?8+mana*1.35+str*.18:
    kind===4||kind===10?8+agi*.47+str*.19:kind===7?5+agi*.28+str*.23:kind===6?8+str*.47+end*.15:9+str*.58)
  const speed=(kind===5?1.04:kind===9||kind===10 ? .92:kind===7 ? .49:.77)/((1+Math.min(1.7,agi*.014))*(1+.02*bonus(p,3))*(cloak?.kind===13?1.1:1)*(p.charm===2?1.18:1)*(p.pet===1?1.08:1)*(1+team.haste/100))
  const weaken=team.weaken+(cloak?.kind===13?Math.ceil(resistance[cloak.rank]*.7):cloak?resistance[cloak.rank]:0)
  return {kind,hp,set,shield,thorns:p.charm===3,phoenix:p.charm===5,dragon:p.pet===5,rune:p.rune??null,strongPotion:p.gadgets?.includes(2)??false,damage:Math.round(damage),speed,magic,armor:team.armor+(p.pet===4?3:0)+bonus(p,4)+(helm?.kind===2?helm.rank+1:0)+(set>=2?3:0),weaken,
    healer:p.perks?.includes(5),giant:p.perks?.includes(7),
    arrow:p.perks?.includes(0)?Math.round(6+str*.18):0,
    fox:p.perks?.includes(1),bolt:p.perks?.includes(3)?Math.round(9+mana*.6):0,
    pulse:Math.round(5+mana*.7+weapon.power)}
}
function unit(x,y,hp){return {x,y,hp,max:hp,hit:0,cool:.32,face:1}}
export function encounter(p){
  const wave=p.wave,zone=Math.floor((wave-1)/3)%3,boss=wave%3===0
  const station=route[Math.floor((wave-19)/3)]
  const atlas=wave>=37&&wave<=54
  const stats=build(p)
  const hero=unit(47,87,stats.hp)
  if(stats.shield)hero.shield=Math.ceil(hero.max*stats.shield/100)
  const mobs=[[151,73],[190,96],[136,107]].map(([x,y],j)=>{
    const kind=boss&&j===0?2:(wave%3===1&&j===2?0:(j+zone)%2)
    const hp=Math.round((17+wave*4.3+1.8*wave**1.43)*[1,.95,2.85][kind])
    return {...unit(x,y,hp),face:-1,kind,atlas:atlas?Math.floor((wave-37)/3)+1:0,odd:!atlas&&j===2&&wave%3===1,
      name:wave>54&&station?station[kind+1]:!atlas&&j===2&&wave%3===1?['Гриб в сапогах','Краб-чайник','Глазастый сундук'][zone]:station?station[kind+1]:kind===2&&wave===18?'Владыка демонов':enemies[zone][kind],cool:.65+j*.17+(p.perks?.includes(4) ? .7:0)+(p.charm===4?1.5:0),
      power:Math.ceil((3.5+wave*2.13)*[1,1.08,1.6][kind]),range:kind===1?52:24}
  })
  return {wave,zone,boss,stats,hero,mobs,potion:p.potions>0,fx:[],elapsed:0,hits:0,outcome:'ready'}
}
function gap(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function chase(a,b,range,pace,dt){
  const d=gap(a,b)
  a.face=b.x<a.x?-1:1
  a.walk=d>range+.01
  if(!a.walk)return false
  const k=Math.min(d-range,pace*dt)/d
  a.x+=k*(b.x-a.x);a.y+=k*(b.y-a.y)
  return true
}
function hit(f,a,b,damage,type){
  if(f.tactics&&a===f.hero){
    if(guarded(f,b))damage=Math.ceil(damage*.42)
    if(f.tactics.weak)damage=Math.ceil(damage*1.35)
  }
  if(b.shield){
    const absorb=Math.min(b.shield,damage)
    damage-=absorb;b.shield-=absorb
    f.fx.push({x:b.x,y:b.y+10,damage:absorb,type:'ward',life:.55})
  }
  if(f.mode==='duel')b.incoming+=damage
  b.hp=Math.max(0,b.hp-damage)
  b.hit=.18
  a.swing=.26
  f.fx.push({x:b.x,y:b.y,fromX:a.x,fromY:a.y,type,damage,life:.55,killed:b.hp===0})
}
function defend(s,raw){
  return Math.max(1,Math.round(raw*(1-s.weaken/100))-s.armor)
}
function attack(f,h,s,foes,dt){
  const target=foes[0]
  const aim=f.mode==='raid'?{x:target.x,y:h.y}:target
  const opening=s.rune===5&&!h.hits
  if(!chase(h,aim,opening?95:s.magic?67:s.kind===4||s.kind===10?84:s.kind===6?47:f.mode?39:26,f.tactics?56:36,f.tactics?.hold?0:dt)&&h.cool<=0){
    h.cool=s.speed
    h.hits=(h.hits||0)+1
    if(h===f.hero)f.hits=h.hits
    const special=h.hits%(s.kind===7?5:3)===0
    const strike=(v,d,type,source=h)=>hit(f,source,v,v.stats?defend(v.stats,d):d,type)
    const crit=special&&[0,5,7].includes(s.kind)
    const factor=opening?2:s.rune===4&&target.hp<target.max*.4?1.5:1
    strike(target,Math.round(s.damage*factor*(s.giant&&target.kind===2?1.12:1))*(crit?s.kind===5?3:2:1),s.magic?'spell':s.kind===4||s.kind===10?'arrow':crit?'crit':'slash')
    if(s.kind===9)for(const m of foes.slice(1))strike(m,Math.ceil(s.damage*.4),'slash')
    if(s.kind===10&&h.hits%2===0&&target.hp)strike(target,s.damage,'arrow')
    if(s.kind===11&&special&&h.hp<h.max){
      const amount=Math.min(h.max-h.hp,Math.ceil(h.max*.06))
      h.hp+=amount;f.fx.push({x:h.x,y:h.y,damage:amount,type:'heal',life:.55})
    }
    if(s.dragon&&h.hits%3===0)for(const m of foes)if(m.hp>0)strike(m,12,'fire')
    if(s.rune===0&&h.hits%3===0)for(const m of foes)if(m.hp>0)strike(m,Math.ceil(s.damage*.4),'fire')
    if(s.rune===1&&h.hits%4===0&&target.hp){
      target.frost=.6
      f.fx.push({x:target.x,y:target.y+10,type:'frost',life:.55})
    }
    if(!f.mode&&s.healer&&h.hits%6===0&&h.hp<h.max){
      const amount=Math.min(h.max-h.hp,Math.ceil(h.max*.04))
      h.hp+=amount;f.fx.push({x:h.x,y:h.y,damage:amount,type:'heal',life:.55})
    }
    if(s.rune===3&&h.hits%5===0&&h.hp>0&&h.hp<h.max){
      const amount=Math.min(h.max-h.hp,Math.ceil(h.max*.08))
      h.hp+=amount;f.fx.push({x:h.x,y:h.y,damage:amount,type:'heal',life:.55})
    }
    if(s.kind===6&&special)for(const m of foes.slice(1))strike(m,s.damage,'slash')
    if(s.kind===1&&special)for(const m of foes)if(m.hp>0)strike(m,s.pulse,'pulse')
    if(s.bolt&&h.hits%4===0)for(const m of foes)if(m.hp>0)strike(m,s.bolt,'bolt')
  }
  h.reload=(h.reload??1)-dt
  if(s.arrow&&h.reload<=0&&target.hp>0){
    h.reload=2
    hit(f,{x:h.x-29*h.face,y:h.y+5},target,target.stats?defend(target.stats,s.arrow):s.arrow,'arrow')
  }
}
function decay(f,dt,units){
  f.elapsed+=dt
  f.fx=f.fx.filter(v=>(v.life-=dt)>0)
  for(const v of units){
    if(v.frost){v.cool=Math.max(0,v.cool)+v.frost;v.frost=0}
    v.hit=Math.max(0,v.hit-dt);v.cool-=dt;v.swing=Math.max(0,(v.swing||0)-dt)
  }
}
export function tick(f,dt){
  if(f.outcome!=='running'||f.trial)return
  dt=Math.min(.1,dt)
  const h=f.hero,s=f.stats
  decay(f,dt,[h,...f.mobs])
  const canAttack=!f.tactics||direct(f,dt,hit)
  const focus=f.tactics?.focus
  const foes=f.mobs.filter(m=>m.hp>0).sort((a,b)=>a===focus?-1:b===focus?1:gap(h,a)-gap(h,b))
  if(canAttack&&foes.length)attack(f,h,s,foes,dt)
  for(const m of foes){
    if(!m.hp)continue
    const damage=f.tactics?enemyTurn(f,m,dt,chase,hit):(!chase(m,h,m.range,17+f.zone*3,dt)&&m.cool<=0?m.power:0)
    if(damage){
      const amount=defend(s,damage)
      hit(f,m,h,amount,'enemy')
      if(s.thorns)hit(f,h,m,5,'slash')
      if(!h.hp&&s.phoenix&&!f.reborn){
        f.reborn=true;h.hp=Math.ceil(h.max/4)
        f.fx.push({x:h.x,y:h.y,damage:h.hp,type:'heal',life:.55})
      }
      if(!f.tactics)m.cool=m.kind===2?1.55:1.28
      if(h.hp>0&&f.potion&&h.hp<h.max*.4){
        const heal=Math.ceil(h.max*(s.strongPotion ? .5 : .35))
        h.hp+=heal;f.potion=false;f.drink=true
        f.fx.push({x:h.x,y:h.y,damage:heal,type:'heal',life:.55})
      }
      if(!h.hp)break
    }
  }
  if(!h.hp)f.outcome='lost'
  else if(f.mobs.every(m=>!m.hp))f.outcome='won'
}
export function settle(p,f){
  if(f.demo||f.outcome!=='won'||f.wave!==p.wave||p.prize)return false
  p.wave++
  if(f.wave<=(p.cleared||0))return true
  p.cleared=f.wave;p.prize=true
  charge(p,f.wave%3?'wave':'boss')
  return true
}

// Both peers simulate the same fixed steps using the host's card first.
export function teamFight(cards,mode){
  const duel=mode==='duel'
  const wave=Math.ceil(Math.min(...cards.map(c=>c.wave))/3)*3
  const f=encounter({...cards[0],totals:[0,0,0,0],wave})
  f.mode=mode;f.outcome='running'
  f.players=cards.map((card,i)=>{
    const stats=build(card,card.stats)
    const v=unit(duel?(i?188:42):43,duel?89:i?115:61,stats.hp)
    if(stats.shield)v.shield=Math.ceil(v.max*stats.shield/100)
    return {...v,face:i&&duel?-1:1,stats,gear:equipment(card),skin:card.skin,seat:i}
  })
  f.hero=f.players[0]
  f.mobs=duel?[]:[f.mobs[0]]
  if(!duel){
    const boss=f.mobs[0]
    boss.x=173;boss.y=88
    boss.hp=boss.max=Math.round(boss.max*2.35)
    boss.power=Math.round(boss.power*1.22)
    boss.range=39
  }
  return f
}
export function teamStep(f){
  if(f.outcome!=='running')return
  const dt=.05
  const [a,b]=f.players
  decay(f,dt,[a,b,...f.mobs])
  if(f.mode==='duel'){
    // Resolve both actions from the same starting state. A hit from the first
    // seat cannot suppress healing, change range or trigger a threshold early.
    const left={...a,incoming:0},right={...b,incoming:0}
    attack(f,a,a.stats,[right],dt)
    attack(f,b,b.stats,[left],dt)
    function resolve(v,target){
      v.hp=Math.max(0,v.hp-target.incoming)
      v.hit=target.hit;v.shield=target.shield;v.frost=target.frost
    }
    resolve(a,left);resolve(b,right)
    if(!a.hp||!b.hp)f.outcome=a.hp?'first':b.hp?'second':'draw'
  }else{
    const boss=f.mobs[0]
    for(const v of f.players)if(v.hp&&boss.hp)attack(f,v,v.stats,[boss],dt)
    if(!boss.hp){f.outcome='won';return}
    const alive=f.players.filter(v=>v.hp)
    const target=alive.sort((u,v)=>gap(boss,u)-gap(boss,v))[0]
    if(!chase(boss,{x:target.x,y:boss.y},boss.range,22,dt)&&boss.cool<=0){
      boss.hits=(boss.hits||0)+1
      const sweep=boss.hits%3===0||boss.awake&&(boss.vault===3||boss.vault===1&&boss.hits===2)
      for(const v of sweep?alive:[target])hit(f,boss,v,defend(v.stats,boss.power),'enemy')
      boss.cool=boss.awake&&boss.vault===5?1.15/1.5:1.15
      if(!a.hp&&!b.hp)f.outcome='lost'
    }
  }
  if(f.elapsed>=90&&f.outcome==='running')f.outcome=f.mode==='duel'?'draw':'lost'
}
