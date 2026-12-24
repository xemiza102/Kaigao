import {stairs,start,tryStep} from './walkways.js'
import {stepsFrom,display,here,names} from './guide.js'
import {daylight} from './light.js'
import {skylight} from './sky.js'
import * as T from 'three'
import {campus,V,canvasMap,PI,TAU,clamp,obstacles,setSeed} from './kit.js'
import {schoolGate,administration,flagCourt} from './landmarks.js'
import {buildings} from './buildings.js'
import {grounds,layoutAudit,stoneBed} from './grounds.js'
import {sports} from './sports.js'

const $=id=>document.getElementById(id)
const canvas=$('scene'), body=document.body
const scene=new T.Scene(), cam=new T.PerspectiveCamera(34,1,.16,12000)
let renderer
try{
  renderer = new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
}catch(e){
  $('loader').innerHTML='<div>开封高中</div><small>当前浏览器未启用 WebGL 2，请用支持硬件加速的浏览器打开。</small>'
  throw e
}
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const sky=new T.Mesh(new T.SphereGeometry(1800,32,18),skylight())
sky.renderOrder=-2
scene.add(sky)
const sun=new T.DirectionalLight(0xffebce,3.06)
sun.target.position.set(65,0,-157)
sun.position.copy(sun.target.position).add(new T.Vector3(-227,191,218))
const shadow=sun.shadow
shadow.mapSize.setScalar(Math.min(renderer.capabilities.maxTextureSize,4096))
Object.assign(shadow.camera,{left:-240,right:240,top:207,bottom:-207,near:90,far:720})
shadow.camera.updateProjectionMatrix()
shadow.normalBias=.052;shadow.bias=-.00009;shadow.radius=1.7
sun.castShadow=true
const fill=new T.DirectionalLight(0xb8ddff,.21)
fill.position.set(2,4,-3)
scene.add(new T.HemisphereLight(0xcbe2ff,0xffe7d7,1.18),sun,sun.target,fill)
scene.fog=new T.FogExp2('#dce8e8',.0003)
schoolGate()
administration()
flagCourt()
// Keep the landscape stable when the office frontage changes.
setSeed(1338494626)
buildings()
sports()
grounds()
scene.add(campus)
const padMap=canvasMap(1024,1024,(ctx)=>{
  ctx.filter='blur(20px)';ctx.fillStyle='#25433d'
  ctx.beginPath()
  for(const [x,n] of [[-91,-20],[101,-20],[101,134],[226,134],[226,318],[-81,318],[-81,200],[-84,200],[-84,67],[-91,67]]){
    ctx.lineTo((x+187)*2,(406-n)*2)
  }
  ctx.closePath();ctx.fill()
})
const pad=new T.Mesh(new T.PlaneGeometry(512,512),new T.MeshBasicMaterial({map:padMap,transparent:true,opacity:.35,depthWrite:false}))
pad.rotation.x=-PI/2;pad.position.set(65,-4.37,-153);pad.renderOrder=-1
scene.add(pad)
const floor=new T.Mesh(new T.PlaneGeometry(3200,3200),new T.MeshBasicMaterial({color:0xd6ded4,transparent:true,depthWrite:false,opacity:0}))
floor.rotation.x=-PI/2;floor.position.y=-4.4;floor.renderOrder=-1.5
scene.add(floor)
const draw=daylight(renderer,scene,cam,campus)
const rad=PI/180
const cameraAt=(x,n,y,yaw,pitch,r,fov)=>({x,n,y,yaw:yaw*rad,pitch:pitch*rad,r,fov})
const stops=[
  {name:'全景',view:()=>cam.aspect<.94?overview(-4*rad,63*rad):overview(31*rad,44*rad),walk:[0,-15.8]},
  {name:'校门',title:'开封高中',view:()=>cameraAt(0,0,5.6,0,-4,36,42),pin:[0,0,12.2],walk:[0,-15.8]},
  {name:'办公楼',view:()=>cameraAt(0,101,9.66,6,3,42,52),pin:[0,105,21.5],walk:[-3.1,68.21]},
  {name:'校训石',note:'和誠愛毅校训石与花坛',view:()=>cameraAt(stoneBed.x,stoneBed.n,1.85,stoneBed.angle/rad,8,12.2,41),walk:[stoneBed.x-3.8,stoneBed.n-8.3,stoneBed.angle]},
  {name:'图书馆',note:'图书馆 · 在校时仍供阅读使用',view:()=>cameraAt(0,168,5.79,0,-1,27.5,58),pin:[0,171,14.2],walk:[0,151.5,0]},
  {name:'运动场',note:'红褐色挑檐与水泥阶梯看台',view:()=>cameraAt(156,213,1.32,29,37,235,47),pin:[164,225,2],walk:[123,228,-1.57]},
  {name:'老礼堂',note:'老礼堂 · 灰瓦、阶梯山墙与五角星浮雕',view:()=>cameraAt(3,218,5.9,-24,11,30,55),pin:[3,229,13.0],walk:[3,192.7,0]},
  {name:'餐厅',note:'食堂 · 照片中的楼名为「餐厅」',view:()=>cameraAt(-44,213,7.6,12,12,43,46),pin:[-44,224,15.2],walk:[-44,196.75,0]},
  {name:'综合楼',note:'综合楼 · 照片中可见「图书阅览中心」',view:()=>cameraAt(84,59.9,8.2,-76,12,56,50),pin:[86,61,19],walk:[69.4,59.9,-1.57]},
  {name:'科技楼',note:'科技楼（实验楼）· 同一立面可见体育活动中心题字',view:()=>cameraAt(54,28,7.5,-118,17,68,50),pin:[56,17,16.5],walk:[55.4,34.91,Math.PI]}

]
function overview(yaw,pitch){
  const fov=29, proj=Math.tan(fov*rad/2),cx=55,cn=154
  const footprint=[[-91,-20],[101,-20],[101,134],[226,134],[226,318],[-81,318],[-81,199],[-84,66]]
  const width=innerWidth,height=innerHeight
  const availW=width-(width<800?46:140),availH=height-(height<540?106:height<800?161:186)
  const ax=Math.max(.61,availW/width)*cam.aspect*proj,ay=Math.max(.55,availH/height)*proj
  const samples=[]
  for(const [xx,nn] of footprint){
    const px=(xx-cx)*Math.cos(yaw)+(nn-cn)*Math.sin(yaw)
    const dz=(xx-cx)*Math.sin(yaw)-(nn-cn)*Math.cos(yaw)
    for(const h of [-4,nn>300&&xx<0?18:4]){
      const py=-dz*Math.sin(pitch)+(h-4)*Math.cos(pitch)
      samples.push([px,py,dz*Math.cos(pitch)+(h-4)*Math.sin(pitch)])
    }
  }
  // Balance the near/far edges of the footprint after perspective projection.
  const minX=Math.min(...samples.map(([x,y,z])=>x-ax*z))
  const minY=Math.min(...samples.map(([x,y,z])=>y-ay*z))
  const maxX=Math.max(...samples.map(([x,y,z])=>x+ax*z))
  const maxY=Math.max(...samples.map(([x,y,z])=>y+ay*z))
  const fit=Math.max((maxX-minX)/(2*ax),(maxY-minY)/(2*ay))
  const dx=(minX+maxX)*.5,dn=((minY+maxY)*.5-fit*proj*.048)/Math.sin(pitch)
  const range=fit+dn*Math.cos(pitch)
  return {x:cx+dx*Math.cos(yaw)-dn*Math.sin(yaw),n:cn+dx*Math.sin(yaw)+dn*Math.cos(yaw),y:4,r:range,pitch,yaw,fov}
}
let view,chosen=0,fly=null,walking=false,dragged=false,showPins=true,clean=false
const pressed=new Set(), pointers=new Map(),buttons=[],tags=[]
const close = ()=>!walking&&view.r<145
function viewport(){
  cam.aspect=innerWidth/innerHeight
  renderer.setPixelRatio(Math.min(2.25,Math.max(1.18,devicePixelRatio),Math.sqrt(3200000/Math.max(1,innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight,false)
  if(!walking&&!dragged)go(chosen,true)
  else if(walking){view.fov=cam.aspect<1?82:68;redraw()}
  else redraw()
}
function pinLayout(){
  const enabled=showPins&&!clean&&!walking&&view.r>180
  const boxes=[]
  for(const {button,index} of tags){
    const [x,n,h]=stops[index].pin
    const p=V(x,n,h).project(cam)
    const sx=(p.x+1)*innerWidth*.5,sy=(1-p.y)*innerHeight*.5
    const off=(index>5&&innerWidth<720&&view.r>460)||sy<94||sy>innerHeight-85||sx<44||sx>innerWidth-44||p.z>1
    button.hidden=!enabled||off||boxes.some(([x,y])=>Math.abs(sx-x)<94&&Math.abs(sy-y)<56)
    if(!button.hidden){
      button.style.transform='translate('+Math.round(sx)+'px,'+Math.round(sy-22)+'px) translate(-50%,-100%)'
      boxes.push([sx,sy])
    }
  }
}
let guide=[],guided='',detailIndex=-1
function redraw(){
  if(walking)display(view,guide.length>0)
  else $('actions').hidden=true
  const {x,n,y,r,yaw,pitch,fov}=view
  const dir=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
  const aim=V(x,n,y)
  if(walking){
    cam.position.copy(aim)
    cam.lookAt(aim.sub(dir))
  }else{
    cam.position.copy(aim).addScaledVector(dir,r)
    cam.lookAt(aim)
  }
  cam.near=walking?.055:clamp(.055*r,.08,Math.max(3,r-326))
  cam.fov=fov
  cam.updateProjectionMatrix()
  sky.position.copy(cam.position)
  floor.material.opacity=walking?1:clamp((156-r)/67,0,1)
  floor.position.y=-4.4+4.45*floor.material.opacity
  scene.fog.density=walking?.0028:Math.min(.14/Math.max(r,1),Math.max(.00015,.0016-r*.0000041))
  draw()
  document.querySelector('.needle').style.transform='rotate('+((view.yaw-.301)*180/PI)+'deg)'
  body.classList.toggle('closeup',close())
  pinLayout()
}
function sync(){
  guide=[]
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(!walking&&chosen===i)))
  $('walk').setAttribute('aria-pressed',String(walking));$('walk').lastElementChild.textContent=walking?'退出':'步行'
  body.classList.toggle('street',walking)
  $('labels').setAttribute('aria-pressed',String(showPins))
  const note=stops[chosen]?.note
  $('relation').hidden=walking||chosen!==2
  $('help').hidden=!walking&&chosen===2
  $('help').textContent=walking&&matchMedia('(pointer:coarse)').matches?'拖动环顾　·　按左侧方向键移动':walking?'拖动环顾　·　WASD 或方向键移动　·　Shift 加速':note|| (matchMedia('(pointer:coarse)').matches?'单指旋转　·　双指缩放与平移':'拖动旋转　·　滚轮缩放　·　右键平移')
}
const ease=t=>t*t*t*(10-15*t+6*t*t)
let pending=false,last=performance.now()
function request(){if(!pending){requestAnimationFrame(tick);pending=true}}
const allowed=(x,n)=>x>-88.2&&x<223&&n>-19.4&&n<315&&!(x>98&&n<136)&&!obstacles.some(([a,b,c,d])=>x>a&&x<b&&n>c&&n<d)
function move(position,dx,dn){
  // Resolve a fast step in shorter increments so a tree, rail or wall cannot be skipped.
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dn)/.085))
  for(let i=0;i<count;i++){
    tryStep(position,position.x+dx/count,position.n,allowed)
    tryStep(position,position.x,position.n+dn/count,allowed)
  }
}
function follow(dt){
  const target=guide[0],dx=target.x-view.x,dn=target.n-view.n
  const length=Math.hypot(dx,dn)
  if(length<.009){guide.shift();return}
  const yaw=Math.atan2(-dx,dn)
  const turn=Math.atan2(Math.sin(yaw-view.yaw),Math.cos(yaw-view.yaw))
  view.yaw+=clamp(turn,-dt*3.9,dt*3.9)
  const link=['front','back','across'].includes(guided)
  const pitch=(link?.015:guided==='up'?-.24:.53)
  view.pitch+=(pitch-view.pitch)*Math.min(1,dt*6)
  if(Math.abs(turn)>.33)return
  const t=Math.min(1,dt*(link?6.4:2.32)/length)
  const oldX=view.x,oldN=view.n
  move(view,t*dx,t*dn)
  if(dt>0&&Math.hypot(oldX-view.x,oldN-view.n)<.00001)guide=[]
}
function tick(now){
  pending=false
  const dt=clamp((now-last)/1000,0,.072);last=now
  if(fly){
    const t=Math.min(1,(now-fly.at)/fly.duration),a=ease(t),{start,end}=fly
    for(const key of Object.keys(start))view[key]=start[key]*(1-a)+end[key]*a
    if(start.r<250&&end.r<250){
      const rise=Math.sin(a*PI)
      view.pitch+=.53*rise
      view.r+=Math.min(48,Math.hypot(start.x-end.x,start.n-end.n)*.47)*rise
    }
    if(t>=1)fly=null
  }
  if(walking&&guide.length)follow(dt)
  if(walking&&pressed.size){
    const down=(k,k2)=>Number(pressed.has(k)||pressed.has(k2))
    const f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),s=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
    const step=dt*(here(view)?(down('ShiftLeft','ShiftRight')?4.8:2.45):down('ShiftLeft','ShiftRight')?13:5.1)/Math.max(1,Math.hypot(s,f))
    move(view,step*(s*Math.cos(view.yaw)-f*Math.sin(view.yaw)),step*(s*Math.sin(view.yaw)+f*Math.cos(view.yaw)))
  }
  redraw()
  if(fly||(walking&&(pressed.size||guide.length)))request()
}
function glide(to,instant=false,duration=890){
  if(instant||!view||matchMedia('(prefers-reduced-motion: reduce)').matches){fly=null;view=to;redraw();return}
  to.yaw+=Math.round((view.yaw-to.yaw)/TAU)*TAU
  fly={start:{...view},end:to,at:performance.now(),duration}
  request()
}
function go(index,instant=false){
  detailIndex=-1
  const wasWalking=walking
  walking=false;pressed.clear();dragged=false;chosen=index;sync()
  const to=stops[index].view()
  // Avoid moving the camera behind foreground trees or other buildings in portrait.
  if(index===3&&cam.aspect<1.12){
    to.fov=clamp(2*Math.atan(.38*1.14/cam.aspect)/rad,41,89)
  }else if(index===7&&cam.aspect<1.12){
    Object.assign(to,cameraAt(-44,206,7.45,17,11,17.8,clamp(2*Math.atan(.578/cam.aspect)/rad,56,91)))
  }else if(index===6&&cam.aspect<.9){
    Object.assign(to,cameraAt(3,210.5,5.2,-8,11,28,clamp(2*Math.atan(.425/cam.aspect)/rad,54,93)))
  }else if(index!==0&&cam.aspect<1.36){
    if(index===1||index===2||index===4)to.fov=clamp(2*Math.atan(Math.tan(to.fov*rad/2)*1.36/cam.aspect)/rad,43,94)
    else to.r*=clamp(1.05/cam.aspect,1,2.4)
    if(cam.aspect<.76&&[1,2].includes(index)){
      const scale=clamp((index===1?.57:.74)/cam.aspect,1,1.82)
      const yOffset=to.r*Math.sin(to.pitch)
      to.r*=scale
      to.pitch=Math.asin(yOffset/to.r)
      if(index===2)to.yaw=clamp((to.r-36)*.82,0,21)*rad
    }
  }
  glide(to,instant||wasWalking)
}
function toggleWalk(){
  if(walking){go(chosen,true);return}
  if(detailIndex>=0){beginStair(detailIndex);return}
  fly=null;pressed.clear();walking=true
  const [x,n,yaw=0]=stops[chosen].walk
  view={x,n,y:1.86,yaw,pitch:-.044,r:2,fov:cam.aspect<1?82:68}
  sync();redraw();canvas.focus()
}
function zoom(amount){
  if(walking)return
  fly=null;dragged=true
  view.r=clamp(view.r*amount,4,Math.max(1160,overview(view.yaw,view.pitch).r*1.7))
  view.pitch=Math.max(view.pitch,Math.asin(clamp((.85-view.y)/view.r,-.95,.75)))
  if(amount>1&&view.r>50)view.pitch=Math.max(view.pitch,Math.min(.72,(view.r-50)/310))
  request()
}
function pan(dx,dy){
  const u=2*view.r*Math.tan(view.fov*rad/2)/innerHeight,yaw=view.yaw
  const f=dy/Math.max(.3,Math.sin(view.pitch))
  view.x=clamp(view.x-u*(dx*Math.cos(yaw)+f*Math.sin(yaw)),-88,221)
  view.n=clamp(view.n+u*(f*Math.cos(yaw)-dx*Math.sin(yaw)),-12,315)
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
  if(guide.length){guide=[];request()}
  fly=null
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,[e.clientX,e.clientY])
}
canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  dragged=true
  const [ox,oy]=pointers.get(e.pointerId),dx=e.clientX-ox,dy=e.clientY-oy
  pointers.set(e.pointerId,[e.clientX,e.clientY])
  if(!walking&&pointers.size>1){
    const [x,y]=[...pointers].find(([id])=>id!==e.pointerId)[1]
    zoom(clamp(Math.hypot(x-ox,y-oy)/Math.max(1,Math.hypot(x-e.clientX,y-e.clientY)),.7,1.4))
    pan(dx*.5,dy*.5)
  }else if((e.buttons===2||e.shiftKey)&&!walking)pan(dx,dy)
  else{
    view.yaw-=dx*.005
    view.pitch=walking?clamp(view.pitch+dy*.004,-1.48,1.48):clamp(view.pitch+dy*.004,Math.asin(clamp((.85-view.y)/view.r,-.95,.75)),1.562)
  }
  request()
}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>pointers.delete(e.pointerId)
canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?28:1)*.0013,-.4,.4)))},{passive:false})
for(const [i,stop] of stops.entries()){
  const b=document.createElement('button')
  b.textContent=stop.name;b.onclick=()=>go(i)
  $('views').appendChild(b)
  buttons.push(b)
  if(stop.pin){
    const button=document.createElement('button')
    button.textContent=stop.title||stop.name;button.className='pin'
    button.onclick=()=>go(i);$('pins').appendChild(button);tags.push({button,index:i})
  }
}
$('walk').onclick=toggleWalk
$('compass').onclick=()=>{chosen=0;dragged=true;sync();glide(overview(.301,1.556))}
$('plus').onclick=()=>zoom(.79)
$('minus').onclick=()=>zoom(1.27)
$('labels').onclick=()=>{
  showPins=!showPins
  if(showPins&&(walking||view.r<=180))go(0)
  sync();pinLayout()
}
const details=[
  ['前排楼梯间',[-44.35,109.14,7.34,39,-7,20,52],'前排 · 转角玻璃与坡檐'],
  ['后排楼梯间',[-35.52,139.9,9.32,33,-5,19.2,69],'后排 · 白色框架与外挑平台'],
  ['前排对称侧',[44.35,109.14,7.34,-39,-7,20,52],'前排 · 对称侧'],
  ['后排对称侧',[35.52,139.9,9.32,-33,-5,19.2,69],'后排 · 对称侧'],
  ['教学楼',[-49,111,7.26,12,6,27,51],'教学楼 · 深灰色腰线与成对细柱'],
  ['报告厅',[0,138.5,3.62,178,3,17.5,48],'报告厅 · 蓝色题字与平挑檐'],
  ['运动场看台',[216,225.5,4.4,-81,5,48,46],'运动场看台 · 红褐色挑檐与浅灰台阶'],
  ['纪念钟',[28.5,36.8,2.8,-25,3,10.65,44],'纪念钟 · 方形钟身与外挑顶盖']
]
function beginStair(i){
  $('stairs').close();$('about').close()
  fly=null;pressed.clear();walking=true;dragged=true;chosen=0;detailIndex=i
  view={...start(stairs[i]),fov:cam.aspect<1?86:76}
  sync();redraw();canvas.focus()
}
$('steps').onclick=()=>{guide=[];pressed.clear();$('stairs').showModal()}
for(const action of ['up','down','across','front','back']){
 $(action).onclick=()=>{
    guide=stepsFrom(view,action);guided=action
    pressed.clear();request();canvas.focus()
 }
}
$('pause').onclick=()=>{guide=[];request()}
for(const [i,[name,frame,caption]] of details.entries()){
  const b=document.createElement('button')
  b.type='button';b.textContent=name
  b.onclick=()=>{
    $('about').close()
    detailIndex=i<4?i:-1
    walking=false;pressed.clear();dragged=true;chosen=0;sync()
    buttons[0].setAttribute('aria-pressed','false')
    $('help').textContent=caption
    const to=cameraAt(...frame)
    if(cam.aspect<1.2)to.fov=clamp(2*Math.atan(Math.tan(to.fov*rad/2)*1.13/cam.aspect)/rad,46,91)
    glide(to,true)
  }
  $('details').appendChild(b)
  if(i<4){
    const label=document.createElement('strong')
    label.textContent=names[i]
    const outside=document.createElement('button')
    outside.textContent='看外观';outside.onclick=()=>{$('stairs').close();b.click()}
    const walk=document.createElement('button')
    walk.textContent='走楼梯';walk.onclick=()=>beginStair(i)
    $('choices').append(label,outside,walk)
  }
}
$('info').onclick=()=>{guide=[];pressed.clear();$('about').showModal()}
$('about').onclick=e=>{
  const bounds=$('about').getBoundingClientRect()
  if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)$('about').close()
}
for(const a of document.querySelectorAll('.sources a')){a.target='_blank';a.rel='noreferrer'}
for(const btn of document.querySelectorAll('#dpad button')){
  btn.onpointerdown=e=>{guide=[];btn.setPointerCapture(e.pointerId);pressed.add(btn.dataset.key);request()}
  btn.onpointercancel=btn.onpointerup=btn.onlostpointercapture=()=>pressed.delete(btn.dataset.key)
}
addEventListener('keydown',e=>{
  if($('about').open||$('stairs').open)return
  if(e.code==='Escape'){if(walking)toggleWalk();else go(0);return}
  if(walking&&/^(Arrow|Key[WASD]|Shift)/.test(e.code)){
    e.preventDefault();guide=[];pressed.add(e.code);request()
  }
})
addEventListener('keyup',e=>pressed.delete(e.code))
addEventListener('blur',()=>pressed.clear())
addEventListener('resize',viewport)
viewport();$('loader').hidden=true
// Deterministic camera controls for the local render checks.
if(location.hash==='#build'){
  window.inspection={
    audit:layoutAudit,beginStair,moveBy:(dx,dn)=>move(view,dx,dn),here:()=>here(view),guide:()=>guide.length,
    look:(yaw,pitch)=>{view.yaw=yaw;view.pitch=pitch;redraw()},
    starts:()=>stops.map(({name,walk:[x,n]})=>({name,clear:allowed(x,n)})),
    trace:points=>{
      const position={x:points[0][0],n:points[0][1]}
      if(!allowed(position.x,position.n))return {start:position}
      for(const [x,n] of points.slice(1)){
        move(position,x-position.x,n-position.n)
        if(Math.hypot(x-position.x,n-position.n)>.01)return {position,expected:[x,n]}
      }
      return true
    },
    go:i=>go(i,true),view:()=>view,draw:()=>redraw(),walk:toggleWalk,
    frame:(...args)=>{fly=null;dragged=true;view=cameraAt(...args);redraw()},
    hide:()=>{clean=true;document.querySelectorAll('footer,header,.tools,#pins,#dpad').forEach(el=>el.hidden=true);redraw()},
    report:()=>({triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,objects:campus.children.length}),
  }
}
