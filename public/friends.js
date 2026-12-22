import {outpost,unpack} from './realm.js'
import {validLook,cleanLook} from './starlight.js'
import {validHouse,runes} from './estate.js'
import {progress,week} from './engine.js'
import {items} from './battle.js'

export function heroCard(p,id){
  const {stats,level}=progress(p)
  return readCard({id,land:outpost(p.realm),look:p.look,house:p.house,pet:p.pet,theme:p.theme,stations:p.stations,rune:p.rune,name:p.name,stats,level,wave:p.wave,floor:p.tower?.week===week()?p.tower.cleared:0,perks:p.perks,skin:p.skin,worn:p.worn})
}
const int=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
export function readCard(c){
  if(!c||!validLook(c.look)||!validHouse(c.house)||c.rune!=null&&!int(c.rune,runes.length-1)||!int(c.floor??0,30)||typeof c.id!=='string'||!/^[A-F0-9]{8}$/.test(c.id)||
    typeof c.name!=='string'||!c.name.trim()||c.name.length>16||
    !int(c.wave,1e6)||!c.wave||!int(c.level,1e8)||!c.level||!int(c.skin,6)||
    !Array.isArray(c.stats)||c.stats.length!==4||!c.stats.every(n=>typeof n==='number'&&int(n*4,4e8))||
    !Array.isArray(c.perks)||c.perks.length>9||!c.perks.every(n=>[0,1,3,4,5,6,7,8,9].includes(n))||
    new Set(c.perks).size!==c.perks.length)return null
  const style=c.interior||c
  if(style.pet!=null&&!int(style.pet,5)||style.theme!=null&&!int(style.theme,11)||
    style.stations!=null&&(!Array.isArray(style.stations)||style.stations.length>6||!style.stations.every(n=>int(n,5))))return null
  const worn={}
  for(const slot of ['weapon','helm','cloak','ring']){
    const id=c.worn?.[slot]??null
    if(!(id===null&&slot!=='weapon')&&(!int(id,items.length-1)||items[id].slot!==slot))return null
    worn[slot]=id
  }
  const land=unpack(c.land)
  return {id:c.id,...(land?{land:outpost(land)}:{}),look:cleanLook(c.look),interior:{pet:style.pet??null,theme:style.theme??null,stations:[...(style.stations||[])]},house:c.house?[...c.house]:null,rune:c.rune??null,floor:c.floor??0,name:c.name,level:c.level,wave:c.wave,stats:[...c.stats],skin:c.skin,perks:[...c.perks],worn}
}
export function encodeCard(card){
  const bytes=new TextEncoder().encode(JSON.stringify(readCard(card)))
  return 'RQ1-'+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
}
export function decodeCard(code){
  if(!/^RQ1-[\w-]{1,9100}$/.test(code))return null
  try{
    const bytes=Uint8Array.from(atob(code.slice(4).replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
    return readCard(JSON.parse(new TextDecoder().decode(bytes)))
  }catch{return null}
}
export function raidCoins(p,mode,outcome,day){
  if(mode!=='raid'||outcome!=='won'||p.raidDay===day)return 0
  p.raidDay=day
  p.coins+=25
  return 25
}
export function roomKey(){
  return Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('')
}

// Only open a signalling connection after the player selects online play.
export function room(code,host,onReady,onMessage,onEnd){
  let peer,link,ended=false,connected=false,timer,heartbeat,last
  const id='rq15-'+code
  function stop(){
    if(ended)return
    ended=true
    clearTimeout(timer);clearInterval(heartbeat)
    link?.close()
    peer?.destroy()
  }
  function fail(err){
    if(ended)return
    stop()
    onEnd(err?.type||'peer')
  }
  function send(data){
    if(ended||!link?.open)return false
    try{link.send(JSON.stringify(data));return true}
    catch{fail();return false}
  }
  function attach(c){
    if(link||ended){c.close();return}
    link=c
    clearTimeout(timer);timer=setTimeout(fail,32000)
    c.on('open',()=>{
      if(ended)return
      connected=true
      clearTimeout(timer)
      last=Date.now()
      heartbeat=setInterval(()=>{
        if(Date.now()-last>45000)fail()
        else send({type:'ping'})
      },6000)
      if(!host)onReady()
    })
    c.on('data',payload=>{
      if(ended||typeof payload!=='string'||payload.length>6800)return fail()
      let msg
      try{msg=JSON.parse(payload)}catch{return fail()}
      if(!msg||typeof msg.type!=='string')return fail()
      last=Date.now()
      if(msg.type!=='ping')onMessage(msg)
    })
    c.on('close',fail)
    c.on('error',fail)
  }
  timer=setTimeout(fail,32000)
  try{
    peer=new Peer(host?id:'guest-'+roomKey()+roomKey(),{secure:true})
    peer.on('open',()=>{
      if(ended)return
      if(host){
        clearTimeout(timer)
        timer=setTimeout(fail,300000)
        onReady()
      }else attach(peer.connect(id,{reliable:true,serialization:'json'}))
    })
    peer.on('connection',c=>host?attach(c):c.close())
    peer.on('error',e=>{if(!connected)fail(e)})
    peer.on('disconnected',()=>{if(!connected)fail()})
  }catch{queueMicrotask(fail)}
  return {send,stop}
}
