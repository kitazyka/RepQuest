import {standing} from './learning.js'
import {sky} from './starlight.js'
import {exercises} from './engine.js'
import {tools} from './art.js'

export const subjects=['Английский','Русский язык','Математика','Логика']
const people=[
  [0,'Мира','Из гавани опять пришла посылка с надписью “fragile”. Ивор думает, что это имя дракона. Поможешь перевести накладные?',0,4,10,12,'sparks',6,'искр','#62d5bc'],
  [1,'Липа','На рынке считают булочки дюжинами, а платят поштучно. Проверь сдачу или помоги разгрузить телегу.',2,1,12,15,'plans',1,'чертёж','#d997ea'],
  [2,'Ивор','Бочка выдержала штурм, а лестница — нет. Покажешь новобранцам отжимания? Можно вместо этого разобрать нашу тактику.',3,0,14,10,'potions',2,'зелья','#8eb7ec'],
  [3,'Тео','В указе пропала запятая. По нему теперь надо «кормить нельзя казнить» пирожки. Спаси придворного пекаря!',1,5,12,24,'shards',2,'осколка','#fb7666'],
  [4,'Нокс','Башня перепутала полки с этажами. Мне нужен знаток загадок или смельчак для разминки перед подъёмом.',3,7,15,18,'sparks',8,'искр','#aaa3ef'],
  [5,'Владыка','Подал заявку в школу добрых дел. На вступительном экзамене английский. А я только «бу» умею.',0,2,20,15,'chests',1,'сундук','#da8bf7']
]
const day=()=>new Date().toLocaleDateString('sv-SE')
const total=(p,i,k)=>k?p.totals[people[i][4]]||0:standing(p,people[i][3]).n
export function request(p,i,k){
  if(!p.house||!people[i]||p.story.length<=people[i][0])return
  const jobs=p.errands??={}
  if(!jobs[i]||jobs[i].day!==day())jobs[i]={day:day()}
  const job=jobs[i],person=people[i]
  if(job.paid)return {paid:true}
  if((k===0||k===1)&&job.kind==null){
    job.kind=k;job.before=total(p,i,k)
  }
  if(job.kind==null)return {}
  const count=total(p,i,job.kind)-job.before,goal=person[5+job.kind]
  if(k===2&&count>=goal){
    const wallet=person[7]==='sparks'?sky(p):p
    wallet[person[7]]+=person[8];job.paid=true
    return {paid:true}
  }
  return {count,goal,kind:job.kind}
}
export function squareActions(get,show,commit,launch,navigate){
  const button=(act,i,text)=>'<button class="secondary" data-act="'+act+'" data-id="'+i+'">'+text+'</button>'
  function talk(i,k){
    const p=get(),job=request(p,i,k)
    if(!job)return
    if(k!=null)commit()
    const [,name,words,subject,exercise,n,m,,value,label]=people[i]
    const visit=job.kind==null?'':job.kind?exercises[exercise].name:subjects[subject]
    show(name+' · Площадь','<div class="lore"><b>'+name+'</b><p>'+words+'</p></div>'+
      '<h3>'+(job.paid?'Получено':'Награда')+' · '+value+' '+label+'</h3>'+
      (job.paid?'<p>Спасибо за помощь! Завтра у меня будет новое поручение.</p>':
        job.kind==null?'<p>Выбери одно поручение на сегодня. Прогресс пойдёт с момента принятия.</p>'+
        button('acceptStudy',i,subjects[subject]+' · '+n+' верных ответов')+button('acceptMove',i,exercises[exercise].name+' × '+m):
        '<p>'+visit+' · '+Math.min(job.count,job.goal)+' / '+job.goal+'</p>'+
        (job.count>=job.goal?button('collectRequest',i,'Получить награду'):button('startRequest',i,'Начать · '+visit)+
        '<p class="note">Занимайся в обычном режиме и вернись за наградой до полуночи. Поручение можно выполнить за несколько подходов.</p>'))+
      button('square',0,'На площадь'))
  }
  return {talk:i=>talk(i),acceptStudy:i=>talk(i,0),acceptMove:i=>talk(i,1),collectRequest:i=>talk(i,2),
    startRequest:i=>{
      const job=request(get(),i)
      if(job?.kind===1)launch(people[i][4])
      if(job?.kind===0)navigate(people[i][3]?'subjects':'drill',people[i][3])
    }}
}
export function neighbors(p){
  return people.filter(([chapter])=>p.story.length>chapter).map(([,name],id)=>{
    const task=p.errands?.[id],active=task?.day===day()&&task.kind!=null
    const ready=active&&!task.paid&&total(p,id,task.kind)-task.before>=people[id][5+task.kind]
    return {id,name,active,ready,paid:active&&task.paid,x:42+86*(id%3),y:id<3?102:170,w:13,h:6,key:'talk',label:name+(ready?' · забрать':active&&task.paid?' ✓':' · поговорить')}
  })
}
export function street(c,t){
  const {box,disk}=tools(c)
  box(0,0,256,216,'#8bd2dd')
  for(let n=0;n<17;n++)disk(n*16,60,28+n%4*4,n%2?'#376865':'#407c6a')
  box(0,65,256,151,'#77ad63');box(10,73,236,133,'#a97159')
  for(let j=0;j<13;j++)for(let i=0;i<13;i++){
    box(11+i*18,74+j*10,17,9,['#dca977','#e8bd88','#e5b47c'][(i+j*j)%3])
  }
  for(const [x,roof] of [[10,'#b2554f'],[96,'#486e94'],[182,'#aa4c53']]){
    box(x,29,64,43,'#503443');box(x+2,29,60,41,'#ffe0a6')
    box(x+46,10,8,16,'#7a4547')
    for(let i=0;i<22;i++)box(x-3+i,34-i,70-i*2,2,i%5?roof:'#713e4b')
    box(x+24,44,16,27,'#71404a')
    for(const n of [6,45]){box(x+n,42,13,16,'#523d50');box(x+n+2,44,9,12,'#ffd57c');box(x+n+6,44,1,12,roof)}
  }
  for(let i=0;i<55;i++){
    const x=i%2?i%10:246+i%10,y=77+i*31%130
    disk(x,y,4,'#487e51');disk(x,y,1,i%3?'#fff5b0':'#fac0ad')
  }
  for(let i=0;i<9;i++)box((i*41+t/100)%255,6+i*7,3,2,'#fff2c7')
}
export function citizen(c,v){
  const {box,disk}=tools(c),{x,y,id}=v
  const cloth=people[id][10],ink='#29213b'
  disk(x,y,4,'#67465277',3)
  for(const d of [-1,1])box(x+d*5-3,y-9,6,9,ink)
  box(x-9,y-23,19,18,ink);box(x-7,y-23,15,16,cloth);box(x-7,y-13,15,3,ink)
  box(x-10,y-35,21,17,ink);box(x-8,y-32,17,12,id===5?'#b9a2ff':'#ffd09d')
  for(const d of [-1,1])box(x+d*4-1,y-28,2,4,ink)
  const hair=['#bd4e3b','#ebe9dc','#456386','#974b29','#504574','#652c76'][id]
  box(x-10,y-35,21,6,hair);box(x-10,y-31,3,7,hair)
  box(x-3,y-21,6,1,'#aa5965');box(x-2,y-17,5,4,'#ffe9ae')
  box(x-7,y-14,6,2,'#ffffff48');box(x-9,y-11,4,3,'#fec395')
  box(x-2,y-14,5,4,'#ffc459');box(x-1,y-13,3,2,ink)
  if(id===1||id===4){disk(x-8,y-35,5,hair);box(x+7,y-32,3,10,hair)}
  if(id===3||id===5)box(x+7,y-34,4,10,hair)
  if(id===2){box(x-10,y-36,21,6,cloth);box(x-3,y-41,5,6,'#ed6366');box(x-6,y-41,6,3,'#eb9070')}
  if(id===0||id===3)box(x-11,y-36,23,6,id===3?'#ffc459':cloth)
  if(id===1||id===4)for(const d of [-1,1]){disk(x+d*4,y-27,4,ink);disk(x+d*4,y-27,3,'#d7efff')}
  if(id===3)box(x-2,y-42,5,8,'#ffc459')
  if(id===3||id===5)for(const d of [-1,1])box(x+d*8-2,y-41,5,7,'#ffd055')
  if(id===2)box(x-10,y-25,21,6,cloth)
  if(id===0)box(x-13,y-32,27,3,ink)
}
