import {challenge} from './learning.js'
import {lessons,mix,review} from './lessons.js'
import {sky,stamp} from './starlight.js'
const words=lessons.filter(l=>!l.stage)
const day=()=>stamp(new Date())
export function validTrail(t){
  return t===undefined||!!t&&[t.solved,t.claimed,t.total].every(n=>Number.isSafeInteger(n)&&n>=0)
    &&t.claimed<=t.solved&&Boolean(t.total)===Boolean(t.claimed)
    &&Number.isSafeInteger(t.reviewed??0)&&(t.reviewed??0)>=0&&(t.reviewed??0)<=t.solved
    &&Number.isInteger(t.record??0)&&(t.record??0)>=0&&(t.record??0)<=12
}
export function trailWords(p,now=Date.now()){
  const offset=(stamp(new Date(now))*3)%words.length
  const list=words.slice(offset).concat(words.slice(0,offset))
  const due=l=>p.words[l.id]?.due<=now?p.words[l.id].due:Number.MAX_SAFE_INTEGER
  return list.sort((a,b)=>due(a)-due(b)).slice(0,4)
}
export function trailStatus(p){
  const {reps,answers}=challenge(p),t=p.trail
  const paid=t?.claimed===day(),total=t?.total||0
  const scores=[Math.min(3,reps),Math.min(3,answers),t?.solved===day()?1:0]
  const n=Number(scores[0]===3)+Number(scores[1]===3)+scores[2]
  return {scores,n,paid,total,reward:(total+1)%7===0?20:8}
}
export function finishTrail(p,started,deck=[],missed=new Set()){
  if(started!==day())return false
  const t=p.trail??={claimed:0,total:0}
  if(deck.length&&t.reviewed!==started){
    for(const w of deck)review(p,w.id,!missed.has(w.id))
    t.reviewed=started
  }else if(t.solved===started)return false
  t.solved=started
  return true
}
export function claimTrail(p){
  const {n,paid,reward}=trailStatus(p)
  if(n!==3||paid)return false
  p.trail.claimed=day();p.trail.total++
  sky(p).sparks+=reward
  return true
}
// A new tree for each clear. The camp lights up after seven walks.
function grove(canvas,total,n){
  canvas.width=152;canvas.height=34
  const c=canvas.getContext('2d')
  const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)}
  rect(0,0,152,34,'#343764')
  for(let j=0;j<20;j++)rect(j*37%152,j*j%14,1,1,'#ffecad')
  rect(112,3,7,7,'#fff09a');rect(110,2,7,6,'#343764')
  for(let x=0;x<152;x++){
    let h=Math.floor(13+3*Math.sin(x*.15)+4*Math.cos(x*.05))
    rect(x,h,1,34-h,'#415081')
    h=21+Math.floor(Math.sin(x*.16)*2)
    rect(x,h,1,34-h,'#278277');rect(x,h,1,2,'#83cb8b')
    rect(x,28+Math.floor(2*Math.cos(x*.09)),1,3,'#ecb875')
  }
  for(let i=0;i<7;i++){
    const x=10+i*17,y=23+Math.floor(Math.sin(x*.16)*2),lit=i<(total?1+(total-1)%7:0)
    rect(x-1,y-7,3,8,'#412e49')
    for(let j=0;j<14;j++){
      const r=1+Math.floor(j*.35)+j%4
      rect(x-r,y-18+j,2*r,1,lit?'#125065':'#293558')
      rect(x-r,y-18+j,r,1,lit?'#6de99d':'#4a6182')
    }
    if(lit){rect(x-1,y-20,2,4,'#fff493');rect(x-2,y-19,4,2,'#ffe086')}
  }
  rect(126,17,17,10,'#191933');rect(128,18,13,9,'#a96253')
  for(let i=0;i<11;i++)rect(134-i,8+i,2*i+1,1,i===10?'#311d46':'#fa7056')
  rect(134,20,5,7,'#3f2847');rect(129,20,3,4,total>=7?'#fff38d':'#442c54')
  for(let j=0;j<3;j++)rect(126+j*6,29,4,2,j<n?'#fff6b8':'#68495a')
}
export function trails(get,show,save,refresh){
  let selected=0
  try{selected=localStorage.getItem('rq-discipline')==='1'?1:0}catch{}
  const el=id=>document.getElementById(id)
  function redraw(remote){
    const tab=remote?0:selected
    el('disciplines').hidden=!!remote
    ;[document.querySelector('.training'),el('academy'),el('trail')].forEach((panel,i)=>{
      panel.hidden=i!==tab
      if(i<2)el('disciplines').children[i].setAttribute('aria-pressed',String(i===tab))
      else el('trailLink').hidden=!!remote||tab===2
    })
    const {scores,n,total,reward,paid}=trailStatus(get())
    el('trailCount').textContent=paid?'✓':n+'/3'
    if(tab!==2)return
    const names=['Повторы с камерой','Верные ответы на уроках','Память · лесные пары']
    el('trail').innerHTML='<div class="row"><h2>Роща следопыта</h2><b>Деревьев · '+total+'</b></div><canvas id="grove"></canvas>'+
      names.map((name,i)=>{
        const goal=i===2?1:3,done=paid||scores[i]===goal
        return '<button class="waypoint '+(done?'done':'')+'" data-act="'+(i===2?'pairs':'discipline')+'" data-id="'+i+'"><b>'+(done?'✓':i+1)+'</b>'+name+'<span>'+(i===2?(done?'Ещё раз':'Играть'):scores[i]+' / '+goal)+' ›</span></button>'
      }).join('')+
      '<button class="waypoint alt" data-act="patrol">Или пройди «Огни дозора»<span>Рекорд '+(get().trail?.record||0)+' ›</span></button>'+
      '<p>Задания обновляются в полночь. Каждое седьмое дерево приносит 20 искр. До бонуса ещё деревьев — '+(7-total%7)+'.</p>'+
      '<button data-act="plant" class="primary" '+(n<3||paid?'disabled':'')+'>'+(paid?'Дерево посажено ✓':'Посадить дерево · +'+reward+' ✦')+'</button>'
    grove(el('grove'),total,n)
  }
  function patrol(){
    const profile=get(),started=day()
    const symbols=['☀','◆','✦','☾']
    show('Огни дозора','<p>Запомни порядок огней и повтори его. Начни с трёх. За пять огней засчитывается задание на память. Дальше можно побить свой рекорд.</p>'+
      '<div id="signals">'+symbols.map((v,i)=>'<button disabled>'+v+'<small>'+(i+1)+'</small></button>').join('')+'</div>'+
      '<p id="watch" role="status"></p><button id="signalStart" class="primary">Начать</button>')
    const steps=el('signals'),hint=el('watch'),start=el('signalStart')
    const buttons=Array.from(steps.children)
    const code=Array.from({length:12},()=>Math.floor(Math.random()*4))
    const wait=ms=>new Promise(r=>setTimeout(r,ms))
    let size=3,position=0
    const lock=flag=>buttons.forEach(b=>b.disabled=flag)
    hint.textContent='Рекорд · '+(profile.trail?.record||0)
    start.onclick=async()=>{
      position=0;lock(true);start.disabled=true
      start.textContent='Смотри на огни'
      for(let j=0;j<size;j++){
        await wait(240)
        if(!steps.isConnected||!el('modal').open)return
        const lit=buttons[code[j]]
        hint.textContent='Огонь '+(j+1)+' из '+size+' · '+(code[j]+1)
        lit.className='lit'
        await wait(560)
        lit.className=''
      }
      hint.textContent='Твой ход · 0 / '+size
      start.textContent='Повтори по порядку'
      lock(false)
    }
    buttons.forEach((b,i)=>b.onclick=()=>{
      if(profile!==get()||started!==day()){
        lock(true);hint.textContent='День или профиль изменился. Открой дозор заново.';refresh();return
      }
      if(i!==code[position]){
        hint.textContent='Здесь был огонь '+(code[position]+1)+'. Попробуй ещё раз.'
        lock(true);start.disabled=false;start.textContent='Повторить показ';return
      }
      hint.textContent='Твой ход · '+(++position)+' / '+size
      if(position<size)return
      lock(true)
      const t=profile.trail??={claimed:0,total:0,solved:0}
      t.record=Math.max(size,t.record||0)
      const won=size===5&&finishTrail(profile,started)
      save();refresh()
      hint.textContent=(won?'Задание выполнено! ':'Верно! ')+'Рекорд · '+t.record
      if(size===12){start.textContent='Все огни зажжены!';return}
      start.disabled=false;size++;start.textContent='Дальше · '+size+(size===4?' огня':' огней')
    })
  }
  function pairs(){
    const profile=get(),started=day(),deck=trailWords(profile)
    const cards=mix(deck.flatMap(w=>[w.en,w.ru]),Math.random)
    const missed=new Set()
    let open=null,locked=false,count=0,tries=0
    show('Лесные пары','<p>Открой два камня. Найди каждому английскому слову перевод. После этого проверь себя на четырёх словах.</p><div id="stones">'+
      cards.map((_,i)=>'<button aria-label="Камень '+(i+1)+'">✦</button>').join('')+
      '</div><p id="pairHint" role="status">Найдено 0 из 4</p>')
    const grid=el('stones'),hint=el('pairHint')
    const match=word=>deck.find(w=>w.en===word||w.ru===word)
    const cover=i=>{
      const b=grid.children[i]
      b.textContent='✦';b.className='';b.setAttribute('aria-label','Камень '+(i+1))
    }
    grid.onclick=e=>{
      const b=e.target.closest('button')
      if(!b||locked||b.disabled)return
      const i=Array.from(grid.children).indexOf(b)
      if(i===open)return
      b.textContent=cards[i];b.removeAttribute('aria-label');b.className='up'
      if(open===null){open=i;return}
      const j=open,w=match(cards[j])
      open=null;tries++
      if(w!==match(cards[i])){
        locked=true
        hint.textContent=w.en+' — '+w.ru+' · '+match(cards[i]).en+' — '+match(cards[i]).ru
        setTimeout(()=>{cover(i);cover(j);locked=false},1300)
        return
      }
      count++;b.disabled=grid.children[j].disabled=true
      hint.textContent=w.en+' — '+w.ru+' · '+count+' / 4'
      if(count!==4)return
      quiz(0)
    }
    function quiz(i){
      if(i===deck.length)return complete()
      const current=deck[i]
      show('Проверка · '+(i+1)+' / 4','<p>Выбери перевод слова</p><h2 class="recall">'+current.en+'</h2><div id="answers">'+
        mix(deck,Math.random).map(w=>'<button class="secondary">'+w.ru+'</button>').join('')+'</div><p role="status" id="answerHint"></p>')
      const group=el('answers')
      group.onclick=e=>{
        const b=e.target.closest('button')
        if(!b||b.disabled)return
        if(b.textContent===current.ru){quiz(i+1);return}
        missed.add(current.id)
        b.disabled=true
        el('answerHint').textContent=current.en+' — '+current.ru+'. Найди правильную пару.'
      }
    }
    function complete(){
      if(profile!==get()||started!==day()){
        show('Задание завершено','<p>День или профиль изменился. Открой задание заново.</p>')
        refresh();return
      }
      const updated=finishTrail(profile,started,deck,missed)
      if(updated){save();refresh()}
      show('Четыре пары собраны','<p>Ходов · '+tries+' · С первого раза '+(4-missed.size)+' / 4'+(updated?' · Задание выполнено':' · Повторение')+'</p>'+
        deck.map(w=>'<p class="pairLine"><b>'+w.en+'</b> '+w.ru+'</p>').join('')+
        (missed.size&&updated?'<p>Слова с ошибками вернутся в очередь повторения через 10 минут.</p>':'')+
        '<button class="primary" data-act="close">К тропе</button>')
    }
  }
  return {redraw,actions:{discipline:i=>{
    selected=i
    if(i<2)try{localStorage.setItem('rq-discipline',String(i))}catch{}
    redraw(false)
    window.scrollTo(0,0)
  },pairs,patrol,plant:()=>{if(claimTrail(get()))save();refresh()}}}
}
