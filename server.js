import http from 'node:http'
import https from 'node:https'
import {mkdirSync,readFileSync,createReadStream,statSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {networkInterfaces} from 'node:os'
import {randomBytes} from 'node:crypto'

import {handle as mail} from './mail/worker/index.js'
import {localDB} from './mail/local.js'

let mailbox
const root=fileURLToPath(new URL('./public/',import.meta.url))
const types={html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',wasm:'application/wasm',ttf:'font/ttf',svg:'image/svg+xml',png:'image/png',webmanifest:'application/manifest+json'}
const addresses=()=>Object.values(networkInterfaces()).flat().filter(i=>i.family==='IPv4'&&!i.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address)).map(i=>i.address)
const rooms=new Map()
const token=()=>randomBytes(18).toString('hex')
const expire=()=>{ for(const [id,r] of rooms) if(Date.now()>r.until) rooms.delete(id) }
setInterval(expire,30000).unref()
const lan=process.argv.includes('--lan')
const port=Number(process.env.PORT||4173)
const secure=port+1

export async function serve(req,res){
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Permissions-Policy','camera=(self), microphone=()')
  res.setHeader('Referrer-Policy','no-referrer')
  res.setHeader('Cache-Control','no-store')
  const respond=(data,status=200)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  try{
    const path=new URL(req.url,'http://localhost').pathname
    if(path==='/v1/mail'){
      const origin=(req.socket.encrypted?'https://':'http://')+req.headers.host
      if(req.method!=='POST'||req.headers.origin!==origin)return respond({},403)
      if(!mailbox){
        mkdirSync(new URL('./.local/',import.meta.url),{recursive:true})
        mailbox=localDB(fileURLToPath(new URL('./.local/mail.sqlite',import.meta.url)))
      }
      const request=new Request(origin+path,{method:req.method,headers:req.headers,body:req,duplex:'half'})
      const response=await mail(request,mailbox,origin)
      return respond(await response.json(),response.status)
    }
    if(path==='/pair'){
      if(req.method!=='POST'||req.headers['content-type']!=='application/json')return respond({},403)
      if(req.headers.origin&&new URL(req.headers.origin).host!==req.headers.host)return respond({},403)
      let raw=''
      for await(const b of req){raw+=b;if(raw.length>16000)return respond({},413)}
      const {action,id,key,data}=JSON.parse(raw)
      expire()
      if(action==='new'){
        if(rooms.size>=128)return respond({},429)
        const id=token(),key=token()
        rooms.set(id,{viewer:key,until:Date.now()+300000})
        return respond({id,key,hosts:lan&&!req.socket.encrypted?addresses().map(ip=>'https://'+ip+':'+secure):[]})
      }
      const room=rooms.get(id)
      if(!room)return respond({},410)
      if(action==='join'&&!room.writer){
        room.writer=token()
        room.until=Date.now()+30000
        return respond({key:room.writer})
      }
      if(!key||![room.viewer,room.writer].includes(key))return respond({},403)
      if(action==='close'){rooms.delete(id);return respond({})}
      if(action==='view'&&key===room.viewer)return respond({data:room.data})
      if(action==='send'&&key===room.writer){
        room.data=data
        room.until=Date.now()+30000
        return respond({})
      }
      return respond({},403)
    }
    const file=path==='/'?'index.html':path.slice(1)
    if(!/^[a-zA-Z0-9_][a-zA-Z0-9_.\/-]*$/.test(file)||file.includes('..')||!existsSync(root+file)||!statSync(root+file).isFile())return respond({},404)
    const ext=file.split('.').pop()
    res.setHeader('Content-Type',(types[ext]||'application/octet-stream')+(['html','css','js','mjs'].includes(ext)?'; charset=utf-8':''))
    res.setHeader('Content-Length',statSync(root+file).size)
    if(file.startsWith('vendor/')||file.startsWith('fonts/'))res.setHeader('Cache-Control','public,max-age=86400')
    createReadStream(root+file).pipe(res)
  }catch{respond({},400)}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  http.createServer(serve).listen(port,'127.0.0.1',()=>console.log('RepQuest  http://127.0.0.1:'+port))
  if(lan){
    const pfx=readFileSync('.local/lan.pfx')
    for(const ip of addresses())https.createServer({pfx,passphrase:''},serve).listen(secure,ip,()=>console.log('Phone  https://'+ip+':'+secure))
  }
}
