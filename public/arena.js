import {target,guarded,inside} from './tactics.js'
const ink='#170f2b',mint='#6affcf',gold='#ffdc7f',ice='#9beaff'
export function forestMob(c,{box,disk,line},m,t){
  const guard=m.role==='guard',witch=m.role==='witch',flash=m.hit>.09
  const lift=m.walk?Math.round(Math.sin(t*.022)*2):0
  for(const d of [-1,1]){
    box(d*5-4,-6+d*lift,8,7,ink);box(d*5-3,-4+d*lift,6,3,'#76526a')
  }
  c.translate(0,Math.round(Math.sin(t*.007))-(m.cast?2:0))
  const light=flash?'#fff':guard?'#ff785d':witch?'#cb9aff':'#5ce9b9'
  const dark=guard?'#902f51':witch?'#562f96':'#126364'
  disk(0,-11,9,ink,1.14);disk(0,-11,7,dark,1.14)
  box(-7,-8,14,2,light)
  disk(-1,-18,10,ink,1.12)
  if(guard){
    disk(-1,-18,8,'#8485ab',1.14);box(-10,-19,17,6,ink)
    disk(0,-21,10,ink,1.48);disk(0,-21,8,dark,1.48)
    disk(-1,-23,6,light,1.55)
    box(-14,-22,29,4,ink);box(-12,-22,25,2,'#ffb378')
    for(const [x,y] of [[-8,-25],[1,-27],[8,-24]])disk(x,y,2,'#fff0c1')
    box(-13,-12,12,11,ink);disk(-7,-6,6,ink)
    box(-11,-10,8,8,gold);disk(-7,-6,4,gold);disk(-7,-6,3,dark)
    box(-8,-8,2,5,gold);box(-9,-7,4,2,gold)
    line(9,-9,16,-14,3,ink);line(10,-9,16,-13,1,'#ffde87')
  }else if(witch){
    for(let i=0;i<13;i++){
      const x=Math.floor(i*.63)
      box(x-12+i,-21-i,25-i*2,2,ink)
      if(i<11)box(x-10+i,-21-i,21-i*2,1,i<3?gold:i%4?dark:light)
    }
    box(-15,-23,30,5,ink);box(-14,-22,28,2,light)
    line(-13,-2,-15,-24,3,ink);line(-12,-2,-14,-24,1,gold)
    disk(-14,-24,5,ink);disk(-14,-24,3,m.cast?mint:light)
    box(-15,-26,2,2,'white');disk(8,-16,3,light);disk(9,-12,2,light)
  }else{
    disk(7,-14,8,ink);disk(7,-14,6,'#a06449')
    box(9,-19,3,11,gold);box(5,-16,10,2,gold)
    disk(-2,-20,10,ink);disk(-2,-20,8,dark)
    box(-8,-27,11,3,light);box(-10,-21,17,8,ink)
    for(const x of [-7,1]){disk(x,-18,4,gold);disk(x,-18,3,'#254056')}
    const y=m.cast?-17:-8
    box(-16,y-8,6,8,ink);box(-15,y-7,4,6,ice)
    disk(-13,y,6,ink);disk(-13,y,4,light);box(-15,y-2,2,2,'white')
    for(let j=0;j<3;j++)box(-15+j*2,y-9-((t*.01+j*3)%8),2,2,light)
  }
  for(const x of [-8,0])box(x,-17,2,3,witch?mint:'#fff4bb')
}
export function floorFX({box,disk,line},f,X){
  const a=f.tactics,h=f.hero,w=X(230)
  function zone(c,burst){
    const x=X(c.x),y=Math.round(c.y),rx=X(c.r),ry=c.type==='lane'?c.r:Math.round(c.r/1.45)
    const color=burst?'#ffdd9c':inside(c,h)?'#ffaba3':'#ff796a'
    const fill=burst?'#fff2b44d':'#fa343e52'
    if(c.type==='lane'||c.type==='thorns'){
      const wide=c.type==='lane',l=wide?0:x-rx,r=wide?w:x+rx,u=wide?y-ry:55,b=wide?y+ry:128
      box(l,u,r-l,b-u,fill)
      box(l,u,r-l,1,color);box(l,b,r-l,1,color)
      box(l,u,1,b-u,color);box(r,u,1,b-u,color)
      for(let j=l+5;j<r-2;j+=13)for(let k=u+4;k<b-3;k+=12)line(j,k+3,j+3,k,1,color+'99')
    }else{
      disk(x,y,ry,fill,rx/ry)
      for(let j=0;j<96;j++)box(x+rx*Math.cos(j*Math.PI/48),y+ry*Math.sin(j*Math.PI/48),2,1,color)
    }
    if(!burst){
      const p=1-c.left/c.duration
      box(x-10,y+5,20,3,ink);box(x-9,y+6,18*p,1,color)
    }else for(let i=-2;i<=2;i++)box(x+i*5,y-8+i%2*4,2,12*c.left/c.duration,color)
  }
  for(const m of f.mobs){
    if(!m.hp||!m.cast)continue
    const c=m.cast
    if(c.type==='heal'){
      if(c.ally.hp)line(X(m.x),m.y-15,X(c.ally.x),c.ally.y-14,2,mint)
    }else zone(c,false)
  }
  for(const m of a.marks){
    if(m.type==='dash')line(X(m.x),m.y-7,X(m.to.x),m.to.y-7,3,mint+'aa')
    else if(m.type==='ring'){
      const r=m.r*(1-.65*m.left/m.duration)
      for(let i=0;i<60;i++)box(X(m.x+r*Math.cos(i*.105)),m.y+r*Math.sin(i*.105),2,2,gold)
    }else zone(m,true)
  }
  if(a.decoy){disk(X(a.decoy.x),a.decoy.y-11,10,ice+'88',.7);disk(X(a.decoy.x),a.decoy.y-22,5,ice)}
  if(a.move){const x=X(a.move.x);box(x-4,a.move.y,9,1,mint);box(x,a.move.y-4,1,9,mint)}
  const x=X(h.x),y=h.y
  for(const d of [-1,1]){
    line(x-11,y,x-5,y+4*d,2,ink);line(x+11,y,x+5,y+4*d,2,ink)
    box(x-5,y+4*d,11,2,ink)
    line(x-11,y,x-5,y+4*d,1,mint);line(x+11,y,x+5,y+4*d,1,mint)
    box(x-5,y+4*d,11,1,mint)
  }
  if(a.block||a.immune)disk(x,y-15,21,ice+'77',.83)
}
export function statusFX({box,line},f,v,x,y){
  const a=f.tactics
  if(v===target(f)){
    for(let i=0;i<5;i++)box(x-4+i,y-7+i,9-2*i,1,i===0?ink:gold)
  }
  if(v===f.hero)return
  if(v.stun||a.freeze)box(x-12,y+4,24,2,ice)
  else if(guarded(f,v))box(x-12,y+4,24,2,gold)
  else if(a.weak)box(x-12,y+4,24,2,'#dc9aff')
  if(v.cast){
    const color=v.cast.type==='heal'?mint:'#ff9f87'
    box(x-12,y+4,24,2,ink);box(x-12,y+4,24*(1-v.cast.left/v.cast.duration),2,color)
    if(v.cast.type==='heal'){line(x+8,y-5,x+14,y-5,2,mint);box(x+10,y-7,2,6,mint)}
  }
}
