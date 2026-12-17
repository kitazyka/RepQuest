// Each family reuses one headword in a phrase and in two complete sentences.
const rows=[
 ['key','ключ','a silver key','серебряный ключ','I have a key.','У меня есть ключ.','I found the key under the door.','Я нашёл ключ под дверью.'],
 ['gate','ворота','the old gate','старые ворота','Open the gate.','Открой ворота.','We closed the gate before sunset.','Мы закрыли ворота до заката.'],
 ['river','река','a deep river','глубокая река','The river is cold.','Река холодная.','We can cross the river here.','Здесь мы можем перейти реку.'],
 ['bridge','мост','a wooden bridge','деревянный мост','I see a bridge.','Я вижу мост.','The bridge leads to the village.','Мост ведёт в деревню.'],
 ['village','деревня','a small village','маленькая деревня','This is my village.','Это моя деревня.','They live in a village near the river.','Они живут в деревне у реки.'],
 ['bread','хлеб','fresh bread','свежий хлеб','The bread is warm.','Хлеб тёплый.','She buys bread every morning.','Она покупает хлеб каждое утро.'],
 ['letter','письмо','a short letter','короткое письмо','Read the letter.','Прочитай письмо.','The king sent me a letter.','Король прислал мне письмо.'],
 ['friend','друг','my best friend','мой лучший друг','He is my friend.','Он мой друг.','My friend is waiting outside.','Мой друг ждёт снаружи.'],
 ['tower','башня','a tall tower','высокая башня','The tower is empty.','Башня пуста.','We climbed to the top of the tower.','Мы поднялись на вершину башни.'],
 ['shield','щит','a heavy shield','тяжёлый щит','Take this shield.','Возьми этот щит.','This shield is too heavy for me.','Этот щит слишком тяжёлый для меня.'],
 ['knight','рыцарь','a brave knight','храбрый рыцарь','The knight is here.','Рыцарь здесь.','The knight helped us find the way.','Рыцарь помог нам найти дорогу.'],
 ['horse','лошадь','a white horse','белая лошадь','The horse is fast.','Лошадь быстрая.','My horse needs some water.','Моей лошади нужно немного воды.'],
 ['castle','замок','a stone castle','каменный замок','The castle is far away.','Замок далеко.','We reached the castle at sunset.','Мы добрались до замка на закате.'],
 ['crown','корона','a golden crown','золотая корона','Where is the crown?','Где корона?','The king left his crown in the kitchen.','Король оставил свою корону на кухне.'],
 ['book','книга','an old book','старая книга','I need a book.','Мне нужна книга.','This book tells the story of a king.','Эта книга рассказывает историю короля.'],
 ['lantern','фонарь','a bright lantern','яркий фонарь','Light the lantern.','Зажги фонарь.','We need a lantern to see in the dark.','Нам нужен фонарь, чтобы видеть в темноте.'],
 ['forest','лес','a dark forest','тёмный лес','The forest is quiet.','В лесу тихо.','A narrow path runs through the forest.','Через лес проходит узкая тропа.'],
 ['road','дорога','a long road','длинная дорога','Follow this road.','Иди по этой дороге.','This road will take you home.','Эта дорога приведёт тебя домой.'],
 ['sun','солнце','the morning sun','утреннее солнце','The sun is rising.','Солнце восходит.','The sun came out after the storm.','После бури выглянуло солнце.'],
 ['world','мир','the whole world','весь мир','We saved the world.','Мы спасли мир.','I want to travel around the world.','Я хочу путешествовать по всему миру.']
]
export const lessons=Array.from({length:4},(_,stage)=>rows.map((r,family)=>({
  id:stage*rows.length+family,family,stage,en:r[stage*2],ru:r[stage*2+1]
}))).flat()
function mix(arr,random){
  const copy=[...arr]
  for(let i=copy.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1))
    ;[copy[i],copy[j]]=[copy[j],copy[i]]
  }
  return copy
}
export function english(p,exclude=[],time=Date.now(),random=Math.random){
  const pool=lessons.filter(l=>!exclude.includes(l.id))
  const due=pool.filter(l=>p.words[l.id]?.due<=time).sort((a,b)=>p.words[a.id].due-p.words[b.id].due)
  const fresh=pool.filter(l=>!p.words[l.id]&&(!l.stage||p.words[l.id-rows.length]?.wins>=2))
  const ordered=fresh.sort((a,b)=>Math.floor(a.family/4)+a.stage-Math.floor(b.family/4)-b.stage||b.stage-a.stage)
  const l=(exclude.length!==1&&due[0])||ordered[0]||due[0]||mix(pool,random)[0]
  const reverse=!!(p.words[l.id]?.wins%2)
  const from=reverse?'ru':'en',to=reverse?'en':'ru'
  const others=mix(lessons.filter(x=>x.stage===l.stage&&x.id!==l.id),random).slice(0,3)
  return {id:l.id,task:l[from],answer:l[to],options:mix([l,...others],random).map(v=>v[to]),
    seconds:30+15*l.stage,tip:l.en+' — '+l.ru,label:reverse?'Выберите английский перевод':'Переведите на русский'}
}
export function review(p,id,correct,time=Date.now()){
  const w=p.words[id]??={wins:0,due:0}
  if(!correct){w.due=time+600000;w.wins=0;return}
  if(w.wins&&time<w.due)return
  w.wins++
  w.due=time+86400000*[1,3,7,14][Math.min(3,w.wins-1)]
}
export function math(wave,random=Math.random){
  const pick=max=>1+Math.floor(random()*max)
  const level=Math.min(5,Math.max(0,Math.floor((wave-5)/3)))
  const a=pick(6+level*3)+2,b=pick(7+level)+1,c=pick(Math.min(a*b,5+level*2)),d=pick(6)+1
  const options=[
    ['('+a+' × '+b+') − '+c,a*b-c,'Сначала умножьте '+a+' на '+b+', затем вычтите '+c],
    [a+' + '+b+' × '+c,a+b*c,'Начните с умножения'],
    ['('+a+' + '+c+') × '+b,(a+c)*b,'Сначала сложите числа в скобках'],
    [a*b+' ÷ '+b+' + '+c,a+c,'Выполните деление до сложения'],
    ['('+a*b+' ÷ '+a+' + '+c+') × '+d,(b+c)*d,'Разделите, сложите в скобках, затем умножьте'],
    [c*10+'% от '+a*10+' + '+b,c*a+b,'Сначала найдите процент от числа'],
    [a+' × '+b+' + ('+d+' + '+c+') × '+b,(a+d+c)*b,'Можно вынести общий множитель '+b+' за скобки'],
    ['('+a+' + '+c+')² − '+a+'²',(a+c)**2-a**2,'Квадрат числа — произведение числа на себя']
  ]
  const [task,answer,tip]=options[pick(Math.min(options.length,2+level*2))-1]
  return {task,answer:String(answer),tip:tip+'. Ответ — '+answer,seconds:30+level*10,label:'Вычислите значение'}
}
