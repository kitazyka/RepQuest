// Run from the repository root. Only a digest is passed to the database.
import {mkdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {secret} from '../public/relay.js'
import {localDB} from './local.js'

const cloud=process.argv.includes('--cloud')
const code=secret(),digest=createHash('sha256').update(code).digest('hex')
const sql="INSERT INTO invites(digest,owner,expires) VALUES ('"+digest+"',1,"+(Date.now()+86400000)+");"
mkdirSync('.local',{recursive:true})
const base='.local/'+(cloud?'cloud':'local')+'-owner'
if(cloud)writeFileSync(base+'.sql',sql)
else{
  const db=localDB('.local/mail.sqlite')
  db.prepare(sql).bind().run()
  db.close()
}
writeFileSync(base+'.txt',code.match(/.{1,5}/g).join('-')+'\n',{mode:0o600})
if(cloud)writeFileSync(base+'.html',`<!doctype html><html lang="ru"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:">
<title>RepQuest · Личный код</title>
<style>body{background:#121125;color:#faf9ff;text-align:center;font:18px/1.5 system-ui;max-width:570px;margin:6vh auto;padding:24px}b{color:#c6a9ff}code{color:#ffda8b;font-size:1.15em;overflow-wrap:anywhere;user-select:all}img{border-radius:16px;max-width:100%;height:auto}</style>
<b>REPQUEST</b><h1>Вход владельца</h1><p>Сканируйте камерой телефона и скопируйте текст. В привычной игре откройте «Друзья» и нажмите «Ввести приглашение».</p>
<div id="qr"></div><code>${code.match(/.{1,5}/g).join('-')}</code><p>Этот код только для вас. Действует 24 часа до активации. Брату выдайте отдельный код в разделе «Сервер · расход и доступ».</p>
<script src="../public/vendor/qr.js"></script><script>const q=qrcode(0,'M');q.addData('${code}');q.make();document.getElementById('qr').innerHTML=q.createImgTag(9,36,'Личный код')</script></html>`,{mode:0o600})
console.log('Одноразовое приглашение владельца на 24 часа сохранено в '+base+'.txt')
