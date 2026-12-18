import {Counter} from './engine.js'
const edges=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[24,26],[25,27],[26,28]]
let detector
async function load(){
  const {FilesetResolver,PoseLandmarker}=await import('./vendor/vision_bundle.mjs')
  const wasm=await FilesetResolver.forVisionTasks('./vendor/wasm')
  const options={baseOptions:{modelAssetPath:'./vendor/pose.task'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.48,minPosePresenceConfidence:.45,minTrackingConfidence:.45}
  try{return await PoseLandmarker.createFromOptions(wasm,{...options,baseOptions:{...options.baseOptions,delegate:'GPU'}})}
  catch{return PoseLandmarker.createFromOptions(wasm,options)}
}
const video=document.querySelector('video'),canvas=document.querySelector('#bones'),c=canvas.getContext('2d')
let overlay=[]
function draw(points,ready,t,index){
  const w=video.videoWidth,h=video.videoHeight
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;overlay=[]}
  c.clearRect(0,0,w,h)
  // Fade a missing joint briefly for visual continuity. Never pass these
  // interpolated points back to the counter.
  overlay=Array.from({length:33},(_,j)=>{
    const point=points?.[j],old=overlay[j]
    const leg=index===0&&j>=23&&j<=28
    if(!point||point.visibility<(leg ? .28:.36)||point.x<0||point.x>1||point.y<0||point.y>1)return old&&t-old.t<170?old:null
    if(!old||t-old.t>170)return {...point,t}
    const d=Math.hypot((point.x-old.x)*w,(point.y-old.y)*h)
    if(d>Math.min(w,h)*.28&&t-old.t<125)return old
    // Hold isolated knee spikes for a couple of frames, not a genuine
    // movement of the whole leg. This is display-only smoothing.
    const knee=leg&&(j===25||j===26)
    if(knee&&t-old.t<145&&d>Math.min(w,h)*.10){
      const stable=[j-2,j+2].every(k=>overlay[k]&&points[k]&&
        Math.hypot((points[k].x-overlay[k].x)*w,(points[k].y-overlay[k].y)*h)<d*.4)
      if(stable)return old
    }
    const a=1-Math.exp(-(t-old.t)/(knee?105:78))
    return {x:old.x+a*(point.x-old.x),y:old.y+a*(point.y-old.y),t}
  })
  c.strokeStyle=ready?'#52f0b5':'#ffd05b';c.lineWidth=Math.max(3,w/195)
  c.fillStyle='white'
  for(const [a,b] of edges){
    const p=overlay[a],q=overlay[b]
    if(!p||!q||Math.hypot((p.x-q.x)*w,(p.y-q.y)*h)>Math.min(w,h)*.64)continue
    c.globalAlpha=1-(t-Math.min(p.t,q.t))/170
    c.beginPath();c.moveTo(p.x*w,p.y*h);c.lineTo(q.x*w,q.y*h);c.stroke()
    for(const v of [p,q]){
      c.beginPath();c.arc(v.x*w,v.y*h,c.lineWidth,0,Math.PI*2);c.fill()
    }
  }
  c.globalAlpha=1
}
let generation=0,lock
export function stopCamera(){
  generation++
  overlay=[]
  video.srcObject?.getTracks().forEach(t=>t.stop())
  video.srcObject=null
  c.clearRect(0,0,canvas.width,canvas.height)
  lock?.release().catch(()=>{})
  lock=null
}
export async function startCamera(index,facing,report,soft=true,easy=false){
  stopCamera()
  const run=generation
  const counter=new Counter(index,soft,easy)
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
  let lastFrame=-1,lastTime=0,interval=52
  function loop(){
    if(generation!==run)return
    const t=performance.now()
    if(video.readyState>=2&&lastFrame!==video.currentTime&&t-lastTime>=interval){
      lastFrame=video.currentTime;lastTime=t
      try{
        const points=model.detectForVideo(video,t).landmarks[0]
        const status=counter.step(points,video.videoWidth,video.videoHeight,t)
        interval=Math.max(50,Math.min(110,(performance.now()-t)*1.25))
        draw(points,status.phase!==0&&status.tracking,t,index)
        report(status.hint,status.rep,null,status)
      }catch(e){console.error(e);fail('Ошибка обработки видео. Попробуйте перезапустить игру в другом браузере.');return}
    }
    if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(loop)
    else requestAnimationFrame(loop)
  }
  loop()
}
