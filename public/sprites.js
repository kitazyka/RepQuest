import {tools} from './art.js'
import {collections,pets,stations} from './market.js'

const ink='#160f2f',gold='#ffd362',ivory='#fff4bf',brown='#ac562e',rose='#ff7089'
export function familiar(c,id,x,y,t){
  const tone=pets[id][3],{box,disk,line}=tools(c)
  c.save()
  c.translate(Math.round(x),Math.round(y))
  disk(0,0,2,'#170e2980',4)
  const jump=Math.round(Math.abs(Math.sin(t/340))*(id===1?4:2))
  c.translate(0,-jump-(id===3?4:0))
  const dark=['#bd592b','#6d8bc8','#2b8c5e','#653c97','#1a746d','#b53b44'][id]
  if(id===0){line(-4,-5,-11,-7,3,ink);line(-11,-6,-12,-12,3,ink);line(-11,-6,-12,-11,2,tone)}
  disk(0,-6,6,ink,1.15);disk(0,-6,5,dark,1.15)
  for(const d of [-1,1]){
    box(d*4-2,-3,4,3,ink);box(d*4-1,-3,3,2,tone)
    if(id===1){box(d*4-2,-21,5,11,ink);box(d*4-1,-20,3,10,tone);box(d*4,-18,1,6,rose)}
    if([0,3,5].includes(id))for(let i=0;i<5;i++){
      box(d*6-1-i,-17+i,2+i*2,2,ink)
      box(d*6-i,-16+i,1+i*2,1,id===5?gold:tone)
    }
    if(id===5||id===3)for(let i=0;i<5;i++){
      line(d*6,-8,d*(11-i),-11+i*2-jump,2,ink)
      line(d*6,-7,d*(11-i),-10+i*2-jump,1,tone)
    }
  }
  if(id===4){
    disk(-3,-8,6,ink,1.25);disk(-3,-8,5,'#4e955c',1.25)
    for(let i=0;i<3;i++)box(-8+i*4,-10+i%2*4,3,3,'#b7e572')
    c.translate(5,3);c.scale(.7,.7)
  }
  disk(0,-10,6,ink,1.25);disk(0,-10,5,tone,1.35)
  box(-4,-8,9,3,ivory)
  for(const d of [-1,1]){
    const h=id===2?-14:-11
    if(id===2||id===3){disk(d*4,h,4,ink);disk(d*4,h,3,ivory)}
    box(d*4-1,h-1,2,3,ink);box(d*4-1,h-1,1,1,'white')
    box(d*5-1,-8,2,1,rose)
  }
  box(-1,-9,3,1,id===3?gold:ink)
  if(id===5)box(-1,-16,3,3,gold)
  c.restore()
}

export function workstation(c,id,x,y,t){
  const {box,disk,line}=tools(c),tone=stations[id][3]
  c.save();c.translate(x,y)
  const rect=(x,y,w,h,t)=>{box(x-1,y-1,w+2,h+2,ink);box(x,y,w,h,t)}
  disk(0,0,2,'#190e2966',5)
  if(id===0){
    for(let i=0;i<3;i++)disk(-6+i*6,-3,2+i%2,'#ff9545')
    disk(0,-10,8,ink,1.35);disk(0,-10,7,'#4e4876',1.35)
    rect(-10,-16,21,3,'#888cb3');box(-8,-16,17,2,tone)
    for(let i=0;i<4;i++){const dy=(Math.floor(t/150)+3*i)%9;disk(-6+(i*7)%14,-16-dy,1,tone)}
    box(-7,-12,2,5,'#abb8df')
  }else if(id===1){
    rect(-10,-20,21,19,'#664577');rect(-8,-18,17,15,'#352844')
    disk(0,-11,6,ink);disk(0,-11,5,gold);disk(0,-11,3,brown)
    for(const d of [-1,1])line(-3*d,-14,3*d,-8,2,ivory)
    box(0,-11,2,2,gold)
  }else if(id===2){
    for(const d of [-1,1])line(0,-13,d*7,-2,2,brown)
    line(-8,-11,8,-20,7,ink);line(-7,-11,8,-20,5,tone)
    line(5,-20,8,-14,3,gold);line(9,-22,12,-16,2,ivory)
    box(-10,-22,1,5,ivory);box(-12,-20,5,1,ivory)
  }else if(id===3){
    rect(-7,-6,15,5,brown);rect(-4,-12,9,7,'#6671ac')
    for(let i=0;i<6;i++)box(-12+i,-16+i,23-2*i,1,tone)
    box(-12,-16,23,2,ivory);line(1,-12,7,-21,2,brown);line(4,-24,11,-20,4,ink);line(4,-24,11,-20,2,'#9b95c1')
  }else if(id===4){
    for(let i=0;i<5;i++)rect(-5-i,-19+i*4,11+i*2,3,i%2?gold:'#ed8e2e')
    disk(0,-6,3,ink)
    for(const d of [-1,1]){const v=-16+Math.round(Math.sin(t/270+d)*3);box(d*11-1,v-2,3,2,ivory);box(d*11-2,v,5,2,gold);box(d*11,v,1,2,ink)}
  }else{
    rect(-9,-5,19,4,'#63529c');rect(-6,-9,13,4,'#998adb')
    for(let i=-6;i<=6;i++)box(-6+Math.abs(i),-17+i+Math.round(Math.sin(t/300)),13-2*Math.abs(i),1,i<0?ivory:tone)
    box(-1,-19,3,5,'#ae488e');box(-9,-15,2,2,gold);box(9,-21,2,2,ivory)
  }
  c.restore()
}
export function souvenir(canvas,tab,id){
  canvas.width=canvas.height=32
  const c=canvas.getContext('2d'),{box,line,disk}=tools(c)
  const item=collections[tab].goods[id],color=item[3]
  disk(16,16,15,ink);disk(16,16,14,color+'30')
  if(tab===1)return familiar(c,id,16,27,340)
  if(tab===2)return workstation(c,id,16,28,0)
  if(tab===3){
    for(let y=0;y<4;y++)for(let x=0;x<3;x++)box(6+x*7,6+y*5,6,4,y>2?item[6]:item[4+(x+y)%2])
    line(8,24,21,11,3,gold);line(15,9,24,17,5,ink);line(15,9,24,17,3,color)
    return
  }
  for(const d of [-1,1]){
    line(16,15,16+d*8,5,2,gold)
    for(let i=0;i<4;i++)box(16+d*i*2,15-i*3,2,2,ivory)
  }
  const shapes=[
    [' xx xx ','xxxxxxx','xxxxxxx',' xxxxx ','  xxx  ','   x   '],
    ['xxxxxxx','xxxxxx ',' xxxxx ',' xxxx  ',' xxx   ',' xx    ',' x     '],
    ['     xx','   xxxx',' xxxxx ','xxxx   ','xxxxx  ','xx     '],
    ['   x   ',' x x x ','  xxx  ','xxxxxxx','  xxx  ',' x x x ','   x   '],
    ['xxxxxxx',' xxxxx ','  xxx  ','   x   ','  xxx  ',' xxxxx ','xxxxxxx'],
    ['    xxx','  xxxx ',' xxxxxx','xxxxx  ','xxxx   ','xx     ','x      ']
  ]
  disk(16,20,10,ink)
  shapes[id].forEach((row,y)=>[...row].forEach((v,x)=>{if(v==='x')box(10+x*2,14+y*2,2,2,x+y<4?ivory:color)}))
}
