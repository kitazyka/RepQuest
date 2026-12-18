import {neighbors,street,citizen} from './square.js'
import {petArt} from './costumes.js'
import {tools,knight} from './art.js'
import {equipment} from './battle.js'
import {wood,windowView,furnishing,glow} from './interiors.js'
import {decor} from './estate.js'
import {familiar,workstation} from './sprites.js'
import {themes,stations,dailyUse} from './market.js'

const $=s=>document.querySelector(s)
const ink='#160f2e',gold='#ffd379',light='#fff9c9'
const standard=['','','','#ffc17d','#443552','#553853','#864647']
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function furniture(c,id,x,y,t){
  const [a,b]=[[26,102],[46,91],[148,89],[96,96],[37,49],[145,40],[159,104],[94,61]][Math.floor(id/4)]
  c.save();c.translate(x-a,y-b);furnishing(c,id,t);c.restore()
}
function backdrop(c,p,wing,t,lit){
  const {box,line,disk}=tools(c)
  const [,,,glint,stone,brick,floor]=themes[p.theme]||standard
  box(0,0,256,216,ink)
  for(let y=0;y<8;y++)for(let j=-1;j<12;j++){
    const x=22*j+(y%2)*11
    box(x,y*9,21,8,(y+j+1)%3?stone:brick)
    box(x+1,y*9,19,1,'#ffffff14')
  }
  for(let y=0;y<15;y++)for(let j=-1;j<6;j++){
    const x=49*j+(y%3)*16,h=65+y*10
    box(x,h,48,9,floor)
    box(x,h,48,9,['#28133522','#ffce930a','#180e293d','#341d4433'][(j+y*7+1)%4])
    box(x+1,h,46,1,'#ffd9a73a');box(x+6,h+4,17,1,'#130f2a22')
    for(const n of [2,44])box(x+n,h+4,2,2,'#190c2d60')
  }
  wood(c,0,63,255,6)
  for(const x of [3,67,156,246])wood(c,x,0,7,67)
  for(const x of [4,68,158,246])line(x,23,x+(x<140?18:-18),5,4,'#81444a')
  wood(c,0,1,255,6)
  for(const x of [0,250])wood(c,x,68,6,147)
  wood(c,0,210,255,6)
  if(p.theme>=6)for(let i=0;i<36;i++){
    const x=9+i*47%232,y=9+(i*29+Math.floor(t/(p.theme===6?40:140)))%51
    if(p.theme===6)line(x,y,x-2,y+5,1,'#a6cffa88')
    if(p.theme===7&&i<7){line(x,7,x,20,1,ink);disk(x,21,5,glint);box(x-3,20,7,2,light)}
    if(p.theme===8)disk(x,y,i%2+1,'#deefffaa')
    if(p.theme===9){disk(x,14,4,ink);disk(x,14,3,glint);box(x-1,13,3,3,stone)}
    if(p.theme===10){disk(x,10+i*13%50,1,light);if(i%6===0)box(x-2,10+i*13%50,5,1,glint)}
    if(p.theme===11){line(x,7,x,8+i%17,2,'#477c53');disk(x,9+i%17,2,'#6dad5e');disk(x,y,1,glint)}
  }
  if(!wing){
    c.save();c.translate(20,0);windowView(c,p.house[7]==null?0:p.house[7]%4,t);c.restore()
    if(p.house[4]!=null)furniture(c,p.house[4],39,49,t)
    else for(const y of [26,44]){
      wood(c,19,y,40,4)
      for(let j=0;j<7;j++){
        const h=7+(y+j*7)%6,x=22+j*5
        box(x,y-h,4,h,[glint,'#c24e50','#6c93ce','#579581'][(j+y)%4])
        box(x,y-4,4,1,gold)
      }
    }
    if(lit&&p.house[5]!=null)furniture(c,p.house[5],170,37,t)
    else{line(171,6,171,33,1,ink);disk(171,33,6,ink);disk(171,33,4,lit?glint:'#595672')}
    if(lit)glow(c,171,34,26,glint)
    if(p.house[3]!=null)furniture(c,p.house[3],129,155,t)
    else{
      for(const [w,h,color] of [[85,48,ink],[81,44,glint],[79,42,'#572544'],[69,32,'#7b3357']])box(128-(w>>1),152-(h>>1),w,h,color)
      for(const d of [-1,1])for(let i=-2;i<3;i++)line(128+i*13-5,152+14*d,128+i*13,152+9*d,1,gold)
    }
  }else{
    for(const x of [20,85]){
      wood(c,x,47,37,5)
      for(let j=0;j<5;j++){
        const a=x+4+j*7,b=43-j%2
        box(a-1,b-8,3,7,light);disk(a,b,3,['#69cda7','#ff778e','#8bacf9'][j%3])
        box(a,b-2,1,2,light)
      }
    }
    line(13,10,153,16,1,ink)
    for(let i=0;i<10;i++){
      const y=12+i*.6|0,x=18+14*i
      const color=[glint,'#97fff5','#ff87a4'][i%3]
      glow(c,x,y,8,color);disk(x,y,2,color)
    }
    for(const x of [41,125,209])for(const y of [98,174]){
      box(x-28,y-7,57,15,'#2a153978');wood(c,x-24,y-6,48,8)
      for(const d of [-1,1])wood(c,x+d*20,y+2,3,4)
    }
  }
  // An illuminated door doubles as a walkable passage between rooms.
  disk(213,34,20,ink);box(193,34,41,38,ink)
  disk(213,34,17,glint);box(196,34,35,34,glint)
  for(let j=0;j<5;j++)wood(c,198+6*j,29+Math.abs(2-j)*2,5,37-Math.abs(2-j)*2)
  disk(222,50,2,gold)
  wood(c,191,68,45,5)
  for(const x of [13,241]){
    glow(c,x,52,15,glint);box(x-3,46,7,12,ink);box(x-2,47,5,8,glint);box(x-1,48,3,6,light)
  }
  for(let j=0;j<16;j++)box(9+(j*47%235),9+((j*23+Math.floor(t/470))%54),1,1,glint)
}
export function places(p,wing){
  const out=[]
  const add=(x,y,key,label,w=0,h=0,id=null)=>out.push({x,y,key,label,w,h,id})
  add(213,68,'door',wing?'В гостиную':'В мастерскую')
  if(wing){
    for(let i=0;i<6;i++){
      const owned=p.stations?.includes(i)
      const action=['Сварить зелье','Открыть сейф','Искать звезду','Отдать 12 монет за 2 осколка','Собрать мёд','Забрать сундук'][i]
      add(41+84*(i%3),98+76*Math.floor(i/3),i,owned?action:'Установить · '+stations[i][0],28,10)
    }
  }else{
    add(39,51,'book','Изучать английский')
    add(114,53,'window','Полюбоваться видом')
    add(171,43,'lamp','Переключить свет')
    const data=[[47,166,'chair','Присесть',16,8],[46,101,'table','Почитать летопись',26,11],
      [206,111,'bed','Отдохнуть · зелье',28,13],[210,178,'plant','Собрать урожай',13,8]]
    for(const [i,v] of data.entries()){
      const id=p.house[[0,1,2,6][i]]
      if(id!=null)add(...v,id)
    }
  }
  return out
}
export function free(x,y,objects){
  return x>=16&&x<=240&&y>=78&&y<=202&&!objects.some(o=>o.w&&Math.abs(x-o.x)<o.w+4&&Math.abs(y-o.y)<o.h+3)
}
// A small navigation grid routes taps around beds, pots and workbenches.
export function route(start,target,objects){
  const nodes=[{...start,prev:-1}],seen=new Set()
  let best=0
  for(let i=0;i<nodes.length;i++){
    const v=nodes[i]
    if(distance(v,target)<distance(nodes[best],target))best=i
    if(distance(v,target)<3)break
    for(const [a,b] of [[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){
      const x=v.x+4*a,y=v.y+4*b,k=Math.round(x)+Math.round(y)*256
      if(seen.has(k)||!free(x,y,objects)||!free(v.x+2*a,v.y+2*b,objects))continue
      seen.add(k);nodes.push({x,y,prev:i})
    }
  }
  const path=[]
  for(let i=best;i>0;i=nodes[i].prev)path.push(nodes[i])
  return path.reverse()
}
export function explore(p,show,commit,guest=false,busy=()=>false,navigate,outside=false){
  const btn=(act,text)=>'<button class="secondary" data-act="'+act+'">'+text+'</button>'
  show(guest?'В гостях':outside?'Деревенская площадь':'Дом героя',
    (guest?'<h3 id="hostName"></h3>':'')+
    '<div class="houseBar"><b id="roomName"></b><strong id="homeWallet"></strong></div>'+
    '<canvas id="interior" class="walk" width="256" height="216" tabindex="0" aria-label="Комната. Нажмите на пол или предмет. Стрелки или WASD для движения, пробел для действия."></canvas>'+
    '<div id="homeHint" role="status"></div><div class="houseActions"><button id="interact" class="primary"></button><button id="changeRoom" class="secondary"></button></div>'+
    (outside?(p.story.length?'<div class="houseMenu locals">'+neighbors(p).map(v=>'<button data-act="talk" data-id="'+v.id+'">'+v.label.replace(' · поговорить','')+'</button>').join('')+'</div>':'<p>Победи босса на волне 3 и прочитай первую главу. Мира вернётся в деревню.</p>'+btn('journal','В летопись')):guest?btn('backToFriend','К карточке друга'):'<div class="houseMenu">'+btn('decorateHouse','Мебель')+btn('stations','Станки')+btn('themes','Отделка')+'</div>'+btn('square','Выйти на площадь · поручения жителей'))+
    '<p class="note">Коснись пола или предмета. На ПК можно бегать стрелками или WASD, пробел — действие.</p>')
  if(guest)$('#hostName').textContent=p.name
  const canvas=$('#interior'),c=canvas.getContext('2d'),gear=equipment(p)
  const {disk,box}=tools(c),action=$('#interact'),hint=$('#homeHint')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  let wing=false,objects,player,companion,walk=[],target=null,face=1,lit=true,seat=false,last=0,steps=0
  const keys=new Set()
  const wallet=()=>{$('#homeWallet').textContent=guest?'Осмотр':'◉ '+p.coins+'   ✦ '+p.shards}
  function enter(next){
    wing=next;objects=outside?neighbors(p):places(p,wing);walk=[];target=null;seat=false
    player=outside?{x:85,y:194}:{x:128,y:wing?134:160}
    companion={x:player.x-22,y:player.y+5}
    $('#roomName').textContent=outside?'Поручения дня':wing?'Мастерская':'Гостиная'
    $('#changeRoom').textContent=outside?'Домой':wing?'Гостиная':'Мастерская'
    hint.textContent=outside?'Коснись жителя или выбери его имя ниже.':guest?'Осматривай вещи друга без сбора наград.':'Выбери предмет со звёздочкой.'
    wallet()
  }
  const anchor=o=>({x:o.x,y:Math.max(82,o.y+(o.w?o.h+11:12))})
  const near=()=>objects.filter(o=>distance(player,anchor(o))<26).sort((a,b)=>distance(player,anchor(a))-distance(player,anchor(b)))[0]
  function go(x,y,object){
    target=object||null
    seat=false
    walk=route(player,target?anchor(target):{x,y},objects)
    hint.textContent=object?object.label:'Выбери предмет со звёздочкой.'
  }
  function interact(){
    const o=near()
    if(!o)return
    if(outside)return navigate('talk',o.id)
    if(o.key==='door')return enter(!wing)
    if(o.key==='lamp'){lit=!lit;hint.textContent=lit?'Фонарь снова горит.':'В комнате зажглись звёзды.';return}
    if(o.key==='window'){hint.textContent=['Далеко за перевалом мерцает огонь.','По тропе в лесу скачет заяц.','Звёзды отражаются в реке.','Закат окрасил башни в золото.'][p.house[7]%4];return}
    if(o.key==='chair'){seat=!seat;hint.textContent=seat?'Плащ можно наконец расправить.':'Пора в путь!';return}
    if(guest){
      hint.textContent=wing?p.stations?.includes(o.key)?stations[o.key][0]:'Свободное место':decor[o.id]?.name||'Полка с книгами'
      return
    }
    if(o.key==='book'||o.key==='table'||wing&&!p.stations?.includes(o.key)){
      return navigate(wing?'stations':o.key==='book'?'drill':'journal')
    }
    if(busy()){hint.textContent='Дождись завершения боя.';return}
    hint.textContent=dailyUse(p,o.key)
    commit();wallet()
  }
  function update(dt){
    let dx=0,dy=0
    for(const key of keys){
      if(['ArrowRight','KeyD'].includes(key))dx++
      if(['ArrowLeft','KeyA'].includes(key))dx--
      if(['ArrowDown','KeyS'].includes(key))dy++
      if(['ArrowUp','KeyW'].includes(key))dy--
    }
    const from={...player}
    if(dx||dy){
      walk=[];target=null;seat=false
      const stride=dt*106/Math.hypot(dx,dy)
      if(free(player.x+dx*stride,player.y,objects))player.x+=dx*stride
      if(free(player.x,player.y+dy*stride,objects))player.y+=dy*stride
    }else if(walk.length){
      let left=dt*111
      while(left>0&&walk.length){
        const point=walk[0],d=distance(player,point)
        if(left>=d){player.x=point.x;player.y=point.y;walk.shift();left-=d}
        else{player.x+=(point.x-player.x)*left/d;player.y+=(point.y-player.y)*left/d;break}
      }
    }
    if(player.x!==from.x)face=Math.sign(player.x-from.x)
    const gap=distance(companion,player)
    if(gap>20){
      const ratio=Math.min(dt*125/gap,1)
      companion.x+=(player.x-companion.x)*ratio;companion.y+=(player.y-companion.y)*ratio
    }
    const moved=distance(player,from)
    steps+=moved
    return moved>0
  }
  function frame(now){
    if(!canvas.isConnected||!canvas.closest('dialog[open]')){listeners.abort();return}
    const interval=walk.length||keys.size||distance(player,companion)>20?28:110
    if(now-last<interval){requestAnimationFrame(frame);return}
    const moving=update(Math.min(.05,(now-last)/1000))
    last=now
    const t=reduced?0:now,o=near()
    const label=!o?(walk.length?'В пути…':'Подойди ближе'):seat?'Встать':guest&&!['door','chair','lamp','window'].includes(o.key)?'Осмотреть':o.label
    if(action.textContent!==label)action.textContent=label
    action.disabled=!o||!!walk.length
    if(outside)street(c,t)
    else backdrop(c,p,wing,t,lit)
    const paint=objects.filter(v=>v.w).map(v=>({y:v.y,draw(){
      if(outside)return citizen(c,v)
      if(!wing)return furniture(c,v.id,v.x,v.y,t)
      if(!p.stations?.includes(v.key)){box(v.x-6,v.y-15,13,3,gold);box(v.x-1,v.y-20,3,13,gold);return}
      c.save();c.translate(v.x,v.y-5);c.scale(1.45,1.45);workstation(c,v.key,0,0,t);c.restore()
    }}))
    if(p.look?.pet!=null)paint.push({y:companion.y,draw:()=>petArt(c,tools,p.look.pet,companion.x+(p.pet==null?0:15),companion.y-5,t)})
    if(p.pet!=null)paint.push({y:companion.y,draw:()=>familiar(c,p.pet,companion.x,companion.y,t)})
    paint.push({y:seat?167:player.y,draw(){
      const x=seat?47:Math.round(player.x),y=seat?160:Math.round(player.y)
      disk(x,y,3,'#130d2b88',4)
      c.save();c.translate(x,y);c.scale(face,seat ? .73 : 1)
      knight(c,0,0,moving?Math.floor(steps/4)%8:0,p.skin,false,gear,0,moving)
      c.restore()
    }})
    paint.sort((a,b)=>a.y-b.y).forEach(v=>v.draw())
    if(!lit)box(0,0,256,216,'#1213456b')
    for(const v of objects){
      const x=v.x,y=Math.max(11,v.y-(v.w?47:41))+Math.round(Math.sin(t/290))
      const color=v===(target&&walk.length?target:o)?'#78ffde':gold
      disk(x,y,5,ink);box(x-3,y-1,7,3,color);box(x-1,y-3,3,7,color);box(x,y,1,1,light)
    }
    if(walk.length){const v=walk.at(-1);disk(v.x,v.y,4,light,1.5);disk(v.x,v.y,3,'#9b69f2',1.5)}
    requestAnimationFrame(frame)
  }
  const listeners=new AbortController(),opts={signal:listeners.signal}
  const keysUsed=['KeyA','KeyS','KeyD','KeyW','ArrowUp','ArrowLeft','ArrowDown','ArrowRight']
  window.addEventListener('keydown',e=>{
    if(!canvas.isConnected||!canvas.closest('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return
    if(keysUsed.includes(e.code)){if(!keys.size)last=0;keys.add(e.code);e.preventDefault()}
    if(e.code==='Space'){e.preventDefault();if(!e.repeat&&!action.disabled)interact()}
  },opts)
  window.addEventListener('keyup',e=>keys.delete(e.code),opts)
  window.addEventListener('blur',()=>keys.clear(),opts)
  canvas.onclick=e=>{
    const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*256/rect.width,y=(e.clientY-rect.top)*216/rect.height
    const selected=objects.find(v=>Math.hypot(x-v.x,y-Math.max(11,v.y-(v.w?47:41)))<9)||objects.filter(v=>Math.abs(x-v.x)<Math.max(22,v.w)&&y>v.y-56&&y<=v.y+9)
      .sort((a,b)=>distance({x,y:y+22},a)-distance({x,y:y+22},b))[0]
    last=0
    go(x,y,selected)
  }
  action.onclick=interact
  $('#changeRoom').onclick=()=>outside?navigate('house'):enter(!wing)
  enter(false);requestAnimationFrame(frame)
}
