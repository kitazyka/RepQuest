// Composite pixel sprites before applying camera/portrait transforms. Canvas
// anti-aliases individual rectangles at fractional scales even with smoothing off.
const layers=new Map()
export function sprite(key,c,x,y,paint,scale=1){
  if(!layers.has(key)){
    const sheet=document.createElement('canvas')
    sheet.width=96;sheet.height=64
    layers.set(key,sheet.getContext('2d'))
  }
  const ctx=layers.get(key)
  ctx.clearRect(0,0,96,64)
  ctx.save();ctx.translate(48,48);paint(ctx);ctx.restore()
  c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y))
  c.scale(scale,scale);c.drawImage(ctx.canvas,-48,-48);c.restore()
}
const ink='#160f2b',cream='#fff5cf',yellow='#ffce50',red='#ff5a47'
export function wild({box,line,disk},m,z,t){
  const bob=Math.round(Math.sin(t*.009)*2),flash=m.hit>.09
  const [hi,mid,lo]=[
    [['#ccff80','#62cd69','#22756a'],['#ffb4f8','#be70f8','#623dab'],['#f5b25d','#b76145','#643248']],
    [['#98edff','#499ae0','#4354a6'],['#fffefa','#98faff','#4684d2'],['#afecff','#5589ce','#37407f']],
    [['#f0abff','#9360ce','#4b327b'],['#ffb7a4','#ff517c','#942e6d'],['#ff965a','#e94066','#6b1c56']]
  ][z][m.kind]
  const light=flash?'#fff':hi,body=flash?cream:mid
  const oval=(x,y,r,s,a=body,b=lo)=>{
    disk(x,y,r,ink,s);disk(x,y,r-1,b,s);disk(x-1,y-1,r-2,a,s)
  }
  const eyes=(y,glow=false)=>{
    for(const x of [-6,1]){
      const h=t%2700<115?1:4
      box(x-1,y-1,5,6,ink);box(x,y,3,h,glow?yellow:cream)
      if(!glow&&h>1)box(x,y+1,2,3,ink)
    }
  }
  function wings(h){
    for(const d of [-1,1]){
      for(let j=0;j<16;j++){
        const y=h-Math.round(Math.sin(j*.13)*8+bob*j/5)
        const n=12-Math.floor(j*.47)+Math.abs((j%7)-3)
        box(d*(7+j),y,1,n,ink);box(d*(7+j),y+2,1,n-4,j%7===0?mid:lo)
        box(d*(7+j),y+1,1,1,light)
      }
    }
  }
  if(m.kind===2){
    // Branches, floating pauldrons, or a folded pair of wings.
    if(z===2)wings(-18)
    for(const d of [-1,1]){
      const y=-13+d*bob
      line(d*6,-16,d*15,y,4,ink)
      oval(d*16,y+2,6,.86)
      box(d*16-3,y-2,6,2,light);box(d*16-2,y+2,4,1,lo)
      box(d*6-5,-6,11,7,ink);box(d*6-4,-5,9,3,lo)
      line(d*7,-22,d*14,-31,5,ink);line(d*7+1,-22,d*14+1,-30,3,body)
      if(z===0){
        line(d*12,-25,d*10,-34,3,ink)
        for(const [x,h] of [[10,-33],[16,-30],[6,-29]])oval(x*d,h,4,1.3,'#8bd350','#23705c')
      }else line(d*14+1,-30,d*15+1,-35,2,light)
    }
    for(let i=0;i<24;i++){
      const n=9+Math.round(3*Math.sin(i*.17))
      box(-n,i-27,2*n+1,1,ink)
      if(i>0&&i<22){
        box(1-n,i-27,2*n-1,1,lo);box(2-n,i-27,2*n-5,1,body)
        box(2-n,i-27,2,1,light)
      }
    }
    for(let i=-6;i<10;i+=4)box(i,-24,1,18,lo)
    if(z===0){
      oval(0,-27,5,2.4,'#e99856','#823b39');box(-6,-29,11,2,cream)
      for(const x of [-8,-1,6])oval(x,-25,4,1.3,'#91d554','#247158')
    }else{
      for(const i of [-7,0,7]){box(i-2,-33,5,10,ink);box(i-1,-32,3,8,yellow)}
      box(-10,-28,20,4,yellow);disk(0,-26,2,lo);disk(-1,-27,1,light)
    }
    box(-10,-20,20,9,ink);eyes(-18,true)
    line(-10,-21,-4,-18,2,body);line(7,-21,1,-18,2,body)
    disk(-1,-9,4,ink);disk(-1,-9,2,light);box(-2,-10,2,2,cream)
  }else if(z===0){
    const y=-9+Math.min(0,bob)
    oval(0,y,9,1.3);box(-9,y+3,19,4,lo);box(-8,y+2,14,3,body)
    if(m.kind===0){
      line(0,y-9,bob,y-14,2,ink)
      oval(bob+4,y-15,4,1.25,light,lo);oval(bob-3,y-13,3,1.4,body,lo)
      box(3+bob,y-17,3,1,cream)
    }else{
      for(const x of [6,10])oval(x,y-12-(x===6?bob:5),2,1,light)
      for(const x of [-8,-1,7])oval(x,y+5,4,1.1)
    }
    box(-6,y-6,5,2,light);box(-8,y-4,2,2,cream);eyes(y-2)
    box(-4,y+3,4,1,ink);box(-9,y+2,2,1,red);box(5,y+2,2,1,red)
  }else if(z===1&&m.kind===0){
    for(const d of [-1,1]){
      for(let j=0;j<3;j++)line(5*d,-5-j, d*(7+j*3),-1-j,3,ink)
      const y=-13+d*bob
      line(7*d,-8,14*d,y,3,lo);oval(d*14,y,6,.91)
      box(d*14-1,y-6,3,5,ink);box(d*14-3,y,5,1,light)
    }
    oval(0,-8,8,1.32);box(-6,-14,9,2,light);eyes(-10,true)
    for(const x of [-6,4]){box(x,-18,3,5,ink);box(x,-17,2,2,cream)}
  }else if(z===1){
    for(let i=0;i<5;i++)oval(4*i-7,-6+Math.sin(t*.01+i)*2,4,.9)
    oval(0,-14,10,1);disk(-1,-13,7,lo);eyes(-14)
    line(-5,-21,5+bob,-28,3,light);box(4+bob,-30,2,3,cream)
    for(const d of [-1,1])oval(d*11,-10+d*bob,4,.8,light)
  }else{
    wings(-13)
    for(const d of [-1,1]){
      line(d*5,-14,d*8,-22,4,ink);line(d*5,-14,d*8+1,-20,2,light)
    }
    oval(0,-10,10,1)
    if(m.kind===1){
      disk(-1,-10,8,ink);disk(-1,-10,7,cream);disk(-3,-10,5,mid)
      box(-5,-14,3,9,ink);box(-3,-13,3,2,'white')
    }else{
      eyes(-13,true);box(-6,-7,11,4,ink)
      for(const x of [-5,1])box(x,-7,2,3,cream)
    }
  }
}

// Enemies from the six stations use a brass and enamel palette.
export function railwayMob({box,disk,line},m,stop,t){
  const light=m.hit>.09?'white':['#fc9864','#80e4ff','#ffa9c8','#a6eb70','#79ffec','#b7aaff'][stop]
  const dark=['#9c414b','#3177a7','#a43766','#388465','#446297','#4b3884'][stop]
  const lift=Math.round(Math.sin(t*.015)*3)
  function panel(x,y,w,h,top=light){
    box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,dark)
    box(x+1,y+1,w-4,h-5,top);box(x+2,y+2,w-6,1,cream)
  }
  function eye(y){
    box(-8,y-1,15,6,ink)
    for(const x of [-6,1])box(x,y,3,t%3200<140?1:3,yellow)
  }
  function clock(y,r){
    disk(0,y,r,ink);disk(0,y,r-1,yellow);disk(0,y,r-2,dark)
    for(let i=0;i<12;i++)box(Math.cos(i*Math.PI/6)*(r-3),y+Math.sin(i*Math.PI/6)*(r-3),1,1,cream)
    line(0,y,Math.cos(t*.002)*(r-4),y+Math.sin(t*.002)*(r-4),1,cream)
    line(0,y,-4,y-2,2,ink);disk(0,y,1,cream)
  }
  if(m.kind===2){
    for(const d of [-1,1]){
      panel(8*d-5,-8,10,9,dark);panel(17*d-4,-17+d*lift,9,13)
      box(d*17-2,-12+d*lift,4,2,yellow)
    }
    panel(-14,-29,28,23)
    if(stop===0){
      panel(-9,-36,18,10,cream);box(-5,-33,10,2,red)
      box(-12,-19,23,10,ink)
      for(let x=-10;x<11;x+=4)box(x,-19,2,6,cream)
      eye(-25)
    }else if(stop===1){
      for(const x of [-13,-3,7])panel(x,-34,6,8)
      clock(-18,10)
    }else if(stop===2){
      disk(0,-29,7,ink);disk(0,-29,5,red)
      box(-11,-17,22,10,ink);panel(-8,-13,15,10,cream)
      line(-7,-12,-1,-8,1,dark);line(-1,-8,5,-12,1,dark);eye(-23)
    }else if(stop===3){
      panel(-18,-29,36,6,yellow);panel(-10,-36,20,10,yellow)
      for(const d of [-1,1])disk(13*d,-27,4,dark)
      eye(-20);box(-6,-14,12,4,cream)
      line(21,-2,21,-34,2,ink);for(const x of [18,21,24])box(x,-38,2,9,yellow)
    }else{
      panel(-11,-35,7,11);panel(3,-36,7,11)
      disk(0,-16,10,ink);disk(0,-16,8,dark)
      line(2,-23,-4,-15,3,yellow);line(-4,-15,3,-15,2,yellow);line(3,-15,-2,-10,2,yellow)
      for(const d of [-1,1])line(9*d,-27,15*d,-37+lift,2,light)
    }
    return
  }
  if(m.kind===1){
    if(stop===1||stop===5){clock(-11,10);return}
    if(stop===4){
      for(let i=0;i<8;i++){
        const a=i*.79+t*.003
        line(6*Math.cos(a),-12+6*Math.sin(a),14*Math.cos(a),-12+14*Math.sin(a),1,light)
      }
      disk(0,-12,9,ink);disk(0,-12,8,dark);disk(-1,-13,6,light);eye(-13);return
    }
    for(const d of [-1,1]){
      line(4*d,-12,14*d,-19+lift,4,ink);line(4*d,-12,14*d,-19+lift,2,cream)
      line(4*d,-10,14*d,-14+lift,2,cream)
    }
    if(stop===2){
      panel(-11,-18,22,15,cream)
      line(-10,-17,0,-10,1,dark);line(9,-17,0,-10,1,dark);disk(0,-10,3,red)
    }else if(stop===3){
      disk(0,-10,9,ink,1.3);disk(0,-10,8,yellow,1.25)
      for(const x of [1,6])box(x,-16,3,13,ink)
      box(-8,-11,5,2,ink);box(-6,-7,3,1,red)
    }else{
      panel(-9,-17,18,13);panel(-5,-22,10,6,yellow);eye(-13)
      for(let i=0;i<3;i++)box(-6+i*5,-7,2,3,ink)
    }
    return
  }
  if(stop===0){
    panel(-11,-18,22,17,cream);box(5,-16,1,11,red);eye(-13)
    for(let x=-8;x<9;x+=4)box(x,-5,2,4,ink)
  }else if(stop===5){
    panel(-9,-23,18,19);panel(-12,-21,24,5,dark);eye(-15)
    for(const x of [-7,1])panel(x,-6,6,7)
  }else{
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+(stop===1?t*.003:0)
      box(11*Math.cos(a)-2,-12+10*Math.sin(a),4,5,ink)
    }
    disk(0,-11,11,ink);disk(0,-11,10,dark);disk(-1,-12,8,stop===4?'#434563':light)
    if(stop===2)for(const d of [-1,1])line(6*d,-17,10*d,-24,3,red)
    if(stop===3)for(const d of [-1,1])disk(d*4,-21,3,light,1.6)
    eye(-12);box(-3,-6,5,1,cream)
  }
}
