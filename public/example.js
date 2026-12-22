import {Counter} from './engine.js'

// A side view for floor exercises and squats, a front view for the bar.
// These landmarks run through the same gate, without access to profile storage.
export function illustration(index,u,easy=false){
  const points=Array.from({length:33},()=>({visibility:0,x:0,y:0}))
  const put=(j,x,y)=>points[j]={x:x/400,y:y/250,visibility:1}
  if(index===0){
    put(11,298+12*u,96+79*u);put(13,298-51*u,155+33*u);put(15,298,214)
    put(23,197+7*u,140+51*u);put(25,126,176+27*u);put(27,48,212)
    if(easy){put(25,121,215);put(27,85,155)}
    put(0,333+12*u,92+80*u)
  }else if(index===1){
    const theta=.53*u
    const x=210-60*u,y=121+51*u
    put(11,x+76*Math.sin(theta),y-76*Math.cos(theta))
    put(0,x+97*Math.sin(theta),y-97*Math.cos(theta))
    put(23,x,y);put(25,210+25*u,169+2*u);put(27,210,220)
    put(13,x+38*Math.sin(theta)+40,y-76*Math.cos(theta)+38*(1-u))
    put(15,x+38*Math.sin(theta)+81,y-76*Math.cos(theta)+62*(1-u))
  }else if(index===2){
    const theta=u*1.16,x=173-105*Math.cos(theta),y=210-105*Math.sin(theta)
    put(11,x,y);put(0,x-23*Math.cos(theta),y-23*Math.sin(theta))
    put(23,173,210);put(25,244,125);put(27,329,210)
    put(13,x+38,y-26);put(15,x+9,y-38)
  }else if(index>=4){
    const tilt=index===8?u*.4:0,dy=index===7?48:0
    put(0,200+100*Math.sin(tilt),30+dy)
    for(const s of [0,1]){
      const d=s?1:-1,k=index===5&&!s?u:0,t=index===6?u*Math.PI/2:index===7?u*2.7:0
      put(11+s,200+d*26+73*Math.sin(tilt),129+dy-73*Math.cos(tilt)+d*26*Math.sin(tilt));put(23+s,200+d*17,129+dy)
      put(25+s,200+d*19+(index===9&&s?28*u:0),174-39*k);put(27+s,200+d*(index===9?15:20)+(index===9&&s?58*u:0),223-43*k)
      const x=200+d*(26+37*Math.sin(t))+73*Math.sin(tilt),y=56+dy+37*Math.cos(t)
      put(13+s,x,y)
      const bend=index===4?u*2.85:t
      put(15+s,x+d*35*Math.sin(bend),y+35*Math.cos(bend))
    }
  }else{
    for(let i=0;i<2;i++){
      const sign=i===0?-1:1
      put(11+i,200+32*sign,119-71*u)
      put(13+i,200+(56+32*u)*sign,71+9*u)
      put(15+i,200+78*sign,24)
      put(23+i,200+18*sign,203-71*u)
    }
    put(0,200,94-71*u)
  }
  return points
}
export function runExample(canvas,label,index,soft=true,easy=false){
  const ctx=canvas.getContext('2d')
  const counter=new Counter(index,soft,easy)
  const start=performance.now()
  let count=0
  function frame(t){
    if(!canvas.isConnected||!canvas.closest('dialog').open)return
    const time=(t-start)%3400
    const u=(1-Math.cos(Math.PI*Math.min(1,Math.max(0,1-Math.abs(1700-time)/1030))))/2
    const points=illustration(index,u,easy)
    if(index===0||index===2)points.length=25
    const result=counter.step(points,400,250,t)
    if(result.rep)count++
    label.textContent=result.hint+' · '+count
    const color=result.phase?'#57e3b1':'#ffd170'
    ctx.clearRect(0,0,400,250)
    ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round'
    ctx.strokeStyle='#5c5974'
    ctx.beginPath();ctx.moveTo(46,index===3?24:225);ctx.lineTo(354,index===3?24:225);ctx.stroke()
    ctx.save()
    if(index===0||index===2)ctx.translate(index===0?-68:76,0)
    ctx.strokeStyle=color
    for(const ids of [[11,23,25,27],[11,13,15],[11,12,24,23],[12,14,16],[24,26,28]]){
      ctx.beginPath()
      for(const id of ids){
        const p=points[id]
        if(!p?.visibility)break
        ctx.lineTo(p.x*400,p.y*250)
      }
      ctx.stroke()
    }
    for(const [id,p] of points.entries()){
      if(!p.visibility)continue
      ctx.fillStyle=id===0?'#ab8afd':'#fff'
      ctx.beginPath();ctx.arc(p.x*400,p.y*250,id===0?16:6,0,Math.PI*2);ctx.fill()
    }
    ctx.restore()
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
