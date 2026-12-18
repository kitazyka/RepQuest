// Pixel landscapes are built once per biome and resolution. The combat plane
// remains at the same logical coordinates in portrait and landscape.
const ink='#151932',sun='#fff2bd',honey='#ffb746'
const regions=[
 ['#58539c','#ec8791','#ffda96','#986490','#54467b','#263460','#173955','#1a5b63','#329275','#76ba71','#c7e579','#84ddcc'],
 ['#345999','#75c7e1','#ffeac7','#7c9ace','#5464a4','#394879','#234873','#396895','#5899bf','#99d4e4','#f3ffff','#bedfff'],
 ['#24265d','#9d598f','#f49991','#604d8e','#453566','#282854','#372553','#624088','#a95891','#db749b','#ffa879','#e19ede']
]
export function panorama(w,z,tools,seed){
 const tile=document.createElement('canvas')
 tile.width=w;tile.height=128
 const ctx=tile.getContext('2d'),kit=tools(ctx),{box,line,disk}=kit
 const [top,mid,light,far,ridge,cliff,bark,deep,green,grass,lime,water]=regions[z]
 let n=seed*757+3271
 const r=max=>Math.floor(max*((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296))
 const dawn=ctx.createLinearGradient(0,0,0,57)
 dawn.addColorStop(0,top);dawn.addColorStop(.64,mid);dawn.addColorStop(1,light)
 ctx.fillStyle=dawn;ctx.fillRect(0,0,w,70)
 const sx=Math.floor(w*.68),sy=28
 for(const a of [28,22,17,13])disk(sx,sy,a,light+'28')
 disk(sx,sy,11,sun)
 if(z===2)disk(sx-4,sy-4,10,top)
 for(let i=0;i<24;i++){
   const x=r(w),y=8+r(36),width=r(19)+7
   box(x,y,width,1,light+'88');box(x+width/3,y-2,width*.5,2,light+'55')
   box(x-6,y+2,12,1,light+'40')
 }
 for(let layer=0;layer<3;layer++){
   let x=-6,y=30+layer*9
   while(x<w){
     const length=8+r(21),h=29+layer*10+r(10)+(x>w*.49&&x<w*.8?6:0)
     for(let j=0;j<length;j++){
       const a=Math.round(y+(h-y)*j/length)+r(2)
       box(x+j,a,1,68-a,[far,ridge,cliff][layer])
       if(z===1&&layer===0&&a<38)box(x+j,a,1,r(3)+1,'#eee8ff')
     }
     x+=length;y=h
   }
 }
 const city=Math.floor(w*.5)
 function tower(x,y,radius){
   box(x-radius,y,2*radius+1,60-y,ridge);box(x,y,radius,58-y,far)
   for(let j=0;j<=radius+2;j++)box(x-j,y-2*(radius+2-j),j*2+1,2,cliff)
   box(x,y-radius*2-8,1,8,cliff)
   box(x+1,y-radius*2-8,5,2,'#ef4c58')
   for(let j=y+4;j<48;j+=6)box(x-1,j,2,3,light)
 }
 tower(city-10,37,3);tower(city+9,34,4);tower(city,27,5)
 for(let x=city-23;x<city+28;x+=5){
   const y=41+r(5)
   box(x,y,6,12,cliff);box(x+2,y+2,1,2,light)
 }
 box(0,55,w,15,water)
 for(let i=0;i<w;i++)box(r(w),55+r(14),r(8)+1,1,[sun+'99',cliff+'55',mid+'44'][i%3])
 for(let i=0;i<7;i++)box(sx-r(18),55+i*2,r(28)+5,1,sun)
 for(let d of [-1,1]){
   const edge=d===-1?0:w
   for(let j=0;j<w*.4;j+=3){
     const h=Math.round((1-j/(w*.42))*(9+r(18))+4)
     const x=edge-d*j
     for(let k=0;k<h;k++){
       const rad=Math.floor(k*.25*(.5+r(5)/5))
       box(x-rad,64-h+k,rad*2+1,1,j%2?bark:cliff)
     }
   }
 }
 box(0,65,w,63,deep)
 for(let i=0;i<w*2;i++){
   const x=r(w),y=r(58)+67
   disk(x,y,r(6)+1,[green,grass,deep][r(3)],2)
 }
 for(let x=0;x<w;x++){
   const start=70+r(4)+3*Math.sin(x*.063),h=34+r(5)
   box(x,start,1,h,bark);box(x,start+2,1,h-4,z===1?'#739ac1':'#85617a')
 }
 for(let row=0;row<5;row++){
   for(let x=-15+r(12);x<w;){
     const width=10+r(21),y=73+row*7+Math.sin(x*.063)*2
     box(x,y,width,7,'#48355280');box(x+1,y,width-1,5,z===1?'#98b2ca':r(2)?'#b18287':'#aa7a84')
     box(x+3,y,width-5,1,'#ffe2ac63');box(x+r(width),y+3,3,1,'#38265344');x+=width
   }
 }
 for(const d of [-1,1]){
   const a=d===-1?0:w
   for(let k=0;k<3;k++){
     const x=a-d*(6+17*k),h=63+k*2
     for(let y=0;y<h;y++){
       const u=x+d*Math.floor(6*Math.cos(y*.07)),radius=5-k+Math.max(0,8-(h-y))
       box(u-radius,y,2*radius+1,1,ink);box(u-radius+2,y,2*radius-3,1,bark)
       box(u-d*radius,y,2,1,cliff)
     }
     line(x,43,x-d*23,18,4,bark)
     for(let i=0;i<18;i++){
       const bx=x-d*r(33),by=24-k*5-r(25)
       disk(bx,by,9,bark,1.4);disk(bx,by-3,8,deep,1.4)
       disk(bx+2,by-6,5,i%2?green:grass,1.5)
       box(bx+1,by-10,4,1,lime)
     }
   }
   const x=Math.floor(a-d*w*(d<0 ? .12 : .17))
   line(x,6,x,25,1,ink);disk(x,27,9,honey+'29');box(x-3,24,7,10,ink)
   box(x-2,25,5,7,honey);box(x-1,26,3,5,sun);box(x-4,23,9,2,ink);box(x,34,1,4,honey)
 }
 for(let i=0;i<w;i++){
   const x=r(w),y=i%2?65+r(5):111+r(16)
   box(x,y,r(6)+1,2,deep);box(x,y-2,1,4,grass);box(x+1,y-1,1,3,lime)
   if(r(6)===0){box(x,y-3,2,2,r(2)?'#ff7182':sun);box(x+1,y-4,1,1,light)}
 }
 for(let i=0;i<w/3;i++){
   const x=r(w),y=124+r(10)
   disk(x,y,7,ink,1.4);disk(x,y-2,6,bark,1.4);disk(x-1,y-5,3,deep,1.7)
 }
 box(0,55,w,15,'#22385e40')
 box(0,70,w,40,'#47244822')
 return tile
}

export function pathIcons(paths){
 // Individual destination signs. Draw at native pixel sizes.
 const patterns=[
 ['  xxxxxxxx  ',' xwwwwwwwgx ',' xgxppppxgx ',' xgxwwwgxgx ','  xpppppgx  ','  xpgggpgx  ','  xpppppgx  ','  xpggppgx  ',' xxxxxxxgx  ',' xwwwwwggx  ',' xggggggx   ','  xxxxxx    '],
 ['xx xx xx xx ','xbxbbxbbxbx ','xbwwwwwwwbx ',' xbbbbbbbx  ',' xggbbbbdx  ',' xggbdbbdx  ',' xbbbdggdx  ',' xbbbdggdx  ',' xbbxxbbdx  ',' xbxggxbdx  ','xxbxggxbxxx ','xdddddddddx '],
 ['    xxxx    ','   xwwwwxx  ','    xbbwwxx ','     xggxwx ','    xgogxbx ','   xgox xbx ','  xgox   xx ',' xgox  x    ','xgox  xcx   ','xox  xcccx  ','xx   xbbbx  ','      xxx   '],
 ['     xx  xx ','    xrrxxgx ','   xrrrrox  ','  xrrrroorx ',' xrrrooooorx','xoooooooooox',' xwppppppgx ',' xpbbpggpgx ',' xpbbpoxpgx ',' xppppoxpgx ',' xggggooggx ','  xxxxxxxx  '],
 ['            ',' xxxxx xxxx ',' xwwwgxwwwxx','xbppppxpppgx','xbpggpxpgggx','xbppppxpppgx','xbpggpxpgggx','xbppppxpppgx','xbggggxggggx','xddddddddddx',' xxxxxxxxxx ','            ']
 ]
 const palette={x:ink,b:'#9fb5ee',d:'#585b94',r:'#ff7968',g:'#ecb25c',p:'#ffdf9a',w:'#fff4da',o:'#b65643',c:'#62e5db'}
 paths.querySelectorAll('button').forEach((btn,i)=>{
   btn.querySelector('svg,b')?.remove()
   const cv=document.createElement('canvas');cv.width=cv.height=12
   const c=cv.getContext('2d')
   patterns[i].forEach((row,y)=>[...row].forEach((v,x)=>{if(palette[v]){c.fillStyle=palette[v];c.fillRect(x,y,1,1)}}))
   btn.prepend(cv)
 })
}
