import {tools,knight} from './art.js'
import {sprite,wild} from './actors.js'
import {equipment} from './battle.js'
import {road,spots,coverage,along,kindOf,rank} from './realm.js'
const ink='#273047',cream='#fff0bb',brown='#884739',steel='#648198'
export const colors=['#ed5c49','#497bdf','#da8b31','#9961d4','#1fb3a7','#e65d98']
const zones=[
 ['#2584a8','#47b9ba','#86c553','#69ac53','#528c49'],
 ['#356694','#5796b6','#f6b956','#dc9847','#af693f'],
 ['#456ca1','#68b1ce','#e2f5ee','#bfdbed','#82b2c8'],
 ['#514689','#8270bc','#d49bd8','#b380c7','#865fa2'],
 ['#237da5','#5bcabe','#ffcf81','#ecaa67','#bc7155'],
 ['#283368','#544e92','#7182be','#5964a3','#424a82']]
const X=i=>30+36*(i%7),Y=i=>41+29*Math.floor(i/7)
const pos=({x,y})=>[30+x*36,41+y*29]
export function cell(x,y){
  const u=Math.floor((x-12)/36),v=Math.floor((y-26)/29)
  return u>=0&&u<7&&v>=0&&v<6?v*7+u:-1
}
function roof(g,x,y,w,color){
  const {box}=g
  for(let i=0;i<w;i++){
    box(x-i-1,y+i,i*2+3,2,ink)
    box(x-i,y+i,i*2+1,1,color)
    if(i>2)box(x+1,y+i,i-1,1,'#481c4c48')
    if(i%3===1)box(x-i+1,y+i,2,1,cream)
  }
}
function banner(g,x,y,t,color){
  g.box(x,y,1,12,ink);g.box(x-1,y-1,3,2,cream)
  for(let j=1;j<=10;j++)g.box(x+j,y+1+Math.round(Math.sin(j*.55-t/180)),1,j>7?11-j:5,color)
  g.box(x+3,y+2,2,2,cream)
}
function castle(g,x,y,n,t,color){
  const {box,disk}=g
  const size=Math.min(6,Math.floor(n/5))
  disk(x,y,6,'#28394a66',3.3)
  for(const d of [0,-1,1]){
    const a=x+d*12,w=d?6:9,h=d?15+size:23+size*2
    box(a-w,y-h,w*2+1,h+1,ink);box(a-w+1,y-h,w*2-1,h-1,'#dbbb8d')
    box(a+1,y-h,w-2,h-1,'#a07871');box(a-w+1,y-6,w*2-1,2,'#ac8169')
    for(let i=0;i<h-4;i+=5)box(a-w+2+i%4,y-h+2+i,3,2,cream)
    box(a-1,y-h+3,3,5,ink);box(a,y-h+4,1,3,'#ffb255')
    roof(g,a,y-h-w,w+2,color)
    if(!d||size>1)banner(g,a,y-h-w-10,t,color)
    if(size>=1)box(a-w,y-h+1,w*2,2,'#ffd56d')
  }
  disk(x,y-7,5,ink);box(x-5,y-7,11,8,ink);box(x-3,y-7,7,7,brown)
  for(let i=-3;i<4;i+=3)box(x+i,y-7,1,7,'#e99847')
  if(size>=3)for(const d of [-1,1])banner(g,x+d*16,y-14,t,'#ffd45b')
}
export function building(g,x,y,k,l,t,color){
  const {box,disk,line}=g
  disk(x,y,4,'#29334955',3)
  if(k===5||k===6||k===11){
    box(x-2,y-14,5,15,brown);box(x-1,y-11,2,10,'#ed9963')
    if(k===6){
      for(const h of [0,6,12]){
        for(let i=0;i<10;i++){
          const a=Math.round(i*.95-h*.22)
          if(a>=0){box(x-a,y-16-h+i,a*2+1,2,'#205655');box(x-a,y-16-h+i,a+1,1,h?'#449958':'#307a51')}
        }
      }
    }else{
      for(const [a,b] of [[-6,0],[6,-1],[0,-7]]){
        disk(x+a,y-12+b,8,k===5?'#ae4777':'#aa5934')
        disk(x+a-1,y-15+b,6,k===5?'#fb8c9f':'#ffb231')
        box(x+a-4,y-18+b,5,2,k===5?'#ffeac9':'#fff496')
      }
    }
    return
  }
  if(k===7){
    disk(x,y-3,8,'#518471',1.8);disk(x,y-4,7,'#3f9bc1',1.8)
    box(x-7,y-7,10,1,cream);disk(x+6,y-2,2,'#a8e570',1.8)
    box(x-4+Math.sin(t/600)*5,y-3,4,2,'#ffbc4c');return
  }
  if(k===8){banner(g,x-4,y-21,t,color);box(x-4,y-10,1,10,ink);return}
  const h=13+(l-1)*3
  box(x-9,y-h,19,h+1,ink);box(x-8,y-h+1,16,h-1,k===4?'#cc7950':'#fac690')
  box(x+3,y-h+1,5,h-1,'#a56a58')
  box(x-4,y-8,6,8,ink);box(x-3,y-6,4,6,brown);box(x-2,y-5,1,2,cream)
  box(x+4,y-9,2,4,cream)
  if(k===4||k===9){
    box(x+5,y-23,4,11,brown);roof(g,x,y-24,12,k===4?'#c35135':'#34758a')
    if(k===4){
      for(let j=0;j<3;j++){
        disk(x+8+j*2,y-23-(Math.floor(t/110)+j*5)%14,2,'#fffada99')
        disk(x+7+j*3,y-1,2,brown);disk(x+7+j*3,y-1,1,cream)
      }
    }else for(let i=0;i<4;i++){
      const a=i*Math.PI/2+t*.0015
      line(x-1,y-15,x+Math.cos(a)*13,y-15+Math.sin(a)*13,3,cream)
      disk(x,y-14,2,brown)
    }
  }else{
    const hue=['#e3583e','#66f3fc','#34385b','#c891ff'][k]||'#7cb7f7'
    box(x-11,y-h-3,23,5,ink);box(x-10,y-h-2,21,3,steel)
    if(k===0)roof(g,x,y-h-13,11,hue)
    else if(k===2){
      disk(x,y-h-7,6,ink);line(x,y-h-8,x-10,y-h-12,5,'#4c5569');box(x-12,y-h-13,4,7,ink)
    }else{
      disk(x,y-h-9,8,hue+'55');disk(x,y-h-9,5,ink)
      disk(x,y-h-10,4,hue);box(x-2,y-h-12,2,3,'white')
      if(k===10){line(x-8,y-h-5,x+6,y-h-15,2,cream);disk(x+7,y-h-15,2,'#fff')}
    }
  }
  if(k<=4)for(let i=0;i<l;i++)box(x-6+i*4,y-2,3,2,'#ffe598')
}
function terrain(canvas,n){
  const c=document.createElement('canvas')
  c.width=canvas.width;c.height=canvas.height
  const g=tools(c.getContext('2d')),{box,disk}=g
  const [sea,surf,grass,shade,deep]=zones[n]
  box(0,0,276,220,sea)
  function land(y,d,col){
    box(11-d,24+y-d,254+2*d,177+2*d,col);box(7-d,32+y-d,262+2*d,161+2*d,col)
  }
  land(7,5,surf);land(8,2,ink);land(7,1,brown);land(4,1,'#da915b')
  land(1,1,deep);land(0,0,shade)
  for(let i=0;i<42;i++){
    const x=X(i),y=Y(i)
    disk(x,y-2,13,grass,1.35)
    box(x-17,y-11,34,20,grass)
    for(let j=0;j<9;j++){
      const a=x-14+((i*37+j*13)%28),b=y-13+((i*73+j*9)%23)
      box(a,b,2,2,shade);box(a+1,b-1,1,1,j===2?cream:shade)
    }
  }
  for(const [w,col] of [[19,deep],[17,'#d49158'],[14,'#f4cb82']]){
    let a=-6,b=Y(7)
    for(const i of road){
      const x=X(i),y=Y(i)
      box(Math.min(x,a)-w/2,Math.min(y,b)-w/2,Math.abs(x-a)+w,Math.abs(y-b)+w,col)
      a=x;b=y
    }
  }
  for(const i of road)for(let j=0;j<6;j++){
    const x=X(i)-6+(j*7+i)%13,y=Y(i)-6+(i*3+j*5)%12
    box(x,y,4,2,j%2?'#e7b16b':'#ffe19b')
  }
  for(let j=0;j<17;j++)box(0,62+j,11,1,j%3?brown:'#e99860')
  for(const i of spots){
    const x=X(i)-14+i%3*13,y=Y(i)+5-i%5
    for(let j=0;j<3;j++){
      box(x+j*3,y+j%2,1,3,deep);box(x+j*3-1,y+j%2,3,1,j%2?'#ff8b67':cream)
    }
  }
  return c
}
export function painter(canvas){
  const c=canvas.getContext('2d'),g=tools(c),{box,line,disk}=g
  let bg,zone=-1
  return (r,p,t,f,select=false)=>{
    const z=Math.floor(r.won/5)%6,color=colors[r.flag]
    if(z!==zone){bg=terrain(canvas,z);zone=z}
    c.drawImage(bg,0,0)
    for(let i=0;i<42;i++)box((i*67+t*.009)%276,(i%2?206:4)+(i*47)%14,5+i%8,1,'#a2edee88')
    const boat=Math.round((t*.012)%320)-25
    box(boat,213,17,2,ink);box(boat+2,215,13,2,brown)
    box(boat+8,201,1,13,ink)
    for(let h=0;h<9;h++){box(boat+9,203+h,1+h,1,cream);box(boat+6-h*.65,204+h,1+h*.65,1,color)}
    for(let i=0;i<3;i++){
      const x=268-((t*.016+i*11)%316),y=8+Math.sin(t*.002+i)*4
      line(x-3,y,x,y+2,1,cream);line(x,y+2,x+3,y,1,cream)
    }
    for(const i of spots){
      const n=r.map[i],x=X(i),y=Y(i)
      if(n)building(g,x,y+5,kindOf(n),rank(n),t,color)
      else if(select){
        box(x-15,y-12,31,25,'#17344099');box(x-6,y-1,13,3,cream);box(x-1,y-6,3,13,cream)
      }
    }
    castle(g,X(41),Y(41)+5,r.won,t,color)
    if(select){
      const cover=new Map()
      r.map.forEach((v,i)=>{
        if(!v||kindOf(v)>=4)return
        for(const pos of coverage(i,kindOf(v),rank(v)))cover.set(pos,1+(cover.get(pos)||0))
      })
      for(const [pos,count] of cover){
        disk(X(pos),Y(pos),4,ink);disk(X(pos),Y(pos),3,'#40dba9')
        if(count>1)disk(X(pos),Y(pos),2,cream)
      }
    }
    const gear=equipment(p)
    function hero(x,y,walk,face=1){
      c.save();c.translate(Math.round(x),Math.round(y));c.scale(face*.59,.59)
      knight(c,0,0,Math.floor(t/115)%8,p.skin,false,gear,0,walk)
      c.restore()
    }
    for(let i=0;i<4;i++)if(r.crew&(1<<i)){
      const j=[0,17,33,27][i]
      const x=X(j)-10,y=Y(j)+9
      c.save();c.translate(x,y);c.scale(.49,.49)
      knight(c,0,0,Math.floor(t/166)%8,i+1,false,{look:{hero:[0,2,3,7][i]}},0,false)
      c.restore()
    }
    if(r.ally){banner(g,X(32)-13,Y(32)-7,t,'#86efff');hero(X(32)-8,Y(32)+10,false,-1)}
    if(!f){
      const d=(t/850)%34,a=d<17?17-d:d-17,[x,y]=along(a)
      hero(30+36*x,46+29*y,true,(along(Math.min(17,a+.1))[0]<x)!==(d<17)?-1:1)
      return
    }
    hero(X(41)-15,Y(41)+6,false,-1)
    for(const m of f.enemies){
      if(!m.hp||m.at>f.t)continue
      const [x,y]=pos(m),b=m.type===3,h=b?34:22
      disk(x,y,2,'#23203566',3)
      sprite('march',c,x,y+2,ctx=>{ctx.scale(m.d<7||m.d>13?-1:1,1);wild(tools(ctx),{kind:[0,1,0,2][m.type]},z%3,t)},b ? .85:.6)
      if(m.type===2){box(x-6,y-13,12,5,ink);box(x-5,y-12,10,3,'#b1bdd4')}
      box(x-8,y-h,16,3,ink);box(x-7,y-h+1,14*m.hp/m.max,1,m.slow?'#87ffff':'#ff6c5a')
    }
    for(const s of f.shots){
      const [x,y]=pos(s.u),[a,b]=pos(s)
      const col=[cream,'#9bffff','#ff8844','#f39aff'][s.u.k]
      line(x,y-15,a,b-6,1,col);disk(a,b-6,s.life,col+'bb')
    }
  }
}
