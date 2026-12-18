import {extra} from './starlight.js'
import {week} from './engine.js'

export const roomPrice=35
export const zones=['Стулья','Столы','Кровати','Ковры','На стену','Свет','Растения','Окна']
export const styles=['Таверна','Лес','Сапфир','Корона']
const furniture=[
  ['Дубовый стул','Плетёное кресло','Синее кресло','Алый трон'],
  ['Стол трактирщика','Верстак егеря','Стол алхимика','Бюро короля'],
  ['Походная кровать','Ложе травника','Пуховая постель','Царское ложе'],
  ['Циновка','Листопад','Звёздная дорожка','Ковёр императора'],
  ['Карта долины','Лук охотника','Рунный щит','Парные клинки'],
  ['Медный фонарь','Светлячки','Кристалл луны','Вечное пламя'],
  ['Папоротник','Миниатюрный дуб','Лунный цветок','Золотое дерево'],
  ['Вечер в горах','Лесная заря','Полярная ночь','Закат над замком']
]
export const decor=furniture.flatMap((row,zone)=>row.map((name,style)=>({
  id:zone*4+style,name,zone,style,price:[20,55,120,240][style]+zone*4,
  effect:['+'+(style+1)+' к урону','+'+(style+1)+' мон. за добычу','+'+8*(style+1)+' HP · зелье за отдых раз в день',
    '+'+2*(style+1)+'% к скорости атак','+'+(style+1)+' к броне','+'+2*(style+1)+' с на вопрос',
    '+'+(style+1)+' мон. за сундук · урожай раз в день','+'+(style+1)+' мон. за этаж'][zone]
})))
export const runes=[
  ['Огненный след',65,'Каждая третья атака наносит ещё 40% урона всем врагам.','#ff8a5d'],
  ['Зимняя метка',80,'Каждый четвёртый удар задерживает следующую атаку цели на 0,6 с.','#7adfff'],
  ['Страж рассвета',75,'В начале боя щит поглощает урон в размере 20% от максимума HP.','#facc58'],
  ['Живая вода',100,'Каждая пятая атака возвращает 8% максимального здоровья.','#54dfaf'],
  ['Охота в сумерках',90,'Основной удар наносит на 50% больше урона цели ниже 40% HP.','#d097ff'],
  ['Первый гром',110,'Первый удар наносит двойной урон и достаёт с большого расстояния.','#ff799b']
]
export const tools=[
  ['Стальная кирка',60,'+4 монеты за каждое задание шахты.','#ffd677'],
  ['Песочные часы',55,'+5 секунд на каждый вопрос.','#5cdce9'],
  ['Сумка лекаря',80,'Зелье восстанавливает 50% здоровья вместо 35%.','#ff8499'],
  ['Компас башни',95,'Ещё 1 осколок с каждого босса башни.','#97a8ff'],
  ['Перо переводчика',32,'Каждый пятый верный ответ за день в разделе «Английский» даёт 3 монеты.','#70f6cf'],
  ['Кошель охотника',50,'+3 монеты из сундука без снаряжения.','#ffca74'],
  ['Сапоги альпиниста',68,'+4 монеты за каждый этаж башни.','#91bdff'],
  ['Золотое сито',82,'Каждая третья смена в шахте даёт ещё один осколок.','#ffe290'],
  ['Печать посланника',58,'В письме Миры на 5 монет больше каждый день.','#ff96e2'],
  ['Сумка трофеев',100,'При получении вещи из сундука добавляет 6 монет.','#fa9658']
]
export function initEstate(p){
  p.furniture??=[]
  p.runes??=[]
  p.gadgets??=[]
  p.rune??=null
  p.house??=null
}
export function bonus(p,zone){
  const id=p.house?.[zone]
  return Number.isInteger(id)&&decor[id]?.zone===zone?(id%4)+1:0
}
export function validHouse(h){
  return h==null||Array.isArray(h)&&h.length===zones.length&&h.every((id,i)=>id===null||Number.isInteger(id)&&decor[id]?.zone===i)
}
function pay(p,n){
  if(!Number.isSafeInteger(p.coins)||p.coins<n)return false
  p.coins-=n
  return true
}
export function unlockHouse(p){
  if(p.house||!pay(p,roomPrice))return false
  p.furniture=[0,24]
  p.house=[0,null,null,null,null,null,24,null]
  return true
}
export function furnish(p,id){
  const it=decor[id]
  if(!p.house||!Number.isInteger(id)||!it)return false
  if(!p.furniture.includes(id)){
    if(!pay(p,it.price))return false
    p.furniture.push(id)
  }
  p.house[it.zone]=p.house[it.zone]===id?null:id
  return true
}
export function learn(p,id){
  if(!Number.isInteger(id)||!runes[id])return false
  if(!p.runes.includes(id)){
    if(!pay(p,runes[id][1]))return false
    p.runes.push(id)
  }
  p.rune=p.rune===id?null:id
  return true
}
export function upgrade(p,id){
  if(!Number.isInteger(id)||!tools[id]||p.gadgets.includes(id)||!pay(p,tools[id][1]))return false
  p.gadgets.push(id)
  return true
}
export const clockBonus=p=>bonus(p,5)*2+(p.gadgets?.includes(1)?5:0)+(p.pet===3?8:0)
export function mineState(p,date=new Date()){
  const today=date.toLocaleDateString('sv-SE')
  if(!p.mine)p.mine={total:0}
  const m=p.mine
  if(m.day!==today){m.day=today;m.done=0}
  if(m.week!==week(date)){m.week=week(date);m.jobs=0;m.types=[];m.paid=[]}
  return m
}
export function newJob(p,swap=false,date=new Date(),random=Math.random){
  const m=mineState(p,date)
  if(m.job&&!m.job.paid&&(!swap||m.job.count))return m.job
  const pool=[0,1,2].filter(i=>i!==m.job?.index)
  const index=pool[Math.floor(random()*pool.length)]
  const tier=m.total%3
  return m.job={index,goal:[5,7,9][tier],tier,count:0,active:false,paid:false}
}
export function wage(p,job){
  return job.paid?job.wage:[7,9,12][job.tier]+extra(p,1)+bonus(p,1)+(p.gadgets?.includes(0)?4:0)+(p.pet===2?5:0)
}
export function contracts(m){
  return [['Три жилы',m.done,3,2,'за день'],['Разведчик',m.types.length,3,3,'вида за неделю'],['Глубокая шахта',m.jobs,10,5,'за неделю']]
}
// 0–2 are camera shifts. 3–6 are the four school subjects.
export function studyJob(p,subject){
  const m=mineState(p)
  if(!Number.isInteger(subject)||subject<0||subject>3||m.job?.count&&!m.job.paid)return false
  const tier=m.total%3
  m.job={index:3+subject,tier,goal:[6,9,12][tier],count:0,active:true,paid:false}
  return true
}
export function mineRep(p,index,date=new Date()){
  if(index>2)return null
  return advanceJob(p,index,date)
}
export function advanceJob(p,index,date=new Date()){
  const m=mineState(p,date),j=m.job
  if(!j?.active||j.paid||j.index!==index||j.count>=j.goal)return null
  j.count++
  if(j.count<j.goal)return null
  j.wage=wage(p,j);j.paid=true;j.active=false
  p.coins+=j.wage
  m.total++;m.jobs++;m.done++
  if(!m.types.includes(index))m.types.push(index)
  j.shards=p.gadgets?.includes(7)&&m.total%3===0?1:0
  if(m.done===1&&p.perks?.includes(8))j.shards+=2
  contracts(m).forEach(([,n,t,s],i)=>{
    const key=i?String(i):m.day
    if(n>=t&&!m.paid.includes(key)){j.shards+=s;m.paid.push(key)}
  })
  p.shards=(p.shards||0)+j.shards
  return {coins:j.wage,shards:j.shards}
}
