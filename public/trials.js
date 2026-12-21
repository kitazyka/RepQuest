import {english,math,mix} from './lessons.js'

const duels={
  3:['Мои корни под всей деревней. Чем выдернешь почтовый ящик?',1,6],
  9:['На моём мосту ходят только вверх ногами. Удиви меня!',0,6],
  18:['Отдаю рассвет в обмен на три будильника. Или докажи, что проснёшься сам.',1,10],
  27:['Последнюю строчку письма я проглотил. Восстанови её по памяти.',0,8],
  36:['Не дам остановить поезд, пока все часы не пойдут в одну сторону.',1,12],
  45:['На этой карте нет тебя. Чем докажешь, что ты существуешь?',0,10],
  54:['С чистого листа? Давай. Нарисуй первый шаг.',1,14],
  60:['Без ветра мой флот не сдвинется. Наполни паруса!',0,10],
  66:['Я забрал голоса целого порта. Покажи, как звучит твой.',1,15],
  72:['Как отличить настоящий маяк от его отражения?',0,12]
}
export const hasTrial=wave=>Object.hasOwn(duels,wave)
export function intercept(f){
  const boss=f.mobs[0]
  if(f.demo||!hasTrial(f.wave)||f.tower||f.mode||f.tried||!f.hero.hp||!boss||boss.hp>boss.max*.55)return false
  f.tried=true
  if(f.tactics)for(const m of f.mobs){m.cast=null;m.cool=Math.max(.6,m.cool)}
  // Even a critical hit that would kill the guardian starts the second phase.
  boss.hp=Math.max(boss.hp,Math.ceil(boss.max*.32))
  f.outcome='running'
  const [line,exercise,goal]=duels[f.wave]
  f.trial={line,exercise,goal,done:0,correct:0,total:3+Math.floor(f.wave/24),seen:[]}
  return true
}
export function resolveTrial(f,ok){
  if(!f.trial)return
  const h=f.hero,m=f.mobs[0]
  if(ok){
    m.hp=Math.max(1,m.hp-Math.ceil(m.max*.25))
    m.cool=Math.max(2.5,m.cool)
  }else{
    h.hp=Math.max(0,h.hp-Math.ceil(h.max*.45))
    if(!h.hp)f.outcome='lost'
  }
  delete f.trial
}
export function trials(state,get,show,launch,save){
  const btn=(act,text,id=0)=>'<button class="secondary" data-act="'+act+'" data-id="'+id+'">'+text+'</button>'
  const quit=btn('forfeit','Принять удар и продолжить бой')
  function choose(){
    const f=state.fight,t=f.trial
    if(!t)return
    show('Вторая фаза · '+f.mobs[0].name,'<div class="lore"><b>HP героя · '+f.hero.hp+' / '+f.hero.max+'</b><p>«'+t.line+'»</p></div>'+
      '<p>Разбей щит. Успех отнимет 25% максимального HP босса и задержит его удар. Ошибка или выход отнимут 45% твоего максимального HP.</p>'+
      (get().realm?.pass>=8?btn('trialPass','Разбить щит за 8 повторов или ответов'):'')+
      '<h3>Учёба · '+t.total+' верных подряд</h3><div class="chooseTrial">'+btn('trialQuiz','Английский',0)+btn('trialQuiz','Математика',1)+'</div>'+
      '<h3>Или упражнение</h3>'+btn('trialMove',(t.exercise?'Приседания':'Отжимания')+' · '+t.done+' / '+t.goal)+
      '<p class="note">Без таймера. Можно делать подходами. Для отжиманий действует режим из занятий. Остановись, если тяжело.</p>'+quit)
  }
  function finish(ok,tip=''){
    const f=state.fight
    if(!f.trial)return
    resolveTrial(f,ok)
    show(ok?'Щит разбит':f.hero.hp?'Ответный удар':'Поражение',
      '<p>'+tip+'</p><div class="lore"><b>HP героя · '+f.hero.hp+' / '+f.hero.max+'</b><p>'+
      (ok?'Босс потерял четверть максимального здоровья и оглушён.':'Удар прошёл сквозь броню. Потеряно 45% максимального здоровья.')+'</p></div>'+
      '<button class="primary" data-act="close">'+(f.hero.hp?'Продолжить бой':'Вернуться')+'</button>')
  }
  function quiz(k){
    const f=state.fight,t=f.trial
    if(!t)return
    const q=k?math(f.wave):english(get(),t.seen)
    if(k){
      const a=Number(q.answer),b=Math.max(2,Math.floor(a/5))
      q.options=mix([a,a+1,a+b,a>=b?a-b:a+2*b].map(String),Math.random)
    }else t.seen.push(q.id)
    show('Печать · '+(t.correct+1)+' / '+t.total,'<p>'+q.label+'</p><div class="studyTask">'+q.task+'</div>'+
      '<div class="translations" id="bossQuestion">'+q.options.map(x=>'<button>'+x+'</button>').join('')+'</div>'+quit)
    document.querySelectorAll('#bossQuestion button').forEach((el,i)=>el.onclick=()=>{
      if(!el.isConnected||t!==f.trial)return
      if(q.options[i]!==q.answer)return finish(false,q.tip)
      if(++t.correct===t.total)return finish(true,'Все ответы верны.')
      quiz(k)
    })
  }
  function move(){
    const t=state.fight.trial
    if(!t)return
    t.camera=true
    launch(t.exercise)
  }
  function stop(){
    const t=state.fight.trial
    if(!t?.camera)return false
    t.camera=false
    if(t.done>=t.goal)finish(true,'Повторы засчитаны · '+t.done)
    else choose()
    return true
  }
  return {choose,stop,actions:{trialPass:()=>{
    if(!state.fight?.trial||get().realm?.pass<8||!get().realm)return
    get().realm.pass=0;save()
    finish(true,'Засчитаны восемь повторов или верных ответов.')
  },trialMove:move,trialQuiz:quiz,forfeit:()=>finish(false)}}
}
