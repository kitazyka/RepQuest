import test from 'node:test'
import assert from 'node:assert/strict'
import {generation,beds,at,assign,hireHand,fortify,workforce,loc,keep} from '../public/frontier.js'
import {finishJobs,blueprint} from '../public/masonry.js'
import {postAt,postGuard,roadPost,step,siege,defenses,realm,effort,validRealm,change,resolve,outpost,unpack} from '../public/realm.js'
import {recruitClass,dispatch,fieldOrder,recall,train,setCamp,deploy} from '../public/settlement.js'

test('Герой и нанятые защитники держат назначенные позиции в бою, повторе и карточке друга',()=>{
  const r=realm({},100)
  assert.equal(postAt(r,0),keep)
  const first=roadPost(r)
  assert.ok(siege(r).paths[0].includes(first))
  assert.ok(!postGuard(r,1,first))
  assert.ok(postGuard(r,0,first))
  r.crew=15
  assert.ok(!postGuard(r,1,first))
  for(let id=1;id<=3;id++)assert.ok(postGuard(r,id,roadPost(r)))
  assert.ok(!postGuard(r,4,roadPost(r)))
  assert.ok(!postGuard(r,0,6))
  const saved=r.posts.slice()
  resolve(r,0,200,true)
  assert.ok(postGuard(r,0,keep))
  assert.ok(validRealm(r))
  for(const plan of [r.report,unpack(outpost(r.report))]){
    assert.deepEqual(plan.posts,saved)
    const units=defenses(plan)
    for(const [id,person] of [5,1,2,3].entries())assert.equal(units.find(u=>u.person===person).i,saved[id])
  }
  const bad=outpost(r)
  bad[10][2][0]=-1
  assert.equal(unpack(bad),undefined)
  assert.equal(postAt(r,0),keep)
})
test('Позиции на стене разрешены, во рву и на стройке запрещены',()=>{
  const r=realm({},100),i=at(26,18)
  r.heights[i]=-1
  assert.ok(!postGuard(r,0,i))
  r.heights[i]=0
  assert.ok(change(r,i,0,100))
  assert.ok(!postGuard(r,0,i))
  finishJobs(r,50000)
  assert.ok(!postGuard(r,0,i))
  r.map[i]=49
  assert.ok(postGuard(r,0,i))
  assert.ok(defenses(r).find(u=>u.person===5).range>1.8)
})

test('Рабочий приносит груз только после возвращения. Рейсы заканчиваются без занятий',()=>{
  const p={},r=realm(p,0)
  const forest=at(26,15)
  assert.ok(fieldOrder(r,0,forest))
  assert.ok(!fieldOrder(r,1,forest))
  assert.equal(dispatch(r,100),1)
  assert.ok(!change(r,forest,0,105))
  const due=r.queue[0].end
  finishJobs(r,due-1)
  assert.equal(r.wood,8)
  const loaded=JSON.parse(JSON.stringify(r))
  assert.ok(validRealm(loaded))
  finishJobs(loaded,due)
  assert.equal(loaded.wood,13)
  finishJobs(loaded,100000)
  assert.equal(loaded.wood,23)
  assert.equal(loaded.shifts,0)
  assert.equal(loaded.queue.length,0)
  effort({realm:loaded},100001)
  assert.equal(loaded.queue.length,1)
  assert.equal(loaded.shifts,0)
  recall(loaded,0);assign(loaded,0,0,40)
  assert.equal(loaded.shifts,1)
  finishJobs(loaded,200000)
  assert.equal(loaded.wood,24)
})
test('Маршруты добычи не занимают рабочего одновременно со стройкой',()=>{
  const r=realm({},0)
  assert.ok(fieldOrder(r,0,at(27,16)))
  assert.ok(fieldOrder(r,1,at(20,17)))
  dispatch(r,100)
  assert.ok(change(r,at(28,21),0,100))
  const job=r.queue.find(v=>v.tool!== 'haul')
  assert.ok(job.start>=r.queue.find(v=>v.hand===job.hand&&v.tool==='haul').end)
  finishJobs(r,50000)
  assert.equal(r.map[at(28,21)],1)
  assert.ok(r.stone>=4&&r.coal>=2)
  assert.ok(validRealm(r))
})
test('Свободное размещение лагеря и нескольких стрелков на одном участке. Учёт времени осады',()=>{
  const r=realm({},0),p={x:26.4,y:19.1}
  r.stone=10;r.wood=48;r.coal=6
  assert.ok(!setCamp(r,{x:24,y:18},-1,1))
  assert.ok(setCamp(r,p,-1,1))
  assert.ok(!setCamp(r,{x:26.7,y:19.1},-1,2))
  for(const x of [26,27])assert.ok(!change(r,at(x,19),5,12))
  assert.ok(!train(r,0,12000))
  assert.ok(train(r,0,12001))
  assert.ok(!train(r,0,12002))
  assert.ok(!deploy(r,0,{x:21.7,y:18},30000))
  resolve(r,0,29900,true)
  assert.equal(r.report.bows.length,0)
  assert.ok(train(r,0,30001))
  const i=at(22,18)
  assert.ok(blueprint(r,i,i,'wall',31000))
  finishJobs(r,48001)
  assert.ok(deploy(r,0,{x:21.7,y:18},48001))
  assert.ok(!deploy(r,1,{x:21.9,y:18},48001))
  assert.ok(deploy(r,1,{x:22.3,y:18},48001))
  assert.ok(!deploy(r,1,{x:24,y:18},48001))
  resolve(r,0,48002,true)
  const team=defenses(r.report).filter(u=>u.person===7)
  assert.deepEqual(team.map(u=>u.x),[21.7,22.3])
  assert.ok(team.every(u=>u.i===i&&u.range>2))
  assert.ok(validRealm(r))
  const friend=unpack(outpost(r))
  assert.equal(friend.camps[0].x,p.x)
  assert.equal(friend.bows[1].x,22.3)
  assert.equal(friend.shifts,undefined)
  r.bows[0].x=100
  assert.ok(!validRealm(r))
})
test('Позиция башни между центрами участков сохраняется для боя и посещения друга',()=>{
  const r=realm({},0)
  r.wood=30
  const i=at(27,19)
  assert.ok(change(r,i,0,1,{x:27.4,y:18.8}))
  assert.ok(!change(r,at(28,19),0,2,{x:27.6,y:18.8}))
  finishJobs(r,50000)
  for(const plan of [r,unpack(outpost(r))]){
    const tower=defenses(plan).find(u=>u.i===i)
    assert.equal(tower.x,27.4)
    assert.equal(tower.y,18.8)
  }
  assert.ok(change(r,i,-1,50001))
  assert.equal(r.pins[i],undefined)
  assert.ok(validRealm(r))
})
test('Переезд острова 2.8 с лагерем, лучником и незавершённым рейсом',()=>{
  const p={},r=realm(p,0)
  assert.ok(fieldOrder(r,0,at(26,15)))
  dispatch(r,1)
  r.map.length=r.heights.length=825
  r.camps=[{x:17.2,y:14.5,ready:1}]
  r.bows=[{x:14.2,y:12,camp:0,ready:1}]
  delete r.hired
  assert.ok(validRealm(r))
  const card=outpost(r)
  assert.equal(card[0].length,820)
  const friend=unpack(card)
  realm(p);realm(p)
  assert.deepEqual(loc(keep),[24,18])
  assert.equal(r.map.length,1813)
  assert.equal(r.camps[0].x,25.2)
  assert.equal(r.bows[0].y,18)
  assert.equal(friend.bows[0].x,r.bows[0].x)
  assert.equal(friend.camps[0].y,r.camps[0].y)
  finishJobs(r,50000)
  assert.equal(r.wood,23)
  assert.ok(validRealm(r))
})
test('Найм и укрепления суммируются, рабочие сохраняются на карте и в отчёте',()=>{
  const r=realm({},0)
  assert.ok(hireHand(r))
  assert.equal(r.wood,0)
  assert.ok(!hireHand(r))
  r.wood=100;r.stone=100
  assert.ok(fortify(r)&&fortify(r))
  assert.ok(hireHand(r)&&hireHand(r)&&hireHand(r))
  assert.ok(fortify(r)&&fortify(r))
  assert.equal(workforce(r),8)
  const before=r.wood
  assert.ok(!hireHand(r))
  assert.equal(r.wood,before)
  assert.equal(r.orders.length,8)
  assert.ok(fieldOrder(r,7,at(27,16)))
  dispatch(r,1)
  resolve(r,0,50000,true)
  assert.equal(r.report.orders.length,8)
  const card=outpost(r)
  assert.ok(JSON.stringify(card).length<500)
  assert.deepEqual(unpack(card).orders,r.orders)
  assert.ok(validRealm(r))
  card[0]='~zzA'.repeat(5)
  assert.equal(unpack(card),undefined)
})
test('Один новый житель в замке, дальнейший рост требует жилья и ускоряется занятиями',()=>{
  const p={},r=realm(p,1000)
  r.wood=50;r.shifts=0
  effort(p,1100)
  assert.equal(r.nextBirth,1000+generation-600000)
  finishJobs(r,r.nextBirth-1)
  assert.equal(r.born,0)
  finishJobs(r,2*generation)
  assert.equal(r.born,1)
  assert.equal(r.nextBirth,0)
  assert.equal(r.orders.at(-1)[0],7)
  const i=at(26,20)
  assert.ok(change(r,i,20,2*generation))
  const due=r.queue.at(-1).end
  finishJobs(r,due-1)
  assert.equal(beds(r),1)
  finishJobs(r,due)
  assert.equal(beds(r),2)
  assert.equal(r.nextBirth,due+generation)
  finishJobs(r,due+2*generation)
  assert.equal(r.born,2)
  assert.ok(!change(r,i,-1,due+2*generation))
  assert.ok(validRealm(r))
  assert.deepEqual(unpack(outpost(r)).orders,r.orders)
})
test('Автономные жители делят ресурсы и не тратят лишние рейсы',()=>{
  const r=realm({},1)
  r.wood=0;r.orders=[[7,40],[7,39]]
  assert.equal(dispatch(r,5),2)
  assert.notEqual(r.queue[0].i,r.queue[1].i)
  assert.ok(validRealm(r))
  finishJobs(r,99999)
  assert.deepEqual([r.wood,r.stone,r.coal,r.shifts],[5,4,2,0])
  finishJobs(r,999999)
  assert.equal(r.queue.length,0)
})
test('Казарма строится рабочим. Автонабор оплачивает три последовательных обучения и останавливается',()=>{
  const r=realm({},1)
  r.wood=100;r.stone=60;r.coal=20
  assert.ok(setCamp(r,{x:26.3,y:20},-1,5,1))
  assert.equal(r.queue[0].tool,'camp')
  assert.ok(recruitClass(r,0,6))
  assert.ok(validRealm(r))
  finishJobs(r,12004)
  assert.equal(r.bows.length,0)
  finishJobs(r,12005)
  assert.equal(r.bows.length,1)
  assert.equal(r.bows[0].ready,30005)
  finishJobs(r,90000)
  assert.deepEqual(r.bows.map(b=>b.ready),[30005,48005,66005])
  assert.equal(r.wood,72);assert.equal(r.coal,14)
  assert.ok(!r.camps[0].auto)
  const card=unpack(outpost(r))
  assert.equal(card.camps[0].type,1)
  assert.equal(card.bows.length,3)
  assert.ok(validRealm(r))
})
test('Ожидание угля не засчитывается в обучение, даже если игрок вернулся поздно',()=>{
  const r=realm({},1)
  r.camps=[{x:26,y:20,type:1,ready:0}]
  r.coal=0;r.wood=50
  assert.ok(recruitClass(r,0,10))
  assert.ok(r.camps[0].waiting)
  r.coal=6
  finishJobs(r,90000)
  assert.equal(r.camps[0].waiting,false)
  assert.deepEqual(r.bows.map(b=>b.ready),[108000])
  finishJobs(r,150000)
  assert.deepEqual(r.bows.map(b=>b.ready),[108000,126000,144000])
})
test('Мечник бьёт троих, щитоносец останавливает двоих и тратит запас щита',()=>{
  for(const type of [1,2]){
    const r=realm({},0)
    const path=siege(r).paths[0],idx=path.length-5,[x,y]=loc(path[idx])
    r.camps=[{type,x:26,y:20,ready:0}]
    r.bows=[{camp:0,x,y,ready:0}]
    const f=siege(r)
    f.units=f.units.filter(u=>u.person===7+type)
    for(const m of f.enemies)Object.assign(m,{x,y,d:idx,at:0,hp:500,max:500,speed:.1})
    step(f)
    if(type===1)assert.equal(f.enemies.filter(m=>m.hp<500).length,3)
    else{
      assert.equal(f.enemies.filter(m=>m.d===idx).length,2)
      assert.equal(f.shields[0].guard,46)
      for(let j=0;j<25;j++)step(f)
      assert.equal(f.shields[0].guard,0)
      assert.ok(f.enemies.every(m=>m.d>idx))
    }
  }
})
