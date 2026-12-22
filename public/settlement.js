import {harvesting,kindOf,lanes,routes,shiftX,shiftY,isPlot,at,cols,rows,keep,gates,spots,loc,vicinity} from './frontier.js'

export const resources=[
  {name:'Лес',key:'wood',amount:5,label:'дерева',color:'#ffd077'},
  {name:'Камень',key:'stone',amount:4,label:'камня',color:'#d2efff'},
  {name:'Уголь',key:'coal',amount:2,label:'угля',color:'#aaa4f6'}
]
export const schools=[
  {name:'Лучники',unit:'Лучник',cost:{wood:8,stone:4},training:{wood:5,coal:2},tip:'Со стены стреляет дальше.'},
  {name:'Мечники',unit:'Мечник',cost:{wood:10,stone:5},training:{wood:6,coal:2},tip:'Бьёт до трёх врагов рядом.'},
  {name:'Щиты',unit:'Щитоносец',cost:{wood:12,stone:8},training:{wood:6,coal:3},tip:'Удерживает двоих на пути, пока щит цел.'}
]
export const schoolOf=(r,b)=>r.camps[b.camp]?.type??0
export const campLimit=4
export const materialCost=cost=>cost.wood+' дер. · '+(cost.stone?cost.stone+' кам.':cost.coal+' угля')
export const cell=({x,y})=>at(Math.round(x),Math.round(y))
export const distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
export const center=i=>({x:loc(i)[0],y:loc(i)[1]})
// The terrain index reserves space. A building's actual position inside it
// controls its footprint, rendering and attack distance.
export function position(r,i,pin=r.pins?.[i]??12){
  const pos=center(i)
  pos.x+=(pin%5-2)/5;pos.y+=(Math.floor(pin/5)-2)/5
  return pos
}
export function pinFor(i,p){
  if(!p)return 12
  const delta=v=>Math.max(0,Math.min(4,Math.round(v*5)+2))
  const [x,y]=loc(i)
  return delta(p.x-x)+5*delta(p.y-y)
}
export function roomFor(r,i,p){
  if(inCamp(r,i)||r.camps.some(c=>distance(c,p)<1.28)||distance(center(keep),p)<.82)return false
  const [x,y]=loc(i)
  for(let u=x-1;u<=x+1;u++)for(let v=y-1;v<=y+1;v++){
    const j=at(u,v)
    if(i===j||j<0||!r.map[j]&&!r.queue.some(q=>q.i===j&&q.tool!=='haul'))continue
    if(distance(p,position(r,j))<.78)return false
  }
  return true
}
export const pointOK=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=cols-1&&p.y>=0&&p.y<=rows-1
export const inCamp=(r,i)=>r.camps?.some(p=>distance(p,center(i))<1.28)
// Preserve assigned deposits through expansion. New woodland grows mainly along the coast.
const deposits=Array.from({length:cols*rows},(_,i)=>{
  if(!isPlot(i))return -1
  const [u,v]=loc(i),x=u-shiftX,y=v-shiftY
  if(i>=825){
    const edge=Math.min(u,cols-1-u,v,rows-1-v),n=(u*53+v*89+u*v*11)%37
    return n<(edge<=2?17:5)?0:n===25?1:n===27?2:-1
  }
  // Guaranteed nearby supplies and more outcrops in the hills.
  if(x===19&&y===10||x===13&&y===15)return 1
  if(x===20&&y===14||x===12&&y===11)return 2
  if(x===18&&y===9||x===14&&y===14)return 0
  if(x>=11&&x<=21&&y>=8&&y<=16)return -1
  const n=(x*43+y*71+x*y*3)%29
  if(n<(x<5||x>27||y<4||y>20?13:5))return 0
  return n===22?1:n===25?2:-1
})
export const deposit=i=>deposits[i]??-1
export function supplyAt(r,i){
  return i<0||r.map[i]||r.heights[i]<0||inCamp(r,i)?-1:deposit(i)
}
export function fieldOrder(r,hand,i){
  const k=supplyAt(r,i)
  if(k<0||!r.orders[hand]||r.queue.some(q=>q.i===i)||r.orders.some(([job,j])=>harvesting(job)&&j===i))return false
  r.orders[hand]=[4+k,i]
  return true
}
const sites=resources.map((_,k)=>spots.filter(i=>deposit(i)===k).sort((a,b)=>vicinity(keep,a)-vicinity(keep,b)))
export function nearestDeposit(r,k){
  return sites[k].find(i=>supplyAt(r,i)>=0&&!r.queue.some(q=>q.i===i)&&
    !r.orders.some(([job,j])=>harvesting(job)&&i===j))
}
function chooseSupply(r){
  const loads=resources.map(({key,amount},k)=>({k,stock:r[key]/amount+
    r.queue.filter(q=>q.tool==='haul'&&deposit(q.i)===k).length}))
  for(const {k} of loads.sort((a,b)=>a.stock-b.stock)){
    const i=nearestDeposit(r,k)
    if(i!=null)return i
  }
}
// Harvest trips share the construction queue. A builder can never work two jobs at once.
export function dispatch(r,now){
  if(!r.shifts)return 0
  let count=0
  const hands=r.orders.map((_,i)=>i).sort((a,b)=>Number(r.orders[a][0]===7)-Number(r.orders[b][0]===7))
  for(const hand of hands){
    if(!r.shifts)break
    const [job,target]=r.orders[hand]
    if(job<4||r.queue.some(q=>q.hand===hand))continue
    const i=job===7?chooseSupply(r):target
    if(i==null||r.queue.some(q=>q.i===i)||job!==7&&supplyAt(r,i)!==job-4)continue
    const end=now+Math.round(6000+950*vicinity(keep,i))
    r.queue.push({i,tool:'haul',hand,start:now,end,from:keep,cost:0})
    r.shifts--;count++
  }
  if(count)r.queue.sort((a,b)=>a.end-b.end)
  return count
}
export function recall(r,hand){
  const index=r.queue.findIndex(q=>q.hand===hand&&q.tool==='haul')
  if(index>=0){r.queue.splice(index,1);r.shifts++}
}
export const affordable=(r,cost)=>Object.entries(cost).every(([key,v])=>r[key]>=v)
export function campSite(r,p,id=-1){
  if(!pointOK(p)||p.x<1||p.y<1||p.x>cols-2||p.y>rows-2||r.camps.some((q,j)=>j!==id&&distance(p,q)<2.65))return false
  if([keep,...gates].some(i=>distance(p,center(i))<1.8))return false
  for(const i of spots){
    if(distance(p,position(r,i))>=1.28&&distance(p,center(i))>=1.28)continue
    if(r.map[i]||r.heights[i]<0||r.queue.some(q=>q.i===i)||r.orders.some(([job,j])=>harvesting(job)&&i===j))return false
  }
  return true
}
export function reserveBuilder(r,now){
  const endTimes=r.orders.map(()=>now)
  r.queue.forEach(q=>endTimes[q.hand]=Math.max(endTimes[q.hand],q.end))
  const start=Math.min(...endTimes)
  return {hand:endTimes.indexOf(start),start}
}
export function setCamp(r,p,id,now,type=0){
  if(!campSite(r,p,id))return false
  if(id===-1){
    const school=schools[type]
    if(!school||r.camps.length>=campLimit||!affordable(r,school.cost)||r.queue.length>=60)return false
    const {hand,start}=reserveBuilder(r,now),end=start+12000
    r.wood-=school.cost.wood;r.stone-=school.cost.stone
    r.queue.push({i:cell(p),tool:'camp',camp:r.camps.length,from:keep,cost:0,hand,start,end})
    r.queue.sort((a,b)=>a.end-b.end)
    r.camps.push({...p,type,ready:end})
  }else{
    if(!r.camps[id]||r.camps[id].ready>now)return false
    r.camps[id]={...r.camps[id],...p,ready:now}
  }
  return true
}
export function train(r,id,now){
  const camp=r.camps[id]
  if(!camp||camp.ready>now)return false
  const cost=schools[camp.type??0].training
  if(!affordable(r,cost))return false
  const team=r.bows.filter(b=>b.camp===id)
  if(team.length>=3||team.some(b=>b.ready>now))return false
  r.coal-=cost.coal;r.wood-=cost.wood
  // Graduates cover an incoming route even if the player leaves immediately.
  const paths=routes(r.map,r.heights),sides=lanes(r.won%90)
  const path=paths[sides[team.length%sides.length]]
  const target=path.slice(1,-3).reverse().filter(i=>isPlot(i)&&r.heights[i]>=0&&
    !inCamp(r,i)&&(!r.map[i]||kindOf(r.map[i])===14)&&!r.bows.some(b=>cell(b)===i))
  const post=target[0]==null?{x:camp.x+(team.length-1)*.65,y:camp.y+.79}:center(target[0])
  r.bows.push({camp:id,...post,ready:now+18000})
  return true
}
// The player explicitly enables this per school. Pause at three units or
// until there are enough materials for the next trainee.
export function staffSchools(r,now){
  let started=0
  if(!r.camps?.some(c=>c.auto&&c.autoAt<=now))return 0
  // Process schools in time order even when catching up several hours at once.
  const pending=[]
  const enqueue=(camp,id)=>{
    const start=Math.max(camp.autoAt,camp.ready,camp.waiting?now:0)
    if(camp.auto&&start<=now)pending.push({camp,id,start})
  }
  r.camps.forEach(enqueue)
  while(pending.length){
    pending.sort((a,b)=>a.start-b.start||a.id-b.id)
    const {camp,id,start}=pending.shift()
    if(!train(r,id,start)){camp.waiting=true;continue}
    started++
    camp.waiting=false
    camp.autoAt=start+18000
    if(r.bows.filter(b=>b.camp===id).length===3)camp.auto=false
    else enqueue(camp,id)
  }
  return started
}
export function recruitClass(r,id,now){
  const camp=r.camps[id]
  if(!camp)return false
  if(camp.auto){camp.auto=false;camp.waiting=false;return true}
  const team=r.bows.filter(b=>b.camp===id)
  if(team.length>=3)return false
  camp.auto=true;camp.autoAt=Math.max(now,camp.ready,...team.map(b=>b.ready))
  staffSchools(r,now)
  return true
}
export function canGuard(r,i){
  return isPlot(i)&&r.heights[i]>=0&&!inCamp(r,i)&&!r.damage[i]&&
    (!r.map[i]||[12,14].includes(kindOf(r.map[i])))&&!r.queue.some(q=>q.i===i&&q.tool!=='haul')
}
export function deploy(r,id,p,now){
  if(!r.bows[id]||r.bows[id].ready>now||!pointOK(p)||!canGuard(r,cell(p)))return false
  if(r.bows.some((q,j)=>j!==id&&distance(q,p)<.36))return false
  Object.assign(r.bows[id],p)
  return true
}
export function validCompany(r){
  const valid=p=>pointOK(p)&&Number.isSafeInteger(p.ready)&&p.ready>=0
  return Array.isArray(r.camps)&&r.camps.length<=campLimit&&r.camps.every(p=>valid(p)&&[0,1,2].includes(p.type??0)&&(!p.auto||Number.isSafeInteger(p.autoAt)&&p.autoAt>=0))&&
    Array.isArray(r.bows)&&r.bows.length<=campLimit*3&&r.bows.every(b=>valid(b)&&Number.isInteger(b.camp)&&!!r.camps[b.camp]&&
      r.bows.filter(v=>v.camp===b.camp).length<=3)
}
export function garrison(r,now){
  const camps=[],bows=[],ids=new Map()
  ;(r.camps||[]).forEach((p,i)=>{
    if(p.ready<=now){ids.set(i,camps.length);camps.push({x:p.x,y:p.y,type:p.type??0,ready:p.ready})}
  })
  for(const b of r.bows||[])if(b.ready<=now&&ids.has(b.camp))bows.push({...b,camp:ids.get(b.camp)})
  return {camps,bows}
}
