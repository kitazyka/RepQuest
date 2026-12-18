// IDs persist in local saves, encrypted backups and the public part of friend cards.
const entries=[
  ['Тая','Следопытка из мятной рощи. Помнит все тропы, кроме дороги домой.','#4ddfb0','#25565b','#8b463e'],
  ['Лис','Рыжий плут. У его плаща шесть карманов и семь чужих ключей.','#ff965c','#a43d46','#ed7345'],
  ['Нора','Ученица маяка. Зажигает на полях книг маленькие звёзды.','#b99bff','#573f9c','#ffbe71'],
  ['Рэй','Страж вороньих башен. Никогда не опаздывает на рассвет.','#95cbff','#293778','#799cd4'],
  ['Яра','Хранительница пасеки. Подружилась со всеми шмелями столицы.','#ffcf59','#ad5341','#522f4e'],
  ['Соль','Капитан небесной гавани. Однажды поймала сетью радугу.','#60e4ff','#3150a2','#f9debb'],
  ['Кай','Мастер масок. Его любимая маска иногда спорит с ним.','#ff747e','#8b284e','#372742'],
  ['Ива','Лесная ведьма. Каждую осень меняет заклинания вместе с листвой.','#b7ed71','#387758','#ec8671'],
  ['Мэй','Рыцарь цветущих вишен. На её щите весна длится круглый год.','#ffa4da','#953979','#f3c6ff'],
  ['Астер','Принц затмения. Корону ему выковали из последнего луча заката.','#ffcf64','#ae483b','#fff5c3'],
  ['Вега','Звёздная прорицательница. Видит будущее в отблесках клинка.','#92edff','#376adc','#c6bdff'],
  ['Оникс','Драконий всадник. Его дракон боится высоты, поэтому они ходят пешком.','#ff79bc','#6a39a3','#5d3c8d'],
  ['Ростик','Прыгучий лесной слизень. Спит в цветочном горшке.','#89f791','#259778'],
  ['Шляпка','Гриб в сапогах. Чистит их после каждого похода.','#ff7661','#ae3652'],
  ['Клякса','Живые чернила из мастерской Веры. Обожает чистые листы.','#bd9aff','#6047a4'],
  ['Клёпка','Краб-чайник. Свистит, когда рядом сокровища.','#77dffb','#2783af'],
  ['Иголка','Маленький ёж. Всегда носит яблоко про запас.','#ffc36e','#935342'],
  ['Зубчик','Сундук с характером. Просит кормить его ровно в полночь.','#ffc94d','#ad5260'],
  ['Эхо','Нетопырь из Звонницы. Дружит с собственным отражением.','#da99ff','#7744bc'],
  ['Буран','Лис полярной ночи. Оставляет на снегу светящиеся следы.','#b3f6ff','#4992cf'],
  ['Пончик','Круглый кот-шмель. Взлетает только после завтрака.','#ffb74f','#ac5d45'],
  ['Коралл','Молодой дракончик. Репетирует грозный рык в пустых пещерах.','#ff8073','#b63268'],
  ['Ореол','Небесный кит. Плывёт за тобой по воздуху, как по воде.','#79eaff','#4c64d6'],
  ['Пульсар','Звёздная сова. Хранит в крыльях частички ночного неба.','#eab5ff','#8d50d7'],
  ['Лада','Почтальон с воздушного причала. Разносит письма даже в туман.','#7adfd2','#30757c','#ee945b'],
  ['Финн','Мастер воздушных змеев. Может поймать ветер в узел.','#ffa676','#a65365','#463469'],
  ['Кира','Врач горной стражи. Узнаёт друзей по стуку сердца.','#ffd3e3','#ad4971','#7d3666'],
  ['Бриг','Смотритель приливов. Носит на плече крошечный маяк.','#a2d4ff','#3a689a','#e4edf9'],
  ['Эйра','Хранительница зимнего сада. Её цветы запоминают сны.','#d7ecff','#5476cb','#6ff6e2'],
  ['Рун','Последний кузнец солнечной короны. Его молот будит вулканы.','#ffad61','#ba3b4e','#ffebbb'],
  ['Клевер','Везучий заяц с острова травников.','#9ae3a3','#498064'],
  ['Узелок','Оживший почтовый конверт. Любит объятия.','#ffcf9b','#ac6771'],
  ['Маячок','Крошечный фонарь, который боится темноты.','#ffe284','#c77637'],
  ['Пузырик','Рыбка в облаке речной воды.','#7ae7ed','#536aca'],
  ['Вьюга','Белый олень из первого снега.','#beeeff','#638fd6'],
  ['Закат','Маленькое солнце, не желающее спать.','#ffb54d','#ae4460']
]
// The index is the existing collectible ID. Only the active pair contributes.
const talents=[
  ['Следопытка',{haste:9}],
  ['Плут',{damage:3}],
  ['Чародейка',{shield:14}],
  ['Страж',{armor:2}],
  ['Пасечница',{hp:22}],
  ['Капитан',{hp:18,haste:6}],
  ['Дуэлянт',{damage:3,haste:5}],
  ['Ведьма',{weaken:6,shield:10}],
  ['Защитница',{armor:2,hp:14}],
  ['Принц затмения',{damage:5,shield:12}],
  ['Прорицательница',{haste:14,weaken:5}],
  ['Всадник',{hp:32,armor:3}],
  ['Росток',{hp:8}],
  ['Крепкие сапоги',{armor:1}],
  ['Чернильный след',{weaken:2}],
  ['Паровой щит',{shield:6}],
  ['Иглы',{damage:1}],
  ['Острый зуб',{damage:2}],
  ['Эхолокация',{haste:6}],
  ['Снежный покров',{shield:10}],
  ['Медовый запас',{hp:16}],
  ['Пламя',{damage:3}],
  ['Прилив',{shield:12,hp:8}],
  ['Звёздный взгляд',{haste:7,weaken:3}],
  ['Курьер',{haste:5,damage:1}],['Пилот',{shield:9,hp:8}],['Лекарь',{hp:26,shield:8}],
  ['Капитан прилива',{weaken:5,armor:1}],['Зимний сад',{shield:18,haste:9}],['Солнечный кузнец',{damage:6,armor:1}],
  ['Прыжок',{haste:3}],['Печать',{hp:5,shield:3}],['Луч',{weaken:4}],['Волна',{hp:10,haste:3}],
  ['Снежный след',{armor:2,shield:6}],['Солнечный круг',{damage:2,haste:5}]
]
const effects={
  hp:n=>'+'+n+' HP',damage:n=>'+'+n+' к урону',armor:n=>'+'+n+' к броне',
  haste:n=>'+'+n+'% к частоте атак',shield:n=>'щит на '+n+'% HP',weaken:n=>'−'+n+'% к урону врага'
}
export const cast=entries.map(([name,story,light,shade,hair],id)=>{
  const n=id%12,stars=id>=24?3+Math.floor(n%6/2):n<5?3:n<9?4:5
  const [role,bonus]=talents[id]
  const effect=Object.entries(bonus).map(([k,n])=>effects[k](n)).join(' · ')
  return {name,story,light,shade,hair,id,stars,role,bonus,effect,kind:id<12||id>=24&&id<30?0:1,cost:[6,14,30][stars-3],dust:stars===3?1:stars===4?3:8}
})
export const perks=['за сундук','за заказ шахты','за этаж башни','в письме Миры']
export function combatBonus(look){
  const values={hp:0,damage:0,armor:0,haste:0,shield:0,weaken:0}
  for(const [kind,id] of [look?.hero,look?.pet].entries()){
    const it=cast[id]
    if(!Number.isInteger(id)||it?.kind!==kind)continue
    for(const [key,n] of Object.entries(it.bonus))values[key]+=n
  }
  return values
}
export function perkText(it){
  return '+'+(it.stars-2)+' мон. '+perks[it.id%4]
}
export function extra(p,type){
  const pet=cast[p.look?.pet]
  return pet?.kind===1&&pet.id%4===type?pet.stars-2:0
}
export function sky(p){
  return p.sky??={sparks:50,dust:0,owned:[],pity:[[0,0],[0,0]],history:[],reps:0,lessons:0,streak:0,best:0,days:[],last:0,month:0}
}
export const stamp=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
export const monthId=d=>d.getFullYear()*12+d.getMonth()
export function gift(day,streak,visits){
  return {sparks:4+(day%5===0?6:0)+(streak%7===0?20:0)+(visits===20?30:0),dust:day%3===0?2:0}
}
export function login(p,date=new Date()){
  const s=sky(p),day=stamp(date)
  if(day<=s.last)return false
  if(s.month!==monthId(date)){s.month=monthId(date);s.days=[]}
  s.streak=day===s.last+1?s.streak+1:1
  s.best=Math.max(s.streak,s.best);s.last=day;s.days.push(date.getDate())
  const prize=gift(date.getDate(),s.streak,s.days.length)
  s.sparks+=prize.sparks;s.dust+=prize.dust
  return prize
}
export function charge(p,source){
  const s=sky(p)
  let amount={wave:3,boss:6,tower:4,vault:5}[source]||0
  if(source==='reps'||source==='lessons'){
    const goal=source==='reps'?2:3
    amount=++s[source]===goal?1:0
    if(amount)s[source]=0
  }
  s.sparks+=amount
  return amount
}
export function rate([low,rare]){
  return rare>=49?[0,0,100]:low>=4?[0,99,1]:[79,20,1]
}
export function chance(s,it){
  const n=cast.filter(v=>v.kind===it.kind&&v.stars===it.stars).length
  const fav=cast[s.priority?.[it.kind]]
  const extra=fav?.stars===it.stars ? .35:0
  return rate(s.pity[it.kind])[it.stars-3]*(it===fav?1+extra:1)/(n+extra)
}
export function draw(p,kind,count,random=Math.random){
  const s=sky(p)
  if(![0,1].includes(kind)||![1,5].includes(count)||s.sparks<count*10)return
  const pity=s.pity[kind],results=[]
  s.sparks-=count*10
  for(let i=0;i<count;i++){
    const [low,mid]=rate(pity),r=random()*100
    const stars=r<low?3:r<low+mid?4:5
    pity[0]=stars===3?pity[0]+1:0
    pity[1]=stars===5?0:pity[1]+1
    const pool=cast.filter(it=>it.kind===kind&&it.stars===stars)
    const fav=pool.find(it=>it.id===s.priority?.[kind])
    const it=pool[Math.floor(random()*(pool.length+(fav ? .35:0)))]||fav
    const dust=s.owned.includes(it.id)?it.dust:0
    if(dust)s.dust+=dust
    else s.owned.push(it.id)
    results.push({id:it.id,dust})
  }
  s.history=[...results.slice().reverse(),...s.history].slice(0,30)
  return results
}
export function melt(p){
  if(!Number.isSafeInteger(p.stars)||p.stars<1)return false
  sky(p).sparks+=2*p.stars
  p.stars=0
  return true
}
export function exchangeDust(p,id){
  const s=sky(p),it=cast[id]
  if(!Number.isInteger(id)||!it||s.owned.includes(id)||s.dust<it.cost)return false
  s.dust-=it.cost;s.owned.push(id)
  return true
}
export function wearLook(p,id,dye=0){
  if(!sky(p).owned.includes(id)||![0,1,2].includes(dye))return false
  const look=p.look??={}
  if(cast[id].kind)look.pet=id
  else {look.hero=id;look.dye=dye}
  return true
}
const bounded=(n,max=1e9)=>Number.isSafeInteger(n)&&n>=0&&n<=max
export function validLook(l){
  return l==null||typeof l==='object'&&!Array.isArray(l)&&(l.hero==null||bounded(l.hero)&&cast[l.hero]?.kind===0)&&
    (l.pet==null||bounded(l.pet)&&cast[l.pet]?.kind===1)&&(l.dye==null||bounded(l.dye,2))
}
export function cleanLook(l){
  return l?{hero:l.hero??null,dye:l.dye??0,pet:l.pet??null}:undefined
}
export function validSky(p){
  const s=p.sky
  if(!s)return s===undefined&&!p.look
  return validLook(p.look)&&[s.sparks,s.dust,s.streak,s.best,s.last,s.month].every(x=>bounded(x))&&
    bounded(s.reps,1)&&bounded(s.lessons,2)&&Array.isArray(s.owned)&&s.owned.every(id=>bounded(id,cast.length-1))&&new Set(s.owned).size===s.owned.length&&
    [p.look?.hero,p.look?.pet].every(id=>id==null||s.owned.includes(id))&&
    Array.isArray(s.days)&&s.days.length<=31&&s.days.every(n=>bounded(n,31)&&n>0)&&
    Array.isArray(s.pity)&&s.pity.length===2&&s.pity.every(pair=>Array.isArray(pair)&&pair.length===2&&bounded(pair[0],4)&&bounded(pair[1],49))&&
    (s.priority==null||Array.isArray(s.priority)&&s.priority.length===2&&s.priority.every((id,k)=>id===null||bounded(id)&&cast[id]?.kind===k))&&
    Array.isArray(s.history)&&s.history.length<=30&&s.history.every(r=>s.owned.includes(r?.id)&&bounded(r.dust,8))
}
