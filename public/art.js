import {forestMob,floorFX,statusFX} from './arena.js'
import {sprite,wild,railwayMob} from './actors.js'
import {panorama} from './field.js'
import {impacts} from './impacts.js'
import {costume,mask,regalia,petArt} from './costumes.js'
import {palette} from './engine.js'
function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function tools(c){
  const box=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
  const disk=(x,y,r,t,scale=1)=>{
    for(let i=-r;i<=r;i++){
      const n=Math.round(Math.sqrt(r*r-i*i)*scale)
      box(x-n,y+i,n*2+1,1,t)
    }
  }
  function line(x,y,a,b,w,t){
    const len=Math.max(Math.abs(x-a),Math.abs(y-b),1)
    for(let i=0;i<=len;i++)box(x+(a-x)*i/len,y+(b-y)*i/len,w,w,t)
  }
  return {box,disk,line}
}

const ink='#100e29'
const steel={x:ink,w:'#fffbea',s:'#cde1ff',b:'#8599c7',v:'#506091',d:'#303564',g:'#ffcb56',o:'#d27535',y:'#ffed94',r:'#ff495a',p:'#af2451',m:'#691b48',t:'#38f2ff'}
const helmet=[
'      xxxxxxxxx   ',
'    xxwwwwwssssxx ',
'   xwwssbbbbbswwsx',
'  xwsssbbvbbbswssx',
' xwsbbbvvvvvbswssx',
' xsbbvvvddvvbswbbx',
' xbbvvbbbsssswwwwsx',
' xbvbswwwwwwwwwwwsx',
' xvgovbxxxxxxxxxxxx',
' xvyyvbxxxttxxxttx ',
' xvgovbxxxxxxxxxxx ',
'  xdvdvbbsssssssbx ',
'   xddvvbxbxbxbxvx ',
'    xddvvxvxvxvxx  ',
'     xxddvvvvvxx   ',
'       xxxxxxx     ']
function stamp(c,rows,x,y,p=steel){
  rows.forEach((row,j)=>[...row].forEach((ch,i)=>{
    if(p[ch]){c.fillStyle=p[ch];c.fillRect(x+i,y+j,1,1)}
  }))
}
export function knight(c,x,y,frame,skin,portrait=false,gear={},swing=0,walking=true,wind=0){
  sprite("hero",c,x,y,ctx=>paintHero(ctx,frame,skin,portrait,gear,swing,walking,wind))
}
function paintHero(c,frame,skin,portrait,gear,swing,walking,wind){
  const {box,line,disk}=tools(c)
  const style=costume(gear.look)
  let p={...steel,r:palette[skin]}
  if(style){p.s=style.light;p.b=style.shade;p.v=style.shade;p.g=style.light}
  p.p='rgb('+[1,3,5].map(i=>Math.floor(parseInt(p.r.slice(i,i+2),16)*.65)).join(',')+')'
  const bob=portrait?0:walking?[0,-1,-2,-1,0,-1,-2,-1][frame]:frame<4?0:-1
  if(gear.helm){p.s=gear.helm.color;p.b=gear.helm.rank===4?'#d18a20':'#716495'}
  if(style&&skin===0){p.r=style.light;p.p=style.shade}
  const reach=swing>0?Math.round(Math.sin(swing/.26*Math.PI)*4):0
  c.save();c.translate(reach-Math.round(wind*2),bob)
  // Scarf, plume, and trailing cape
  const cloakLength=style?[18,16,19,24,14,21,24,19,17,25,23,20][style.id]:24
  for(let i=0;i<cloakLength;i++){
    const rise=Math.floor(Math.sin(i*.32-frame*.8)*1.5)
    let top=-15+rise+(i>17?1:0),len=12-Math.floor(i/4)
    if(i>cloakLength-7)len-=i-cloakLength+7
    if(style&&[2,5,7,10].includes(style.id))top+=Math.floor(i*.24)
    if(len<3)continue
    box(-3-i,top,len>0?1:0,len,ink)
    box(-3-i,top+1,1,len-2,p.p)
    box(-3-i,top+1,1,Math.max(1,len/3),p.r)
    if(i>6&&i<21)box(-3-i,top+len-3,1,1,p.g)
    if(i>10&&i<22)box(-3-i,top+2,1,1,p.w)
    if(gear.cloak){
      box(-3-i,top+len-2,1,2,gear.cloak.color)
      if(gear.cloak.kind===13)box(-3-i,top+len-4,1,1,'#ffcb56')
      if(i%6===0)box(-3-i,top+2,1,2,gear.cloak.color)
    }
  }
  if(!portrait){
    for(let j=0;j<2;j++){
      const phase=(frame+j*4)*Math.PI/4
      const foot=walking?Math.round(Math.cos(phase)*9):j?5:-5-reach,lift=walking?Math.round(Math.max(0,Math.sin(phase))*5):bob
      const kx=Math.round(foot*.55+lift*.7)-3
      for(const [w,t] of [[6,ink],[4,j?p.b:p.v]]){
        let o=(6-w)/2
        line(-3+o,-10+o,kx+o,-7-lift+o,w,t)
        line(kx+o,-7-lift+o,foot-3+o,-6+o-lift,w,t)
      }
      box(foot-3,-4-lift,8,4,ink);box(foot-2,-4-lift,5,2,p.d)
      box(foot-2,-5-lift,4,1,p.o);box(foot,-3-lift,3,1,p.s)
    }
  }
  stamp(c,['  xxxxxxxxx ',' xssbbswwwsx',' xbbvvbsssbx',' xvddvvbbvvx','  xggggoygx ','  xdddvvoox ','  xxxxxxxxx '],-6,-15,p)
  const arm=walking?Math.round(Math.cos(frame*Math.PI/4)*3):0
  if(!portrait){line(3,-12,6+arm,-12,4,ink);line(4,-11,7+arm,-11,2,p.b)}
  if(!portrait){box(6+arm,-13,5,5,ink);box(7+arm,-12,3,2,p.b)}
  stamp(c,[' xxxxx ','xwsbsbx','xsbbvvx','xbvvvdx',' xdddx ','  xxx  '],-9-arm,-14,p)
  stamp(c,['  xxxxxxxxxxx ',' xrwwrrrrrrprx','xrrrpprrrpppx ',' xppppmmmmxx  ','  xxxxxxxx    '],-7,-18,p)
  if(style){
    regalia({box,line,disk},style,frame)
    mask({box,line,disk},style,gear.helm,frame)
  }
  else{
    stamp(c,helmet,-8,-31,p)
    if(!gear.helm){
      stamp(c,['     xxxxxxxxxx ','   xxrrwwrrrpppx','  xrrrppprrrrppx',' xrrppxxxppxgogx','xpppxx   xxxxxx ','xpxx            ','xx              '],-15,-36,p)
      box(-3,-32,4,2,p.g);box(-2,-32,2,1,p.y)
    }
    else{
      const color=gear.helm.color
      if(gear.helm.kind===12){box(-8,-30,18,3,steel.g);disk(1,-32,4,color);box(0,-34,2,2,steel.w)}else{
      for(let d=-1;d<=1;d++){
        line(d*6-1,-29,d*8-1,-34,3,ink)
        line(d*6,-29,d*8,-33,2,color)
      }
      box(-6,-29,15,2,color);box(2,-29,3,3,'#fffada')
      }
    }
  }
  if(gear.weapon&&!portrait){
    const bow=[4,10].includes(gear.weapon.kind)
    c.save();c.translate(9+arm+reach,-11-Math.round(3*wind))
    const phase=1-swing/.26
    c.rotate(bow?0:swing>0?phase<.33?-.65+phase*5:1.04-(phase-.33)*1.32:.15-wind*.82)
    sprite('weapon',c,0,0,ctx=>drawItem(ctx,gear.weapon,0,0))
    c.restore()
    if(gear.ring)box(4,-11,3,3,gear.ring.color)
    box(6+arm+reach,-13,6,6,ink);box(7+arm+reach,-12,4,3,p.s);box(7+arm+reach,-12,2,1,p.w)
  }
  c.restore()
}
const icons={
 sword:['              xxxx','             xwwsx','            xwwsbx','           xwwsbx','          xwwsbx','         xwwsbx','        xwwsbx','    xx xwwsbx','   xygxwwsbx','    xogxsbx','     xygxx','    xpxogx','   xrrxxygx','  xrrx  xox',' xyox    x',' xgx','  x'],
 heart:['   xxxx   xxxx','  xwwrrx xrrrrx',' xwwrrrrxrrrrrpx',' xwrrrrrrrrrrrpx',' xrrrrrrrrrrrrpx',' xrrrrrrrrrrrppx','  xrrrrrrrrrppx','   xrrrrrrrppx','    xrrrrrppx','     xrrrppx','      xrppx','       xpx','        x'],
 bolt:['         xxxx','        xyygx','       xyygx','      xyygx','     xyygx','    xyyggxxxxxx','   xyygggggggox','  xgggggggggox','  xooooggggox','   xxxxgggox','      xggox','     xggox','    xggox','   xgox','   xox','   xx'],
 gem:['        x','       xwx','      xwtsx','     xwttsbx','    xwtttbbbx','   xwttttbbbbx','  xwtttttbbbbbx',' xtttttttbbbbbbx','  xsbbbbbbvvvvx','   xsbbbbbvvvx','    xsbbbbvvx','     xsbbbvx','      xsbbx','       xbx','        x'],
 chest:['    xxxxxxxxxxxxxxxxxxxx','  xxyyyggggggggggggggggyxx',' xyogoyrrrrrrrrrrrrogyogogx','xyggygppppppppppppppyggyggox','xgogyrrrrrrrrrrrrrrrgyogygox','xgogyrrrrrrrrrrrrrrrgyogygox','xgogypmmmmmmmmmmmmmpgyogygox','xggggggggggggggggggggggggggx','xooogoooggyyyyyyyggooogoogox','xxxxxxxxxgyggggggyxxxxxxxxxx','xgooyppppgygxxxggygpppygogox','xgogyrrrrgygxxxggygprrygogox','xgogyppppgyggxgggygpppygogox','xgogyrrrrxoggggggoxrrrygogox','xgogypppppxxxxxxxxppppygogox','xgogyrrrrrrrrrrrrrrprrygogox','xggygggggggggggggggggggyggox','xoooooooooooooooooooooooooox',' xxxxxxxxxxxxxxxxxxxxxxxxxx']
}
export function pixel(cvs,type,skin=0,gear={}){
  const c=cvs.getContext('2d'),{box,line,disk}=tools(c)
  if(type==='avatar'){
    cvs.width=30;cvs.height=30
    knight(c,14,39,0,skin,true,gear)
  }else if(type in icons){
    const rows=icons[type]
    cvs.width=type==='chest'?28:18;cvs.height=type==='chest'?19:18
    stamp(c,rows,0,Math.floor((cvs.height-rows.length)/2),type==='heart'?{...steel,r:'#51e7a5',p:'#1a9875'}:type==='chest'?{...steel,r:'#b65c36',p:'#863949',m:'#552441'}:steel)
  }else{
    cvs.width=54;cvs.height=36
    // Tiny adventurer in each exercise's working position
    const [head,sh,hips,knee,ankle,elbow,hand]=[
      [[41,14],[34,17],[21,21],[14,24],[6,28],[29,23],[34,28]],
      [[32,7],[29,14],[20,23],[31,22],[27,29],[37,14],[45,14]],
      [[15,11],[18,18],[27,28],[36,19],[43,29],[24,17],[16,13]],
      [[26,9],[26,15],[26,23],[23,28],[28,32],[15,14],[17,3]],
      [[26,6],[26,13],[26,22],[29,27],[29,31],[34,19],[36,11]],
      [[26,6],[26,13],[26,22],[35,21],[36,27],[33,17],[38,12]],
      [[26,6],[26,13],[26,22],[29,27],[29,31],[36,13],[44,12]],
      [[26,9],[26,16],[26,23],[29,27],[29,31],[34,10],[37,3]],
      [[34,7],[31,14],[26,22],[29,27],[29,31],[36,18],[38,24]],
      [[26,6],[26,13],[26,22],[33,26],[40,31],[33,17],[34,23]]
    ][+type]
    const suit=['#ff614f','#36db9c','#ffbe38','#9b83ff'][[0,1,2,3,0,1,2,0,2,1][+type]]
    const dark=['#af3449','#138d78','#d07829','#6b4bd3'][[0,1,2,3,0,1,2,0,2,1][+type]]
    const flesh='#ffbe85'
    function limb(a,b,w,t){
      for(const [d,color] of [[2,ink],[0,t]])line(a[0]-(w+d)/2,a[1]-(w+d)/2,b[0]-(w+d)/2,b[1]-(w+d)/2,w+d,color)
    }
    const offset=(a,d)=>[a[0]+d,a[1]]
    const mirror=a=>[52-a[0],a[1]]
    box(5,32,44,2,'#0e1020')
    if(+type>=4){
      limb(hips,[22,27],5,'#505783');limb([22,27],[21,31],4,'#343857')
      limb(sh,mirror(elbow),4,suit);limb(mirror(elbow),mirror(hand),3,flesh)
    }else if(+type===3){
      box(6,1,40,3,ink);box(6,1,40,1,'#bbbde5')
      limb(sh,mirror(elbow),4,suit);limb(mirror(elbow),mirror(hand),3,flesh)
    }else{
      limb(hips,offset(knee,-5),4,'#45476c');limb(offset(knee,-5),offset(ankle,-5),3,'#45476c')
      limb(offset(ankle,-6),offset(ankle,-3),3,dark)
    }
    limb(sh,hips,7,suit);limb(hips,knee,5,'#505783')
    limb(knee,ankle,4,'#343857');limb(ankle,offset(ankle,4),3,suit)
    limb(sh,elbow,4,dark);limb(elbow,hand,3,flesh)
    stamp(c,['  xxxxxx   ',' xbbddddxx ','xbbdddddddx','xrrrrrrrrrx','xpppppppppx','xddogggggx ',' xogggxggx ',' xogggoogx ','  xgggggx  ','   xxxxx   '],head[0]-5,head[1]-5,{...steel,g:flesh,o:'#df7e58',r:suit,p:dark})
  }
}

function drawItem(c,item,x,y){
  const {box,disk,line}=tools(c)
  const t=item.color
  c.save();c.translate(x,y)
  if(item.kind===0){
    line(-2,2,11,-18,5,ink);line(1,-2,11,-17,4,t)
    line(1,-2,12,-18,1,'#fffada');line(-4,-6,6,-1,3,ink)
    line(-3,-6,6,-1,2,'#efac45');box(0,-6,3,3,t)
  }else if(item.kind===1){
    line(-3,4,4,-18,4,ink);line(-2,4,5,-18,2,'#bf7854')
    disk(6,-18,6,ink);disk(6,-18,5,'#ffb545');disk(6,-19,4,'#482480')
    disk(6,-20,3,t);box(5,-22,2,2,'white');box(5,-15,2,2,t)
  }else if(item.kind===4){
    for(const d of [-1,1]){
      line(5,-6,-2,-6+d*12,4,ink);line(6,-6,-1,-6+d*12,2,t)
    }
    line(-2,-18,-2,7,1,'#eee');line(-4,-6,14,-6,2,'#ffd664')
    line(10,-10,14,-6,2,t);line(10,-2,14,-6,2,t)
  }else if(item.kind===5){
    line(-3,4,6,-14,5,ink);line(-2,4,7,-14,3,'#da9a55')
    for(let n=0;n<8;n++)line(6,-14,6+Math.cos(n*.785)*9,-14+Math.sin(n*.785)*9,3,t)
    disk(7,-13,7,ink);disk(7,-13,5,t);box(4,-17,4,2,'white')
  }else if(item.kind===6){
    line(-6,7,11,-19,4,ink);line(-5,7,12,-19,2,'#faca85')
    line(8,-13,13,-21,5,t);line(9,-15,15,-23,2,'white')
    box(4,-14,6,3,'#ee5350')
  }else if(item.kind===7){
    line(-2,2,7,-10,5,ink);line(1,-2,8,-11,4,t)
    box(0,-6,7,2,'#ffa14a');box(6,-11,3,3,'white')
  }else if(item.kind===9){
    line(-3,4,8,-20,4,ink);line(-2,4,9,-19,2,'#c77848')
    for(let i=0;i<10;i++){
      const n=Math.floor(i*.55)
      box(1-n,-22+i,17+n,2,ink);box(2-n,-21+i,15+n,1,t)
      box(14-n,-21+i,3,1,steel.w)
    }
    box(6,-20,4,8,steel.g);box(7,-18,2,3,ink)
  }else if(item.kind===10){
    for(const d of [-1,1]){
      line(-3,-8,9,-8+d*10,1,steel.w)
      line(9,-8+d*10,5,-8,4,ink);line(10,-8+d*10,6,-8,2,t)
    }
    line(-4,1,4,-8,5,ink);line(-3,2,5,-7,3,'#d69052')
    box(-4,-10,19,5,ink);box(-4,-9,19,3,t);box(0,-9,18,1,steel.w);box(13,-11,3,5,steel.g)
  }else if(item.kind===11){
    disk(4,-11,11,ink);disk(4,-11,9,t);disk(5,-11,7,'#562794');disk(4,-12,5,t)
    line(-7,-5,15,-18,2,steel.g);box(1,-17,4,3,steel.w);box(13,-23,2,5,t);box(11,-21,6,1,t)
  }else if(item.kind===12){
    for(let d=-1;d<=1;d++){
      line(d*7,-7,d*11,-19,6,ink);line(d*7+1,-7,d*11+1,-19,4,steel.g)
      disk(d*11+2,-19,3,t)
    }
    box(-10,-11,23,8,ink);box(-9,-10,21,5,steel.g);disk(1,-10,5,t);box(0,-13,2,3,steel.w)
  }else if(item.kind===14){
    disk(0,-10,9,ink);disk(0,-10,8,t);disk(0,-10,5,ink)
    box(-6,-22,13,9,steel.g);disk(0,-18,4,ink);disk(0,-18,2,t)
  }else if(item.kind===8){
    disk(0,-10,9,ink);disk(0,-10,8,'#ffb84e');disk(0,-10,5,ink)
    disk(0,-18,5,t);box(-2,-21,3,2,'white')
  }else if(item.kind===2){
    stamp(c,helmet,-9,-18,{...steel,s:t})
    for(let d=-1;d<=1;d++)line(d*6-1,-17,d*9-1,-23,3,t)
    box(-8,-18,16,2,t)
  }else{
    for(let j=0;j<20;j++){
      const n=4+Math.floor(j/3)
      box(-n-1,-21+j,2*n+2,2,ink);box(-n,-21+j,n*2,1,t)
      box(-n+2,-21+j,n-2,1,'#512954');box(1,-21+j,3,1,'#7c3462')
    }
    if(item.kind===13)for(const d of [-1,1])line(0,-8,d*8,-18,2,steel.g)
    box(-8,-21,16,3,t);disk(0,-19,2,'#ffcf55');box(-10,-3,20,2,t)
  }
  c.restore()
}
export function equipmentIcon(canvas,item){
  canvas.width=36;canvas.height=34
  drawItem(canvas.getContext('2d'),item,item.slot==='weapon'?13:18,26)
}
export function dressed(canvas,skin,gear){
  canvas.width=60;canvas.height=45
  knight(canvas.getContext('2d'),31,41,2,skin,false,gear,0,false)
}

const themes=[
  ['#15243a','#1c4644','#246457','#328260','#61ae64','#afe86e','#816781','#ab8391','#544e70','#ffc669'],
  ['#14214c','#1c3e70','#27598c','#358abb','#72cfdd','#ccf7ed','#657cab','#95b3d2','#384d82','#66fcff'],
  ['#1a1338','#372059','#532b78','#793e91','#ba5caa','#ff96cb','#795482','#a87198','#4e345f','#ff6d9c']
]
function field(w,z){
  const bg=document.createElement('canvas')
  bg.width=w;bg.height=128
  const c=bg.getContext('2d'),{box,disk,line}=tools(c),r=random(224+z)
  const [night,shadow,soil,grass,leaf,light,road,tile,stone,fire]=themes[z]
  box(0,0,w,128,soil)
  for(let i=0;i<w*2;i++){
    const x=r()*w,y=r()*128
    disk(x,y,Math.floor(r()*5),r()<.65?grass:shadow,1.6)
  }
  // An old stone road, joining the north and south exits.
  for(let y=0;y<129;y+=6){
    for(let x=-13-(y%4)*3;x<w;x+=13){
      const bend=82+6*Math.sin(x*.042)
      const edge=Math.min(Math.abs(y-bend)-19,Math.abs(x-w*.5)-17)
      if(edge>0&&r()*9<edge)continue
      const a=x+Math.floor(r()*3)
      box(a,y,13,7,stone)
      box(a+1,y,11,6,r()<.25?tile:road)
      box(a+2,y,9,1,'#ffffff25')
      if(r()<.7)box(a+3,y+3,3,1,'#00000023')
    }
  }
  for(let i=0;i<w*3;i++){
    const x=r()*w,y=r()*128
    if(Math.abs(y-82)<15||Math.abs(x-w/2)<20)continue
    box(x,y,2,2,leaf);box(x+2,y-1,1,3,grass)
    if(i%8===0){box(x,y-2,3,2,i%16?fire:'#ffdcee');box(x+1,y-3,1,1,'white')}
  }
  function boulder(x,y){
    disk(x,y,6,shadow,1.65);disk(x,y-2,6,night,1.35)
    disk(x,y-4,5,stone,1.35);box(x-5,y-8,8,2,tile);box(x-4,y-6,5,3,road)
  }
  function tree(x,y){
    const size=Math.floor(r()*6+8)
    disk(x,y,6,night,2);box(x-3,y-17,7,17,night);box(x-2,y-17,3,15,stone)
    if(z===1){
      for(const d of [-1,1,0]){
        const a=x+d*6
        line(a-2,y-4,a+4*d,y-(d?14:28),6,night)
        line(a-1,y-6,a+4*d+1,y-(d?14:28),4,grass)
        line(a,y-7,a+4*d+1,y-(d?14:28),2,light)
      }
    }else{
      for(const [a,b,n] of [[0,-15,size],[-7,-17,size-4],[6,-19,size-3],[0,-25,size-4]]){
        disk(x+a,y+b,n,night,1.2);disk(x+a,y+b-2,n-1,shadow,1.18)
        disk(x+a,y+b-4,n-3,grass,1.25)
        disk(x+a-2,y+b-6,Math.max(1,n-6),leaf,1.35)
        box(x+a-4,y+b-n,4,1,light)
      }
    }
  }
  for(let x=0;x<w;x+=12){
    if(Math.abs(x-w/2)<22)continue
    boulder(x,42+r()*7)
    tree(x,18+r()*10);tree(x+5,37+r()*9)
  }
  for(const d of [-1,1]){
    for(let y=55;y<=113;y+=14)tree((d<0?0:w)+d*(r()*6-4),y)
    const x=Math.floor(w/2)+d*24
    box(x-6,27,13,22,night);box(x-4,27,9,20,stone)
    box(x-4,27,3,17,tile);box(x-7,25,15,5,road);box(x-7,25,15,1,tile)
    disk(x,23,11,fire+'25');disk(x,23,6,fire+'60')
    disk(x,23,4,fire);disk(x,24,2,'#fffee6');box(x-1,15,2,6,fire)
  }
  for(let x=0;x<w;x+=11){
    if(Math.abs(x-w*.5)>21)boulder(x,127+r()*5)
    if(x<w*.24||x>w*.85)tree(x,146+r()*9)
  }
  for(let j=0;j<3;j++)box(0,0,w,40-j*12,'#100d2e40')
  return bg
}

function railway(w,stop){
  const bg=field(w,stop%3),{box,line,disk}=tools(bg.getContext('2d'))
  const gold='#ffc56a',steel='#aa9cbb',dark='#292139'
  const light=['#ffb563','#84e6ff','#ffa1e4','#bdff88','#ff8473','#fff9bd'][stop]
  box(0,0,w,128,light+'16')
  for(const y of [41,112]){
    box(0,y-3,w,18,dark+'aa')
    for(let x=0;x<w;x+=9){box(x,y-2,5,16,ink);box(x,y-2,4,15,'#855367')}
    for(const a of [y,y+9]){box(0,a,w,3,dark);box(0,a,w,1,steel)}
  }
  const x=Math.floor(w/2)
  for(const d of [-1,1]){
    box(x+d*43-3,0,6,39,dark);box(x+d*43-2,3,2,36,steel)
    line(x+d*43,26,x+d*22,5,3,dark)
    for(let n=0;n<3;n++){
      const a=x+d*(54+n*16)
      box(a,0,1,13+n*3,dark);disk(a,14+n*3,7,light+'40');disk(a,14+n*3,3,light)
    }
  }
  box(x-51,3,103,6,dark);box(x-50,4,101,1,gold)
  disk(x,17,17,ink);disk(x,17,15,gold);disk(x,17,13,dark)
  for(let n=0;n<12;n++)box(x+11*Math.sin(n*Math.PI/6),17-11*Math.cos(n*Math.PI/6),2,2,light)
  line(x,17,x,8,2,steel);line(x,17,x+7*Math.sin((stop+1)*Math.PI/3),17-7*Math.cos((stop+1)*Math.PI/3),2,light)
  disk(x,17,2,gold)
  return bg
}
function keep(w,z){
  const bg=document.createElement('canvas')
  bg.width=w;bg.height=128
  const {box,line,disk}=tools(bg.getContext('2d'))
  const fire=['#ffaf50','#4ff1fa','#ff5382'][z]
  box(0,0,w,128,'#140f27')
  const rand=random(991+z)
  for(let y=0;y<130;y+=8)for(let x=-(y%16);x<w;x+=16){
    box(x,y,15,7,y<43?'#31284c':rand()>.5?'#52436a':'#49395e')
    box(x,y,14,1,'#ffffff14')
  }
  for(let x=14;x<w;x+=42){
    box(x-8,7,17,28,'#17132b');box(x-5,4,11,6,'#17132b')
    box(x-5,10,11,21,'#261e43');box(x-1,9,2,20,fire)
    disk(x,26,12,fire+'28');disk(x,26,5,fire);disk(x,28,3,'#fff6b8')
    box(x-6,32,13,4,'#867196')
  }
  box(0,40,w,3,'#9480a1')
  box(0,69,w,40,'#251935');box(0,71,w,36,'#733154')
  for(const y of [74,103]){
    box(0,y,w,1,'#e1ac68')
    for(let x=2;x<w;x+=9)box(x,y-1,3,3,'#ffe7a4')
  }
  for(let k=0;k<8;k++){
    const x=w/2+17*Math.cos(k*Math.PI/4),y=89+11*Math.sin(k*Math.PI/4)
    line(x,y,w/2+17*Math.cos((k+3)*Math.PI/4),89+11*Math.sin((k+3)*Math.PI/4),1,fire+'70')
  }
  for(let x=0;x<w;x+=24){box(x,123,17,6,'#231834');box(x,121,17,2,'#76618a')}
  return bg
}
function paperWorld(w,index){
  const bg=document.createElement('canvas')
  bg.width=w;bg.height=128
  const {box,line,disk}=tools(bg.getContext('2d')),r=random(271+index)
  const paper=['#f1d7b4','#ffc9b0','#d3c8f9','#aae5ea','#edb4ce','#ffdc99'][index]
  const sea=['#6c799e','#916686','#7666b4','#3897ab','#8e5a89','#b88360'][index]
  box(0,0,w,128,sea)
  for(let n=0;n<100;n++)box(w*r(),r()*128,2+9*r(),1,'#ffffff3b')
  for(let x=0;x<w;x++){
    const y=36+Math.floor(6*Math.cos(x*.06)+3*r()),h=80+Math.floor(4*r())
    box(x,y+5,1,h,'#33243c');box(x,y+2,1,h,'#ac765e');box(x,y,1,h,paper)
  }
  for(let x=0;x<w;x+=14)box(x,48,1,62,'#79496e1c')
  for(let y=48;y<113;y+=10)box(0,y,w,1,'#49395b26')
  for(let x=0;x<w;x+=6)box(x,83+6*Math.cos(x*.06),3,1,'#904965a8')
  for(let x=2;x<w;x+=17){
    const y=28+10*r()
    box(x-6,y,14,15,ink);box(x-5,y+1,12,13,paper)
    for(let i=0;i<9;i++)box(x-i,y-9+i,i*2+2,2,i===8?ink:sea)
    box(x-2,y+5,5,9,ink);box(x+4,y+3,2,4,sea)
  }
  box(0,0,w,44,'#1c17365e')
  for(let i=0;i<7;i++){
    const x=r()*w,y=r()*23
    line(x-9,y,x+8,y+5,2,'#fff5db');line(x-9,y,x,y+9,2,paper);line(x,y+9,x+8,y+5,1,ink)
  }
  return bg
}
function oddity(c,m,z,t){
  const {box,disk,line}=tools(c)
  const boss=m.kind===2,book=m.atlas
  const paper=m.hit?'#fff':'#fff1c8',color=m.hit?'#fff':['#fa655b','#56c4c9','#ffb14d'][z]
  const blink=Math.floor(t/180)%15===0

  const eyes=(y)=>{
    box(-8,y-1,16,6,ink)
    for(const d of [-1,1])box(d*4-2,y+1,3,blink?1:3,'#fff590')
  }
  if(book&&m.kind===1){
    const lift=Math.round(Math.sin(t*.015)*4)
    for(let j=0;j<20;j++){
      box(j-11,-9-j*.45,1,1+j*.68,ink)
      box(j-11,-10-j*.45,1,1+j*.57,paper)
    }
    line(-10,-10,11,-14+lift,2,color);box(-5,-11,2,2,ink)
  }else if(book&&boss){
    const tint=['#ef7249','#bb68d5','#5bc4d5','#4899cd','#fb8bab','#ddd4ff'][book-1]
    box(-11,-22,23,21,ink);box(-9,-20,19,17,paper)
    if(book===1){disk(0,-22,9,ink);disk(0,-23,7,tint);box(-4,-26,5,2,paper)}
    if(book===2){box(-4,-30,9,3,ink);box(3,-27,3,4,ink);box(-1,-24,5,3,ink);box(-1,-20,3,2,ink)}
    if(book===3){box(-14,-21,29,4,tint);box(-8,-27,17,7,ink);disk(0,-23,2,tint)}
    if(book===4){box(-2,-30,2,12,ink);for(let n=0;n<9;n++)box(0,-30+n,n+1,1,tint)}
    if(book===5){box(-11,-25,23,21,ink);box(-9,-23,19,18,tint);box(-9,-22,19,3,'#ffd3e1')}
    if(book===6){for(let j=0;j<6;j++)box(4+j,-20+j,6-j,1,ink);box(-7,-17,9,1,tint)}
    for(const d of [-1,1]){
      const x=d*14
      disk(x,-9+Math.sin(t/200)*2,4,ink);disk(x,-10+Math.sin(t/200)*2,3,tint)
      box(d*6-3,-4,6,5,ink)
    }
    eyes(-13);box(-5,-6,10,1,ink)
  }else if(book){
    for(let j=0;j<6;j++)disk((j-3)*4,-6+Math.sin(t*.01+j)*2,4,ink)
    disk(0,-11,9,ink);disk(0,-12,7,'#543999');box(-3,-17,4,2,paper);eyes(-11)
  }else if(z===0){
    for(const d of [-1,1]){
      const x=d*5-4,y=-6-(m.walk?Math.max(0,Math.round(d*3*Math.sin(t*.02))):0)
      box(x,y,8,7,ink);box(x+1,y+1,6,4,'#844743');box(x+1,y+2,3,1,'#ffb44d')
    }
    box(-8,-16,16,12,ink);box(-7,-15,14,10,'#b45454');box(-6,-14,11,8,paper)
    const cap=Math.round(Math.sin(t*.008))
    disk(0,-18+cap,9,ink,1.52);disk(0,-18+cap,8,'#932d52',1.52)
    disk(-1,-19+cap,7,color,1.49)
    for(const [x,y,r] of [[-5,-23,2],[5,-20,2],[-9,-19,1],[2,-25,1]])disk(x,y+cap,r,paper)
    box(-12,-16+cap,25,3,ink);box(-11,-16+cap,22,1,'#ff9b59')
    for(const x of [-5,1])box(x,-12,2,blink?1:4,ink)
    box(-3,-8,3,1,'#ae4243');box(-7,-8,2,1,color);box(4,-8,2,1,color)
  }else if(z===1){
    disk(10,-11,7,ink);disk(10,-11,4,color)
    line(-8,-8,-16,-18,5,ink);disk(0,-10,11,ink);disk(0,-10,9,color)
    box(-8,-21,17,3,paper);box(-2,-25,5,4,ink);eyes(-12)
  }else{
    box(-12,-19,25,18,ink);box(-10,-17,21,14,color)
    box(-11,-14,23,9,ink)
    disk(0,-10,5,paper);disk(-1,-10,3,'#9b2861');box(-3,-12,2,2,'white')
    for(const x of [-9,-6,5,8])box(x,-14,2,3,paper)
  }
}
function creature(c,m,z,t,stop){
  const {box,disk,line}=tools(c),kind=m.kind
  const tints=[['#87ed73','#c69bff','#c28055'],['#ff8270','#91f2ff','#669ee8'],['#b580fb','#ff6086','#e64b85']][z]
  const color=m.hit?'#fff':tints[kind]
  const eye=z===2?'#ffde5c':'#fff4bf'

  c.save();c.scale(-m.face,1)
  if(m.role&&m.role!=='roots'){forestMob(c,{box,disk,line},m,t);c.restore();return}
  if(m.vault){
    const glow=m.awake?'#ff646c':'#70fff2'
    const metal=m.hit?'#fff':['#80a2fc','#45bfe4','#c485ed','#ec6c54','#f4bd55'][m.vault-1]
    disk(0,-18,19,glow+'25')
    for(const d of [-1,1]){
      const x=d*16
      const lift=Math.floor(2*Math.sin(t*.006+d))
      line(d*6,-16,x,-12+lift,4,ink)
      box(x-5,-19+lift,11,15,ink);box(x-3,-17+lift,7,9,metal)
      box(x-2,-14+lift,5,2,glow)
      line(d*8,-23,d*15,-31,5,ink);line(d*8,-23,d*15,-31,3,metal)
      box(d*14-1,-33,4,6,glow)
      if(m.vault===4||m.vault===5)line(x,-13,x,-28,3,'#ffb449')
      if(m.vault===4)box(x-5,-31,12,8,metal)
    }
    box(-11,-28,23,24,ink);box(-8,-27,17,21,metal);box(-10,-19,21,13,'#36234a')
    box(-8,-25,17,5,ink);box(-6,-24,13,2,glow)
    disk(0,-13,5,ink);disk(0,-13,3,glow);box(-1,-15,2,2,'white')
    if(m.vault===2)for(let j=0;j<4;j++)disk(6+j*4,-5+Math.sin(j+t*.01)*2,4-j%2,metal)
    if(m.vault===3){box(-10,-30,20,4,metal);disk(0,-32,4,glow)}
    if(m.vault===5){box(-10,-32,21,6,metal);for(let n=-9;n<=9;n+=9)box(n-1,-37,4,7,metal);disk(0,-31,2,glow)}
    c.restore();return
  }
  if(m.name==='Последний поезд'){
    box(-19,-24,39,19,ink);box(-17,-22,34,13,color);box(0,-34,20,23,ink);box(3,-30,13,10,eye)
    box(-15,-35,7,15,ink);box(-18,-35,13,5,color);box(-22,-12,43,5,ink);box(-20,-11,39,2,eye)
    for(const x of [-12,0,12]){disk(x,-5,6,ink);disk(x,-5,4,color);disk(x,-5,2,eye)}
    disk(-18,-18,7,ink);disk(-18,-18,5,eye);box(-21,-20,5,2,'white')
    c.restore();return
  }
  if(m.atlas||m.odd){oddity(c,m,z,t);c.restore();return}
  if(stop>=0){railwayMob({box,disk,line},m,stop,t);c.restore();return}
  wild({box,disk,line},m,z,t)
  if(m.name==='Владыка демонов'){
    for(const d of [-1,1]){
      line(7*d,-25,19*d,-39,4,ink);line(7*d,-25,19*d,-39,2,eye)
      for(let j=0;j<4;j++)box(d*(20+j),-13-j*5,2,3,'#ff9944')
    }
  }
  c.restore()
}
const companions=[
  ['     gggg    ','   gggyygg   ','   gwwwwsg  o','   gwxwxsg   o','   gsssssg   o','   gmmmmmg    o','  gppppppg    o','  gppppppg   o','   dd  dd   o'],
  ['       o   o','o      oo oo','oo    ooooooo','woo   oxooxo',' woo  owwwwo','  oooooowwo','   ooooooo','   dd  dd'],
  ['    sssss    ','     bbb     ','     wsb     ','    w   b    ','   wrrrrrb   ','  wwrrrrrrb  ','  wwrpppppb  ','  srppppppb  ','   bbbbbbb   '],
  ['      yyyy  ','     yygg   ','    yygg    ','   yygg     ','  yyyygggg  ','     yygg   ','    yyg     ','   yy       ','  y         ']
]
const outline=Object.fromEntries(Object.keys(steel).map(key=>[key,ink]))
function tiny(c,i,x,y){
  const sprite=companions[i]
  for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0]])stamp(c,sprite,x+a,y+b,outline)
  stamp(c,sprite,x,y,{...steel,m:'#54f2b1',p:'#178775'})
}
export function shopIcon(canvas,i){
  canvas.width=22;canvas.height=20
  if(i>=4){
    const c=canvas.getContext('2d'),{box,disk,line}=tools(c)
    const color=['#80ddfa','#63e4ab','#869dff','#ffe699','#fca95f','#efb3ff'][i-4]
    disk(11,10,9,ink);disk(11,10,8,'#354162')
    if(i===4){line(13,11,17,15,3,'#faca70');disk(10,9,5,color);disk(10,9,3,'#267eaa');box(9,7,2,2,'white')}
    if(i===5){box(9,4,4,12,color);box(5,8,12,4,color)}
    if(i===6)for(let y=0;y<10;y++){const d=Math.min(5,10-y);box(11-d,5+y,d*2,1,color);box(11,5+y,d,1,'#455eae')}
    if(i===7)for(let y=0;y<11;y++)box(9+Math.floor(y/3),5+y,Math.ceil((11-y)/2),1,color)
    if(i===8){box(7,5,9,11,color);box(9,7,5,6,'#ffeaaa');box(6,4,11,2,'#ac7571')}
    if(i===9){box(6,5,10,11,color);box(8,5,1,11,ink);box(10,8,5,1,ink);box(10,10,4,1,ink)}
    return
  }
  tiny(canvas.getContext('2d'),i,4,5)
}
export function animate(canvas,state,onTick){
  const c=canvas.getContext('2d')
  const chest=document.createElement('canvas')
  pixel(chest,'chest')
  let bg,oldZone,clock=0,prev=0
  function draw(t){
    if(!canvas.isConnected||state.arena&&!canvas.closest('dialog[open]'))return
    requestAnimationFrame(draw)
    if(t-prev<(state.fight?.outcome==='running'?16:32))return
    const dt=Math.min(100,t-prev);prev=t
    if(!canvas.offsetWidth||document.hidden||document.querySelector('#workout[open]'))return
    if(!state.arena&&document.querySelector('#modal[open]')&&bg)return
    if(!state.paused){
      clock+=dt;onTick(dt/1000)
    }
    const f=state.fight
    // A dungeon tick can replace the arena with the floor map mid-frame.
    if(!f||!canvas.isConnected||!canvas.clientWidth||!canvas.clientHeight)return
    const w=Math.max(1,Math.round(128*canvas.clientWidth/canvas.clientHeight)),z=f.zone
    const interior=f.vault||f.tower||(!f.mode&&f.wave>=10&&f.wave<=18)
    const stop=f.wave>=19&&f.wave<=36?Math.floor((f.wave-19)/3):-1
    const atlas=f.wave>=37&&f.wave<=54?Math.floor((f.wave-37)/3):-1
    const scene=atlas>=0?12+atlas:stop>=0?6+stop:z+(interior?3:0)
    if(!bg||w!==canvas.width||oldZone!==scene){
      canvas.width=w;canvas.height=128;oldZone=scene;bg=atlas>=0?paperWorld(w,atlas):stop>=0?railway(w,stop):interior?keep(w,z):panorama(w,z,tools,f.wave)
    }
    if(f.players&&f.outcome!=='running'&&!state.paused){
      f.fx=f.fx.filter(e=>(e.life-=dt/1000)>0)
      for(const v of [...f.players,...f.mobs]){v.hit=0;v.swing=0;v.walk=false}
    }
    c.drawImage(bg,0,0)
    const {box,disk,line}=tools(c)
    if(!interior&&stop<0&&atlas<0){
      for(let j=0;j<8;j++){
        const x=(w+j*61-(clock*.009)%w)%w,y=15+((clock*.018+j*17)%94)+Math.sin(clock*.005+j)*4
        box(x,y,2,1,z===1?'#def6ff':'#ffb181')
        box(x+Math.sign(Math.sin(clock*.008+j)),y+1,1,1,z===1?'white':'#ec6563')
      }
    }
    const X=x=>Math.round(x*w/230)
    if(f.outcome==='won'&&!f.players&&!f.demo){
      const x=X(f.hero.x>151?f.hero.x-46:f.hero.x+42)
      const y=Math.round(f.hero.y-12+Math.sin(clock*.004)*2)
      disk(x,y,21,'#ffd65822');disk(x,y,16,'#ffe05835')
      c.drawImage(chest,x-14,y-10)
      for(let j=0;j<7;j++){
        const a=x+Math.sin(j*51+clock*.001)*18,b=y-((j*9+clock*.02)%28)
        box(a-1,b,3,1,'#ffe489');box(a,b-1,1,3,'#fffada')
      }
    }
    if(f.vault){
      const x=Math.floor(w/2),color=f.half===1?'#73efff':'#ff7964'
      box(x-30,1,61,17,ink);box(x-28,3,57,13,'#392953')
      for(let j=0;j<5;j++){
        disk(x-22+11*j,9,4,ink)
        disk(x-22+11*j,9,3,j<f.vault?color:'#6d5b82')
      }
    }
    for(let j=0;j<28;j++){
      const a=(j*113+clock*.003)%w,b=66+Math.sin(j*9+clock*.002)*29+j%25
      box(a,b,1,1,'#fff792');box(a-1,b-1,3,3,'#ffdb5522')
    }
    const manual=f.tactics&&f.outcome==='running'
    if(manual)floorFX({box,disk,line},f,X)
    const units=[...(f.players||[f.hero]),...f.mobs].filter(v=>v.hp>0).sort((a,b)=>a.y-b.y)
    const bars=[]
    for(const v of units){
      const hero=v===f.hero||v.seat===1,x=X(v.x),y=Math.round(v.y)
      const flying=!hero&&!v.role&&!v.odd&&(v.kind===1||z===2&&v.kind!==2)
      const height=hero?44:v.kind===2?48:v.role?39:v.odd?33:z===0&&stop<0?29:36
      disk(x,y,3,'#110d30a8',3.8)
      c.save()
      const wind=f.outcome==='running'&&!v.walk&&v.cool>0&&v.cool<.15?1-v.cool/.15:0
      const recoil=v.hit?Math.sin(v.hit*Math.PI/.18)*4:0
      c.translate(x+Math.round(((v.swing||0)*16-recoil-wind*2)*v.face),y+(flying?-4+Math.round(Math.sin(clock*.006+v.x)*3):0))
      if(v.shield){
        disk(0,-16,21,'#ffd47242')
        box(-10,-height-2,20,2,'#ffde72')
      }
      if(hero){
        c.scale(v.face,1)
        const perks=v.stats||f.stats
        if(perks.arrow){
          c.save();c.translate(-32,-2);c.scale(1.35,1.6);tiny(c,0,-7,-9);c.restore()
        }
        if(perks.fox)tiny(c,1,-20,1)
        const companion=(v.gear||state.gear)?.look?.pet
        if(companion!=null)petArt(c,tools,companion,-28,perks.fox?-18:-3,clock,.85)
        if(v.hit)c.globalAlpha=.6
        knight(c,0,0,Math.floor(clock/(v.walk?85:180))%8,v.skin??state.skin,false,v.gear||state.gear,v.swing,v.walk,wind)
      }else sprite('mob',c,0,0,ctx=>creature(ctx,v,z,clock,stop),v.atlas&&v.kind===2?1.35:1)
      c.restore()
      // Keep adjacent health bars off the silhouettes in other lanes.
      let top=y-height
      const overlaps=(x,y)=>bars.some(b=>Math.abs(x-b.x)<27&&Math.abs(y-b.top)<5)||
        units.some(other=>other!==v&&Math.abs(x-X(other.x))<23&&y<other.y+2&&y>other.y-(other.kind===2?40:other.kind===0?26:36))
      let bx=x
      for(const [dx,dy] of [[0,0],[16,0],[-16,0],[0,6],[24,0],[-24,0],[0,-7],[0,-13]]){
        if(x+dx<14||x+dx>w-14||top+dy<1||overlaps(x+dx,top+dy))continue
        bx=x+dx;top+=dy;break
      }
      bars.push({v,x:bx,top,hp:v.hp/v.max,color:v.seat===1?'#73cbff':hero?'#59f7aa':'#ff5166'})
    }
    for(const b of bars){
      if(manual)statusFX({box,line},f,b.v,b.x,b.top)
      box(b.x-13,b.top,26,4,ink)
      box(b.x-12,b.top+1,Math.ceil(24*b.hp),2,b.color)
    }
    impacts(c,{box,disk,line},f.fx,X,w)
  }
  requestAnimationFrame(draw)
}
