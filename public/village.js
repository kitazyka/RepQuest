import {subjects,squareActions} from './square.js'
import {collections,purchase as trade} from './market.js'
import {souvenir} from './sprites.js'
import {explore} from './lodge.js'
import {decor,zones,roomPrice,unlockHouse,furnish,runes,tools,learn,upgrade,mineState,newJob,studyJob,wage,contracts} from './estate.js'
import {landscape,glyph} from './interiors.js'
import {exercises} from './engine.js'

const $=s=>document.querySelector(s)
const btn=(a,t,i='',primary=false,disabled=false)=>'<button data-act="'+a+'" data-id="'+i+'" class="'+(primary?'primary':'secondary')+'" '+(disabled?'disabled':'')+'>'+t+'</button>'
const scene='<canvas id="interior" width="188" height="112"></canvas>'
const wallet=p=>'<div class="wallet"><strong>◉ '+p.coins+' монет</strong><span>✦ '+p.shards+' оск.</span></div>'
export function departments(tab){
  const home=[3,6,7].includes(tab)
  const tabs=home?[[3,'decorateHouse','Мебель'],[6,'stations','Станки'],[7,'themes','Отделка']]:
    [[0,'shop','Лавка'],[1,'runes','Руны'],[2,'supplies','Бонусы'],[4,'charms','Обереги'],[5,'pets','Питомцы']]
  return '<div class="departments '+(home?'houseMenu':'shopMenu')+'">'+
    tabs.map(([i,a,label])=>'<button data-act="'+a+'" aria-pressed="'+(i===tab)+'">'+label+'</button>').join('')+'</div>'
}
export function visit(card,show){
  if(!card.house)return
  explore({...card,...card.interior},show,null,true)
}
export function village(state,get,show,save,refresh,launch,knees,navigate){
  const commit=()=>{save();refresh()}
  const busy=()=>state.fight?.outcome==='running'
  let zone=0,preview=null
  function house(){
    if(!get().house)return decorateHouse()
    explore(get(),show,commit,false,busy,navigate)
  }
  function decorateHouse(){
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
      (!owned?'<p>Две комнаты, дубовый стул и папоротник. Бегай по дому, собирай урожай и открывай станки. Стул добавляет 1 к урону, папоротник — 1 монету к каждому сундуку.</p>'+
        btn('unlock','Купить ключ · ◉ '+roomPrice,'',true,busy()||p.coins<roomPrice)+btn('mine','За монетами в шахту'):
        btn('house','Вернуться в дом')+'<div class="zones">'+zones.map((z,i)=>'<button data-act="zone" data-id="'+i+'" aria-pressed="'+(zone===i)+'">'+z+'</button>').join('')+'</div>'+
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
  let section=0
  function showcase(tab,selected){
    const p=get(),{key,label,goods,tip}=collections[tab]
    section=tab
    const owned=p[key+'s']||[],locked=tab>=2&&!p.house
    show(label,departments(4+tab)+wallet(p)+
      (tab===1?'<div class="packTools">'+btn('roster','Мои питомцы',1)+btn('summon','Призвать за искры',1)+'</div>':'')+
      '<p class="note">'+tip+'</p>'+
      (busy()?'<p class="warning">Покупки доступны между боями.</p>':'')+
      (locked?btn('house','Сначала нужен дом · ◉ 35'):'')+
      '<div class="marketList">'+goods.map(([name,price,description,color],i)=>{
        const bought=owned.includes(i),active=bought&&(key==='station'||p[key]===i)
        const disabled=busy()||locked||(!bought&&p.coins<price)||key==='station'&&bought
        return '<article style="--t:'+color+'" class="merch '+(active?'worn':'')+'">'+
          '<canvas data-sprite="'+i+'"></canvas><strong>'+name+'</strong><p>'+description+'</p>'+
          '<button data-act="trade" data-id="'+i+'" '+(disabled?'disabled':'')+'>'+
          (active?key==='station'?'Установлено':'✓ Снять':bought?'Выбрать':'◉ '+price)+'</button></article>'
      }).join('')+'</div>'+
      (p.house&&tab>=2?btn('house','Войти в дом'):'')+(tab<2?btn('mine','За монетами в шахту'):''))
    document.querySelectorAll('[data-sprite]').forEach(el=>souvenir(el,tab,+el.dataset.sprite))
    if(selected!=null)$('#modal').scrollTop=selected
  }
  function buySpecial(id){
    if(busy()||!trade(get(),section,id))return
    const scroll=$('#modal').scrollTop
    commit();showcase(section,scroll)
  }
  function mine(){
    const p=get(),m=mineState(p)
    const j=m.job||newJob(p)
    save()
    const paid=j.paid
    const study=j.index>=3
    const desc=study?subjects[j.index-3]:exercises[j.index].name+(j.index===0&&knees()?' с колен':'')
    const summary=paid?'Добыто · +'+j.wage+' монет'+(j.shards?' · +'+j.shards+' оск.':''):desc+' · '+j.count+' / '+j.goal
    show('Кристальная шахта',scene+
      '<div class="houseBar"><b>'+['Бирюзовая жила','Аметистовая жила','Золотая жила'][j.tier]+'</b><strong>◉ '+p.coins+'</strong></div>'+
      '<div class="ore"><div class="row"><strong>'+summary+'</strong>'+(paid?'':'<b>+◉ '+wage(p,j)+'</b>')+'</div><div class="track"><div style="width:'+100*j.count/j.goal+'%"></div></div></div>'+
      (paid?btn('nextJob','Новая жила','',true)+btn('house','Обустроить дом'):
        (j.index===0?btn('mineMode',knees()?'Перейти на обычные':'Перейти на отжимания с колен'):'')+
        btn('dig',study?'К уроку · '+desc:j.count?'Продолжить с камерой':'Начать с камерой','',true)+
        (j.count?'':btn('swapJob',study?'Взять физическую смену':'Другое упражнение')+
        '<h3>Или смена за учёбу</h3><div class="mineSubjects">'+subjects.map((s,k)=>btn('schoolShift',s,k)).join('')+'</div>')+
        '<p class="note">'+(study?'Засчитываются верные ответы по выбранному предмету.':'Засчитываются повторы с камеры.')+' Смену можно разбить на подходы. Награда поступит автоматически.</p>')+
      '<h3>Испытания шахты</h3>'+contracts(m).map(([name,n,total,reward,period])=>
        '<div class="contract"><div><b>'+name+'</b><small>'+Math.min(total,n)+' / '+total+' '+period+'</small></div><strong>'+(n>=total?'✓ ':'')+'✦ '+reward+'</strong></div>').join('')+
        '<p class="note">Сегодня отработано смен · '+m.done+'. Всего · '+m.total+'. Осколки можно обменять в башне.</p>'+btn('tower','В башню'))
    landscape($('#interior'),p,{job:j,paused:state.paused})
  }
  return {
    ...squareActions(get,show,commit,launch,navigate),
    square:()=>get().house?explore(get(),show,commit,false,busy,navigate,true):house(),
    schoolShift:i=>{studyJob(get(),i);mine()},
    house,decorateHouse,mine,trade:buySpecial,charms:()=>showcase(0),pets:()=>showcase(1),stations:()=>showcase(2),themes:()=>showcase(3),runes:()=>catalog(true),supplies:()=>catalog(false),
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
      if(job.index>=3){commit();return navigate(job.index===3?'drill':'subjects',job.index-3)}
      launch(job.index)
    }
  }
}
