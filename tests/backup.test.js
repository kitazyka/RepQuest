import test from 'node:test'
import assert from 'node:assert/strict'
import {seal,unseal} from '../public/backup.js'
import {initial,earn} from '../public/engine.js'
import {secret} from '../public/relay.js'
import {newJob} from '../public/estate.js'

test('Копия героя сохраняет историю, шахту и монеты. Повреждение и чужой код отклоняются',async()=>{
  const profile=initial(),code=secret()
  earn(profile,1,Date.now())
  profile.coins=111
  newJob(profile)
  const data={profile,guestId:'0123ABCD'}
  const file=await seal(data,code)
  assert.ok(!new TextDecoder().decode(file).includes(profile.name))
  assert.deepEqual(await unseal(file,code),data)
  await assert.rejects(unseal(file,secret()))
  file[31]^=4
  await assert.rejects(unseal(file,code))
  profile.history[0].count='<script>'
  await assert.rejects(seal(data,code))
})
