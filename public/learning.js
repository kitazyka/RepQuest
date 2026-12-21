import {effort} from './realm.js'
import {lessonBonus,bonusLine,owlPanel,owlGuide} from './scholar.js'
import {charge} from './starlight.js'
import {advanceJob} from './estate.js'
import {progress,sum,rollover} from './engine.js'
import {mix,lessons} from './lessons.js'
import {courses} from './topics.js'

const labels=['Английский','Русский язык','Математика','Логика','Тренировки']
const ranks=[
 ['Новичок','Путешественник','Переводчик','Дипломат','Полиглот'],
 ['Читатель','Корректор','Редактор','Летописец','Хранитель слова'],
 ['Ученик','Вычислитель','Алгебраист','Аналитик','Архимед'],
 ['Наблюдатель','Сыщик','Тактик','Стратег','Оракул'],
 ['Рекрут','Следопыт','Боец','Гвардеец','Чемпион']
]
const gains=['выносливости','ловкости','мане','силе']
const today=()=>new Date().toLocaleDateString('sv-SE')
const oldScore=p=>p.study?sum(p.study.points.slice(0,3))+Math.floor(p.study.points[3]/2):0
export function standing(p,k){
  const n=k===4?sum(p.totals):p.school?.wins[k]??(k===0?oldScore(p):0)
  const step=k===4?25:10,level=1+Math.floor(n/step)
  const i=[1,2,4,8,16].filter(t=>t<=level).length-1
  return {n,step,level,title:ranks[k][i],next:ranks[k][i+1],limit:([2,4,8,16][i]-1)*step}
}
export function register(p,k){
  effort(p)
  const data=p.school??={wins:[oldScore(p),0,0,0],topics:{},day:'',daily:0}
  if(data.day!==today()){data.day=today();data.daily=0}
  data.daily++;data.wins[k]++
  rollover(p);p.weekStudy[k]++
  const bonus=lessonBonus(p,data.daily,charge(p,'lessons'))
  bonus.land=p.realm.wood
  if(p.perks?.includes(9)&&data.daily===12){p.plans++;bonus.plan=true}
  if(p.mine?.job?.active&&p.mine.job.index===k+3){
    bonus.mine=advanceJob(p,k+3)||{progress:p.mine.job.count+' / '+p.mine.job.goal}
  }
  return bonus
}
export function validSchool(data){
  if(data===undefined)return true
  const nat=n=>Number.isSafeInteger(n)&&n>=0&&n<1e8
  return !!data&&Array.isArray(data.wins)&&data.wins.length===4&&data.wins.every(nat)&&
    nat(data.daily)&&typeof data.day==='string'&&data.topics&&typeof data.topics==='object'&&
    Object.entries(data.topics).every(([key,v])=>{
      const size=courses[Math.floor(key/100)]?.[key%100]?.size
      return /^\d{1,3}$/.test(key)&&size&&v&&nat(v.cursor)&&Array.isArray(v.known)&&v.known.every(n=>nat(n)&&n<size)&&
        (v.retry==null||nat(v.retry)&&v.retry<size)
    })
}
const dailyAnswers=(p,day)=>p.school?.day===day?p.school.daily:0
export const nextBonus=p=>Number(dailyAnswers(p,today())%3===2)
export function challenge(p){
  const day=today()
  const midnight=new Date().setHours(0,0,0,0)
  const reps=sum(p.history.filter(h=>h.session>=midnight&&h.session<=Date.now()).map(h=>h.count))
  const answers=dailyAnswers(p,day)
  return {reps,answers,paid:p.school?.paid===day,ready:reps>=5&&answers>=5}
}
export function balanceChest(p){
  const c=challenge(p)
  if(!c.ready||c.paid)return false
  p.school.paid=today();p.chests++
  if(p.story?.[17]===0)p.plans++
  if(p.story?.[17]===1)p.coins+=15
  return true
}
export function task(p,key,random=Math.random){
  const k=Math.floor(key/100),topic=courses[k][key%100],data=p.school?.topics[key]
  const index=data?.retry??((data?.cursor||0)%topic.size)
  // Reopening an unfinished problem keeps the same numbers, including after an error.
  let seed=((key+1)*7919+(data?.cursor||0)*104729)>>>0
  const q=topic.make(index,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
  return {...q,options:mix(q.options,random),key,k,index}
}
export function solve(p,q,choice){
  if(q.done||!q.options.includes(choice))return
  q.done=true
  const correct=choice===q.answer
  const before=progress(p)
  if(!p.school)p.school={wins:[oldScore(p),0,0,0],topics:{},day:'',daily:0}
  const data=p.school.topics[q.key]??={cursor:0,known:[]}
  if(correct){
    q.bonus=register(p,q.k)
    const s=p.study??={points:[0,0,0,0],recent:[],today:0}
    s.points[(q.k+1)%4]+=1+q.bonus.stat
    if(q.k===0){
      if(s.day!==today()){s.day=today();s.today=0}
      s.today++
    }
    p.chests+=progress(p).zone-before.zone
    if(!data.known.includes(q.index))data.known.push(q.index)
    data.cursor++;delete data.retry
  }else data.retry=q.index
  return correct
}
const $=s=>document.querySelector(s)
const btn=(a,t,id=0,main=false)=>'<button class="'+(main?'primary':'secondary')+'" data-act="'+a+'" data-id="'+id+'">'+t+'</button>'
function badge(p,k){
  const a=standing(p,k)
  return '<div class="merit"><strong>'+labels[k]+' · Ур. '+a.level+'</strong><b>'+a.title+'</b><progress value="'+a.n%a.step+'" max="'+a.step+'"></progress><small>'+(k===4?'Повторов':'Верных ответов')+' · '+a.n+' · до уровня ещё '+(a.step-a.n%a.step)+(a.next?'<br>«'+a.next+'» после '+a.limit:'')+'</small></div>'
}
export function learning(get,show,save,refresh){
  function redraw(){
    const p=get(),a=standing(p,0),c=challenge(p)
    owlPanel(p,c.answers)
    $('#englishRank').textContent='Ур. '+a.level+' · '+a.title
    $('#merits').textContent=c.ready&&!c.paid?'Забрать сундук за баланс':'Звания и сундук за баланс'
    document.querySelectorAll('#subjects small').forEach((el,i)=>el.textContent='Ур. '+standing(p,i+1).level)
  }
  function merits(){
    const p=get(),c=challenge(p)
    show('Путь героя','<div class="lore"><b>Баланс дня</b><p>Повторы · '+Math.min(5,c.reps)+'/5   ·   Ответы · '+Math.min(5,c.answers)+'/5</p><small>За пять физических повторов и пять верных ответов в уроках — сундук в «Заданиях».'+(p.story?.[17]===0?' Ещё +1 чертёж от школы.':p.story?.[17]===1?' Ещё +15 монет с ярмарки.':'')+'</small>'+
      (c.paid?'<p>Сундук получен</p>':c.ready?btn('balanceChest','Получить сундук',0,true):'')+'</div>'+
      labels.map((_,k)=>badge(p,k)).join('')+'<p class="note">Звания показывают игровую практику. Уровень языка здесь не соответствует шкале CEFR.</p>')
  }
  function subjects(k){
    const p=get()
    const learned=lessons.filter(l=>l.stage===0&&p.words[l.id]?.wins>=2).length
    show(labels[k],badge(p,k)+(k===0?'<p>Закреплено слов · '+learned+' / 80. Для закрепления ответьте верно дважды с интервалом хотя бы в день.</p><p class="note">В переводах с 6-го верного ответа появляются путешествия, с 16-го — действия и привычки.</p>'+btn('book','Учебник и повторение')+'<h3>Грамматика</h3>':'')+
      '<p class="note">+1 к '+gains[k]+' за ответ. Выберите тему. В начале каждого урока есть правило и пример.</p>'+
      courses[k].map((t,i)=>{
        const id=k*100+i,d=p.school?.topics[id]
        return '<button class="course" data-act="topic" data-id="'+id+'"><b>'+(i+1)+'</b><span>'+t.title+'<small>'+(d?.retry!=null?'Повторить ошибку · ':'')+(d?.known.length||0)+' / '+t.size+'</small></span>›</button>'
      }).join('')+btn('merits','Все звания'))
  }
  function topic(id){
    const k=Math.floor(id/100),t=courses[k][id%100]
    show(t.title,'<div class="lore"><b>Как это работает</b><p>'+t.rule+'</p></div><div class="feedbackCard">'+t.example+'</div>'+
      btn('practiceTopic','Начать · 3 задания',id,true)+btn('subjects','Выбрать тему',k))
  }
  function practiceTopic(id,n=1){
    const q=task(get(),id),{k}=q,t=courses[k][id%100]
    const before=standing(get(),k)
    show(t.title,'<div class="studyBar"><b>Задание '+n+' / 3</b><span>+'+(1+nextBonus(get()))+' к '+gains[k]+'</span></div>'+
      '<div class="studyTask">'+q.task+'</div><div class="translations" id="quiz">'+q.options.map(a=>'<button>'+a+'</button>').join('')+'</div>'+
      '<details><summary>Посмотреть правило</summary><p>'+t.rule+'</p><p>'+t.example+'</p></details><div id="review" aria-live="polite"></div>')
    const buttons=[...document.querySelectorAll('#quiz button')]
    buttons.forEach((b,i)=>b.onclick=()=>{
      if(q.done)return
      const ok=solve(get(),q,q.options[i])
      save();refresh()
      buttons.forEach((el,j)=>{
        el.disabled=true
        if(q.options[j]===q.answer)el.classList.add('right')
        else if(i===j)el.classList.add('wrong')
      })
      const a=standing(get(),k),next=ok&&n===3
      $('#review').innerHTML='<div class="feedbackCard"><strong class="'+(ok?'wonWord':'missWord')+'">'+
        (ok?'Верно! +'+(1+q.bonus.stat)+' к '+gains[k]:'Ответ · '+q.answer)+'</strong>'+(ok?bonusLine(q.bonus):'')+'<p>'+q.why+'</p>'+
        (before.level<a.level?'<b>Уровень '+a.level+' · '+a.title+'</b>':'')+'</div>'+
        (next&&courses[k][id%100+1]?btn('topic','Новая тема · '+courses[k][id%100+1].title,id+1,true):'')+
        '<button id="nextQuiz" class="'+(next?'secondary':'primary')+'">'+(next?'Ещё три задания':ok?'Дальше':'Попробовать ещё раз')+'</button>'+btn('subjects','Все темы',k)
      $('#nextQuiz').onclick=()=>practiceTopic(id,next?1:ok?n+1:n)
      $('#nextQuiz').scrollIntoView({block:'nearest'})
    })
  }
  return {redraw,actions:{scholar:()=>owlGuide(get(),challenge(get()).answers,show),subjects,topic,practiceTopic,merits,balanceChest:()=>{if(balanceChest(get())){save();refresh()}merits()}}}
}
