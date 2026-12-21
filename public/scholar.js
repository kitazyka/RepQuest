import {sky} from './starlight.js'

// Only register() advances the counter, once per accepted correct answer.
export const prizes=[
  [3,'6 монет','coins',6],[6,'5 искр','sparks',5],
  [10,'Сундук','chests',1],[15,'10 искр','sparks',10]
]
export function lessonBonus(p,n,sparks){
  const reward=prizes.find(([goal])=>goal===n)
  if(reward){
    const [,,key,value]=reward
    const wallet=key==='sparks'?sky(p):p
    wallet[key]=(wallet[key]||0)+value
  }
  return {stat:Number(n%3===0),reward:reward?.[1],sparks}
}
export function bonusLine(bonus,coins=0){
  const text=[bonus.land?'Владения · +1 дерева и работа для отряда':'',bonus.stat?'Бонус +1 уже учтён':'',bonus.sparks?'+1 искра':'',coins?'+3 монеты':'',bonus.plan?'+1 чертёж':''].filter(Boolean)
  return (text.length?'<small class="lessonExtra">'+text.join(' · ')+'</small>':'')+
    (bonus.mine?'<button class="secondary" data-act="mine">Шахта · '+(bonus.mine.progress||'+'+bonus.mine.coins+' монет · +'+bonus.mine.shards+' осколков')+' ›</button>':'')+
    (bonus.reward?'<b class="owlPrize">Совёнок принёс награду · '+bonus.reward+'</b>':'')
}
function owl(canvas,step){
  const c=canvas.getContext('2d')
  c.clearRect(0,0,42,38)
  const ink='#222143',gold='#ffb745',cream='#fff0c7',rust='#aa5153',blue='#469899'
  function rect(x,y,w,h,t){c.fillStyle=t;c.fillRect(x,y,w,h)}
  function oval(x,y,r,w,t){
    for(let i=-r;i<=r;i++){
      const span=Math.round(w*Math.sqrt(1-i*i/(r*r)))
      rect(x-span,y+i,span*2+1,1,t)
    }
  }
  // An owl on a book gains glasses, a scholar's cap and a star.
  rect(4,29,34,8,ink);rect(6,30,30,5,blue);rect(9,31,26,3,cream)
  rect(26,32,3,6,rust);rect(4,31,1,4,blue)
  oval(20,21,10,12,ink);oval(20,21,9,10,rust);oval(20,24,6,7,cream)
  for(const d of [-1,1]){
    const x=20+d*6
    rect(x-3,28,6,3,ink);rect(x-2,28,4,2,gold)
    oval(20+d*10,22,6,3,ink);oval(20+d*10,21,5,2,'#dc7a4c')
    rect(19+d*9,8,4,8,ink)
    oval(x,16,8,7,ink);oval(x,16,7,6,'#ef9b57')
    oval(x,17,6,6,step>=2?blue:rust);oval(x,17,5,5,cream)
    if(step){
      rect(x-1,15,3,5,ink);rect(x-1,15,1,2,'white')
    }else rect(x-2,18,5,1,ink)
  }
  rect(18,19,5,3,gold);rect(19,22,3,1,rust)
  if(step>=3){
    rect(13,5,15,6,ink)
    for(let i=0;i<5;i++)rect(8+Math.abs(2-i)*4,3+i,25-Math.abs(2-i)*8,1,i===4?ink:'#57549d')
    rect(31,6,1,8,gold);rect(30,12,3,3,gold)
  }
  if(step===4)for(const x of [4,37]){rect(x,4,1,7,gold);rect(x-2,7,5,1,gold);rect(x,7,1,1,cream)}
}
const $=id=>document.getElementById(id)
export function owlPanel(p,n){
  const step=prizes.filter(([goal])=>goal<=n).length
  const next=prizes[step]
  owl($('owl'),step)
  $('lessonGoal').textContent=next?n+' / '+next[0]+' верных · '+next[1]:n+' верных · Все подарки получены'
  $('feathers').innerHTML=prizes.map(([goal])=>'<i class="'+(goal<=n?'lit':'')+'"></i>').join('')
}
export function owlGuide(p,n,show){
  show('Совёнок дня','<div class="owlStory"><canvas width="42" height="38" id="bookOwl"></canvas><span>Сегодня верных ответов <b>'+n+'</b></span></div>'+
    '<p>Занимайся любым предметом. Каждый третий правильный ответ за день даёт +1 к характеристике урока. Ошибки не сбрасывают счётчик.</p>'+
    prizes.map(([goal,label])=>'<div class="scholarStep '+(n>=goal?'paid':'')+'"><span>'+goal+' верных</span><strong>'+label+'</strong><b>'+(n>=goal?'✓':'')+'</b></div>').join('')+
    '<p class="note">Награды приходят автоматически. В полночь начинается новый день. Тренировка с камерой не требуется.</p>'+
    (p.chests?'<button class="primary" data-act="claim" data-id="-1">Открыть сундук · в запасе '+p.chests+'</button>':'')+
    '<button class="secondary" data-act="close">Вернуться к учёбе</button>')
  owl($('bookOwl'),prizes.filter(([goal])=>goal<=n).length)
}
