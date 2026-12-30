import {progress} from './motion.js'
import {courses} from './topics.js'
import {english,review,mix} from './lessons.js'

export const levels=['Разминка','Легко','Средне','Сложно','Эксперт']
export const stats=['Сила','Выносливость','Ловкость','Мана']
export const groups=['Все','Ноги','Руки','Грудь','Спина','Корпус']
// Difficulty, target, muscle groups, technique, main stat, tracked pose if suitable.
const data=[
 ['march','Шаг на месте',0,12,[1],'Бёдра, ягодицы','Шагай мягко, по очереди поднимай колени. Один подъём — один шаг.',1,5],
 ['wings','Руки в стороны',0,6,[2],'Плечи, верх спины','Разведи руки до высоты плеч и медленно опусти. Не поднимай плечи к ушам.',2,6],
 ['bend','Боковые наклоны',0,6,[5],'Косые мышцы живота','Плавно наклонись в сторону и вернись в центр. Чередуй стороны, таз оставь на месте.',2,8],
 ['curls','Сгибания рук',0,8,[2],'Бицепсы, предплечья','Прижми локти к бокам. Подтяни кисти к плечам и плавно опусти.',0,4],
 ['reach','Руки вверх',0,6,[2,4],'Плечи, верх спины','Подними руки через стороны в удобном диапазоне и плавно опусти.',2,7],
 ['step','Приставной шаг',0,10,[1],'Бёдра, ягодицы','Шагни в сторону и приставь другую ногу. Повтори в обратную сторону.',1,9],
 ['calf','Подъёмы на носки',1,10,[1],'Икроножные мышцы','Встань рядом с устойчивой опорой. Поднимись на носки и опусти пятки без рывка.',1],
 ['chair','Вставания со стула',1,6,[1],'Ягодицы, передняя часть бедра','Поставь устойчивый стул у стены. Наклонись немного вперёд, встань и снова плавно сядь.',1],
 ['wall','Отжимания от стены',1,6,[2,3],'Грудные мышцы, трицепсы','Ладони на стене на высоте груди. Согни локти и приблизь грудь к стене. Оттолкнись, сохраняя корпус прямым.',0],
 ['knees','Отжимания с колен',1,5,[2,3,5],'Грудь, трицепсы, живот','Опирайся на ладони и колени. Плечи, таз и колени на одной линии. Опусти грудь и оттолкнись.',0,0],
 ['bridge','Ягодичный мост',1,8,[1,5],'Ягодицы, задняя часть бедра','Ляг на спину, стопы на полу. Подними таз до линии плеч и коленей. Опусти без прогиба в пояснице.',1],
 ['squat','Приседания',2,8,[1,5],'Квадрицепсы, ягодицы','Отведи таз назад и присядь на комфортную глубину. Колени направь по линии носков. Поднимись на полной стопе.',1,1],
 ['abs','Подъёмы корпуса',2,6,[5],'Прямая мышца живота, сгибатели бедра','Ляг на спину, согни колени. Подними корпус до комфортной высоты, не тяни голову руками. Медленно вернись.',2,2],
 ['push','Отжимания',2,5,[2,3,5],'Грудь, трицепсы, мышцы живота','Упрись ладонями в пол. Опускай грудь и таз вместе. Выжми себя вверх, сохраняя прямую линию корпуса.',0,0],
 ['plank','Планка',2,20,[5,2],'Глубокие мышцы живота, плечи','Локти под плечами, опора на предплечья и носки. Удерживай спину ровно, дыши спокойно.',1],
 ['lunge','Выпады назад',2,6,[1,5],'Ягодицы, квадрицепсы','Шагни назад, плавно согни ноги и вернись в стойку. Чередуй ноги. Передняя стопа на полу.',2],
 ['pull','Подтягивания',3,3,[4,2],'Широчайшие мышцы спины, бицепсы','Используй надёжный турник. Подтянись без раскачки, направляя локти вниз. Плавно опустись в вис.',0,3],
 ['climb','Скалолаз',3,12,[5,1,2],'Пресс, плечи, сгибатели бедра','Из упора на ладонях поочерёдно подтягивай колени к груди. Сохраняй таз ровным.',2],
 ['pause','Присед с паузой',3,8,[1,5],'Бёдра, ягодицы, корпус','Присядь на удобную глубину. Задержись на две секунды и встань, удерживая пятки на полу.',1],
 ['chairHold','Стульчик у стены',3,25,[1],'Квадрицепсы, ягодицы','Прижми спину к стене и плавно опустись до удобной глубины. Не задерживай дыхание.',1],
 ['slow','Медленные отжимания',4,8,[3,2,5],'Грудь, трицепсы, корпус','Из высокого упора опускайся три секунды. Поднимись без рывка. Сохраняй прямую линию от плеч до пяток.',0],
 ['single','Мост на одной ноге',4,10,[1,5],'Ягодицы, задняя часть бедра, пресс','В положении моста выпрями одну ногу. Подними таз, не разворачивая его. Половину повторов сделай на другой ноге.',1],
 ['tuck','Подъём коленей в висе',4,6,[4,5,2],'Пресс, предплечья, широчайшие','В устойчивом висе на турнике плавно подтяни колени к груди. Опускай ноги без раскачки.',2],
 ['chin','Подтягивания с паузой',4,5,[4,2],'Бицепсы, широчайшие мышцы спины','На надёжном турнике подтянись без рывка. Задержись на секунду вверху, затем медленно опустись.',0]
]
export const moves=data.map(([id,name,tier,target,tags,muscles,tip,stat,pose])=>({
  id,name,tier,target,tags,muscles,tip,stat,pose,timed:['plank','chairHold'].includes(id),
  gain:id==='knees'?.25:[.5,.75,2,3,4][tier]
}))
export const findMove=id=>moves.find(m=>m.id===id)
export const day=(d=new Date())=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
export function migrate(saved,dark=false){
  const old=saved?.profile
  const p={name:'Странник',xp:0,stats:[0,0,0,0],tier:1,streak:0,last:0,best:0,history:[],words:{},topics:{},wins:[0,0,0],dark,quiet:false,coat:0,days:{},reps:0,sets:0}
  if(!old)return p
  if(!Array.isArray(old.totals)||old.totals.length>10||old.totals.some(n=>!Number.isFinite(n)))throw Error('profile')
  const {xp,stats}=progress(old)
  if(![...stats,xp].every(Number.isFinite))throw Error('profile')
  return {...p,xp,stats,name:old.name||p.name,reps:old.totals.reduce((a,b)=>a+b,0),words:old.words||{},topics:old.school?.topics||{},
    wins:old.school?.wins?.slice(0,3)||[0,0,0],last:old.sky?.last||0,streak:old.sky?.streak||0,best:old.sky?.best||0,
    sets:old.history?.length||0,history:(old.history||[]).slice(0,80).map(h=>({id:moves.find(m=>m.pose===h.i&&m.id!=='knees')?.id,n:h.count,at:h.session})).filter(h=>h.id&&Number.isFinite(h.at))}
}
export function daily(p,date=day()){
  const warm=moves.filter(m=>m.tier===0)
  const pool=moves.filter(m=>m.tier===p.tier)
  const first=warm[date%warm.length],path=[first]
  // Rotate through different movement groups, keeping one option without a bar.
  for(let i=1;i<3;i++){
    const choices=pool.filter(m=>!path.includes(m))
    const score=m=>path.reduce((n,done)=>n+(done.tags[0]===m.tags[0]?4:0)+2*Number(done.stat===m.stat)+Number(done.tags.some(tag=>m.tags.includes(tag))),0)
    const at=(date+i)%choices.length
    path.push([...choices.slice(at),...choices.slice(0,at)].sort((a,b)=>score(a)-score(b))[0])
  }
  if(p.plan?.date===date&&p.plan.tier===p.tier)return p.plan.ids.map(findMove)
  return path
}
export function replaceMove(p,id,date=day()){
  const path=daily(p,date)
  const slot=path.findIndex(m=>m.id===id)
  const alt=moves.filter(m=>m.tier<=p.tier&&!path.includes(m)&&!['pull','chin','tuck'].includes(m.id)&&!(p.days[date]?.[m.id]>=m.target))
  if(slot===-1||!alt.length)return
  const same=alt.filter(m=>m.tier===findMove(id).tier)
  const pool=same.length?same:alt
  const next=pool[(p.plan?.swaps||0)%pool.length]
  path[slot]=next
  p.plan={ids:path.map(m=>m.id),date,tier:p.tier,swaps:(p.plan?.swaps||0)+1}
  return next.id
}
// Activity is counted in local calendar days. Earlier profiles have only
// exercise counts here, so no reset or backfilled lesson dates are needed.
export const styles=[
  {name:'Походный',days:0},
  {name:'Лунный',days:3},
  {name:'Солнечный',days:7}
]
export function active(d){
  return !!d&&(d.study>=3||moves.some(m=>d[m.id]>0))
}
export const activeDays=p=>Object.values(p.days).filter(active).length
export const canWear=(p,i)=>Number.isInteger(i)&&!!styles[i]&&activeDays(p)>=styles[i].days
function lightFlame(p,date){
  if(p.last<date){
    p.streak=p.last===date-1?p.streak+1:1
    p.last=date;p.best=Math.max(p.best,p.streak)
  }
}
export function record(p,id,amount,session,date=day()){
  const m=findMove(id)
  if(!m||!Number.isInteger(amount)||amount<1||amount>999)return 0
  let entry=p.history[0]
  if(entry?.at!==session||entry.id!==id){
    entry={id,n:0,at:session};p.history.unshift(entry);p.history.length=Math.min(80,p.history.length)
    p.sets++
  }
  entry.n+=amount
  if(!m.timed)p.reps+=amount
  const gain=amount*m.gain/(m.timed?5:1)
  p.stats[m.stat]+=gain
  if(id==='pull'||id==='chin')p.stats[1]+=2*amount
  let xp=gain*5
  const d=p.days[date]??={}
  d[id]=(d[id]||0)+amount
  if(!d.bonus&&daily(p,date).every(item=>d[item.id]>=item.target)){
    d.bonus=true;xp+=20
  }
  p.xp=Math.round(100*(p.xp+xp))/100
  lightFlame(p,date)
  return xp
}
export function question(p,subject,topic,seen=[]){
  if(subject===0&&topic===-1){
    const q=english(p,seen)
    return {...q,subject,topic,why:q.tip}
  }
  const key=subject*100+topic,unit=courses[subject][topic],cursor=p.topics[key]?.cursor||0
  const index=cursor%unit.size
  let seed=((key+1)*7919+cursor*104729)>>>0
  const q=unit.make(index,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
  return {...q,subject,topic,key,index,options:mix(q.options,Math.random)}
}
export function answer(p,q,index,date=day()){
  if(q.done||index<0||index>=q.options.length)return
  q.done=true
  const ok=q.answer===q.options[index]
  if(q.topic===-1)review(p,q.id,ok)
  if(!ok)return false
  if(q.topic!==-1){
    const t=p.topics[q.key]??={cursor:0,known:[]}
    if(!t.known.includes(q.index))t.known.push(q.index)
    t.cursor++;delete t.retry
  }
  p.wins[q.subject]++;p.xp+=5;p.stats[3]++
  const d=p.days[date]??={}
  d.study=(d.study||0)+1
  if(d.study>=3)lightFlame(p,date)
  return true
}
