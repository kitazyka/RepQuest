import test from 'node:test'
import assert from 'node:assert/strict'
import {initial} from '../public/engine.js'
import {ensureGear} from '../public/battle.js'
import {daily,prepare} from '../public/campaign.js'
import {unlockHouse} from '../public/estate.js'
import {dailyUse} from '../public/market.js'
import {finishTrail} from '../public/trails.js'
import {stamp,sky} from '../public/starlight.js'
import {agenda,collectToday,releaseFeed,version} from '../public/notice.js'

function guest(){
  const p=initial()
  ensureGear(p);prepare(p)
  return p
}
test('Лента показывает три версии, начиная с текущей',()=>{
  const versions=Array.from(releaseFeed().matchAll(/<small>([^<]+)<\/small>/g),m=>m[1])
  assert.equal(versions[0],version)
  assert.equal(versions.length,3)
  assert.equal(new Set(versions).size,3)
})
test('Сводка не меняет прогресс, сбор дома пропускает наковальню и уже собранный урожай',()=>{
  const p=guest()
  assert.equal(agenda(p).ready.length,0)
  p.coins=100;unlockHouse(p);p.stations=[0,3,5]
  dailyUse(p,'plant')
  const before=structuredClone(p)
  const list=agenda(p)
  assert.deepEqual(p,before)
  assert.equal(list.ready[0][1],'Котёл')
  assert.ok(list.practice.some(([name])=>name.includes('алтаря')))
  collectToday(p,0)
  assert.equal(collectToday(p,0),'')
  assert.equal(p.potions,1);assert.equal(p.coins,before.coins);assert.equal(p.shards,0)
  assert.equal(p.interactions[3],undefined)
  p.study={day:daily(),today:5}
  assert.equal(agenda(p).ready[0][1],'Алтарь')
  collectToday(p,0);assert.equal(p.chests,1)
  p.interactions.plant='2000-01-01'
  assert.equal(agenda(p).ready[0][1],'Урожай')
})
test('Письмо, баланс и тропа доступны по одному разу, сундук остаётся в списке',()=>{
  const p=guest()
  p.story=[1];p.school={day:daily(),daily:6,wins:[6,0,0,0]}
  p.history=[{session:Date.now(),i:0,count:5}]
  finishTrail(p,stamp(new Date()))
  const start=sky(p).sparks
  assert.deepEqual(agenda(p).ready.map(r=>r[3]),[1,2,3])
  for(const id of [1,2,3]){
    assert.ok(collectToday(p,id))
    assert.equal(collectToday(p,id),'')
  }
  assert.deepEqual(agenda(p).ready.map(r=>r[2]),['claim'])
  assert.equal(p.chests,1);assert.equal(p.coins,8);assert.equal(sky(p).sparks,start+8)
})
