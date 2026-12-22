import {position,deposit,inCamp,resources,supplyAt,cell,campSite} from './settlement.js'
import {total,loc,at,keep,gates,cols,rows,lanes,kindOf,along,routes} from './frontier.js'
import {ground,stack,depth,lineBetween} from './masonry.js'
import {building,colors} from './landscape.js'
import {radius,bowRange} from './realm.js'
import {tools} from './art.js'

const grass=[['#92bf62','#99c567','#94c265','#9cc96b'],['#e1ac55','#eab963','#d59d49','#ebb75c'],['#dcf6ff','#cfe8ff','#ecf6ff','#dbf3ee'],['#c590c5','#cf98da','#b487c4','#d29fd2'],['#e8c473','#edc575','#e9bb78','#fbd985'],['#7799b5','#8c9ec4','#879bc9','#7b8fa8']]
const timber=['#ffc16b','#b46239','#753b39'],dark=['#717891','#434461','#24263b']
function rotate(x,y,a){return [[x,y],[-y,x],[-x,-y],[y,-x]][a]}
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
const tileW=56,tileH=50
const bounds=a=>[(a%2?rows:cols)*tileW+60,(a%2?cols:rows)*tileH+80]
export function project(x,y,h,a=0){
  const [u,v]=rotate(x-(cols-1)/2,y-(rows-1)/2,a)
  const [w,b]=bounds(a)
  return [w/2+tileW*u,b/2+tileH*v-3*h]
}
function stronghold(c,g,x,y,r,edit){
  const trim=colors[r.flag],ink='#342d45',cream='#ffebb9'
  c.save();c.translate(x,y+18)
  const scale=edit?.65:1
  c.scale(scale,scale)
  const {box,disk}=g
  disk(1,0,9,'#25473e69',3.9)
  function tower(u,v,w,h){
    box(u-w,v-h,w*2+2,h,ink)
    box(u-w+2,v-h+2,w*2-2,h-4,'#c38f70')
    box(u-w+2,v-h+2,w+2,h-4,cream)
    box(u-w+2,v-5,w*2-2,3,'#937172')
    for(let i=0;i<2;i++)box(u-w+4+i*3,v-8-i*6,4,2,'#d59d79')
    box(u-2,v-h+5,5,9,ink);box(u,v-h+6,2,5,'#ffb34a')
    for(let i=0;i<=w+3;i++){
      const top=v-h-w-2+i
      box(u-i-1,top,i*2+4,3,ink)
      box(u-i,top,i*2+2,1,trim)
      box(u+1,top,i,1,'#4821466b')
      if(i>2)box(u-i+1,top,2,1,'#ffce87')
    }
    box(u-1,v-h-w-5,4,4,'#ffd678')
  }
  const high=Math.min(10,r.fort+Math.floor(r.won/5))
  tower(0,-12,14,30+high)
  pennant(c,0,-51-high,trim)
  for(const d of [-1,1])tower(d*22,0,10,26+Math.floor(high/2))
  box(-15,-19,32,22,ink);box(-13,-17,28,17,'#e1b081')
  for(let i=-12;i<=12;i+=8){box(i-2,-23,7,9,ink);box(i,-22,4,7,cream)}
  box(-7,-10,16,13,ink);box(-5,-13,12,4,ink)
  box(-4,-9,10,10,'#954435');box(-2,-8,2,6,'#ffd967')
  c.restore()
}
function placeSprite(c,g,x,y,k,l,color,edit){
  c.save();c.translate(x,y+16)
  const s=edit?1.38:1.72
  c.scale(s,s)
  g.disk(1,0,4,'#1c462f55',3)
  building(g,0,0,k,l,0,color)
  c.restore()
}
function rampart(g,x,y,h,sides){
  const {box}=g
  const [west,east,north,south]=sides
  const left=x-(west?28:17),w=34+11*(+west+ +east),v=y+14-6*h
  if(north||south){
    const t=north?y-25:v
    box(x-14,t,28,(south?y+25:y+14)-t,'#45405b')
    box(x-11,t,22,(south?y+25:y+14)-t,'#e7d4b7')
  }
  box(left,v-18,w,18+6*h,'#43394b')
  box(left,v-15,w,13+6*h,'#99797a')
  for(let j=0;j<h;j++)for(let u=left+1;u<left+w-6;u+=10)box(u,v-1+j*6,8,4,'#bc9985')
  box(left,v-16,w,10,'#fff0c8')
  for(let u=left+1;u<left+w-6;u+=10){box(u,v-21,8,10,'#584660');box(u+1,v-20,7,6,'#eacda9')}
}
function grove(g,x,y,i,snow){
  // Foliage and shadows outside construction mode don't occupy plots.
  const {disk,box}=g
  disk(x,y+5,16,'#37674038',1.45)
  const pine=(u,v,w)=>{
    disk(u+3,v,5,'#213d425c',2.45)
    box(u-4,v-15,8,16,'#523c3e');box(u-2,v-14,3,13,'#af6542')
    const ink='#204f48',mid=i%3?'#3b8651':'#337d62'
    for(let j=0;j<3;j++){
      const span=w-j*3
      for(let d=0;d<=span;d+=2){
        const top=v-11-j*9-span+d
        box(u-d-1,top,d*2+3,4,ink)
        box(u-d,top,d*2+1,2,j===2?'#60a955':mid)
        box(u+1,top,d,2,'#17464b70')
        if(d>2)box(u-d+1,top,3,2,snow?'#e7fcff':'#8fc957')
      }
    }
  }
  if(i%3===0){pine(x-9,y+8,15);pine(x+11,y+17,11)}
  else pine(x,y+12,14+i%5)
}
function coast(g,w,h){
  const {box}=g
  for(let d=0;d<3;d++){
    const color=['#6ed3ca','#fff6c1','#edbe7c'][d]
    for(let u=30;u<w-30;u+=8){
      const offset=Math.round(4*Math.sin(u/24)+6*Math.sin(u/53))
      box(u,16+d*6+offset,8,42,color)
      box(u,h-55,8,45+offset-d*5,color)
    }
    for(let v=37;v<h-30;v+=8){
      const offset=Math.round(4*Math.sin(v/18)+5*Math.sin(v/64))
      box(12+offset+d*6,v,28,8,color)
      box(w-36,v,26+offset-d*6,8,color)
    }
  }
}
function rocks(g,x,y,k){
  const {disk,box}=g
  disk(x,y+9,8,'#1b384566',2.45)
  for(const [u,v,w] of [[-5,-3,11],[9,4,9],[-11,8,7]]){
    disk(x+u,y+v,w,k===2?'#27253f':'#515d68')
    disk(x+u-1,y+v-3,w-2,k===2?'#484964':'#a2b3c1')
    box(x+u-4,y+v-8,6,3,k===2?'#a698ea':'#eaf6ff')
    box(x+u-7,y+v-5,3,3,k===2?'#837aca':'#cbd8e8')
  }
}
function campArt(g,x,y,t,progress=1){
  const {box,disk,line}=g
  disk(x,y+3,36,'#36503666',1.64);disk(x,y,34,'#c59b64',1.62)
  disk(x,y-2,32,'#e1ba7a',1.62)
  for(let n=-4;n<5;n++){
    box(x+n*10,y+22-n*n,6,4,'#a8795266')
    box(x+n*10,y-25+n*n,7,3,'#cf945d')
  }
  for(const u of [-42,-30,18,30,42]){
    box(x+u,y-32,4,25,'#733e34');box(x+u,y-32,4,5,'#ffdea2')
  }
  box(x-41,y-22,85,5,'#8e4837')
  if(progress<1){
    for(const u of [-28,0,28]){box(x+u-6,y-8,11,30,'#81523d');box(x+u-6,y-9,11,5,'#ffcf91')}
    box(x-30,y-20,60,8,'#132f47');box(x-28,y-18,56*progress,4,'#7aeac8')
    return
  }
  for(const u of [-19,31]){
    for(const d of [-1,1])line(x+u,y-13,x+u+9*d,y+10,4,'#583034')
    if(u<0){
      for(let j=0;j<21;j++){
        const w=Math.round(j*1.14)
        box(x+u-w-2,y-36+j*2,w*2+4,4,'#39243e')
        box(x+u-w,y-36+j*2,w*2,2,j%6<2?'#e7f2ce':'#26778a')
        box(x+u,y-36+j*2,w,2,'#18365666')
        if(j>10)box(x+u-j+10,y-36+j*2,(j-10)*2,2,'#38243c')
      }
      box(x+u,y-48,3,13,'#49253a');box(x+u+2,y-48,15,8,'#ff6940')
    }else{
      disk(x+u,y-11,14,'#613a35');disk(x+u,y-12,12,'#fff2c6')
      disk(x+u,y-12,9,'#bc4942');disk(x+u,y-12,6,'#fff2c6');disk(x+u,y-12,3,'#db3b30')
      line(x+u,y-12,x+u-19,y-22,2,'#392940')
    }
  }
  box(x-8,y+15,21,6,'#713c37')
  disk(x+2,y+12,8,'#ff7338');disk(x+2,y+12,5,'#ffec68')
  box(x+1,y+Math.round(Math.sin(t/85)*3),4,10,'#ffc038')
}
function archery(g,x,y,t){
  const {box,line,disk}=g
  disk(x,y,4,'#1a263563',3)
  box(x-8,y-18,16,18,'#252440');box(x-6,y-13,12,10,'#127d6a')
  box(x-11,y-26,22,14,'#23263b');box(x-8,y-22,16,8,'#ffca91')
  box(x-9,y-30,18,8,'#18565d');box(x-7,y-32,14,7,'#32a983')
  box(x-12,y-26,24,4,'#144444')
  for(const d of [-1,1])box(x+d*5-1,y-20,2,4,'#242b3d')
  line(x-7,y-29,x-12,y-35,3,'#ffde64')
  const motion=Math.round(Math.sin(t*.006))
  for(const d of [-1,1])line(x+10,y-12+d*12+motion,x+17,y-12+motion,3,'#884323')
  box(x+9,y-23+motion,1,23,'#fff6dc')
}
function lightWorld(c,g,lights,night,t){
  if(night<.01)return
  c.save()
  const transform=c.getTransform()
  c.resetTransform()
  c.fillStyle='rgba(236,120,63,'+(.18*Math.sin(night*Math.PI))+')'
  c.fillRect(0,0,c.canvas.width,c.canvas.height)
  c.fillStyle='rgba(12,21,68,'+(.73*night)+')'
  c.fillRect(0,0,c.canvas.width,c.canvas.height)
  c.setTransform(transform)
  c.globalCompositeOperation='lighter'
  for(const [x,y,size,cool] of lights){
    const u=x*transform.a+transform.e,v=y*transform.d+transform.f,pad=size*transform.a
    if(u< -pad||v< -pad||u>c.canvas.width+pad||v>c.canvas.height+pad)continue
    const radius=size*(1+.035*Math.sin(x+t/165)+.025*Math.cos(y+t/90))
    const halo=c.createRadialGradient(x,y,0,x,y,radius)
    halo.addColorStop(0,cool?'#48beffff':'#ffd267ef')
    halo.addColorStop(.24,cool?'#208aff80':'#f98b317d')
    halo.addColorStop(.58,cool?'#294dea39':'#e555202e')
    halo.addColorStop(1,'#00000000')
    c.globalAlpha=night;c.fillStyle=halo;c.fillRect(x-radius,y-radius,radius*2,radius*2)
    g.box(x-2,y-4,5,7,cool?'#a7ffff':'#fff4af')
    if(size>=84)for(let i=0;i<5;i++){
      const n=(t/35+i*13)%56
      c.globalAlpha=night*(1-n/56)
      g.box(x+Math.sin(i*12+t/560)*13,y-n,3,3,'#ffd57c')
    }
  }
  c.restore()
}
function landscape(r,a,edit,damage){
  const layer=document.createElement('canvas'),[width,height]=bounds(a)
  layer.width=width;layer.height=height
  const c=layer.getContext('2d'),g=tools(c),z=Math.floor(r.won/5)%6
  const {box,disk}=g,active=lanes(r.won%90)
  const spot=i=>project(...loc(i),depth(r,i),a)
  const order=Array.from({length:total},(_,i)=>i).sort((i,j)=>spot(i)[1]-spot(j)[1])
  box(0,0,width,height,'#4599ac')
  for(let j=0;j<800;j++)box(j*643%width,j*739%height,8+j%18,3,'#9befe670')
  coast(g,width,height)
  const grid=[],mines=[],lights=[]
  for(const i of order){
    const h=depth(r,i),[x,y]=spot(i),[u,v]=loc(i)
    const left=x-28,top=y-25
    const base=grass[z][(Math.floor(u/3)+Math.floor(v/3)+Math.round(Math.sin(u*.75+v)))%4]
    box(left,top,56,66,'#614a55')
    box(left,top,56,62,'#ae7657')
    box(left,top,56,54,'#537954')
    box(left,top,56,50,h<0?'#976a50':base)
    if(h<0){
      box(left+2,top+2,52,10,'#5e4545')
      box(left+2,top+8,52,38,'#b58661')
    }
    if(h!==ground[i]&&h>=0){
      box(left,top,56,3,'#fff0ae')
      box(left,top,3,50,'#fff0ae')
      box(left+52,top,4,50,'#547443')
      box(left,top+45,56,5,'#547443')
      for(let j=0;j<h;j++)box(left+5+j*6,top+6,4,4,'#456242')
    }
    const seed=(i*173+v*71+u*u*137)%223
    if(!edit&&h>=0){
      const dx=left+11+seed%34,dy=top+10+(seed*13)%31
      disk(dx,dy,7,'#305d3210',1.8)
      if(i%5===1||seed%7===2){
        for(let j=0;j<5;j++){
          const px=dx+((j*7+seed)%18)-9,py=dy+(j*11)%16-8
          box(px,py,3,5,'#488152');box(px+3,py+1,3,2,'#548848')
          box(px,py-2,4,4,['#ffcd42','#fff4ba','#ff9563'][i%3])
          box(px,py-2,2,2,'#fff6dc')
        }
      }
    }
    for(let j=0;j<10;j++){
      const dx=left+3+(seed*(j+7)+j*13)%46,dy=top+4+(seed*(j+2)+j*17)%40
      box(dx,dy,3+(j%3),2,j%2?'#25483327':'#ffffbf45')
      if(j===0&&i%3===0&&h>=0){
        box(dx,dy-3,3,5,'#437e5366');box(dx+3,dy-5,3,5,'#437e5366')
        if(seed%3===0){box(dx,dy-4,3,3,'#fffcd7');box(dx+3,dy-7,3,3,'#ffb54d')}
      }
    }

    grid.push({x,y,i})
  }
  const paths=routes(r.map,r.heights),road=new Set()
  for(const lane of active){
    const path=paths[lane]
    for(let j=0;j<path.length-1;j++){
      const i=path[j],[x,y]=spot(i),[u,v]=spot(path[j+1])
      road.add(i)
      c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x))
      const len=Math.hypot(u-x,v-y)
      if(!edit){
        disk(0,0,13,'#c0985966')
        box(0,-11,len,22,'#ecc078bd')
        box(0,-7,len,14,'#f6d388aa')
        box(9,8,7,3,'#c38d4899');box(32,-10,5,3,'#ba834570')
      }
      for(let m=0;m<3;m++)box(m*len/3,-2,7,4,edit?'#753e28a8':'#99663d8c')
      if(j%2===0)poly(c,[[14,-7],[24,0],[14,7]],edit?'#a64c27':'#b66536')
      c.restore()
    }
  }
  for(const tile of grid){
    const {i}=tile
    let {x,y}=tile
    if(r.map[i]&&r.pins?.[i]!=null){const p=position(r,i);[x,y]=project(p.x,p.y,depth(r,i),a)}
    const n=r.map[i],k=kindOf(n),gate=gates.indexOf(i)
    if(i===keep){
      lights.push([x,y+11,125],[x-21,y-17,47],[x+21,y-17,47])
    }else if(gate>=0&&active.includes(gate))lights.push([x,y,88])
    else if(!damage[i]&&n&&(k<=4||[9,10,13,15,17,18].includes(k))){
      lights.push([x,y-(k===13||k===15?19:1),k===15?120:65,[1,3,10,13].includes(k)])
    }
    if(i===keep)stronghold(c,g,x,y,r,edit)
    else if(gate>=0){
      box(x-21,y-20,42,38,'#33364c');box(x-15,y-16,30,30,'#634958')
      for(const d of [-1,1]){
        box(x+d*16-6,y-21,12,40,'#534e69');box(x+d*16-6,y-22,12,6,'#aca8af')
      }
      box(x-10,y-9,20,25,active.includes(gate)?'#ff6246':'#9896ad')
      box(x-5,y-3,10,19,active.includes(gate)?'#ffc762':'#575575')
    }else if(damage[i]){
      for(let j=-1;j<2;j++)box(x+j*12-5,y+j*4,11,8,'#685c6b')
    }else if(stack(n)){
      const [u,v]=loc(i)
      const sides=[[-1,0],[1,0],[0,-1],[0,1]].map(([dx,dy])=>{
        const [xx,yy]=rotate(dx,dy,(4-a)%4)
        const j=at(u+xx,v+yy)
        return j>=0&&!!stack(r.map[j])&&!damage[j]
      })
      rampart(g,x,y,stack(n),sides)
    }else if(n)placeSprite(c,g,x,y,k,(n-1)%4+1,colors[r.flag],edit)
    else if(!edit&&supplyAt(r,i)>=0){
      const k=deposit(i)
      mines.push({x,y,i})
      if(road.has(i)){c.save();c.globalAlpha=.48}
      if(k===0)grove(g,x,y,i,z===2)
      else rocks(g,x,y,k)
      if(road.has(i))c.restore()
    }else if(!edit&&!road.has(i)&&depth(r,i)===ground[i]){
      if(i%11===1){
        disk(x-5,y+5,6,'#568448',1.5);disk(x+3,y+3,6,'#6ca448',1.4)
        box(x-1,y,5,3,'#a4cf66');box(x-8,y+3,4,3,'#97c850')
      }
    }
  }
  return {layer,grid,lights,mines}
}
function worker(g,x,y,col,carry,t,guard=false){
  const {box,disk,line}=g,ink='#2e263c',step=Math.round(Math.sin(t*.009))
  disk(x,y,4,'#29384a5a',3.3)
  for(const d of [-1,1])box(x+d*5-3,y-5,6,6+d*step,ink)
  y+=step
  box(x-9,y-14,18,11,ink);box(x-7,y-14,14,9,col);box(x-1,y-11,3,4,'#fff6bd')
  box(x-11,y-24,22,12,ink);box(x-8,y-22,16,8,'#ffc079')
  for(const d of [-1,1])box(x+d*4-1,y-21,3,4,ink)
  box(x-9,y-31,18,8,ink);box(x-6,y-33,12,3,ink)
  box(x-7,y-29,14,6,col);box(x-5,y-31,10,3,col)
  box(x-5,y-29,5,3,'#fff6c499');box(x-12,y-25,24,4,ink)
  box(x-11,y-25,22,2,guard?'#c5deec':'#ffb73b')
  if(guard){
    box(x-9,y-17,18,4,'#606180');box(x-1,y-26,3,11,'#e1eaff')
    box(x-3,y-36,7,6,col);box(x-7,y-36,6,3,col)
    line(x+8,y-7,x+17,y-25,5,ink);line(x+8,y-7,x+17,y-25,3,'#fff8d6')
    line(x+5,y-14,x+15,y-9,3,'#ffb934')
  }else if(carry){
    box(x-13,y-48,26,13,ink);box(x-11,y-46,23,9,'#a85e3a')
    disk(x+8,y-42,4,'#ffce87');box(x+7,y-43,3,3,'#91422e')
  }else{
    line(x+8,y-6,x+15,y-20,4,ink);box(x+10,y-23,13,6,ink);box(x+12,y-23,11,4,'#99aec3')
  }
}
function sea(c,w,h,t){
  const {a,d:b,e:x,f:y}=c.getTransform()
  const viewW=c.canvas.width/a,viewH=c.canvas.height/b
  const left=-x/a,top=-y/b
  if(left>0&&top>0&&left+viewW<w&&top+viewH<h)return
  const g=tools(c)
  for(let i=0;i<120;i++){
    const u=left+(i*73%127)/127*viewW,v=top+(i*43%131)/131*viewH
    if(u>0&&v>0&&u<w&&v<h)continue
    const bob=Math.round(Math.sin(t/880+i)*5)
    g.box(u+bob,v,13+i%4*7,4,'#96ede695')
    if(i%5===0)g.box(u+16+bob,v+7,26,4,'#3190a5')
  }
}
export function painter(canvas){
  const c=canvas.getContext('2d'),g=tools(c)
  let bg,key='',a=0
  function paint(r,p,t,f,edit=false,turn=0,preview=[],camera,selected=-1,choice=-1,order=null,light=0,aimed=null){
    a=turn
    const damage=f?.damage||r.damage||{}
    const gridMode=edit&&!order
    const hash=[JSON.stringify(r.pins),JSON.stringify(r.camps),r.map.join(),r.heights.join(),r.fort,r.flag,r.won,a,+gridMode,Object.keys(damage)].join('|')
    if(hash!==key){
      bg=landscape(r,a,gridMode,damage);key=hash
    }
    if(camera)camera.prepare(c,bg.layer.width,bg.layer.height)
    else c.setTransform(canvas.width/bg.layer.width,0,0,canvas.height/bg.layer.height,0,0)
    c.imageSmoothingEnabled=c.getTransform().a<1
    sea(c,bg.layer.width,bg.layer.height,t)
    c.drawImage(bg.layer,0,0)
    const spot=i=>project(...loc(i),depth(r,i),a)
    const point=(path,d)=>{
      const i=Math.floor(d),h=depth(r,path[i]),h2=depth(r,path[i+1]??path[i])
      return project(...along(d,path),h+(h2-h)*(d-i),a)
    }
    for(const lane of lanes(r.won%90)){
      const [x,y]=spot(gates[lane])
      diamond(c,x,y-28+Math.sin(t*.005)*4,9,'#ff553b')
    }
    const now=Date.now(),busy=new Set()
    const marker=p=>project(p.x,p.y,depth(r,cell(p)),a)
    const lights=bg.lights.slice()
    for(const camp of r.camps||[]){
      const [x,y]=marker(camp)
      campArt(g,x,y,t,Math.min(1,1-(camp.ready-now)/12000))
      if(camp.ready<=now)lights.push([x+2,y+12,113])
    }
    const phase=Math.cos(2*Math.PI*((now-(r.dawn||0))%180000)/180000)
    const night=light===2?0:light===1?1:Math.max(0,Math.min(1,.5-phase))
    lightWorld(c,g,lights,edit?night*.74:night,t)
    if(order?.type==='work'){
      for(const {i,x,y} of bg.mines){
        const id=deposit(i)
        if(i===order.p||r.orders[order.id][1]===i){
          c.strokeStyle='#fff9ab';c.lineWidth=4;c.beginPath();c.arc(x,y,25,0,Math.PI*2);c.stroke()
        }
        diamond(c,x,y-30,10,'#20213f')
        diamond(c,x,y-31,7,resources[id].color)
      }
    }
    for(const [j,b] of (r.bows||[]).entries()){
      if(b.ready>now)continue
      const [x,v]=marker(b),i=cell(b),y=v+9-(damage[i]?0:stack(r.map[i])*6)
      const active=order?.type==='bow'&&order.id===j
      if(active&&!order.p){
        c.beginPath();c.ellipse(x,y-9,tileW*bowRange(r,b),tileH*bowRange(r,b),0,0,Math.PI*2)
        c.fillStyle='#b9ffbd33';c.fill();c.strokeStyle='#d5fff9';c.lineWidth=2;c.stroke()
      }
      archery(g,x,y,t)
    }
    if(order?.p&&['camp','bow'].includes(order.type)){
      const p=order.p,[x,y]=marker(p),bow=order.type==='bow'
      const size=bow?bowRange(r,p):1.28
      c.beginPath();c.ellipse(x,y,tileW*size,tileH*size,0,0,Math.PI*2)
      c.strokeStyle=bow||campSite(r,p,order.id)?'#d5fff9':'#ff6458'
      c.lineWidth=4;c.stroke()
      c.globalAlpha=.7
      if(bow)archery(g,x,y+9-stack(r.map[cell(p)])*6,t)
      else campArt(g,x,y,t)
      c.globalAlpha=1
    }
    if(gridMode)for(const [job,i] of r.orders)if(job>=4){
      const [x,y]=spot(i)
      c.beginPath();c.arc(x,y,21,0,Math.PI*2);c.fillStyle='#8c343770';c.fill()
      g.line(x-9,y-9,x+9,y+9,4,'#ffe6b1');g.line(x-9,y+9,x+9,y-9,4,'#ffe6b1')
    }
    if(edit&&selected>=0){
      const [x,y]=aimed?marker(aimed):spot(selected),n=r.map[selected],k=n?kindOf(n):choice
      const range=radius(k,n?(n-1)%4+1:1)
      if(range){
        const scale=range+(k===15?0:.24*Math.max(0,depth(r,selected)))
        c.beginPath();c.ellipse(x,y,scale*tileW,scale*tileH,0,0,2*Math.PI)
        c.fillStyle='#147a9e3b';c.fill()
        c.strokeStyle='#e3fcff';c.lineWidth=2;c.stroke()
      }
      g.box(x-27,y-24,54,48,'#fff9b959')
      if(!n&&choice>=0){
        c.globalAlpha=.78
        placeSprite(c,g,x,y,k,1,colors[r.flag],true)
        c.globalAlpha=1
      }
      c.strokeStyle='#573b25';c.lineWidth=7;c.strokeRect(x-26,y-23,52,46)
      c.strokeStyle='#ffe677';c.lineWidth=4;c.strokeRect(x-26,y-23,52,46)
    }
    for(const i of preview){
      const [x,y]=spot(i)
      const denied=inCamp(r,i)||r.orders.some(([job,j])=>job>=4&&i===j)
      g.box(x-26,y-23,52,46,denied?'#eb4a47bc':'#ffe071bd')
    }
    for(const q of r.queue||[]){
      const [x,y]=marker(position(r,q.i))
      if(q.tool==='haul'){
        if(now<q.start||busy.has(q.hand))continue
        busy.add(q.hand)
        const u=Math.min(1,(now-q.start)/(q.end-q.start)),path=lineBetween(q.from,q.i)
        const d=Math.min(1,u/.39,(1-u)/.39),cut=u>.39&&u<.61
        const [tx,ty]=point(path,(path.length-1)*d)
        worker(g,tx+9,ty+10+(cut?Math.sin(t/65)*4:0),'#ffbd50',u>=.61,t)
        if(u>=.61&&deposit(q.i)>0)rocks(g,tx+9,ty-31,deposit(q.i))
        g.box(x-19,y+18,38,5,'#17314d');g.box(x-18,y+19,36*u,3,'#87ffe6')
        continue
      }
      c.globalAlpha=.6
      g.box(x-24,y-21,48,42,'#4ab6da')
      c.strokeStyle='#e0ffff';c.lineWidth=3;c.strokeRect(x-23,y-20,46,40)
      c.globalAlpha=1
      if(now<q.start||busy.has(q.hand))continue
      busy.add(q.hand)
      const u=Math.min(1,(now-q.start)/(q.end-q.start)),path=lineBetween(q.from,q.i)
      const [tx,ty]=point(path,(path.length-1)*Math.min(1,u*1.3))
      worker(g,tx,ty,'#ffbd50',u<.76,t)
      g.box(x-19,y-21,38,5,'#17314d');g.box(x-18,y-20,36*u,3,'#87ffe6')
    }
    if(!edit||choice===-1)r.orders.forEach(([job,i],j)=>{
      if(busy.has(j))return
      const [x,y]=marker(position(r,i))
      worker(g,x+(j%2?12:-12),y+9-(damage[i]?0:stack(r.map[i])*6),job?'#ffbf43':'#68c4ff',false,t+j*90)
    })
    if(!edit)for(let j=0;j<4;j++)if(r.crew&(1<<j)){
      const [x,y]=spot([0,17,33,27][j])
      worker(g,x+10,y+9,colors[j],false,t)
    }
    if(r.ally){const [x,y]=spot(32);pennant(c,x,y,'#47efff')}
    const [hx,hy]=spot(keep)
    if(!edit)worker(g,hx-31,hy+28,colors[p.skin%6],false,t,true)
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
    // The top face, never a tall sprite, owns the touch.
    for(let j=bg.grid.length-1;j>=0;j--){
      const {x,y,i}=bg.grid[j]
      if(u>=x-28&&u<x+28&&v>=y-25&&v<y+25)return i
    }
    return -1
  }
  paint.coords=(u,v)=>{
    const i=paint.pick(u,v)
    if(i<0)return {x:-1,y:-1}
    const {x,y}=bg.grid.find(g=>g.i===i)
    const [dx,dy]=rotate((u-x)/tileW,(v-y)/tileH,(4-a)%4)
    const [col,row]=loc(i)
    return {x:Math.round((col+dx)*10)/10,y:Math.round((row+dy)*10)/10}
  }
  return paint
}
