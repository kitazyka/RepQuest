import test from 'node:test'
import assert from 'node:assert/strict'
import {Counter,initial,earn} from '../public/engine.js'
import {illustration} from '../public/example.js'

function set(i,soft=true,easy=false){
  const c=new Counter(i,soft,easy)
  let t=0,reps=0,last
  return {
    feed(u,frames=8,modify=()=>{}){
      for(let j=0;j<frames;j++){
        const p=u===null?null:illustration(i,u)
        if(p)modify(p,j)
        last=c.step(p,400,250,t)
        if(last.rep)reps++
        t+=70
      }
      return last
    },
    count:()=>reps
  }
}

test('Обычные отжимания не засчитываются при согнутых или невидимых ногах',()=>{
  for(const cropped of [false,true]){
    const s=set(0)
    const adjust=p=>{
      p[25]={x:.3,y:.81,visibility:cropped?0:1}
      p[27]={x:.33,y:.57,visibility:cropped?0:1}
    }
    for(const u of [0,.45,0])s.feed(u,8,adjust)
    assert.equal(s.count(),0)
  }
})
test('Сгибание коленей в середине обычного повтора сбрасывает попытку',()=>{
  for(const soft of [true,false]){
    const s=set(0,soft)
    s.feed(0);s.feed(.8)
    const status=s.feed(.8,2,p=>{p[27].y=.44})
    assert.equal(status.phase,0)
    s.feed(0)
    assert.equal(s.count(),0)
    s.feed(.8);s.feed(0)
    assert.equal(s.count(),1)
  }
})
test('Лёгкие отжимания требуют согнутых коленей',()=>{
  const s=set(0,true,true)
  for(const u of [0,.8,0])s.feed(u)
  assert.equal(s.count(),0)
  for(const u of [0,.8,0])s.feed(u,8,p=>Object.assign(p,illustration(0,u,true)))
  assert.equal(s.count(),1)
})
test('Подтягивания спиной, перестановка сторон и закрытый локоть',()=>{
  const s=set(3)
  for(const u of [0,.9,0,.9,0])s.feed(u,8,(p,j)=>{
    p[0].visibility=0
    p[13].visibility=.04
    p[24].visibility=.1
    if(u&&j<5)p[15].visibility=.05
    if(j%2)for(const id of [11,13,15,23])[p[id],p[id+1]]=[p[id+1],p[id]]
  })
  assert.equal(s.count(),2)
})
test('Движение кистей вместо подъёма тела не считается подтягиванием',()=>{
  const s=set(3)
  s.feed(0)
  s.feed(1,8,p=>{for(const id of [11,12,23,24])p[id]=illustration(3,0)[id]})
  s.feed(0)
  assert.equal(s.count(),0)
})
test('Снижение видимости и потеря кисти или стопы в нижней точке',()=>{
  for(const i of [0,1]){
    const s=set(i)
    s.feed(0)
    const status=s.feed(.65,5,p=>{
      p[i?27:15].visibility=.02
      p[i?25:13].visibility=.34
    })
    assert.equal(status.phase,2)
    s.feed(0)
    assert.equal(s.count(),1)
  }
})
test('Потеря позы на полсекунды сохраняет фазу, длительная сбрасывает',()=>{
  const s=set(1)
  s.feed(0);s.feed(.6)
  assert.equal(s.feed(null,7).tracking,false)
  s.feed(0)
  assert.equal(s.count(),1)
  s.feed(.6);s.feed(null,12);s.feed(0)
  assert.equal(s.count(),1)
})
test('Мягкий режим допускает меньшую амплитуду, строгий её отсекает',()=>{
  for(const i of [0,1]){
    for(const soft of [true,false]){
      const s=set(i,soft)
      s.feed(0);s.feed(i ? .52 : .4);s.feed(0)
      assert.equal(s.count(),soft?1:0)
      s.feed(.9);s.feed(0)
      assert.equal(s.count(),soft?2:1)
    }
  }
})
test('Вид спереди, угол колена в проекции почти не меняется',()=>{
  const s=set(1)
  s.feed(0)
  s.feed(1,8,p=>{p[23].x=p[25].x=p[27].x=.525;p[25].y=.71})
  s.feed(0)
  assert.equal(s.count(),1)
})
test('Две откалиброванные стороны, перекрыта только ближняя',()=>{
  const s=set(1)
  const both=p=>{for(const id of [11,23,25,27])p[id+1]={...p[id],x:p[id].x+.1}}
  s.feed(0,8,both)
  s.feed(1,8,p=>{both(p);p[25].visibility=0})
  s.feed(0,8,both)
  assert.equal(s.count(),1)
})
test('Ни тряска, ни краткий скачок, ни движение одной кисти не дают награды',()=>{
  for(const i of [0,1]){
    const s=set(i)
    s.feed(0)
    s.feed(0,40,(p,j)=>p.forEach((v,k)=>{v.y+=.016*Math.sin(k+j)}))
    s.feed(1,1);s.feed(0)
    s.feed(0,8,p=>p.forEach(v=>{v.y+=.14}))
    s.feed(0);s.feed(0,8,p=>{p[15].x-=.14;p[15].y-=.16});s.feed(0)
    assert.equal(s.count(),0)
  }
})
test('Несогласованные стороны в неподвижной позе не создают повторы',()=>{
  const s=set(1)
  const fixed=p=>{
    const standing=illustration(1,0)
    for(const id of [11,23,25,27])p[id+1]=standing[id]
  }
  s.feed(0,8,fixed);s.feed(1,40,fixed);s.feed(0,8,fixed)
  assert.equal(s.count(),0)
})
for(let i=0;i<4;i++)test('Три плавных цикла с шумом при разных частотах кадров · '+i,()=>{
  for(const dt of [50,100,170,220]){
    const c=new Counter(i)
    let n=0
    for(let t=0;t<9000;t+=dt){
      const u=(1-Math.cos(Math.PI*Math.max(0,1-Math.abs(1500-t%3000)/1060)))/2
      const points=illustration(i,u)
      points.forEach((v,k)=>{v.x+=.004*Math.sin(t+k);v.y+=.006*Math.cos(t-k)})
      if(c.step(points,400,250,t).rep)n++
    }
    assert.equal(n,3,'interval '+dt)
  }
})
test('История гостя хранит больше 50 подходов',()=>{
  const p=initial()
  for(let j=1;j<=75;j++)earn(p,1,j)
  assert.equal(p.history.length,75)
  assert.equal(p.history.at(-1).session,1)
})
test('Локоть перекрыт внизу, видны сгибание до перекрытия и движение корпуса',()=>{
  for(const observed of [false,true]){
    const s=set(0)
    s.feed(0)
    if(observed)s.feed(.22,3)
    s.feed(.6,4,p=>p[13].visibility=0)
    s.feed(0)
    assert.equal(s.count(),observed?1:0)
  }
})

test('Свободная одежда · смещение колена при прямой линии корпуса на обеих сторонах',()=>{
  for(const soft of [true,false])for(const side of [0,1]){
    const s=set(0,soft)
    for(const u of [0,.5,1,.5,0,.7,0])s.feed(u,8,(p,j)=>{
      p[25].y+=(23+Math.sin(j)*1.5)/250
      if(side)for(const id of [11,13,15,23,25,27]){
        p[id+1]={...p[id],x:1-p[id].x};p[id].visibility=0
      }
    })
    assert.equal(s.count(),soft?2:0)
  }
})
test('Короткий скачок только колена не сбрасывает повтор, устойчивый сгиб сбрасывает',()=>{
  for(const frames of [3,7]){
    const s=set(0)
    s.feed(0);s.feed(.75)
    s.feed(.75,frames,p=>p[25].y+=.17)
    s.feed(0)
    assert.equal(s.count(),frames===3?1:0)
  }
})
test('Краткая потеря колена при стабильной стопе допускает спуск, но не старт и не зачёт',()=>{
  const s=set(0),hide=p=>{p[25].visibility=0}
  assert.equal(s.feed(0,8,hide).phase,0)
  s.feed(0)
  assert.equal(s.feed(.65,4,hide).phase,2)
  s.feed(0,2,hide);assert.equal(s.count(),0)
  s.feed(0);assert.equal(s.count(),1)
  s.feed(.65,18,hide);s.feed(0)
  assert.equal(s.count(),1)
})
test('Мягкий режим видит частично закрытый таз, но не принимает укороченную опору на колени',()=>{
  const s=set(0)
  for(const u of [0,.7,0])s.feed(u,8,p=>{p[23].visibility=.31;p[25].visibility=.27})
  assert.equal(s.count(),1)
  for(const u of [0,.8,0])s.feed(u,8,p=>Object.assign(p,illustration(0,u,true)))
  assert.equal(s.count(),1)
})
test('Согнутая вторая нога не скрывается за прямой первой',()=>{
  const s=set(0)
  for(const u of [0,.7,0])s.feed(u,8,p=>{
    const bent=illustration(0,u,true)
    for(const j of [11,23,25,27])p[j+1]={...bent[j]}
  })
  assert.equal(s.count(),0)
})
