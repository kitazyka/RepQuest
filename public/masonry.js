import {staffSchools,reserveBuilder,cell,deposit,dispatch,inCamp,resources} from './settlement.js'
import {harvesting,generation,houseKind,grow,total,priorSpots,islandSpots,shiftX,shiftY,loc,at,spots,kindOf,vicinity} from './frontier.js'

export const ground=Array.from({length:total},(_,i)=>{
  const [u,v]=loc(i),x=u-shiftX,y=v-shiftY
  if(i>=825){
    const edge=Math.min(u,48-u,v,36-v)
    return edge<=1?2:edge<=3?1:0
  }
  const rim=Math.abs(x-16)+Math.abs(y-12)
  if(rim>=25)return 3
  if(rim>=22)return 2
  if(rim>=18||(x>22&&y<8)||(x<8&&y>16))return 1
  return 0
})
export const depth=(r,i)=>r.heights?.[i]??ground[i]
export const stack=n=>kindOf(n)===12?n-48:0
export function lineBetween(a,b){
  const [x,y]=loc(a),[u,v]=loc(b)
  const dx=Math.abs(u-x),dy=Math.abs(v-y),path=[a]
  let i=0,j=0
  while(i<dx||j<dy){
    if(j===dy||i<dx&&(i+.5)*dy<=(j+.5)*dx)i++
    else j++
    path.push(at(x+i*Math.sign(u-x),y+j*Math.sign(v-y)))
  }
  return path
}
export function finishJobs(r,now){
  let done=0
  while(true){
    const due=r.queue[0]?.end??Infinity
    if(r.nextBirth&&r.nextBirth<=Math.min(now,due)){
      const birth=r.nextBirth
      if(grow(r,birth))dispatch(r,birth)
      done++;continue
    }
    if(due>now)break
    const {i,tool,end}=r.queue.shift()
    if(tool==='haul'){
      const {key,amount}=resources[deposit(i)]
      // An overdue trainee cannot use supplies before the carrier returns.
      done+=staffSchools(r,end)
      r[key]+=amount
    }
    else if(tool==='wall')r.map[i]=49+stack(r.map[i])
    else if(tool==='dig')r.heights[i]--
    else if(tool==='raise')r.heights[i]++
    else if(tool==='repair')delete r.damage[i]
    else if(tool!=='camp'){
      r.map[i]=tool
      if(kindOf(tool)===houseKind&&!r.nextBirth&&r.born<4)r.nextBirth=end+generation
    }
    done++
    dispatch(r,end)
    done+=staffSchools(r,end)
  }
  return done+staffSchools(r,now)
}
export function schedule(r,i,tool,now,cost=0){
  if(!spots.includes(i)||inCamp(r,i)||r.orders.some(([job,j])=>harvesting(job)&&i===j)||r.queue.some(q=>q.i===i)||r.queue.length>=60&&tool!=='repair')return false
  if(tool==='wall'&&(r.map[i]&&!stack(r.map[i])||stack(r.map[i])>=4||r.damage[i]))return false
  if(tool==='raise'&&(r.map[i]||r.heights[i]>=4))return false
  if(tool==='dig'&&(r.map[i]||r.heights[i]<=-1))return false
  if(tool==='repair'&&!r.damage[i])return false
  if(cost>r.wood)return false
  const from=r.map.findIndex(n=>kindOf(n)===4)
  const {hand,start}=reserveBuilder(r,now)
  const duration=typeof tool==='number'?(kindOf(tool)===houseKind?14500:8000):2200
  const end=start+Math.round(duration+200*vicinity(from,i))
  r.wood-=cost
  r.queue.push({i,tool,hand,start,end,from,cost})
  r.queue.sort((a,b)=>a.end-b.end)
  return true
}
export function blueprint(r,a,b,tool,now=Date.now(),path=lineBetween(a,b)){
  let count=0
  for(const i of path){
    if(tool==='erase'){
      const id=r.queue.findIndex(q=>q.i===i&&q.tool!=='haul'&&q.tool!=='camp')
      if(id>=0){if(!r.map[i])delete r.pins[i];r.wood+=r.queue[id].cost;r.queue.splice(id,1);count++}
      else if(stack(r.map[i])){
        if(!r.damage[i])r.wood++
        delete r.damage[i]
        r.map[i]=stack(r.map[i])>1?r.map[i]-1:0;count++
      }
    }else if(schedule(r,i,tool,now,tool==='wall'||tool==='raise'?1:0))count++
  }
  return count
}
export function validSite(r){
  const allowed=r.map.length===221?priorSpots:r.map.length===825?islandSpots:spots
  const index=i=>Number.isInteger(i)&&i>=0&&i<r.map.length
  const time=n=>Number.isSafeInteger(n)&&n>=0
  return Array.isArray(r.heights)&&r.heights.length===r.map.length&&r.heights.every(v=>Number.isInteger(v)&&v>=-1&&v<=4)&&
    r.damage&&typeof r.damage==='object'&&Object.entries(r.damage).every(([i,v])=>index(+i)&&v===1)&&
    Array.isArray(r.queue)&&r.queue.length<=allowed.length&&r.queue.every(q=>q&&allowed.includes(q.i)&&index(q.from)&&
      time(q.start)&&time(q.end)&&q.start<q.end&&time(q.hand)&&q.hand<r.orders.length&&time(q.cost)&&
      (q.tool==='camp'?Number.isInteger(q.camp)&&r.camps?.[q.camp]?.ready===q.end&&cell(r.camps[q.camp])===q.i:
        q.tool==='haul'?deposit(q.i)>=0&&(r.orders[q.hand][0]===7||r.orders[q.hand][0]===deposit(q.i)+4&&r.orders[q.hand][1]===q.i):
        ['repair','dig','raise','wall'].includes(q.tool)||Number.isInteger(q.tool)&&q.tool>0&&q.tool<=81))
}
