// All sprite coordinates are whole pixels. The origin of a fighter is between the feet.
export const heroes=[
  {name:'Рыцарь',weapon:'Меч',move:'Рывок и рубящий удар',tone:'#257cb2',pale:'#d5eefc'},
  {name:'Лучница',weapon:'Лук',move:'Стрела с огненным следом',tone:'#068665',pale:'#c6f4ce'},
  {name:'Маг',weapon:'Посох',move:'Вспышка звёздной магии',tone:'#855bb4',pale:'#f0daff'}
]
export const classOf=p=>Number.isInteger(p.hero)&&heroes[p.hero]?p.hero:0
const dyes=[
  ['#254965','#147880','#11c199','#85ffcb'],
  ['#212e64','#325cb8','#528bff','#9be1ff'],
  ['#44215d','#843dc4','#bc6af1','#f5b5ff'],
  ['#6b203b','#b7284b','#ff5062','#ffb47c'],
  ['#804127','#c57226','#ffb82c','#fff889']
]
export const coats=dyes.map(d=>d[2])
const ink='#201d38',gold='#ffb63b',light='#fff9ce',skin='#ffbe82'
const colors={
  '#':ink, x:'#3d3158', z:'#635080', u:'#344772', b:'#5577a2', c:'#94bcd6', s:'#cee7ef', w:'#f7ffff',
  p:'#a05047', a:'#e48757', f:skin, h:'#ffe1a3', o:'#613048', r:'#a83a43', t:'#e7633d', v:'#ff9954',
  V:'#633885', R:'#8356ba', P:'#ab7ae7', L:'#ecacff', k:'#c17530', g:gold, y:light,
  m:'#087f70', n:'#50d5a5', l:'#a7ffcc', d:'#82304f', j:'#ff4357', i:'#ff9c6a'
}
const dye=(id=0)=>{
  const [A,B,C,D]=dyes[id]||dyes[0]
  return {...colors,A,B,C,D}
}
const palettes=dyes.map((_,i)=>dye(i))
export function pixels(c){
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
  function line(x,y,u,v,col,size=1){
    const steps=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))))
    for(let i=0;i<=steps;i++)box(x+(u-x)*i/steps,y+(v-y)*i/steps,size,size,col)
  }
  function stamp(rows,x,y,palette=colors){
    for(let j=0;j<rows.length;j++){
      const row=rows[j]
      for(let i=0;i<row.length;){
        const key=row[i],start=i++
        while(row[i]===key)i++
        if(palette[key])box(x+start,y+j,i-start,1,palette[key])
      }
    }
  }
  function star(x,y,r,col=light){
    box(x-r,y,r*2+1,1,col);box(x,y-r,1,2*r+1,col)
    if(r>2)box(x-1,y-1,3,3,col)
  }
  return {c,box,line,stamp,star}
}
const knight=[
 '.......#####',
 '.....##usscc##',
 '....#bcwsssccs#',
 '...#ubcwwsccsws#',
 '..#ubbcsscccswsc#',
 '..#ubccccccssssc#',
 '.#ubcccbbbbccccc##',
 '.#uubbb##gg#######',
 '.#uubc#gyyg#wscccs#',
 '.#uubc#kg##cbbbbb#',
 '.#xuub###aafaffaf#',
 '..#uub#pff##fff###',
 '..#uu#pfhf##fff###',
 '...##apafffffffff#',
 '....##paaffffhhh#',
 '......##ppaaaaa#',
 '........#######'
]
const plume=[
 '....########',
 '..##ijjjjjjj##',
 '.#ijjjjddijjjj#',
 '#ijjd##..#ijjd#',
 '#jd#......#dd#',
 '#d#........##',
 '##'
]
const archer=[
 '.....########',
 '...##CDDDCCCC##',
 '..#BDDCBBBCCCDC#',
 '.#BCDCCBC##CCCCB#',
 '.#BCCCB#gyg#CCCCC#',
 '#ABCC#tvgkgttttvC#',
 '#ABCB#vvvtotvtttr#',
 '#ABB#tvttroattora#',
 '#ABB#trroaaffrofa#',
 '#AB#rt#pffffffaff#',
 '#ABB#rpff##fff##f#',
 '.#AB#taff##fff##f#',
 '.#A#ptpffffffffff#',
 '..#B#tarffahhhfa#',
 '...#rt#paaaaaaa#',
 '..#tr#..#######',
 '..##'
]
const mage=[
 '......#####',
 '.....#PLLRV##',
 '...##RRPPPRRV#',
 '..#VV##RPPPRRV#',
 '..#V#.#VPRRPRV#',
 '.#V#.#VRRVVVVVV#',
 '.##..#VVVgggkkk#',
 '....#kggyygggggg#',
 '...#VPPRRRRRRRRRR##',
 '.##RLPPPPRRRRRRRRRP##',
 '#RPLLRRRVVVVVVVVVVVRP#',
 '.####xcsucccucbs#####',
 '...#ubcssbcsaubca#',
 '...#cbbbfaffffaff#',
 '...#scbpf##fff##f#',
 '...#bcupf##fff##f#',
 '....#bbpfffffffff#',
 '...#sbu#pffffhhf#',
 '....##..#paaaaa#',
 '.........######'
]
const chest=[
 ['..########','.#bcswccbu#','#cswsscggc#','#bcbCC#yg#u#','#uuCCB#gc#u#','.#AABBuubb#','.#x#kkggkk#','.#ubbbgubu#','..########'],
 ['..########','.#DDCCCBBB#','#mBCCCBBgg#','#BBCCBogyo#','#BBBogykAB#','.#ogykBBA#','.#roggkko#','.#ABCBACB#','..#######'],
 ['..#######','.#CLPPRRC#','#CBCCgygBB#','#ABBCkgkVV#','#VVRCgvRVV#','#VRPCgCRRV#','#VRCygkCPR#','#BgkkkgggV#','##########']
]
const boot=['.####','#uucb#','#xkkk#','#byub##','#ubbsc#','#######']
// The planted foot stays level with the path. The far boot is in shadow.
const step=[[4,-6],[0,-6],[-5,-6],[-11,-8],[-13,-11],[-8,-12],[-2,-10],[5,-8]]
const farBoot=['.####','#uubb#','#xkkk#','#ubub##','#uuubb#','#######']
function cloak({box,line},x,y,t,p,run){
  const size=run?18:13
  for(let i=size;i>=0;i--){
    const b=y+(run?i*.08:i*.54)+Math.sin(t*7-i*.42)*i*.16
    box(x-i,b,1,6,ink)
    box(x-i,b+1,1,4,p.B)
    box(x-i,b+1,1,2,i===size-2?p.D:p.C)
  }
  line(x-size-1,y+(run?0:6),x-size+3,y+(run?2:9),p.B,2)
}
function blade({line,box,star},x,y,angle){
  const u=Math.cos(angle),v=Math.sin(angle)
  const point=(d,n=0)=>[x+d*u-n*v,y+d*v+n*u]
  const stroke=(a,b,n,col,w)=>line(...point(a,n),...point(b,n),col,w)
  stroke(-4,22,0,ink,3)
  for(let i=4;i<=24;i++){
    const r=i>21?24-i:3
    line(...point(i,-r),...point(i,r),ink,2)
    if(r>=1){
      line(...point(i,-r+1),...point(i,0),'#ecffff',2)
      if(r>=2)line(...point(i,1),...point(i,r-1),'#79c7f7',2)
    }
  }
  stroke(6,18,0,'#c6f4ff',1)
  line(...point(3,-6),...point(3,5),ink,3)
  line(...point(3,-5),...point(3,5),gold,2)
  box(...point(-4),2,2,gold)
  star(...point(4),1,light)
}
function bow({line,box},x,y,pull,loaded){
  for(const s of [-1,1]){
    line(x-4,y+s*12,x+2,y+s*7,ink,3)
    line(x+2,y+s*7,x+4,y,ink,3)
    line(x-4,y+s*12,x+2,y+s*7,gold,1)
    line(x+2,y+s*7,x+4,y,'#ffec9a',1)
    line(x-3,y+s*12,x-5-pull,y+1,'#fffae2')
  }
  if(!loaded)return
  line(x-6-pull,y,x+12-pull,y,ink,2)
  line(x-5-pull,y,x+12-pull,y,light)
  box(x+10-pull,y-1,3,4,gold)
}
function staff({line,box,star},x,y,lean,t){
  const u=x+lean,v=y-15+Math.abs(lean)*.38
  line(x-3,y+10,u,v,ink,3);line(x-2,y+10,u+1,v+2,gold)
  for(let j=-4;j<=4;j++){
    const r=4-Math.abs(j)
    box(u-r,v+j,3+r*2,1,ink)
    box(u-r+1,v+j,1+2*r,1,j<0?'#abffff':'#60aaff')
  }
  star(u+1,v-1,2,'#fff')
  for(const d of [-1,1])line(u+1+d*4,v+1,u+1+d,v+6,gold,2)
  if(Math.sin(t*6)>.3)star(u-5,v-4,1)
}
export function fighter(g,x,feet,id,coat,t,run=false,phase=-1,hop=0){
  const {box,stamp,line,star}=g,p=palettes[coat]||palettes[0]
  const cycle=Math.floor(t*13)%8,up=run?[0,0,1,2,0,0,1,2][cycle]:Math.round(Math.sin(t*3)*.65)
  const attack=phase>=0,wind=attack?Math.sin(Math.PI*Math.min(1,phase/.34)):0
  const fire=attack?Math.sin(Math.PI*Math.min(1,Math.max(0,phase-.31)/.64)):0
  const lean=Math.round((run?2:0)+fire*2-wind)
  const y=feet-up-Math.round(hop)
  cloak(g,x-4,y-15,t,p,run)
  const legs=run?[step[(cycle+4)%8],step[cycle]]:[[-6-fire*3,-6],[1+fire*2,-6]]
  for(let i=0;i<legs.length;i++){
    const [dx,dy]=legs[i]
    const v=(run?feet:y)+dy
    line(x-1,y-8,x+dx+2,v+2,ink,4)
    stamp(i?boot:farBoot,x+Math.round(dx),v)
  }
  if(id===1){
    for(let a=0;a<3;a++)line(x-6,y-10,x-14+a*2,y-22-a,ink,2)
    stamp(['kkg','kgg','kkk'],x-12,y-17)
  }
  stamp(chest[id],x-5+lean,y-15,p)
  const headX=x+lean,headY=y-14
  if(id===0){
    stamp(plume,headX-12,headY-22+Math.round(Math.sin(t*9)),p)
    stamp(knight,headX-10,headY-17,p)
  }else if(id===1)stamp(archer,headX-10,headY-17,p)
  else{
    stamp(mage,headX-11,headY-20,p)
    star(headX-10,headY-14+Math.round(Math.sin(t*5)),1,gold)
  }
  box(headX-7,headY-1,12,4,ink);box(headX-6,headY-1,11,3,p.B)
  box(headX-5,headY-1,10,1,p.D);box(headX-4,headY,8,1,p.C)
  let hand=x+8+lean,hy=y-10
  if(id===0){
    const angle=attack?(phase<.32?-.93-phase*3.1:-1.92+Math.min(1,(phase-.32)/.23)*2.46-Math.max(0,phase-.63)*4.1):run?-.41+.12*Math.sin(t*10):-.96
    hand+=Math.round(fire*5-wind*3);hy+=Math.round(-wind*7+fire)
    blade(g,hand,hy,angle)
  }else if(id===1){
    hand+=Math.round(fire*3);hy-=attack?3:0
    const pull=attack&&phase<.36?Math.min(1,phase/.27)*Math.min(1,(.36-phase)/.04):0
    bow(g,hand,hy,Math.round(pull*8),!attack||phase<.36||phase>.94)
  }else{
    hy-=Math.round(fire*3+wind*3)
    staff(g,hand,hy,Math.round(3+fire*10-wind*2),t)
  }
  line(x+3,y-10,hand-1,hy,ink,4)
  line(x+4,y-9,hand-1,hy+1,p.C,2)
  box(hand-2,hy-2,6,6,ink);box(hand-1,hy-1,4,4,id===0?'#abcfe3':skin);box(hand,hy-1,3,1,light)
  const other=run?[-4,-2,1,5,6,3,-1,-4][cycle]:0
  const ax=id===1&&attack?x+4-(phase<.36?Math.min(1,phase/.27)*7:0):x-6+other
  line(x-3+lean,y-11,ax,y-9,ink,4)
  box(ax-1,y-11,6,6,ink);box(ax,y-10,4,4,id===0?'#7092bb':p.C)
  box(ax,y-10,3,2,id===0?'#d4faff':p.D)
}
export function portrait(canvas,id,coat,full=false){
  const c=canvas.getContext('2d')
  canvas.width=full?58:32;canvas.height=full?46:32
  c.imageSmoothingEnabled=false
  fighter(pixels(c),full?24:15,full?42:40,id,coat,.28)
}
const beasts=[
 [
  '.......###...###',
  '.......#nl#.#ln#',
  '........#nm#nm#',
  '.........##n##',
  '......#########',
  '....##wwlllccnn##',
  '...#wlllnnnnnnnnn#',
  '..#llnnnnnnnnnnnnm#',
  '..#nnnnnnnnnnnnnmn#',
  '.#nn##nnnn##nnnmmm#',
  '.#nn##nlnn##nnnmmmn#',
  '#nnn##llll##nnmmmmnm#',
  '#mnnllllllllnnmmmmmm#',
  '#mmnnll##llnnmmmmmmm#',
  '.#mmmnnnnnnmmmmmmmm#',
  '..##mmmmmmmmmmmmm##',
  '....#############'
 ],
 [
  '.....###########',
  '...##ttwjjttrddd##',
  '..#tjjwwwwjjjrwwwr#',
  '.#tjjjwwwjjjjrwwwwr#',
  '.#tjjjjjjjjjjjjrwwr#',
  '#twjjjjjjwwwjjjjjrrr#',
  '#wwwjjjjwwwwwjjjrrrr#',
  '#rrrjjjjjwwwjjrrrrrd#',
  '.##dddddddddddddd##',
  '...##############',
  '....#paaaaaaaaap#',
  '....#ah##hhh##fa#',
  '....#hh##hhh##ha#',
  '....#hh##hhh##ha#',
  '....#afhhpphhffa#',
  '.....#aaaffaaap#',
  '......#########'
 ],
 [
  '...##.......##',
  '...#R##...##R#',
  '...#RLP###PLR#',
  '...#VPRRRRPRV#',
  '..#VVRPPPPVRVV#',
  '..#VxVRRRRVVxx#',
  '.#VxggxxxxggxxV#',
  '.#VxygxxxxgyxxV#',
  '..#x##dddd##xx#',
  '...#VxwjjwxVV#',
  '....#VxxxxVV#',
  '.....######'
 ],
 [
  '.....######...#####',
  '....#ccswwc###sccbu#',
  '...#bccccscubcccccu#',
  '..#ubbbccccbbuubbbbu#',
  '..#buubbbbuuggk#ubbu#',
  '..#ubbuuu##gyyg#uubu#',
  '..#uux####x#gg#xx#uu#',
  '...##xjjgxxxxxgjj#u#',
  '....#xdyyxxxxxyyd##',
  '....##xxxxxuxxxxx##',
  '...#bsccbu#uubcccbu#',
  '..#ucscbbubbbbbcbbbu#',
  '..#ubbbbuuuggkuuuubu#',
  '..#ubuuuux#gyg#xuuux#',
  '...#uuuuuxxggxxxxxx#',
  '....#######xx######',
  '......##..###..##'
 ]
]
export function enemy(g,x,y,kind,t,hurt){
  const {c,stamp,box,line}=g,s=kind===2
  y-=Math.round(s?10+Math.sin(t*7)*4:Math.abs(Math.sin(t*6))*2)
  const lift=Math.round(Math.sin(t*13)*4)
  c.save()
  c.translate(Math.round(x),Math.round(y))
  if(hurt)c.globalAlpha=.66
  for(const d of [-1,1]){
    if(s){
      for(let j=0;j<12;j++){
        const h=-8-Math.floor(j*(6+lift)/10)
        const len=Math.max(2,Math.floor((13-j)*.96)-(j%4===0?2:0))
        box(d*(6+j),h,1,len,ink);box(d*(6+j),h+1,1,len-2,'#ac78dc')
      }
    }else if(kind){
      box(d*4-4,-6,8,6,ink);box(d*4-3,-5,6,3,kind===1?'#ab5839':'#526792')
      if(kind===3){
        const h=-13+lift*d
        box(d*12-4,h,8,9,ink);box(d*12-3,h+1,6,6,'#627dab');box(d*12-2,h+1,4,2,'#ccfffd')
      }
    }
  }
  stamp(beasts[kind],s?-8:-10,kind===0?-17:kind===3?-21:kind===1?-20:-13)
  c.restore()
}
