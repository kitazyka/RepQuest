import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {heroes,classOf} from '../public/pixelcast.js'
import {encounter,power,region} from '../public/runway.js'

const guest={stats:[0,0,0,0],xp:0}
test('An existing guest defaults to a knight, with the same power in every outfit',()=>{
  for(const hero of [undefined,null,-1,heroes.length,'1'])assert.equal(classOf({...guest,hero}),0)
  for(const hero of heroes.keys()){
    const p={...guest,hero}
    assert.equal(classOf(p),hero)
    assert.equal(power(p),power(guest))
  }
})

test('Hits line up with the melee swing or projectile arrival',()=>{
  for(const [hero,contact] of [[0,.52],[1,.81],[2,.81]]){
    const p={...guest,hero},t=2.2+contact*.7
    const before=encounter(t-.001,p),after=encounter(t+.001,p)
    assert.equal(before.hp,before.max)
    assert.equal(after.hp,before.max-before.damage)
    assert.equal(before.foe-before.x<50,hero===0)
    assert.equal(after.run,false)
  }
})

test('Each foe falls, running resumes and scenery stays continuous across rounds',()=>{
  for(const hero of heroes.keys())for(const xp of [0,300,600,900,1200])for(const strength of [0,10,1000]){
    const p={xp,hero,stats:[strength,0,0,0]}
    for(let i=0;i<5;i++){
      const start=i*5.5,end=start+5.5
      const first=encounter(start,p),last=encounter(end-.0001,p)
      assert.equal(first.kind,(i+region(p))%4)
      assert.equal(first.hp,first.max)
      assert.equal(last.hp,0)
      assert.equal(last.run,true)
      assert.ok(Math.abs(last.pos-encounter(end,p).pos)<.01)
      let prev=first
      for(let j=1;j<55;j++){
        const s=encounter(start+j/10,p)
        assert.ok(s.hp<=prev.hp&&s.hp>=0)
        assert.ok(s.pos>=prev.pos)
        prev=s
      }
    }
  }
})

test('The installed app retains its identity and every declared icon is available offline',()=>{
  const read=f=>readFileSync(new URL('../public/'+f,import.meta.url))
  const manifest=JSON.parse(read('manifest.webmanifest'))
  const sw=read('sw.js').toString()
  assert.equal(manifest.id,'./')
  assert.equal(manifest.start_url,'./')
  assert.ok(manifest.icons.some(i=>i.purpose==='maskable'))
  const touch=read('index.html').toString().match(/apple-touch-icon" sizes="([^"]+)" href="([^"]+)"/)
  for(const {src,sizes} of [...manifest.icons,{src:touch[2],sizes:touch[1]}]){
    const png=read(src)
    assert.equal(png.readUInt32BE(),0x89504e47)
    assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),sizes)
    assert.ok(sw.includes("'"+src+"'"))
  }
})
