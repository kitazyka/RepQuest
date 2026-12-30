import {exercises,sum,progress} from './motion.js'
export * from './motion.js'
import {effort} from './realm.js'
import {charge,sky} from './starlight.js'
export const colors=['#ff7775','#55e3ae','#ffca58','#77baff']
export const skins=['Алый рассвет','Ледяная искра','Золото леса','Дикая мята','Лунная пыль','Роза ветров','Тень дракона']
export const palette=['#ff414c','#26c7ff','#ffba26','#23e991','#ad75ff','#ff78c4','#535274']
export function week(date=new Date()){
  const d=new Date(date)
  d.setDate(d.getDate()-(d.getDay()+6)%7)
  return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')
}
export const initial=()=>({name:'Странник',totals:[0,0,0,0],weekly:[0,0,0,0],weekStudy:[0,0,0,0],week:week(),claimed:[],chests:0,inventory:[0],skin:0,history:[]})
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
