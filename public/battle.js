import {progress} from './engine.js'

export const areas=['Сумеречный лес','Лазурные скалы','Лунный перевал']
export const enemies=[
  ['Росток','Ядовитый слизень','Древний пень'],
  ['Ледяной краб','Морозный дух','Страж утёса'],
  ['Нетопырь','Теневой глаз','Князь ночи']
]
export const grades=['D','C','B','A','S']
export const tints=['#bbc0ce','#61e28a','#62aaff','#ff6867','#ffcf43']
const titles=[
 ['Меч дозорного','Посох ученика','Шлем ополченца','Дорожный плащ'],
 ['Клинок терновника','Жезл леса','Шлем охотника','Плащ крапивы'],
 ['Ледяная кромка','Посох прилива','Шлем хранителя','Плащ инея'],
 ['Меч вулкана','Посох углей','Шлем дракона','Багровая мантия'],
 ['Клинок зари','Солнечный посох','Корона титана','Плащ затмения']
]
export const items=titles.flatMap((row,rank)=>row.map((name,kind)=>{
  const power=[2,4,7,11,17][rank]
  const effect=['+'+power+' к удару · каждый 3-й удар двойной',
    '+'+power+' к заклинанию · всплеск по всем каждые 3 атаки',
    '+'+power*4+' HP · броня '+(rank+1),
    'Ослабление · враги наносят на '+[6,10,15,21,30][rank]+'% меньше урона'][kind]
  return {id:rank*4+kind,kind,rank,grade:grades[rank],color:tints[rank],name,power,effect,slot:['weapon','weapon','helm','cloak'][kind]}
}))
export function ensureGear(p){
  p.coins??=0
  p.potions??=0
  p.perks??=[]
  p.wave??=1
  p.gear??=[0,1]
  p.worn??={weapon:0,helm:null,cloak:null}
  p.prize??=false
}
export function equipment(p){
  const w=p.worn||{weapon:0}
  return {weapon:items[w.weapon],helm:items[w.helm],cloak:items[w.cloak]}
}
export function equip(p,id){
  const it=items[id]
  if(!it||!p.gear.includes(id))return false
  p.worn[it.slot]=it.slot!=='weapon'&&p.worn[it.slot]===id?null:id
  return true
}
export const odds=[32,12,4,1.5,.5]
export const stock=[
  ['Лучница Руна',100,'Раз в 2 секунды стреляет в цель. Урон растёт вместе с силой.'],
  ['Лис Искра',60,'Приносит ещё 5 монет из каждого сундука, даже с вещью.'],
  ['Зелье жизни',12,'В одиночном бою при HP ниже 40% восстанавливает 35% здоровья. Одно за бой.'],
  ['Цепная молния',150,'Каждый четвёртый удар поражает всех врагов. Урон растёт вместе с маной.']
]
export function buy(p,id){
  if(!Number.isInteger(id)||!stock[id]||p.coins<stock[id][1]||p.perks.includes(id))return false
  p.coins-=stock[id][1]
  if(id===2)p.potions++
  else p.perks.push(id)
  return true
}
export function loot(p,random=Math.random){
  let roll=random()*100,rank=0
  while(rank<odds.length&&roll>=odds[rank])roll-=odds[rank++]
  const pool=items.filter(it=>it.rank===rank&&!p.gear.includes(it.id))
  const item=pool[Math.floor(random()*pool.length)]
  if(item)p.gear.push(item.id)
  const coins=(p.perks.includes(1)?5:0)+(item?0:15+Math.floor(random()*16))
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
  const {weapon,helm,cloak}=equipment(p)
  const magic=weapon.kind===1
  const hp=90+end*2+(helm?.power||0)*4
  const damage=magic?8+weapon.power+mana*1.35+str*.18:9+weapon.power+str*.58
  const speed=.77/(1+Math.min(1.7,agi*.014))
  const weaken=cloak?[6,10,15,21,30][cloak.rank]:0
  return {hp,damage:Math.round(damage),speed,magic,armor:helm?helm.rank+1:0,weaken,
    arrow:p.perks?.includes(0)?Math.round(6+str*.18):0,
    fox:p.perks?.includes(1),bolt:p.perks?.includes(3)?Math.round(9+mana*.6):0,
    pulse:Math.round(5+mana*.7+weapon.power)}
}
function unit(x,y,hp){return {x,y,hp,max:hp,hit:0,cool:.32,face:1}}
export function encounter(p){
  const wave=p.wave,zone=Math.floor((wave-1)/3)%3,boss=wave%3===0
  const stats=build(p)
  const hero=unit(47,87,stats.hp)
  const mobs=[[151,73],[190,96],[136,107]].map(([x,y],j)=>{
    const kind=boss&&j===0?2:(wave%3===1&&j===2?0:(j+zone)%2)
    const hp=Math.round((15+wave*3.6+1.25*wave**1.4)*[1,.9,2.35][kind])
    return {...unit(x,y,hp),face:-1,kind,name:enemies[zone][kind],cool:.65+j*.17,
      power:Math.ceil((3.5+wave*1.75)*[1,1.08,1.6][kind]),range:kind===1?52:24}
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
  b.hp=Math.max(0,b.hp-damage)
  b.hit=.18
  a.swing=.26
  f.fx.push({x:b.x,y:b.y,fromX:a.x,fromY:a.y,type,damage,life:.55})
}
function defend(s,raw){
  return Math.max(1,Math.round(raw*(1-s.weaken/100))-s.armor)
}
function attack(f,h,s,foes,dt){
  const target=foes[0]
  const aim=f.mode==='raid'?{x:target.x,y:h.y}:target
  if(!chase(h,aim,s.magic?67:f.mode?39:26,36,dt)&&h.cool<=0){
    h.cool=s.speed
    h.hits=(h.hits||0)+1
    if(h===f.hero)f.hits=h.hits
    const special=h.hits%3===0
    const strike=(v,d,type,source=h)=>hit(f,source,v,v.stats?defend(v.stats,d):d,type)
    strike(target,s.damage*(!s.magic&&special?2:1),s.magic?'spell':special?'crit':'slash')
    if(s.magic&&special)for(const m of foes)if(m.hp>0)strike(m,s.pulse,'pulse')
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
    v.hit=Math.max(0,v.hit-dt);v.cool-=dt;v.swing=Math.max(0,(v.swing||0)-dt)
  }
}
export function tick(f,dt){
  if(f.outcome!=='running')return
  dt=Math.min(.1,dt)
  const h=f.hero,s=f.stats
  decay(f,dt,[h,...f.mobs])
  const foes=f.mobs.filter(m=>m.hp>0).sort((a,b)=>gap(h,a)-gap(h,b))
  attack(f,h,s,foes,dt)
  for(const m of foes){
    if(!m.hp)continue
    if(!chase(m,h,m.range,17+f.zone*3,dt)&&m.cool<=0){
      const amount=defend(s,m.power)
      hit(f,m,h,amount,'enemy')
      m.cool=m.kind===2?1.55:1.28
      if(h.hp>0&&f.potion&&h.hp<h.max*.4){
        const heal=Math.ceil(h.max*.35)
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
  if(f.outcome!=='won'||f.wave!==p.wave||p.prize)return false
  p.wave++;p.prize=true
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
    // Resolve attacks against the same starting positions, including simultaneous KOs.
    const ax=a.x
    attack(f,a,a.stats,[b],dt)
    const next=a.x;a.x=ax
    attack(f,b,b.stats,[a],dt)
    a.x=next
    if(!a.hp||!b.hp)f.outcome=a.hp?'first':b.hp?'second':'draw'
  }else{
    const boss=f.mobs[0]
    for(const v of f.players)if(v.hp&&boss.hp)attack(f,v,v.stats,[boss],dt)
    if(!boss.hp){f.outcome='won';return}
    const alive=f.players.filter(v=>v.hp)
    const target=alive.sort((u,v)=>gap(boss,u)-gap(boss,v))[0]
    if(!chase(boss,{x:target.x,y:boss.y},boss.range,22,dt)&&boss.cool<=0){
      boss.hits=(boss.hits||0)+1
      for(const v of boss.hits%3?[target]:alive)hit(f,boss,v,defend(v.stats,boss.power),'enemy')
      boss.cool=1.15
      if(!a.hp&&!b.hp)f.outcome='lost'
    }
  }
  if(f.elapsed>=90&&f.outcome==='running')f.outcome=f.mode==='duel'?'draw':'lost'
}
