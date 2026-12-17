import {knight,tools} from './art.js'
import {equipment} from './battle.js'
const ink='#150f29',gold='#ffd46b',peach='#fff1bc'
const paints=[
 ['#732d3d','#cb5d3f','#ffae62'],
 ['#12384a','#198179','#6fef9d'],
 ['#27306c','#536ae3','#83e7ff'],
 ['#600f43','#c22e5e','#ffbd4f']
]
export function wood(c,x,y,w,h){
  const {box}=tools(c)
  box(x-1,y-1,w+2,h+2,ink);box(x,y,w,h,'#663343');box(x,y,w,1,'#da8562')
  box(x,y+1,w,1,'#a35244');box(x+1,y+h-1,w-2,1,'#3a1a34')
  if(w>12)for(const d of [2,w-4])box(x+d,y+2,2,2,'#411937')
}
export function glow(c,x,y,r,t){
  const {disk}=tools(c)
  disk(x,y,r,t+'19');disk(x,y,r*.6|0,t+'28');disk(x,y,r*.32|0,t+'44')
}
export function windowView(c,v,t){
  const {box,disk,line}=tools(c)
  const [a,b,d]=[['#3a2a82','#f99482','#ffe49a'],['#117999','#7bdec3','#ffe583'],['#111441','#504cb8','#b9f4ff'],['#771760','#ff7352','#fff590']][v]
  c.save()
  c.beginPath();c.rect(68,10,52,48);c.clip()
  for(let i=0;i<10;i++){box(68,10+i*5,52,5,a);c.globalAlpha=i/10;box(68,10+i*5,52,5,b);c.globalAlpha=1}
  for(let j=0;j<20;j++)box(68+j*23%52,10+j*19%29,1,1,d)
  const x=103+v
  glow(c,x,28,15,d);disk(x,28,8,d)
  if(v===2)disk(x+3,25,7,'#24235c')
  for(let i=0;i<3;i++)for(let j=68;j<120;j++){
    const y=40+i*6+Math.round(4*Math.sin(j/6+i*3)+Math.sin(j*.6))
    box(j,y,1,20,['#784378','#493b79','#25234f'][i])
  }
  if(v===3){
    for(let i=0;i<3;i++){
      const y=i===1?29:36
      box(75+6*i,y,7,23,ink);line(75+6*i,y,78+6*i,y-6,1,ink)
      box(77+6*i,y+2,2,4,gold)
    }
  }else for(let i=0;i<8;i++){
    const x=68+(i*11)%56
    line(x,57,x,42+i,2,ink)
    for(let n=0;n<6;n++)box(x-n,42+i+n*2,2*n+2,2,ink)
  }
  for(let i=0;i<5;i++)box(66+(i*19+Math.floor(t/700))%56,22+i*4,9,1,'#ffffff60')
  c.restore()
  wood(c,65,56,58,5)
  for(const x of [65,92,119])wood(c,x,10,4,46)
  wood(c,66,34,56,3)
  wood(c,64,7,60,4)
}
export function furnishing(c,id,t){
  const {box,disk,line}=tools(c),v=id%4
  const [dark,mid,light]=paints[v],z=Math.floor(id/4)
  if(z===0){
    const y=74-v*3
    for(const x of [17,35])wood(c,x,88,3,14)
    if(v===3)for(const x of [16,25,34]){line(x,y+4,x,y-5,3,gold);disk(x+1,y-6,2,gold)}
    wood(c,15,y,21,19+v*3)
    box(18,y+2,15,15+v*3,dark);box(19,y+3,13,12+v*3,mid)
    for(let i=0;i<v+1;i++)box(21+i*3,y+6+i%2*4,2,2,light)
    wood(c,14,89,25,5);box(15,86,23,4,mid);box(16,86,21,1,light)
    if(v>0)for(const x of [13,36])wood(c,x,81,4,10)
  }else if(z===1){
    for(const x of [28,59])wood(c,x,75,5,16)
    wood(c,25,76,41,7);wood(c,23,72,46,5)
    box(39,73,17,8,mid);box(40,80,15,1,light)
    if(v===0){disk(34,68,4,peach);box(32,64,6,6,'#cb7648');box(33,65,2,3,peach)}
    if(v===1){line(33,70,42,60,3,ink);line(33,70,42,60,1,light);line(38,59,44,65,3,'#cccfe6')}
    if(v===2)for(const x of [34,44,60]){box(x-1,62,3,6,peach);disk(x,68,4,ink);disk(x,68,3,x===44?'#ff6794':light);box(x-1,67,2,1,'white')}
    if(v===3){box(33,68,18,4,peach);line(53,70,61,57,2,light);box(57,60,5,4,peach)}
  }else if(z===2){
    wood(c,129,54,39,23)
    box(132,57,33,12,dark);box(134,58,29,10,mid)
    for(const x of [123,168])wood(c,x,73,6,17)
    wood(c,122,70,51,14)
    box(123,68,49,10,mid);box(123,76,49,3,dark)
    for(const x of [133,149]){box(x-1,64,16,6,ink);box(x,62,14,7,'#ffded3');box(x,62,13,3,peach)}
    for(let x=127;x<171;x+=6)box(x,71,2,v+1,light)
    if(v===3){for(const x of [129,165])wood(c,x,35,3,30);wood(c,126,33,45,4);box(130,38,38,5,mid);box(130,42,38,1,gold)}
  }else if(z===3){
    disk(96,96,12,ink,3.8);disk(96,96,11,light,4);disk(96,96,10,dark,4.2);disk(96,96,8,mid,4.7)
    for(let i=-3;i<=3;i++){
      const x=96+i*10
      line(x-4,96,x,93,1,light);line(x,93,x+4,96,1,light)
      line(x-4,96,x,99,1,dark);line(x,99,x+4,96,1,dark)
    }
  }else if(z===4){
    wood(c,21,21,33,28)
    box(23,23,29,24,dark)
    if(v===0){box(24,24,27,22,'#ecc183');for(let j=0;j<22;j++)box(35+Math.sin(j*.3)*4,24+j,2,1,'#6789a4');line(41,32,46,37,2,mid);line(41,37,46,32,2,mid)}
    if(v===1){line(36,25,45,35,2,gold);line(45,35,36,44,2,gold);line(36,25,36,44,1,'white');box(28,35,20,1,light)}
    if(v===2){disk(37,34,10,light);disk(37,34,8,mid);box(36,29,3,12,peach);box(32,33,11,3,peach)}
    if(v===3)for(const d of [-1,1]){line(36-8*d,25,36+8*d,42,3,'#d7eaff');line(38+8*d,35,38+d,42,2,gold)}
  }else if(z===5){
    const y=31+Math.round(Math.sin(t*.002))
    line(144,8,144,y,2,ink)
    glow(c,145,y,20+Math.floor(Math.sin(t*.004)*2),light)
    disk(145,y,8,ink);disk(145,y,6,mid);disk(145,y,4,light)
    box(143,y-3,3,6,peach);box(138,y-7,14,2,gold)
    if(v!==2)box(139,y+6,12,2,gold)
    if(v===1)for(let i=0;i<8;i++)box(145+12*Math.sin(i+t*.002),y+9*Math.cos(i*3+t*.002),2,2,light)
    if(v===3)for(const x of [133,155]){box(x,y,3,9,gold);disk(x+1,y-1,3,peach)}
  }else if(z===6){
    wood(c,151,94,15,10);box(152,96,13,7,mid);box(149,93,19,3,light)
    line(158,90,158,73,3,'#205755')
    for(let i=0;i<7;i++){
      const x=159+Math.round(Math.cos(i*2.7)*10),y=76+i*2
      line(x,y,158,92,2,'#259969');disk(x,y,3+v%2,i%2?'#158268':'#83d653',1.45)
      if(v>=2){disk(x,y,3,light);box(x-1,y-1,2,2,peach)}
    }
  }else windowView(c,v,t)
}
function room(c,house,t){
  const {box,line,disk}=tools(c)
  box(0,0,188,112,ink)
  for(let i=0;i<9;i++){
    for(let j=-1;j<11;j++){
      const x=j*19+9*(i%2),y=i*8
      box(x,y,18,7,['#473552','#503959','#584057'][(j+i+3)%3]);box(x+1,y,16,1,'#ffffff12')
    }
  }
  for(let j=0;j<6;j++){
    const y=68+8*j
    for(let i=-1;i<6;i++){
      const x=i*45+18*(j%2)
      box(x,y,44,7,['#8d4b48','#764048','#66374a'][(j+i+3)%3])
      box(x,y,44,1,'#cf7761');box(x+4,y+3,18,1,'#4d293c66');box(x+40,y+3,2,2,'#4d293c')
    }
  }
  wood(c,1,63,186,5)
  for(const x of [4,56,125,179])wood(c,x,0,6,66)
  wood(c,0,1,188,7)
  for(const d of [1,-1])line(d===1?6:178,26,d===1?25:159,6,6,'#693349')
  windowView(c,house?.[7]==null?0:house[7]%4,t)
  for(const z of [4,5,3,2,1,0,6])if(house?.[z]!=null)furnishing(c,house[z],t)
  disk(95,94,3,'#1b112b99',5)
}
function mine(c,j,t){
  const {box,line,disk}=tools(c)
  const light=['#73efe6','#bc8bff','#ffbf44'][j.tier]
  box(0,0,188,112,'#161431')
  for(let n=0;n<150;n++){
    const x=n*79%188,y=n*59%112
    disk(x,y,6+n%5,'#2f2547',1.55);box(x-5,y-6,10,2,'#514169')
  }
  disk(114,65,52,ink)
  box(0,74,188,40,'#423253')
  for(let i=0;i<80;i++)box(i*71%188,75+i*17%37,3+i%11,2,i%2?'#71506a':'#312843')
  for(const x of [67,151])wood(c,x,14,10,69)
  wood(c,60,14,108,10)
  for(const x of [82,143]){line(x,24,x,34,2,ink);glow(c,x,38,16,gold);box(x-2,34,5,8,gold);box(x-1,36,3,5,peach)}
  for(const y of [76,81,89,100,111])wood(c,98-(y-74),y,31+2*(y-74),3)
  for(const d of [-1,1])line(113+d*10,74,113+d*44,112,3,'#a799c1')
  for(const [x,y] of [[26,44],[44,56],[17,72],[176,51],[169,85],[136,80]]){
    glow(c,x,y,15,light)
    for(let i=-1;i<2;i++){
      line(x,y+6,x+i*7,y-14+Math.abs(i)*7,5,light)
      line(x+1,y+1,x+1+i*7,y-12+Math.abs(i)*7,1,'white')
    }
  }
  const x=113+Math.floor(10*j.count/j.goal)
  for(const d of [-10,10]){disk(x+d,88,5,ink);disk(x+d,88,2,'#c7c0d8')}
  for(let i=0;i<Math.ceil(j.count/j.goal*13);i++)disk(x-12+(i*7)%23,63-i%4*2,4,light)
  wood(c,x-16,65,32,17);wood(c,x-19,61,38,5)
  for(const d of [-12,10])box(x+d,62,3,20,'#a398b7')
  for(let i=0;i<14;i++)box(12+i*99%158,75-(i*13+t/150)%54,1,2,light)
}
export function landscape(canvas,p,options={}){
  canvas.width=188;canvas.height=112
  const c=canvas.getContext('2d'),gear=equipment(p)
  const moving=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!options.paused
  function frame(){
    if(!canvas.isConnected||!canvas.closest('dialog[open]'))return
    const t=moving?performance.now():0
    if(options.job)mine(c,options.job,t)
    else room(c,options.house,t)
    knight(c,options.job?63:95,94,Math.floor(t/190)%8,p.skin,false,gear,0,false)
    if(moving)setTimeout(frame,145)
  }
  frame()
}
export function glyph(canvas,id,color){
  canvas.width=canvas.height=24
  const c=canvas.getContext('2d'),{box,line,disk}=tools(c)
  disk(12,12,11,ink)
  for(const d of [-1,1]){
    line(11,1,11+d*9,11,2,color);line(11+d*9,11,11,21,2,color)
  }
  disk(12,12,7,color+'35')
  for(let i=0;i<4;i++)for(const d of [-1,1]){
    const x=12+d*(i+1)
    box(x,7+(i*id+id*3)%10,1,3,color)
  }
  box(11,9,2,6,peach)
}
