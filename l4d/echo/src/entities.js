import * as T from 'three'
import {cloth,contact} from './surfaces.js'
import {V} from '../world/kit.js'

export const ZOMBIE_TYPES={
  common:{name:'感染者',hp:65,speed:4.3,dmg:8,scale:1.0,radius:.52,headY:1.58,headR:.28,color:0x4b574d,skin:0x8e9b84,eye:0xff6633,score:10},
  runner:{name:'狂奔者',hp:48,speed:6.2,dmg:7,scale:.95,radius:.48,headY:1.48,headR:.27,color:0x2d323e,skin:0x958c84,eye:0xff3322,score:15},
  spitter:{name:'毒液者',hp:110,speed:3.9,dmg:9,scale:1.05,radius:.55,headY:1.65,headR:.3,color:0x274d33,skin:0x76b868,eye:0x7aff4a,score:40},
  boomer:{name:'胖子',hp:90,speed:3.1,dmg:10,scale:1.36,radius:.78,headY:1.85,headR:.34,color:0x5e4637,skin:0xb5a474,eye:0xffaa22,score:50},
  tank:{name:'暴君',hp:850,speed:4.7,dmg:22,scale:1.78,radius:1.05,headY:2.45,headR:.46,color:0x5e2524,skin:0x9e5e58,eye:0xff2020,score:300}
}

const geo={
  chest:new T.CylinderGeometry(.25,.19,.52,10),
  pelvis:new T.CylinderGeometry(.2,.18,.2,10),
  belt:new T.CylinderGeometry(.205,.205,.07,10),
  neck:new T.CylinderGeometry(.075,.095,.14,8),
  shoulder:new T.SphereGeometry(.115,8,6),
  skull:new T.SphereGeometry(.175,12,10),
  brow:new T.SphereGeometry(.11,10,6),
  jaw:new T.SphereGeometry(.091,10,6),
  mouthDark:new T.SphereGeometry(.047,10,6),
  eye:new T.SphereGeometry(.017,6,6),
  upperArm:new T.CapsuleGeometry(.066,.22,4,7),
  foreArm:new T.CapsuleGeometry(.056,.22,4,7),
  hand:new T.CapsuleGeometry(.045,.055,3,6),
  thigh:new T.CapsuleGeometry(.082,.26,4,7),
  shin:new T.CapsuleGeometry(.068,.26,4,7),
  boot:new T.BoxGeometry(.14,.1,.24),
  belly:new T.SphereGeometry(.38,12,10),
  boil:new T.SphereGeometry(.085,7,6),
  stain:new T.SphereGeometry(.11,9,6),
  vein:new T.BoxGeometry(.045,.28,.04),
  hood:new T.SphereGeometry(.195,10,8,0,Math.PI*2,0,Math.PI*.62),
  sac:new T.SphereGeometry(.14,9,7),
  // Survivor / props
  pack:new T.BoxGeometry(.34,.42,.18),
  bedroll:new T.CylinderGeometry(.065,.065,.36,8).rotateZ(Math.PI/2),
  capCrown:new T.SphereGeometry(.182,10,7,0,Math.PI*2,0,Math.PI*.55),
  capVisor:new T.BoxGeometry(.22,.025,.14),
  marker:new T.OctahedronGeometry(.085,0),
  shadow:new T.CircleGeometry(.55,14).rotateX(-Math.PI/2),
  puddle:new T.CircleGeometry(1,24).rotateX(-Math.PI/2),
  orb:new T.SphereGeometry(.28,8,8),
  rock:new T.DodecahedronGeometry(.48,0),
  // Pickups
  crate:new T.BoxGeometry(.68,.38,.44),
  crateLid:new T.BoxGeometry(.72,.08,.48),
  crateBand:new T.BoxGeometry(.7,.07,.46),
  crateHandle:new T.BoxGeometry(.04,.1,.18),
  kit:new T.BoxGeometry(.54,.4,.2),
  kitHandle:new T.BoxGeometry(.2,.06,.07),
  clasp:new T.BoxGeometry(.08,.07,.22),
  pills:new T.CylinderGeometry(.16,.16,.38,12),
  pillCap:new T.CylinderGeometry(.175,.175,.1,12),
  pillLabel:new T.CylinderGeometry(.165,.165,.18,12),
  ring:new T.RingGeometry(.62,.82,24).rotateX(-Math.PI/2)
}

const sharedShadowMat=new T.MeshBasicMaterial({color:0x05080d,map:contact,transparent:true,opacity:.7,depthWrite:false})
const matCache=new Map()
function stdMat(color,opts={}){
  const key=color+'|'+(opts.emissive||0)+'|'+(opts.ei||0)+'|'+(opts.rough??.85)+'|'+(opts.metal??.05)
  if(!matCache.has(key)){
    matCache.set(key,new T.MeshStandardMaterial({
      color,roughness:opts.rough??.85,metalness:opts.metal??.05,
      emissive:opts.emissive??0x000000,emissiveIntensity:opts.ei??0
    }))
  }
  return matCache.get(key)
}
function basicMat(color,opts={}){
  const key='b|'+color+'|'+(opts.opacity??1)
  if(!matCache.has(key)){
    matCache.set(key,new T.MeshBasicMaterial({
      color,
      transparent:opts.opacity!==undefined&&opts.opacity<1,
      opacity:opts.opacity??1,
      side:opts.side??T.FrontSide,
      depthWrite:opts.depthWrite??true
    }))
  }
  return matCache.get(key)
}

function buildZombieLeg(pantsMat,bootMat,ox){
  const leg=new T.Group()
  leg.position.set(ox,.72,0)
  const th=new T.Mesh(geo.thigh,pantsMat);th.position.set(0,-.17,0)
  const sh=new T.Mesh(geo.shin,pantsMat);sh.position.set(0,-.46,.02);sh.rotation.x=-.08
  const bt=new T.Mesh(geo.boot,bootMat);bt.position.set(0,-.64,-.06)
  leg.add(th,sh,bt)
  return leg
}

function buildZombieArm(skinMat,sleeveMat,ox,isTank=false){
  const arm=new T.Group()
  arm.position.set(ox,isTank?1.38:1.28,0)
  const sh=new T.Mesh(geo.shoulder,sleeveMat)
  if(isTank)sh.scale.set(1.7,1.45,1.65)
  const up=new T.Mesh(geo.upperArm,sleeveMat);up.position.set(0,-.18,0)
  const fa=new T.Mesh(geo.foreArm,skinMat);fa.position.set(0,-.42,-.05);fa.rotation.x=.22
  const hd=new T.Mesh(geo.hand,skinMat);hd.position.set(0,-.61,-.09)
  if(isTank){up.scale.set(1.55,1.25,1.55);fa.scale.set(1.9,1.42,1.9);hd.scale.set(2.1,1.8,2.1)}
  arm.add(sh,up,fa,hd)
  arm.rotation.x=1.22
  return arm
}

export function createZombie(type,x,n,diffMult=1){
  const def=ZOMBIE_TYPES[type]||ZOMBIE_TYPES.common
  const group=new T.Group()
  const body=new T.Group()
  group.add(body)

  const jitter=type==='common'?(Math.floor((Math.random()-.5)*18)<<16):0
  const shirt=stdMat(def.color).clone()
  if(type==='common')shirt.color.offsetHSL((Math.random()-.5)*.08,(Math.random()-.5)*.1,(Math.random()-.5)*.08)
  const skin=stdMat(def.skin).clone()
  const pants=stdMat(type==='tank'?0x3b2c2a:0x272d34).clone()
  shirt.map=cloth;pants.map=cloth;skin.map=cloth
  const bootMat=stdMat(0x1b1e22,{rough:.9})
  const beltMat=stdMat(0x3a2c20,{rough:.75})
  const bloodMat=stdMat(0x392822,{rough:.84})
  const mouthMat=basicMat(0x180e0e)
  const em=basicMat(def.eye)

  const chest=new T.Mesh(geo.chest,shirt)
  chest.position.set(0,1.08,type==='runner'?-.04:0)
  chest.scale.set(1,1,.72)
  if(type==='boomer'){chest.scale.set(1.52,1.15,1.55);chest.position.y=1.05}
  else if(type==='tank'){chest.scale.set(1.62,1.24,1.18);chest.position.y=1.18}
  else if(type==='runner'){chest.scale.set(.9,1.04,.66);chest.rotation.x=.16}
  else if(type==='spitter'){chest.scale.set(.86,1.06,.65);chest.rotation.x=.12}
  body.add(chest)

  const pelvis=new T.Mesh(geo.pelvis,pants)
  pelvis.position.set(0,.78,0);pelvis.scale.set(type==='boomer'?1.38:type==='tank'?1.28:1,1,type==='boomer'?1.25:.76)
  const belt=new T.Mesh(geo.belt,beltMat)
  belt.position.set(0,.87,0);belt.scale.set(type==='boomer'?1.42:type==='tank'?1.32:1,1,type==='boomer'?1.3:.78)
  body.add(pelvis,belt)

  // Bloodstains / tattered accents on common & runner.
  if(type==='common'||type==='runner'){
    const st1=new T.Mesh(geo.stain,bloodMat)
    st1.position.set(.06,1.13,-.159);st1.scale.set(.46,1.63,.21);st1.rotation.z=.54
    body.add(st1)
  }

  // Head assembly (group for shambling head tilt animation).
  const head=new T.Group()
  head.position.set(0,type==='runner'?1.48:type==='tank'?1.62:1.5,type==='runner'?-.13:type==='tank'?-.12:0)
  const neck=new T.Mesh(geo.neck,skin);neck.position.set(0,-.11,0);head.add(neck)
  const skull=new T.Mesh(geo.skull,skin);skull.scale.set(.92,1.08,1.02);head.add(skull)
  const brow=new T.Mesh(geo.brow,skin);brow.position.set(0,.045,-.145);brow.scale.set(1.12,.28,.38);head.add(brow)
  const jaw=new T.Mesh(geo.jaw,type==='spitter'?stdMat(0x52cc3a,{emissive:0x32aa1a,ei:.75}):skin)
  jaw.position.set(0,type==='spitter'?-.135:-.1,-.09)
  if(type==='spitter'){jaw.scale.set(1.15,1.25,1.18)}
  jaw.scale.multiply(new T.Vector3(1.08,.86,.83));head.add(jaw)
  const mDark=new T.Mesh(geo.mouthDark,type==='spitter'?basicMat(0x88ff4d):mouthMat)
  mDark.position.set(0,-.085,-.164);mDark.scale.set(1,.6,.32);head.add(mDark)
  const nose=new T.Mesh(geo.boil,skin)
  nose.position.set(0,-.028,-.178);nose.scale.set(.29,.55,.34);head.add(nose)
  if(type==='common'||type==='runner'){
    const hair=new T.Mesh(geo.hood,bootMat)
    hair.position.set(0,.047,.032);hair.scale.set(.92,.86,.95);hair.rotation.x=.42;head.add(hair)
    head.scale.set(.84,.91,.9)
    head.position.z-=.042
  }
  for(const sx of [-.065,.065]){
    const e=new T.Mesh(geo.eye,em)
    e.position.set(sx,.006,-.164);e.scale.set(1,.69,.72)
    head.add(e)
  }
  if(type==='common')head.rotation.z=(Math.random()-.5)*.22
  else if(type==='runner'){
    const hood=new T.Mesh(geo.hood,shirt)
    hood.position.set(0,.03,.02);hood.rotation.x=-.45
    head.add(hood)
  }else if(type==='tank'){
    head.scale.set(1.14,1.08,1.14)
    const scar=new T.Mesh(geo.vein,basicMat(0xff3828))
    scar.position.set(.05,.04,-.17);scar.rotation.z=.4;scar.scale.set(.5,.32,.5)
    head.add(scar)
  }
  body.add(head)

  // Archetype special silhouettes.
  if(type==='spitter'){
    const acidMat=stdMat(0x70ff48,{emissive:0x42cc22,ei:.95,rough:.35})
    const throat=new T.Mesh(geo.sac,acidMat)
    throat.position.set(0,1.32,-.14);throat.scale.set(1.05,1.25,1.0)
    const p1=new T.Mesh(geo.boil,acidMat);p1.position.set(-.18,1.28,-.06)
    const p2=new T.Mesh(geo.boil,acidMat);p2.position.set(.16,1.2,-.08);p2.scale.setScalar(.8)
    body.add(throat,p1,p2)
  }else if(type==='boomer'){
    const bileMat=stdMat(0x888f46,{emissive:0x4a420c,ei:.38,rough:.58})
    const belly=new T.Mesh(geo.belly,bileMat)
    belly.position.set(0,1.0,-.17);belly.scale.set(.92,.86,.88)
    const lobeL=new T.Mesh(geo.sac,bileMat);lobeL.position.set(-.2,.93,-.24);lobeL.scale.setScalar(.82)
    const lobeR=new T.Mesh(geo.sac,bileMat);lobeR.position.set(.18,1.04,-.23);lobeR.scale.setScalar(.7)
    const boil1=new T.Mesh(geo.boil,stdMat(0xd99224,{emissive:0x9c4e0a,ei:.7}))
    boil1.position.set(.14,1.24,-.22);boil1.scale.setScalar(.8)
    const boil2=new T.Mesh(geo.boil,stdMat(0x8fd838,{emissive:0x487a10,ei:.65}))
    boil2.position.set(-.22,1.15,-.17);boil2.scale.setScalar(.78)
    body.add(belly,lobeL,lobeR,boil1,boil2)
  }else if(type==='tank'){
    const veinMat=basicMat(0xe82c24)
    const trapL=new T.Mesh(geo.belly,skin);trapL.position.set(-.22,1.44,.03);trapL.scale.set(.62,.45,.56)
    const trapR=new T.Mesh(geo.belly,skin);trapR.position.set(.22,1.44,.03);trapR.scale.set(.62,.45,.56)
    const v1=new T.Mesh(geo.vein,veinMat);v1.position.set(-.1,1.26,-.26);v1.rotation.z=-.35
    const v2=new T.Mesh(geo.vein,veinMat);v2.position.set(.14,1.22,-.26);v2.rotation.z=.45
    body.add(trapL,trapR,v1,v2)
  }

  const armOx=type==='tank'?.44:type==='boomer'?.38:.29
  const armL=buildZombieArm(skin,shirt,-armOx,type==='tank')
  const armR=buildZombieArm(skin,shirt,armOx,type==='tank')
  if(type==='boomer'){armL.scale.set(1.22,.96,1.22);armR.scale.set(1.22,.96,1.22)}
  const legOx=type==='boomer'?.17:type==='tank'?.21:.13
  const legL=buildZombieLeg(pants,bootMat,-legOx)
  const legR=buildZombieLeg(pants,bootMat,legOx)
  if(type==='tank'){legL.scale.set(1.3,1.02,1.3);legR.scale.set(1.3,1.02,1.3)}
  body.add(armL,armR,legL,legR)

  const blob=new T.Mesh(geo.shadow,sharedShadowMat)
  blob.position.y=.055
  blob.scale.setScalar(def.scale*(type==='boomer'?1.28:1.12))
  group.add(blob)
  body.traverse(o=>{if(o.isMesh)o.receiveShadow=true})

  body.scale.setScalar(def.scale)
  if(type==='runner')body.rotation.x=.22
  else if(type==='tank')body.rotation.x=.12
  group.position.copy(V(x,n,.16))

  const hp=Math.round(def.hp*diffMult)
  return {
    type,name:def.name,group,body,head,armL,armR,legL,legR,blob,
    mats:[shirt,skin,pants],
    x,n,vx:0,vn:0,hp,maxHp:hp,
    speed:def.speed*(type==='common'?(.9+Math.random()*.22):1),
    dmg:Math.round(def.dmg*diffMult),
    radius:def.radius,headY:def.headY,headR:def.headR,score:def.score,
    anim:Math.random()*6.28,stun:0,flash:0,attackCd:0,specialCd:2+Math.random()*2.5,
    path:[],pathT:0,dead:false,deathT:0
  }
}

export function createSurvivor(name,x,n,jacketColor){
  const group=new T.Group()
  const body=new T.Group()
  group.add(body)
  const jacket=stdMat(jacketColor,{rough:.72})
  const skin=stdMat(0xdcb799,{rough:.7})
  const pants=stdMat(0x2a333f,{rough:.85})
  const bootMat=stdMat(0x1b1e22,{rough:.85})
  const hair=stdMat(0x241e1a,{rough:.9})
  const gloveMat=stdMat(0x20262c,{rough:.75})
  const packMat=stdMat(0x3a4236,{rough:.88})
  const rollMat=stdMat(0x6e6348,{rough:.88})
  const gunM=stdMat(0x252b33,{rough:.38,metal:.55})
  const railM=stdMat(0x4b5560,{rough:.42,metal:.48})

  // Torso & tactical backpack.
  const chest=new T.Mesh(geo.chest,jacket);chest.position.set(0,1.08,0);chest.scale.set(1.04,1,.74)
  const pelvis=new T.Mesh(geo.pelvis,pants);pelvis.position.set(0,.78,0);pelvis.scale.set(1,1,.76)
  const belt=new T.Mesh(geo.belt,gloveMat);belt.position.set(0,.87,0);belt.scale.set(1.02,1,.78)
  const pack=new T.Mesh(geo.pack,packMat);pack.position.set(0,1.12,.22)
  const roll=new T.Mesh(geo.bedroll,rollMat);roll.position.set(0,1.36,.22)
  body.add(chest,pelvis,belt,pack,roll)

  // Head + distinct headwear.
  const head=new T.Group();head.position.set(0,1.51,0)
  const neck=new T.Mesh(geo.neck,skin);neck.position.set(0,-.11,0)
  const skull=new T.Mesh(geo.skull,skin);skull.scale.set(.94,1.06,.98)
  const hairCap=new T.Mesh(geo.capCrown,name==='陈明'?stdMat(0x2f4e6d):name==='林悦'?stdMat(0x7c2d28):hair)
  hairCap.position.set(0,.035,0);hairCap.scale.set(1.02,1.04,1.05)
  head.add(neck,skull,hairCap)
  if(name==='陈明'||name==='周浩'){
    const visor=new T.Mesh(geo.capVisor,name==='陈明'?stdMat(0x28435e):stdMat(0x3a5e42))
    visor.position.set(0,.035,-.19)
    head.add(visor)
  }
  body.add(head)

  // Arms holding rifle.
  const armL=buildZombieArm(gloveMat,jacket,-.28,false)
  armL.rotation.set(1.12,0,.38)
  const armR=buildZombieArm(gloveMat,jacket,.28,false)
  armR.rotation.set(1.36,0,-.12)
  const legL=buildZombieLeg(pants,bootMat,-.13)
  const legR=buildZombieLeg(pants,bootMat,.13)

  // Detailed slung rifle.
  const gun=new T.Group();gun.position.set(.22,1.16,-.44)
  const gBody=new T.Mesh(new T.BoxGeometry(.065,.085,.38),gunM)
  const gBarrel=new T.Mesh(new T.CylinderGeometry(.014,.014,.3,6).rotateX(Math.PI/2),railM)
  gBarrel.position.set(0,.018,-.3)
  const gMag=new T.Mesh(new T.BoxGeometry(.032,.11,.052),railM)
  gMag.position.set(0,-.075,-.06);gMag.rotation.x=.2
  const gOptic=new T.Mesh(new T.BoxGeometry(.036,.04,.09),railM)
  gOptic.position.set(0,.058,-.02)
  const flash=new T.Mesh(geo.orb,basicMat(0xffd46e))
  flash.scale.setScalar(.38);flash.position.set(0,.018,-.48);flash.visible=false
  gun.add(gBody,gBarrel,gMag,gOptic,flash)

  // Subtle colored overhead squad beacon diamond so teammates stand out in dark scenes.
  const beacon=new T.Mesh(geo.marker,basicMat(jacketColor,{opacity:.9}))
  beacon.position.y=2.12
  body.add(armL,armR,legL,legR,gun,beacon)

  const blob=new T.Mesh(geo.shadow,sharedShadowMat);blob.position.y=.22;group.add(blob)
  group.position.copy(V(x,n,.16))

  return {
    name,group,body,legL,legR,flash,
    x,n,yaw:0,hp:100,maxHp:100,downed:false,reviveP:0,
    fireCd:.2,flashT:0,anim:Math.random()*6.28,path:[],pathT:0,
    color:'#'+jacketColor.toString(16).padStart(6,'0')
  }
}

export function createPickup(x,n,kind){
  const group=new T.Group()
  const mesh=new T.Group()
  let color
  if(kind==='ammo'){
    color=0x5bb8e8
    const box=new T.Mesh(geo.crate,stdMat(0x3a523c,{emissive:0x1b6ca0,ei:.42,rough:.48,metal:.35}))
    const lid=new T.Mesh(geo.crateLid,stdMat(0x2e4330,{rough:.44,metal:.42}))
    lid.position.y=.2
    const band=new T.Mesh(geo.crateBand,stdMat(0xd4ad42,{emissive:0x5e4a14,ei:.4,rough:.35,metal:.55}))
    band.position.y=.04
    const hL=new T.Mesh(geo.crateHandle,stdMat(0x202624,{metal:.6}));hL.position.set(-.36,.08,0)
    const hR=new T.Mesh(geo.crateHandle,stdMat(0x202624,{metal:.6}));hR.position.set(.36,.08,0)
    mesh.add(box,lid,band,hL,hR)
  }else if(kind==='medkit'){
    color=0x5be082
    const body=new T.Mesh(geo.kit,stdMat(0xf0f4f2,{emissive:0x22994c,ei:.4,rough:.42}))
    const handle=new T.Mesh(geo.kitHandle,stdMat(0x262c32,{rough:.5,metal:.3}))
    handle.position.y=.23
    const cL=new T.Mesh(geo.clasp,stdMat(0x7c868e,{metal:.65}));cL.position.set(-.18,.2,0)
    const cR=new T.Mesh(geo.clasp,stdMat(0x7c868e,{metal:.65}));cR.position.set(.18,.2,0)
    const cross1=new T.Mesh(new T.BoxGeometry(.26,.075,.23),basicMat(0xd8322a))
    const cross2=new T.Mesh(new T.BoxGeometry(.075,.26,.23),basicMat(0xd8322a))
    mesh.add(body,handle,cL,cR,cross1,cross2)
  }else{
    color=0xf0c954
    const bottle=new T.Mesh(geo.pills,stdMat(0xe88924,{emissive:0xa64e08,ei:.62,rough:.28}))
    const cap=new T.Mesh(geo.pillCap,stdMat(0xf4f4f0,{rough:.48}))
    cap.position.y=.22
    const label=new T.Mesh(geo.pillLabel,stdMat(0xf2efe4,{rough:.65}))
    label.position.y=-.02
    mesh.add(bottle,cap,label)
  }
  mesh.position.y=.9
  const ring=new T.Mesh(geo.ring,basicMat(color,{opacity:.65,side:T.DoubleSide,depthWrite:false}))
  ring.position.y=.26
  group.add(mesh,ring)
  group.position.copy(V(x,n,0))
  return {x,n,kind,group,mesh,ring,taken:false,bob:Math.random()*6.28,respawn:0}
}

export function createPuddle(scene,x,n,radius=3.0){
  const m=new T.Mesh(geo.puddle,new T.MeshBasicMaterial({color:0x62ff45,transparent:true,opacity:.48,depthWrite:false}))
  m.position.copy(V(x,n,.25))
  m.scale.setScalar(radius)
  scene.add(m)
  return {x,n,radius,mesh:m,life:4.6,maxLife:4.6}
}

export function createProjectile(scene,x,n,y,vx,vn,vy,kind='acid'){
  const isRock=kind==='rock'
  const m=new T.Mesh(
    isRock?geo.rock:geo.orb,
    isRock?stdMat(0x7d7a72,{rough:.9}):basicMat(0x7eff4d)
  )
  m.position.copy(V(x,n,y))
  scene.add(m)
  return {x,n,y,vx,vn,vy,kind,mesh:m,life:3.2}
}

export function createBeacon(scene){
  const g=new T.Group()
  const mat=new T.MeshBasicMaterial({color:0xf2c14e,transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false})
  const pillar=new T.Mesh(new T.CylinderGeometry(.22,.59,5,16,1,true),mat)
  pillar.position.y=2.6
  const ringMat=new T.MeshBasicMaterial({color:0xf2c14e,transparent:true,opacity:.6,side:T.DoubleSide,depthWrite:false})
  const ring=new T.Mesh(new T.RingGeometry(3.86,4,72).rotateX(-Math.PI/2),ringMat)
  ring.position.y=.29
  g.add(pillar,ring)
  scene.add(g)
  return {group:g,pillar,ring,mat,ringMat}
}

export function createHelicopter(scene){
  const g=new T.Group()
  const bodyM=stdMat(0x3a4a3f,{rough:.48,metal:.22})
  const darkM=stdMat(0x1f252b,{rough:.4,metal:.48})
  const stripeM=stdMat(0xebe7da,{rough:.55})
  const glassM=stdMat(0x1f3f54,{rough:.18,metal:.35,emissive:0x1b3c4a,ei:.62})
  const dashM=basicMat(0xffaa44,{opacity:.7})

  // Contoured fuselage cabin & tapered aerodynamic nose.
  const cabin=new T.Mesh(new T.BoxGeometry(3.15,2.25,5.9),bodyM);cabin.position.set(0,2.22,0)
  const roof=new T.Mesh(new T.BoxGeometry(2.75,.52,4.6),bodyM);roof.position.set(0,3.42,-.1)
  const stripe=new T.Mesh(new T.BoxGeometry(3.26,.42,6.05),stripeM);stripe.position.set(0,1.98,0)
  const nose=new T.Mesh(new T.SphereGeometry(1.48,14,10),bodyM)
  nose.scale.set(1.04,.74,1.35);nose.position.set(0,2.0,-3.2)
  const windshield=new T.Mesh(new T.BoxGeometry(2.65,1.2,1.65),glassM)
  windshield.position.set(0,2.55,-3.12);windshield.rotation.x=.42
  const dash=new T.Mesh(new T.BoxGeometry(1.9,.22,.45),dashM);dash.position.set(0,2.3,-3.2)
  // Twin side sliding door frames.
  for(const sx of [-1.6,1.6]){
    const door=new T.Mesh(new T.BoxGeometry(.08,1.55,2.1),darkM);door.position.set(sx,2.1,.2)
    const dGlass=new T.Mesh(new T.BoxGeometry(.1,.7,1.45),glassM);dGlass.position.set(sx,2.42,.2)
    g.add(door,dGlass)
  }
  // Twin overhead turbine pods.
  for(const sx of [-.88,.88]){
    const pod=new T.Mesh(new T.CylinderGeometry(.38,.44,2.8,10).rotateX(Math.PI/2),darkM)
    pod.position.set(sx,3.62,.35)
    g.add(pod)
  }
  // Tapered tail boom, angled vertical fin & horizontal stabilizer.
  const tail=new T.Mesh(new T.CylinderGeometry(.38,.78,7.2,10).rotateX(Math.PI/2),bodyM)
  tail.position.set(0,2.68,6.2)
  const fin=new T.Mesh(new T.BoxGeometry(.26,2.55,1.75),bodyM)
  fin.position.set(0,3.5,9.5);fin.rotation.x=-.35
  const hStab=new T.Mesh(new T.BoxGeometry(3.8,.16,1.05),bodyM)
  hStab.position.set(0,2.78,8.7)
  // Landing skids with angled struts.
  for(const sx of [-1.52,1.52]){
    const skid=new T.Mesh(new T.CylinderGeometry(.12,.12,6.4,8).rotateX(Math.PI/2),darkM)
    skid.position.set(sx,.26,-.2)
    const tip=new T.Mesh(new T.SphereGeometry(.12,8,6),darkM);tip.position.set(sx,.38,-3.42)
    g.add(skid,tip)
    for(const sz of [-1.8,1.7]){
      const strut=new T.Mesh(new T.CylinderGeometry(.08,.08,1.18,6),darkM)
      strut.position.set(sx*.86,.78,sz);strut.rotation.z=sx>0?.32:-.32
      g.add(strut)
    }
  }
  // 4-blade main rotor + hub + spinning tail rotor.
  const mast=new T.Mesh(new T.CylinderGeometry(.22,.28,.85,10),darkM);mast.position.set(0,3.88,-.15)
  const rotor=new T.Group();rotor.position.set(0,4.28,-.15)
  const hub=new T.Mesh(new T.CylinderGeometry(.42,.42,.2,10),darkM)
  const b1=new T.Mesh(new T.BoxGeometry(12.2,.08,.42),darkM)
  const b2=new T.Mesh(new T.BoxGeometry(.42,.08,12.2),darkM)
  rotor.add(hub,b1,b2)
  const tailRotor=new T.Group();tailRotor.position.set(.48,3.62,9.75)
  const tb1=new T.Mesh(new T.BoxGeometry(.1,2.35,.22),darkM)
  const tb2=new T.Mesh(new T.BoxGeometry(.1,.22,2.35),darkM)
  tailRotor.add(tb1,tb2)

  // Port red & starboard green nav strobe bulbs.
  const navL=new T.Mesh(new T.SphereGeometry(.2,8,6),basicMat(0xff3a2a))
  navL.position.set(-1.75,2.2,-1.1)
  const navR=new T.Mesh(new T.SphereGeometry(.2,8,6),basicMat(0x38ff7a))
  navR.position.set(1.75,2.2,-1.1)

  // Downward translucent searchlight cone.
  const searchCone=new T.Mesh(
    new T.ConeGeometry(4.8,20,14,1,true),
    new T.MeshBasicMaterial({color:0xfff2c6,transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide})
  )
  searchCone.position.set(0,-8.2,-2.2)

  const beaconL=new T.PointLight(0x4dff88,0,30);beaconL.position.set(0,1.2,0)
  g.add(cabin,roof,stripe,nose,windshield,dash,tail,fin,hStab,mast,rotor,tailRotor,navL,navR,searchCone,beaconL)
  g.visible=false
  scene.add(g)
  return {group:g,rotor,tailRotor,beaconL,searchCone,navL,navR}
}

export function disposeZombie(scene,z){
  scene.remove(z.group)
  for(const m of z.mats)m.dispose()
}
