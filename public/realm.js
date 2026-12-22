import {schoolOf,position,pinFor,roomFor,garrison,cell,validCompany,dispatch,inCamp,deposit,canGuard} from './settlement.js'
import {finishJobs,ground,validSite,stack,depth,schedule} from './masonry.js'
import {isPlot,generation,houseKind,beds,harvesting,classic,priorSpots,islandSpots,shiftX,shiftY,hireLimit,spots,loc,at,keep,total,kindOf,solid,along,lanes,routes,interval,vicinity,workforce,workers,jobSites,walls} from './frontier.js'
export {spots,kindOf} from './frontier.js'
export const regions=['Зелёный мыс','Янтарные холмы','Северный фьорд','Лиловый бор','Коралловый берег','Лунный предел','Волчья гряда','Дикие топи','Стеклянный лес','Пепельная бухта','Сады тумана','Затонувший форт','Врата грозы','Алые дюны','Ледяное устье','Серебряный перевал','Тихий риф','Край рассвета']
export const buildings=[
  ['Башня лучников',8,0,'Сама стреляет во врагов. Для найма лучников открой «Войска».'],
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
  ['Фонтан',0,7,'Каскад воды и бирюзовая мозаика.'],
  ['Жилой дом',12,0,'Место для нового жителя. До трёх домов на остров.']
]
export const crew=[
  ['Тая',18,1,'Часто стреляет в первого врага в круге.','Лучница'],
  ['Нора',48,4,'Замедляет врагов, чтобы башни успели выстрелить.','Чародейка льда'],
  ['Рэй',90,8,'Бьёт по группе врагов вокруг цели.','Канонир'],
  ['Ива',150,15,'Остаётся в замке. Стены выдержат ещё два прорыва.','Инженер']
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
  if(r.map.length===221||r.map.length===825){
    const size=r.map.length
    if(size===825)for(const p of [...(r.camps||[]),...(r.bows||[])]){p.x+=shiftX;p.y+=shiftY}
    r.map.push(...Array(total-size).fill(0))
    if(r.heights)r.heights.push(...ground.slice(size))
    // Previous siege results remain valid, but the new entry paths cannot replay them.
    if(r.report)r.unseen=false
  }
  r.born??=0;r.nextBirth??=now+generation;r.hired??=0;r.pins??={};r.dawn??=now;r.camps??=[];r.bows??=[];r.coal??=0;r.shifts??=3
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
const plotsFor=m=>m.length===42?legacy:m.length===221?priorSpots:m.length===825?islandSpots:spots
function layout(m){
  if(!Array.isArray(m)||![42,221,825,total].includes(m.length))return false
  const allowed=plotsFor(m)
  return m.every((n,i)=>n===0||allowed.includes(i)&&integer(n,buildings.length*4)&&(upgradeable(kindOf(n))||rank(n)===1))
}
function validTeam(t){
  if(!layout(t.map)||!integer(t.flag,5)||!integer(t.crew,15)||!integer(t.won,1e6))return false
  if(t.map.length===42)return true
  if(t.pins!=null&&(typeof t.pins!=='object'||Array.isArray(t.pins)||
    Object.entries(t.pins).some(([i,n])=>!spots.includes(+i)||!integer(n,24))))return false
  if(t.posts!==undefined&&(!Array.isArray(t.posts)||t.posts.length!==4||
    t.posts.some((i,j)=>!(j===0&&i===keep)&&!isPlot(i))))return false
  return integer(t.born??0,4)&&integer(t.hired??0,hireLimit)&&(!t.camps&&!t.bows||validCompany(t))&&integer(t.fort,6)&&Array.isArray(t.orders)&&t.orders.length===workforce(t)&&
    t.orders.every(o=>Array.isArray(o)&&o.length===2&&integer(o[0],7)&&plotsFor(t.map).includes(o[1])&&(o[0]===7|| (harvesting(o[0])?!t.map[o[1]]&&deposit(o[1])===o[0]-4:!o[0]||kindOf(t.map[o[1]])===jobSites[o[0]])))
}
export function validRealm(r){
  return r===undefined||!!r&&validTeam(r)&&integer(r.nextBirth??0,Number.MAX_SAFE_INTEGER)&&[r.wood,r.logs,r.stone??0,r.coal??0,r.shifts??0].every(n=>integer(n))&&integer(r.at,Number.MAX_SAFE_INTEGER)&&
    (r.map.length===42?integer(r.charge):integer(r.next,Number.MAX_SAFE_INTEGER)&&r.map.some(n=>kindOf(n)===4)&&validSite(r))&&
    (!r.report||validTeam(r.report)&&integer(r.report.hp,11)&&integer(r.report.ally,4)&&typeof r.report.win==='boolean')
}
const abc='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
// A large, mostly empty island should still fit in a small friend card.
// A run occupies four characters, with a bounded two-digit base-36 length.
function pack(text){
  return text.replace(/(.)\1{4,1294}/g,run=>'~'+run.length.toString(36).padStart(2,'0')+run[0])
}
function expand(text,size){
  if(typeof text!=='string'||text.length>size)return null
  let result=''
  for(let i=0;i<text.length;i++){
    if(text[i]!=='~'){result+=text[i];continue}
    const count=text.slice(i+1,i+3)
    if(!/^[a-z0-9]{2}$/.test(count)||i+3>=text.length)return null
    const n=parseInt(count,36)
    if(n<5||result.length+n>size)return null
    result+=text[i+3].repeat(n);i+=3
  }
  return result.length===size?result:null
}
export function outpost(r){
  if(!r||!validTeam(r))return
  const cells=plotsFor(r.map)
  const card=[cells.map(i=>alphabet[r.map[i]]).join(''),r.crew,r.flag,r.won]
  if(cells===legacy)return card
  card.push(r.fort,r.orders.map(o=>o.slice()))
  if(cells===spots){
    card[0]=pack(card[0])
    card.push(pack(r.heights.map((h,i)=>h===ground[i]?0:h+2).join('')))
  }else card.push(r.heights.map(h=>h+1).join(''))
  if(cells===spots||cells===islandSpots){
    const {camps,bows}=garrison(r,Date.now())
    const pins=cells.filter(i=>r.map[i]).map(i=>abc[r.pins?.[i]??12]).join('')
    card.push(camps.map(({x,y,type})=>[x,y,type??0]),bows.map(({x,y,camp})=>[x,y,camp]),cells===spots?pack(pins):pins)
    if(cells===spots)card.push(r.posts?[r.hired||0,r.born||0,r.posts.slice()]:[r.hired||0,r.born||0])
  }
  return card
}
const alphabet=abc+'!#$%&()*+,./:;<=>?@[]^'
export function unpack(v){
  if(!Array.isArray(v)||typeof v[0]!=='string'||![4,6,7,9,10,11].includes(v.length))return
  const old=v.length===4,current=v.length===11
  const cells=old?legacy:current?spots:v[0].length===priorSpots.length?priorSpots:islandSpots
  const text=current?expand(v[0],cells.length):v[0]
  if(text?.length!==cells.length)return
  const map=Array(total).fill(0)
  cells.forEach((i,j)=>map[i]=alphabet.indexOf(text[j]))
  if(current&&(!Array.isArray(v[10])||![2,3].includes(v[10].length)))return
  const r={map,crew:v[1],flag:v[2],won:v[3],fort:old?0:v[4],orders:old?[[0,16],[0,17]]:v[5],hired:current?v[10][0]:0,born:current?v[10][1]:0}
  if(current&&v[10].length===3)r.posts=v[10][2]
  if(old&&map.some(n=>n>48))return
  r.heights=ground.slice()
  if(v.length>=9){
    if(cells===priorSpots||![7,8].every(j=>Array.isArray(v[j])&&v[j].length<=(j===7?4:12)&&v[j].every(Array.isArray)))return
    if(v.length>=10){
      const ids=cells.filter(i=>map[i])
      const pins=current?expand(v[9],ids.length):v[9]
      if(typeof pins!=='string'||pins.length!==ids.length)return
      r.pins={}
      ids.forEach((i,j)=>{if(pins[j]!=='C')r.pins[i]=abc.indexOf(pins[j])})
    }
    const dx=current?0:shiftX,dy=current?0:shiftY
    r.camps=v[7].map(([x,y,type=0])=>({x:x+dx,y:y+dy,type,ready:0}))
    r.bows=v[8].map(([x,y,camp])=>({x:x+dx,y:y+dy,camp,ready:0}))
  }
  if(current){
    const h=expand(v[6],total)
    if(!h||/[^0-6]/.test(h))return
    for(let i=0;i<total;i++)if(h[i]!=='0')r.heights[i]=Number(h[i])-2
  }else if(v.length>=7){
    const len=cells===priorSpots?221:825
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
  if(r.nextBirth>now)r.nextBirth=Math.max(now,r.nextBirth-600000)
  dispatch(r,now)
  for(const [job,i] of r.orders){
    if(job===2)r.stone+=rank(r.map[i])
    if(job===3)r.logs+=rank(r.map[i])
  }
}
export const refund=n=>stack(n)|| (n?buildings[kindOf(n)][1]*rank(n)*(rank(n)+1)/2:0)
export function change(r,i,k,now=Date.now(),p){
  if(!spots.includes(i)||inCamp(r,i)||r.orders.some(([job,j])=>harvesting(job)&&j===i)||!Number.isInteger(k)||r.queue.some(q=>q.i===i))return false
  produce(r,now)
  const old=r.map[i],type=kindOf(old)
  if(k===houseKind&&beds(r)+r.queue.filter(q=>Number.isInteger(q.tool)&&kindOf(q.tool)===houseKind).length>=4)return false
  if(k===-1&&type===houseKind&&beds(r)<=r.born)return false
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
  if(k===-1&&type===houseKind&&r.born>=beds(r))r.nextBirth=0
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
export function bowRange(r,p){
  const type=schoolOf(r,p)
  return type===1?1.18:type===2?1.04:radius(0,2)+.24*(stack(r.map[cell(p)])+Math.max(0,depth(r,cell(p))))
}
export const defaultPosts=[keep,0,17,33]
export const postAt=(r,id)=>r.posts?.[id]??defaultPosts[id]
export const reach=(r,i,k,l)=>radius(k,l)+.24*(stack(r.map[i])+Math.max(0,depth(r,i)))
export const heroRank=r=>1+Math.min(6,Math.floor(r.won/5))
export function postGuard(r,id,i){
  if(!integer(id,3)||id&&!(r.crew&(1<<(id-1))))return false
  if(!(id===0&&i===keep)&&!canGuard(r,i))return false
  const posts=r.posts||defaultPosts
  if(posts.some((at,j)=>at===i&&id!==j&&(!j||r.crew&(1<<(j-1)))))return false
  r.posts=posts.slice()
  r.posts[id]=i
  return true
}
export function roadPost(r){
  const lane=lanes(r.won%90)[0],path=routes(r.map,r.heights)[lane]
  const taken=new Set([postAt(r,0),...workers(r,0).map(o=>o[1]),...r.bows.map(cell)])
  for(let j=0;j<3;j++)if(r.crew&(1<<j))taken.add(postAt(r,j+1))
  return path.slice(1,-2).reverse().find(i=>canGuard(r,i)&&!taken.has(i))
}
export function defenses(r){
  const units=[],beacons=spots.filter(i=>kindOf(r.map[i])===15)
  function add(i,k,l,person,point){
    const {x,y}=point||position(r,i)
    const boost=beacons.reduce((b,j)=>vicinity(i,j)<=radius(15,rank(r.map[j]))?Math.max(b,rank(r.map[j])):b,0)
    units.push({x,y,k,l,person,cool:0,i,range:point?bowRange(r,point):reach(r,i,k,l),factor:1+.16*boost+.07*r.fort})
  }
  r.map.forEach((n,i)=>{const k=kindOf(n);if(n&&(k<4||k===13||k===14))add(i,k,rank(n))})
  for(const [,i] of workers(r,0))add(i,0,1+Math.floor(r.fort/3),6)
  for(let i=0;i<3;i++)if(r.crew&(1<<i))add(postAt(r,i+1),i,2,i+1)
  for(const [id,b] of (r.bows||[]).entries()){
    const type=schoolOf(r,b)
    add(cell(b),[0,21,22][type],2,7+type,b)
    const unit=units.at(-1)
    unit.id=id
    if(type===2)unit.guard=48
  }
  if(r.ally)add(32,0,r.ally,4)
  add(postAt(r,0),0,heroRank(r),5)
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
  return {paths,hp,max:hp,units,shields:units.filter(u=>u.k===22),enemies,shots:[],t:0,kills:0,obstacles,damage:{...r.damage},heights:r.heights}
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function step(f){
  if(f.done)return
  f.t++
  f.shots=f.shots.filter(v=>--v.life>0)
  const live=[]
  for(const u of f.shields)u.holding=0
  for(const m of f.enemies){
    if(!m.hp||m.at>f.t)continue
    const pos=Math.floor(m.d),i=m.path[pos+1]
    const blocker=f.shields.find(u=>u.guard>0&&u.holding<2&&!f.damage[u.i]&&dist(u,m)<=u.range)
    if(blocker){
      blocker.holding++
      blocker.guard=Math.max(0,blocker.guard-(m.type===3?3:1))
    }else if(f.obstacles[i]&&!f.damage[i]&&m.d-pos>.24){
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
    u.cool=k===21?7:k===22?11:k===13?10:k===14?3:[6,9,15,12][k]
    let jumps=0
    f.shots.push({u,x:m.x,y:m.y,life:4})
    for(const v of live){
      if(!v.hp)continue
      if(k===21){
        if(dist(u,v)>u.range||jumps>=3)continue
        jumps++
      }else if(k===13){
        if(dist(v,m)>1.7||jumps>=3)continue
        jumps++
        if(v!==m)f.shots.push({u:{x:m.x,y:m.y,k},x:v.x,y:v.y,life:4})
      }else if(k===14?dist(u,v)>u.range:v!==m&&(k!==2||dist(v,m)>1.18))continue
      if(k===1)v.slow=15
      const power=(k===21?10:k===22?3:k===13?14:k===14?9:[5,4,10,22][k])*u.l*u.factor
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
  const plan={posts:r.posts?.slice(),born:r.born||0,hired:r.hired||0,pins:{...r.pins},...garrison(r,now),dawn:r.dawn,map:r.map.slice(),damage:{...r.damage},heights:r.heights.slice(),crew:r.crew,flag:r.flag,won:r.won,ally,fort:r.fort,orders:r.orders.map(o=>o.slice())}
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
