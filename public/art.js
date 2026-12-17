import {palette} from './engine.js'
function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function tools(c){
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
'      xxxxxxxx    ',
'    xxwwwwwssbxx  ',
'   xwwsssssbbbsbx ',
'  xwsssssbbbswssbx',
'  xwsssbbbbbswssbx',
' xwsbbbvvvvbswssbx',
' xsbbvvvdddbbssbbx',
' xbbbbbbsssswwwwwx',
' xsvvbbxxxxxxxxxxx',
' xvgovbxxxttxxxttx',
' xvoovbxxxxxxxxxxx',
'  xvvdvbbsbsbsbsbx',
'   xddvvbvbvbvbvx ',
'    xxxddvvvvvxx  ',
'       xxxxxxx    ']
function stamp(c,rows,x,y,p=steel){
  rows.forEach((row,j)=>[...row].forEach((ch,i)=>{
    if(p[ch]){c.fillStyle=p[ch];c.fillRect(x+i,y+j,1,1)}
  }))
}
function knight(c,x,y,frame,skin,portrait=false){
  const {box,line}=tools(c)
  let p={...steel,r:palette[skin]}
  p.p='rgb('+[1,3,5].map(i=>Math.floor(parseInt(p.r.slice(i,i+2),16)*.65)).join(',')+')'
  const bob=portrait?0:[0,-1,-2,-1,0,-1,-2,-1][frame]
  c.save();c.translate(x,y+bob)
  // Scarf, plume, and trailing cape
  for(let i=0;i<24;i++){
    const rise=Math.floor(Math.sin(i*.32-frame*.8)*1.5)
    let top=-14+rise+(i>17?1:0),len=11-Math.floor(i/4)
    if(i>19)len-=i-19
    box(-3-i,top,len>0?1:0,len,ink)
    box(-3-i,top+1,1,len-2,p.p)
    box(-3-i,top+1,1,Math.max(1,len/3),p.r)
  }
  if(!portrait){
    for(let j=0;j<2;j++){
      const phase=(frame+j*4)*Math.PI/4
      const foot=Math.round(Math.cos(phase)*9),lift=Math.round(Math.max(0,Math.sin(phase))*5)
      const kx=Math.round(foot*.55+lift*.7)-3
      for(const [w,t] of [[6,ink],[4,j?p.b:p.v]]){
        let o=(6-w)/2
        line(-3+o,-10+o,kx+o,-7-lift+o,w,t)
        line(kx+o,-7-lift+o,foot-3+o,-6+o-lift,w,t)
      }
      box(foot-3,-4-lift,8,4,ink);box(foot-2,-4-lift,5,2,p.d)
      box(foot-2,-5-lift,4,1,p.o)
    }
  }
  stamp(c,['  xxxxxxxxx ',' xssbbswwwsx',' xbbvvbsssbx',' xvddvvbbvvx','  xggggoygx ','  xdddvvoox ','  xxxxxxxxx '],-6,-15,p)
  const arm=Math.round(Math.cos(frame*Math.PI/4)*4)
  box(6+arm,-13,5,5,ink);box(7+arm,-12,3,2,p.b)
  stamp(c,[' xxxxx ','xwsbsbx','xsbbvvx','xbvvvdx',' xdddx ','  xxx  '],-9-arm,-14,p)
  stamp(c,['  xxxxxxxxxxx ',' xrwwrrrrrrprx','xrrrpprrrpppx ',' xppppmmmmxx  ','  xxxxxxxx    '],-7,-18,p)
  stamp(c,helmet,-7,-30,p)
  stamp(c,['    xxxxxxxxxx ','  xxrrwwrrrpppx',' xrrppppxxrrppx','xrrpxxxx  xgogx','xppx       xxx ','xpx            ','xx             '],-14,-35,p)
  c.restore()
}
const icons={
 sword:['              xxxx','             xwwsx','            xwwsbx','           xwwsbx','          xwwsbx','         xwwsbx','        xwwsbx','    xx xwwsbx','   xygxwwsbx','    xogxsbx','     xygxx','    xpxogx','   xrrxxygx','  xrrx  xox',' xyox    x',' xgx','  x'],
 heart:['   xxxx   xxxx','  xwwrrx xrrrrx',' xwwrrrrxrrrrrpx',' xwrrrrrrrrrrrpx',' xrrrrrrrrrrrrpx',' xrrrrrrrrrrrppx','  xrrrrrrrrrppx','   xrrrrrrrppx','    xrrrrrppx','     xrrrppx','      xrppx','       xpx','        x'],
 bolt:['         xxxx','        xyygx','       xyygx','      xyygx','     xyygx','    xyyggxxxxxx','   xyygggggggox','  xgggggggggox','  xooooggggox','   xxxxgggox','      xggox','     xggox','    xggox','   xgox','   xox','   xx'],
 gem:['        x','       xwx','      xwtsx','     xwttsbx','    xwtttbbbx','   xwttttbbbbx','  xwtttttbbbbbx',' xtttttttbbbbbbx','  xsbbbbbbvvvvx','   xsbbbbbvvvx','    xsbbbbvvx','     xsbbbvx','      xsbbx','       xbx','        x'],
 chest:['    xxxxxxxxxxxxxxxxxxxx','  xxyyyggggggggggggggggyxx',' xyogoyrrrrrrrrrrrrogyogogx','xyggygppppppppppppppyggyggox','xgogyrrrrrrrrrrrrrrrgyogygox','xgogyrrrrrrrrrrrrrrrgyogygox','xgogypmmmmmmmmmmmmmpgyogygox','xggggggggggggggggggggggggggx','xooogoooggyyyyyyyggooogoogox','xxxxxxxxxgyggggggyxxxxxxxxxx','xgooyppppgygxxxggygpppygogox','xgogyrrrrgygxxxggygprrygogox','xgogyppppgyggxgggygpppygogox','xgogyrrrrxoggggggoxrrrygogox','xgogypppppxxxxxxxxppppygogox','xgogyrrrrrrrrrrrrrrprrygogox','xggygggggggggggggggggggyggox','xoooooooooooooooooooooooooox',' xxxxxxxxxxxxxxxxxxxxxxxxxx']
}
export function pixel(cvs,type,skin=0){
  const c=cvs.getContext('2d'),{box,line,disk}=tools(c)
  if(type==='avatar'){
    cvs.width=30;cvs.height=30
    knight(c,14,39,0,skin,true)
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
      [[26,9],[26,15],[26,23],[23,28],[28,32],[15,14],[17,3]]
    ][+type]
    const suit=['#ff614f','#36db9c','#ffbe38','#9b83ff'][type]
    const dark=['#af3449','#138d78','#d07829','#6b4bd3'][type]
    const flesh='#ffbe85'
    function limb(a,b,w,t){
      for(const [d,color] of [[2,ink],[0,t]])line(a[0]-(w+d)/2,a[1]-(w+d)/2,b[0]-(w+d)/2,b[1]-(w+d)/2,w+d,color)
    }
    const offset=(a,d)=>[a[0]+d,a[1]]
    const mirror=a=>[52-a[0],a[1]]
    box(5,32,44,2,'#0e1020')
    if(+type===3){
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

function landscape(w,h,zone){
  const bg=document.createElement('canvas')
  bg.width=w; bg.height=h
  const c=bg.getContext('2d'),{box,disk,line}=tools(c),rnd=random(537)
  const grad=c.createLinearGradient(0,0,0,h*.73)
  const skies=[['#392982','#8b55cb','#fa77a0','#ffc378'],['#173471','#387dbf','#67c6eb','#ffdb95'],['#131544','#343d9f','#7965cb','#f19eac']]
  skies[zone%3].forEach((t,i)=>grad.addColorStop([0,.36,.69,1][i],t))
  box(0,0,w,h,grad)
  for(let i=0;i<80;i++){
    const x=rnd()*w,y=rnd()*h*.41
    box(x,y,1,1,'#ffeedea6')
    if(i%11===1){box(x-1,y,3,1,'#fff0c4');box(x,y-1,1,3,'#fff0c4')}
  }
  const sx=Math.floor(w*.56),sy=Math.floor(h*.51)
  for(let i=41;i>16;i-=4)disk(sx,sy,i,'#ffc67211')
  disk(sx,sy,15,'#fff1ae')
  for(let j=0;j<32;j++){
    const x=rnd()*w,y=Math.floor(8+rnd()*h*.51),len=rnd()*36+7
    if(Math.abs(x-sx)<26&&y>sy-20)continue
    for(let i=0;i<len;i++){
      let m=Math.floor(1.5+Math.sin(5*i/len)*1.4+Math.sin(11*i/len)+rnd()*.8)
      box(x+i,y-m,1,m+1,y<28?'#ae62c8':'#ff9da1')
    }
    box(x-4,y+1,len*.8,1,y<28?'#d679bd':'#ffbe99')
  }
  for(let i=0;i<4;i++)box(sx-20+i*4,sy+6+i*3,40-i*3,1,'#ffb890')
  for(let j=0;j<3;j++){
    let v=0
    for(let x=0;x<w;x++){
      v=.9*v+rnd()*2-1
      const y=Math.floor(h*(.49+j*.095)+Math.sin(x*.057+j*2)*7+Math.sin(x*.112+j*3)*3+v+Math.max(0,15-Math.abs(x-sx)*.43))
      box(x,y,1,h-y,['#ae548f','#784599','#503582'][j])
      if(j===0)box(x,y,1,1,'#d66894')
      if(j===2)box(x,y-rnd()*4,1,5,'#503582')
    }
  }
  // Cliff, keep and banners
  const cx=Math.floor(.795*w),cy=Math.floor(h*.54)
  for(let i=-35;i<53;i++){
    let y=cy+Math.floor(Math.max(0,Math.abs(i)-13)*.78+rnd()*3)
    box(cx+i,y,1,h-y,'#392b6d')
    if(i<0&&rnd()<.35)box(cx+i,y,1,5+rnd()*11,'#66408a')
  }
  function tower(dx,width,height,spire,flag){
    let x=cx+dx,y=cy-height
    box(x,y,width,height+5,'#302463')
    box(x,y,Math.ceil(width*.36),height+2,'#543279')
    box(x-1,y,width+2,2,'#271d56')
    if(spire){
      let tip=x+Math.floor(width/2)
      for(let j=0;j<spire;j++){
        let a=Math.floor((j/ spire)**1.5*(width/2+2))
        box(tip-a,y-spire+j,a*2+1,1,'#241d58')
        box(tip-a,y-spire+j,1,1,'#ad5086')
      }
      if(flag){
        box(tip,y-spire-7,1,8,'#37245f')
        box(tip+1,y-spire-7,5,3,'#ff586b');box(tip+5,y-spire-6,4,2,'#fa4565')
      }
    }else for(let j=0;j<=width;j+=3)box(x+j-1,y-2,2,2,'#302463')
    for(let j=3;j<height-1;j+=6)for(let k=2;k<width-1;k+=4)
      box(x+k,y+j,1,2,rnd()>.38?'#ffbf6a':'#211951')
  }
  tower(-12,7,22,10);tower(4,8,25,11,true);tower(-6,11,30,15,true)
  tower(-17,33,12,0);tower(-18,6,16,9,true);tower(13,7,18,8);tower(-4,9,16,0)
  disk(cx,cy-4,2,'#ffbd73');box(cx-2,cy-4,5,6,'#ffbd73')
  for(let j=0;j<3;j++){
    const y=h*(.77+.035*j)
    for(let x=-3;x<w+10;x+=3+Math.floor(rnd()*5)){
      let a=(4+rnd()*12)+Math.max(0,1-Math.min(x,w-x)/(w*.25))*rnd()*39
      tree(c,x,y,a,['#432775','#2c215c','#19183e'][j])
    }
  }
  for(const [x,a] of [[3,89],[18,63],[w-1,78],[w-17,47],[-6,105]])tree(c,x,h*.84,a,'#111333')
  for(let x=0;x<w;x+=3)disk(x,Math.floor(h*.84),Math.floor(4+rnd()*6),'#131632')
  return bg
}
function tree(c,x,y,a,color){
  const {box}=tools(c)
  box(x-1,y-a,2,a,color)
  for(let i=0;i<a*.87;i++){
    const len=Math.floor((i*.19+1)*(.48+(i%Math.ceil(a*.145))/(a*.24)))
    box(x-len,y-a+i,len*2+1,2,color)
    if(i%4===0)box(x-len-1,y-a+i+2,len*2+3,1,color)
  }
}
function terrain(width){
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=40
  const {box}=tools(canvas.getContext('2d')),r=random(13)
  box(0,10,width,30,'#221731')
  for(let x=0;x<width;x+=3){
    box(x,12+r()*5,2+r()*6,2+r()*6,'#40213f')
    box(x,12,3,2+r()*5,'#723149')
    box(x,9,3,2+r()*4,'#175454')
    box(x,9,3,1+r()*2,'#2fb478')
    box(x,8,3,1+r()*2,'#9dea64')
    if(r()<.7)box(x,5+r()*3,1,4,'#4fc875')
    if(r()<.17){
      box(x,4,1,4,'#238169');box(x-1,3,3,2,r()<.5?'#ff6a90':'#ffc856');box(x,2,1,2,'#fff098')
    }
  }
  return canvas
}
export function animate(canvas,state){
  const c=canvas.getContext('2d')
  let bg,ground,oldZone,clock=0,prev=0
  function draw(t){
    requestAnimationFrame(draw)
    if(t-prev<46||!canvas.offsetWidth||document.hidden||document.querySelector('#workout[open]'))return
    if(!state.paused)clock+=Math.min(90,t-prev)
    prev=t
    const w=Math.round(128*canvas.clientWidth/canvas.clientHeight),h=128
    if(!bg||w!==canvas.width||oldZone!==state.zone){
      canvas.width=w;canvas.height=h
      oldZone=state.zone;bg=landscape(w,h,state.zone);ground=terrain(w)
    }
    c.drawImage(bg,0,0)
    const {box,disk}=tools(c)
    const scroll=Math.floor(clock*.039)%w
    c.drawImage(ground,-scroll,97);c.drawImage(ground,w-scroll,97)
    const x=Math.floor(w*.31)
    for(let i=0;i<23;i++){
      let a=(i*113+w-(clock*.009)%w)%w,b=63+Math.sin(i*9+clock*.002)*16+i%25
      box(a,b,1,1,'#ffdc76');box(a-1,b-1,3,3,'#ffdb5522')
    }
    for(let i=0;i<5;i++){
      let a=(clock*.028+i*12)%28
      box(x-9-a,103-(i%3)*a*.16,3-a/10,1,'#fff4ad99')
    }
    box(x-14,105,28,2,'#1519319c')
    knight(c,x,105,Math.floor(clock/92)%8,state.skin)
    // Floating wisp, illuminated by training mana
    const u=x-32,v=76+Math.floor(2*Math.sin(clock/280))
    disk(u,v,6,'#89fbff21');disk(u,v,3,'#44e5f7');disk(u,v,2,'#edffff')
    box(u-6,v-3,3,2,'#77c6fa');box(u+3,v-3,3,2,'#77c6fa')
    if(state.burst>t){
      for(let i=0;i<12;i++){
        const d=(state.burst-t)/650
        box(x+Math.sin(i*2.7)*31*(1-d),90+Math.cos(i*2.7)*25*(1-d),2,2,'#fff293')
      }
    }
  }
  requestAnimationFrame(draw)
}
