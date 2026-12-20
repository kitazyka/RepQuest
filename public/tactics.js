// Positions use the same 230 × 128 playfield as the campaign renderer.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const bound=(n,min,max)=>Math.max(min,Math.min(max,n))
const spot=(x,y)=>({x:bound(x,15,215),y:bound(y,67,118)})
const forest={
  guard:['Гриб-рыцарь',0,1.6,26],witch:['Ведьма',1,1.15,78],
  brew:['Алхимик',1,1.32,110],roots:['Древний пень',2,5.6,60]
}
const skills={
  guard:['Заслон',6,'Блокирует все удары на 1,6 с.'],
  trap:['Капкан',5,'Прерывает атаку цели и удерживает её 2,5 с.'],
  decoy:['Мираж',7,'На 4 с оставляет приманку и уводит от неё героя.'],
  heal:['Лечение',8,'Восстанавливает четверть здоровья.'],
  roots:['Корни',7,'Прерывает атаки всех врагов и обездвиживает их на 1,5 с.'],
  counter:['Ответ',6,'На 2 с блокирует удары и возвращает урон нападающим.'],
  eclipse:['Затмение',8,'Все враги теряют здоровье и на 5 с становятся уязвимее.'],
  freeze:['Стазис',8,'Останавливает врагов и их заклинания на 3 с.'],
  dragon:['Дракон',8,'Бьёт огнём по всему полю и прерывает заклинания.'],
  slash:['Вихрь',4,'Прыжок к цели и удар по всем врагам в радиусе 46.'],
  crush:['Разлом',5,'Тяжёлый удар с прыжком. Оглушает цель на 2 с.'],
  volley:['Залп',4,'Стрелы поражают всех врагов и прерывают заклинание цели.'],
  spark:['Разряд',5,'Молния бьёт по цели и её соседям. Прерывает заклинания.'],
  stab:['Выпад',3,'Рывок к цели и тройной урон. Прерывает её атаку.']
}
const roles=['trap','decoy','freeze','guard','heal','counter','counter','roots','guard','eclipse','freeze','dragon']
const veterans=['decoy','trap','heal','guard','freeze','crush']
const weapons={1:'spark',4:'volley',5:'crush',6:'stab',7:'stab',9:'slash',10:'volley',11:'spark'}
export function engage(f,id){
  const role=(id>=24?veterans[id-24]:roles[id])||'guard'
  const keys=[role,weapons[f.stats.kind]||'slash']
  if(keys[0]===keys[1])keys[0]='counter'
  f.tactics={skills:keys.map(key=>{const [name,delay,tip]=skills[key];return {key,name,delay,tip,left:0}}),
    dash:0,immune:0,hold:0,freeze:0,weak:0,block:0,marks:[],focus:null}
  if(f.wave<=3){
    const roles=f.boss?['roots','witch','brew']:['guard','witch','brew']
    const base=20+f.wave*6
    f.mobs.forEach((m,i)=>{
      const role=roles[i],[name,kind,power,range]=forest[role]
      const hp=Math.round(base*power)
      Object.assign(m,{role,name,kind,range,odd:false,max:hp,hp,
        power:Math.ceil((6+f.wave*2)*(kind===2?1.5:1)),x:[126,170,195][i],y:[96,73,113][i]})
    })
  }
  return f
}
export function target(f){
  const a=f.tactics
  if(a.focus?.hp>0)return a.focus
  return f.mobs.filter(m=>m.hp>0).sort((l,r)=>distance(l,f.hero)-distance(r,f.hero))[0]
}
function mark(a,type,p,r,duration,to){
  a.marks.push({type,x:p.x,y:p.y,r,left:duration,duration,to})
}
function jump(f,p){
  const h=f.hero
  mark(f.tactics,'dash',h,0,.32,p)
  h.face=p.x<h.x?-1:1
  Object.assign(h,p)
  f.tactics.move=null
}
export function order(f,type,x=0,y=0){
  const a=f.tactics,h=f.hero
  if(!a||f.outcome!=='running'||f.trial||!Number.isFinite(x+y))return false
  if(type==='skill'){
    const skill=a.skills[x]
    if(!skill||skill.left>0||a.queued!=null)return false
    a.queued=x
  }else if(type==='dash'){
    if(a.dash>0)return false
    const d=Math.hypot(x,y)
    if(d<.01)return false
    jump(f,spot(h.x+54*x/d,h.y+54*y/d))
    a.hold=.42;a.immune=.36;a.dash=2.2
  }else if(type==='tap'){
    const nearest=f.mobs.filter(m=>m.hp>0).map(m=>({m,d:Math.hypot(x-m.x,y-m.y+(m.kind===2?19:13))}))
      .filter(({d,m})=>d<=(m.kind===2?24:17)).sort((l,r)=>l.d-r.d)[0]
    a.focus=nearest?.m||null
    a.move=nearest?null:spot(x,y)
    a.hold=nearest?0:.65
  }else return false
  return true
}
export function guarded(f,m){
  return f.tactics&&m.role&&m.role!=='guard'&&f.mobs.some(v=>v.role==='guard'&&v.hp>0&&!v.stun&&distance(v,m)<76)
}
function interrupt(m,time){
  m.cast=null;m.stun=time;m.cool=Math.max(m.cool,.4)
}
function skillStep(f,hit){
  const h=f.hero,a=f.tactics,m=target(f),skill=a.skills[a.queued]
  a.queued=null
  if(!skill||!m)return
  const key=skill.key
  skill.left=skill.delay
  const strike=(v,n,type)=>hit(f,h,v,Math.round(f.stats.damage*n),type)
  const foes=f.mobs.filter(v=>v.hp>0)
  if(key==='guard'||key==='counter'){
    a.block=key==='guard'?1.6:2;a.counter=key==='counter'
  }else if(key==='heal'){
    const amount=Math.min(h.max-h.hp,Math.ceil(h.max/4))
    h.hp+=amount;f.fx.push({x:h.x,y:h.y,type:'heal',damage:amount,life:.55})
  }else if(key==='decoy'){
    a.decoy={x:h.x,y:h.y,left:4}
    jump(f,spot(h.x+(h.x>115?-52:52),h.y))
    a.hold=.4
  }else if(key==='freeze')a.freeze=3
  else if(key==='roots'||key==='dragon'||key==='eclipse'||key==='volley'){
    if(key==='eclipse')a.weak=5
    for(const v of foes){
      if(key==='roots'||key==='dragon'||key==='volley'&&v===m)interrupt(v,key==='roots'?1.5:.45)
      strike(v,{roots:.8,dragon:2.6,eclipse:1.1,volley:1.65}[key],{roots:'frost',dragon:'fire',eclipse:'bolt',volley:'arrow'}[key])
    }
  }else if(key==='spark'){
    for(const v of foes)if(distance(v,m)<66){interrupt(v,.45);strike(v,2,'bolt')}
  }else if(key==='trap'){
    interrupt(m,2.5);strike(m,1.6,'frost')
  }else{
    jump(f,spot(m.x+(m.x>=h.x?-21:21),m.y))
    h.face=m.x<h.x?-1:1
    interrupt(m,key==='crush'?2:.45)
    if(key==='slash'){
      mark(a,'ring',h,46,.42)
      for(const v of foes)if(distance(h,v)<=46)strike(v,2.1,'crit')
    }else strike(m,key==='stab'?3:2.6,'crit')
  }
}
export function direct(f,dt,hit){
  const a=f.tactics,h=f.hero
  for(const key of ['dash','immune','freeze','block','weak'])a[key]=Math.max(0,a[key]-dt)
  if(a.decoy&&(a.decoy.left-=dt)<=0)a.decoy=null
  a.marks=a.marks.filter(m=>(m.left-=dt)>0)
  for(const skill of a.skills)skill.left=Math.max(0,skill.left-dt)
  if(a.queued!=null)skillStep(f,hit)
  if(a.move){
    const d=distance(h,a.move),k=Math.min(1,85*dt/(d||1))
    h.face=a.move.x<h.x?-1:1;h.walk=true
    h.x+=(a.move.x-h.x)*k;h.y+=(a.move.y-h.y)*k
    if(k===1)a.move=null
    return false
  }
  a.hold=Math.max(0,a.hold-dt)
  h.walk=false
  return true
}
export function inside(c,p){
  if(c.type==='lane')return Math.abs(p.y-c.y)<=c.r
  if(c.type==='thorns')return Math.abs(p.x-c.x)<=c.r
  return Math.hypot(p.x-c.x,(p.y-c.y)*1.45)<=c.r
}
// Enemy telegraphs and damage use the same locked area. A thrown flask can
// also injure the thrower's allies. Only a live, uninterrupted cast resolves.
export function enemyTurn(f,m,dt,chase,hit){
  const a=f.tactics,h=f.hero,p=a.decoy||h
  if(a.freeze||m.stun>0){
    m.cool+=dt;m.walk=false
    m.stun=Math.max(0,(m.stun||0)-dt)
    return 0
  }
  if(m.cast){
    const c=m.cast
    if((c.left-=dt)>0)return 0
    m.cast=null;m.swing=.26
    m.cool=m.role==='witch'?2.4:m.kind===2?1.2:1.6
    if(c.type==='heal'){
      const v=c.ally
      if(v.hp){
        const amount=Math.min(v.max-v.hp,Math.ceil(v.max*.22))
        v.hp+=amount;f.fx.push({x:v.x,y:v.y,type:'heal',damage:amount,life:.55})
      }
      return 0
    }
    mark(a,c.type,c,c.r,.32)
    if(c.type==='flask')for(const v of f.mobs){
      if(v!==m&&v.hp&&inside(c,v))hit(f,m,v,m.power*2,'fire')
    }
    if(!inside(c,h)||a.immune)return 0
    if(a.block){
      if(a.counter)hit(f,h,m,2*m.power,'crit')
      mark(a,'ring',h,22,.35)
      return 0
    }
    return m.power
  }
  const boss=m.role==='roots',caster=m.role==='witch'
  const ally=caster&&f.mobs.filter(v=>v.hp>0&&v.hp<v.max*.9).sort((l,r)=>l.hp/l.max-r.hp/r.max)[0]
  if(!ally&&!boss&&chase(m,p,m.range,19+f.zone*3,dt))return 0
  m.walk=false
  if(m.cool>0)return 0
  m.face=p.x<m.x?-1:1
  const type=ally?'heal':boss?(m.casts%2===1?'thorns':'lane'):m.role==='brew'?'flask':'strike'
  const enraged=f.tried||f.demo&&m.hp<m.max*.55
  const duration=boss?(enraged ? .85:1.24):ally?1.25:type==='flask'?1.22:.94
  m.casts=(m.casts||0)+1
  m.cast={type,x:p.x,y:p.y,ally,r:boss?(type==='lane'?12:22):type==='flask'?29:23,left:duration,duration}
  return 0
}
