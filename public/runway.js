import {pixels,fighter,enemy,classOf} from './pixelcast.js'
export {coats} from './pixelcast.js'
export const places=['Звонкие луга','Ледяной тракт','Цветущий лес','Янтарный край']
export const region=p=>Math.floor(p.xp/300)%places.length
export const level=p=>Math.floor(p.xp/100)+1
export const power=p=>Math.floor(p.stats[0]+p.stats[1]*.6+p.stats[2]*.8+p.stats[3]*.4)+level(p)*3
// Sky, horizon, mountain faces, foothills, foliage from shade to sunlight, soil.
const palette=[
  ['#58b8ef','#fffbcd','#71b9d1','#96d6e0','#478fac','#358b83','#20666f','#48ad78','#88cf55','#dbf47b','#785448','#ab7353'],
  ['#6677ce','#ffdbe1','#8095d0','#b6c6ef','#566caa','#45609e','#364880','#588fc1','#a1d9ee','#f5fbff','#52466a','#837ca0'],
  ['#be86d7','#ffeabe','#ba88b8','#efacd3','#93749d','#9964a0','#663e75','#ce5a97','#ff98ad','#ffd3bb','#644462','#995864'],
  ['#f08079','#ffeb8f','#cf7072','#fc9c70','#b35660','#873c5b','#653052','#d84e3b','#ff912e','#ffdb45','#593557','#a6543e']
]
const H=96,ground=81
const between=(n,a,b)=>Math.max(a,Math.min(b,n))
const fraction=t=>t-Math.floor(t)
function layer(w,draw){
  const c=document.createElement('canvas')
  c.width=w;c.height=H
  draw(pixels(c.getContext('2d')),w)
  return c
}
function backdrop(w,zone){
  let seed=137+zone
  const rng=n=>Math.floor((((seed=seed*16807%2147483647)-1)/2147483646)*n)
  const [sky,haze,rock,ice,far,ridge,shadow,leaf,grass,glow,soil,clay]=palette[zone]
  const strip=384
  function oval(g,x,y,w,h,tint){
    for(let i=-h;i<=h;i++){
      const r=Math.round(w*Math.sqrt(1-i*i/(h*h)))
      g.box(x-r,y+i,2*r+1,1,tint)
    }
  }
  const skyLayer=layer(w,g=>{
    const tint=g.c.createLinearGradient(0,0,0,61)
    tint.addColorStop(0,sky);tint.addColorStop(1,haze)
    g.box(0,0,w,H,tint)
    const sun=Math.round(.73*w)
    for(const [r,col] of [[22,'#fffada22'],[16,'#fff5ce55'],[10,'#fffbc6']])oval(g,sun,20,r,r,col)
  })
  const clouds=layer(strip,g=>{
    for(const [x,y,size] of [[27,29,9],[94,12,8],[154,35,12],[221,19,7],[306,25,11],[363,10,5]]){
      const cream=['#fffef1','#fff1ee','#ffeddd','#ffddb1'][zone]
      const parts=[[-16,4,6],[-8,2,8],[0,0,size],[9,1,7],[16,5,5]]
      for(const [dx,dy,r] of parts)oval(g,x+dx,y+dy,r+1,r,cream)
      g.box(x-23,y+5,50,5,cream)
      g.box(x-17,y+8,37,2,haze);g.box(x-6,y+6,10,3,haze)
      g.box(x-28,y+9,8,1,cream);g.box(x+15,y+12,14,1,cream)
    }
  })
  const peaks=layer(strip,g=>{
    for(let x=0;x<strip;x++){
      const a=x*Math.PI*2/strip
      const y=45+8*Math.sin(a*5)+6*Math.sin(a*9)+2*Math.cos(a*17)
      g.box(x,y,1,47,ice)
    }
    for(const [x,y,r] of [[46,37,37],[98,22,50],[150,40,28],[205,33,40],[250,25,38],[316,36,49],[357,26,34]]){
      for(let d=-r;d<=r;d++){
        const a=x+d,top=y+Math.floor(Math.abs(d)*.78+Math.cos(d*.4)*1.25)
        const side=d<0||d<5+Math.cos(a*.5)*3&&d>2
        g.box(a,top,1,80-top,side?rock:ice)
        if(d>0&&d%9<3)g.box(a,top+3,1,Math.floor(d*.38),rock)
        if(y<=33&&Math.abs(d)<r*.48){
          const n=Math.floor(12-Math.abs(d)*.56+2*Math.cos(d*.6))
          if(n>0)g.box(a,top,1,n,d>=0?'#fffbe5':'#e0f6ff')
        }
      }
    }
    for(let x=0;x<strip;x++){
      const k=x*Math.PI*2/strip
      g.box(x,56+7*Math.cos(k*5)+3*Math.sin(k*11),1,38,far)
    }
  })
  function pine(g,x,y,h,c1,c2){
    g.box(x-1,y-h,2,h,c1)
    for(let l=0;l<3;l++){
      const k=Math.round(h*(.34+.055*l))
      for(let j=0;j<k;j++){
        const r=Math.floor(j*.58),b=y-h+j+Math.floor(l*h*.21)
        g.box(x-r,b,2*r+1,1,c1)
        if(c2&&j<k*.8)g.box(x,b,r+1,1,c2)
      }
    }
  }
  const trees=layer(strip,g=>{
    for(let x=0;x<strip;x+=3){
      const y=Math.round(64+5*Math.sin(x*6*Math.PI/strip))
      pine(g,x,y+3,8+rng(13),ridge)
      g.box(x,y,3,28,ridge)
    }
    for(let j=0;j<18;j++){
      const x=j*22+rng(9)
      pine(g,x,74,16+rng(16),shadow,leaf)
    }
  })
  const grove=layer(strip,g=>{
    for(const x of [44,165,281,337]){
      if(zone===1){pine(g,x,80,54+rng(14),shadow,leaf);continue}
      const h=35+rng(19),y=76-h
      g.box(x-4,y,8,h,shadow)
      g.box(x+1,y,3,h,soil);g.box(x+3,y,1,h,clay)
      g.line(x+3,y+24,x+14,y+11,shadow,3)
      g.line(x-2,y+26,x-13,y+10,shadow,4)
      for(const [dx,dy,r] of [[-13,6,9],[13,4,10],[3,3,13],[-5,-4,12],[6,-8,9]]){
        oval(g,x+dx,y+dy,r,r-1,shadow);oval(g,x+dx,y+dy-3,r,r-3,leaf)
        oval(g,x+dx+2,y+dy-6,r-3,r-5,grass)
        for(let l=0;l<8;l++)g.box(x+dx+rng(11)-5,y+dy-rng(9),rng(3)+1,2,l<3?leaf:grass)
        g.box(x+dx+2,y+dy-r+1,4,2,glow)
      }
    }
    // Wayside pillars and broken arches.
    for(const x of [92,237,254]){
      const y=46+rng(12)
      g.box(x-4,y,10,73-y,shadow)
      g.box(x-1,y,6,73-y,far);g.box(x+3,y,2,73-y,ice)
      for(let j=y;j<70;j+=8)g.box(x-3,j,8,1,shadow)
      g.box(x-6,y-2,14,4,rock);g.box(x-6,y-3,14,2,grass)
      g.box(x-4,y-2,3,8,leaf);g.box(x+1,y-2,2,4,leaf)
    }
    for(let x=0;x<strip;x+=7){
      const y=70+rng(5)
      oval(g,x,y,10,6,shadow);oval(g,x+1,y-1,8,4,leaf)
    }
  })
  const lane=layer(strip,g=>{
    g.box(0,74,strip,22,soil)
    g.box(0,73,strip,5,grass)
    g.box(0,77,strip,6,zone===1?'#dee1fe':'#ffd491')
    g.box(0,82,strip,5,grass)
    for(let x=0;x<strip;x+=3){
      const y=85+rng(5)
      g.box(x,85,3,y-84,leaf);g.box(x,y,3,2,shadow)
      g.box(x,90+rng(5),2+rng(4),2,clay)
      g.box(x,72-rng(3),2,4,grass);g.box(x,73,3,1,glow)
      if(rng(3))g.box(x,77+rng(5),1+rng(6),1,rng(2)?'#ffefbb':'#dfa379')
      if(!rng(4))g.box(x,83,2,2,glow)
      if(!rng(8)){
        g.box(x,69,1,5,leaf);g.box(x-1,68,3,3,rng(2)?'#ffe974':'#fff')
        g.box(x,69,1,1,'#ff8368')
      }
    }
  })
  const front=layer(strip,g=>{
    for(let j=0;j<14;j++){
      const x=j*28+rng(15),y=90+rng(5)
      for(let i=-4;i<=4;i++){
        const h=rng(5)+2
        g.box(x+i,y-h,1,h,shadow)
        g.box(x+i,y-h,1,2,leaf)
      }
      if(!rng(2)){g.box(x,y-8,3,3,'#ff8b89');g.box(x-4,y-5,2,2,glow)}
    }
  })
  return (g,pos,t,frontOnly=false)=>{
    function tile(image,factor){
      const off=Math.floor(pos*factor)%strip
      for(let x=-off;x<w;x+=strip)g.c.drawImage(image,x,0)
    }
    if(frontOnly){tile(front,1.3);return}
    g.c.drawImage(skyLayer,0,0)
    tile(clouds,.04);tile(peaks,.13)
    for(let j=0;j<3;j++){
      const x=Math.floor(w-(30+j*7+pos*.11+4*t)%(w+15)),y=14+j%2*4
      const dy=Math.sin(6*t+j)>.3?-1:1
      g.box(x,y,1,1,shadow);g.box(x-2,y+dy,2,1,shadow);g.box(x+1,y+dy,2,1,shadow)
    }
    tile(trees,.29);tile(grove,.54);tile(lane,1)
  }
}
// Attack phases, camera offsets and effects share a clock so a hit always
// lands at the same moment the health bar changes, even on a slow phone.
export function encounter(time,p,w=232){
  const id=classOf(p),round=Math.floor(time/5.5),u=time%5.5
  const kind=(round+region(p))%4,armored=kind===3
  const max=level(p)*(armored?13:9)
  const damage=Math.min(max,power(p)),hits=Math.ceil(max/damage)
  const interval=armored?.56:.7,contact=id===0?.52:.81
  const start=2.2,cycle=(u-start)/interval
  const lastHit=start+(hits-1+contact)*interval
  const resume=lastHit+.32,run=u<start||u>resume
  const landed=between(Math.floor(cycle+1-contact),0,hits)
  const since=landed?u-(start+(landed-1+contact)*interval):10
  const phase=cycle<0||cycle>=hits?-1:fraction(cycle)
  const hp=Math.max(0,max-damage*landed)
  // Count only running time. A quick victory leaves a longer stretch of road.
  const distancePerRound=(hp,delay)=>5.5-.32-(Math.ceil(level(p)*hp/power(p))-1+contact)*delay
  const golems=Math.floor((round+region(p))/4)
  const past=golems*distancePerRound(13,.56)+(round-golems)*distancePerRound(9,.7)
  const pos=65*(past+Math.min(u,start)+Math.max(0,u-resume))
  const home=Math.round(w*(id===0?.34:.27))
  const distance=id===0?39:Math.round(w*.46)
  const dx=id===0?Math.round(9*Math.sin(Math.PI*between((phase-.19)/.75,0,1))):0
  const x=home+dx
  const foe=home+distance+Math.round(Math.max(0,1-u/start)*(w-home-distance+16)+Math.max(0,1-since/.24)*5)
  return {x,foe,hp,max,u,kind,damage,since,run,phase,pos,contact}
}
function sparkBurst(g,x,y,age,magic){
  const colors=magic?['#c8f3ff','#81adff','#ffffff']:['#fffbd9','#ffb623','#fff']
  if(age<.17){
    const r=Math.max(2,Math.round(12-age*60))
    g.star(x,y,r,colors[1]);g.star(x,y,r-2,colors[2])
  }
  for(let i=0;i<11;i++){
    const a=2.4*i,r=age*(37+(i*19)%58)
    const v=y+Math.sin(a)*r+60*age*age
    const u=x+Math.cos(a)*r
    g.box(u,v,age<.28?2:1,age<.28?2:1,colors[i%3])
  }
}
function attack(g,s,id,t){
  const {phase,x,foe,since}=s
  if(phase<0)return
  if(id===0&&phase>=.34&&phase<.72){
    const angle=Math.min(.76,(phase-.32)*10.7-1.6)
    for(let i=0;i<24;i++){
      const a=angle-i*.078
      const r=31-i*.13
      const px=x+r*Math.cos(a)+6,py=ground-10+r*Math.sin(a)
      g.box(px,py,i<13?3:2,i<8?4:2,i<7?'#fff':i<15?'#fffba5':'#ffd359')
    }
  }
  if(id===0)return
  const f=between((phase-.36)/.45,0,1)
  const a=Math.round(x+19+(foe-x-19)*f)
  const b=ground-(s.kind===2?18:11)
  const y=Math.round(b-(1-f)*(id===2?16:2)-Math.sin(f*Math.PI)*4)
  if(phase<.36){
    if(id===2)g.star(x+11,ground-29,2+Math.floor(phase*10),'#effaff')
    return
  }
  if(since<.16||phase>=.81)return
  if(id===1){
    g.box(a-15,y,15,2,'#ac3b30');g.box(a-13,y,12,1,'#ffec93')
    g.line(a-6,y-2,a,y,'#fff6bb');g.line(a-6,y+2,a,y+1,'#fff6bb')
    g.box(a-2,y,3,2,'white')
    for(let j=0;j<4;j++)g.box(a-15-j*3,y+Math.sin(t*21+j)*2,2,1,'#ffcf50')
  }else{
    for(let j=0;j<6;j++){
      const w=Math.max(1,6-j)
      g.box(a-j*3-w/2,y-w/2+Math.sin(t*22+j)*1.5,w,w,j>2?'#944dfe':'#87dfff')
    }
    g.star(a,y,5,'#b3fffd');g.star(a,y,3,'white')
  }
}
function shadow(g,x,y,w){
  g.box(x-w,y-1,w*2,2,'#74444e66')
  g.box(x-w+4,y+1,w*2-8,1,'#96534266')
}
function battle(g,p,w,t,s){
  const id=classOf(p),{x,foe,since,hp,phase,kind,run}=s
  const y=ground-(kind===2?18:10)
  if(hp){
    shadow(g,foe,ground,11)
    enemy(g,foe,ground,kind,t,since<.09)
    g.box(foe-13,y-19,26,5,'#2b2543');g.box(foe-12,y-18,24,3,'#554265')
    g.box(foe-12,y-18,Math.ceil(24*hp/s.max),3,'#fb4963')
    g.box(foe-12,y-18,Math.ceil(24*hp/s.max),1,'#ffa98d')
    if(kind===3)g.star(foe+17,y-17,3,'#fff5b4')
  }
  if(run)for(let i=0;i<4;i++){
    const k=fraction(t*2.4+i*.25),r=k>.5?1:2
    g.box(x-7-21*k,ground-8*k+i%2,r+1,r,'#fff2bf')
  }
  shadow(g,x,ground,12)
  const lift=id===2&&phase>=0?Math.max(0,Math.sin(phase*Math.PI)*5):id===0&&phase>=0?Math.max(0,Math.sin(phase*Math.PI*2)*4):0
  fighter(g,x,ground,id,p.coat,t,run,phase,lift)
  attack(g,s,id,t)
  if(since<.41){
    sparkBurst(g,foe-5,y,since,id===2)
    const text='−'+s.damage
    const c=g.c
    c.font='bold 10px monospace';c.textAlign='center'
    c.lineWidth=2;c.strokeStyle='#402640';c.fillStyle='#fffdba';c.lineJoin='round'
    const a=Math.round(foe+3),b=Math.round(y-23-since*24)
    c.strokeText(text,a,b);c.fillText(text,a,b)
  }
  if(!hp&&since<.8)for(let i=0;i<6;i++){
    const a=i*1.04
    g.star(foe+Math.cos(a)*(6+since*24),y+Math.sin(a)*10-since*13,since<.5?2:1,i%2?'#ffffdd':'#ffce48')
  }
}
// A still view on the route card, regenerated only on reaching another region.
let thumbnail
export function postcard(canvas,zone){
  if(thumbnail?.zone!==zone){
    const paint=backdrop(144,zone)
    thumbnail={zone,image:layer(144,g=>{paint(g,108,0);paint(g,108,0,true)})}
  }
  canvas.width=144;canvas.height=H
  canvas.getContext('2d').drawImage(thumbnail.image,0,0)
}
export function landscape(canvas){
  const g=pixels(canvas.getContext('2d',{alpha:false}))
  let last=0,t=0,bg,key='',still='',sample=-1
  return (now,p,portrait=false,preview=false)=>{
    const w=Math.round(H*canvas.clientWidth/canvas.clientHeight)
    if(!Number.isFinite(w)||w<=0)return
    const zone=region(p),id=classOf(p)
    if(preview&&sample!==id)t=1.1
    sample=preview?id:-1
    const stamp=[w,zone,id,p.coat,portrait,p.xp,preview].join('/')
    if(p.quiet&&stamp===still)return
    still=p.quiet?stamp:''
    if(!p.quiet&&last)t+=Math.min(.075,(now-last)/1000)*(1+Math.min(.32,Math.log2(1+power(p))*.032))
    last=now
    if(key!==zone+'/'+w){
      key=zone+'/'+w
      canvas.width=w;canvas.height=H
      g.c.imageSmoothingEnabled=false
      bg=backdrop(w,zone)
    }
    const tick=p.quiet?(preview?2.53:2.12):t+.74
    const s=encounter(tick,p,w)
    const pos=portrait?54:s.pos
    bg(g,pos,tick)
    if(portrait){
      const x=Math.floor(w/2)
      shadow(g,x,ground,18)
      g.c.save();g.c.translate(x,ground);g.c.scale(2,2)
      fighter(g,0,0,id,p.coat,tick)
      g.c.restore()
      for(let j=0;j<5;j++)g.star(x+(j%2?1:-1)*(29+j*5),27+(j*31)%43,Math.round(1.6+Math.sin(tick*4+j)),j%2?'#fff':'#fff79f')
    }else battle(g,p,w,tick,s)
    bg(g,pos,tick,true)
  }
}
