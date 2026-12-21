import {total,loc,at,spots,kindOf,vicinity} from './frontier.js'

export const ground=Array.from({length:total},(_,i)=>{
  const [x,y]=loc(i)
  if(x+y<3||x-y>12||y-x>9||x+y>24)return 3
  if(x+y<5||x-y>10||y-x>7||x+y>22)return 2
  if((x>11&&y<6)||(x<5&&y>7)||(x<3&&y<6))return 1
  return 0
})
export const depth=(r,i)=>r.heights?.[i]??ground[i]
export const stack=n=>kindOf(n)===12?n-48:0
export const tree=i=>{
  const [x,y]=loc(i)
  return (x<4||x>12||y<2||y>10)&&((i*73+11)%17)<9
}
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
  while(r.queue.length&&r.queue[0].end<=now){
    const {i,tool}=r.queue.shift()
    if(tool==='wall')r.map[i]=49+stack(r.map[i])
    else if(tool==='dig')r.heights[i]--
    else if(tool==='raise')r.heights[i]++
    else if(tool==='repair')delete r.damage[i]
    else r.map[i]=tool
    done++
  }
  return done
}
export function schedule(r,i,tool,now,cost=0){
  if(!spots.includes(i)||r.queue.some(q=>q.i===i)||r.queue.length>=60&&tool!=='repair')return false
  if(tool==='wall'&&(r.map[i]&&!stack(r.map[i])||stack(r.map[i])>=4||r.damage[i]))return false
  if(tool==='raise'&&(r.map[i]||r.heights[i]>=4))return false
  if(tool==='dig'&&(r.map[i]||r.heights[i]<=-1))return false
  if(tool==='repair'&&!r.damage[i])return false
  if(cost>r.wood)return false
  const from=r.map.findIndex(n=>kindOf(n)===4)
  const endTimes=r.orders.map(()=>now)
  r.queue.forEach(q=>endTimes[q.hand]=q.end)
  const hand=endTimes.indexOf(Math.min(...endTimes)),start=endTimes[hand]
  const end=start+Math.round(2200+200*vicinity(from,i))
  r.wood-=cost
  r.queue.push({i,tool,hand,start,end,from,cost})
  r.queue.sort((a,b)=>a.end-b.end)
  return true
}
export function blueprint(r,a,b,tool,now=Date.now()){
  const path=lineBetween(a,b)
  let count=0
  for(const i of path){
    if(tool==='erase'){
      const id=r.queue.findIndex(q=>q.i===i)
      if(id>=0){r.wood+=r.queue[id].cost;r.queue.splice(id,1);count++}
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
  const index=i=>Number.isInteger(i)&&i>=0&&i<total
  const time=n=>Number.isSafeInteger(n)&&n>=0
  return Array.isArray(r.heights)&&r.heights.length===total&&r.heights.every(v=>Number.isInteger(v)&&v>=-1&&v<=4)&&
    r.damage&&typeof r.damage==='object'&&Object.entries(r.damage).every(([i,v])=>index(+i)&&v===1)&&
    Array.isArray(r.queue)&&r.queue.length<=spots.length&&r.queue.every(q=>q&&spots.includes(q.i)&&index(q.from)&&
      time(q.start)&&time(q.end)&&q.start<q.end&&time(q.hand)&&q.hand<r.orders.length&&time(q.cost)&&
      (['repair','dig','raise','wall'].includes(q.tool)||Number.isInteger(q.tool)&&q.tool>0&&q.tool<=80))
}
