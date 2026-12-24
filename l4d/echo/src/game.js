import * as T from 'three'
import {weather} from './weather.js'
import {route,clearLine} from './route.js'
import {makeRelay} from './surfaces.js'
import {FINAL} from './campaign.js'
import {campus,V,PI,clamp,setSeed} from '../world/kit.js'
import {schoolGate,administration,flagCourt} from '../world/landmarks.js'
import {buildings} from '../world/buildings.js'
import {grounds} from '../world/grounds.js'
import {sports} from '../world/sports.js'
import {initNav,moveSlide,findPath,randomSpawnNear,segmentClear,allowed,pushOut} from './nav.js'
import {WEAPON_DEFS,createWeaponState,createViewmodel,TracerPool} from './weapons.js'
import {createZombie,createSurvivor,createPickup,createPuddle,createProjectile,createBeacon,createHelicopter,disposeZombie} from './entities.js'
import {STAGES,SUPPLY_POINTS,START_POS} from './campaign.js'
import {createMinimap,bindTouchControls} from './hud.js'
import * as SFX from './audio.js'

const $=id=>document.getElementById(id)
const isTouchDevice=()=>matchMedia('(pointer:coarse)').matches||innerWidth<900
if(isTouchDevice())document.body.classList.add('touch')

const canvas=$('scene')
const scene=new T.Scene()
const cam=new T.PerspectiveCamera(68,1,.1,900)
scene.add(cam)

const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false

schoolGate()
administration()
flagCourt()
setSeed(1338494626)
buildings()
sports()
grounds()
scene.add(campus)
const climate=weather(scene,cam,renderer,campus,isTouchDevice()),sky=climate.sky
renderer.shadowMap.needsUpdate=true
initNav()

// Tactical flashlight mounted to camera.
const flashlight=new T.SpotLight(0xfff3d6,5.2,72,PI/5.0,.48,1.05)
flashlight.position.set(.18,-.14,-.25)
const flashTarget=new T.Object3D();flashTarget.position.set(0,-.15,-14)
cam.add(flashlight,flashTarget)
flashlight.target=flashTarget

// Soft landmark accent lights (only 3 active point lights for mobile GPU efficiency).
for(const [x,n,y,c,i,r] of [
  [0,60.5,4.2,0xffb454,3.5,32],
  [0,151.5,5.0,0xffc966,3.8,34],
  [164.5,225.5,7.5,0xff5040,4.5,52]
]){
  const l=new T.PointLight(c,i,r,1.6)
  l.position.copy(V(x,n,y))
  scene.add(l)
}

const viewmodel=createViewmodel()
cam.add(viewmodel.root)
const tracers=new TracerPool(scene)
const beacon=createBeacon(scene)
const relay=makeRelay(beacon.group)
const heli=createHelicopter(scene)
viewmodel.root.visible=false;beacon.group.visible=false;flashlight.visible=false
const minimap=createMinimap($('minimap'))

// Game state
let mode='title' // title | playing | paused | victory | defeat
let diff='normal', diffMult=1
let elapsed=0, stageIdx=0, stagePhase='approach', holdTimer=0, hordeTimer=0, spawnTimer=0
let syncTime=0
let guidePath=[], guideT=0
let tankSpawned=false, tankDead=false, heliLanded=false, heliSfxT=0
let kills=0, headshots=0, shotsFired=0, shotsHit=0
let autoFire=isTouchDevice(), lightOn=true
let radioTimer=0, hitmarkT=0, hurtFx=0, bileFx=0, lowFx=0
let mouseDown=false, shoveCd=0, fireCd=0, reloadT=0, activeW=0, medkits=1
let viewYawBob=0

const player={x:START_POS.x,n:START_POS.n,y:1.72,vy:0,yaw:START_POS.yaw,pitch:-.02,hp:100,tempHp:0,maxHp:100,grounded:true}
let wState=createWeaponState()
const zombies=[], bots=[], pickups=[], puddles=[], projectiles=[]
const keys=new Set()

const ui={
  hud:$('hud'),crosshair:$('crosshair'),hitmark:$('hitmark'),
  objPin:$('obj-pin'),objPinText:$('obj-pin-text'),
  objStage:$('obj-stage'),objTitle:$('obj-title'),objSub:$('obj-sub'),
  waveBadge:$('wave-badge'),tankBar:$('tank-bar'),tankFill:$('tank-fill'),
  radioBox:$('radio-box'),hpNum:$('hp-num'),hpFill:$('hp-fill'),hpTemp:$('hp-temp'),
  mates:$('mates'),wName:$('w-name'),ammoMag:$('ammo-mag'),ammoRes:$('ammo-res'),
  reloadBar:$('reload-bar'),reloadFill:$('reload-fill'),medBadge:$('med-badge'),
  killNum:$('kill-num'),fxHurt:$('fx-hurt'),fxBile:$('fx-bile'),fxLow:$('fx-low'),
  btnAuto:$('btn-auto'),btnLight:$('btn-light'),btnMute:$('btn-mute'),btnPause:$('btn-pause'),
  btnFire:$('btn-fire'),btnShove:$('btn-shove'),btnReload:$('btn-reload'),btnHeal:$('btn-heal'),
  joyZone:$('joy-zone'),joyBase:$('joy-base'),joyKnob:$('joy-knob'),lookZone:$('look-zone'),
  weaponBtns:[...document.querySelectorAll('.w-pill')],
  tTitle:$('overlay-title'),tPause:$('overlay-pause'),tEnd:$('overlay-end')
}

function showRadio(msg,dur=5.5){
  ui.radioBox.textContent=msg
  ui.radioBox.hidden=false
  radioTimer=dur
}

function setAutoFire(v){
  autoFire=!!v
  ui.btnAuto.classList.toggle('on',autoFire)
  ui.btnAuto.setAttribute('aria-pressed',String(autoFire))
}

function setLight(v){
  lightOn=!!v
  flashlight.visible=lightOn
  ui.btnLight.classList.toggle('on',lightOn)
  ui.btnLight.setAttribute('aria-pressed',String(lightOn))
}

function buildMateHUD(){
  ui.mates.innerHTML=bots.map((b,i)=>`<div class="mate-chip" id="mate-${i}"><span>${b.name}</span><div class="mate-bar"><i id="mate-b-${i}"></i></div></div>`).join('')
}

function clearEntities(){
  while(zombies.length)disposeZombie(scene,zombies.pop())
  while(bots.length)scene.remove(bots.pop().group)
  while(pickups.length)scene.remove(pickups.pop().group)
  while(puddles.length)scene.remove(puddles.pop().mesh)
  while(projectiles.length)scene.remove(projectiles.pop().mesh)
  tracers.clear()
}

function resetGame(checkpoint=null){
  clearEntities()
  viewmodel.root.visible=true;beacon.group.visible=true;climate.refresh();syncTime=0
  diffMult=diff==='expert'?1.42:1.0
  elapsed=0;stageIdx=0;stagePhase='approach';holdTimer=0;hordeTimer=0;spawnTimer=1.2
  guidePath=[];guideT=0
  tankSpawned=false;tankDead=false;heliLanded=false;heliSfxT=0
  kills=0;headshots=0;shotsFired=0;shotsHit=0
  hurtFx=0;bileFx=0;hitmarkT=0;shoveCd=0;fireCd=0;reloadT=0;medkits=1
  activeW=0;wState=createWeaponState();viewmodel.setWeapon(0)
  ui.weaponBtns.forEach((b,k)=>b.classList.toggle('on',k===0))
  ui.tankBar.hidden=true;ui.reloadBar.hidden=true
  Object.assign(player,{x:START_POS.x,n:START_POS.n,y:1.72,vy:0,yaw:START_POS.yaw,pitch:-.02,hp:100,tempHp:0,grounded:true})
  heli.group.visible=false;heli.beaconL.intensity=0
  if(heli.searchCone){heli.searchCone.material.color.setHex(0xfff2c6);heli.searchCone.material.opacity=.14}
  setLight(true)
  setAutoFire(autoFire)
  ui.killNum.textContent='0'

  if(checkpoint){
    stageIdx=checkpoint.id
    Object.assign(player,STAGES[stageIdx-1].target,{yaw:checkpoint.yaw})
    ;({kills,headshots,shotsFired,shotsHit,elapsed}=checkpoint)
    ui.killNum.textContent=kills
  }
  // Spawn 3 AI teammates just behind/beside player.
  const squad=[
    ['陈明',-1.8,-14.2,0x3878a8],
    ['林悦',1.8,-14.2,0xc85a48],
    ['周浩',0,-15.8,0x4d8c5a]
  ]
  for(const [name,x,n,c] of squad){
    const p=pushOut({x:player.x+x,n:player.n+n-START_POS.n})
    const s=createSurvivor(name,p.x,p.n,c)
    bots.push(s);scene.add(s.group)
  }
  buildMateHUD()

  // Spawn campus supply caches.
  for(const sp of SUPPLY_POINTS){
    const p=createPickup(sp.x,sp.n,sp.kind)
    pickups.push(p);scene.add(p.group)
  }

  // Initial ambient zombies ahead along the ceremonial avenue & flagpole plaza.
  if(!checkpoint){
  spawnZombie('common',-2.2,26)
  spawnZombie('common',2.8,34)
  spawnZombie('runner',0,46)
  spawnZombie('common',-6,58)
  spawnZombie('common',6,62)
  spawnZombie('boomer',1.5,73)
  spawnZombie('common',-4,82)
  }

  updateObjectiveUI()
  showRadio(STAGES[stageIdx].radio,6.5)
}

function spawnZombie(type,x,n){
  if(zombies.filter(z=>!z.dead).length>=28&&type!=='tank')return null
  const z=createZombie(type,x,n,diffMult)
  zombies.push(z);scene.add(z.group)
  return z
}

function spawnAroundPlayer(type,minR=24,maxR=48){
  const f={x:-Math.sin(player.yaw),n:Math.cos(player.yaw)}
  const pt=randomSpawnNear(player.x,player.n,minR,maxR,f)
  return spawnZombie(type,pt.x,pt.n)
}

function updateObjectiveUI(){
  const st=STAGES[stageIdx]
  ui.objStage.textContent=String(stageIdx+1).padStart(2,'0')+' / '+STAGES.length+'     '+st.short
  beacon.ring.scale.setScalar((stagePhase==='extract'?8:st.radius)/4)
  syncTime=0
  $('stages').innerHTML=STAGES.map((s,i)=>'<i class="'+(i<stageIdx?'done':i===stageIdx?'now':'')+'"></i>').join('')
  ui.objTitle.textContent=stagePhase==='hold'?`${st.holdTitle} · ${Math.ceil(holdTimer)}s`:stagePhase==='extract'?'进入绿色撤离圈登机！':st.title
  ui.objSub.textContent=stagePhase==='extract'?'救援直升机已降落在操场中央':stagePhase==='hold'?'等待信号稳定，保持小队存活':st.desc
  ui.waveBadge.hidden=!(stagePhase==='hold'||hordeTimer>0)
  relay.set(st,stagePhase)
  beacon.group.position.copy(V(st.target.x,st.target.n,0))
  const c=stagePhase==='extract'?0x4dff88:st.color
  beacon.mat.color.setHex(c)
  beacon.ringMat.color.setHex(c)
  ui.objPinText.style.color='#'+c.toString(16).padStart(6,'0')
}

function switchWeapon(i){
  if(i===activeW||i<0||i>=WEAPON_DEFS.length)return
  activeW=i;reloadT=0
  viewmodel.setWeapon(i)
  ui.weaponBtns.forEach((b,k)=>b.classList.toggle('on',k===i))
  updateAmmoUI()
}

function startReload(){
  const def=WEAPON_DEFS[activeW],st=wState[activeW]
  if(reloadT>0||st.mag>=def.mag||st.reserve<=0)return
  reloadT=def.reload
  SFX.sfxReload()
}

function updateAmmoUI(){
  const def=WEAPON_DEFS[activeW],st=wState[activeW]
  ui.wName.textContent=def.name
  ui.ammoMag.textContent=String(st.mag)
  ui.ammoRes.textContent=st.reserve===Infinity?'/ ∞':'/ '+st.reserve
  ui.medBadge.textContent=String(medkits)
  ui.btnHeal.style.opacity=medkits>0&&player.hp<100?'1':'.55'
}

function doHeal(){
  if(medkits<=0||player.hp>=100)return
  medkits--
  player.hp=Math.min(100,player.hp+75)
  player.tempHp=Math.max(player.tempHp,15)
  SFX.sfxHeal()
  showRadio('已使用急救包，生命值大幅恢复。',2.6)
  updateAmmoUI()
}

function doShove(){
  if(shoveCd>0||mode!=='playing')return
  shoveCd=.58
  viewmodel.triggerShove()
  SFX.sfxShove()
  const fx=-Math.sin(player.yaw),fn=Math.cos(player.yaw)
  for(const z of zombies){
    if(z.dead)continue
    const dx=z.x-player.x,dn=z.n-player.n,d=Math.hypot(dx,dn)
    if(d>3.9||d<.01)continue
    const dot=(dx*fx+dn*fn)/d
    if(dot>.22){
      z.stun=1.15
      z.vx=(dx/d)*9.5;z.vn=(dn/d)*9.5
      z.attackCd=.9
      damageZombie(z,8,false)
    }
  }
}

function hitFlash(head,killed){
  hitmarkT=.14
  ui.hitmark.style.color=killed?'#ff4a3d':head?'#ffd85c':'#ffffff'
  ui.hitmark.classList.add('show')
  SFX.sfxHit(head,killed)
}

function damageZombie(z,dmg,head=false){
  if(z.dead)return false
  z.hp-=dmg;z.flash=.11
  if(z.hp<=0){
    z.dead=true;z.deathT=0
    kills++
    if(head)headshots++
    ui.killNum.textContent=String(kills)
    if(z.type==='boomer'){
      SFX.sfxBile()
      const d=Math.hypot(player.x-z.x,player.n-z.n)
      if(d<5.2){
        bileFx=Math.max(bileFx,3.5)
        hordeTimer=Math.max(hordeTimer,7)
        showRadio('警告！胖子胆汁引来了周围的尸潮！',3.8)
        for(let i=0;i<4;i++)spawnAroundPlayer(i%3===0?'runner':'common',18,34)
      }
      for(const other of zombies){
        if(other.dead||other===z)continue
        const od=Math.hypot(other.x-z.x,other.n-z.n)
        if(od<4.8&&od>.01){other.vx+=(other.x-z.x)/od*5;other.vn+=(other.n-z.n)/od*5;other.stun=.6}
      }
    }else if(z.type==='tank'){
      tankDead=true
      showRadio('林悦：暴君倒下了！快准备登机！',4.5)
      ui.tankBar.hidden=true
    }
    return true
  }
  return false
}

function playerDamage(dmg){
  if(mode!=='playing')return
  hurtFx=Math.min(1,hurtFx+.75)
  SFX.sfxHurt()
  if(player.tempHp>0){
    const absorb=Math.min(player.tempHp,dmg)
    player.tempHp-=absorb;dmg-=absorb
  }
  player.hp=Math.max(0,player.hp-dmg)
  if(player.hp<=0){
    endGame(false)
  }
}

function findAimDir(spread=0){
  const dir=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion)
  if(spread>0){
    dir.x+=(Math.random()-.5)*spread
    dir.y+=(Math.random()-.5)*spread
    dir.z+=(Math.random()-.5)*spread
    dir.normalize()
  }
  return dir
}

function raycastZombies(origin,dir,maxDist){
  let best=null,bestT=maxDist,bestHead=false
  for(const z of zombies){
    if(z.dead)continue
    // Check head sphere first (generous hitbox for satisfying headshots on mobile).
    const hPos=V(z.x,z.n,z.headY)
    const ocx=hPos.x-origin.x,ocy=hPos.y-origin.y,ocz=hPos.z-origin.z
    const projH=ocx*dir.x+ocy*dir.y+ocz*dir.z
    if(projH>0&&projH<bestT){
      const d2=ocx*ocx+ocy*ocy+ocz*ocz-projH*projH
      const hr=z.headR*1.28
      if(d2<=hr*hr){best=z;bestT=projH;bestHead=true;continue}
    }
    // Check torso capsule approximation.
    const tPos=V(z.x,z.n,z.headY*.58)
    const tx=tPos.x-origin.x,ty=tPos.y-origin.y,tz=tPos.z-origin.z
    const projT=tx*dir.x+ty*dir.y+tz*dir.z
    if(projT>0&&projT<bestT){
      const d2=tx*tx+ty*ty+tz*tz-projT*projT
      const tr=z.radius*1.22
      if(d2<=tr*tr){
        // Check dy vertically so shots way over head miss.
        const hy=origin.y+dir.y*projT
        if(hy>=.1&&hy<=z.headY+z.headR*1.15){best=z;bestT=projT;bestHead=false}
      }
    }
  }
  return {hit:best,dist:bestT,head:bestHead}
}

function fireWeapon(){
  if(mode!=='playing'||fireCd>0||reloadT>0)return
  const def=WEAPON_DEFS[activeW],st=wState[activeW]
  if(st.mag<=0){
    if(st.reserve>0){startReload();return}
    if(activeW!==2){
      switchWeapon(2)
      showRadio('主武器弹药耗尽，已自动切换战术手枪！',2.8)
    }
    return
  }
  st.mag--
  fireCd=def.fireRate
  shotsFired++
  viewmodel.triggerFire()
  SFX.sfxGun(def.id)

  const origin=cam.position.clone()
  const muzzleWorld=new T.Vector3(.22,-.18,-.85).applyMatrix4(cam.matrixWorld)
  let anyHit=false,anyHead=false,anyKill=false
  for(let p=0;p<def.pellets;p++){
    const dir=findAimDir(def.spread)
    const res=raycastZombies(origin,dir,def.range)
    const endPt=origin.clone().addScaledVector(dir,Math.min(res.dist,58))
    tracers.add(muzzleWorld,endPt,def.id==='shotgun'?0xffb860:0xffdf88)
    if(res.hit){
      const z=res.hit
      if(segmentClear(player.x,player.n,z.x,z.n,2.2)){
        anyHit=true
        if(res.head)anyHead=true
        const dmg=def.damage*(res.head?def.headMult:1)
        const dx=z.x-player.x,dn=z.n-player.n,d=Math.max(.01,Math.hypot(dx,dn))
        z.vx+=(dx/d)*def.knockback;z.vn+=(dn/d)*def.knockback
        if(damageZombie(z,dmg,res.head))anyKill=true
      }
    }
  }
  if(anyHit){shotsHit++;hitFlash(anyHead,anyKill)}
  // Subtle upward recoil pitch.
  player.pitch=clamp(player.pitch+(def.id==='shotgun'?.022:.006),-.95,.95)
  if(st.mag<=0&&st.reserve>0)startReload()
  updateAmmoUI()
}

function checkAutoFire(){
  if(!autoFire||mode!=='playing'||fireCd>0||reloadT>0)return false
  const origin=cam.position
  const dir=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion)
  const res=raycastZombies(origin,dir,40)
  return !!(res.hit&&segmentClear(player.x,player.n,res.hit.x,res.hit.n,2.4))
}

function startHoldout(){
  const st=STAGES[stageIdx]
  if(stagePhase!=='approach'||st.hold<=0)return
  stagePhase='hold'
  holdTimer=st.hold
  hordeTimer=st.hold
  SFX.sfxHorde()
  if(st.kind==='hold'){
    showRadio('林悦：应急电源启动中！守住图书馆莲花广场 25 秒！',5)
    for(let i=0;i<5;i++)spawnAroundPlayer(i===0?'spitter':i%2?'runner':'common',22,38)
  }else if(stageIdx===FINAL){
    showRadio('电台：已收到红色信号！暴君来袭，坚持 45 秒等直升机！',5.5)
    if(!tankSpawned){
      tankSpawned=true
      const t=spawnZombie('tank',164.5,274)
      if(t)SFX.sfxTank()
      ui.tankBar.hidden=false
    }
    heli.group.visible=true
    heli.beaconL.intensity=4.5
    if(heli.searchCone){heli.searchCone.material.color.setHex(0xfff2c6);heli.searchCone.material.opacity=.14}
    for(let i=0;i<5;i++)spawnAroundPlayer(i%2?'runner':'common',28,44)
  }
  updateObjectiveUI()
}

let checkpoint=null
function advanceStage(){
  if(stageIdx>=STAGES.length-1)return
  const prev=STAGES[stageIdx++].target, next=STAGES[stageIdx].target
  const towards=route(prev,next)[0]||next
  checkpoint={id:stageIdx,kills,headshots,shotsFired,shotsHit,elapsed,yaw:Math.atan2(prev.x-towards.x,towards.n-prev.n)}
  $('obj-pin').hidden=true
  stagePhase='approach'
  holdTimer=0
  guideT=0
  // Checkpoint team revive + health bonus + modest reserve ammo refill.
  for(const b of bots){b.hp=Math.min(100,b.hp+35);b.downed=false;b.body.rotation.x=0}
  wState[0].reserve=Math.min(WEAPON_DEFS[0].maxReserve,wState[0].reserve+30)
  wState[1].reserve=Math.min(WEAPON_DEFS[1].maxReserve,wState[1].reserve+8)
  if(STAGES[stageIdx].short==='球场'){
    spawnZombie('boomer',58,198.46)
    spawnZombie('spitter',86,198.46)
  }
  showRadio(STAGES[stageIdx].radio,5.5)
  updateAmmoUI()
  updateObjectiveUI()
}

function endGame(victory){
  mode=victory?'victory':'defeat'
  if(document.pointerLockElement)document.exitPointerLock()
  touch.reset();keys.clear();mouseDown=false
  ui.crosshair.hidden=true;ui.objPin.hidden=true
  $('end-eyebrow').textContent=victory?'EXTRACTION COMPLETE':'SQUAD OVERRUN'
  $('end-title').textContent=victory?'成功突围！':'任务失败'
  $('end-sub').textContent=victory?'小队已登上救援直升机撤离铁北街东校区。':'尸潮吞没了防线，调整战术再来一次！'
  const m=String(Math.floor(elapsed/60)).padStart(2,'0'),s=String(Math.floor(elapsed%60)).padStart(2,'0')
  $('st-time').textContent=`${m}:${s}`
  $('st-kills').textContent=String(kills)
  $('st-heads').textContent=String(headshots)
  $('st-acc').textContent=(shotsFired?Math.round(shotsHit/shotsFired*100):0)+'%'
  $('btn-continue').hidden=victory||!checkpoint
  $('btn-replay').className=$('btn-continue').hidden?'primary-btn':'ghost-btn'
  if(!victory&&checkpoint)$('end-sub').textContent='已保存到第 '+(checkpoint.id+1)+' 段 · '+STAGES[checkpoint.id].title
  ui.tEnd.hidden=false
}

function startPlay(resume=false){
  SFX.unlockAudio()
  if(resume!==true)checkpoint=null
  resetGame(checkpoint)
  mode='playing'
  ui.tTitle.hidden=true;ui.tPause.hidden=true;ui.tEnd.hidden=true
  ui.hud.hidden=false;ui.crosshair.hidden=false
  updateAmmoUI()
}

function togglePause(){
  if(mode==='playing'){
    mode='paused'
    if(document.pointerLockElement)document.exitPointerLock()
    keys.clear();mouseDown=false;touch.reset()
    $('pause-stage').textContent=STAGES[stageIdx].title
    $('log').innerHTML=STAGES.map((s,i)=>'<span class="'+(i<stageIdx?'done':i===stageIdx?'now':'')+'">'+(i<stageIdx?'✓':String(i+1).padStart(2,'0'))+'　'+s.short+'</span>').join('')
    ui.tPause.hidden=false
  }else if(mode==='paused'){
    mode='playing'
    ui.tPause.hidden=true
  }
}

// Bind touch & UI buttons.
const touch=bindTouchControls(ui,{
  onLook:(dx,dy,isTouch)=>{
    if(mode!=='playing')return
    const sens=isTouch?.0048:.0032
    player.yaw-=dx*sens
    player.pitch=clamp(player.pitch-dy*sens,-.95,.95)
    // Gentle touch aim-assist toward nearest visible infected within narrow cone.
    if(isTouch){
      const dir=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion)
      let pull=null,bestDot=.992
      for(const z of zombies){
        if(z.dead)continue
        const v=V(z.x,z.n,z.headY*.75).sub(cam.position)
        const d=v.length();if(d>34||d<1)continue
        v.divideScalar(d)
        const dot=dir.dot(v)
        if(dot>bestDot){bestDot=dot;pull=v}
      }
      if(pull){
        const wantYaw=Math.atan2(-pull.x,-pull.z)
        let dyaw=wantYaw-player.yaw
        while(dyaw>PI)dyaw-=PI*2;while(dyaw<-PI)dyaw+=PI*2
        player.yaw+=dyaw*.14
      }
    }
  },
  onFire:down=>{if(down)SFX.unlockAudio();if(down&&!WEAPON_DEFS[activeW].auto)fireWeapon()},
  onShove:doShove,
  onReload:startReload,
  onHeal:doHeal,
  onSwitch:switchWeapon,
  onToggleAuto:()=>setAutoFire(!autoFire),
  onToggleLight:()=>setLight(!lightOn)
})

ui.btnMute.onclick=()=>{const m=!SFX.isMuted();SFX.setMuted(m);ui.btnMute.textContent=m?'静音':'音效';ui.btnMute.classList.toggle('on',!m)}
ui.btnPause.onclick=togglePause
for(const b of [ui.btnMute,ui.btnPause]){b.addEventListener('pointerdown',e=>e.stopPropagation())}
$('btn-resume').onclick=togglePause
$('btn-restart-p').onclick=startPlay
$('btn-replay').onclick=startPlay
$('btn-continue').onclick=()=>startPlay(true)
let high=!isTouchDevice()
function applyQuality(){
 climate.quality(high);resize()
 for(const b of document.querySelectorAll('.quality')){
  b.textContent='画质　'+(high?'精细':'流畅')+'　⇄'
  b.setAttribute('aria-pressed',String(high))
  b.onclick=()=>{high=!high;applyQuality()}
 }
}
applyQuality()
$('btn-start').onclick=startPlay
document.querySelectorAll('.diff-btn').forEach(b=>{
  b.onclick=()=>{
    diff=b.dataset.diff
    document.querySelectorAll('.diff-btn').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',String(x===b))})
  }
})

// Desktop keyboard & mouse controls.
canvas.addEventListener('click',()=>{
  if(mode==='playing'&&!isTouchDevice()&&document.pointerLockElement!==canvas){
    canvas.requestPointerLock?.()
  }
})
addEventListener('mousemove',e=>{
  if(mode!=='playing'||document.pointerLockElement!==canvas)return
  player.yaw-=e.movementX*.0024
  player.pitch=clamp(player.pitch-e.movementY*.0024,-.95,.95)
})
addEventListener('mousedown',e=>{
  if(mode!=='playing'||isTouchDevice())return
  if(e.target.closest('button'))return
  SFX.unlockAudio()
  if(e.button===0){mouseDown=true;fireWeapon()}
  else if(e.button===2)doShove()
})
addEventListener('mouseup',e=>{if(e.button===0)mouseDown=false})
addEventListener('contextmenu',e=>{if(mode==='playing')e.preventDefault()})
addEventListener('keydown',e=>{
  if(e.code==='Escape'){if(mode==='playing'||mode==='paused')togglePause();return}
  if(mode!=='playing')return
  keys.add(e.code)
  if(e.code==='KeyR')startReload()
  else if(e.code==='KeyQ'||e.code==='KeyH')doHeal()
  else if(e.code==='KeyE'||e.code==='KeyV')doShove()
  else if(e.code==='KeyF')setLight(!lightOn)
  else if(e.code==='Digit1')switchWeapon(0)
  else if(e.code==='Digit2')switchWeapon(1)
  else if(e.code==='Digit3')switchWeapon(2)
  else if(e.code==='Space'&&player.grounded){player.vy=5.8;player.grounded=false}
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{keys.clear();mouseDown=false})

function resize(){
  cam.aspect=innerWidth/innerHeight
  renderer.setPixelRatio(high?Math.min(devicePixelRatio,1.65):Math.min(devicePixelRatio,1) * .86)
  renderer.setSize(innerWidth,innerHeight,false)
  cam.fov=cam.aspect<.9?78:66
  cam.updateProjectionMatrix()
}
addEventListener('resize',resize)
resize()

function updateSimulation(dt){
  elapsed+=dt
  if(radioTimer>0){radioTimer-=dt;if(radioTimer<=0)ui.radioBox.hidden=true}
  if(hitmarkT>0){hitmarkT-=dt;if(hitmarkT<=0)ui.hitmark.classList.remove('show')}
  hurtFx=Math.max(0,hurtFx-dt*1.9)
  bileFx=Math.max(0,bileFx-dt*.42)
  lowFx=player.hp<35?(Math.sin(elapsed*6)*.22+.45):0
  ui.fxHurt.style.opacity=hurtFx.toFixed(2)
  ui.fxBile.style.opacity=Math.min(1,bileFx).toFixed(2)
  ui.fxLow.style.opacity=lowFx.toFixed(2)

  // Cooldowns & reload.
  shoveCd=Math.max(0,shoveCd-dt)
  fireCd=Math.max(0,fireCd-dt)
  if(player.tempHp>0)player.tempHp=Math.max(0,player.tempHp-dt*.9)

  if(reloadT>0){
    const def=WEAPON_DEFS[activeW],st=wState[activeW]
    reloadT-=dt
    ui.reloadBar.hidden=false
    ui.reloadFill.style.width=Math.round((1-Math.max(0,reloadT)/def.reload)*100)+'%'
    if(reloadT<=0){
      reloadT=0;ui.reloadBar.hidden=true
      const need=def.mag-st.mag
      const take=st.reserve===Infinity?need:Math.min(need,st.reserve)
      st.mag+=take
      if(st.reserve!==Infinity)st.reserve-=take
      updateAmmoUI()
    }
  }else ui.reloadBar.hidden=true

  // Player movement.
  const kF=(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0)
  const kS=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)
  const mF=clamp(kF+touch.joy.n,-1,1), mS=clamp(kS+touch.joy.x,-1,1)
  const mLen=Math.hypot(mF,mS)
  const sprint=keys.has('ShiftLeft')||keys.has('ShiftRight')
  const speed=(sprint?8.6:6.4)*(bileFx>0?.86:1)
  if(mLen>.05){
    const nf=mF/Math.max(1,mLen),ns=mS/Math.max(1,mLen)
    const dx=(ns*Math.cos(player.yaw)-nf*Math.sin(player.yaw))*speed*dt
    const dn=(ns*Math.sin(player.yaw)+nf*Math.cos(player.yaw))*speed*dt
    moveSlide(player,dx,dn)
    viewYawBob+=dt*(sprint?13:9.5)
  }
  if(!allowed(player.x,player.n))pushOut(player)

  // Gravity & jump.
  player.vy-=16.5*dt
  player.y+=player.vy*dt
  if(player.y<=1.72){player.y=1.72;player.vy=0;player.grounded=true}

  // Sync camera & weapon viewmodel.
  const bobY=mLen>.05&&player.grounded?Math.sin(viewYawBob)*.055:0
  cam.position.copy(V(player.x,player.n,player.y+bobY))
  cam.rotation.order='YXZ'
  cam.rotation.set(player.pitch,player.yaw,0)
  sky.position.copy(cam.position)
  viewmodel.update(dt,mLen>.05&&player.grounded,reloadT>0)

  // Continuous firing.
  const wantFire=mouseDown&&WEAPON_DEFS[activeW].auto||touch.isFiring()&&WEAPON_DEFS[activeW].auto||checkAutoFire()
  if(wantFire)fireWeapon()

  // Objective progression (explicit state machine: approach -> hold -> extract).
  const st=STAGES[stageIdx]
  const distObj=Math.hypot(player.x-st.target.x,player.n-st.target.n)
  if(stagePhase==='approach'){
    const arrived=distObj<=st.radius&&clearLine(player,st.target)
    if(st.sync){
      if(arrived)syncTime=Math.min(st.sync,syncTime+dt)
      ui.objSub.textContent=arrived?'同步中  '+Math.floor(syncTime/st.sync*100)+'%':syncTime>0?'回到光圈继续同步':st.desc
    }
    if(arrived&&syncTime>=st.sync){
      if(st.kind==='aid'){player.hp=Math.min(100,player.hp+40);medkits=Math.min(2,medkits+1)}
      if(!st.hold)SFX.sfxPickup()
      if(st.hold>0)startHoldout()
      else advanceStage()
    }
  }else if(stagePhase==='hold'){
    holdTimer=Math.max(0,holdTimer-dt)
    ui.objTitle.textContent=`${st.holdTitle} · ${Math.ceil(holdTimer)}s`
    if(stageIdx===FINAL){
      heliSfxT-=dt
      if(heliSfxT<=0){heliSfxT=.19;SFX.sfxHeli()}
      const p=clamp(1-holdTimer/st.hold,0,1)
      heli.group.visible=true
      heli.rotor.rotation.y+=dt*22
      heli.tailRotor.rotation.x+=dt*28
      const hx=164.5+(1-p)*140,hn=225.5+(1-p)*65,hy=42*(1-p*p)
      heli.group.position.copy(V(hx,hn,Math.max(.18,hy)))
      heli.group.rotation.y=Math.atan2(140,65)
      if(heli.navL)heli.navL.visible=Math.sin(elapsed*11)>0
      if(heli.navR)heli.navR.visible=Math.sin(elapsed*11)<=0
      if(holdTimer<=0){
        stagePhase='extract'
        heliLanded=true
        if(heli.searchCone){heli.searchCone.material.color.setHex(0x5aff96);heli.searchCone.material.opacity=.18}
        showRadio('直升机已降落在操场中央！快进入绿色撤离圈！',6)
        updateObjectiveUI()
      }
    }else if(holdTimer<=0){
      advanceStage()
    }
  }else if(stagePhase==='extract'){
    heli.rotor.rotation.y+=dt*24
    heli.tailRotor.rotation.x+=dt*30
    heli.group.position.copy(V(164.5,225.5,.18))
    if(heli.navL)heli.navL.visible=Math.sin(elapsed*11)>0
    if(heli.navR)heli.navR.visible=Math.sin(elapsed*11)<=0
    if(Math.hypot(player.x-164.5,player.n-225.5)<8.0)endGame(true)
  }

  // Director zombie spawning.
  if(hordeTimer>0)hordeTimer=Math.max(0,hordeTimer-dt)
  spawnTimer-=dt
  const activeCount=zombies.filter(z=>!z.dead).length
  const cap=stagePhase==='hold'||hordeTimer>0?(diff==='expert'?24:18):(diff==='expert'?14:10)
  if(spawnTimer<=0&&activeCount<cap){
    spawnTimer=stagePhase==='hold'||hordeTimer>0?1.35:3.2
    const roll=Math.random()
    const type=roll<.08?'boomer':roll<.16?'spitter':roll<.38?'runner':'common'
    spawnAroundPlayer(type,22,46)
  }

  // Update AI Survivors.
  for(let i=0;i<bots.length;i++){
    const b=bots[i]
    b.flashT=Math.max(0,b.flashT-dt)
    b.flash.visible=b.flashT>0
    if(b.downed){
      b.body.rotation.x=PI*.42
      if(Math.hypot(player.x-b.x,player.n-b.n)<2.9){
        b.reviveP+=dt*.7
        if(b.reviveP>=1){b.downed=false;b.hp=55;b.reviveP=0;b.body.rotation.x=0;SFX.sfxHeal();showRadio(`${b.name} 已拉起！`,2.4)}
      }
      continue
    }
    // Follow formation offset behind player.
    const ang=player.yaw+(i-1)*.75+PI
    const tx=player.x-Math.sin(ang)*3.4,tn=player.n+Math.cos(ang)*3.4
    const dp=Math.hypot(player.x-b.x,player.n-b.n)
    if(dp>26){
      // Teleport lagging bot onto nearest clear spot near player so squad never gets stranded.
      const sp={x:player.x+(Math.random()-.5)*3,n:player.n+(Math.random()-.5)*3}
      if(allowed(sp.x,sp.n)){b.x=sp.x;b.n=sp.n;b.path=[]}
    }
    if(Math.hypot(tx-b.x,tn-b.n)>1.5){
      b.pathT-=dt
      if(b.pathT<=0||!b.path.length){b.path=findPath(b.x,b.n,tx,tn);b.pathT=.75}
      const wp=b.path[0]||{x:tx,n:tn}
      const wx=wp.x-b.x,wn=wp.n-b.n,wd=Math.hypot(wx,wn)
      if(wd<1.3&&b.path.length>1)b.path.shift()
      if(wd>.1){
        const spd=Math.min(7.2,dp>9?7.2:5.8)
        moveSlide(b,wx/wd*spd*dt,wn/wd*spd*dt)
        b.yaw=Math.atan2(-wx,wn)
        b.anim+=dt*10
        b.legL.rotation.x=Math.sin(b.anim)*.5;b.legR.rotation.x=-Math.sin(b.anim)*.5
      }
    }
    // Shoot nearest visible infected within 34m.
    b.fireCd-=dt
    if(b.fireCd<=0){
      let targetZ=null,bestD=34
      for(const z of zombies){
        if(z.dead)continue
        const d=Math.hypot(z.x-b.x,z.n-b.n)
        if(d<bestD&&segmentClear(b.x,b.n,z.x,z.n,2.5)){bestD=d;targetZ=z}
      }
      if(targetZ){
        b.fireCd=.42+Math.random()*.28;b.flashT=.06
        b.yaw=Math.atan2(-(targetZ.x-b.x),targetZ.n-b.n)
        tracers.add(V(b.x,b.n,1.25),V(targetZ.x,targetZ.n,targetZ.headY*.7),0xffe6a4)
        damageZombie(targetZ,targetZ.type==='tank'?16:18,false)
      }
    }
    b.group.position.copy(V(b.x,b.n,.16))
    b.group.rotation.y=b.yaw
  }

  // Update Zombies.
  for(let i=zombies.length-1;i>=0;i--){
    const z=zombies[i]
    if(z.dead){
      z.deathT+=dt
      z.body.rotation.x=-Math.min(PI/2,z.deathT*3.8)
      z.group.position.y=.16-Math.max(0,z.deathT-.7)*.5
      if(z.deathT>2.2){disposeZombie(scene,z);zombies.splice(i,1)}
      continue
    }
    if(z.flash>0){
      z.flash-=dt
      for(const m of z.mats)m.emissive.setHex(z.flash>0?0x772218:0x000000)
    }
    // Knockback friction.
    if(Math.hypot(z.vx,z.vn)>.2){
      moveSlide(z,z.vx*dt,z.vn*dt)
      z.vx*=Math.max(0,1-dt*6);z.vn*=Math.max(0,1-dt*6)
    }
    z.attackCd=Math.max(0,z.attackCd-dt)
    const dx=player.x-z.x,dn=player.n-z.n,dist=Math.hypot(dx,dn)
    if(z.stun>0){
      z.stun-=dt
    }else{
      if(dist>1.65){
        z.pathT-=dt
        if(z.pathT<=0||!z.path.length){z.path=findPath(z.x,z.n,player.x,player.n);z.pathT=.75+Math.random()*.35}
        const wp=z.path[0]||{x:player.x,n:player.n}
        const wx=wp.x-z.x,wn=wp.n-z.n,wd=Math.hypot(wx,wn)
        if(wd<1.6&&z.path.length>1)z.path.shift()
        if(wd>.1){
          const spd=z.type==='spitter'&&dist<17&&dist>11?z.speed*.2:z.speed
          moveSlide(z,wx/wd*spd*dt,wn/wd*spd*dt)
          z.group.rotation.y=Math.atan2(-wx,wn)
          z.anim+=dt*(z.speed*2.1)
          z.legL.rotation.x=Math.sin(z.anim)*.6;z.legR.rotation.x=-Math.sin(z.anim)*.6
          z.armL.rotation.x=1.18+Math.sin(z.anim+1.1)*.26
          z.armR.rotation.x=1.18-Math.sin(z.anim+1.1)*.26
          if(z.head)z.head.rotation.z=Math.sin(z.anim*.55)*.14
        }
      }else if(z.attackCd<=0){
        z.attackCd=z.type==='tank'?1.2:.95
        z.armL.rotation.x=1.7;z.armR.rotation.x=1.7
        playerDamage(z.dmg)
      }
      // Special attacks.
      if(z.type==='spitter'){
        z.specialCd-=dt
        if(z.specialCd<=0&&dist>9&&dist<26&&segmentClear(z.x,z.n,player.x,player.n,2.5)){
          z.specialCd=5.2
          const t=.95
          projectiles.push(createProjectile(scene,z.x,z.n,1.65,dx/t,dn/t,4.8,'acid'))
        }
      }else if(z.type==='tank'){
        ui.tankBar.hidden=false
        ui.tankFill.style.width=Math.max(0,Math.round(z.hp/z.maxHp*100))+'%'
        z.specialCd-=dt
        if(z.specialCd<=0&&dist>13&&dist<36&&segmentClear(z.x,z.n,player.x,player.n,2.5)){
          z.specialCd=4.8
          const t=.88
          projectiles.push(createProjectile(scene,z.x,z.n,2.3,dx/t,dn/t,4.2,'rock'))
        }
      }
    }
    z.group.position.copy(V(z.x,z.n,.16))
  }

  // Update projectiles & acid puddles.
  for(let i=projectiles.length-1;i>=0;i--){
    const pr=projectiles[i];pr.life-=dt
    pr.vy-=11.5*dt
    pr.x+=pr.vx*dt;pr.n+=pr.vn*dt;pr.y+=pr.vy*dt
    pr.mesh.position.copy(V(pr.x,pr.n,pr.y))
    if(pr.kind==='rock')pr.mesh.rotation.x+=dt*6
    const hitP=Math.hypot(pr.x-player.x,pr.n-player.n)<1.5&&Math.abs(pr.y-1.2)<1.5
    if(hitP||pr.y<=.25||pr.life<=0){
      scene.remove(pr.mesh);projectiles.splice(i,1)
      if(pr.kind==='acid')puddles.push(createPuddle(scene,pr.x,pr.n,3.2))
      else if(hitP)playerDamage(18)
    }
  }
  for(let i=puddles.length-1;i>=0;i--){
    const pd=puddles[i];pd.life-=dt
    pd.mesh.material.opacity=(pd.life/pd.maxLife)*.5
    if(Math.hypot(player.x-pd.x,player.n-pd.n)<pd.radius){
      if(Math.random()<dt*3.2)playerDamage(4)
    }
    if(pd.life<=0){scene.remove(pd.mesh);pd.mesh.material.dispose();puddles.splice(i,1)}
  }

  // Update pickups.
  for(const p of pickups){
    if(p.taken){
      p.respawn-=dt
      if(p.respawn<=0){p.taken=false;p.group.visible=true}
      continue
    }
    p.bob+=dt*2.4
    p.mesh.position.y=.85+Math.sin(p.bob)*.14
    p.mesh.rotation.y+=dt*1.3
    if(Math.hypot(player.x-p.x,player.n-p.n)<2.3){
      let used=false
      if(p.kind==='ammo'){
        wState.forEach((ws,k)=>{const d=WEAPON_DEFS[k];if(d.reserve!==Infinity)ws.reserve=d.maxReserve})
        showRadio('弹药已补满！',2.2);used=true
      }else if(p.kind==='medkit'&&medkits<2){
        medkits++;showRadio('拾取急救包（+1）。',2.2);used=true
      }else if(p.kind==='pills'){
        player.tempHp=Math.min(60,player.tempHp+35);showRadio('服用止痛药（临时生命 +35）。',2.2);used=true
      }
      if(used){SFX.sfxPickup();p.taken=true;p.respawn=28;p.group.visible=false;updateAmmoUI()}
    }
  }

  tracers.update(dt)

  // Throttled navigation route guidance for minimap & 3D pin.
  const curStage=STAGES[stageIdx]
  guideT-=dt
  if(guideT<=0||guidePath.length>1&&Math.hypot(guidePath[0].x-player.x,guidePath[0].n-player.n)<1.2){
    guideT=.45
    guidePath=route(player,curStage.target)
  }

  // Beacon pulse & 3D projected objective pin.
  relay.tick(elapsed)
  beacon.mat.opacity=.09+Math.sin(elapsed*4)*.05
  const progress=stagePhase==='extract'?1:stagePhase==='hold'?1-holdTimer/curStage.hold:curStage.sync?syncTime/curStage.sync:0
  $('obj-banner').style.setProperty('--fill',Math.round(progress*100)+'%')
  const path=guidePath.length?guidePath:[curStage.target]
  const next=path[0]
  const meters=path.reduce((s,p,i)=>s+Math.hypot(p.x-(i?path[i-1]:player).x,p.n-(i?path[i-1]:player).n),0)
  const label=stagePhase==='extract'?'登机':curStage.short
  const yaw=Math.atan2(next.x-player.x,next.n-player.n)+player.yaw
  const off=Math.atan2(Math.sin(yaw),Math.cos(yaw))
  cam.updateMatrixWorld()
  const v=V(next.x,next.n,Math.min(4,1.92+meters*.06)).project(cam)
  const onScreen=v.z<1&&Math.abs(v.x)<.89
  ui.objPin.hidden=stagePhase==='hold'||(curStage.sync&&distObj<curStage.radius&&stageIdx===st.id)
  ui.objPinText.textContent=(onScreen?'':off>0?'向右  ›  ':'‹  向左  ')+label+'   '+Math.round(meters)+' m'
  const half=ui.objPin.offsetWidth/2+14
  ui.objPin.style.left=clamp(onScreen?(v.x+1)*innerWidth/2:off>0?innerWidth:0,half,innerWidth-half)+'px'
  ui.objPin.style.top=clamp(onScreen?(1-v.y)*innerHeight/2:innerHeight*.43,innerHeight*.31,innerHeight*.69)+'px'
  // Update HP & squad bars.
  ui.hpNum.textContent=String(Math.round(player.hp))
  ui.hpNum.style.color=player.hp<35?'#ff5c4c':player.hp<65?'#ffd464':'#62e388'
  ui.hpFill.style.width=player.hp+'%'
  ui.hpTemp.style.width=Math.min(100,player.tempHp)+'%'
  bots.forEach((b,i)=>{
    const el=$('mate-'+i),bar=$('mate-b-'+i)
    if(el&&bar){el.classList.toggle('down',b.downed);bar.style.width=Math.round(b.hp)+'%'}
  })
  minimap.draw(player,bots,zombies,pickups,curStage.target,stagePhase==='extract'?0x4dff88:curStage.color,elapsed,guidePath)
}

let lastT=performance.now()
function loop(now){
  requestAnimationFrame(loop)
  const dt=clamp((now-lastT)/1000,0,.05)
  lastT=now
  if(mode==='title'){
    heli.group.visible=true
    heli.group.position.copy(V(7,20.7,70))
    heli.group.rotation.y=-1.25
    heli.rotor.rotation.y+=dt*18
    heli.tailRotor.rotation.x+=dt*20
    // Atmospheric live campus orbit behind the title screen.
    const a=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.sin(now*.00017)
    cam.rotation.order='YXZ'
    cam.position.copy(V(-5+a*2.6,26+a*1.5,2.12))
    cam.lookAt(V(cam.aspect<1?-3:-24,95,10))
    sky.position.copy(cam.position)
  }else if(mode==='playing'){
    updateSimulation(dt)
  }
  if(mode==='playing'||mode==='title'){climate.render(dt);renderer.render(scene,cam)}
}
requestAnimationFrame(loop)

// Deterministic automated check hook.
if(location.hash==='#test'){
  window.__game={
    start:startPlay,
    state:()=>({mode,syncTime,stageIdx,stagePhase,holdActive:stagePhase==='hold',holdTimer,heliLanded,activeW,kills,headshots,shotsFired,shotsHit,hp:player.hp,medkits,x:player.x,n:player.n,yaw:player.yaw,mag:wState[activeW].mag,reserve:wState[activeW].reserve,zombies:zombies.filter(z=>!z.dead).length,bots:bots.length}),
    move:(x,n,yaw=0,pitch=-.02)=>{player.x=x;player.n=n;player.yaw=yaw;player.pitch=pitch;cam.position.copy(V(x,n,1.72));cam.rotation.order='YXZ';cam.rotation.set(pitch,yaw,0);sky.position.copy(cam.position)},
    spawn:(type,x,n)=>spawnZombie(type,x,n),
    clearZombies:()=>{while(zombies.length)disposeZombie(scene,zombies.pop())},
    shoot:()=>{fireCd=0;fireWeapon()},
    shove:()=>{shoveCd=0;doShove()},
    reload:startReload,
    heal:doHeal,
    ticks:n=>{for(let k=0;k<n&&mode==='playing';k++){player.hp=100;updateSimulation(.03)}},
    walk:p=>{player.hp=100;player.yaw=Math.atan2(player.x-p.x,p.n-player.n);keys.add('KeyW');updateSimulation(.024);keys.delete('KeyW')},
    fail:()=>endGame(false),
    setHp:v=>{player.hp=v},
    switchWeapon,
    route,clearLine,stages:STAGES,
    findPath,
    allowed,
    setStage:i=>{stageIdx=i;stagePhase='approach';holdTimer=0;heliLanded=false;tankSpawned=false;guideT=0;updateObjectiveUI();if(i===FINAL){player.x=156;player.n=205;player.yaw=Math.atan2(-(164.5-156),225.5-205);player.pitch=.04;startHoldout();zombies.filter(z=>z.type==='tank').forEach(z=>{z.x=164.5;z.n=236});holdTimer=14}},
    report:()=>({triangles:renderer.info.render.triangles,calls:renderer.info.render.calls,objects:campus.children.length}),
    step:s=>{for(let i=0;i<Math.ceil(s/.03);i++)updateSimulation(.03);climate.refresh();climate.render(0);renderer.render(scene,cam)},
    toggleAuto:()=>setAutoFire(!autoFire)
  }
}
