import {bonusLine} from './scholar.js'
import {standing,register,nextBonus} from './learning.js'
import {lessons,review,mix} from './lessons.js'
import {colors,progress} from './engine.js'

export const drills=[
 ['Перевод','+1 к силе','Выбери перевод на русский'],
 ['Пропуск','+1 к выносливости','Какое слово пропущено?'],
 ['Наоборот','+1 к ловкости','Выбери английское слово'],
 ['Собери фразу','+2 к мане','Расставь слова по порядку']
]
const day=()=>new Date().toLocaleDateString('sv-SE')
const words=en=>en.replace(/[.?!]$/,'').split(' ')
export function lesson(p,mode,now=Date.now(),random=Math.random){
  const history=p.study?.recent||[]
  const scoreCount=standing(p,0).n
  const limit=scoreCount<5?40:scoreCount<15?60:80
  const pool=mix(lessons.filter(l=>{
    if(l.family>=limit||history.includes(l.family))return false
    const stage=[0,1,0,2][mode]
    const long=stage===2&&p.words[l.id-l.stage*20+40]?.wins>=2
    return l.stage===(long?3:stage)
  }),random)
  const score=l=>{
    const w=p.words[l.id]
    if(w?.due<=now)return 0
    if(!w&&p.words[l.id-l.stage*20]?.wins)return 1
    if(!w&&l.family>=40&&l.family>=limit-20)return 1
    return !w?2:3
  }
  const card=pool.sort((a,b)=>score(a)-score(b))[0]
  const root=lessons[card.id-card.stage*20]
  const distractors=mix(lessons.filter(l=>!l.stage&&l.family<limit&&l.family!==card.family),random).slice(0,2)
  const field=mode===0?'ru':'en'
  const answer=mode===3?words(card.en).join(' '):root[field]
  const options=mode===3?mix(words(card.en),random):mix([answer,...distractors.map(l=>l[field])],random)
  if(mode===3&&options.join(' ')===answer)options.push(options.shift())
  return {mode,card,answer,options,task:mode===0?root.en:card.ru,
    gap:mode===1?card.en.replace(root.en,'____'):'',
    example:mode===3?root:lessons[root.id+40]}
}
export function mark(p,q,choice,now=Date.now()){
  if(q.done)return null
  q.done=true
  const correct=q.answer===choice
  const before=progress(p)
  const s=p.study??={points:[0,0,0,0],recent:[]}
  if(s.day!==day()){s.day=day();s.today=0}
  s.recent=[...s.recent,q.card.family].slice(-5)
  review(p,q.card.id,correct,now)
  let coins=0
  if(correct){
    q.bonus=register(p,0)
    s.points[q.mode]+=(q.mode===3?2:1)+q.bonus.stat
    s.today++
    if(s.today%5===0&&p.gadgets?.includes(4)){coins=3;p.coins+=coins}
    p.chests+=progress(p).zone-before.zone
  }
  return {correct,coins}
}

export function classroom(get,show,save,refresh){
  const $=s=>document.querySelector(s)
  let mode=0,streak=0
  function redraw(){
    const s=get().study
    $('#studyToday').textContent='Сегодня · '+(s?.day===day()?s.today:0)
  }
  function ask(){
    if($('#sayWord'))window.speechSynthesis?.cancel()
    const q=lesson(get(),mode),chosen=[],assemble=mode===3
    const [title,gain,label]=drills[mode]
    const preview=gain.replace(/\d/,n=>Number(n)+nextBonus(get()))
    show(title,'<div class="studyBar"><b style="color:'+colors[mode]+'">'+preview+'</b><span>Серия · '+streak+'</span></div>'+
      '<p>'+label+'</p><div class="studyTask">'+q.task+(q.gap?'<small>'+q.gap+'</small>':'')+'</div>'+
      (assemble?'<div id="placed" aria-live="polite">Нажимай слова ниже</div>':'')+
      '<div id="wordOptions" class="'+(assemble?'tiles':'translations')+'">'+q.options.map(x=>'<button type="button">'+x+'</button>').join('')+'</div>'+
      (assemble?'<button id="undoWord" class="secondary" disabled>Убрать последнее слово</button>':'')+
      '<div id="studyResult" aria-live="polite"></div>')
    const buttons=[...document.querySelectorAll('#wordOptions button')]
    const phrase=()=>chosen.map(i=>q.options[i]).join(' ')
    function place(){
      $('#placed').textContent=phrase()||'Нажимай слова ниже'
      $('#undoWord').disabled=!chosen.length
    }
    function answer(value){
      if(q.done)return
      const {correct,coins}=mark(get(),q,value)
      streak=correct?streak+1:0
      save();refresh()
      buttons.forEach((b,i)=>{
        b.disabled=true
        if(!assemble&&q.options[i]===q.answer)b.classList.add('right')
        if(!assemble&&!correct&&q.options[i]===value)b.classList.add('wrong')
      })
      if(assemble){$('#wordOptions').hidden=true;$('#undoWord').hidden=true}
      $('#content .studyBar span').textContent='Серия · '+streak
      $('#studyResult').innerHTML='<div class="feedbackCard"><strong class="'+(correct?'wonWord':'missWord')+'">'+
        (correct?'Верно! '+gain.replace(/\d/,n=>Number(n)+q.bonus.stat):'Пока без очков. Повторим позже.')+'</strong>'+
        (correct?bonusLine(q.bonus,coins):'')+
        '<p><b lang="en">'+q.card.en+'</b> — '+q.card.ru+'</p><small>'+q.example.en+' — '+q.example.ru+'</small>'+
        ('speechSynthesis' in window?'<button id="sayWord" class="link">Послушать</button>':'')+'</div>'+
        '<button class="primary" id="nextWord">Дальше</button><button class="secondary" data-act="close">Завершить</button>'
      if($('#sayWord'))$('#sayWord').onclick=()=>{
        speechSynthesis.cancel()
        const utterance=new SpeechSynthesisUtterance(q.card.en)
        utterance.lang='en-US';utterance.rate=.85;speechSynthesis.speak(utterance)
      }
      $('#nextWord').onclick=ask
      $('#nextWord').scrollIntoView({block:'nearest'})
    }
    buttons.forEach((button,i)=>button.onclick=()=>{
      if(!assemble)return answer(q.options[i])
      chosen.push(i);button.disabled=true;place()
      if(chosen.length===buttons.length)answer(phrase())
    })
    if(assemble)$('#undoWord').onclick=()=>{buttons[chosen.pop()].disabled=false;place()}
  }
  return {redraw,begin(i){mode=i;streak=0;ask()}}
}
