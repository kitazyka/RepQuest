import {pixels} from './pixelcast.js'
import {lands} from './questpath.js'

const ink='#1a1936',gold='#ffd361',shine='#fff9ce'
const scales=[
  ['#164556','#168073','#27bd87','#96e577','#e9ffad','#ffe264','#995033'],
  ['#313e79','#496bc1','#6aacf5','#b4ecff','#f0ffff','#57ffff','#3153a6'],
  ['#582562','#974899','#e061a8','#ffa4c4','#fff3e1','#ffe070','#983555'],
  ['#662236','#b53b34','#ed662e','#ffad35','#fff1a4','#fff64f','#862d37']
].map(([a,b,c,d,e,l,r])=>({
  '#':ink,a,b,c,d,e,l,r,k:'#934624',o:'#d78036',g:gold,y:shine,w:'#fff',
  u:'#3c2d51',v:'#675273',n:'#8d7447',f:'#ff9570',s:'#f6d69d'
}))
const minis=[
  ['........#####','......##eedc#','.....#edccc#','......#bb##','...####a##','..#dddedcc#','.#cdyyyyydc#','.#bdw##y##d#','.#bcw##y##c#','..#bfyyyff#','...#abggb#','...#cc#cc#','....##.##'],
  ['..##....##','..#d####d#','..#deeeedc##','.#cdwdddddcc#','.#bddc#edc#d#','.#cbbc#ddc#d#','..#cbccwwwee#','..#abcceeee#','.#cbgbbgg##','.#abecew#','..#bceec#','..#bc#bc#','...##.##'],
  ['...##..##','..#ed##ed#','..#ef##ef#','..#dd##dd#','..#eeeeee##','.#eewwwwwwe#','.#eew#ww#wf#','.#edw#ww#wf#','..#effwwff#','..#cgddgdc#','...#cdwwd#','...#ed#ed#','....##.##'],
  ['.......##','....###dk#','...#dgddc#','...#ecdc#','..#dddgd##','.#dleeeedc#','.#cdw#ee#d##','.#ccw#ee#gg#','.#bcfeeeyc#','..#bceeed#','...#bcddc#','....#o#o#','....####']
]
function wing(g,x,y,h,s,p){
  const {line}=g
  for(let i=0;i<3;i++){
    const u=x+s*(6-i),v=y+i*2-h
    line(x-1,y,u-1,v,ink,3)
    line(x,y+1,u,v+1,i?'#c2faff':p.e)
  }
}
export function friend(g,x,y,id,t,run=true){
  if(!scales[id])return
  const p=scales[id],lift=Math.round(Math.sin(t*13)*3)
  const base=y+Math.round(Math.sin(t*5+id)*(run?2:1))
  const {box,stamp,line,star}=g
  if(id===1){
    line(x-3,base,x-10,base-1+lift,ink,3)
    line(x-2,base+1,x-9,base+lift,p.c)
    box(x-11,base-1+lift,2,2,p.l)
  }
  if(id===3){
    for(let i=0;i<4;i++)line(x-4,base-i,x-11+i,base-i+lift*.5,i%2?p.c:p.d,2)
  }
  if(id===2){
    box(x-4,base-10,2,4,ink);box(x-3,base-10,2,4,p.e)
    box(x+1,base-11,3,5,ink);box(x+2,base-10,1,3,p.e)
    for(let i=0;i<8;i++)box(x-i-3,base+1+Math.sin(t*7-i*.4)*2,1,3,i<6?p.c:p.d)
  }else if(id===3){
    line(x+3,base,x+7,base-3-lift,p.c,3)
  }else wing(g,x+3,base-2,lift,1,p)
  stamp(minis[id],x-6,base-8,p)
  if(id===3){
    for(let i=0;i<3;i++)line(x-4,base,x-11+i,base-4-lift+i*2,i===0?p.r:i===1?p.c:p.d,2)
  }else if(id!==2)wing(g,x-4,base,lift,-1,p)
  if(run){
    const u=t*2%1
    star(x-9-u*9,base+Math.cos(u*6)*4,u<.6?1:0,p.e)
  }
}
export function friendIcon(canvas,id){
  canvas.width=28;canvas.height=21
  friend(pixels(canvas.getContext('2d')),15,12,id,.51,false)
}

// The crest and wings move independently of the body. All four poses share an anchor at the feet.
const masks=[
 [
  '......###########',
  '....##bdceddddccb##',
  '...#beedcdyeedddccb#',
  '..#adccbbgooggccdccb#',
  '..#bccbbgyaayggbbcca#',
  '.#bcbbagyedddygabbcb#',
  '.#abcaaabdcdbbaaaabc#',
  '##aaggggabbbaaggggabb##',
  '#cbaayyyg#aa#gyyyaabbc#',
  '#bba##lll#bb#lll##aabb#',
  '.#aab###aaccaa###bbaa#',
  '.#abbbbbbdddcbbbbbaa#',
  '..#aabbcbddddcbbbaa#',
  '...#abbbcdeddcbbbba#',
  '....#aabcdddcbbbaa#',
  '.....#aa######aaa#',
  '......##akkkka###',
  '........#yyyy#',
  '.........####'
 ],[
  '##..................##',
  '#e##..............##e#',
  '.#we###..####..###ew#',
  '.#cweee##llll##eeewc#',
  '..#ceweeeeggeeeewec#',
  '..#bedddddyydddddcb#',
  '.#bceeaaddeeddaaeecc#',
  '.#ceea##aaddaa##aeec#',
  '#dwwa#gg#aeea#gg#awwd#',
  '#ewwa#yl#agga#ly#awwe#',
  '.#ewa#ll#gyyg#ll#awe#',
  '.#dewaaaeegoogeeaaawed#',
  '..#ceeeeddoodeeeeec#',
  '...#cdeeeeooeeeedc#',
  '....#bcdddeedddcb#',
  '......##bccccb##',
  '........######'
 ],[
  '.......########',
  '.....##dccddccd##',
  '...##cdedggggdedc##',
  '..#cdedcgyyyygcdedc#',
  '.#bcdcbbgyaaygbbcdcb#',
  '.#adcbaabggggbaabcda#',
  '#abcbauuubccbuauabcba#',
  '#abba####ubbu####abba#',
  '.#abbu#yy#uu#yy#ubba#',
  '.#abba#ll#uu#ll#abba#',
  '..#aba#gg#uu#gg#aba#',
  '..#abauuuuuuuuuuaba#',
  '...#aabuuugguuubaa#',
  '....#abbuuuuuubba#',
  '......##bbbbbb##',
  '........######'
 ],[
  '....#############',
  '..##vvvuuugguuuvv##',
  '.#vvuuuaugyyguauuuv#',
  '#vuuvvvaagddgaavvvuu#',
  '#uuaauuuurccruuuuaau#',
  '#uaoggggaaaaaaggggoa#',
  '#uaadyydg#uu#gdyydau#',
  '.#ra#lll#auua#lll#ar#',
  '.#aua###auvvua###aua#',
  '..#auuuvauuuuavuuua#',
  '..#rau##rrrrrr##uar#',
  '..#aa#yg##gg##gy#aa#',
  '...#a#ygllllllgy#a#',
  '....#agrrggggrrga#',
  '.....##aauuuuaa##',
  '.......########'
 ]
]
const bodies=[
  '.....###########',
  '...##bcccdddcccb##',
  '..#bbcbbgggggbbcbb#',
  '.#abaaagyyyyygaaaba#',
  '#abbaggobdddboggabba#',
  '#bbbaggbdcwcdbggabbb#',
  '.#cbbaobdddddboabbc#',
  '.#abbbaogdddgoabbba#',
  '..#aabbaggoggabbaa#',
  '...#aabbbgbbbaaa#',
  '.....##aaabaaa##',
  '.......#######'
]
function crest(g,id,p,t){
  const {box,line,star}=g
  for(const s of [-1,1]){
    function stroke(x0,y0,x1,y1,w,color){
      const o=Math.floor(w/2)
      line(x0*s-o,y0-o,x1*s-o,y1-o,ink,w+1)
      line(x0*s-o+1,y0-o+1,x1*s-o+1,y1-o+1,color,w-1)
    }
    if(id===0){
      stroke(6,-22,15,-26,5,'#a85b32')
      stroke(15,-26,18,-34,4,'#e39748')
      stroke(14,-25,11,-36,4,'#d47d34')
      stroke(12,-30,6,-34,3,gold)
      stroke(18,-33,21,-36,3,gold)
      for(const [x,y] of [[11,-36],[17,-26],[17,-34]]){
        box(x*s-3,y-1,6,3,p.c);box(x*s-2,y-2,4,2,p.d)
      }
    }else if(id===1){
      for(let j=0;j<6;j++){
        const dy=Math.round(6*Math.sin(t*5+j*.2))
        stroke(7,-14+j,24-j*2,-26+dy+j*5,5,j%2?p.c:p.d)
        line(s*12,-15+j,s*(24-j*2),-26+dy+j*5,p.e)
      }
      stroke(8,-16,16,-14,5,p.b)
    }else if(id===2){
      for(let j=0;j<5;j++){
        const a=j*.66+Math.sin(t*2)*.09,h=-20
        const u=Math.sin(a)*16*s,v=h-Math.cos(a)*16
        const d=Math.sin(a)*7*s,b=h-Math.cos(a)*7
        line(d-4,b-4,u-4,v-4,ink,8)
        line(d-3,b-3,u-3,v-3,p.b,6)
        line(d-1,b-2,u-2,v-2,p.c,4)
        line(d,b,u,v,p.d,2)
      }
      const lift=Math.sin(t*3)*3
      stroke(3,-2,13,-8,3,'#41796b')
      stroke(13,-8,18,-3+lift,3,'#89c462')
      star(s*18,-3+lift,2,gold)
    }else{
      stroke(7,-23,14,-26,6,'#ad4f26')
      stroke(14,-26,17,-34,5,'#fc9e27')
      stroke(17,-34,16,-38,3,gold)
      stroke(1,-8,14,-10,8,'#622135')
      const y=-9+Math.round(Math.sin(t*4+s)*2)
      box(s*14-6,y-5,12,12,ink);box(s*14-5,y-4,10,9,p.r)
      box(s*14-4,y-4,8,2,p.d)
      for(const j of [-3,0,3])box(s*14+j-1,y,2,4,p.c)
    }
  }
}
export function guardian(g,x,y,id,t,hurt=0){
  const {c,stamp,box,line,star}=g,p=scales[id]
  const float=id===1||id===2
  c.save()
  const bob=Math.round(Math.sin(t*(float?5:3))*(float?3:1))
  c.translate(Math.round(x),Math.round(y)-(float?6:1))
  if(hurt>0)c.globalAlpha=1-.5*hurt
  if(!float){
    for(const s of [-1,1]){
      box(s*6-4,-6,9,7,ink);box(s*6-3,-5,7,5,p.a)
      box(s*6-2,-2,5,2,p.r);box(s*6-2,-3,2,1,gold)
    }
  }
  c.translate(0,bob)
  if(id===3){
    for(let i=-10;i<=10;i++){
      const n=7+Math.sin(t*17+i*3)*3+Math.cos(i+.3*t)*4
      box(i,-24-n,1,16,p.c);box(i,-24-n*.72,1,12,p.d)
      box(i,-24-n*.4,1,9,p.e)
    }
  }
  crest(g,id,p,t)
  stamp(bodies,-10,-14,p)
  const head=id===0?-27:id===2?-28:-26
  stamp(masks[id],-11,head,p)
  if(id===0){
    for(const d of [-1,1])line(d*9,-13,d*12,-8,p.b,3)
  }
  if(Math.sin(t*1.8)>.93)star(0,head+3,2,shine)
  c.restore()
}
export function bossIcon(canvas,id){
  canvas.width=54;canvas.height=52
  guardian(pixels(canvas.getContext('2d')),27,49,id,.1)
}
export function trailLight(g,x,y,t,id){
  if(id<0)return
  const p=lands[id]
  for(let i=0;i<5;i++){
    const u=(t*1.95+i/5)%1
    const a=x-9-u*25,b=y-14+Math.cos(u*6+i)*4
    if(i===2)g.star(a,b,1,p.hue)
    else g.box(a,b,Math.floor(4-u*2),1,i%2?p.glow:p.hue)
  }
}
