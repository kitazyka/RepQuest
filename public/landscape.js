import {tools} from './art.js'
const ink='#273047',cream='#fff0bb',brown='#884739',steel='#648198'
export const colors=['#ed5c49','#497bdf','#da8b31','#9961d4','#1fb3a7','#e65d98']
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
// Each workshop has its own silhouette and foreground tools, including in
// the small build palette. Origin is the centre of its ground shadow.
function workshop(g,x,y,k,l){
  const {box,disk,line}=g
  const shade='#442e37',wood='#955039',pine='#dd8b44',lit='#ffcb70',iron='#8ca9ba'
  const beam=(u,v,w,h)=>{box(x+u,y+v,w,h,shade);box(x+u+1,y+v,w-2,h-1,wood);box(x+u+1,y+v,w-2,1,pine)}
  function log(u,v){
    box(x+u-6,y+v-3,8,7,shade);box(x+u-5,y+v-2,6,5,wood);box(x+u-5,y+v-2,6,1,pine)
    disk(x+u,y+v,3,shade);disk(x+u,y+v,2,lit);box(x+u-1,y+v-1,2,2,wood)
  }
  disk(x,y,4,'#20314b73',4)
  if(k===16){
    for(const [dx,dy,w] of [[-8,-10,8],[-1,-16,10],[9,-11,7]]){
      disk(x+dx,y+dy,w,ink)
      disk(x+dx,y+dy-1,w-1,'#53627d')
      disk(x+dx-2,y+dy-3,w-3,iron)
      box(x+dx-4,y+dy-w+1,6,2,'#d7e5df')
    }
    box(x-9,y-14,19,15,'#201e33')
    for(const u of [-10,7])beam(u,-16,5,17)
    beam(-13,-18,27,5)
    for(const u of [-8,8])box(x+u,y-16,2,2,lit)
    for(let i=0;i<4;i++)box(x-4-i,y-7+i*3,9+2*i,2,wood)
    for(const d of [-1,1])line(x+d*2,y-9,x+d*6,y+3,1,iron)
    box(x-9,y-10,3,6,shade);box(x-9,y-10,3,4,'#ffb127');box(x-8,y-10,1,3,cream)
    for(const [u,v] of [[-13,0],[12,-2],[9,1]]){
      disk(x+u,y+v,3,ink);disk(x+u,y+v-1,2,iron);box(x+u-1,y+v-3,2,1,cream)
    }
  }else if(k===4){
    // Sloping roof over an open saw shed, feed rail, circular blade and log pile.
    box(x-13,y-17,25,17,shade)
    for(let i=0;i<5;i++)box(x-12+5*i,y-15,4,13,i%2?wood:'#b76539')
    box(x-9,y-14,14,12,ink)
    beam(-13,-17,4,18);beam(6,-14,4,15)
    for(let j=0;j<6;j++){
      const left=x-8-j,top=y-26+j*2
      box(left-1,top,25+j,4,ink);box(left,top+1,23+j,2,j%2?'#307071':'#41968a')
      box(left,top+1,4,2,'#71c6a0')
      box(left+8+(j%3)*3,top+2,5,1,'#78b891')
    }
    beam(-15,-15,31,3)
    for(const d of [-1,1])line(x-2+d*5,y-12,x-2+d*9,y-8,2,pine)
    disk(x-2,y-6,7,ink);disk(x-2,y-6,6,'#dbe6e4')
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5
      box(x-3+Math.round(6*Math.cos(a)),y-7+Math.round(6*Math.sin(a)),2,2,'#edefda')
    }
    disk(x-2,y-6,4,iron);disk(x-2,y-6,2,ink);box(x-3,y-7,2,2,lit)
    beam(-15,-4,25,5);box(x-14,y-4,17,1,cream)
    log(8,0);log(14,0);log(11,-5)
  }else{
    box(x+4,y-30,8,28,ink);box(x+5,y-29,6,25,'#934942')
    for(let j=0;j<5;j++)box(x+5+j%2*2,y-28+j*3,4,2,'#e38957')
    box(x+3,y-31,10,4,ink);box(x+4,y-30,8,2,iron)
    box(x-14,y-15,28,17,ink);box(x-13,y-13,26,13,'#6a5660')
    roof(g,x-4,y-26,12,'#477b9a')
    beam(-15,-14,30,3)
    disk(x-5,y-6,6,ink);box(x-11,y-6,13,6,ink)
    disk(x-5,y-5,4,'#e34529');disk(x-5,y-4,3,'#ffb12f')
    box(x-6,y-7,2,5,'#fff789')
    box(x+4,y-4,8,6,shade);box(x+3,y-8,12,4,ink);box(x+1,y-9,15,2,'#bcdde5')
    line(x+6,y-8,x+13,y-19,2,pine);line(x+9,y-21,x+16,y-16,4,ink);line(x+9,y-22,x+16,y-17,2,iron)
  }
  if(l>1)for(let j=0;j<l;j++)box(x-7+4*j,y+2,3,2,'#ffe36f')
}
function watchtower(g,x,y,l,color){
  const {box,line,disk}=g,h=2*(l-1)
  disk(x,y,4,'#253a4a66',3)
  box(x-9,y-14-h,19,15+h,ink);box(x-7,y-14-h,15,13+h,'#ad8273')
  for(let j=0;j<3+l;j++)for(let d=0;d<3;d++){
    const u=x-7+d*5
    box(u,y-3-j*3,4,2,d===2?'#b89987':j%2?'#f4d296':'#ffebc5')
  }
  box(x-2,y-7,5,8,ink);box(x,y-6,2,4,'#ffca56')
  y-=h
  box(x-11,y-22,23,11,ink);box(x-10,y-21,21,8,'#56353d')
  for(const u of [-9,7])box(x+u,y-20,3,8,'#e9ad5d')
  for(const d of [-1,1])line(x+d*4,y-19,x+d*2,y-15,1,cream)
  box(x-12,y-13,25,4,ink);box(x-11,y-12,23,2,'#bb6643')
  roof(g,x,y-31,12,'#c94435')
  box(x-1,y-31,2,4,ink);box(x,y-31,9,3,color);box(x+1,y-31,5,1,'#ffcf68')
}
export function building(g,x,y,k,l,t,color){
  const {box,disk,line}=g
  if(k===4||k===16||k===17)return workshop(g,x,y,k,l)
  if(k===20){
    disk(x,y,4,'#243a4b66',4)
    box(x-13,y-17,27,19,ink);box(x-11,y-15,23,15,'#ffe1a0')
    box(x+6,y-27,5,13,ink);box(x+7,y-26,3,9,'#b65545')
    for(const u of [-10,-4,4,10])box(x+u,y-15,2,16,brown)
    for(const u of [-8,6]){
      box(x+u,y-10,4,6,ink);box(x+u+1,y-9,2,4,'#f49a33')
    }
    box(x-3,y-8,7,9,ink);box(x-2,y-7,5,7,brown);box(x+1,y-5,1,2,cream)
    roof(g,x,y-29,15,'#d66839')
    box(x-14,y-14,29,2,'#953d2f')
    for(const d of [-1,1]){disk(x+d*12,y,3,'#43814b');box(x+d*12,y-2,2,2,'#ffabc1')}
    return
  }
  if(k===0)return watchtower(g,x,y,l,color)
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

  if(k===12){
    for(let i=-12;i<=12;i+=6){
      box(x+i-2,y-15,6,16,ink);box(x+i-1,y-16,4,16,brown);box(x+i,y-18,2,5,cream)
    }
    box(x-14,y-7,29,3,'#ec9a52');return
  }
  if(k===14){
    box(x-12,y-8,25,9,ink)
    for(let i=-10;i<=10;i+=5){box(x+i,y-10,3,8,steel);box(x+i+1,y-12,1,8,cream)}
    return
  }
  if(k===18||k===19){
    if(k===18){
      for(let j=0;j<16;j++)box(x-j,y-15+j,2*j+1,1,j%4?color:cream)
      box(x-3,y-6,7,8,ink)
    }else{
      disk(x,y-3,7,steel,2);disk(x,y-5,5,'#4cd5ef',2)
      line(x,y-16,x,y-4,3,cream)
      for(let j=-10;j<=10;j++)box(x+j,y-16+.1*j*j+Math.sin(t*.01+j),2,2,'#c9ffff')
    }
    return
  }
  if(k===13||k===15){
    const glow=k===13?'#89ffff':'#ffd34d'
    box(x-6,y-18,13,19,ink);box(x-4,y-15,9,14,steel)
    box(x-10,y-21,21,6,ink);box(x-8,y-19,17,3,brown)
    disk(x,y-24,9,glow+'55');disk(x,y-23,5,k===13?'#3273cf':'#f46128')
    line(x-3,y-21,x+1,y-28,3,glow);box(x+1,y-29,2,3,cream)
    return
  }
  const h=13+(l-1)*3
  box(x-9,y-h,19,h+1,ink);box(x-8,y-h+1,16,h-1,'#fac690')
  box(x+3,y-h+1,5,h-1,'#a56a58')
  box(x-4,y-8,6,8,ink);box(x-3,y-6,4,6,brown);box(x-2,y-5,1,2,cream)
  box(x+4,y-9,2,4,cream)
  if(k===9){
    box(x+5,y-23,4,11,brown);roof(g,x,y-24,12,'#34758a')
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+t*.0015
      line(x-1,y-15,x+Math.cos(a)*13,y-15+Math.sin(a)*13,3,cream)
      disk(x,y-14,2,brown)
    }
  }else{
    const hue=['#e3583e','#66f3fc','#34385b','#c891ff'][k]||'#7cb7f7'
    box(x-11,y-h-3,23,5,ink);box(x-10,y-h-2,21,3,steel)
    if(k===2){
      disk(x,y-h-7,6,ink);line(x,y-h-8,x-10,y-h-12,5,'#4c5569');box(x-12,y-h-13,4,7,ink)
    }else{
      disk(x,y-h-9,8,hue+'55');disk(x,y-h-9,5,ink)
      disk(x,y-h-10,4,hue);box(x-2,y-h-12,2,3,'white')
      if(k===10){line(x-8,y-h-5,x+6,y-h-15,2,cream);disk(x+7,y-h-15,2,'#fff')}
    }
  }
  if(k<=4)for(let i=0;i<l;i++)box(x-6+i*4,y-2,3,2,'#ffe598')
}
