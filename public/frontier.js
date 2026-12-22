export const cols=49,rows=37,keep=41,total=cols*rows
// Keep the original 7 × 6 plot IDs around the castle, including in old friend cards.
const cells=Array.from({length:42},(_,i)=>[2+i%7,1+Math.floor(i/7)])
for(let y=0;y<13;y++)for(let x=0;x<17;x++){
  if(x<2||x>8||y<1||y>6)cells.push([x,y])
}
// Friend cards enumerate the old grid row by row, omitting the four gates and keep.
const oldIds=[]
cells.forEach(([x,y],i)=>{oldIds[x+17*y]=i;cells[i]=[x+8,y+6]})
export const priorSpots=oldIds.filter(i=>![keep,7,oldIds[11],oldIds[152],oldIds[208]].includes(i))
for(let y=0;y<25;y++)for(let x=0;x<33;x++){
  if(x<8||x>24||y<6||y>18)cells.push([x,y])
}
// Keep plot IDs stable for buildings, trips, workers and damage on the old island.
export const shiftX=8,shiftY=6
const island=[]
cells.forEach(([x,y],i)=>{island[x+y*33]=i;cells[i]=[x+shiftX,y+shiftY]})
export const islandSpots=island.filter(i=>![keep,island[8*33],island[19],island[14*33+32],island[24*33+12]].includes(i))
for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  if(x<shiftX||x>=33+shiftX||y<shiftY||y>=25+shiftY)cells.push([x,y])
}
const ids=[]
cells.forEach(([x,y],i)=>{ids[x+y*cols]=i})
export const loc=i=>cells[i]
export const at=(x,y)=>x>=0&&y>=0&&x<cols&&y<rows?ids[x+y*cols]:-1
export const gates=[at(0,14),at(27,0),at(48,20),at(20,36)]
export const directions=['Запад','Север','Восток','Юг']
export const spots=ids.filter(i=>i!==keep&&!gates.includes(i))
const buildable=new Set(spots)
export const isPlot=i=>buildable.has(i)
export const classic=[7,8,9,10,11,12,19,26,25,24,23,22,29,36,37,38,39,40,41]
const neighbors=cells.map(([x,y])=>[at(x-1,y),at(x+1,y),at(x,y-1),at(x,y+1)].filter(j=>j>=0))
export function lanes(won){
  if(won<3)return [0]
  if(won<5)return [0,1]
  if(won<8)return [2,3]
  const n=won%4
  const count=won%5===4||won>=55?4:won>=14?3:2
  return Array.from({length:count},(_,i)=>(n+i)%4)
}
export const kindOf=n=>Math.floor((n-1)/4)
export const solid=k=>k>=0&&(k<=4||k>=12&&k<=17&&k!==14)

export function routes(map,heights=[]){
  // A sealed courtyard is legal. The attackers prefer a detour, then breach
  // the weakest obstruction if the alternative is longer.
  const dist=new Float64Array(total).fill(Infinity),next=new Int16Array(total),open=new Set([keep])
  dist[keep]=0
  while(open.size){
    let i=-1
    for(const j of open)if(i<0||dist[j]<dist[i])i=j
    open.delete(i)
    for(const j of neighbors[i]){
      const k=kindOf(map[i]),wall=k===12?(map[i]-48)*3:solid(k)?3:0
      const climb=Math.max(0,(heights[i]||0)-(heights[j]||0))
      const score=dist[i]+1+wall+climb*1.6
      if(score>=dist[j])continue
      dist[j]=score;next[j]=i;open.add(j)
    }
  }
  return gates.map(g=>{
    const path=[g]
    while(g!==keep)path.push(g=next[g])
    return path
  })
}
export function along(d,path){
  const n=Math.floor(d),[x,y]=loc(path[n]),[u,v]=loc(path[n+1]??keep)
  return [x+(u-x)*(d-n),y+(v-y)*(d-n)]
}
export function vicinity(i,j){
  const [x,y]=loc(i),[u,v]=loc(j)
  return Math.hypot(x-u,y-v)
}
export const interval=3*60*60*1000
export const handName=id=>'Рабочий '+(id+1)
export const hireLimit=4
export const workforce=r=>2+Number(r.fort>=2)+Number(r.fort>=4)+(r.hired||0)+(r.born||0)
export const hirePrice=r=>({wood:8+4*(r.hired||0),stone:2*(r.hired||0)})
function join(r,job=0){
  const [cx,cy]=loc(keep)
  const offsets=[[1,1],[1,-1],[-1,-1],[-2,1],[0,2],[2,0],[-2,-1],[2,1],[-1,2],[1,2]]
  const [x,y]=offsets[r.orders.length-2]
  r.orders.push([job,at(cx+x,cy+y)])
}
export function hireHand(r){
  const {wood,stone}=hirePrice(r)
  if((r.hired||0)>=hireLimit||r.wood<wood||r.stone<stone||r.orders.length!==workforce(r))return false
  r.wood-=wood;r.stone-=stone;r.hired=(r.hired||0)+1
  join(r,7)
  return true
}
export const jobs=['Дозор','Лесопилка','Каменоломня','Мастерская','Лесоруб','Каменщик','Углекоп','Авто']
export const harvesting=job=>job>=4&&job<=6
export const generation=12*60*60*1000
export const houseKind=20
export const beds=r=>1+Math.min(3,r.map.reduce((count,n)=>count+Number(kindOf(n)===houseKind),0))
export function grow(r,atTime){
  if(!r.nextBirth||r.nextBirth>atTime)return false
  if(r.born>=beds(r)){r.nextBirth=0;return false}
  r.born++
  join(r,7)
  r.nextBirth=r.born<beds(r)?atTime+generation:0
  return true
}
export const jobSites=[-1,4,16,17]
export const workers=(r,job)=>r.orders.filter(o=>o[0]===job)
export function assign(r,id,job,i){
  if(!Number.isInteger(id)||id<0||id>=workforce(r)||!Number.isInteger(job)||job>3||!jobs[job]||!isPlot(i))return false
  if(job&&kindOf(r.map[i])!==jobSites[job])return false
  r.orders[id]=[job,i]
  return true
}
export const walls=r=>3+(r.crew&8?2:0)+r.fort
export const stoneCost=r=>(r.fort+1)*8
export function fortify(r){
  if(r.fort>=6||r.stone<stoneCost(r))return false
  r.stone-=stoneCost(r)
  r.fort++
  if(r.orders.length<workforce(r))join(r)
  return true
}
