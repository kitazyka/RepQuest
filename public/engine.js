import {effort} from './realm.js'
import {charge,sky} from './starlight.js'
export const exercises=[
  {name:'Отжимания',gain:[2,0,0],hint:'Телефон строго сбоку, чуть выше пола. Покажите кисти и стопы. Замрите в прямой планке на полсекунды.',start:'Примите упор на руках',move:'Согните руки и опустите корпус',back:'Вернитесь в упор'},
  {name:'Приседания',gain:[0,2,0],hint:'Поставьте телефон на уровне таза, лучше сбоку или под углом. Оставьте в кадре плечи, колени и стопы.',start:'Встаньте прямо',move:'Присядьте',back:'Вернитесь в стойку'},
  {name:'Пресс',gain:[0,0,2],hint:'Подъёмы корпуса. Поставьте телефон сбоку у пола. Лягте на спину и согните колени. Оставьте плечи, таз и стопы в кадре.',start:'Лягте на спину, согните ноги',move:'Поднимите корпус',back:'Опустите корпус'},
  {name:'Подтягивания',gain:[3,2,0],hint:'Камера спереди или со спины. Оставьте в кадре перекладину, руки, плечи и таз. Начните с виса.',start:'Повисните на прямых руках',move:'Подтянитесь',back:'Вернитесь в вис'},
  {name:'Сгибания рук',gain:[.5,0,0],hint:'Лицом к камере. Опустите руки, согните оба локтя, подведите кисти к плечам и опустите.',start:'Руки вниз, локти у корпуса',move:'Кисти к плечам',back:'Разогните локти'},
  {name:'Шаг на месте',gain:[0,.5,0],hint:'Покажитесь в полный рост спереди. Поднимите одно колено и верните стопу на пол. Чередуйте ноги.',start:'Обе стопы на полу',move:'Поднимите одно колено',back:'Опустите ногу'},
  {name:'Руки в стороны',gain:[0,0,.5],hint:'Лицом к камере. Поднимите обе руки в стороны до плеч и опустите. Кисти должны оставаться в кадре.',start:'Опустите руки вдоль тела',move:'Руки в стороны до плеч',back:'Опустите обе руки'},
  {name:'Руки вверх',gain:[.5,0,0],hint:'Встаньте лицом к камере, оставьте место над головой. Поднимите прямые руки через стороны и опустите.',start:'Встаньте прямо, руки вниз',move:'Поднимите обе руки вверх',back:'Руки вниз'},
  {name:'Наклоны',gain:[0,0,.5],hint:'Лицом к камере. Держите таз на месте. Плавно наклонитесь вбок в комфортных пределах и выпрямитесь.',start:'Выпрямитесь',move:'Наклонитесь в сторону',back:'Вернитесь в центр'},
  {name:'Шаг вбок',gain:[0,.5,0],hint:'Встаньте лицом к камере, ноги вместе. Шагните одной ногой в сторону, затем приставьте её обратно.',start:'Поставьте ноги вместе',move:'Сделайте шаг вбок',back:'Верните стопу к опорной ноге'}
]
export function instruction(i,easy){
  return i===0&&easy?'Телефон сбоку у пола. Встаньте на колени, согните ноги. Оставьте в кадре руки, таз, колени и стопы.':exercises[i].hint
}
export const names=['Сила','Выносливость','Ловкость','Мана']
export const colors=['#ff7775','#55e3ae','#ffca58','#77baff']
export const skins=['Алый рассвет','Ледяная искра','Золото леса','Дикая мята','Лунная пыль','Роза ветров','Тень дракона']
export const palette=['#ff414c','#26c7ff','#ffba26','#23e991','#ad75ff','#ff78c4','#535274']
export function week(date=new Date()){
  const d=new Date(date)
  d.setDate(d.getDate()-(d.getDay()+6)%7)
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
}
export const initial=()=>({name:'Странник',totals:[0,0,0,0],weekly:[0,0,0,0],weekStudy:[0,0,0,0],week:week(),claimed:[],chests:0,inventory:[0],skin:0,history:[]})
export const sum=a=>a.reduce((n,x)=>n+x,0)
export function quests(p){
  const reps=sum(p.weekly),study=sum(p.weekStudy||[])
  return [['Недельный поход',reps+study,180,'Повторы и верные ответы · +30 искр'],
    ['В хорошем темпе',reps+study,45,'Повторы и верные ответы · +10 искр'],
    ['Мастер на все руки',[...p.weekly,...(p.weekStudy||[])].filter(x=>x>=12).length,3,'По 12 в трёх упражнениях или предметах · +20 искр'],
    ['Ученик недели',study,105,'Верные ответы · +20 искр']]
}
function weeklyPrize(p,i){
  sky(p).sparks+=[30,10,20,20][i]
}
export function progress(p){
  const stats=names.slice(0,3).map((_,j)=>sum(p.totals.map((v,i)=>exercises[i].gain[j]*v)))
  stats[0]-=1.75*(p.kneeling||0)
  const study=p.study?.points||[0,0,0,0]
  for(let i=0;i<3;i++)stats[i]+=study[i]
  const xp=(sum(stats)+study[3])*5+20*Math.floor(stats[1]/20)
  stats.push(study[3]+Math.floor(sum(p.totals)/5)+2*Math.floor(stats[2]/20))
  const distance=sum(stats)*2+10*Math.floor(stats[0]/20)
  return {stats,xp,level:1+Math.floor(xp/100),zone:Math.floor(distance/200),distance}
}
export function rollover(p){
  if(!p.weekStudy){
    // Bank unclaimed rewards earned under the old goals before upgrading.
    const reps=sum(p.weekly)
    const oldGoals=[reps>=50,reps>=10,p.weekly.filter(x=>x>=3).length>=3]
    oldGoals.forEach((met,i)=>{
      if(met&&!p.claimed.includes(i))p.chests++
    })
    p.weekStudy=[0,0,0,0]
  }
  if(p.week===week())return
  quests(p).forEach(([,n,t],i)=>{if(n>=t&&!p.claimed.includes(i)){p.chests++;weeklyPrize(p,i)}})
  p.week=week();p.claimed=[];p.weekStudy=[0,0,0,0];p.weekly=[0,0,0,0]
}
export function earn(p,i,session,easy=false){
  rollover(p)
  const old=progress(p)
  for(const a of [p.totals,p.weekly]){
    while(a.length<=i)a.push(0)
    a[i]++
  }
  if(i===0&&easy)p.kneeling=(p.kneeling||0)+1
  p.chests+=progress(p).zone-old.zone
  if(p.history[0]?.session!==session)p.history.unshift({session,i,count:0,easy:i===0&&easy})
  p.history[0].count++
  charge(p,'reps')
  effort(p)
}
export function openChest(p,idx,random=Math.random){
  rollover(p)
  if(idx===-1){
    if(!p.chests)return
    p.chests--
  }else{
    const q=quests(p)[idx]
    if(!q||q[1]<q[2]||p.claimed.includes(idx))return
    p.claimed.push(idx);weeklyPrize(p,idx)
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
const ids=[[11,13,15,23],[11,23,25,27],[11,23,25]]
const lostHints=[
  'Покажите сбоку руки, таз, колени и стопы',
  'Отойдите, чтобы были видны таз, колени и стопы',
  'Покажите сбоку плечи, таз и ноги',
  'Покажите плечи, руки и таз спереди или со спины',
  'Покажите обе руки и таз спереди','Отойдите до видимости обеих стоп','В кадре нужны обе руки целиком',
  'Отойдите, чтобы руки помещались над головой','Покажите плечи и таз спереди','Отойдите до видимости обеих стоп'
]
const clamp=x=>Math.max(0,Math.min(1,x))
function visible(raw,j){
  const v=raw[j]
  return v&&v.x>=0&&v.x<=1&&v.y>=0&&v.y<=1?v.visibility??1:0
}

// A trouser fold can move the detected knee without moving either end of
// the leg. Compare that offset to a stable side-on plank, in leg lengths.
function legCheck(raw,w,h,counter,t){
  const {easy,soft,phase,plank}=counter
  const adaptive=soft&&!easy
  const legs=[]
  let bridge=false
  const point=j=>({x:raw[j].x*w,y:raw[j].y*h})
  for(const s of [0,1]){
    const ends=Math.min(visible(raw,23+s),visible(raw,27+s))
    if(ends<(adaptive ? .28:.34))continue
    const hip=point(23+s),ankle=point(27+s),length=dist(hip,ankle)
    const q=Math.min(ends,visible(raw,25+s))
    const ref=phase?plank[s]:null
    const fixed=ref&&dist(ankle,ref.ankle)<ref.length*.15&&
      length>ref.length*.86&&length<ref.length*1.14
    const shoulder=visible(raw,11+s)>.27?point(11+s):null
    const aligned=shoulder&&angle(shoulder,hip,ankle)>149&&
      length>dist(shoulder,hip)*.96&&Math.abs(ankle.x-hip.x)>length*.71
    if(q<(adaptive ? .22:.34)){
      // A brief gap may preserve the descent, never the finish or setup.
      if(adaptive&&fixed&&aligned&&t-ref.seen<420)bridge=true
      continue
    }
    const knee=point(25+s)
    const a=angle(hip,knee,ankle)
    if(!Number.isFinite(a)||Math.min(dist(hip,knee),dist(knee,ankle))<Math.min(w,h)*.055)continue
    const raised=knee.y-ankle.y>.15*length
    const offset=((knee.y-hip.y)*(ankle.x-hip.x)-(knee.x-hip.x)*(ankle.y-hip.y))/(length*length)
    const stance=ref?fixed&&Math.abs(offset-ref.offset)<.10:knee.y<ankle.y-.035*length
    const supported=adaptive&&aligned&&stance&&!raised&&a>=138
    legs.push({s,q,a,ankle,length,offset,raised,supported,fixed})
  }
  legs.sort((a,b)=>b.q-a.q)
  const best=legs[0]
  if(!best)return bridge?{bridge}:{problem:'missing'}
  if(easy)return best.a<=145?{}:{problem:'straight',clear:true}
  const reliable=legs.filter(l=>l.q>=best.q-.22)
  const bent=reliable.filter(l=>l.a<154&&!l.supported)
  if(bent.length){
    const clear=!soft||bent.some(l=>l.a<135&&l.raised&&!l.fixed&&l.q>=.34)
    return {problem:'bent',clear}
  }
  if(adaptive)for(const leg of reliable){
    const {s,ankle,length,offset}=leg
    if(!phase){
      const last=plank[s]
      const stable=last&&t-last.seen<250&&dist(last.ankle,ankle)<.09*length
      plank[s]={ankle,length,offset:stable ? .7*last.offset+.3*offset:offset,seen:t}
    }
    else if(plank[s])plank[s].seen=t
  }
  return {}
}

// Use the bar as a fixed reference. Never use face points or assume
// that the left wrist projects onto a particular side of the image.
function pullup(raw,p,w,h,ref){
  const ok=j=>visible(raw,j)>=(ref ? .18 : .26)
  const mean=pts=>({x:sum(pts.map(v=>v.x))/pts.length,y:sum(pts.map(v=>v.y))/pts.length})
  if(!ok(11)||!ok(12)||(!ok(23)&&!ok(24)))return null
  const shoulders=mean([p[11],p[12]])
  const hips=mean([23,24].filter(ok).map(j=>p[j]))
  const L=dist(shoulders,hips)
  if(L<Math.min(w,h)*.085||hips.y-shoulders.y<.56*L)return null
  const hands=[15,16].filter(ok).map(j=>p[j]).sort((a,b)=>a.x-b.x)
  if(!hands.length||!ref&&hands.length<2)return null
  if(ref&&hands.some(v=>!ref.hands.some(r=>dist(r,v)<ref.L*.34)))return null
  if(hands.some(v=>v.y>shoulders.y+.24*L))return null
  const anchor=hands.length===2?mean(hands):ref.anchor
  const elbows=[0,1].filter(s=>ok(13+s)&&ok(15+s)).map(s=>angle(p[11+s],p[13+s],p[15+s])).filter(Number.isFinite)
  const gap=(shoulders.y-anchor.y)/L
  const base=hands.length===2&&gap>.68&&
    (elbows.length?Math.min(...elbows)>133:gap>1)
  const rise=ref?(ref.body-shoulders.y)/ref.L:0
  const high=gap<.69&&(elbows.length?Math.max(...elbows)<124:rise>.48)
  const peak=high&&(!ref||rise>.27&&(ref.joint-hips.y)/ref.L>.13)
  return {s:0,base,peak,L,anchor,hands,flex:0,body:shoulders.y,joint:hips.y,
    travel:(anchor.y-shoulders.y)/(ref?.L||L),quality:1}
}

// Frontal warm-ups use the torso as a stable reference. One excursion and
// a verified return are required, even if the person switches leading legs.
function warmup(raw,p,w,h,i){
  const joints=i===8?[11,12,23,24]:i===5||i===9?[11,12,23,24,25,26,27,28]:[11,12,13,14,15,16,23,24]
  const quality=Math.min(...joints.map(j=>visible(raw,j)))
  if(quality<.38)return null
  const mid=j=>({x:(p[j].x+p[j+1].x)/2,y:(p[j].y+p[j+1].y)/2})
  const anchor=mid(23),top=mid(11),L=dist(anchor,top)
  if(L<Math.min(w,h)*.11||anchor.y-top.y<.8*L||dist(p[11],p[12])<.28*L)return null
  if(i===8||i===9){
    const shift=Math.abs(top.x-anchor.x)/L
    const width=Math.abs(p[27].x-p[28].x)/L
    const level=Math.abs(p[27].y-p[28].y)<.28*L
    const base=i===8?shift<.11:level&&width<.55
    const peak=i===8?shift>.29&&Math.abs(p[11].y-p[12].y)>.10*L:level&&width>1.02&&shift<.27
    return {base,peak,travel:i===8?shift:width,anchor,L,flex:0,body:top.y,joint:anchor.y,quality}
  }
  const sides=[0,1].map(s=>{
    const [a,e,r,b,k,f]=[11,13,15,23,25,27].map(j=>p[j+s])
    if(i===5)return {y:(k.y-b.y)/L,foot:(f.y-b.y)/L}
    return {hand:(r.y-a.y)/L,elbow:(e.y-a.y)/L,span:Math.abs(r.x-a.x)/L,bend:angle(a,e,r)}
  })
  let base,peak,travel
  if(i===5){
    const [high,low]=sides.sort((a,b)=>a.y-b.y)
    base=high.y>.49&&high.foot>1&&low.foot>1&&low.y-high.y<.28
    peak=high.y<.39&&low.y>.51&&low.foot-high.foot>.25&&low.foot>1
    travel=low.y-high.y
  }else{
    base=sides.every(v=>v.hand>.65&&v.bend>135&&v.span<.54)
    peak=i===7?sides.every(v=>v.hand<-.58&&v.elbow<-.20&&v.bend>125):i===4?sides.every(v=>v.hand<.33&&v.elbow>.25&&v.bend<98&&v.span<.48):
      sides.every(v=>Math.abs(v.hand)<.32&&v.span>.67&&v.bend>126&&Math.abs(v.elbow)<.35)
    travel=-Math.max(...sides.map(v=>v.hand))
  }
  return {base,peak,travel,anchor,L,flex:0,body:top.y,joint:anchor.y,quality}
}

export function readPose(raw,w,h,i,side,ref,soft=false){
  if(!raw?.length)return null
  const p=raw.map(v=>({...v,x:v.x*w,y:v.y*h}))
  if(i>=4)return side===1?null:warmup(raw,p,w,h,i)
  if(i===3)return side===1?null:pullup(raw,p,w,h,ref)
  function quality(s){
    return Math.min(...ids[i].map(j=>visible(raw,j+s)))
  }
  const s=side??(quality(0)>=quality(1)?0:1)
  const min=i===2?(ref ? .21:.32):ref ? .28 : .4
  // Only infer a temporarily hidden support from an established baseline.
  const support=i===0?15:i===1?27:null
  const hidden=support!==null&&visible(raw,support+s)<min
  if(hidden&&(!ref||ref.s!==s))return null
  const elbowLost=i===0&&visible(raw,13+s)<min
  if(elbowLost&&(!ref||hidden))return null
  const hipMin=i===0&&soft ? .28:min
  if(ids[i].some(j=>!(hidden&&j===support)&&!(elbowLost&&j===13)&&visible(raw,j+s)<(j===23?hipMin:min)))return null
  if(hidden)p[support+s]=ref.anchor
  const [a,e,r,b,k,f]=[11,13,15,23,25,27].map(j=>p[j+s])
  const L=dist(a,b)
  if(!Number.isFinite(L)||L<Math.min(w,h)*.085)return null
  const elbow=elbowLost?ref.flex:i===0?angle(a,e,r):0
  const knee=i===1||i===2?angle(b,k,f):0
  const vertical=(b.y-a.y)/L
  let base=false,peak=false,travel=0,anchor,flex=0,body=0,joint=0
  if(i===0){
    // Kneeling and standard push-ups share the same upper-body motion.
    if(Math.abs(vertical)>.79||r.y<a.y-.12*L)return null
    if(!elbowLost&&(dist(a,e)<.12*L||dist(e,r)<.12*L))return null
    base=!elbowLost&&elbow>=132&&r.y-a.y>.35*L
    peak=elbow<=132
    anchor=r;flex=elbow;body=a.y;joint=b.y
  }else if(i===1){
    if(vertical<.22||f.y<k.y-.08*L||b.y>f.y-.08*L)return null
    base=knee>=142&&vertical>.66&&f.y-b.y>.8*L
    peak=knee<=137
    anchor=f;flex=knee;body=b.y;joint=k.y
  }else{
    // The ankle often disappears behind the other leg in a side view.
    if(k.y>b.y-.025*L||dist(k,b)<.26*L||visible(raw,27+s)>.5&&(f.y>b.y+.75*L||knee>165))return null
    base=Math.abs(vertical)<.42
    peak=vertical>.42&&angle(a,b,k)<112
    travel=vertical;anchor=b;body=a.y;joint=k.y;flex=angle(a,b,k)
  }
  if(!Number.isFinite(flex+travel))return null
  return {base,peak,travel,anchor,L,s,flex,body,joint,hidden,elbowLost,quality:quality(s)}
}

function motion(i,m,ref,soft){
  if(i===2){
    const delta=m.travel-ref.travel,goal=soft ? .275:.41
    const lift=(ref.body-m.body)/ref.L
    const planted=dist(m.anchor,ref.anchor)<.34*ref.L
    const curl=ref.flex-m.flex
    return {down:planted&&delta>=goal&&lift>=goal*.72&&curl>12&&
      (soft?m.travel>.32&&m.flex<120:m.peak&&m.travel>.56&&m.flex<92),
      up:planted&&m.base&&Math.abs(delta)<.16&&Math.abs(lift)<.23,depth:clamp(delta/goal)}
  }
  if(i>2){
    const delta=m.travel-ref.travel
    const target=i===8 ? .22 : i===5 ? .3 : i>=4 ? .45 : .29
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
  const target=squat ? (soft ? .29 : .43) : (soft ? .135 : .23)
  const minBend=soft&&!squat?18:soft?21:34
  const bent=bend>=minBend&&m.flex<=(soft&&!squat?145:soft?138:121)
  // Oblique views can compress the elbow angle change. Require the hip to
  // follow the shoulder, and actual flexion relative to this person's plank.
  const coupled=!squat&&soft&&drop>.20&&bend>=15&&m.flex<156&&
    m.joint-ref.joint>.065*ref.L&&Math.abs(supportShift)<.2
  const frontal=squat&&thigh>=(soft ? .34 : .49)&&drop>=(soft ? .41 : .55)
  const down=drop>=target&&(bent||frontal||coupled)
  const tolerance=!squat&&soft ? .145:target*.78
  const up=!m.hidden&&!m.elbowLost&&m.flex>=Math.max(132,ref.flex-26)&&Math.abs(drop)<tolerance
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
  constructor(i,soft=true,easy=false){this.i=i;this.soft=soft;this.easy=easy;this.reset()}
  reset(){
    this.refs=[];this.smooth=[];this.baselines=[];this.phase=0;this.last=null
    this.plank=[];this.badLeg=null;this.pending=null;this.start=0;this.depth=0;this.peakAt=0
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
    let bridge=false
    if(i===0&&raw?.length){
      const leg=legCheck(raw,w,h,this,t)
      bridge=!!leg.bridge
      if(leg.problem){
        this.pending=null
        if(leg.problem==='missing')return result('Покажите таз, колени и стопы сбоку',false,false)
        this.badLeg??=t
        // Two frames suffice for a lifted foot. A knee-only jump is much
        // more ambiguous, so wait for persistent evidence before resetting.
        const confirmed=t-this.badLeg>=(leg.clear?45:240)
        if(confirmed||!this.phase)this.reset()
        if(!confirmed&&this.phase)return result('Уточняю положение ног',false,false)
        return result(leg.problem==='straight'?'Согните ноги в коленях':
          leg.clear?'Выпрямите ноги для обычных отжиманий':'Неясно положение коленей. Покажите ноги строго сбоку',false,false)
      }
      if(!bridge)this.badLeg=null
    }
    const frames=[0,1].map(s=>readPose(raw,w,h,i,s,this.refs[s],this.soft))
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
        if(!frames.some(Boolean))return result(i===0?'Покажите плечо, локоть и кисть с одной стороны':lostHints[i],false,false)
        return result(frames.some(m=>m?.base)?(i===0?'Замрите, запоминаю упор':'Задержитесь на мгновение'):ex.start)
      }
      this.start=t;this.phase=1;this.last=t
      return result(ex.move)
    }
    const signals=[]
    for(const [s,m] of frames.entries()){
      const ref=this.refs[s]
      if(!ref||!m)continue
      if(m.hidden&&t-ref.supportSeen>(i===0&&this.soft?850:500))continue
      if(dist(m.anchor,ref.anchor)>ref.L*.48||Math.abs(m.L/ref.L-1)>.48)continue
      // When the arm overlaps the torso at the bottom, require an observed
      // bend on the way down and simultaneous shoulder and hip displacement.
      if(m.elbowLost){
        if(!this.soft||ref.bendAt==null||t-ref.bendAt>550)continue
        const low=m.body-ref.body>.245*ref.L&&m.joint-ref.joint>.07*ref.L&&
          m.body-m.anchor.y-(ref.body-ref.anchor.y)>.22*ref.L
        signals.push({down:low,up:false,depth:low?1:this.depth,q:0})
        continue
      }
      if(i===0&&!m.hidden){
        if(ref.flex-m.flex>17&&m.body-ref.body>.09*ref.L)ref.bendAt=t
        else if(m.base)ref.bendAt=null
      }
      if(!m.hidden)ref.supportSeen=t
      if(i===0&&this.phase===1&&!m.hidden&&m.base&&m.flex>=ref.flex-9&&Math.abs(m.body-ref.body)<.15*ref.L){
        this.refs[s]={...blend(ref,m,.1),supportSeen:t}
      }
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
    if((i===0||i===2)&&this.phase===1&&up&&!down&&t-this.start>700){
      for(const [s,m] of frames.entries())if(m?.base&&!this.refs[s]&&m.quality>.45)this.refs[s]={...m,supportSeen:t}
    }
    const match=this.phase===1?down&&!up:up&&!down&&!bridge
    this.depth=Math.max(...reliable.map(v=>v.depth))
    if(!match)this.pending=null
    else if(this.phase===1&&t-this.start>=110&&this.confirm(t,38)){
      this.phase=2;this.peakAt=t;this.depth=1
    }else if(this.phase===2&&t-this.peakAt>=100&&this.confirm(t,48)){
      if(t-this.start>=420){
        if(i===0||i===2)for(const [s,m] of frames.entries()){
          const ref=this.refs[s]
          if(m?.base&&ref&&motion(i,m,ref,this.soft).up)this.refs[s]={...blend(ref,m,.5),supportSeen:t}
        }
        this.phase=1;this.start=t;this.depth=0
        return result(ex.move,true)
      }
      this.reset()
      return result(ex.start)
    }
    if(bridge&&this.phase===2&&up)return result('Задержитесь в упоре, проверяю колени',false,false)
    if(i===0&&this.phase===2&&t-this.peakAt>800)return result('Поднимитесь и выпрямите руки')
    if(i===0&&this.phase===1&&this.depth>.45&&this.depth<1)return result('Ещё немного вниз')
    return result(this.phase===1?ex.move:ex.back)
  }
}
