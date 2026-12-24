import {renderer,renderWorld,move,resize} from './world.js'
import {stairs,start} from './walkways.js'
import {display,stepsFrom,here} from './guide.js'
import {spirits} from './spirits.js'
import {play,foot,sound,audioState} from './foley.js'

const $=id=>document.getElementById(id), controls=['up','down','across','front','back']
const field=spirits(renderer),keys=new Set()
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
let high=innerWidth>=1100,mute=false,state='title',free=false,choice=0,elapsed=0,index=0,route=[],action='',view
let phase=0,signal=0,miss=0,pulse=0,shield=100,kills=0,dist=0,lastStep=0,checkpoint=null
let previous=performance.now(),previousDamage=0,flash=0,mouse=null
const menuView={x:-32.15,n:92,y:3.6,yaw:.69,pitch:-.142}
const objectives=[
 ['恢复楼上电源','走上左前楼二层，或点「上楼」'],
 ['穿过连廊','沿二层走到后楼，注意浮游孢尸'],
 ['接通地面电台','从后楼下到一层'],
 ['清除干扰','在光环亮起时挥击，驱散 10 只孢尸'],
 ['呼叫救援','指针进入绿区时点同步，完成三次校准']
]
function quality(){
 $('quality').textContent=high?'画质 · 精细':'画质 · 流畅'
 resize(high)
 if(state==='title')renderWorld(menuView)
 else{renderWorld(view);field.draw()}
}
function cover(mode){
 state=mode;keys.clear();mouse=null
 $('cover').hidden=false;$('hud').hidden=true;$('freeMenu').hidden=true
 $('again').hidden=false; $('free').hidden=false
 const resume=mode==='pause',win=mode==='win'
 $('chapter').textContent=resume?'行动暂停':win?'应急频道　/　连接成功':'护盾耗尽'
 $('title').textContent=resume?'暂停':win?'已接通':'失联'
 $('en').textContent=resume?'PAUSED':win?'SIGNAL FOUND':'SIGNAL LOST'
 $('story').textContent=(resume?'可继续行动或重新开始。':win?'救援队已收到信号。':'可以在最近的任务节点继续。')+'　驱散 '+kills+' 只 · '+Math.floor(elapsed)+' 秒'
 $('start').textContent=resume?'继续行动　→':win?'再玩一次　→':'重试　→'
 $('again').hidden=win
 sound(false,mute)
}
function resume(){
 state='play';$('cover').hidden=true;$('hud').hidden=false
 sound(true,mute);previous=performance.now();if(!scheduled){scheduled=true;requestAnimationFrame(loop)}
}
function launch(where=-1,retry=false){
 free=where>=0;choice=where;index=0;dist=0;lastStep=0;elapsed=0;kills=0;pulse=phase=signal=miss=0;shield=100;previousDamage=0;flash=0
 view=where===4?{x:-3.1,n:68.21,y:1.86,yaw:0,pitch:0}:start(stairs[Math.max(0,where)])
 route=[];keys.clear();field.reset();travel.height=undefined
 if(retry&&checkpoint){view={...checkpoint.view};index=checkpoint.index;elapsed=checkpoint.elapsed;kills=checkpoint.kills}
 else checkpoint=null
 bonus=kills
 $('shade').style.removeProperty('--warn')
 resume()
}
let bonus=0
$('quality').onclick=()=>{high=!high;quality()}
$('audio').onclick=()=>{mute=!mute;sound(true,mute);$('audio').textContent=mute?'静音':'声音'}
$('start').onclick=()=>{if(state==='pause')resume();else if(state==='lost')launch(choice,true);else launch()}
$('again').onclick=()=>launch()
$('menu').onclick=()=>cover('pause')
$('free').onclick=()=>{$('freeMenu').hidden=!$('freeMenu').hidden}
;[...$('freeMenu').children].forEach((el,i)=>el.onclick=()=>launch(i))
function guide(type){
 if(state!=='play')return
 route=stepsFrom(view,type);action=type;keys.clear()
}
for(const type of controls)$(type).onclick=()=>guide(type)
$('pause').onclick=()=>{route=[]}
function send(){
 if(index!==4||pulse||state!=='play'||miss>0)return
 if(Math.abs(Math.sin(phase))<.43){
    signal++;phase=1.56;play('radio',.66,1+.12*signal)
    if(signal===3)pulse=.01
 }else{miss=.42;play('hit',.28,.77)}
}
$('beacon').onclick=send
function strike(){
 if(state==='play'&&index!==4)field.swing()
}
$('swing').onpointerdown=e=>{e.preventDefault();strike()}
$('swing').onclick=e=>{if(e.detail===0)strike()}
const scene=$('scene')
scene.onpointerdown=e=>{
 if(state!=='play')return
 scene.setPointerCapture(e.pointerId)
 mouse={id:e.pointerId,x:e.clientX,y:e.clientY,drag:0}
}
scene.onpointermove=e=>{
 if(!mouse||mouse.id!==e.pointerId)return
 const dx=e.clientX-mouse.x,dy=e.clientY-mouse.y
 mouse.x=e.clientX;mouse.y=e.clientY;mouse.drag+=Math.abs(dx)+Math.abs(dy)
 if(mouse.drag>5){
  route=[];view.yaw-=dx*.0056;view.pitch=clamp(view.pitch+dy*.004,-1.31,1.31)
 }
}
scene.onpointerup=e=>{if(mouse?.id===e.pointerId){if(mouse.drag<7)strike();mouse=null}}
scene.onpointercancel=()=>mouse=null
scene.oncontextmenu=e=>e.preventDefault()
for(const b of document.querySelectorAll('#dpad button')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);route=[];keys.add(b.dataset.key)}
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(b.dataset.key)
}
addEventListener('keydown',e=>{
 const k=e.code
 if(k==='Escape'&&!e.repeat){if(state==='play')cover('pause');else if(state==='pause')resume();return}
 if(state!=='play')return
 if(k==='Space'){e.preventDefault();if(!e.repeat)strike();return}
 if(k==='KeyE'){send();return}
 if(/^(Arrow|Key[WASD]|Shift)/.test(k)){e.preventDefault();route=[];keys.add(k)}
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{keys.clear();if(state==='play')cover('pause')})
addEventListener('resize',quality)
function travel(dt){
 const x=view.x,n=view.n
 if(route.length){
   const goal=route[0],dx=goal.x-x,dn=goal.n-n,d=Math.hypot(dx,dn)
   if(d<.009){route.shift();return}
   const turn=Math.atan2(-dx,dn)-view.yaw,a=Math.atan2(Math.sin(turn),Math.cos(turn))
   view.yaw+=clamp(a,-dt*4.6,dt*4.6)
   const up=action==='up',down=action==='down'
   view.pitch+=((up?-.22:down?.46:.012)-view.pitch)*Math.min(1,dt*6)
   if(Math.abs(a)>.3)return
   const scale=Math.min(1,dt*(up||down?2.62:6.42)/d)
   move(view,dx*scale,dn*scale)
   if(dt>0&&Math.hypot(view.x-x,view.n-n)<.000001)route=[]
 }else{
   const held=(a,b)=>+(keys.has(a)||keys.has(b))
   const f=held('KeyW','ArrowUp')-held('KeyS','ArrowDown'),r=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
   if(!r&&!f)return
   const step=dt*(here(view)?2.58:4.65)*(held('ShiftLeft','ShiftRight')?1.78:1)/Math.max(1,Math.hypot(f,r))
   move(view,step*(r*Math.cos(view.yaw)-f*Math.sin(view.yaw)),step*(r*Math.sin(view.yaw)+f*Math.cos(view.yaw)))
 }
 dist+=Math.hypot(view.x-x,view.n-n,view.y-(travel.height??view.y))
 travel.height=view.y
 if(dist-lastStep>.91){lastStep=dist;foot(!!here(view))}
}
function update(dt){
 elapsed+=dt;travel(dt)
 const wave=field.update(dt,dist,free?Infinity:10-bonus,view)
 kills=bonus+wave.total
 if(previousDamage<wave.damage){shield=Math.max(0,shield-(wave.damage-previousDamage));previousDamage=wave.damage;flash=.4}
 flash-=dt
 $('shade').style.setProperty('--warn',flash>0?'#f25245cc':shield<=25?'#ce352687':'transparent')
 if(!shield){cover('lost');return}
 const z=here(view)
 if(!free){
   if((index===0&&z?.st===stairs[0]&&z.k===1&&z.part==='平台')||
      (index===1&&z?.st===stairs[1]&&z.k===1&&z.part==='平台')||
      (index===2&&z?.st===stairs[1]&&z.k===0&&z.part==='平台')||
      (index===3&&kills>=10)){
      index++;play(index===1?'power':'radio',.4)
      shield=Math.min(100,shield+15)
      checkpoint={view:{...view},index,kills,elapsed}
   }
   if(index===4){phase+=dt*(1.86+.28*signal);miss=Math.max(0,miss-dt)}
   if(pulse){pulse+=dt;if(pulse>1.3){cover('win');return}}
 }
 display(view,route.length>0)
 const suggest=index===0?'up':index===1?(z?.st?'across':'back'):index===2?'down':''
 for(const type of controls)$(type).classList.toggle('next',!free&&type===suggest)
 $('number').textContent=free?'自由探索':'0'+(index+1)+' / 05'
 $('task').textContent=free?'余光巡游':objectives[index][0]
 $('hint').textContent=free?'随时暂停，切换起点或重开剧情。':objectives[index][1]
 $('track').firstChild.style.width=(free?100:index*20+signal*20/3)+'%'
 $('swing').hidden=!free&&index===4
 $('combo').hidden=!free&&index===4
 $('beacon').hidden=free||index!==4
 $('dial').hidden=free||index!==4
 $('dial').firstChild.style.left=(50+48*Math.sin(phase))+'%'
 $('beacon').textContent=pulse?'发送中…':miss>0?'再试一次':'同步　'+signal+' / 3　 E'
 $('beacon').classList.toggle('locked',Math.abs(Math.sin(phase))<.43)
 $('shield').textContent=shield
 $('bar').firstChild.style.width=shield+'%'
 $('tally').textContent='驱散　'+kills+(free?'':' / 10')
 $('combo').textContent=wave.hit?'✦ 命中':wave.combo>=2?wave.combo+' 连击':wave.nearby?'挥击！':''
 $('pulse').className=wave.nearby?'ready':''
}
let scheduled=false
function loop(now){
 scheduled=false
 if(state!=='play')return
 const dt=clamp((now-previous)/1000,0,.105);previous=now
 update(dt)
 if(state==='play'){
    renderWorld(view);field.draw()
    if(!scheduled){scheduled=true;requestAnimationFrame(loop)}
 }
}
quality()
$('loader').hidden=true
if(location.hash==='#test'){
 window.review={
  status:()=>({state,audio:audioState(),signal,view,index,kills,shield,free,route:route.length,part:here(view)?.part,elapsed}),
  step:(n,auto)=>{for(let i=0;i<n&&state==='play';i++){if(auto&&i%9===0)strike();update(.05)}if(state==='play'){renderWorld(view);field.draw()}},
  trigger:strike
 }
}
