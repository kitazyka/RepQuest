// The skyline is painted once into the distant parallax layer.
const nightColors=[
  ['#152451','#779bea','#273a74','#4761a4','#253e6d','#1b3652','#102743','#145265','#238283','#8af1bc','#24253e','#494567'],
  ['#1a224b','#92dfff','#264682','#4476b3','#244078','#23325c','#142148','#375786','#86a6df','#bbf5ff','#232541','#514874'],
  ['#311c57','#c988c5','#443275','#794c91','#483060','#3b285e','#201840','#713974','#b65096','#ffacd3','#281934','#673161'],
  ['#281535','#d37570','#633450','#9e4e63','#67324c','#472344','#281636','#833644','#c45844','#ffa552','#331933','#753447']
]
export const twilight=i=>nightColors[i]
export function stars(g,w,x,rng){
  for(let j=0;j<w/3;j++){
    const u=rng(w),y=rng(43)
    if((u-x)**2+(y-20)**2>155)g.star(u,y,j%11===0?1:0,j%4?'#b4eaff':'#ffffff')
  }
}
function spire(g,x,h,r,dark,wall,rim,roof,lamp){
  const y=64-h
  g.box(x-r,y,r*2+1,h,dark);g.box(x-r+1,y,r+1,h,wall);g.box(x-r,y,1,h,rim)
  for(let i=0;i<r*3+2;i++){
    const w=1+Math.floor(i*i/(r*7))
    g.box(x-w,y-r*3+i,w*2+1,1,dark);g.box(x-w,y-r*3+i,w,1,roof)
  }
  g.box(x-r-2,y+2,r*2+5,1,rim)
  for(let i=y+6;i<61;i+=7)for(let j=-r+2;j<=r;j+=4)g.box(x+j,i,1,3,lamp)
  g.box(x,y-r*3-5,1,7,dark)
  g.box(x+1,y-r*3-5,5,3,roof);g.box(x+5,y-r*3-4,3,2,roof)
}
export function landmark(g,id,night,p){
  const [,,dark,wall,shade]=p
  const rim=night?'#8aa5e6':['#dbffe9','#fff9da','#fee4dc','#ffebb9'][id]
  const roof=night?'#9b6688':['#cb6a56','#4a548d','#ae4573','#933754'][id]
  const lamp=night?'#ffe780':shade
  if(id===0){
    // Windmills on the ridge.
    for(const [x,y,r] of [[109,35,12],[127,42,8],[326,38,10]]){
      for(let j=0;j<21;j++){
        const w=Math.floor(j/8)+3
        g.box(x-w,y+j,2*w,1,dark);g.box(x-w,y+j,w+2,1,rim)
      }
      for(let i=0;i<6;i++)g.box(x-i,y-7+i,i*2+1,1,roof)
      g.box(x-1,y+4,2,3,lamp);g.box(x-1,y+13,3,6,shade)
      for(let d=0;d<4;d++){
        const u=Math.sin(d*Math.PI/2+.52),v=Math.cos(d*Math.PI/2+.52)
        g.line(x,y,x+r*u,y+r*v,shade)
        g.line(x+u*3-v,y+v*3+u,x+r*u-v,y+r*v+u,rim,2)
      }
      g.box(x-1,y-1,3,3,roof)
    }
  }else if(id===1){
    for(const x of [115,317]){
      for(let j=0;j<4;j++)spire(g,x-21+j*14,28-Math.abs(j-2)*4,4,dark,wall,rim,roof,lamp)
      spire(g,x,32,5,shade,wall,rim,roof,lamp)
      g.box(x-22,49,45,11,dark);g.box(x-22,48,45,1,rim)
    }
  }else if(id===2){
    for(const x of [104,324]){
      for(const d of [-1,1]){
        g.box(x+d*10-2,32,4,31,roof);g.box(x+d*10,32,1,31,shade)
        g.box(x+d*15,32,1,8,shade);g.box(x+d*15-1,38,3,5,'#ffb068')
      }
      g.box(x-13,37,27,2,roof)
      for(let j=-19;j<=19;j++){
        const y=30-Math.floor(j*j/93)
        g.box(x+j,y,1,4,roof);g.box(x+j,y,1,2,shade);g.box(x+j,y-1,1,1,rim)
      }
    }
  }else{
    for(const x of [92,290])for(let i=0;i<69;i++){
      const n=i%23
      const y=34-Math.floor(Math.sin(i/68*Math.PI)*9)
      g.box(x+i,y,1,n<4?42:Math.floor(14-9*Math.sin((n-4)*Math.PI/19)),dark)
      g.box(x+i,y,1,1,rim)
      if(n===0)g.box(x+i,y-5,1,5,roof)
      if(n===1)g.box(x+i-1,y-6,2,3,'#ffda78')
    }
  }
}
export function weather(g,w,t,pos,id,night){
  const count=id===1?29:13
  for(let j=0;j<count;j++){
    const f=j%3+1
    const x=(j*97-pos*.34-f*t*3+Math.sin(j+t*f)*4)%(w+8)
    const u=x<0?x+w+8:x
    const y=(j*41+t*(id===1?7:4)*f)%78
    if(id===1){
      g.box(u,y,f===3?2:1,1,'#edffff')
    }else if(id===2){
      g.box(u,y,2,1,'#ffc4df');g.box(u+1,y+Math.sign(Math.cos(t*3+j)),1,1,'#fff5fb')
    }else if(id===3||night){
      const v=75-y*.6
      const bright=Math.cos(t*4+j*3)>.66
      if(bright)g.box(u-1,v-1,3,3,'#ffb35345')
      g.box(u,v,1,1,bright?'#ffffa8':'#ffb16e')
    }else if(j%2===0)g.box(u,y*.45+35,2,1,'#e1ffae')
  }
}
