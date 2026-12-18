import {Dungeon,floors,gifts,record,reward} from './dungeon.js'
import {animate,tools} from './art.js'

const $=s=>document.querySelector(s)
const title='Склеп двух клятв'
const exit='<button class="secondary" data-act="vaultExit">Вернуться в комнату</button>'
const prize=r=>r.coins+' монет · '+r.plans+' ✧ · 5 искр'+(r.chests?' · сундук':'')
export const resetLabel=()=>new Date((Math.floor((Date.now()+3*86400000)/604800000)+1)*604800000-3*86400000).toLocaleString('ru',{weekday:'short',hour:'2-digit',minute:'2-digit'})
export function vaultBanner(){
  return '<canvas class="crypt" width="180" height="46" aria-hidden="true"></canvas>'
}
export function paintGate(){
  const c=$('.crypt')?.getContext('2d')
  if(!c)return
  const {box,line,disk}=tools(c)
  const night='#100e29',violet='#493979',gold='#ffd374'
  box(0,0,180,46,night)
  for(let n=0;n<65;n++)box(n*47%180,n*27%35,1,1,'#d7beff')
  for(let i=0;i<5;i++)box(68-6*i,36+i*2,44+i*12,2,i%2?violet:'#7764a2')
  for(const d of [-1,1]){
    const tint=d<0?'#64eddb':'#ff829c'
    for(let i=0;i<3;i++){
      const x=90+d*(24+23*i)
      box(x-6,9+i*5,13,28,violet);box(x-4,9+i*5,4,26,'#685697')
      box(x-8,6+i*5,17,5,'#8972b7');box(x-8,10+i*5,17,2,night)
      disk(x,23+i*4,11,tint+'24');disk(x,23+i*4,4,tint)
      box(x-1,16+i*4,3,7,tint);box(x-1,22+i*4,2,4,'#ffffce')
    }
    line(90,3,90+16*d,15,3,gold);line(90+d*16,15,90+d*16,35,3,gold)
    const x=90+d*7
    disk(x,24,7,tint+'33')
    for(let j=0;j<4;j++)box(x-j,20+j,2*j+1,9-2*j,tint)
    box(x-1,22,2,3,'white')
  }
}
export function vaultView({p,cards,seat,send,save,show,chat,bindChat}){
  const run=new Dungeon(p,cards,seat,send,save)
  let screen='',time
  const ally=cards[1-seat]
  function display(){
    const {stage,floor,last}=run
    if(stage==='closed')return
    const key=[stage,run.round,...(stage==='camp'?run.ready:stage==='seal'?run.gifts:[])].join('/')
    if(key===screen)return
    screen=key
    if(stage==='sync')return show(title,'<p>Сверяем пройденные этажи с другом…</p>'+exit)
    if(stage==='mismatch'||stage==='expired')return show(title,'<p>'+(stage==='expired'?'Началась новая неделя или часы устройств расходятся.':'Итоги боя различаются. Награда не выдана.')+' Вернитесь в комнату и войдите в склеп заново.</p>'+exit)
    if(stage==='camp'||stage==='complete'){
      const done=stage==='complete',ready=run.ready[seat]
      const status=ready?'Вы готовы. Ждём друга…':run.ready[1-seat]?'Друг готов. Подтвердите вход.':'Для старта нужны двое.'
      const result=!last?'':last.won?'<p class="gold">Этаж '+last.floor+' пройден · '+(last.prize?'+'+prize(last.prize):'награда уже получена')+'</p>':'<p class="warning">Страж устоял. Попробуйте другое усиление или улучшите экипировку. Прогресс сохранён.</p>'
      const map=floors.map(([name],i)=>'<li class="'+(i+1<floor?'cleared':i+1===floor?'here':'')+'"><b>'+(i+1<floor?'✓':i+1)+'</b>'+name+'<small>'+(record(p).paid>i?'Получено':prize(reward(i+1)))+'</small></li>').join('')
      const draft=$('#chat input')?.value||''
      const typing=document.activeElement===$('#chat input')
      show(title,vaultBanner()+result+'<p class="partner"></p>'+
        (done?'<h3>Склеп пройден!</h3><p>Ваш союз разрушил все пять печатей. Сундук можно открыть в «Заданиях».</p>':
        '<h3>Этаж '+floor+' · '+floors[floor-1][0]+'</h3><p class="note">'+floors[floor-1][1]+'. '+floors[floor-1][2]+'</p>'+
        '<button data-act="vaultReady" class="primary" '+(ready?'disabled':'')+'>'+(last&&!last.won?'Повторить этаж':'Готов к бою')+'</button><p class="note" role="status">'+status+'</p>')+
        '<ol class="vaultMap">'+map+'</ol><p class="note">✧ Чертежи для заказа вещей. Награда за каждый этаж выдаётся раз в неделю, даже если сменить напарника. Обновление · '+resetLabel()+'.</p>'+chat+exit)
      $('.partner').textContent='Ваш напарник · '+ally.name
      paintGate();bindChat()
      $('#chat input').value=draft
      if(typing)$('#chat input').focus()
      return
    }
    if(stage==='checking'){
      $('#vaultAction').textContent='Сверяем исход боя с другом…'
      return
    }
    const f=run.f
    if(stage==='seal'){
      const mine=run.gifts[seat],theirs=run.gifts[1-seat]
      const buddy=f.players[1-seat]
      $('#battleText').textContent='Печать остановила бой'
      $('#vaultAction').innerHTML='<p class="partner"></p>'+
        (mine===null?'<p class="note">Выберите дар для друга. Он выберет дар для вас. После обмена страж вернётся с полным здоровьем.</p>'+
        gifts.map(([label,info],i)=>'<button class="gift" data-act="vaultGift" data-id="'+i+'" '+(!buddy.hp&&i!==2?'disabled':'')+'><b>'+label+'</b><small>'+info+'</small></button>').join(''):
        '<p>Ваш дар · '+gifts[mine][0]+'. Ждём напарника…</p>')+
        (theirs===null?'':'<p class="gold">Вам послали дар «'+gifts[theirs][0]+'»</p>')
      $('.partner').textContent=ally.name+' · '+(buddy.hp?buddy.hp+' / '+buddy.max+' HP':'нужна Искра для воскрешения')
      return
    }
    if(stage==='second'){
      time=performance.now()
      $('#vaultAction').textContent='Ваш дар от друга · '+gifts[run.gifts[1-seat]][0]
      stats()
      return
    }
    show('Этаж '+floor+' · '+floors[floor-1][0],'<canvas id="arena"></canvas><div class="fighters"><b></b><b></b></div><p id="battleText"></p><div id="vaultAction" role="status">После первой фазы выберите дар для друга.</div>')
    time=performance.now()
    stats()
    const arena=$('#arena')
    animate(arena,{arena:true,fight:f},()=>{
      if(run.f!==f||!['first','second'].includes(run.stage))return
      const now=performance.now(),before=run.stage
      while(now-time>=50&&run.stage===before){run.tick();time+=50}
      if(!arena.isConnected)return
      stats()
      if(before!==run.stage)display()
    })
  }
  function stats(){
    const {f}=run,b=f.mobs[0]
    document.querySelectorAll('.fighters b').forEach((el,i)=>{
      const v=f.players[i]
      el.textContent=cards[i].name+(i===seat?' (вы)':'')+' · '+v.hp+' HP'+(v.shield?' +'+v.shield:'')
    })
    $('#battleText').textContent=b.name+' · '+b.hp+' HP · '+f.half+'/2'
  }
  display();run.open()
  return {
    receive(m){run.receive(m);display()},
    ready(){if(run.stage==='camp'){run.choose();display()}},
    gift(i){if(run.stage==='seal'){run.choose(i);display()}},
    stop(){run.stop()}
  }
}
