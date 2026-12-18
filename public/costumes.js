import {sprite} from './actors.js'
import {cast} from './starlight.js'
const ink='#120f2c',white='#fffae5',gold='#ffd370'
export function costume(look){
  const hero=cast[look?.hero]
  if(!hero||hero.kind)return
  const [light,shade,hair]=[[hero.light,hero.shade,hero.hair],['#acf4f9','#4178b5','#e8f4ff'],['#ffb998','#983c77','#432355']][look.dye||0]
  return {light,shade,hair,id:hero.id}
}
// Shoulder pieces and trailing effects distinguish matching dye sets.
export function regalia({box,line,disk},{id,light,shade},frame){
  const y=-13+Math.round(Math.sin(frame*.78))
  if(id===0||id===3){
    for(let i=0;i<3;i++){
      const x=-12-i*3
      line(-7,-9,x,-21+i,2,ink);line(-7,-10,x,-21+i,1,gold)
      box(x-1,-23+i,3,4,i===1?white:light)
    }
  }else if(id===1){
    for(let j=0;j<14;j++){
      const x=-10-j,h=y+3-Math.floor(j*j*.05),r=Math.floor(3*Math.sin(j/4))+2
      box(x,h-r,1,2*r+1,ink);box(x,h-r+1,1,2*r-1,j<9?light:white)
    }
  }else if(id===2||id===5||id===7||id===10){
    for(let i=0;i<8;i++){
      box(-6-i*.43,-11+i,13+i,1,ink);box(-5-i*.43,-11+i,11+i,1,i===6?gold:shade)
      box(1+i*.5,-11+i,2,1,light)
    }
    if(id===5){
      box(-10,-16,6,4,gold);box(-9,-16,5,2,white)
      for(const x of [-9,-7,-5])box(x,-13,1,3,gold)
    }else{
      disk(15,y-4,4,ink);disk(15,y-4,3,shade);disk(14,y-5,2,light)
      box(14,y-7,1,5,white);box(12,y-5,5,1,white)
    }
  }else if(id===11||id===6){
    for(let i=0;i<12;i++){
      const h=y-Math.floor(i*.86)
      box(-10-i,h,1,10-i%5,ink);box(-10-i,h+1,1,7-i%5,shade);box(-10-i,h,1,1,light)
    }
  }else{
    disk(-8,-11,6,ink);disk(-8,-11,5,id===9?gold:light);disk(-8,-11,4,shade)
    box(-10,-12,5,2,light);box(-9,-14,2,6,light);box(-9,-12,2,2,white)
  }
}
export function mask({box,disk,line},style,helm,frame){
  const {light,shade,hair,id}=style
  const jewel=helm?.color||gold,skin=['#ffc18a','#de906f','#ffd5a7','#b66a55'][id%4]
  // Face framed by two locks of hair. Different headpieces retain the helmet gem.
  const blush=['#e78a72','#bf6259','#ff9e80','#884455'][id%4]
  // Rounded jaw, side-swept fringe, contrasting iris and individual hair tufts.
  for(let n=0;n<17;n++){
    const r=[4,7,9,10,10,10,10,10,10,10,10,9,9,8,7,5,3][n]
    box(1-r,n-32,r*2,1,ink)
    if(n&&n<16)box(2-r,n-32,r*2-2,1,n>13?blush:n<6?hair:skin)
  }
  box(-7,-28,3,11,hair);box(8,-28,2,6,hair)
  for(let i=0;i<5;i++){
    const x=-6+3*i,h=([6,4,3,2,4][i]+(id+i)%2)
    box(x,-29,3,h+1,blush);box(x,-29,3,h,hair)
    if(i<3)box(x,-30,2,1,'#ffffff77')
  }
  for(const x of [-3,4]){
    box(x,-23,4,1,ink)
    if(frame===7){box(x,-21,3,1,ink);continue}
    box(x,-22,3,4,ink);box(x+1,-20,2,2,shade);box(x+2,-19,1,1,light)
    box(x,-22,1,1,white);box(x,-18,2,1,blush)
  }
  box(1,-18,2,1,'#a75567');box(-7,-22,2,2,jewel)
  if([0,2,5,7,8,10].includes(id)){
    box(-10,-25,4,13,ink);box(-9,-25,3,11,hair);box(-9,-17,4,2,light)
    box(-11,-15,4,5,hair);box(-9,-25,1,7,white+'80')
  }
  if(id===0||id===7){
    for(let i=0;i<8;i++){box(-12+i,-19-i,2,4,ink);box(-11+i,-18-i,1,3,skin)}
    for(let i=0;i<4;i++){box(-11+i*3,-28-i*2,5,3,shade);box(-10+i*3,-29-i*2,3,2,light)}
    if(id===7)for(const d of [-1,1]){
      line(d*6,-27,d*11,-36,3,ink);line(d*6,-28,d*11,-35,2,gold)
      box(d*11,-35,4,2,light);box(d*8,-37,2,5,light)
    }
  }
  if(id===1||id===6||id===11){
    for(const d of [-1,1])for(let n=0;n<9;n++){
      const x=d*(6+Math.floor(n/2)),w=5-Math.floor(n/2)
      box(x-w/2-1,-29-n,w+2,3,ink);box(x-w/2,-29-n,w,2,id===11?gold:id===1?'#ffb969':light)
      if(n<5)box(x-1,-29-n,2,2,shade)
    }
    if(id!==1){box(-6,-20,15,5,ink);box(-3,-20,10,2,shade);box(1,-18,3,2,light)}
    if(id===6){box(-6,-27,15,5,white);box(-5,-24,14,3,white);for(const x of [-3,4])box(x,-24,4,2,'#b52f55')}
  }
  if(id===2||id===5){
    for(let n=0;n<10;n++){
      const w=id===2?10-n:8+(n<5?2:0)
      const x=-w-(id===2?Math.floor(n*n/12):0)
      box(x-1,-28-n,2*w+3,2,ink);box(x,-28-n,2*w+1,1,n===2?gold:n<5?shade:light)
    }
    box(-13,-29,27,3,ink);box(-12,-29,25,2,light)
    if(id===2){disk(-8,-37,2,gold);box(-9,-38,2,1,white)}
    else{box(0,-35,3,6,white);box(-2,-33,7,2,white)}
  }
  if(id===3||id===8){
    box(-9,-29,20,5,ink);box(-7,-30,16,5,light);box(-6,-29,12,2,white)
    for(let n=0;n<4;n++){box(-8-n*2,-28-n*2,6,3,ink);box(-8-n*2,-29-n*2,5,2,id===8?light:shade)}
    if(id===3){box(-6,-23,16,6,shade);box(-4,-22,13,2,ink);box(0,-22,7,1,light)}
    else for(const [x,y] of [[-8,-27],[-4,-30],[-10,-23]]){disk(x,y,3,'#ec5193');disk(x,y,2,light);box(x,y,1,1,gold)}
  }
  if(id===4){
    for(const d of [-1,1]){disk(8*d,-28,5,ink);disk(8*d,-28,4,hair);box(8*d-2,-30,4,2,light)}
    box(-7,-30,15,3,gold);box(-3,-31,9,1,white)
  }
  if(id===9||id===10){
    if(id===9){
      for(const x of [-8,-1,6]){box(x,-36,5,9,ink);box(x+1,-35,3,8,gold);box(x+1,-35,1,5,white)}
      box(-8,-30,19,4,gold);box(-8,-27,19,1,shade)
    }else{
      disk(0,-35,3,light,4);disk(0,-35,2,ink,5);box(-7,-29,16,2,light)
      for(const d of [-1,1])for(let n=0;n<3;n++)line(8*d,-22-n*2,13*d,-24-n*3,2,white)
    }
  }
  if(id>=24){
    const n=id-24
    box(-9,-29,21,3,ink);box(-8,-29,19,2,shade)
    if(n===0){box(-10,-34,18,5,light);box(-10,-30,23,2,shade);box(-5,-33,6,3,gold)}
    if(n===1)for(const x of [-3,6]){disk(x,-29,4,ink);disk(x,-29,3,light);box(x,-31,2,2,white)}
    if(n===2){box(-7,-35,17,6,white);box(0,-35,2,6,shade);box(-2,-33,6,2,shade)}
    if(n===3){for(let j=0;j<5;j++)box(-8-j,-29-j,19+j,1,light);box(-2,-34,7,5,gold)}
    if(n>=4)for(const d of [-1,1])for(let j=0;j<3;j++){
      const x=1+d*(5+3*j),y=-30-j*3
      disk(x,y,3,shade);disk(x,y,2,n===4?light:gold);box(x,y-2,1,2,white)
    }
  }
  if(id>=9&&id<12||id>=28){
    for(let n=0;n<3;n++){
      const x=-15-n*3,y=-17-((frame*2+n*5)%14)
      box(x-1,y,3,1,light);box(x,y-1,1,3,white)
    }
  }
  if(helm||id>7){disk(2,-27,2,jewel);box(2,-28,1,1,white)}
}
export function petArt(c,tools,id,x,y,time=0,scale=1){
  const it=cast[id]
  if(!it?.kind)return
  sprite('pet',c,x,y+Math.sin(time*.006)*1.5,ctx=>paintPet(ctx,tools,it,id,time),scale)
}
function paintPet(c,tools,it,id,time){
  const {box,disk,line}=tools(c),a=it.light,b=it.shade,n=id-12
  const wing=Math.round(Math.sin(time*.013)*3)
  function ball(x,y,r,colour){
    disk(x,y,r,ink);disk(x,y,r-1,b);disk(x,y-1,r-2,colour)
    if(r>4)box(x-r+3,y-r+2,3,1,white)
  }
  function eyes(y=-7){for(const x of [-3,2]){box(x,y,2,3,ink);box(x,y,1,1,white)}}
  if(id>=30){
    if(id===35)for(let i=0;i<8;i++)disk(Math.cos(i*.785)*8,-8+Math.sin(i*.785)*8,3,b)
    if(id===30||id===34)for(const d of [-1,1]){
      line(d*3,-11,d*6,-18,4,ink);line(d*3,-11,d*6,-17,2,a)
      if(id===34)line(d*5,-14,d*9,-16,2,gold)
    }
    if(id===33){disk(-8,-6,4,b);disk(-9,-10,3,a);disk(6,-16,2,white)}
    if(id===32){disk(0,-14,4,b);disk(0,-14,2,ink);box(-7,-14,15,3,b)}
    if(id===31){box(-9,-13,19,13,ink);box(-8,-12,17,11,a);for(const d of [-1,1])line(d*8,-12,0,-6,1,b)}
    else ball(0,-7,8,a)
    eyes(-9);box(-1,-5,2,1,b)
    if(id===32)box(-5,-2,11,2,b)
  }else if(n===0||n===2){
    for(let i=0;i<4;i++)ball(i*4-6,-3,3,b)
    ball(0,-7,7,a);box(-4,-11,4,2,white);eyes()
    if(!n){line(0,-14,0,-18,2,b);box(-4,-19,5,3,a);box(2,-20,4,3,a)}
    else{ball(-8,-12,2,a);ball(5,-16,2,a);box(0,-5,1,1,ink)}
  }else if(n===1){
    for(const d of [-1,1])box(d*3-2,-4,5,4,ink)
    box(-5,-12,10,9,ink);box(-4,-12,8,8,white)
    disk(0,-11,6,ink,1.55);disk(0,-12,5,a,1.6);box(-4,-14,3,2,white);box(2,-12,3,2,white)
    box(-4,-9,8,5,white);eyes(-8);box(-4,-3,3,2,b);box(2,-3,3,2,b)
  }else if(n===3){
    ball(6,-8,5,b);line(-4,-6,-10,-12,3,ink);box(-10,-12,3,2,a);ball(0,-6,7,a)
    box(-5,-14,11,2,gold);box(-1,-16,3,2,gold);eyes(-8)
  }else if(n===4){
    for(let i=0;i<5;i++)line(-2,-7,-11+i*3,-8-i%2*4,4,b)
    ball(0,-6,6,a);box(5,-6,3,2,ink);eyes();ball(-4,-12,4,'#ff6163');box(-4,-18,3,2,'#91df73')
  }else if(n===5){
    box(-9,-14,18,14,ink);box(-8,-13,16,11,b);box(-7,-12,14,2,gold);box(-8,-10,16,7,ink)
    for(let x=-6;x<8;x+=4)box(x,-10,2,2,white)
    disk(0,-6,3,white);box(-1,-7,2,3,ink)
  }else if(n===10){
    for(const d of [-1,1])line(-6,-7,-10,-9+4*d,3,a)
    disk(1,-7,7,ink,1.3);disk(1,-8,6,b,1.3);box(-3,-6,11,3,a);box(4,-10,2,2,white)
    box(1,-19,1,5,white);box(-2,-19,7,1,a);disk(2,-18,2,white)
  }else{
    for(const d of [-1,1]){
      if(n!==7){
        line(4*d,-8,10*d,-12+wing,3,ink);line(4*d,-8,10*d,-12+wing,2,a)
        line(5*d,-5,9*d,-10+wing,2,n===8?white:b)
      }else ball(-6,-6,5,a)
      line(d*3,-11,d*6,-17,3,ink);line(d*3,-11,d*6,-16,2,n===9?gold:a)
    }
    ball(0,-8,7,b);disk(0,-10,5,a)
    if(n===11){for(const d of [-1,1]){disk(3*d,-10,3,white);disk(3*d,-10,1,ink)}box(-1,-8,2,2,gold)}
    else{eyes(-11);box(-2,-7,4,2,n===9?gold:white)}
    if(n===8){box(-4,-5,9,1,ink);box(-3,-3,7,1,gold)}
    if(n===6){box(-3,-7,1,2,white);box(2,-7,1,2,white)}
    if(n===11)for(const x of [-3,0,3])box(x,-5,1,2,white)
    if(n===9)box(-1,-16,2,4,gold)
    if(n===7)box(-4,-6,8,3,white)
  }
}
