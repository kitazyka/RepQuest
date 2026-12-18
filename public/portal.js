import {tools,knight} from './art.js'
import {petArt} from './costumes.js'
import {cast} from './starlight.js'
const ink='#100e2b',cream='#fffbd6',gold='#ffd379',blue='#6decff'
export const halos=['#77deff','#ce9bff','#ffdb71']
export function cameo(c,id,x,y,time=0,dye=0,zoom=1,skin=0){
  const it=cast[id]
  if(!it)return
  if(it.kind)return petArt(c,tools,id,x,y-3*zoom,time,1.65*zoom)
  c.save();c.translate(x,y);c.scale(zoom,zoom)
  knight(c,0,0,Math.floor(time/150)%8,skin,false,{look:{hero:id,dye}},0,false)
  c.restore()
}
export function flame(canvas,hot=false){
  const c=canvas.getContext('2d'),{box}=tools(c)
  const rows=[
    '       v       ','       vv      ','      vav     v','     vaaav    v','  v  vaagav  av','  vvaaaggavvaav','  vaaggggaaaav ',' vaaggggwggaav ','vaaggwggwwggav ','vaggwwwgwwwgaav','vaggwwwwwwwgaav','vaggwwwwwwwgaav',' vaagwwwwwgaav ','  vaagwwwgaav  ','   vvagggavv   ','     vvvvv     ']
  const palette=hot?{v:'#ee639c',a:'#ff925b',g:'#ffda56',w:cream}:{v:'#ea4350',a:'#ff762e',g:'#ffbc3c',w:cream}
  rows.forEach((s,y)=>[...s].forEach((v,x)=>{if(palette[v])box(x,y,1,1,palette[v])}))
}
function glint({box},x,y,size,color){
  box(x-size,y,size*2+1,1,color);box(x,y-size,1,size*2+1,color)
  if(size>2){box(x-1,y-1,3,3,color);box(x,y,1,1,cream)}
}
export function crystal(canvas){
  const {box,line,disk}=tools(canvas.getContext('2d'))
  disk(10,10,9,'#94ddff35')
  for(let i=0;i<9;i++){
    const w=1+Math.floor(i*.68)
    box(10-w,i+1,w,1,'#a2f9ff');box(10,i+1,w,1,'#6bc9ff')
    box(10-w,18-i,w,1,'#476ddf');box(10,18-i,w,1,'#8796ff')
  }
  line(10,1,4,9,1,cream);line(10,1,8,10,1,'white');line(8,10,10,18,1,'#63dcff')
  glint({box},16,5,3,cream)
}
function skyArt(pet){
  const board=document.createElement('canvas')
  board.width=192;board.height=98
  const c=board.getContext('2d'),{box,line,disk}=tools(c)
  const gradient=c.createLinearGradient(0,0,0,88)
  gradient.addColorStop(0,'#0e133b');gradient.addColorStop(.55,pet?'#116f8c':'#604aa4');gradient.addColorStop(1,pet?'#87ecc5':'#ffb481')
  c.fillStyle=gradient;c.fillRect(0,0,192,98)
  for(let i=0;i<144;i++)box((i*173)%192,i*i*7%61,1,1,i%4?'#bce3ff85':cream)
  for(let x=0;x<192;x++){
    const h=12+8*Math.sin(x*.057)+5*Math.cos(x*.17)
    box(x,h,1,11+Math.cos(x*.2)*9,pet?'#80ffdb19':'#a0b6ff22')
    box(x,h,1,2,'#9bfbff18')
  }
  disk(155,19,10,'#ffd7af22');disk(155,19,8,cream);disk(158,16,7,pet?'#20567b':'#3e387a')
  for(let i=0;i<12;i++){
    const x=(i*67+11)%192,y=40+(i*47)%30
    box(x-17,y,32,1,'#fffada44');box(x-6,y-2,16,2,'#ffe2e63d')
  }
  for(let n=0;n<3;n++)for(let x=0;x<192;x++){
    const h=55+n*10+8*Math.sin(n+x*.083)+3*Math.cos(.32*x+n)+Math.sin(n+x*.026)*6
    box(x,h,1,98-h,['#43367577','#242353aa','#19173c'][n])
  }
  for(const d of [-1,1]){
    for(let i=0;i<7;i++){
      const x=96+d*(55+i*7),y=55+i*11%21
      box(x-4,y,9,40,ink)
      for(let j=0;j<7;j++)box(x-Math.floor(j*.65),y-6+j,1+Math.floor(j*.65)*2,1,ink)
      for(let j=0;j<3;j++)box(x-1,y+3+5*j,1,2,(i+j)%3?'#ffc577':'#5d497c')
    }
    const x=96+d*51
    box(x-4,38,9,49,ink);box(x-3,38,2,47,'#5d5392');box(x-6,36,13,5,'#352f66')
    box(x-6,36,13,1,gold);box(x-2,43,5,1,gold);box(x,44,1,10,gold)
    disk(x,30,7,'#ffd17736');disk(x,31,4,gold);disk(x,32,2,cream);box(x-1,25,2,7,gold)
    for(let i=0;i<5;i++){
      const a=96+d*(62+i*7)
      box(a,75-i*2,8,30,ink);box(a,75-i*2,8,1,'#6a598a')
    }
  }
  for(let j=0;j<5;j++){
    const y=79+j*4,w=33+j*14
    box(96-w,y,w*2,4,ink);box(96-w,y,w*2,2,'#453b7a');box(96-w,y,w*2,1,j===0?cream:'#9484c1')
    box(96-w+4,y,6,1,gold);box(96+w-10,y,6,1,gold)
  }
  return board
}
function hoop(kit,t,r,segments,color,skip=0){
  const {line}=kit,step=Math.PI*2/segments
  for(let n=0;n<segments;n++){
    const a=t+step*n,b=a+step*(1-skip)
    line(96+Math.cos(a)*r,44+Math.sin(a)*r,96+Math.cos(b)*r,44+Math.sin(b)*r,1,color)
  }
}
export function portal(canvas,{kind,id,skin=0,dye=0,opening=false,still=false,finish}){
  const c=canvas.getContext('2d'),kit=tools(c),{box,disk,line}=kit
  const bg=skyArt(kind)
  const hue=halos[cast[id].stars-3]
  let start,prev=-100
  function frame(t){
    if(!canvas.isConnected||!canvas.closest('dialog[open]'))return
    if(!still)requestAnimationFrame(frame)
    if(t-prev<36)return
    start??=t;prev=t
    const age=still?1700:t-start,spin=age*.00043
    if(opening&&age>=1570&&finish){const done=finish;finish=null;done();if(!canvas.isConnected)return}
    const progress=opening?Math.min(1,age/1050):1,show=progress>=1
    const color=opening&&age<720?blue:hue
    c.drawImage(bg,0,0)
    disk(96,44,37,color+'2a');disk(96,44,32,'#100d3ec9');disk(96,44,24,color+'1d')
    const angle=spin*(show?1:6)
    hoop(kit,angle,35,48,color+'b5');hoop(kit,-angle,32,12,gold,.12)
    hoop(kit,-angle,29,6,color+'55');hoop(kit,-angle+Math.PI/6,29,6,color+'55')
    for(let i=0;i<8;i++){
      const a=angle+i*Math.PI/4,x=96+35*Math.cos(a),y=44+35*Math.sin(a)
      disk(x,y,2,ink);glint(kit,x,y,i%2?1:3,color)
    }
    for(let i=0;i<28;i++){
      const x=(i*79+age*.003)%191,y=82-(i*35+age*.011)%80
      glint(kit,x,y,Math.sin(i+age*.004)>.85?2:0,i%3?cream:color)
    }
    if(!show){
      for(let i=0;i<16;i++){
        const a=i*2.39+spin,r=(1-progress)*88+i%5
        line(96+r*Math.cos(a),44+r*Math.sin(a),96+(r+12)*Math.cos(a),44+(r+12)*Math.sin(a),1,i%3?color:cream)
      }
      disk(96,44,3+Math.floor(progress**5*28),color)
      glint(kit,96,44,Math.floor(6+progress*20),cream)
    }else{
      disk(96,78,2,color+'ac',10)
      const scale=opening?Math.min(1,(age-1010)/200):1
      cameo(c,id,96,76,age,dye,(kind?1.55:1.35)*scale,skin)
      if(opening&&age<1430){
        const q=(age-1050)/380
        c.globalAlpha=1-q
        for(let i=0;i<24;i++){
          const a=i*2.399,r=(22+i%5*11)*q
          glint(kit,96+r*Math.cos(a),44+r*Math.sin(a),2,color)
        }
        c.globalAlpha=(1-q)**4*.7;box(0,0,192,98,cream);c.globalAlpha=1
      }
    }
  }
  frame(performance.now())
}
