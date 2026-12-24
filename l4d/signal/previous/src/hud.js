import {lanes} from '../../src/lanes.js'

export function createMinimap(canvas){
  const ctx=canvas.getContext('2d')
  const W=canvas.width,H=canvas.height
  // Bounds of campus site: x in [-91, 226], n in [-20, 318].
  const minX=-94,maxX=229,minN=-24,maxN=322
  const toU=x=>((x-minX)/(maxX-minX))*W
  const toV=n=>H-((n-minN)/(maxN-minN))*H

  const bg=document.createElement('canvas')
  bg.width=W;bg.height=H
  const b=bg.getContext('2d')
  b.fillStyle='rgba(10,16,24,.78)'
  b.fillRect(0,0,W,H)
  // Campus L-shape silhouette.
  b.fillStyle='rgba(36,52,64,.82)'
  b.beginPath()
  for(const [i,[x,n]] of [[-91,-20],[101,-20],[101,134],[226,134],[226,318],[-81,318],[-81,200],[-84,200],[-84,67],[-91,67]].entries()){
    if(i===0)b.moveTo(toU(x),toV(n));else b.lineTo(toU(x),toV(n))
  }
  b.closePath();b.fill()
  // Football field accent.
  b.fillStyle='rgba(46,112,62,.65)'
  b.fillRect(toU(130),toV(278),toU(199)-toU(130),toV(173)-toV(278))
  // Roads.
  b.strokeStyle='rgba(182,198,210,.55)'
  for(const l of lanes){
    b.lineWidth=Math.max(1.2,l.width*.34)
    b.beginPath()
    l.line.forEach(([x,n],i)=>{if(i===0)b.moveTo(toU(x),toV(n));else b.lineTo(toU(x),toV(n))})
    b.stroke()
  }

  return {
    draw(player,bots,zombies,pickups,target,stageColor,t,route){
      ctx.clearRect(0,0,W,H)
      ctx.drawImage(bg,0,0)
      // Optional navigation route.
      if(route&&route.length){
        ctx.save()
        ctx.strokeStyle='rgba(255,222,118,.82)'
        ctx.lineWidth=1.8
        ctx.setLineDash([3,2])
        ctx.beginPath()
        ctx.moveTo(toU(player.x),toV(player.n))
        for(const pt of route)ctx.lineTo(toU(pt.x),toV(pt.n))
        if(target)ctx.lineTo(toU(target.x),toV(target.n))
        ctx.stroke()
        ctx.setLineDash([])
        ctx.restore()
      }
      // Pickups.
      for(const p of pickups){
        if(p.taken)continue
        ctx.fillStyle=p.kind==='ammo'?'#5bb8e8':p.kind==='medkit'?'#5be082':'#f0c954'
        ctx.fillRect(toU(p.x)-1.5,toV(p.n)-1.5,3,3)
      }
      // Objective pulse.
      if(target){
        const ox=toU(target.x),oy=toV(target.n)
        const r=4+Math.sin(t*5)*2
        ctx.strokeStyle='#'+stageColor.toString(16).padStart(6,'0')
        ctx.lineWidth=2
        ctx.beginPath();ctx.arc(ox,oy,r,0,Math.PI*2);ctx.stroke()
        ctx.fillStyle=ctx.strokeStyle
        ctx.beginPath();ctx.arc(ox,oy,2.6,0,Math.PI*2);ctx.fill()
      }
      // Zombies.
      for(const z of zombies){
        if(z.dead)continue
        ctx.fillStyle=z.type==='tank'?'#ff2222':z.type==='boomer'?'#ffaa22':z.type==='spitter'?'#7eff4d':'#e04b3d'
        const s=z.type==='tank'?3.4:z.type==='common'||z.type==='runner'?1.8:2.5
        ctx.beginPath();ctx.arc(toU(z.x),toV(z.n),s,0,Math.PI*2);ctx.fill()
      }
      // Bots.
      for(const bot of bots){
        ctx.fillStyle=bot.downed?'#e8483c':'#58d68d'
        ctx.beginPath();ctx.arc(toU(bot.x),toV(bot.n),2.5,0,Math.PI*2);ctx.fill()
      }
      // Player + look cone.
      const px=toU(player.x),py=toV(player.n)
      const dirX=-Math.sin(player.yaw),dirY=-Math.cos(player.yaw)
      const ang=Math.atan2(dirY,dirX)
      ctx.fillStyle='rgba(255,244,194,.22)'
      ctx.beginPath();ctx.moveTo(px,py);ctx.arc(px,py,16,ang-.42,ang+.42);ctx.closePath();ctx.fill()
      ctx.fillStyle='#fff6cf'
      ctx.beginPath();ctx.arc(px,py,3,0,Math.PI*2);ctx.fill()
    }
  }
}

export function bindTouchControls(el,{onLook,onFire,onShove,onReload,onHeal,onSwitch,onToggleAuto,onToggleLight}){
  const joy={x:0,n:0,active:false,id:null,cx:0,cy:0}
  const joyZone=el.joyZone,joyBase=el.joyBase,joyKnob=el.joyKnob
  const lookZone=el.lookZone
  const MAX_R=40

  const setKnob=(dx,dy)=>{
    joyKnob.style.transform=`translate(${Math.round(dx)}px,${Math.round(dy)}px)`
  }
  const resetJoy=()=>{
    joy.active=false;joy.id=null;joy.x=0;joy.n=0
    joyBase.classList.remove('active')
    setKnob(0,0)
  }

  joyZone.addEventListener('pointerdown',e=>{
    e.preventDefault()
    if(joy.id!==null)return
    joy.id=e.pointerId;joy.active=true
    const rect=joyBase.getBoundingClientRect()
    joy.cx=rect.left+rect.width/2;joy.cy=rect.top+rect.height/2
    // If tapped far away from default ring, center logic at touch origin so thumb can immediately drag.
    if(Math.hypot(e.clientX-joy.cx,e.clientY-joy.cy)>56){
      joy.cx=e.clientX;joy.cy=e.clientY
    }
    joyBase.classList.add('active')
    joyZone.setPointerCapture(e.pointerId)
    updateJoy(e.clientX,e.clientY)
  })
  const updateJoy=(cx,cy)=>{
    let dx=cx-joy.cx,dy=cy-joy.cy
    const len=Math.hypot(dx,dy)
    if(len>MAX_R){dx=dx*MAX_R/len;dy=dy*MAX_R/len}
    joy.x=dx/MAX_R;joy.n=-dy/MAX_R
    setKnob(dx,dy)
  }
  joyZone.addEventListener('pointermove',e=>{
    if(e.pointerId!==joy.id)return
    e.preventDefault()
    updateJoy(e.clientX,e.clientY)
  })
  const endJoy=e=>{if(e.pointerId===joy.id)resetJoy()}
  joyZone.addEventListener('pointerup',endJoy)
  joyZone.addEventListener('pointercancel',endJoy)
  joyZone.addEventListener('lostpointercapture',endJoy)

  const lookIds=new Map()
  lookZone.addEventListener('pointerdown',e=>{
    if(lookIds.size>0)return
    e.preventDefault()
    lookIds.set(e.pointerId,[e.clientX,e.clientY])
    lookZone.setPointerCapture(e.pointerId)
  })
  lookZone.addEventListener('pointermove',e=>{
    if(!lookIds.has(e.pointerId))return
    e.preventDefault()
    const [ox,oy]=lookIds.get(e.pointerId)
    lookIds.set(e.pointerId,[e.clientX,e.clientY])
    onLook(e.clientX-ox,e.clientY-oy,e.pointerType==='touch')
  })
  const endLook=e=>lookIds.delete(e.pointerId)
  lookZone.addEventListener('pointerup',endLook)
  lookZone.addEventListener('pointercancel',endLook)
  lookZone.addEventListener('lostpointercapture',endLook)

  let fireDown=false
  const firePtrs=new Set()
  el.btnFire.addEventListener('pointerdown',e=>{
    e.preventDefault();e.stopPropagation()
    firePtrs.add(e.pointerId);fireDown=true
    el.btnFire.classList.add('down')
    el.btnFire.setPointerCapture(e.pointerId)
    onFire(true)
  })
  const endFire=e=>{
    firePtrs.delete(e.pointerId)
    if(!firePtrs.size){fireDown=false;el.btnFire.classList.remove('down');onFire(false)}
  }
  el.btnFire.addEventListener('pointerup',endFire)
  el.btnFire.addEventListener('pointercancel',endFire)
  el.btnFire.addEventListener('lostpointercapture',endFire)

  const tap=(btn,fn)=>{
    let last=0
    btn.addEventListener('pointerdown',e=>{
      e.preventDefault();e.stopPropagation()
      btn.classList.add('down')
      last=performance.now()
      fn()
    })
    btn.addEventListener('pointerup',()=>btn.classList.remove('down'))
    btn.addEventListener('pointercancel',()=>btn.classList.remove('down'))
    btn.addEventListener('click',e=>{
      e.stopPropagation()
      if(performance.now()-last>350)fn()
    })
  }
  tap(el.btnShove,onShove)
  tap(el.btnReload,onReload)
  tap(el.btnHeal,onHeal)
  tap(el.btnAuto,onToggleAuto)
  tap(el.btnLight,onToggleLight)
  el.weaponBtns.forEach((b,i)=>tap(b,()=>onSwitch(i)))

  return {joy,isFiring:()=>fireDown,reset:()=>{resetJoy();firePtrs.clear();fireDown=false;el.btnFire.classList.remove('down')}}
}
