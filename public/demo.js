// Coordinate system in the demonstration frame: 240 × 174, floor at 154.
const add=([x,y],a,b)=>[x+a,y+b]
const along=([x,y],[a,b],u)=>[x+u*(a-x),y+u*(b-y)]
const ray=(p,r,angle)=>add(p,r*Math.sin(angle),r*Math.cos(angle))
function joint(a,b,r,s,side){
  const u=b[0]-a[0],v=b[1]-a[1],d=Math.max(.1,Math.hypot(u,v))
  const e=Math.min(d,(r*r-s*s+d*d)/(2*d)),h=side*Math.sqrt(Math.max(0,r*r-e*e))
  return add(a,(e*u-h*v)/d,(e*v+h*u)/d)
}
export function demo(canvas,id,time){
  const c=canvas.getContext('2d')
  if(canvas.width!==480){canvas.width=480;canvas.height=348}
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,240,174)
  c.lineCap=c.lineJoin='round'
  const ink='#203554',shoe='#f9ffff',skin='#fdac75',shirt='#08ae8e'
  function line(a,b,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
  function disc(p,r,col){c.fillStyle=col;c.beginPath();c.arc(...p,r,0,2*Math.PI);c.fill()}
  const seconds=time/1000,dur=id==='slow'?4.5:id==='pause'?4.8:id==='climb'?1.5:2.7
  const t=(seconds/dur)%1,alternate=Math.floor(seconds/dur)%2
  let u=(1-Math.cos(t*Math.PI*2))/2
  if(['chin','pause'].includes(id))u=Math.min(1,u*1.65)
  if(id==='slow')u=t<.72?t/.72:(1-t)/.28
  const breath=1.2*Math.sin(seconds*3)
  line([19,156],[221,156],3,'#9ccac6')
  line([54,154],[186,154],4,'#498b9640')
  let hip=[120,90],neck=[120,48],arms=[],legs=[],front=false
  const leg=(from,foot,s=-1)=>[from,joint(from,foot,29,30,s),foot]
  const arm=(from,hand,s=1)=>[from,joint(from,hand,22,22,s),hand]
  if(['push','knees','plank','climb','slow'].includes(id)){
    const knee=id==='knees',hold=id==='plank'
    const a=hold?.23+breath/200:id==='climb'?.39:knee?.595-.43*u:.43-.32*u
    const base=knee?[85,145]:[56,144],length=knee?30:59
    const at=l=>add(base,Math.cos(a)*l,-Math.sin(a)*l)
    hip=at(length);neck=at(length+45)
    const foot=knee?[58,132]:base
    const normal=[hip,knee?base:at(29),foot]
    const bent=[hip,ray(hip,29,-1.2+2.35*u),add(foot,60*u,-13*u)]
    legs=id==='climb'?(alternate?[normal,bent]:[bent,normal]):[normal]
    arms=[hold?[neck,[neck[0],147],[neck[0]+22,148]]:arm(neck,[knee?152:151,148],1)]
  }else if(['abs','bridge','single'].includes(id)){
    const bridge=id!=='abs',a=1.08*u
    hip=bridge?[111-u*5,144-25*u]:[116,143]
    neck=bridge?[70,142]:add(hip,-44*Math.cos(a),-44*Math.sin(a)-3)
    legs=[leg(hip,[153,147],-1)]
    if(id==='single')legs.push([hip,add(hip,26,-14),add(hip,52,-28)])
    arms=[bridge?[neck,[94,148],[116,148]]:[neck,add(neck,22*Math.sin(a)+5,-22*Math.cos(a)),along(neck,hip,.58)]]
  }else if(['squat','chair','chairHold','pause','lunge'].includes(id)){
    const sit=id==='chairHold',lunge=id==='lunge'
    if(id==='chair'){
      u=1-u
      line([70,122],[110,122],7,'#537290');line([70,80],[70,151],6,'#537290');line([106,124],[106,151],5,'#537290')
    }
    if(sit){line([83,30],[83,151],5,'#6795a5');u=.93+breath/100}
    hip=lunge?[120-7*u,89+22*u]:[121-24*u,89+24*u]
    neck=ray(hip,43,Math.PI-(sit?0:lunge?.12:.56*u))
    legs=[leg(hip,[123,147])]
    if(lunge)legs.unshift(leg(hip,[119-u*50,147-6*u]))
    arms=[[neck,add(neck,20,7),add(neck,41,7)]]
  }else if(['pull','chin','tuck'].includes(id)){
    line([74,20],[166,20],5,ink)
    const lift=id==='tuck'?0:u
    neck=[120,63-33*lift];hip=add(neck,0,41)
    front=id!=='tuck'
    if(front){
      for(const d of [-1,1]){
        arms.push(arm(add(neck,d*9,0),[120+21*d,20],d))
        legs.push([add(hip,5*d,0),add(hip,6*d,26),add(hip,5*d,43)])
      }
    }else{
      arms=[arm(neck,[122,20])]
      const k=ray(hip,25,1.88*u)
      legs=[[hip,k,ray(k,20,-.77+.3*u)]]
    }
  }else if(['calf','wall'].includes(id)){
    const wall=id==='wall'
    if(wall)line([166,24],[166,151],6,'#6895ab')
    const foot=wall?[97,147]:[120,147-9*u],a=wall?.247+.205*u:0
    hip=ray(foot,58,Math.PI-a);neck=ray(hip,43,Math.PI-a)
    legs=[[hip,along(hip,foot,.5),foot]]
    arms=[wall?arm(neck,[161,62]):[neck,add(neck,3,21),add(neck,5,43)]]
  }else{
    front=true
    const shift=id==='step'?16*(1-Math.cos(2*Math.PI*t)):0
    hip=[120+shift,90];neck=ray(hip,42,Math.PI+(id==='bend'?(alternate?1:-1)*.52*u:0))
    for(const d of [-1,1]){
      const lead=alternate?1:-1
      const top=add(neck,10*d,0),base=add(hip,6*d,0)
      const a=d*(id==='wings'?.15+u*1.45:id==='reach'?.17+u*2.7:.17)
      const elbow=ray(top,21,a)
      arms.push([top,elbow,id==='curls'?add(elbow,-d*11*Math.sin(2.6*u),21*Math.cos(2.85*u)):ray(elbow,22,a)])
      const stepping=id==='step'
      const stride=stepping?Math.sin(2*Math.PI*t):0
      const foot=[hip[0]+d*(12+12*Math.abs(stride)),147-6*Math.max(0,d*stride)]
      const k=along(base,foot,.5)
      const step=id==='march'&&d===lead?u:0
      legs.push([base,add(k,d*6*step,-24*step),add(foot,d*2*step,-23*step)])
    }
  }
  function drawLeg([h,k,f],side){
    line(h,k,13,ink);line(k,f,10,'#385780')
    line(h,along(h,k,.53),15,'#2e4773')
    const end=add(f,front?side*5:8,id==='calf'?4+9*u:3)
    line(f,end,9,ink);line(f,end,5,shoe)
  }
  legs.forEach((v,j)=>drawLeg(v,j?1:-1))
  const head=id==='bridge'||id==='single'?[53,141]:along(hip,neck,1.38)
  line(hip,neck,front?24:21,shirt)
  line(add(hip,-5,-1),add(hip,5,-1),front?14:12,ink)
  line(neck,head,9,skin)
  disc(head,12,ink)
  disc(add(head,front?0:3,2),10,skin)
  line(add(head,-8,-6),add(head,7,-8),9,ink)
  disc(add(head,front?4:8,1),1.6,ink)
  if(front)disc(add(head,-4,1),1.6,ink)
  line(add(head,-10,-4),add(head,10,-6),3,'#ff773f')
  for(const [a,b,d] of arms){
    line(a,b,10,'#ed9966');line(a,along(a,b,.45),12,'#117f76')
    line(b,d,8,skin);disc(d,4.7,skin)
  }
}
