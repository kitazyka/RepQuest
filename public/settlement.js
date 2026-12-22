import {at,cols,rows,keep,gates,spots,loc,vicinity} from './frontier.js'

export const resources=[
  {name:'Лес',key:'wood',amount:5,label:'дерева',color:'#ffd077'},
  {name:'Камень',key:'stone',amount:4,label:'камня',color:'#d2efff'},
  {name:'Уголь',key:'coal',amount:2,label:'угля',color:'#aaa4f6'}
]
export const campCost={wood:8,stone:4},bowCost={wood:5,coal:2}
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
export function deposit(i){
  if(!spots.includes(i))return -1
  const [x,y]=loc(i)
  // Guaranteed nearby supplies and more outcrops in the hills.
  if(i===at(19,10)||i===at(13,15))return 1
  if(i===at(20,14)||i===at(12,11))return 2
  if(i===at(18,9)||i===at(14,14))return 0
  if(x>=11&&x<=21&&y>=8&&y<=16)return -1
  const n=(x*43+y*71+x*y*3)%29
  if(n<(x<5||x>27||y<4||y>20?13:5))return 0
  return n===22?1:n===25?2:-1
}
export function supplyAt(r,i){
  return i<0||r.map[i]||r.heights[i]<0||inCamp(r,i)?-1:deposit(i)
}
export function fieldOrder(r,hand,i){
  const k=supplyAt(r,i)
  if(k<0||!r.orders[hand]||r.queue.some(q=>q.i===i)||r.orders.some(([job,j])=>job>=4&&j===i))return false
  r.orders[hand]=[4+k,i]
  return true
}
// Harvest trips share the construction queue. A builder can never work two jobs at once.
export function dispatch(r,now){
  if(!r.shifts)return 0
  let count=0
  for(let hand=0;hand<r.orders.length&&r.shifts;hand++){
    const [job,i]=r.orders[hand]
    if(job<4||r.queue.some(q=>q.hand===hand||q.i===i)||supplyAt(r,i)!==job-4)continue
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
    if(r.map[i]||r.heights[i]<0||r.queue.some(q=>q.i===i)||r.orders.some(([job,j])=>job>=4&&i===j))return false
  }
  return true
}
export function setCamp(r,p,id,now){
  if(!campSite(r,p,id))return false
  if(id===-1){
    if(r.camps.length>=2||!affordable(r,campCost))return false
    r.wood-=campCost.wood;r.stone-=campCost.stone
    r.camps.push({...p,ready:now+12000})
  }else{
    if(!r.camps[id]||r.camps[id].ready>now)return false
    r.camps[id]={...p,ready:now}
  }
  return true
}
export function train(r,id,now){
  const camp=r.camps[id]
  if(!camp||camp.ready>now||!affordable(r,bowCost))return false
  const team=r.bows.filter(b=>b.camp===id)
  if(team.length>=3||team.some(b=>b.ready>now))return false
  r.coal-=bowCost.coal;r.wood-=bowCost.wood
  r.bows.push({camp:id,x:camp.x+(team.length-1)*.65,y:camp.y+.79,ready:now+18000})
  return true
}
export function deploy(r,id,p,now){
  if(!r.bows[id]||r.bows[id].ready>now||!pointOK(p)||!spots.includes(cell(p))||r.heights[cell(p)]<0)return false
  if(r.bows.some((q,j)=>j!==id&&distance(q,p)<.36))return false
  Object.assign(r.bows[id],p)
  return true
}
export function validCompany(r){
  const valid=p=>pointOK(p)&&Number.isSafeInteger(p.ready)&&p.ready>=0
  return Array.isArray(r.camps)&&r.camps.length<=2&&r.camps.every(valid)&&
    Array.isArray(r.bows)&&r.bows.length<=6&&r.bows.every(b=>valid(b)&&Number.isInteger(b.camp)&&!!r.camps[b.camp]&&
      r.bows.filter(v=>v.camp===b.camp).length<=3)
}
export function garrison(r,now){
  const camps=(r.camps||[]).filter(p=>p.ready<=now).map(p=>({...p}))
  const bows=(r.bows||[]).filter(b=>b.ready<=now&&b.camp<camps.length).map(b=>({...b}))
  return {camps,bows}
}
