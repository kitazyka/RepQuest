import {position,pinFor,roomFor,garrison,cell,validCompany,dispatch,inCamp,deposit} from './settlement.js'
import {finishJobs,ground,validSite,stack,depth,schedule} from './masonry.js'
import {classic,priorSpots,spots,loc,at,keep,total,kindOf,solid,along,lanes,routes,interval,vicinity,workforce,workers,jobSites,walls} from './frontier.js'
export {spots,kindOf} from './frontier.js'
export const regions=['Зелёный мыс','Янтарные холмы','Северный фьорд','Лиловый бор','Коралловый берег','Лунный предел','Волчья гряда','Дикие топи','Стеклянный лес','Пепельная бухта','Сады тумана','Затонувший форт','Врата грозы','Алые дюны','Ледяное устье','Серебряный перевал','Тихий риф','Край рассвета']
export const buildings=[
  ['Лучники',8,0,'Частые выстрелы по первой цели.'],
  ['Мороз',14,1,'Замедляет врага на 1,5 с. Особенно полезен на поворотах.'],
  ['Мортира',22,2,'Накрывает взрывом группу врагов.'],
  ['Маяк',42,5,'Дальнобойный луч пробивает броню.'],
  ['Лесопилка',16,0,'Перерабатывает заказы даже без сети. Больше пил — меньше ожидание.'],
  ['Яблоня',0,0,'Сад с розовыми цветами.'],
  ['Ель',0,0,'Вечнозелёная роща.'],
  ['Пруд',0,1,'Кувшинки и маленькие рыбки.'],
  ['Знамя',0,5,'Цвет знамени можно сменить в замке.'],
  ['Ветряк',0,10,'Крылья ловят ветер с моря.'],
  ['Обсерватория',0,15,'Купол с мерцающими звёздами.'],
  ['Древний дуб',0,20,'Золотая крона из Лунного предела.'],
  ['Стена',1,0,'Строй до четырёх ярусов. Противник может проломить стену.'],
  ['Громовая башня',36,4,'Молния задевает до трёх соседних целей.'],
  ['Шипы',10,1,'Ставь в проходе. Бьют по всем на этой клетке.'],
  ['Сигнальный огонь',30,6,'Урон соседних башен +16% за уровень. Работает сильнейший огонь.'],
  ['Каменоломня',8,0,'Назначь рабочего для добычи камня на укрепление стен.'],
  ['Мастерская',22,3,'Рабочий добавляет заказы за занятия.'],
  ['Палатка',0,2,'Полосатый походный шатёр.'],
  ['Фонтан',0,7,'Каскад воды и бирюзовая мозаика.']
]
export const crew=[
  ['Тая',18,1,'Стреляет со стороны въезда.'],
  ['Нора',48,4,'Замедляет врагов в центре.'],
  ['Рэй',90,8,'Бьёт по площади у ворот.'],
  ['Ива',150,15,'Крепость выдерживает ещё два прорыва.']
]

export const tile=(kind,level=1)=>kind*4+level
export const rank=n=>(n-1)%4+1
export const region=n=>regions[Math.floor(n/5)%regions.length]
const initialOrders=()=>[[1,6],[0,16]]
export function realm(p,now=Date.now()){
  if(!p.realm){
    const map=Array(total).fill(0)
    map[16]=tile(0);map[6]=tile(4);map[0]=tile(6);map[31]=tile(5);map[20]=tile(6)
    p.realm={map,crew:0,flag:0,wood:8,logs:0,at:now,won:0}
  }
  const r=p.realm
  if(r.map.length===42){
    r.map.push(...Array(total-42).fill(0))
    delete r.report;delete r.unseen
    // Convert unused steps to a one-time lumber credit, never reset existing land.
    r.wood+=r.charge||0
    delete r.charge;delete r.pass
  }
  if(r.map.length===221){
    r.map.push(...Array(total-221).fill(0))
    if(r.heights)r.heights.push(...ground.slice(221))
    // Previous siege results remain valid, but the new entry paths cannot replay them.
    if(r.report)r.unseen=false
  }
  r.pins??={};r.dawn??=now;r.camps??=[];r.bows??=[];r.coal??=0;r.shifts??=3
  r.queue??=[];r.heights??=ground.slice();r.damage??={}
  r.next??=now+interval;r.stone??=0;r.fort??=0;r.orders??=initialOrders()
  if(kindOf(r.map[6])!==4){
    for(const o of r.orders)if(o[0]===1&&o[1]===6)o[1]=r.map.findIndex(v=>kindOf(v)===4)
  }
  return r
}
const integer=(n,max=1e9)=>Number.isInteger(n)&&n>=0&&n<=max
export const upgradeable=k=>k>=0&&(k<=4||k>=12&&k<=17)
const legacy=Array.from({length:42},(_,i)=>i).filter(i=>!classic.includes(i))
const plotsFor=m=>m.length===42?legacy:m.length===221?priorSpots:spots
function layout(m){
  if(!Array.isArray(m)||![42,221,total].includes(m.length))return false
  const allowed=plotsFor(m)
  return m.every((n,i)=>n===0||allowed.includes(i)&&integer(n,buildings.length*4)&&(upgradeable(kindOf(n))||rank(n)===1))
}
function validTeam(t){
  if(!layout(t.map)||!integer(t.flag,5)||!integer(t.crew,15)||!integer(t.won,1e6))return false
  if(t.map.length===42)return true
  if(t.pins!=null&&(typeof t.pins!=='object'||Array.isArray(t.pins)||
    Object.entries(t.pins).some(([i,n])=>!spots.includes(+i)||!integer(n,24))))return false
  return (!t.camps&&!t.bows||validCompany(t))&&integer(t.fort,6)&&Array.isArray(t.orders)&&t.orders.length===workforce(t)&&
    t.orders.every(o=>Array.isArray(o)&&o.length===2&&integer(o[0],6)&&plotsFor(t.map).includes(o[1])&&(o[0]>=4?!t.map[o[1]]&&deposit(o[1])===o[0]-4:!o[0]||kindOf(t.map[o[1]])===jobSites[o[0]]))
}
export function validRealm(r){
  return r===undefined||!!r&&validTeam(r)&&[r.wood,r.logs,r.stone??0,r.coal??0,r.shifts??0].every(n=>integer(n))&&integer(r.at,Number.MAX_SAFE_INTEGER)&&
    (r.map.length===42?integer(r.charge):integer(r.next,Number.MAX_SAFE_INTEGER)&&r.map.some(n=>kindOf(n)===4)&&validSite(r))&&
    (!r.report||validTeam(r.report)&&integer(r.report.hp,11)&&integer(r.report.ally,4)&&typeof r.report.win==='boolean')
}
const abc='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
export function outpost(r){
  if(!r||!validTeam(r))return
  const cells=plotsFor(r.map)
  // Use one printable character per plot. Values beyond 63 use the rest of the ASCII range.
  const text=cells.map(i=>alphabet[r.map[i]]).join('')
  const card=cells===legacy?[text,r.crew,r.flag,r.won]:[text,r.crew,r.flag,r.won,r.fort,r.orders.map(o=>o.slice()),r.heights.map(h=>h+1).join('')]
  if(cells===spots){
    const {camps,bows}=garrison(r,Date.now())
    const pins=spots.filter(i=>r.map[i]).map(i=>abc[r.pins?.[i]??12]).join('')
    if(camps.length||/[^C]/.test(pins)){
      card.push(camps.map(({x,y})=>[x,y]),bows.map(({x,y,camp})=>[x,y,camp]))
      if(/[^C]/.test(pins))card.push(pins)
    }
  }
  return card
}
const alphabet=abc+'!#$%&()*+,./:;<=>?@[]^'
export function unpack(v){
  if(!Array.isArray(v)||typeof v[0]!=='string')return
  const old=v.length===4,cells=old?legacy:v[0].length===priorSpots.length?priorSpots:spots
  if(![4,6,7,9,10].includes(v.length)||v[0].length!==cells.length)return
  const map=Array(total).fill(0)
  cells.forEach((i,j)=>map[i]=alphabet.indexOf(v[0][j]))
  const r={map,crew:v[1],flag:v[2],won:v[3],fort:old?0:v[4],orders:old?[[0,16],[0,17]]:v[5]}
  if(old&&map.some(n=>n>48))return
  r.heights=ground.slice()
  if(v.length>=9){
    if(cells!==spots||![7,8].every(j=>Array.isArray(v[j])&&v[j].length<=6&&v[j].every(Array.isArray)))return
    if(v.length===10){
      const ids=spots.filter(i=>map[i])
      if(typeof v[9]!=='string'||v[9].length!==ids.length)return
      r.pins={}
      ids.forEach((i,j)=>{if(v[9][j]!=='C')r.pins[i]=abc.indexOf(v[9][j])})
    }
    r.camps=v[7].map(([x,y])=>({x,y,ready:0}))
    r.bows=v[8].map(([x,y,camp])=>({x,y,camp,ready:0}))
  }
  if(v.length>=7){
    const len=cells===priorSpots?221:total
    if(typeof v[6]!=='string'||v[6].length!==len||/[^0-5]/.test(v[6]))return
    for(let i=0;i<len;i++)r.heights[i]=Number(v[6][i])-1
  }
  if(validTeam(r))return r
}
export const millTime=r=>Math.ceil(90000/Math.max(1,r.map.reduce((s,n)=>s+(kindOf(n)===4?rank(n):0),0)+workers(r,1).length*.5))
export function produce(r,now=Date.now()){
  const time=millTime(r)
  const n=Math.max(0,Math.min(r.logs,Math.floor((now-r.at)/time)))
  if(n){r.at+=n*time;r.logs-=n;r.wood+=n}
  return n
}
export function effort(p,now=Date.now()){
  const r=realm(p,now)
  produce(r,now)
  if(!r.logs)r.at=now
  r.wood++;r.logs++;r.shifts++
  dispatch(r,now)
  for(const [job,i] of r.orders){
    if(job===2)r.stone+=rank(r.map[i])
    if(job===3)r.logs+=rank(r.map[i])
  }
}
export const refund=n=>stack(n)|| (n?buildings[kindOf(n)][1]*rank(n)*(rank(n)+1)/2:0)
export function change(r,i,k,now=Date.now(),p){
  if(!spots.includes(i)||inCamp(r,i)||r.orders.some(([job,j])=>job>=4&&j===i)||!Number.isInteger(k)||r.queue.some(q=>q.i===i))return false
  produce(r,now)
  const old=r.map[i],type=kindOf(old)
  const pin=pinFor(i,p)
  if(!old&&p&&!roomFor(r,i,position(r,i,pin)))return false
  if(k===12)return schedule(r,i,"wall",now,1)
  if(k===-1){
    if(!old||type===4&&r.map.filter(n=>kindOf(n)===4).length===1)return false
    r.wood+=refund(old);r.map[i]=0;delete r.damage[i];delete r.pins[i]
    for(const o of r.orders)if(o[1]===i&&o[0])o[0]=0
  }else{
    const b=buildings[k],level=old?rank(old)+1:1
    if(!b||r.won<b[2]||old&&(k!==type||!upgradeable(k)||level>4)||r.wood<b[1]*level)return false
    if(b[1]){
      if(!schedule(r,i,tile(k,level),now,b[1]*level))return false
    }else r.map[i]=tile(k,level)
    if(!old&&pin!==12)r.pins[i]=pin
  }
  if(k===-1&&type===4)r.at=Math.max(now,r.at)
  return true
}
export function hire(r,i){
  const c=crew[i]
  if(!Number.isInteger(i)||!c||r.won<c[2]||r.wood<c[1]||r.crew&(1<<i))return false
  r.wood-=c[1];r.crew|=1<<i
  return true
}

export const radius=(k,l)=>({0:1.65,1:1.58,2:1.85,3:2.4,13:2.1,14:.25,15:2.2}[k]||0)+.12*(l-1)
export function coverage(i,k,l,paths){
  return [...new Set(paths.flat())].filter(pos=>vicinity(i,pos)<=radius(k,l))
}
export const bowRange=(r,p)=>radius(0,2)+.24*(stack(r.map[cell(p)])+Math.max(0,depth(r,cell(p))))
export function defenses(r){
  const units=[],beacons=spots.filter(i=>kindOf(r.map[i])===15)
  function add(i,k,l,person,point){
    const {x,y}=point||position(r,i)
    const boost=beacons.reduce((b,j)=>vicinity(i,j)<=radius(15,rank(r.map[j]))?Math.max(b,rank(r.map[j])):b,0)
    units.push({x,y,k,l,person,cool:0,i,range:point?bowRange(r,point):radius(k,l)+.24*(stack(r.map[i])+Math.max(0,depth(r,i))),factor:1+.16*boost+.07*r.fort})
  }
  r.map.forEach((n,i)=>{const k=kindOf(n);if(n&&(k<4||k===13||k===14))add(i,k,rank(n))})
  for(const [,i] of workers(r,0))add(i,0,1+Math.floor(r.fort/3),6)
  for(let i=0;i<3;i++)if(r.crew&(1<<i))add([0,17,33][i],i,2,i+1)
  for(const archer of r.bows||[])add(cell(archer),0,2,7,archer)
  if(r.ally)add(32,0,r.ally,4)
  add(keep,0,1+Math.min(6,Math.floor(r.won/5)),5)
  return units
}
export function siege(r){
  const n=r.won%90,boss=n%5===4,count=5+Math.min(16,n)
  const units=defenses(r),hp=walls(r),paths=routes(r.map,r.heights),sides=lanes(n)
  const base=n<5?9+3.1*n+.32*n*n:18+1.6*n+.075*n*n
  const enemies=Array.from({length:count},(_,i)=>{
    const lane=sides[(i+Math.floor(n/5))%sides.length]
    const type=boss&&i===count-1?3:n>=12&&i%7===2?4:n>=2&&(i+n)%4===0?2:n>=1&&i%3===0?1:0
    const max=Math.ceil(base*(1+Math.min(4,Math.floor(r.won/90))*.25)*[1,.76,1.48,3.8,1.12][type])
    return {path:paths[lane],lane,type,max,hp:max,at:i*Math.max(5,11-Math.floor(n/2)),speed:[.125,.19,.093,.081,.111][type],d:0,slow:0}
  })
  const obstacles=r.map.map(n=>stack(n)?stack(n)*22:solid(kindOf(n))?12:0)
  return {paths,hp,max:hp,units,enemies,shots:[],t:0,kills:0,obstacles,damage:{...r.damage},heights:r.heights}
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function step(f){
  if(f.done)return
  f.t++
  f.shots=f.shots.filter(v=>--v.life>0)
  const live=[]
  for(const m of f.enemies){
    if(!m.hp||m.at>f.t)continue
    const pos=Math.floor(m.d),i=m.path[pos+1]
    if(f.obstacles[i]&&!f.damage[i]&&m.d-pos>.24){
      f.obstacles[i]-=m.type===3?3:1
      if(f.obstacles[i]<=0)f.damage[i]=1
    }else{
      const climb=Math.max(0,f.heights[i]-f.heights[m.path[pos]])
      m.d+=m.speed*(m.slow>0 ? .48:1)/(1+climb*.7)
    }
    if(m.slow)m.slow--
    if(m.d>=m.path.length-1){
      f.hp=Math.max(0,f.hp-(m.type===3?f.max:1));m.hp=0
      continue
    }
    ;[m.x,m.y]=along(m.d,m.path)
    live.push(m)
  }
  live.sort((a,b)=>a.path.length-a.d-b.path.length+b.d)
  if(f.t%20===0)for(const m of live)if(m.type===4)for(const v of live)if(v!==m&&dist(m,v)<1.6)v.hp=Math.min(v.max,v.hp+Math.ceil(v.max*.1))
  for(const u of f.units){
    if(f.damage[u.i])continue
    if(u.cool>0){u.cool--;continue}
    const m=live.find(m=>m.hp&&dist(u,m)<=u.range)
    if(!m)continue
    const k=u.k
    u.cool=k===13?10:k===14?3:[6,9,15,12][k]
    let jumps=0
    f.shots.push({u,x:m.x,y:m.y,life:4})
    for(const v of live){
      if(!v.hp)continue
      if(k===13){
        if(dist(v,m)>1.7||jumps>=3)continue
        jumps++
        if(v!==m)f.shots.push({u:{x:m.x,y:m.y,k},x:v.x,y:v.y,life:4})
      }else if(k===14?dist(u,v)>u.range:v!==m&&(k!==2||dist(v,m)>1.18))continue
      if(k===1)v.slow=15
      const power=(k===13?14:k===14?9:[5,4,10,22][k])*u.l*u.factor
      v.hp=Math.max(0,v.hp-Math.ceil(power*(v.type===2&&k!==3 ? .65:1)))
      if(!v.hp)f.kills++
    }
  }
  f.done=!f.hp||!f.enemies.some(m=>m.hp)
}
export function simulate(team){
  const f=siege(team)
  while(!f.done)step(f)
  return f
}

function wave(r,ally,now){
  const plan={pins:{...r.pins},...garrison(r,now),dawn:r.dawn,map:r.map.slice(),damage:{...r.damage},heights:r.heights.slice(),crew:r.crew,flag:r.flag,won:r.won,ally,fort:r.fort,orders:r.orders.map(o=>o.slice())}
  const f=simulate(plan)
  r.report={...plan,win:f.hp>0,hp:f.hp,kills:f.kills}
  r.damage=f.damage
  for(const key of Object.keys(r.damage))schedule(r,+key,'repair',now)
  r.unseen=true;r.blocked=!f.hp
  if(f.hp)r.won++
  return !!f.hp
}
export function resolve(r,ally=0,now=Date.now(),early=false){
  let count=0
  while(r.next<=now||early){
    const scheduled=r.next<=now
    const start=scheduled?r.next:now
    finishJobs(r,start)
    const won=wave(r,ally,start)
    r.next=(scheduled&&won?r.next:now)+interval
    count++
    early=false
    if(!won)break
  }
  if(count)r.report.count=count
  return count
}
