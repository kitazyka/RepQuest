import {charge} from './starlight.js'
import {teamFight,teamStep} from './battle.js'

export const floors=[
  ['Врата эха','Привратник','Второй удар после печати бьёт обоих.',65,8,12,1],
  ['Подземная река','Ледяной змей','После печати змей бьёт издалека.',105,11,16,1],
  ['Звонница','Глухой звонарь','После печати каждый удар задевает обоих.',150,14,20,2],
  ['Кузня цепей','Стальной палач','После печати палач наносит на 50% больше урона.',215,18,24,2],
  ['Чёрный трон','Король без тени','Последняя печать ускоряет атаки короля в полтора раза.',300,23,35,3]
]
export const gifts=[
  ['Бастион','Щит на 60% от максимума HP'],
  ['Натиск','Урон атак +60%'],
  ['Искра','Лечение на 75% HP или воскрешение']
]
// One UTC boundary, including partners who play in different time zones.
export const season=(time=Date.now())=>Math.floor((time+3*86400000)/604800000)
const validFloor=n=>Number.isInteger(n)&&n>=0&&n<=floors.length
export function validDungeon(d){
  return d===undefined||!!d&&Number.isSafeInteger(d.season)&&validFloor(d.paid)&&
    !!d.pairs&&typeof d.pairs==='object'&&!Array.isArray(d.pairs)&&
    Object.entries(d.pairs).every(([id,n])=>/^[A-F0-9]{8}$/.test(id)&&validFloor(n)&&n<=d.paid)
}
export function record(p,cycle=season()){
  return p.dungeon?.season===cycle?p.dungeon:{season:cycle,paid:0,pairs:{}}
}
export function checkpoint(p,id,cycle=season()){
  return record(p,cycle).pairs[id]??0
}
export function reward(floor){
  const [,,,,,coins,plans]=floors[floor-1]
  return {coins,plans,chests:floor===floors.length?1:0}
}
function settle(p,friend,cycle,floor){
  const d=record(p,cycle)
  if(floor>(d.pairs[friend]??0)+1)return
  d.pairs[friend]=Math.max(d.pairs[friend]??0,floor)
  p.dungeon=d
  if(d.paid>=floor)return null
  const r=reward(floor)
  d.paid=floor
  charge(p,'vault')
  p.coins+=r.coins;p.plans+=r.plans;p.chests+=r.chests
  return r
}
function fight(cards,floor){
  const f=teamFight(cards,'raid'),boss=f.mobs[0]
  const [,name,,health,power]=floors[floor-1]
  f.vault=floor;f.wave=floor;f.zone=(floor-1)%3
  // Scale by the less advanced player's campaign, with a ceiling for veteran pairs.
  const scale=Math.min(3,(Math.min(...cards.map(c=>c.wave))-1)/12)
  boss.name=name;boss.vault=floor
  boss.hp=boss.max=Math.ceil(health*(1+scale))
  boss.power=Math.ceil(power*(1+scale*.4))
  f.half=1
  return f
}
function blessing(f,choices){
  const b=f.mobs[0]
  f.half=2;f.outcome='running'
  b.hp=b.max;b.hits=0;b.cool=1.2;b.hit=0;b.frost=0
  b.awake=true
  if(f.vault===2)b.range=110
  if(f.vault===4)b.power=Math.ceil(b.power*1.5)
  f.players.forEach((v,i)=>{
    const choice=choices[1-i]
    if(choice===0)v.shield=(v.shield||0)+Math.ceil(v.max*.6)
    if(choice===1)v.stats.damage=Math.ceil(v.stats.damage*1.6)
    if(choice===2)v.hp=Math.min(v.max,v.hp+Math.ceil(v.max*.75))
  })
}
function signature(f){
  return [f.outcome,f.half,...f.players.map(v=>v.hp),f.mobs[0].hp,Math.round(f.elapsed*20)].join('/')
}

// Each peer advances its own fixed-step simulation. Fast clients can send one
// choice or result before the other animation catches up. Never advance on a
// remote message alone or trust a peer-supplied reward.
export class Dungeon {
  constructor(p,cards,seat,send,save){
    if(cards.length!==2||cards[0].id===cards[1].id||![0,1].includes(seat))throw Error('party')
    this.p=p;this.cards=cards;this.seat=seat;this.friend=cards[1-seat].id
    this.send=send;this.save=save;this.cycle=season()
    this.stage='sync';this.round=0
  }
  open(){
    this.send({event:'sync',cycle:this.cycle,cleared:checkpoint(this.p,this.friend,this.cycle)})
  }
  camp(floor){
    this.floor=floor;this.round++
    this.stage=floor>floors.length?'complete':'camp'
    this.ready=[false,false];this.gifts=[null,null];this.peerResult=null
  }
  receive(m){
    if(m.event==='sync'&&this.stage==='sync'){
      if(m.cycle!==this.cycle||!validFloor(m.cleared)){this.stage='expired';return}
      this.camp(1+Math.min(m.cleared,checkpoint(this.p,this.friend,this.cycle)))
      return
    }
    if(m.round!==this.round||!this.round)return
    const peer=1-this.seat
    if(m.event==='ready'&&this.stage==='camp')this.ready[peer]=true
    else if(m.event==='gift'&&['first','seal'].includes(this.stage)&&this.gifts[peer]===null&&[0,1,2].includes(m.choice))this.gifts[peer]=m.choice
    else if(m.event==='result'&&['first','second','checking'].includes(this.stage)&&typeof m.value==='string'&&m.value.length<96&&!this.peerResult)this.peerResult=m.value
    else return
    this.advance()
  }
  choose(choice){
    if(this.stage==='camp'&&!this.ready[this.seat]){
      if(!this.send({event:'ready',round:this.round}))return
      this.ready[this.seat]=true
    }else if(this.stage==='seal'&&this.gifts[this.seat]===null&&[0,1,2].includes(choice)&&(choice===2||this.f.players[1-this.seat].hp)){
      if(!this.send({event:'gift',choice,round:this.round}))return
      this.gifts[this.seat]=choice
    }else return
    this.advance()
  }
  advance(){
    if(this.stage==='closed')return
    if(season()!==this.cycle){this.stage='expired';return}
    if(this.stage==='camp'&&this.ready.every(Boolean)){
      this.f=fight(this.cards,this.floor);this.stage='first'
    }else if(this.stage==='seal'&&this.gifts.every(v=>v!==null)){
      if(this.f.players.some((v,i)=>!v.hp&&this.gifts[1-i]!==2)){this.stage='mismatch';return}
      blessing(this.f,this.gifts);this.stage='second'
    }else if(this.stage==='checking'&&this.peerResult){
      if(this.peerResult!==signature(this.f)){this.stage='mismatch';return}
      const won=this.f.outcome==='won'
      const prize=won?settle(this.p,this.friend,this.cycle,this.floor):null
      if(won&&prize===undefined){this.stage='mismatch';return}
      this.last={won,prize,floor:this.floor}
      this.camp(this.floor+Number(won))
      if(won)this.save()
    }
  }
  tick(){
    if(this.stage!=='first'&&this.stage!=='second')return
    teamStep(this.f)
    if(this.f.outcome==='running')return
    if(this.stage==='first'&&this.f.outcome==='won'){
      this.f.fx=[]
      for(const player of this.f.players){player.swing=0;player.walk=false;player.hit=0}
      this.stage='seal';this.advance();return
    }
    this.stage='checking'
    if(this.send({event:'result',round:this.round,value:signature(this.f)}))this.advance()
  }
  stop(){this.stage='closed'}
}
