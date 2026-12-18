// 3 x 5 numerals with an ink outline. No fractional text on the scene canvas.
const glyphs={'0':0x7b6f,'1':0x2c97,'2':0x73e7,'3':0x73cf,'4':0x5bc9,'5':0x79cf,'6':0x79ef,'7':0x7249,'8':0x7bef,'9':0x7bcf,'+':0x05d0,'-':0x01c0,'!':0x2482,'*':0x2bea}
const tint={ward:'#ffde72',fire:'#ff793b',frost:'#5cffff',heal:'#61ff8b',bolt:'#e1a2ff',spell:'#8cf8ff',pulse:'#8cf8ff',enemy:'#ff868b',crit:'#ffb53b'}
function print(box,str,x,y,color){
  for(const border of [1,0]){
    for(let i=0;i<str.length;i++){
      const bits=glyphs[str[i]]
      for(let j=0;j<15;j++)if(bits&(1<<(14-j)))box(x+i*4+j%3-border,y+Math.floor(j/3)-border,1+2*border,1+2*border,border?'#140e2b':color)
    }
  }
}
export function impacts(c,{box,line,disk},fx,X,width){
  if(!fx.length)return
  const labels=[]
  c.save()
  for(const e of fx){
    const type=e.type,x=X(e.x),y=e.y-12,k=(.55-e.life)/.55
    const a=X(e.fromX??e.x),b=(e.fromY??e.y)-13,d=x>=a?1:-1
    const color=tint[type]||'#fff3a1',crit=type==='crit'
    const projectile=['arrow','spell','pulse'].includes(type)||type==='enemy'&&Math.abs(e.x-e.fromX)>35
    const u=projectile?(k-.24)/.76:k
    if(projectile&&k<.32){
      const f=Math.min(1,k/.24),px=a+(x-a)*f,py=b+(y-b)*f-Math.sin(Math.PI*f)*6
      for(let i=6;i>0;i--)box(px-i*3*d,py+Math.sin(i+k*32)*2,2,1,color)
      if(type==='arrow'){
        line(px-12*d,py,px,py,2,'#763946');line(px-12*d,py,px,py,1,color)
        for(const s of [-1,1])line(px-4*d,py+3*s,px,py,1,'white')
      }else{
        disk(px,py,8,color+'42');disk(px,py,4,color);disk(px,py,2,'white')
      }
    }
    if(u<0)continue
    if(u<.47){
      if(type==='bolt'){
        for(let i=0;i<3;i++){
          let px=x,py=y
          for(let j=1;j<=6;j++){
            const nx=x+Math.sin(i+3*j+Math.floor(k*18))*7+i*j,ny=y-j*10
            line(px,py,nx,ny,2,color);line(px,py,nx,ny,1,'white');px=nx;py=ny
          }
        }
      }else if(type==='slash'||crit||type==='enemy'&&!projectile){
        const radius=crit?24:18
        for(let j=0;j<=32;j++){
          const phi=j/32+u*2.9
          if(phi>1.45)break
          const angle=phi*2.1-1.85
          const r=radius-3*Math.cos(angle)
          const px=x+d*(r*Math.cos(angle)-radius+8),py=y+r*Math.sin(angle)
          box(px,py,crit?5:3,2,color)
          box(px-d*2,py,j<21?2:1,2,'white')
        }
      }
      const len=Math.max(1,Math.floor((1-u/.47)*(crit?13:8)))
      box(x-len,y,len*2+1,1,'white');box(x,y-len,len>5?2:1,len*2+1,'white')
      if(u<.16)disk(x,y,4,'#ffffdf')
    }
    if(e.killed||u<.68){
      const n=e.killed?18:crit?12:7
      for(let i=0;i<n;i++){
        const r=(e.killed?30:19)*Math.sqrt(u)*(.65+.16*(i%3))
        const px=x+Math.cos(i*2.4)*r,py=y+Math.sin(i*2.4)*r+(e.killed?18*u*u-8*u:0)
        const size=u<.3||e.killed&&u<.7?2:1
        box(px,py,size,size,i%3?color:'white')
        if(type==='heal'||type==='frost')box(px-1,py+1,4,1,color)
      }
    }
    const label=type==='frost'?'*':(type==='heal'?'+':type==='ward'?'*':'-')+Math.round(e.damage)+(crit?'!':'')
    const left=Math.round(Math.max(2,Math.min(width-label.length*4-2,x-label.length*2)))
    let top=Math.round(y-17-13*Math.sin(u*2.2))
    while(labels.some(l=>Math.abs(l.top-top)<8&&Math.abs(l.left-left)<23))top-=8
    labels.push({left,top:Math.max(2,top),label,color,alpha:Math.min(1,e.life*10)})
  }
  for(const {left,top,label,color,alpha} of labels){
    c.globalAlpha=alpha
    print(box,label,left,top,color)
  }
  c.restore()
}
