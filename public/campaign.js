import {bonus} from './estate.js'
import {week} from './engine.js'
import {encounter,rankLoot,enemies} from './battle.js'
export const chapters=[
 ['Ключ от рассвета','Мира, курьер','За пнём хлопает крышка почтового ящика. Изнутри вылезает девушка с сумкой писем.','Пень требовал выкуп за меня. Я выписала ему штраф за задержку почты. Тут письмо от Владыки демонов. Он украл рассвет и теперь сдаёт утро в аренду!',['А сдача с выкупа есть?','Есть штраф. Буду приносить тебе по 8 монет в день. Подпись вот тут. И вот тут.'],['Доставим письмо вместе?','Я найду след Владыки. А тебе каждый день буду доставлять 8 монет из курьерской кассы. Заглядывай в летопись!']],
 ['Деревня без утра','Староста Липа','Лёд трескается. На площади деревни жители в ночных колпаках смотрят на пустой горизонт.','Без рассвета наш петух бастует. Демоны заложили колокол в обмен на вечный выходной. Чем будить народ?',['Устроим концерт на сковородках.','Сработало! Петух запел, чтобы вы перестали. Вот 18 монет за тишину.'],['Я разбужу пекаря.','На запах булочек даже стража пришла вовремя. Забирай два зелья из нашей аптечки.']],
 ['Рыцарь из бочки','Сэр Ивор','Из разбитой бочки торчат сапоги. Бочка встаёт и отдаёт честь.','Это мой новый доспех. Почти непробиваемый. Но как в нём подняться по лестнице в замок?',['Выкатимся с разбега.','Потрясающе! Сшибли ворота, сэкономили на таране. Твоя доля — 24 монеты.'],['Сначала снимем крышку.','О! Всё это время я шёл задом наперёд. Возьми три зелья за смекалку.']],
 ['Корона на кухне','Король Тео','В замковой кухне кипит суп. Король в фартуке отбивается половником от последнего беса.','Владыка заколдовал мою печать. Теперь любой указ превращается в рецепт. Что напишем?',['Вернуть казну народу!','Получился пирог с монетами. Жуй осторожно. Нашли целых 30 штук.'],['Сварить суп для всей страны.','Проклятие сломалось от правильного запроса! Вот три зелья и пропуск в архив.']],
 ['Архив забытых имён','Архивариус Нокс','В шкафу под буквой «Д» лежит расписка. Подпись Владыки зачёркнута девять раз.','Раньше он был фонарщиком. Однажды ему велели погасить солнце ради экономии. Он очень старательный. Нужен приказ об отмене.',['Поставим печать короля.','Чернила засохли. Зато под печатью нашлось 36 монет и адрес башни.'],['Попросим Миру доставить приказ.','Она уже у ворот. Самая быстрая почта в мире! Держи четыре зелья на дорогу.']],
 ['Последний фонарь','Владыка демонов','Над миром вспыхивает тонкая золотая полоска. Побеждённый Владыка прячет солнце за спину.','Если я верну рассвет, меня уволят. Ты хоть знаешь, как трудно найти работу с такими рогами?',['Стань хранителем маяка.','Согласен. Буду светить по ночам. А солнце забирай. Мир спасён, а тебе положена премия в 60 монет!'],['Деревне нужен будильник.','Ку-ка-ре… Нет, давай я просто верну солнце. Мир спасён! Забери шесть зелий, а я пойду на прослушивание.']]
]
export const daily=()=>new Date().toLocaleDateString('sv-SE')
export function prepare(p,now=new Date()){
  p.story??=[]
  p.words??={}
  p.shards??=0
  if(p.tower?.week!==week(now))p.tower={week:week(now),cleared:0}
}
export function unlocked(p){
  return Math.min(chapters.length,Math.floor(p.cleared/3))
}
export function decide(p,index,choice){
  if(index!==p.story.length||index>=unlocked(p)||![0,1].includes(choice))return false
  p.story.push(choice)
  if(index){
    if(choice)p.potions+=[0,2,3,3,4,6][index]
    else p.coins+=[0,18,24,30,36,60][index]
  }
  return true
}
export function mail(p,day=daily()){
  if(!p.story.length||p.paidDay===day)return false
  p.paidDay=day;p.coins+=p.gadgets?.includes(8)?13:8
  return true
}
export function sealType(p){
  if(p.wave<5||p.prize||p.openWave===p.wave)return ''
  return ['english','','math'][p.wave%3]
}
export function curse(p){
  if(!p.exam)return false
  p.wave=1+3*Math.floor((p.exam.wave-1)/3)
  delete p.openWave;delete p.exam
  p.cursed=true
  return true
}
export function towerFight(p){
  const floor=p.tower.cleared+1
  const w=p.tower.week
  const rotation=Math.floor(Date.parse(w.split('-').map(x=>x.padStart(2,'0')).join('-'))/604800)
  const f=encounter({...p,wave:floor,potions:0})
  f.zone=(rotation+Math.floor((floor-1)/3))%3
  const mod=(floor+rotation)%3
  f.blessing=['Железная кожа · враги +25% HP','Ярость · враги +20% урона','Дальний дозор · враги бьют дальше'][mod]
  for(const m of f.mobs){
    m.name=enemies[f.zone][m.kind]
    if(!mod)m.hp=m.max=Math.ceil(m.hp*1.25)
    if(mod===1)m.power=Math.ceil(m.power*1.2)
    if(mod===2)m.range+=16
  }
  f.floor=floor;f.week=w;f.tower=true
  return f
}
export function clearFloor(p,f){
  if(!f.tower||f.week!==p.tower.week||f.floor!==p.tower.cleared+1||f.floor>12||f.outcome!=='won')return null
  p.tower.cleared++
  const coins=5+f.floor+bonus(p,7)+(p.gadgets?.includes(6)?4:0)
  p.coins+=coins
  const shards=f.floor%3===0?(p.gadgets?.includes(3)?4:3):1
  p.shards+=shards
  return {coins,shards}
}
export const costs=[12,24,40,64,100]
export function exchange(p,rank){
  const price=costs[rank-5]
  if(!price||!Number.isInteger(rank)||p.shards<price)return
  const reward=rankLoot(p,rank)
  if(reward.item)p.shards-=price
  else p.coins-=reward.coins
  return reward.item
}
