import {Counter} from './engine.js'
const edges=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28]]
let detector
async function load(){
  const {FilesetResolver,PoseLandmarker}=await import('./vendor/vision_bundle.mjs')
  const wasm=await FilesetResolver.forVisionTasks('./vendor/wasm')
  const options={baseOptions:{modelAssetPath:'./vendor/pose.task'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.62,minPosePresenceConfidence:.62,minTrackingConfidence:.6}
  try{return await PoseLandmarker.createFromOptions(wasm,{...options,baseOptions:{...options.baseOptions,delegate:'GPU'}})}
  catch{return PoseLandmarker.createFromOptions(wasm,options)}
}
const video=document.querySelector('video'),canvas=document.querySelector('#bones'),c=canvas.getContext('2d')
function draw(points,ready){
  const w=video.videoWidth,h=video.videoHeight
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  c.clearRect(0,0,w,h)
  if(!points)return
  c.strokeStyle=ready?'#52f0b5':'#ffd05b';c.lineWidth=Math.max(3,w/195)
  c.fillStyle='white'
  for(const [a,b] of edges){
    const p=points[a],q=points[b]
    if(Math.min(p.visibility,q.visibility)<.55)continue
    c.beginPath();c.moveTo(p.x*w,p.y*h);c.lineTo(q.x*w,q.y*h);c.stroke()
    for(const v of [p,q]){
      c.beginPath();c.arc(v.x*w,v.y*h,c.lineWidth,0,Math.PI*2);c.fill()
    }
  }
}
let generation=0,lock
export function stopCamera(){
  generation++
  video.srcObject?.getTracks().forEach(t=>t.stop())
  video.srcObject=null
  c.clearRect(0,0,canvas.width,canvas.height)
  lock?.release().catch(()=>{})
  lock=null
}
export async function startCamera(index,facing,report){
  stopCamera()
  const run=generation
  const counter=new Counter(index)
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){
    report('Камера недоступна',false,'Откройте игру по доверенному HTTPS или на этом компьютере через localhost. Проверьте поддержку камеры браузером.')
    return
  }
  video.parentElement.classList.toggle('mirror',facing==='user')
  const fail=(msg)=>{
    if(generation!==run)return
    stopCamera()
    report('Камера остановлена',false,msg)
  }
  report('Разрешите доступ к камере')
  try{
    const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:960},height:{ideal:720}},audio:false})
    if(generation!==run){stream.getTracks().forEach(t=>t.stop());return}
    video.srcObject=stream
    stream.getVideoTracks()[0].onended=()=>fail('Видеопоток прерван. Запустите подход заново.')
    await video.play()
  }catch(e){
    fail(e.name==='NotAllowedError'?'Разрешите доступ к камере в настройках сайта и снова начните подход.':'Не удалось включить камеру. Проверьте подключение и закройте другие приложения, использующие камеру.')
    return
  }
  if(generation!==run)return
  navigator.wakeLock?.request('screen').then(l=>{if(generation===run)lock=l;else l.release()}).catch(()=>{})
  report('Загрузка распознавания…')
  let model
  try{
    detector??=load()
    model=await detector
  }catch(e){
    detector=null;console.error(e);fail('Не загрузилась модель позы. Проверьте соединение с сервером игры и повторите попытку.');return
  }
  let lastFrame=-1,lastTime=0
  function loop(){
    if(generation!==run)return
    const t=performance.now()
    if(video.readyState>=2&&lastFrame!==video.currentTime&&t-lastTime>=52){
      lastFrame=video.currentTime;lastTime=t
      try{
        const points=model.detectForVideo(video,t).landmarks[0]
        const {hint,rep,phase}=counter.step(points,video.videoWidth,video.videoHeight,t)
        draw(points,phase!==0)
        report(hint,rep)
      }catch(e){console.error(e);fail('Ошибка обработки видео. Попробуйте перезапустить игру в другом браузере.');return}
    }
    requestAnimationFrame(loop)
  }
  loop()
}
