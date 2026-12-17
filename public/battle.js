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
// Roll among ranks that still contain undiscovered items.
export function loot(p,random=Math.random){
  const weights=[50,28,14,6,2]
  const pools=grades.map((_,r)=>items.filter(it=>it.rank===r&&!p.gear.includes(it.id)))
  const total=pools.reduce((n,list,r)=>n+(list.length?weights[r]:0),0)
  if(!total){p.stars=(p.stars||0)+1;return null}
  let roll=random()*total
  for(const [rank,list] of pools.entries()){
    if(!list.length)continue
    roll-=weights[rank]
    if(roll<0){
      const it=list[Math.floor(random()*list.length)]
      p.gear.push(it.id)
      return it
    }
  }
}
export function claimWave(p,random=Math.random){
  if(!p.prize)return
  p.prize=false
  return loot(p,random)
}
export function build(p){
  const [str,end,agi,mana]=progress(p).stats
  const {weapon,helm,cloak}=equipment(p)
  const magic=weapon.kind===1
  const hp=90+end*2+(helm?.power||0)*4
  const damage=magic?8+weapon.power+mana*1.35+str*.18:9+weapon.power+str*.58
  const speed=.77/(1+Math.min(1.7,agi*.014))
  const weaken=cloak?[6,10,15,21,30][cloak.rank]:0
  return {hp,damage:Math.round(damage),speed,magic,armor:helm?helm.rank+1:0,weaken,
    pulse:Math.round(5+mana*.7+weapon.power)}
}
function unit(x,y,hp){return {x,y,hp,max:hp,hit:0,cool:.32,face:1}}
export function encounter(p){
  const wave=p.wave,zone=Math.floor((wave-1)/3)%3,boss=wave%3===0
  const stats=build(p)
  const hero=unit(47,87,stats.hp)
  const mobs=[[151,73],[190,96],[136,107]].map(([x,y],j)=>{
    const kind=boss&&j===0?2:(wave%3===1&&j===2?0:(j+zone)%2)
    const hp=Math.round((13+wave*3+wave**1.4)*[1,.9,2.1][kind])
    return {...unit(x,y,hp),face:-1,kind,name:enemies[zone][kind],cool:.65+j*.17,
      power:Math.ceil((3+wave*1.42)*[1,1.08,1.48][kind]),range:kind===1?52:24}
  })
  return {wave,zone,boss,stats,hero,mobs,fx:[],elapsed:0,hits:0,outcome:'ready'}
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
export function tick(f,dt){
  if(f.outcome!=='running')return
  dt=Math.min(.1,dt)
  f.elapsed+=dt
  f.fx=f.fx.filter(v=>(v.life-=dt)>0)
  const h=f.hero,s=f.stats
  for(const v of [h,...f.mobs]){
    v.hit=Math.max(0,v.hit-dt);v.cool-=dt;v.swing=Math.max(0,(v.swing||0)-dt)
  }
  const foes=f.mobs.filter(m=>m.hp>0).sort((a,b)=>gap(h,a)-gap(h,b))
  const target=foes[0]
  if(!chase(h,target,s.magic?67:26,36,dt)&&h.cool<=0){
    h.cool=s.speed
    const special=++f.hits%3===0
    hit(f,h,target,s.damage*(!s.magic&&special?2:1),s.magic?'spell':special?'crit':'slash')
    if(s.magic&&special)for(const m of foes)if(m.hp>0)hit(f,h,m,s.pulse,'pulse')
  }
  for(const m of foes){
    if(!m.hp)continue
    if(!chase(m,h,m.range,17+f.zone*3,dt)&&m.cool<=0){
      const amount=Math.max(1,Math.round(m.power*(1-s.weaken/100))-s.armor)
      hit(f,m,h,amount,'enemy')
      m.cool=m.kind===2?1.55:1.28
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
