export const exercises=[
  {name:'Отжимания',gain:[2,0,0],hint:'Поставьте телефон сбоку у пола. В кадре должны быть видны плечи, локти, кисти и ноги. Начните в упоре на прямых руках.',start:'Примите упор на прямых руках',move:'Согните руки',back:'Вернитесь в упор'},
  {name:'Приседания',gain:[0,2,0],hint:'Поставьте телефон сбоку на уровне таза. Отойдите до тех пор, пока плечи и стопы не будут видны. Начните стоя.',start:'Встаньте боком, выпрямите ноги',move:'Присядьте',back:'Вернитесь в стойку'},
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
  p.history.length=Math.min(50,p.history.length)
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
const ids=[[11,13,15,23,25,27],[11,23,25,27],[11,23,25,27],[11,13,15,23]]
export function readPose(raw,w,h,i,side){
  if(!raw?.length)return null
  const p=raw.map(v=>({...v,x:v.x*w,y:v.y*h}))
  function quality(s){
    return Math.min(...ids[i].map(j=>{
      const v=raw[j+s]
      return v&&v.x>.01&&v.x<.99&&v.y>.01&&v.y<.99?v.visibility??1:0
    }))
  }
  const s=side??(quality(0)>=quality(1)?0:1)
  if(quality(s)<.58||i===3&&quality(1-s)<.58)return null
  const [a,e,r,b,k,f]=[11,13,15,23,25,27].map(j=>p[j+s])
  const L=dist(a,b)
  if(L<Math.min(w,h)*.12)return null
  const elbow=angle(a,e,r),knee=angle(b,k,f)
  const vertical=(b.y-a.y)/L
  let base=false,peak=false,travel=0,anchor
  if(i===0){
    if(Math.abs(vertical)>.62||angle(a,b,f)<143||knee<135||r.y<a.y+.12*L)return null
    base=elbow>151;peak=elbow<106;travel=(a.y-r.y)/L;anchor=r
  }else if(i===1){
    if(vertical<.38||f.y<=k.y||b.y>f.y-.25*L)return null
    base=knee>156&&vertical>.8;peak=knee<109;travel=(b.y-f.y)/L;anchor=f
  }else if(i===2){
    if(f.y>b.y+.45*L||k.y>b.y-.12*L||knee>145)return null
    base=Math.abs(vertical)<.27;peak=vertical>.68&&angle(a,b,k)<72
    travel=vertical;anchor=b
  }else{
    const other=angle(p[12-s],p[14-s],p[16-s])
    if(vertical<.7||r.y>a.y+.12*L||p[16-s].y>p[12-s].y+.12*L)return null
    base=Math.min(elbow,other)>147;peak=Math.max(elbow,other)<99&&(a.y-r.y)<.52*L
    travel=(r.y-a.y)/L;anchor=r
  }
  return {base,peak,travel,anchor,L,s}
}

// Lock the visible side and support point until the whole movement is complete.
export class Counter{
  constructor(i){this.i=i;this.reset()}
  reset(){this.ref=null;this.phase=0;this.since=null;this.last=null;this.frames=0}
  step(raw,w,h,time){
    return this.update(readPose(raw,w,h,this.i,this.ref?.s),time)
  }
  update(m,t){
    const ex=exercises[this.i]
    if(this.last!==null&&t-this.last>420)this.reset()
    const result=(hint,rep=false)=>({hint,rep,phase:this.phase})
    if(!m){
      this.since=null;this.frames=0
      return result('Проверьте положение в кадре')
    }
    this.last=t
    if(this.ref&&(dist(m.anchor,this.ref.anchor)>this.ref.L*.38||Math.abs(m.L/this.ref.L-1)>.38||this.phase&&t-this.start>14000))this.reset()
    const delta=m.travel-(this.ref?.travel??0)
    const match=this.phase===0?m.base:this.phase===1?m.peak&&delta>[.18,.32,.4,.32][this.i]:m.base&&Math.abs(delta)<.26
    if(!match){this.frames=0;this.since=null}
    else{
      this.since??=t
      this.frames++
      if(this.frames>=2&&t-this.since>=(this.phase?55:400)){
        this.since=null;this.frames=0
        if(!this.phase){this.ref=m;this.start=t;this.phase=1}
        else if(this.phase===1&&t-this.start>=180)this.phase=2
        else if(this.phase===2&&t-this.start>=540){
          this.phase=1;this.ref=m;this.start=t
          return result(ex.move,true)
        }
      }
    }
    return result([ex.start,ex.move,ex.back][this.phase])
  }
}
