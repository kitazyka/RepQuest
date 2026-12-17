import {decor,zones,roomPrice,unlockHouse,furnish,runes,tools,learn,upgrade,mineState,newJob,wage,contracts} from './estate.js'
import {landscape,glyph} from './interiors.js'
import {exercises} from './engine.js'

const $=s=>document.querySelector(s)
const btn=(a,t,i='',primary=false,disabled=false)=>'<button data-act="'+a+'" data-id="'+i+'" class="'+(primary?'primary':'secondary')+'" '+(disabled?'disabled':'')+'>'+t+'</button>'
const scene='<canvas id="interior" width="188" height="112"></canvas>'
const wallet=p=>'<div class="wallet"><strong>◉ '+p.coins+' монет</strong><span>✦ '+p.shards+' оск.</span></div>'
export function departments(tab){
  return '<div class="departments">'+['shop','runes','supplies','house'].map((a,i)=>'<button data-act="'+a+'" aria-pressed="'+(i===tab)+'">'+['Лавка','Руны','Улучшения','Дом'][i]+'</button>').join('')+'</div>'
}
export function visit(card,show){
  if(!card.house)return
  show('В гостях',scene+'<h3 id="hostName"></h3><div class="roomList">'+card.house.filter(x=>x!=null).map(x=>'<span>'+decor[x].name+'</span>').join('')+'</div>'+btn('backToFriend','К карточке друга'))
  $('#hostName').textContent=card.name
  landscape($('#interior'),card,{house:card.house})
}
export function village(state,get,show,save,refresh,launch,knees){
  const commit=()=>{save();refresh()}
  const busy=()=>state.fight?.outcome==='running'
  let zone=0,preview=null
  function house(){
    zone=0;preview=null;drawHouse()
  }
  function drawHouse(){
    const p=get(),owned=!!p.house
    const layout=owned?[...p.house]:[0,null,null,null,null,null,24,null]
    const it=decor[preview]
    if(it)layout[it.zone]=it.id
    const selected=it||decor[layout[zone]]
    const installed=selected&&p.house?.[zone]===selected.id
    const canUse=selected&&p.furniture.includes(selected.id)
    show('Комната героя',departments(3)+scene+
      '<div class="houseBar"><b>'+(owned?(it&&!installed?'Примерка':'Мой дом'):'Будущий дом')+'</b><strong>◉ '+p.coins+'</strong></div>'+
      (busy()?'<p class="warning">Менять обстановку можно между боями.</p>':'')+
      (!owned?'<p>Ключ от комнаты навсегда, дубовый стул и папоротник. Стул добавляет 1 к урону, папоротник — 1 монету к каждому сундуку.</p>'+
        btn('unlock','Купить ключ · ◉ '+roomPrice,'',true,busy()||p.coins<roomPrice)+btn('mine','За монетами в шахту'):
        '<div class="zones">'+zones.map((z,i)=>'<button data-act="zone" data-id="'+i+'" aria-pressed="'+(zone===i)+'">'+z+'</button>').join('')+'</div>'+
        '<div class="samples">'+decor.filter(v=>v.zone===zone).map(v=>'<button data-act="preview" data-id="'+v.id+'" aria-pressed="'+(layout[zone]===v.id)+'"><span>'+v.name+'</span><b>'+(p.house[zone]===v.id?'Стоит ✓':p.furniture.includes(v.id)?'Куплено':'◉ '+v.price)+'</b></button>').join('')+'</div>'+
        (selected?'<div class="itemBenefit">'+selected.effect+'</div>'+
          btn('place',installed?'Убрать в кладовую':canUse?'Поставить':'Купить и поставить · ◉ '+selected.price,selected.id,true,busy()||!canUse&&p.coins<selected.price):
          '<p class="note">Выберите предмет, чтобы примерить его в комнате.</p>')+
        '<details class="effects"><summary>Эффекты комнаты · '+p.house.filter(v=>v!==null).length+' / 8</summary>'+
        p.house.filter(v=>v!==null).map(id=>'<p>'+decor[id].name+' · '+decor[id].effect+'</p>').join('')+
        '<p>Работают только установленные вещи. При замене прежняя вещь остаётся в кладовой.</p></details>'))
    landscape($('#interior'),p,{house:layout,paused:state.paused})
  }
  function catalog(magic){
    const p=get(),goods=magic?runes:tools,ids=magic?p.runes:p.gadgets
    const scroll=$('#modal').scrollTop
    show(magic?'Боевые руны':'Улучшения',departments(magic?1:2)+wallet(p)+
      '<p class="note">'+(busy()?'Покупки доступны между боями.':magic?'Одна активная руна на героя. Купленную руну можно менять между боями.':'Постоянные улучшения работают сразу после покупки.')+'</p>'+
      goods.map(([name,price,description],i)=>{
        const bought=ids.includes(i),active=magic&&p.rune===i
        return '<div class="goods '+(active?'equipped':'')+'"><canvas data-glyph="'+i+'"></canvas><div><small>'+(active?'Активная руна':magic?'Руна':'Улучшение')+'</small><strong>'+name+'</strong></div>'+
          '<button data-act="'+(magic?'learn':'upgrade')+'" data-id="'+i+'" '+(busy()||(!bought&&p.coins<price)||bought&&!magic?'disabled':'')+'>'+
          (bought?magic?active?'Снять':'Выбрать':'Куплено':'◉ '+price)+'</button><p>'+description+'</p></div>'
      }).join(''))
    document.querySelectorAll('[data-glyph]').forEach(c=>glyph(c,+c.dataset.glyph,goods[c.dataset.glyph][3]))
    return scroll
  }
  function purchase(id,magic){
    if(busy()||!(magic?learn:upgrade)(get(),id))return
    commit()
    $('#modal').scrollTop=catalog(magic)
  }
  function mine(){
    const p=get(),m=mineState(p)
    const j=m.job||newJob(p)
    save()
    const paid=j.paid
    const desc=exercises[j.index].name+(j.index===0&&knees()?' с колен':'')
    const summary=paid?'Добыто · +'+j.wage+' монет'+(j.shards?' · +'+j.shards+' оск.':''):desc+' · '+j.count+' / '+j.goal
    show('Кристальная шахта',scene+
      '<div class="houseBar"><b>'+['Бирюзовая жила','Аметистовая жила','Золотая жила'][j.tier]+'</b><strong>◉ '+p.coins+'</strong></div>'+
      '<div class="ore"><div class="row"><strong>'+summary+'</strong>'+(paid?'':'<b>+◉ '+wage(p,j)+'</b>')+'</div><div class="track"><div style="width:'+100*j.count/j.goal+'%"></div></div></div>'+
      (paid?btn('nextJob','Новая жила','',true)+btn('house','Обустроить дом'):
        (j.index===0?btn('mineMode',knees()?'Перейти на обычные':'Перейти на отжимания с колен'):'')+
        btn('dig',j.count?'Продолжить с камерой':'Начать с камерой','',true)+
        (j.count?'':btn('swapJob','Другое упражнение'))+
        '<p class="note">Засчитываются повторы с камеры. Можно разбить задание на подходы. Монеты поступят автоматически, характеристики растут как обычно.</p>')+
      '<h3>Испытания шахты</h3>'+contracts(m).map(([name,n,total,reward,period])=>
        '<div class="contract"><div><b>'+name+'</b><small>'+Math.min(total,n)+' / '+total+' '+period+'</small></div><strong>'+(n>=total?'✓ ':'')+'✦ '+reward+'</strong></div>').join('')+
        '<p class="note">Сегодня отработано смен · '+m.done+'. Всего · '+m.total+'. Осколки можно обменять в башне.</p>'+btn('tower','В башню'))
    landscape($('#interior'),p,{job:j,paused:state.paused})
  }
  return {
    house,mine,runes:()=>catalog(true),supplies:()=>catalog(false),
    learn:i=>purchase(i,true),upgrade:i=>purchase(i,false),
    unlock:()=>{if(!busy()&&unlockHouse(get()))commit();house()},
    zone:i=>{zone=i;preview=null;drawHouse()},
    preview:i=>{preview=i;drawHouse()},
    place:i=>{if(!busy()&&furnish(get(),i))commit();preview=null;drawHouse()},
    nextJob:()=>{newJob(get());mine()},swapJob:()=>{newJob(get(),true);mine()},
    mineMode:()=>{knees(!knees());commit();mine()},
    dig:()=>{
      const job=get().mine.job
      if(job.paid)return mine()
      job.active=true
      launch(job.index)
    }
  }
}
