export function mapView(canvas,tap,draw,actor){
  const pointers=new Map(),label=document.querySelector('#zoomLevel')
  let scale=0,x=0,y=0,w=0,h=0,W=0,H=0,fit=0,home=0
  let base=null,painting=false,target=null,dirty=true
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n))
  const bound=(pos,screen,world)=>screen>=world*scale?(screen-world*scale)/2:clamp(pos,screen-world*scale,0)
  function apply(){
    dirty=true
    x=bound(x,w,W);y=bound(y,h,H)
    const overview=scale<=fit+.001
    const caption=overview?'К замку':'Обзор'
    if(label.textContent!==caption){
      label.textContent=caption
      label.setAttribute('aria-label',overview?'Вернуться к замку':'Вся карта')
    }
  }
  function center(all=false){
    scale=all?fit:home
    x=(w-W*scale)/2;y=(h-H*scale)/2
    apply()
  }
  function prepare(c,width,height){
    const sw=canvas.clientWidth,sh=canvas.clientHeight
    const ratio=Math.min(2,window.devicePixelRatio||1)
    if(!sw||!sh)return
    if(sw!==w||sh!==h||width!==W||height!==H){
      const all=scale&&scale<=fit+.001
      // The command panel can change the canvas height mid-selection.
      const keepView=scale&&!all&&width===W&&height===H
      const u=keepView?(w/2-x)/scale:0,v=keepView?(h/2-y)/scale:0
      const zoomed=scale>home+.001
      w=sw;h=sh;W=width;H=height
      fit=Math.min(w/W,h/H)
      home=Math.max(fit,clamp(w/525,.63,1.04))
      if(keepView){
        scale=zoomed?clamp(scale,home,Math.max(1.75,home*2)):home
        x=w/2-u*scale;y=h/2-v*scale;apply()
      }else center(all)
    }
    const dw=Math.round(w*ratio),dh=Math.round(h*ratio)
    if(canvas.width!==dw||canvas.height!==dh){canvas.width=dw;canvas.height=dh}
    c.setTransform(ratio,0,0,ratio,0,0)
    c.fillStyle='#4599ac';c.fillRect(0,0,w,h)
    c.translate(x,y);c.scale(scale,scale)
    dirty=false
  }
  function zoom(next,u=w/2,v=h/2,a=u,b=v){
    if(!scale)return
    const old=scale
    scale=clamp(next,fit,Math.max(1.75,home*2))
    x=a-(u-x)*scale/old
    y=b-(v-y)*scale/old
    apply()
  }
  function point(e){
    const b=canvas.getBoundingClientRect()
    return [e.clientX-b.left,e.clientY-b.top]
  }
  function gesture(){
    const [a,b=a]=[...pointers.values()]
    return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]
  }
  function world(e){
    const [a,b]=point(e)
    return [(a-x)/scale,(b-y)/scale]
  }
  canvas.onpointerdown=e=>{
    if(e.button!==0||!scale)return
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,point(e))
    base=pointers.size===1?[e.clientX,e.clientY]:null
    painting=!!base&&draw(...world(e),'start')
    target=base&&!painting?actor(...world(e)):null
    if(!base)draw(0,0,'cancel')
  }
  canvas.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return
    if(base&&Math.hypot(e.clientX-base[0],e.clientY-base[1])<(e.pointerType==='touch'?10:5))return
    dirty=true
    base=null
    if(painting){pointers.set(e.pointerId,point(e));draw(...world(e),'move');return}
    const [u,v,d]=gesture()
    pointers.set(e.pointerId,point(e))
    const [a,b,n]=gesture()
    zoom(d?scale*n/d:scale,u,v,a,b)
  }
  canvas.onpointerup=e=>{
    if(!pointers.delete(e.pointerId))return
    if(painting)draw(...world(e),'end')
    else if(base&&!pointers.size)tap(...world(e),target)
    target=null;dirty=true
    base=null;painting=false
  }
  canvas.onlostpointercapture=e=>{
    if(pointers.delete(e.pointerId)){base=null;painting=false;draw(0,0,'cancel')}
  }
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    zoom(scale*Math.exp(-e.deltaY*.002),...point(e))
  },{passive:false})
  function focus(p){
    if(!p||!scale)return
    if(scale<home)scale=home
    x=w/2-p.x*scale;y=h/2-p.y*scale;apply()
  }
  return {prepare,center,focus,get scale(){return scale},get dirty(){return dirty},zoom:step=>step===0?center(scale>fit+.001):zoom(scale*(step>0?1.4:1/1.4))}
}
