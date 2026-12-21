import {total,loc,at,keep,gates,spots,lanes,kindOf,along,vicinity} from './frontier.js'
import {stack,tree,depth,lineBetween} from './masonry.js'
import {building,colors} from './landscape.js'
import {tools} from './art.js'

export const width=1088,height=774
const grass=[['#99c65d','#a7d66c','#97c951','#a3cc63'],['#e1ac55','#eab963','#d59d49','#ebb75c'],['#dcf6ff','#cfe8ff','#ecf6ff','#dbf3ee'],['#c590c5','#cf98da','#b487c4','#d29fd2'],['#e8c473','#edc575','#e9bb78','#fbd985'],['#7799b5','#8c9ec4','#879bc9','#7b8fa8']]
const stone=['#f5e1b5','#b19381','#736576'],timber=['#ffc16b','#b46239','#753b39'],dark=['#717891','#434461','#24263b']
function rotate(x,y,a){return [[x,y],[-y,x],[-x,-y],[y,-x]][a]}
export function project(x,y,h,a=0){
  const [u,v]=rotate(x-8,y-6,a)
  return [544+32*(u-v),365+16*(u+v)-17*h]
}
function poly(c,p,color){
  c.fillStyle=color;c.beginPath();c.moveTo(...p[0])
  for(let i=1;i<p.length;i++)c.lineTo(...p[i])
  c.closePath();c.fill()
}
function diamond(c,x,y,w,color){poly(c,[[x-w,y],[x,y-w/2],[x+w,y],[x,y+w/2]],color)}
function cube(c,x,y,w,h,t){
  poly(c,[[x-w,y],[x,y+w/2],[x,y+w/2-h],[x-w,y-h]],t[1])
  poly(c,[[x+w,y],[x,y+w/2],[x,y+w/2-h],[x+w,y-h]],t[2])
  diamond(c,x,y-h,w,t[0])
}
function pennant(c,x,y,col){
  c.fillStyle='#56374a';c.fillRect(x-1,y-29,3,32)
  poly(c,[[x,y-28],[x+25,y-24],[x+16,y-17],[x+24,y-12],[x,y-15]],col)
  diamond(c,x+8,y-21,4,'#ffe997')
}
function tower(c,x,y,w,h,col){
  cube(c,x,y,w+2,7,dark)
  cube(c,x,y-6,w,h,stone)
  for(const d of [-1,1]){
    c.fillStyle='#433852';c.fillRect(x+d*w*.53-2,y-h+5,4,10)
    c.fillStyle='#ffc15b';c.fillRect(x+d*w*.53-1,y-h+7,2,6)
  }
  cube(c,x,y-6-h,w+2,4,dark)
  const top=y-10-h
  poly(c,[[x-w-3,top],[x,top+w/2],[x,top-w*1.35]],col)
  poly(c,[[x+w+3,top],[x,top+w/2],[x,top-w*1.35]],col)
  poly(c,[[x+w+3,top],[x,top+w/2],[x,top-w*1.35]],'#37133559')
}
function stronghold(c,x,y,r){
  const col=colors[r.flag],h=29+Math.min(16,r.fort*2+Math.floor(r.won/5))
  cube(c,x,y,35,10,dark)
  tower(c,x,y-10,23,h,col)
  pennant(c,x,y-h-46,col)
  for(const d of [-1,1])tower(c,x+d*22,y+3,12,h-8,col)
  cube(c,x,y+11,15,20,stone)
  cube(c,x,y-9,17,5,dark)
  c.fillStyle='#402e42';c.fillRect(x-5,y,11,16)
  c.fillStyle='#ffc55d';c.fillRect(x-2,y+2,5,10)
}
function pine(c,x,y,h,snow){
  diamond(c,x+4,y,18,'#29523344')
  cube(c,x,y,5,15,timber)
  for(let j=0;j<3;j++)cube(c,x,y-11-j*9,h-4*j,11,[snow?'#d9faff':j===2?'#a1ce6b':'#6aa455','#38785c','#29564e'])
}
function cloud(c,x,y,w){
  for(const [a,b,r] of [[-.35,0,.2],[0,-.045,.3],[.26,.04,.16]]){
    c.fillStyle='#ecfaffad';c.beginPath();c.ellipse(x+a*w,y+b*w,r*w,r*w*.48,0,0,7);c.fill()
  }
}
function landscape(r,a,edit,damage){
  const layer=document.createElement('canvas')
  layer.width=width;layer.height=height
  const c=layer.getContext('2d'),g=tools(c),z=Math.floor(r.won/5)%6
  const sky=c.createLinearGradient(0,0,0,height)
  sky.addColorStop(0,'#548cbd');sky.addColorStop(.64,'#a6e2ec');sky.addColorStop(1,'#73acca')
  c.fillStyle=sky;c.fillRect(0,0,width,height)
  for(let j=0;j<14;j++)cloud(c,(j*473)%width,40+(j*157)%695,100+j%4*51)
  for(const [x,y,w] of [[112,136,68],[895,119,45],[1002,581,72],[141,658,43]]){
    cube(c,x,y+33,w*.63,55,dark);cube(c,x,y+6,w,35,['#81b879','#568984','#3f7180'])
    pine(c,x,y-26,15,false);pine(c,x+19,y-22,10,false)
  }
  const order=Array.from({length:total},(_,i)=>i).sort((i,j)=>project(...loc(i),0,a)[1]-project(...loc(j),0,a)[1])
  const active=lanes(r.won%90),targets=[]
  for(const i of order){
    const h=depth(r,i),[x,y]=project(...loc(i),h,a)
    const n=r.map[i],k=kindOf(n)
    const top=h<0?'#976a50':grass[z][(i*11+Math.floor(i/7))%4]
    const bottom=49+17*h
    const rock=['#a98164','#836152','#53455b']
    for(let b=bottom,j=0;b>6;b-=17,j++){
      cube(c,x,y+b,32.4,Math.min(17,b-6),j%2?rock:['#ac8866','#704f4e','#403b55'])
      if((j+i)%3===1&&b>=17){
        const d=(i+j)%2?1:-1
        g.line(x+10*d,y+b-3,x+16*d,y+b-6,3,'#d1a06366')
      }
    }
    cube(c,x,y+6,32.4,6,[top,'#659343','#477747'])
    for(let j=0;j<7;j++){
      const dx=((i*13+j*23)%40)-20,dy=((i+j*7)%12)-6
      g.box(x+dx,y+dy,3,2,j===3?'#fff9b6aa':'#315c392b')
    }
    if(edit)diamond(c,x,y,29,'#eefbeb38')
    const gate=gates.indexOf(i)
    let hit=0
    if(i===keep){stronghold(c,x,y,r);hit=50}
    else if(gate>=0){
      cube(c,x,y,25,6,dark)
      for(const d of [-1,1])cube(c,x+d*12,y-7,7,23,dark)
      cube(c,x,y-29,21,5,dark)
      g.box(x-6,y-26,12,20,active.includes(gate)?'#ff7557':'#717798')
    }else if(damage[i]){
      for(let j=-1;j<2;j++)cube(c,x+j*12,y+j*4,9,7,dark)
    }else if(stack(n)){
      hit=stack(n)*17
      for(let j=0;j<stack(n);j++)cube(c,x,y-17*j,30,16,j===0?dark:stone)
      for(const d of [-1,1])for(const side of [-1,1])cube(c,x+side*12,y-hit+d*6,7,7,stone)
    }else if(n){
      hit=24
      if([0,1,3,13].includes(k)){
        tower(c,x,y,18,24+4*((n-1)%4),['#be4940','#60cade','','#af78d9'][k]||'#6178df')
      }else if(k===6)pine(c,x,y,20,z===2)
      else{
        cube(c,x,y,23,5,k===4||k===17?timber:stone)
        c.save();c.translate(x,y-5);c.scale(1.48,1.48)
        building(g,0,0,k,(n-1)%4+1,0,colors[r.flag]);c.restore()
      }
    }else if(!edit&&tree(i)&&h>=0){pine(c,x-4,y,15+i%5,z===2);if(i%2)pine(c,x+12,y+5,11,z===2)}
    else if(!edit&&h>1&&i%3===0){cube(c,x,y,14,13,dark);cube(c,x+11,y+4,10,7,stone)}
    targets.push({x,y,i,hit})
  }
  return {layer,targets}
}
function worker(c,g,x,y,col,carry,t){
  const bob=Math.round(Math.sin(t*.015)*1.5)
  diamond(c,x,y,12,'#1e213d66')
  cube(c,x,y-3+bob,8,11,[col,col,'#50304a'])
  cube(c,x,y-14+bob,10,11,['#fff3c9','#fac687','#c4875b'])
  cube(c,x,y-23+bob,12,6,[col,col,'#70454b'])
  g.box(x-5,y-20+bob,3,4,'#1e2035');g.box(x+2,y-20+bob,3,4,'#1e2035')
  if(carry)cube(c,x,y-29+bob,9,11,timber)
  else{g.line(x+8,y-10,x+15,y-23+bob,3,'#713e2e');g.box(x+10,y-26+bob,12,5,'#566078')}
}
export function painter(canvas){
  const c=canvas.getContext('2d'),g=tools(c)
  let bg,key='',a=0,forest=[]
  function paint(r,p,t,f,edit=false,turn=0,preview=[]){
    a=turn
    const damage=f?.damage||r.damage||{}
    const hash=[r.map.join(),r.heights.join(),r.fort,r.flag,r.won,a,+edit,Object.keys(damage)].join('|')
    if(hash!==key){
      bg=landscape(r,a,edit,damage);key=hash
      forest=spots.filter(i=>!r.map[i]&&tree(i)&&depth(r,i)>=0)
    }
    c.drawImage(bg.layer,0,0)
    const spot=i=>project(...loc(i),depth(r,i),a)
    const point=(path,d)=>{
      const i=Math.floor(d),h=depth(r,path[i]),h2=depth(r,path[i+1]??path[i])
      return project(...along(d,path),h+(h2-h)*(d-i),a)
    }
    for(const lane of lanes(r.won%90)){
      const [x,y]=spot(gates[lane])
      diamond(c,x,y-49+Math.sin(t*.005)*4,9,'#ff553b')
    }
    const now=Date.now(),busy=new Set()
    for(const i of preview){const [x,y]=spot(i);diamond(c,x,y-stack(r.map[i])*17,30,'#ffe071bd')}
    for(const q of r.queue||[]){
      const [x,y]=spot(q.i)
      c.globalAlpha=.6
      cube(c,x,y-stack(r.map[q.i])*17,27,15,['#b1fdff','#42bddc','#3c6daa'])
      c.globalAlpha=1
      if(now<q.start||busy.has(q.hand))continue
      busy.add(q.hand)
      const u=Math.min(1,(now-q.start)/(q.end-q.start)),path=lineBetween(q.from,q.i)
      const [tx,ty]=point(path,(path.length-1)*Math.min(1,u*1.3))
      worker(c,g,tx,ty,'#ffbd50',u<.76,t)
      g.box(x-19,y-49,38,5,'#17314d');g.box(x-18,y-48,36*u,3,'#87ffe6')
    }
    r.orders.forEach(([job,i],j)=>{
      if(busy.has(j))return
      const [x,y]=spot(i)
      worker(c,g,x+(j%2?12:-12),y+9-(damage[i]?0:stack(r.map[i])*17),job?'#ffbf43':'#68c4ff',false,t+j*90)
    })
    for(let j=0;j<4;j++)if(r.crew&(1<<j)){
      const [x,y]=spot([0,17,33,27][j])
      worker(c,g,x+10,y+9,colors[j],false,t)
    }
    if(r.ally){const [x,y]=spot(32);pennant(c,x,y,'#47efff')}
    const [hx,hy]=spot(keep)
    const xh=hx-24,yh=hy+21
    worker(c,g,xh,yh,colors[p.skin%6],false,t)
    cube(c,xh,yh-17,12,13,['#e7eafa','#97a9ca','#485978'])
    g.box(xh-7,yh-24,14,4,'#1b2438')
    g.line(xh+8,yh-9,xh+19,yh-33,4,'#fff6ce')
    g.line(xh+4,yh-17,xh+15,yh-12,3,'#e49835')
    if(!f)return
    for(const m of f.enemies){
      if(!m.hp||m.at>f.t)continue
      const [x,y]=point(m.path,m.d),b=m.type===3,h=b?62:36
      diamond(c,x,y,15,'#201e3855')
      const col=[['#adf75d','#5fbd55','#286467'],['#c199fd','#9a60cb','#583d83'],['#8fa6c3','#615580','#373662'],['#ff7359','#933359','#50234c'],['#83ffcd','#278d97','#255469']][m.type]
      const w=b?24:13,top=y-w*1.6+Math.sin(t*.012+m.at)*2
      cube(c,x,top+w*1.5,w*.8,w, [col[0],col[2],col[1]])
      cube(c,x,top+w*.62,w,w*1.25,col)
      for(const d of [-1,1]){
        g.box(x+d*w*.43-3,top,6,b?7:4,'#291d37')
        g.box(x+d*w*.43-1,top+1,2,2,'#fff1c8')
        if(b||m.type===1)cube(c,x+d*w*.62,top-w*.35,w*.3,w*.7,b?timber:dark)
      }
      if(m.type===4){g.box(x-6,y-18,13,4,'#6bffaf');g.box(x-2,y-22,4,13,'#6bffaf')}
      if(m.type===2)cube(c,x-6,y-6,9,10,dark)
      g.box(x-13,y-h,26,4,'#261930');g.box(x-12,y-h+1,24*m.hp/m.max,2,m.slow?'#87ffff':'#ff6c5a')
    }
    for(const s of f.shots){
      const [x,y]=project(s.u.x,s.u.y,depth(r,s.u.i??keep),a)
      const [u,v]=project(s.x,s.y,depth(r,at(Math.round(s.x),Math.round(s.y))),a)
      g.line(x,y-26,u,v-10,2,['#ffed91','#9bffff','#ff8844','#f39aff'][s.u.k]||'#59faff')
      g.disk(u,v-10,s.life+1,'#ffffb4')
    }
  }
  paint.pick=(u,v)=>{
    if(!bg)return -1
    let best=36,id=-1
    for(const {x,y,i,hit} of bg.targets){
      const score=Math.abs(x-u)+2*Math.max(0,v-y,y-v-hit)+.25*Math.abs(v-y)
      if(score<=best){best=score;id=i}
    }
    return id
  }
  return paint
}
