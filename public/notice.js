import {quests,exercises} from './engine.js'
import {challenge,balanceChest} from './learning.js'
import {trailStatus,claimTrail} from './trails.js'
import {prizes} from './scholar.js'
import {dailyBlock,dailyUse} from './market.js'
import {daily,delivery,mail,unlocked,chapters} from './campaign.js'
import {neighbors,subjects} from './square.js'

// Newest first. Both entry points use the same three releases.
const releases=[
  ['3.0','Команды на карте','Коснись героя или бойца, затем места для защиты. Круг покажет дальность атаки. Выбери рабочего и коснись ресурса или кнопки добычи. В замке можно нанять рабочего, укрепить стены и узнать, чем помогут специалисты.'],
  ['2.9','Поселение растёт','Остров вырос до 49 × 37. Коснись рабочего или найми ещё в «Поселении». Жители строят по чертежам и сами выбирают добычу в режиме «Авто». Дома дают место новому жителю, занятия ускоряют рост. В «Войсках» появились мечники и щитоносцы.'],
  ['2.8','Поселение на большом острове','Открой «Поселение» под картой. Отправляй рабочих за деревом, камнем и углём, строй лагеря и ставь лучников на стены. Каждый ответ или повтор даёт ещё один рейс. Для пресса и отжиманий ноги можно оставить за кадром.'],
  ['2.7','Осада с четырёх сторон','Чертите стены пальцем, копайте рвы и назначайте дозорных на высоты. Рабочие строят и чинят замок. Волны каждые три часа или раньше по команде. В походе больше нет обязательных вопросов.'],
]
export const version=releases[0][0]
export function releaseFeed(){
  return '<div class="releases">'+releases.slice(0,3).map(([v,title,body])=>
    '<article><small>'+v+'</small><div><h3>'+title+'</h3><p>'+body+'</p></div></article>'
  ).join('')+'</div><button data-act="close" class="primary">Понятно</button>'
}

// Deliberately omit the anvil. It charges coins and must be used in person.
const gifts=[['plant','Урожай'],['bed','Отдых'],[0,'Котёл'],[1,'Сейф'],[2,'Обсерватория'],[4,'Мёд'],[5,'Алтарь']]
const available=(p,date)=>gifts.filter(([key])=>!dailyBlock(p,key,date))
export function collectToday(p,id){
  const date=daily()
  if(id===0){
    const fields=[['coins','монеты'],['potions','зелья'],['shards','осколки'],['chests','сундуки']]
    const before=fields.map(([key])=>p[key]||0)
    for(const [key] of available(p,date))dailyUse(p,key,date)
    const totals=fields.map(([key,label],i)=>{
      const added=(p[key]||0)-before[i]
      return added?label+' +'+added:''
    }).filter(Boolean)
    return totals.length?'Собрано дома · '+totals.join(' · '):''
  }
  if(id===1&&mail(p,date))return 'Письмо Миры · '+delivery(p)
  if(id===2&&balanceChest(p))return 'Сундук за баланс добавлен в запас'
  if(id===3){
    const {reward}=trailStatus(p)
    if(claimTrail(p))return 'Дерево посажено · +'+reward+' искр'
  }
  return ''
}

export function agenda(p){
  const ready=[],practice=[],world=[]
  const date=daily(),house=available(p,date),c=challenge(p),trail=trailStatus(p)
  if(house.length)ready.push(['Собрать дома',house.map(([,label])=>label).join(' · '),'collectToday',0])
  if(p.story.length&&p.paidDay!==date)ready.push(['Письмо Миры',delivery(p),'collectToday',1])
  if(c.ready&&!c.paid)ready.push(['Баланс дня','Забрать сундук','collectToday',2])
  if(!trail.paid&&trail.n===3)ready.push(['Посадить дерево','+'+trail.reward+' искр','collectToday',3])
  if(p.prize)ready.push(['Открыть сундук волны','Победа на волне '+(p.wave-1),'wavePrize'])
  if(p.chests)ready.push(['Открыть сундук','В запасе · '+p.chests,'claim',-1])
  const tasks=quests(p).filter((_,i)=>!p.claimed.includes(i))
  const earned=tasks.filter(([,n,t])=>n>=t)
  if(earned.length)ready.push(['Награды недели','Доступно · '+earned.length,'quests'])
  else if(tasks.length){
    const [,n,target]=tasks.sort((a,b)=>b[1]/b[2]-a[1]/a[2]||a[2]-b[2])[0]
    const goal=target===3?'По 12 в разных занятиях':target===105?'Верных ответов':'Повторы и ответы'
    world.push(['Задание недели',goal+' · '+n+' / '+target,'quests'])
  }
  if(p.house){
    const town=neighbors(p).filter(v=>!v.paid),done=town.filter(v=>v.ready)
    if(done.length)ready.push(['Награды на площади',done.map(v=>v.name).join(' · '),'square'])
    else if(town.length){
      const active=town.filter(v=>v.active).length
      world.push(['Поручения жителей',active?'В работе · '+active:'На площади · '+town.length,'square'])
    }
  }
  if(c.reps<5&&!c.paid)practice.push(['Тренировка','Осталось повторов до баланса · '+(5-c.reps),'goPractice',0])
  const next=prizes.find(([n])=>n>c.answers)
  if(next)practice.push(['Учёба · '+next[1],'Осталось верных ответов · '+(next[0]-c.answers),'goPractice',1])
  if(!c.paid&&!c.ready)practice.push(['Сундук за баланс','5 повторов и 5 верных ответов','merits'])
  if(!trail.paid&&trail.n<3){
    const [reps,answers]=trail.scores
    const step=reps<3?'Повторы · '+reps+' / 3':answers<3?'Ответы · '+answers+' / 3':'Игра на память'
    practice.push(['Тропа дня · '+trail.reward+' искр',trail.n===2?step:trail.n+' / 3 этапов','goPractice',2])
  }
  if(p.house&&p.stations?.includes(5)&&p.interactions?.[5]!==date&&dailyBlock(p,5,date)){
    const n=p.study?.day===date?p.study.today:0
    practice.push(['Сундук алтаря','Английский · '+n+' / 5 верных','goPractice',1])
  }
  const j=p.mine?.job
  if(j&&!j.paid)world.push(['Смена в шахте',(j.index<3?exercises[j.index].name:subjects[j.index-3])+' · '+j.count+' / '+j.goal,'mine'])
  if(p.story.length<unlocked(p))world.push(['Прочитать главу',chapters[p.story.length][0],'scene',p.story.length])
  return {ready,practice,world}
}
export function todayPanel({ready,practice,world}){
  const group=(title,rows)=>rows.length?'<section><h3>'+title+'</h3>'+rows.map(([name,detail,action,id])=>
    '<button data-act="'+action+'"'+(id==null?'':' data-id="'+id+'"')+'><span><b>'+name+'</b><small>'+detail+'</small></span><i aria-hidden="true">›</i></button>'
  ).join('')+'</section>':''
  return group('Можно забрать',ready)+group('Занятия',practice)+group('В мире игры',world)||
    '<p>Все дела на сегодня закрыты. Завтра появятся новые награды.</p>'
}
