export const road=[7,8,9,10,11,12,19,26,25,24,23,22,29,36,37,38,39,40,41]
export const regions=['Зелёный мыс','Янтарные холмы','Северный фьорд','Лиловый бор','Коралловый берег','Лунный предел']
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
  ['Древний дуб',0,20,'Золотая крона из Лунного предела.']
]
export const crew=[
  ['Тая',18,1,'Стреляет со стороны въезда.'],
  ['Нора',48,4,'Замедляет врагов в центре.'],
  ['Рэй',90,8,'Бьёт по площади у ворот.'],
  ['Ива',150,15,'Крепость выдерживает ещё два прорыва.']
]
export const spots=Array.from({length:42},(_,i)=>i).filter(i=>!road.includes(i))
export const tile=(kind,level=1)=>kind*4+level
export const kindOf=n=>Math.floor((n-1)/4)
export const rank=n=>(n-1)%4+1
export const goal=n=>Math.min(36,5+n)
export const region=n=>regions[Math.floor(n/5)%regions.length]
const loc=i=>[i%7,Math.floor(i/7)]
export function along(d){
  const n=Math.floor(d),[x,y]=loc(road[n]),[u,v]=loc(road[n+1]??41)
  return [x+(u-x)*(d-n),y+(v-y)*(d-n)]
}
export function realm(p,now=Date.now()){
  if(!p.realm){
    const map=Array(42).fill(0)
    map[16]=tile(0);map[6]=tile(4);map[0]=tile(6);map[31]=tile(5);map[20]=tile(6)
    p.realm={map,crew:0,flag:0,wood:8,logs:0,at:now,won:0,charge:0,pass:0}
  }
  return p.realm
}
const integer=(n,max=1e9)=>Number.isInteger(n)&&n>=0&&n<=max
function layout(m){
  return Array.isArray(m)&&m.length===42&&m.every((n,i)=>n===0||spots.includes(i)&&integer(n,48)&&(n<=20||rank(n)===1))
}
const validTeam=t=>layout(t.map)&&integer(t.flag,5)&&integer(t.crew,15)&&integer(t.won,1e6)
export function validRealm(r){
  return r===undefined||!!r&&validTeam(r)&&[r.wood,r.logs,r.charge,r.pass].every(n=>integer(n))&&integer(r.at,Number.MAX_SAFE_INTEGER)&&
    (!r.report||validTeam(r.report)&&integer(r.report.hp,5)&&integer(r.report.ally,4)&&typeof r.report.win==='boolean')
}
// Only the visible settlement is shared. No activity log or production timestamps.
const abc='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklm'
export function outpost(r){
  return r&&validTeam(r)?[spots.map(i=>abc[r.map[i]]).join(''),r.crew,r.flag,r.won]:undefined
}
export function unpack(v){
  if(!Array.isArray(v)||v.length!==4||typeof v[0]!=='string'||v[0].length!==spots.length)return
  const map=Array(42).fill(0)
  spots.forEach((i,j)=>map[i]=abc.indexOf(v[0][j]))
  const r={map,crew:v[1],flag:v[2],won:v[3]}
  if(validTeam(r))return r
}
export const millTime=r=>Math.ceil(90000/Math.max(1,r.map.reduce((s,n)=>s+(kindOf(n)===4?rank(n):0),0)))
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
  r.wood++;r.logs++;r.charge++;r.pass=Math.min(8,r.pass+1)
}
export const refund=n=>n?buildings[kindOf(n)][1]*rank(n)*(rank(n)+1)/2:0
export function change(r,i,k,now=Date.now()){
  if(!spots.includes(i)||!Number.isInteger(k))return false
  produce(r,now)
  const old=r.map[i],type=kindOf(old)
  if(k===-1){
    if(!old||type===4&&r.map.filter(n=>kindOf(n)===4).length===1)return false
    r.wood+=refund(old);r.map[i]=0
  }else{
    const b=buildings[k],level=old?rank(old)+1:1
    if(!b||r.won<b[2]||old&&(k!==type||!b[1]||level>4)||r.wood<b[1]*level)return false
    r.wood-=b[1]*level;r.map[i]=tile(k,level)
  }
  if(k===4||type===4)r.at=Math.max(now,r.at)
  if((k<4&&k>=0)||(type>=0&&type<4))r.blocked=false
  return true
}
export function hire(r,i){
  const c=crew[i]
  if(!Number.isInteger(i)||!c||r.won<c[2]||r.wood<c[1]||r.crew&(1<<i))return false
  r.wood-=c[1];r.crew|=1<<i;r.blocked=false
  return true
}
export const radius=(k,l)=>[1.65,1.58,1.85,2.4][k]+.12*(l-1)
export function coverage(i,k,l){
  const [x,y]=loc(i)
  return road.filter(pos=>{const [a,b]=loc(pos);return Math.hypot(x-a,y-b)<=radius(k,l)})
}
export function defenses(r){
  const units=[]
  function add(i,k,l,person){
    const [x,y]=loc(i)
    units.push({x,y,k,l,person,cool:0,range:radius(k,l)})
  }
  r.map.forEach((n,i)=>{if(n&&kindOf(n)<4)add(i,kindOf(n),rank(n))})
  for(let i=0;i<3;i++)if(r.crew&(1<<i))add([0,17,33][i],i,2,i+1)
  if(r.ally)add(32,0,r.ally,4)
  add(41,0,1+Math.min(6,Math.floor(r.won/5)),5)
  return units
}
export function siege(r){
  const n=r.won%30,boss=n%5===4,count=5+Math.min(10,n)
  const units=defenses(r),hp=3+(r.crew&8?2:0)
  const enemies=Array.from({length:count},(_,i)=>{
    const type=boss&&i===count-1?3:n>=2&&(i+n)%4===0?2:n>=1&&i%3===0?1:0
    const max=Math.ceil(((9+3.1*n+.32*n*n)*(1+Math.min(3,Math.floor(r.won/30))*.35))*[1,.76,1.48,4][type])
    return {type,max,hp:max,at:i*Math.max(5,11-Math.floor(n/2)),speed:[.125,.19,.093,.081][type],d:0,slow:0}
  })
  return {hp,max:hp,units,enemies,shots:[],t:0,kills:0}
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function step(f){
  if(f.done)return
  f.t++
  f.shots=f.shots.filter(v=>--v.life>0)
  const live=[]
  for(const m of f.enemies){
    if(!m.hp||m.at>f.t)continue
    m.d+=m.speed*(m.slow>0 ? .48:1)
    if(m.slow)m.slow--
    if(m.d>=road.length-1){
      f.hp=Math.max(0,f.hp-(m.type===3?5:1));m.hp=0
      continue
    }
    ;[m.x,m.y]=along(m.d)
    live.push(m)
  }
  live.sort((a,b)=>b.d-a.d)
  for(const u of f.units){
    if(u.cool>0){u.cool--;continue}
    const m=live.find(m=>m.hp&&dist(u,m)<=u.range)
    if(!m)continue
    const k=u.k
    u.cool=[6,9,15,12][k]
    f.shots.push({u,x:m.x,y:m.y,life:4})
    for(const v of live){
      if(!v.hp||v!==m&&(k!==2||dist(v,m)>1.18))continue
      if(k===1)v.slow=15
      const power=[5,4,10,22][k]*u.l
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
// Resolve from an immutable layout before showing the replay. Reloads and
// watching a friend's defense cannot award territory a second time.
export function resolve(r,ally=0){
  if(r.blocked&&r.lastAlly!==ally)r.blocked=false
  let count=0
  while(!r.blocked&&r.charge>=goal(r.won)){
    const plan={map:r.map.slice(),crew:r.crew,flag:r.flag,won:r.won,ally}
    const f=simulate(plan)
    r.report={...plan,win:f.hp>0,hp:f.hp,kills:f.kills}
    r.unseen=true;r.lastAlly=ally;count++
    if(!f.hp){r.blocked=true;break}
    r.charge-=goal(r.won);r.won++
  }
  return count
}
