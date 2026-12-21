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
  if(k===16){
    for(const [u,v] of [[-7,0],[6,-1],[0,-8]]){
      disk(x+u,y+v-4,7,ink);disk(x+u,y+v-5,6,steel);box(x+u-3,y+v-9,5,2,'#bfddeb')
    }
    line(x-7,y-4,x+7,y-22,3,brown);line(x+1,y-23,x+11,y-15,3,cream)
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
  box(x-9,y-h,19,h+1,ink);box(x-8,y-h+1,16,h-1,k===4?'#cc7950':'#fac690')
  box(x+3,y-h+1,5,h-1,'#a56a58')
  box(x-4,y-8,6,8,ink);box(x-3,y-6,4,6,brown);box(x-2,y-5,1,2,cream)
  box(x+4,y-9,2,4,cream)
  if(k===4||k===9||k===17){
    box(x+5,y-23,4,11,brown);roof(g,x,y-24,12,k===4?'#c35135':'#34758a')
    if(k===17){box(x-9,y-12,9,7,ink);box(x-7,y-10,5,4,"#ff9b37");box(x+6,y-29,3,7,ink)}else if(k===4){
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
