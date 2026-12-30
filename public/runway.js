export const coats=['#09bd93','#5387fc','#b46ce5','#ff526a','#ffc02f']
export const places=['Лисья поляна','Бирюзовый перевал','Сливовая роща','Медовый луг']
const palettes=[
  ['#8adaff','#e1faff','#90d9d4','#52beb0','#26a385','#98de63','#67c881'],
  ['#9fcaff','#efffff','#9dcbe7','#60b6ce','#398fa0','#8fe1cf','#63c7c6'],
  ['#cabffc','#ffecec','#cbaddc','#ac91c7','#935c95','#f8c7d7','#dd8caa'],
  ['#ffd68a','#fff3c7','#edb693','#d89072','#967567','#ffde79','#e6af51']
]
export const region=p=>Math.floor(p.xp/300)%4
export const level=p=>Math.floor(p.xp/100)+1
export const power=p=>Math.floor(p.stats[0]+p.stats[1]*.6+p.stats[2]*.8+p.stats[3]*.4)+level(p)*3
export function landscape(canvas){
  const c=canvas.getContext('2d')
  const ink='#203249',cream='#fff0c8'
  function ellipse(x,y,w,h,fill,stroke,l=2){
    c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);paint(fill,stroke,l)
  }
  function paint(fill,stroke,l){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.stroke()}
  }
  function path(d,fill,stroke,l=2){
    c.beginPath();c.moveTo(d[0],d[1]);for(let i=2;i<d.length;i+=2)c.lineTo(d[i],d[i+1])
    if(fill)c.closePath();paint(fill,stroke,l)
  }
  function star(x,y,r,color){
    path([x-r,y,x-r*.26,y-r*.25,x,y-r*1.3,x+r*.23,y-r*.25,x+r,y,x+r*.23,y+r*.25,x,y+r*1.3,x-r*.25,y+r*.2],color)
  }
  function fox(t,col,attack,walking){
    const step=walking?Math.sin(t*14):.12
    c.save()
    c.translate(0,-Math.abs(step)*2)
    path([-4,-10,-20,-9,-33,-18,-38,-30,-24,-26,-13,-23],'#f77739',ink,2.4)
    path([-30,-17,-36,-28,-25,-25,-24,-20,-27,-20],cream)
    for(const d of [-1,1]){
      const x=d*(5+step*6)
      path([d*4,-12,x,-4,x+4,-3],null,ink,7)
      path([x,-4,x+4,-4],null,'#9b6151',3)
    }
    ellipse(0,-16,11,11,col,ink,2.8)
    path([-12,-14,10,-10,10,-7,-10,-9],ink)
    path([-9,-25,-27,-27+step*2,-41,-23,-34,-32,-21,-33+step,-7,-29],col,ink,2)
    ellipse(1,-23,14,5,col,ink)
    c.save()
    c.translate(attack*4,1)
    path([-16,-35,-16,-56,-3,-49,7,-48,19,-55,19,-36,23,-30,12,-23,-5,-23,-20,-30],'#ff8b38',ink,2.8)
    path([-13,-51,-6,-47,-13,-43, -13,-51],'#91402d')
    path([16,-51,11,-47,16,-44],'#91402d')
    path([-17,-31,-10,-36,-3,-35,7,-30,15,-36,20,-30,11,-24,-4,-24],cream)
    path([-16,-40,6,-44,17,-43],null,col,4)
    path([-7,-42,-4,-43,-5,-39],null,'#fff6b8',1.8)
    ellipse(2,-35,1.9,3.8,ink);ellipse(16,-36,1.5,3.2,ink)
    path([8,-31,13,-31,10,-28],ink)
    ellipse(-6,-31,3,1.3,'#ffb070')
    c.restore()
    c.save()
    c.translate(12+attack*9,-15)
    c.rotate(.53+attack*1.34+.1*step)
    path([-3,-6,-4,-24,0,-31,4,-24,3,-6],'#d7f6fe',ink,2)
    path([0,-7,0,-25,2,-23,2,-7],'#98caee')
    path([-6,-5,6,-5],null,ink,5);path([-5,-5,5,-5],null,'#ffc252',3)
    ellipse(0,0,4.6,4.6,'#ff9b50',ink)
    c.restore();c.restore()
  }
  function foe(t,kind,hit){
    c.save()
    c.scale(1-Math.sin(t*7)*.04,1+Math.sin(t*7)*.05-hit*.22)
    const col=['#986de1','#ff728c','#3fbecd'][kind]
    if(kind===1){
      path([-13,-18,-29,-29,-25,-10,-11,-6],col,ink)
      path([13,-18,29,-29,25,-10,11,-6],col,ink)
    }
    if(kind===2)path([-5,-30,-16,-44,-1,-39,1,-32,7,-44,16,-43,7,-29],'#6acf65',ink)
    ellipse(0,-16,20,17,hit>.6?'#fff':col,ink,2.6)
    ellipse(-2,-9,12,6,'#ffffff45')
    ellipse(7,-26,5,2,'#ffffff77')
    for(const d of [-1,1]){
      ellipse(-5+d*7,-17,2,4,ink)
      path([-5+d*4,-20,-5+d*10,-23],null,ink,2.6)
    }
    path([-8,-10,-5,-12,-2,-10],null,ink)
    c.restore()
  }
  let previous=0,clock=0
  return function frame(now,p,portrait=false){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const scale=Math.min(2,window.devicePixelRatio||1)
    const width=Math.round(w*scale),height=Math.round(h*scale)
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    if(!p.quiet)clock+=Math.min(65,now-previous)/1000*(1+Math.min(.4,Math.log2(1+power(p))*.035))
    previous=now
    const t=p.quiet?1.12:clock
    const H=150,W=H*w/h,S=height/H
    c.setTransform(S,0,0,S,0,0)
    c.lineJoin=c.lineCap='round'
    const zone=region(p),[sky,mist,far,mid,tree,grass,shade]=palettes[zone]
    const g=c.createLinearGradient(0,0,0,105)
    g.addColorStop(0,sky);g.addColorStop(1,mist);c.fillStyle=g;c.fillRect(0,0,W,H)
    ellipse(W*.75,42,29,29,'#ffffff47');ellipse(W*.75,42,20,20,'#fffad1')
    const wave=5,round=Math.floor(t/wave),u=t%wave
    // Each strike deals the hero's current power. Every third opponent has more health.
    const strong=round%3===2,hits=strong?4:3,strength=power(p)
    const targetHP=(3+3*(level(p)-1))*hits
    const damage=Math.max(1,Math.min(strength,targetHP))
    const landed=Math.max(0,Math.floor((u-2.1)*hits/2.2+.65))
    const hp=Math.max(0,targetHP-landed*damage)
    const death=2.1+(Math.ceil(targetHP/damage)-.65)*2.2/hits
    const resume=death+.2
    const pos=round*260+Math.min(1,u/2.1)*190+Math.max(0,u-resume)*70/(wave-resume)
    function repeat(period,rate,fn){
      const offset=pos*rate,lead=Math.floor(offset/period)
      for(let j=-1;j<W/period+2;j++)fn(period*j-offset%period,lead+j)
    }
    repeat(139,.026,(x,j)=>{
      const y=25+12*Math.sin(j*6.8+1)
      for(const [a,b,r] of [[0,0,11],[15,-4,14],[30,0,8],[42,2,5]])ellipse(x+a,y+b,r,r*.79,'#ffffffde')
      path([x-9,y+5,x+54,y+5],null,'#ffffffde',4)
    })
    repeat(117,.07,(x,j)=>{
      const y=45+13*Math.cos(j*2.7)
      path([x-97,107,x-15,y+9,x,y,x+12,y+6,x+86,107],far)
      path([x-32,y+22,x-15,y+9,x,y,x+12,y+6,x+32,y+21,x+13,y+15,x+5,y+18,x-7,y+13,x-10,y+18],'#ebfff9')
    })
    repeat(48,.17,(x,j)=>{
      const y=90+11*Math.sin(j*2)
      ellipse(x,y+21,59,39,mid)
      for(const k of [-22,0,16])path([x+k-12,y+8,x+k,y-20+k*.35,x+k+11,y+9],mid)
    })
    c.fillStyle=tree;c.fillRect(0,103,W,30)
    repeat(33,.32,(x,j)=>{
      const y=90+7*Math.cos(j)
      ellipse(x,y+18,24,17,tree);ellipse(x-9,y+20,14,12,tree)
    })
    repeat(197,.49,(x,j)=>{
      const y=45+18*Math.cos(j*1.7)
      path([x-6,117,x-2,y,x+3,y,x+8,117],'#476953')
      for(const [dx,dy,r] of [[-19,9,22],[16,8,24],[0,-9,29]]){
        ellipse(x+dx,y+dy,r,r*.96,tree);ellipse(x+dx-2,y+dy-6,r*.92,r*.8,shade)
        ellipse(x+dx-6,y+dy-12,r*.7,r*.55,grass)
      }
    })
    c.fillStyle=shade;c.fillRect(0,114,W,38)
    c.fillStyle=grass;c.fillRect(0,114,W,22)
    c.fillStyle='#ffdc95';c.fillRect(0,121,W,14)
    repeat(92,1,(x,j)=>{
      for(let k=0;k<4;k++){
        const a=x+k*23,y=127+Math.sin(k*54+j)*4
        path([a,y,a+7,y],null,'#efb56f',2.2)
        path([a,145,a-4,139,a+3,142,a+8,135,a+7,146],tree)
      }
      for(const [a,b] of [[0,117],[46,145]]){
        ellipse(x+a,b,4,3,'#fff8dd');ellipse(x+a,b-2,2,2,'#ffae43')
      }
    })
    const heroX=portrait?W*.5:W*.32,run=u<2.1||u>resume||portrait
    const strike=run?0:Math.pow(Math.max(0,Math.sin((u-2.1)*Math.PI*hits*2/2.2)),3)
    c.save();c.translate(heroX,129)
    ellipse(0,0,25,5,'#ad693e77')
    if(portrait)c.scale(1.6,1.6)
    fox(t,coats[p.coat]||coats[0],strike,run&&!portrait);c.restore()
    if(portrait)return
    const x=heroX+64+Math.max(0,1-u/2.1)*(W-heroX-58)+strike*4,y=128-Math.abs(Math.sin(t*5))*6
    if(hp>0){
      ellipse(x,129,20,4,'#ad693e66');c.save();c.translate(x,y)
      foe(t,(zone+round)%3,strike);c.restore()
      path([x-15,y-52,x+15,y-52],null,ink,5)
      path([x-14,y-52,x-14+28*hp/targetHP,y-52],null,'#ff7b71',3)
    }else if(u<death+.7){
      for(let k=0;k<8;k++)star(x+Math.cos(k*2.4)*(u-death)*70,107-Math.sin(k*2.4)*(u-death)*40-38*(u-death),(death+.7-u)*6,'#fffacb')
    }
    if(strike>.32&&u<death+.1){
      c.font='bold 14px system-ui';c.fillStyle=ink;c.fillText('−'+damage,x-10, y-60-strike*4)
      c.strokeStyle='#fff9cf';c.lineWidth=4;c.beginPath();c.arc(heroX+8,103,34,-1.2,.56);c.stroke()
      star(heroX+46,108,strike*12,'#fffdeb')
    }
  }
}
