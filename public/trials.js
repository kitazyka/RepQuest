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
