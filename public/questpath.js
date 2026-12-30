// The journey is derived from earned XP. Watching or replaying a scene
// cannot change the route, and older profiles start at their own milestone.
export const span=300
export const rescue=15
export const awakening=100
export const lands=[
  {name:'Звонкие луга',pet:'Листик',boss:'Мохорог',art:'Ветер',hue:'#67ffc5',glow:'#26b393',
   story:'На лугах замолчали колокольчики. Мохорог спрятал ветер в ветвях своих рогов. Листик знает, как его высвободить.',
   ending:'Ветер снова гуляет по лугам. Мохорог тихонько звенит рогами в такт.'},
  {name:'Ледяной тракт',pet:'Иней',boss:'Полярная сова',art:'Лёд',hue:'#8de6ff',glow:'#4e82f1',
   story:'Сова заморозила перевал, чтобы никто не мешал ей спать. Дракончик Иней нашёл под снегом старый указатель.',
   ending:'Лёд треснул. Сова нашла беруши, которые всё это время лежали у неё под крылом.'},
  {name:'Цветущий лес',pet:'Зефир',boss:'Шиповница',art:'Цветение',hue:'#ffa9ee',glow:'#d15bcc',
   story:'Шиповница перепутала весну с вечностью. Лепестки засыпали дорожки до самых макушек. Зефир ищет родную поляну.',
   ending:'Лепестки улеглись. На поляне наконец видно звёзды и два заячьих уха.'},
  {name:'Янтарный край',pet:'Уголёк',boss:'Печной великан',art:'Пламя',hue:'#ffdc6b',glow:'#ff6946',
   story:'Великан не выпускает солнце из кузницы. Огненный птенец Уголёк хочет увидеть, что там за горизонтом.',
   ending:'Солнце вышло из кузницы. Великан оставил на углях чайник и отправился встречать рассвет.'}
]
export const places=lands.map(l=>l.name)
export const region=p=>Math.floor(p.xp/span)%lands.length
export const nightRoute=p=>Math.floor(p.xp/(span*lands.length))%2===1
export const element=p=>p.xp<awakening?-1:Math.floor((p.xp-awakening)/span)%lands.length
export const available=(p,id)=>Number.isInteger(id)&&id>=0&&id<lands.length&&p.xp>=id*span+rescue
export function companion(p){
  if(p.companion===-1)return -1
  if(available(p,p.companion))return p.companion
  return p.xp<rescue?-1:Math.floor((p.xp-rescue)/span)%lands.length
}
export function milestone(p){
  const area=region(p),land=lands[area]
  const progress=p.xp%span,lap=Math.floor(p.xp/span/lands.length)
  if(!lap&&progress<rescue)return {area,kind:'pet',title:land.pet,left:rescue-progress}
  if(progress<awakening)return {area,kind:'art',title:land.art,left:awakening-progress}
  return {area,kind:'boss',title:land.boss,left:span-progress}
}
export function result(before,p){
  const start=Math.floor(before/span),now=Math.floor(p.xp/span)
  const won=now-start
  const area=(won?now-1:now)%lands.length
  const saved=lands.flatMap((_,i)=>!available({xp:before},i)&&available(p,i)?[i]:[])
  const learned=Math.floor((p.xp-awakening)/span)>Math.floor((before-awakening)/span)
  // Large awards may cross more than one landmark. Show the final victory,
  // report every unlock, and leave the next enemy at its actual health.
  return {area,won,saved,learned,before,after:p.xp,
    from:won>1?span:span-before%span,to:won?0:span-p.xp%span}
}
