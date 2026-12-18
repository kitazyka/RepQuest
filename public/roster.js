import {cast,sky,perkText,wearLook} from './starlight.js'
import {pets,purchase} from './market.js'
import {build,stock} from './battle.js'
import {cameo,halos} from './portal.js'
import {souvenir} from './sprites.js'
import {shopIcon} from './art.js'

const number=n=>n.toLocaleString('ru',{maximumFractionDigits:2})
const fields=[['hp','HP'],['damage','Урон'],['armor','Броня'],['speed','Уд/с'],['shield','Щит'],['weaken','Ослабление']]
const value=(s,k)=>k==='speed'?1/s[k]:s[k]
const display=(s,k)=>number(value(s,k))+(['shield','weaken'].includes(k)?'%':'')
const active=(p,it)=>p.look?.[it.kind?'pet':'hero']===it.id
const title=it=>it.kind?'Звёздный питомец':it.role
const key=kind=>kind?'pet':'hero'
export function comparison(p,it){
  const before=build(p)
  const after=build({...p,look:{...p.look,[key(it.kind)]:it.id}})
  const changes=fields.filter(([k])=>display(before,k)!==display(after,k))
  if(!changes.length)return ''
  return '<div class="changes"><b>При выборе</b>'+changes.map(([k,label])=>
    '<span>'+label+' '+display(before,k)+' → <strong class="'+(value(after,k)>value(before,k)?'gain':'cost')+'">'+display(after,k)+'</strong></span>'
  ).join('')+'</div>'
}
export function talent(it){
  return '<div class="talent"><b>'+it.role+'</b><span>'+it.effect+'</span>'+
    (it.kind?'<small>'+perkText(it)+'</small>':'')+'</div>'
}
export function packTabs(p,tab){
  const heroes=sky(p).owned.filter(id=>!cast[id].kind).length
  const companions=sky(p).owned.length-heroes+(p.pets?.length||0)+Number(p.perks.includes(1))
  return '<div class="packTabs" role="group" aria-label="Инвентарь">'+
    [['Вещи',p.gear.length],['Герои',heroes],['Питомцы',companions]].map(([name,n],i)=>
      '<button data-act="'+(i?'roster':'inventory')+'" data-id="'+(i-1)+'" aria-pressed="'+(i===tab)+'">'+name+' <b>'+n+'</b></button>'
    ).join('')+'</div>'
}
const face=id=>'<canvas data-member="'+id+'" width="56" height="47"></canvas>'
const shopFace=id=>'<canvas data-friend-pet="'+id+'"></canvas>'
export function equipmentHeader(p,s,job){
  const hero=cast[p.look?.hero],pet=cast[p.look?.pet],friend=pets[p.pet]
  return packTabs(p,0)+'<div class="partySheet">'+
    '<button class="leader" data-act="roster" data-id="0"><canvas id="paper"></canvas>'+
    '<span><small>'+job+' · '+(hero?hero.role:'Начальный герой')+'</small><strong>'+(hero?.name||'Странник')+' ›</strong>'+
    '<small>'+(hero?.effect||'Выбрать героя с бонусом')+'</small></span></button>'+
    '<div class="sheetStats">'+fields.map(([k,label])=>'<span>'+label+' <b>'+display(s,k)+'</b></span>').join('')+'</div></div>'+
    '<div class="pairSlots">'+[[pet,pet?.name,'Звёздный',()=>face(pet.id)],[friend,friend?.[0],'Из лавки',()=>shopFace(p.pet)]].map(([it,name,label,icon])=>
      '<button data-act="roster" data-id="1">'+(it?icon():'<i>+</i>')+'<span><small>'+label+'</small>'+(name||'Выбрать')+'</span></button>'
    ).join('')+'</div>'
}
export function paintMembers(p){
  document.querySelectorAll('[data-member]').forEach(c=>{
    const id=Number(c.dataset.member)
    cameo(c.getContext('2d'),id,29,44,0,id===p.look?.hero?p.look.dye:0,1,p.skin)
  })
  document.querySelectorAll('[data-friend-pet]').forEach(c=>souvenir(c,1,+c.dataset.friendPet))
  const fox=document.getElementById('packFox')
  if(fox)shopIcon(fox,1)
}
function starRow(p,it,busy){
  const on=active(p,it),owned=sky(p).owned.includes(it.id)
  return '<article class="member'+(on?' chosen':'')+'" style="--tier:'+halos[it.stars-3]+'">'+
    '<button class="inspectMember" data-act="packInspect" data-id="'+it.id+'">'+face(it.id)+
    '<span><small>'+title(it)+' · '+'★'.repeat(it.stars)+'</small><strong>'+it.name+' ›</strong></span></button>'+
    (owned?'<button class="take" data-act="packWear" data-id="'+it.id+'" '+(busy?'disabled':'')+'>'+(on?'Снять':'Выбрать')+'</button>':
    '<button class="take dust" data-act="packInspect" data-id="'+it.id+'">'+it.cost+' ✧</button>')+
    '<div class="memberNote">'+(on?'<b>✓ В отряде · </b>':'')+it.effect+(it.kind?'<small>'+perkText(it)+'</small>':'')+'</div></article>'
}
function localRow(p,id,busy){
  const fox=id===6,owned=fox?p.perks.includes(1):p.pets?.includes(id),on=fox?owned:id===p.pet
  const [name,price,effect]=fox?stock[1]:pets[id]
  const act=owned&&!fox?'packPet':fox?'shop':'pets'
  return '<article class="member'+(on?' chosen':'')+'"><div class="inspectMember">'+
    (fox?'<canvas id="packFox"></canvas>':shopFace(id))+'<span><small>'+(fox?'Постоянный бонус':'Из лавки')+'</small><strong>'+name+'</strong></span></div>'+
    (fox&&owned?'<b class="always">Активен</b>':'<button class="take" data-act="'+act+'" '+(owned?'data-id="'+id+'" '+(busy?'disabled':''):'')+'>'+(owned?on?'Снять':'Выбрать':'◉ '+price+' ›')+'</button>')+
    '<div class="memberNote">'+(on&&!fox?'<b>✓ В отряде · </b>':'')+effect+'</div></article>'
}
// The two pet slots have independent ownership and equip actions. Shop links
// never carry a purchase ID, even when opened from a locked card.
export function roster(state,get,show,save,refresh,inspect){
  const busy=()=>state.fight?.outcome==='running'
  function open(kind=0){
    if(state.viewer||![0,1].includes(kind))return
    const p=get(),s=sky(p),mine=s.owned
    const all=cast.filter(it=>it.kind===kind),found=all.filter(it=>mine.includes(it.id))
    const missing=all.filter(it=>!mine.includes(it.id))
    const local=kind?[0,1,2,3,4,5,6]:[]
    const has=i=>i===6?p.perks.includes(1):p.pets?.includes(i)
    const bought=local.filter(has)
    const store=local.filter(i=>!has(i))
    const owned=found.length+bought.length
    const members=[
      ...found.map(it=>({priority:active(p,it)?0:3,html:starRow(p,it,busy())})),
      ...bought.map(i=>({priority:i===p.pet?1:i===6?2:4,html:localRow(p,i,busy())}))
    ].sort((a,b)=>a.priority-b.priority)
    const heading=kind?'Питомцы':'Герои'
    show('Инвентарь',packTabs(p,kind+1)+
      '<div class="packSources"><button data-act="summon" data-id="'+kind+'"><strong>Призыв · 10 ✦</strong><small>У вас '+s.sparks+' искр</small></button>'+
      (kind?'<button data-act="pets"><strong>В лавку ›</strong><small>◉ '+p.coins+' монет</small></button>':
      '<button data-act="album" data-id="0"><strong>Коллекция ›</strong><small>✧ '+s.dust+' пыли</small></button>')+'</div>'+
      '<details class="packGuide"><summary>Где взять искры и пыль?</summary><p>Одна искра за каждые два повтора с камерой или три верных ответа на уроках. Искры также дают за вход, тропу дня и победы. Призыв стоит 10 искр. За повтор героя или питомца выпадает 1, 3 или 8 пыли в зависимости от редкости.</p></details>'+
      '<p class="packHelp">'+(kind?'Можно взять одного звёздного питомца и одного из лавки. Лис Искра работает отдельно.':'Нажми на портрет для сравнения. Очки тренировок и вещи сохранятся.')+'</p>'+
      (busy()?'<p class="warning">Менять отряд можно между боями.</p>':'')+
      '<h3 class="packSection">'+heading+' в инвентаре <b>'+owned+' / '+(cast.filter(it=>it.kind===kind).length+(kind?pets.length+1:0))+'</b></h3>'+
      (!owned?'<p class="packEmpty">'+(kind?'Первого питомца можно призвать за искры или купить в лавке от 24 монет.':'Сейчас с тобой Странник. Открой «Призыв» и выбери «Герои», чтобы получить первого героя с бонусом.')+'</p>':'')+
      members.map(row=>row.html).join('')+
      (missing.length?'<h3 class="packSection">Ещё в призыве <b>✧ '+s.dust+' пыли</b></h3>'+
        '<p class="packHelp">За 10 искр выпадает случайный '+(kind?'питомец':'герой')+'. За дубликаты дают пыль. Нажми на карточку, чтобы выбрать конкретного '+(kind?'питомца':'героя')+' за пыль.</p>'+
        missing.map(it=>starRow(p,it,busy())).join(''):'')+
      (store.length?'<h3 class="packSection">В лавке за монеты</h3>'+store.map(i=>localRow(p,i,busy())).join(''):'')+
      '<button class="secondary" data-act="inventory">К снаряжению</button>')
    paintMembers(p)
  }
  function commit(kind){save();refresh();open(kind)}
  function packWear(id){
    const it=cast[id],p=get()
    if(busy()||state.viewer||!it||!sky(p).owned.includes(id))return
    if(active(p,it))delete p.look[key(it.kind)]
    else if(!wearLook(p,id))return
    commit(it.kind)
  }
  function packPet(id){
    const p=get()
    if(!busy()&&!state.viewer&&p.pets?.includes(id)&&purchase(p,1,id))commit(1)
  }
  return {roster:open,packWear,packPet,packInspect:inspect}
}
