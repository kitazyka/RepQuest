export function mapView(canvas,tap,draw){
  const pointers=new Map(),parent=canvas.parentElement
  let scale=1,x=0,y=0,base=null,tapped=false
  function apply(){
    x=Math.max(1-scale,Math.min(0,x))
    y=Math.max(1-scale,Math.min(0,y))
    canvas.style.transform='translate('+(x*100)+'%,'+(y*100)+'%) scale('+scale+')'
    document.querySelector('#zoomLevel').textContent=Math.round(scale*100)+'%'
  }
  function zoom(next,u=.5,v=.5,a=u,b=v){
    const old=scale
    scale=Math.min(4,Math.max(1,next))
    x=a-(u-x)*scale/old
    y=b-(v-y)*scale/old
    apply()
  }
  function point(e){
    const b=parent.getBoundingClientRect()
    return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]
  }
  function gesture(){
    const [a,b=a]=[...pointers.values()]
    return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],(a[1]-b[1])*canvas.height/canvas.width)]
  }
  let start=null
  function world(e){
    const [a,b]=point(e)
    return [(a-x)*canvas.width/scale,(b-y)*canvas.height/scale]
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0)return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,point(e))
    start=pointers.size===1&&draw(...world(e),'start')?world(e):null
    if(pointers.size>1)draw(0,0,'cancel')
    tapped=false
    base=pointers.size===1?[e.clientX,e.clientY]:null
  }
  canvas.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return
    if(base&&Math.hypot(e.clientX-base[0],e.clientY-base[1])<6)return
    base=null
    if(start){draw(...world(e),'move');return}
    const [u,v,d]=gesture()
    pointers.set(e.pointerId,point(e))
    const [a,b,n]=gesture()
    zoom(d?scale*n/d:scale,u,v,a,b)
  }
  canvas.onpointerup=e=>{
    if(!pointers.delete(e.pointerId))return
    if(start){draw(...world(e),'end');start=null;base=null;return}
    tapped=!!base&&!pointers.size
    if(tapped){
      const xy=world(e)
      setTimeout(()=>{if(tapped){tapped=false;tap(...xy)}},100)
    }
    base=null
  }
  canvas.onclick=e=>{
    if(!tapped)return
    tapped=false
    const [a,b]=point(e)
    tap((a-x)*canvas.width/scale,(b-y)*canvas.height/scale)
  }
  canvas.onlostpointercapture=e=>{
    if(pointers.delete(e.pointerId)){start=null;draw(0,0,'cancel')}
    base=null
  }
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    zoom(scale*Math.exp(-e.deltaY*.002),...point(e))
  },{passive:false})
  return step=>zoom(step===0?1:scale*(step>0?1.5:1/1.5))
}
