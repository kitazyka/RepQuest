export const exercises=[
  {name:'Отжимания',gain:[2,0,0],hint:'Телефон сбоку у пола. Покажите плечо, локоть, кисть и таз. Можно отжиматься с колен, стопы в кадре не нужны.',start:'Примите упор на руках',move:'Согните руки и опустите корпус',back:'Вернитесь в упор'},
  {name:'Приседания',gain:[0,2,0],hint:'Поставьте телефон на уровне таза, лучше сбоку или под углом. Оставьте в кадре плечи, колени и стопы.',start:'Встаньте прямо',move:'Присядьте',back:'Вернитесь в стойку'},
  {name:'Пресс',gain:[0,0,2],hint:'Подъёмы корпуса. Поставьте телефон сбоку у пола. Лягте на спину и согните колени. Оставьте плечи, таз и стопы в кадре.',start:'Лягте на спину, согните ноги',move:'Поднимите корпус',back:'Опустите корпус'},
  {name:'Подтягивания',gain:[3,2,0],hint:'Поставьте телефон перед турником. В кадре нужны обе кисти, локти, плечи и таз. Начните с виса на прямых руках.',start:'Повисните на прямых руках',move:'Подтянитесь',back:'Вернитесь в вис'}
]
export const names=['Сила','Выносливость','Ловкость','Мана']
export const colors=['#ff7775','#55e3ae','#ffca58','#77baff']
export const skins=['Алый рассвет','Ледяная искра','Золото леса','Дикая мята','Лунная пыль','Роза ветров','Тень дракона']
export const palette=['#ff414c','#26c7ff','#ffba26','#23e991','#ad75ff','#ff78c4','#535274']
export function week(date=new Date()){
  const d=new Date(date)
  d.setDate(d.getDate()-(d.getDay()+6)%7)
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
}
export const initial=()=>({name:'Странник',totals:[0,0,0,0],weekly:[0,0,0,0],week:week(),claimed:[],chests:0,inventory:[0],skin:0,history:[]})
export const sum=a=>a.reduce((n,x)=>n+x,0)
export function quests(p){
  return [['Сундук недели',sum(p.weekly),50,'Любые повторы'],['Разминка',sum(p.weekly),10,'Любые повторы'],['Мастер на все руки',p.weekly.filter(x=>x>=3).length,3,'По 3 повтора в разных упражнениях']]
}
export function progress(p){
  const stats=names.slice(0,3).map((_,j)=>sum(p.totals.map((v,i)=>exercises[i].gain[j]*v)))
  const xp=sum(stats)*5+20*Math.floor(stats[1]/20)
  stats.push(Math.floor(sum(p.totals)/5)+2*Math.floor(stats[2]/20))
  const distance=sum(stats)*2+10*Math.floor(stats[0]/20)
  return {stats,xp,level:1+Math.floor(xp/100),zone:Math.floor(distance/200),distance}
}
export function rollover(p){
  if(p.week===week())return
  quests(p).forEach(([,n,t],i)=>{if(n>=t&&!p.claimed.includes(i))p.chests++})
  p.week=week();p.claimed=[];p.weekly=[0,0,0,0]
}
export function earn(p,i,session){
  rollover(p)
  const old=progress(p)
  p.totals[i]++;p.weekly[i]++
  p.chests+=progress(p).zone-old.zone
  if(p.history[0]?.session!==session)p.history.unshift({session,i,count:0})
  p.history[0].count++
}
export function openChest(p,idx,random=Math.random){
  rollover(p)
  if(idx===-1){
    if(!p.chests)return
    p.chests--
  }else{
    const q=quests(p)[idx]
    if(!q||q[1]<q[2]||p.claimed.includes(idx))return
    p.claimed.push(idx)
  }
  const pool=skins.map((_,i)=>i).filter(i=>!p.inventory.includes(i))
  if(pool.length){
    const item=pool[Math.floor(random()*pool.length)]
    p.inventory.push(item)
    return item
  }
  p.stars=(p.stars||0)+1
  return -1
}

const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function angle(a,b,c){
  const cos=((a.x-b.x)*(c.x-b.x)+(a.y-b.y)*(c.y-b.y))/(dist(a,b)*dist(b,c))
  return Math.acos(Math.max(-1,Math.min(1,cos)))*180/Math.PI
}
// All distances are in image pixels. Compare displacements against the
// *initial* torso length, so bending forward doesn't look like a shorter rep.
const ids=[[11,13,15,23],[11,23,25,27],[11,23,25,27],[11,13,15,23]]
const lostHints=[
  'Покажите сбоку плечо, локоть, кисть и таз',
  'Отойдите, чтобы были видны таз, колени и стопы',
  'Покажите сбоку плечи, таз и ноги',
  'В кадре нужны обе руки, плечи и таз'
]
const clamp=x=>Math.max(0,Math.min(1,x))
function visible(raw,j){
  const v=raw[j]
  return v&&v.x>=0&&v.x<=1&&v.y>=0&&v.y<=1?v.visibility??1:0
}

export function readPose(raw,w,h,i,side,ref){
  if(!raw?.length)return null
  const p=raw.map(v=>({...v,x:v.x*w,y:v.y*h}))
  function quality(s){
    return Math.min(...ids[i].map(j=>visible(raw,j+s)))
  }
  const s=side??(quality(0)>=quality(1)?0:1)
  const min=ref ? .28 : .4
  // Only infer a temporarily hidden support from an established baseline.
  const support=i===0?15:i===1?27:null
  const hidden=support!==null&&visible(raw,support+s)<min
  if(hidden&&(!ref||ref.s!==s))return null
  const elbowLost=i===0&&visible(raw,13+s)<min
  if(elbowLost&&(!ref||hidden))return null
  if(ids[i].some(j=>!(hidden&&j===support)&&!(elbowLost&&j===13)&&visible(raw,j+s)<min))return null
  if(i===3&&quality(1-s)<min)return null
  if(hidden)p[support+s]=ref.anchor
  const [a,e,r,b,k,f]=[11,13,15,23,25,27].map(j=>p[j+s])
  const L=dist(a,b)
  if(!Number.isFinite(L)||L<Math.min(w,h)*.085)return null
  const elbow=elbowLost?ref.flex:i===0||i===3?angle(a,e,r):0
  const knee=i===1||i===2?angle(b,k,f):0
  const vertical=(b.y-a.y)/L
  let base=false,peak=false,travel=0,anchor,flex=0,body=0,joint=0
  if(i===0){
    // Kneeling and standard push-ups share the same upper-body motion.
    if(Math.abs(vertical)>.79||r.y<a.y-.12*L)return null
    if(!elbowLost&&(dist(a,e)<.12*L||dist(e,r)<.12*L))return null
    base=!elbowLost&&elbow>=136&&r.y-a.y>.35*L
    peak=elbow<=132
    anchor=r;flex=elbow;body=a.y;joint=b.y
  }else if(i===1){
    if(vertical<.22||f.y<k.y-.08*L||b.y>f.y-.08*L)return null
    base=knee>=142&&vertical>.66&&f.y-b.y>.8*L
    peak=knee<=137
    anchor=f;flex=knee;body=b.y;joint=k.y
  }else if(i===2){
    if(f.y>b.y+.55*L||k.y>b.y-.06*L||knee>155)return null
    base=Math.abs(vertical)<.34;peak=vertical>.59&&angle(a,b,k)<85
    travel=vertical;anchor=b
  }else{
    const other=angle(p[12-s],p[14-s],p[16-s])
    if(vertical<.62||r.y>a.y+.2*L||p[16-s].y>p[12-s].y+.2*L)return null
    base=Math.min(elbow,other)>139;peak=Math.max(elbow,other)<111&&(a.y-r.y)<.64*L
    travel=(r.y-a.y)/L;anchor=r
  }
  if(!Number.isFinite(flex+travel))return null
  return {base,peak,travel,anchor,L,s,flex,body,joint,hidden,elbowLost,quality:quality(s)}
}

function motion(i,m,ref,soft){
  if(i>=2){
    const delta=m.travel-ref.travel
    const target=i===2 ? .37 : .29
    return {down:m.peak&&delta>=target,up:m.base&&Math.abs(delta)<.34,depth:clamp(delta/target)}
  }
  const squat=i===1
  const shift=(m.body-ref.body)/ref.L
  const supportShift=(m.anchor.y-ref.anchor.y)/ref.L
  // Blend image-space and support-relative displacement. A moving wrist
  // alone must never score. Knee height provides a second cue for frontal views.
  const drop=Math.min(shift,shift-.65*supportShift)
  const bend=ref.flex-m.flex
  const thigh=shift-(m.joint-ref.joint)/ref.L
  const target=squat ? (soft ? .29 : .43) : (soft ? .145 : .23)
  const minBend=soft?21:34
  const bent=bend>=minBend&&m.flex<=(soft?138:121)
  const frontal=squat&&thigh>=(soft ? .34 : .49)&&drop>=(soft ? .41 : .55)
  const down=drop>=target&&(bent||frontal)
  const up=!m.hidden&&!m.elbowLost&&m.flex>=Math.max(132,ref.flex-26)&&Math.abs(drop)<target*.78
  const depth=down?1:Math.min(.94,clamp(Math.min(drop/target,Math.max(bend/minBend,squat?thigh/.34:0))))
  return {down,up,depth}
}

function blend(prev,current,weight){
  const mixed={...current}
  for(const key of ['flex','body','joint','travel','L']){
    mixed[key]=prev[key]+weight*(current[key]-prev[key])
  }
  mixed.anchor={x:prev.anchor.x+weight*(current.anchor.x-prev.anchor.x),
                y:prev.anchor.y+weight*(current.anchor.y-prev.anchor.y)}
  return mixed
}

export class Counter{
  constructor(i,soft=true){this.i=i;this.soft=soft;this.reset()}
  reset(){
    this.refs=[];this.smooth=[];this.baselines=[];this.phase=0;this.last=null
    this.pending=null;this.start=0;this.depth=0;this.peakAt=0
  }
  // Confirm transitions on multiple observations, irrespective of frame rate.
  confirm(t,ms){
    if(this.pending===null){this.pending=t;return false}
    if(t-this.pending<ms)return false
    this.pending=null
    return true
  }
  step(raw,w,h,t){
    const i=this.i,ex=exercises[i]
    if((this.last!==null&&t-this.last>650)||(this.phase===2&&t-this.peakAt>12000))this.reset()
    const result=(hint,rep=false,tracking=true)=>({hint,rep,phase:this.phase,tracking,depth:this.depth})
    const frames=[0,1].map(s=>readPose(raw,w,h,i,s,this.refs[s]))
    if(!this.phase){
      for(const [s,m] of frames.entries()){
        if(!m?.base){this.baselines[s]=null;continue}
        let b=this.baselines[s]
        if(!b||dist(m.anchor,b.ref.anchor)>.25*m.L||Math.abs(m.body-b.ref.body)>.14*m.L||t-b.t>300)
          b=this.baselines[s]={since:t,ref:m,n:0}
        b.ref=blend(b.ref,m,.35);b.t=t;b.n++
        if(b.n>=3&&t-b.since>=280)this.refs[s]={...b.ref,supportSeen:t}
      }
      if(!this.refs.some(Boolean)){
        if(!frames.some(Boolean))return result(lostHints[i],false,false)
        return result(frames.some(m=>m?.base)?'Задержитесь на мгновение':ex.start)
      }
      this.start=t;this.phase=1;this.last=t
      return result(ex.move)
    }
    const signals=[]
    for(const [s,m] of frames.entries()){
      const ref=this.refs[s]
      if(!ref||!m)continue
      if(m.hidden&&t-ref.supportSeen>500)continue
      if(dist(m.anchor,ref.anchor)>ref.L*.48||Math.abs(m.L/ref.L-1)>.48)continue
      // When the arm overlaps the torso at the bottom, require an observed
      // bend on the way down and simultaneous shoulder and hip displacement.
      if(m.elbowLost){
        if(!this.soft||ref.bendAt==null||t-ref.bendAt>380)continue
        const low=m.body-ref.body>.29*ref.L&&m.joint-ref.joint>.09*ref.L&&
          m.body-m.anchor.y-(ref.body-ref.anchor.y)>.26*ref.L
        signals.push({down:low,up:false,depth:low?1:this.depth,q:0})
        continue
      }
      if(i===0&&!m.hidden){
        if(ref.flex-m.flex>17&&m.body-ref.body>.09*ref.L)ref.bendAt=t
        else if(m.base)ref.bendAt=null
      }
      if(!m.hidden)ref.supportSeen=t
      const old=this.smooth[s]
      const avg=old&&t-old.t<250?blend(old,m,1-Math.exp(-(t-old.t)/52)):m
      this.smooth[s]={...avg,t}
      const signal=motion(i,avg,ref,this.soft)
      const now=motion(i,m,ref,this.soft)
      // A filtered spike must not count twice after the raw point has recovered.
      signals.push({...signal,down:signal.down&&now.down,up:signal.up&&now.up,q:m.quality})
    }
    if(!signals.length){
      if(t-this.last>160)this.pending=null
      return result(t-this.last<300?(this.phase===1?ex.move:ex.back):lostHints[i],false,false)
    }
    this.last=t
    const best=signals.sort((a,b)=>b.q-a.q)[0]
    // Disagreeing sides cannot alternate between "down" and "up" while
    // the person is stationary. Prefer a single clearly visible side.
    const reliable=signals.filter(v=>v.q>=best.q-.2)
    const down=reliable.some(v=>v.down)
    const up=reliable.some(v=>v.up)
    const match=this.phase===1?down&&!up:up&&!down
    this.depth=Math.max(...reliable.map(v=>v.depth))
    if(!match)this.pending=null
    else if(this.phase===1&&t-this.start>=110&&this.confirm(t,38)){
      this.phase=2;this.peakAt=t;this.depth=1
    }else if(this.phase===2&&t-this.peakAt>=100&&this.confirm(t,48)){
      if(t-this.start>=420){
        this.phase=1;this.start=t;this.depth=0
        return result(ex.move,true)
      }
      this.reset()
      return result(ex.start)
    }
    return result(this.phase===1?ex.move:ex.back)
  }
}
