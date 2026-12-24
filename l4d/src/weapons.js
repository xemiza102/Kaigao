import * as T from 'three'

export const WEAPON_DEFS=[
  {
    id:'rifle',name:'M16 步枪',short:'步枪',mag:30,reserve:180,maxReserve:210,
    fireRate:.105,damage:34,headMult:2.2,pellets:1,spread:.018,range:115,reload:1.55,auto:true,knockback:1.1
  },
  {
    id:'shotgun',name:'泵动霰弹枪',short:'霰弹',mag:8,reserve:48,maxReserve:56,
    fireRate:.72,damage:23,headMult:1.85,pellets:7,spread:.072,range:44,reload:1.85,auto:false,knockback:3.6
  },
  {
    id:'pistol',name:'战术手枪',short:'手枪',mag:15,reserve:Infinity,maxReserve:Infinity,
    fireRate:.19,damage:28,headMult:2.4,pellets:1,spread:.015,range:88,reload:1.15,auto:false,knockback:.8
  }
]

export function createWeaponState(){
  return WEAPON_DEFS.map(d=>({mag:d.mag,reserve:d.reserve}))
}

export function createViewmodel(){
  const root=new T.Group()
  const gunPivot=new T.Group()
  gunPivot.position.set(.26,-.24,-.48)
  root.add(gunPivot)

  const darkMat=new T.MeshStandardMaterial({color:0x323b45,roughness:.4,metalness:.55,emissive:0x11161c,emissiveIntensity:.35})
  const trimMat=new T.MeshStandardMaterial({color:0x5e6873,roughness:.38,metalness:.52,emissive:0x161c22,emissiveIntensity:.28})
  const steelMat=new T.MeshStandardMaterial({color:0x8a939e,roughness:.28,metalness:.68,emissive:0x1c2026,emissiveIntensity:.2})
  const woodMat=new T.MeshStandardMaterial({color:0x7c5334,roughness:.74,metalness:.06,emissive:0x22140a,emissiveIntensity:.22})
  const sleeveMat=new T.MeshStandardMaterial({color:0x2a3b48,roughness:.88,metalness:.04,emissive:0x0a1016,emissiveIntensity:.18})
  const gloveMat=new T.MeshStandardMaterial({color:0x1e2228,roughness:.76,metalness:.08,emissive:0x080a0d,emissiveIntensity:.15})
  const redDotMat=new T.MeshBasicMaterial({color:0xff3322})
  const tritiumMat=new T.MeshBasicMaterial({color:0x58ff7a})
  const flashMat=new T.MeshBasicMaterial({color:0xffcf6c,transparent:true,opacity:.92,depthWrite:false,side:T.DoubleSide})
  const flashCoreMat=new T.MeshBasicMaterial({color:0xfff6d2,transparent:true,opacity:.98,depthWrite:false})

  const makeHand=(px,py,pz,rx=0,ry=0,rz=0,scale=1)=>{
    const h=new T.Group()
    h.position.set(px,py,pz);h.rotation.set(rx,ry,rz);h.scale.setScalar(scale)
    const palm=new T.Mesh(new T.BoxGeometry(.064,.046,.076),gloveMat)
    const cuff=new T.Mesh(new T.CylinderGeometry(.029,.036,.36,8).rotateX(Math.PI/2),sleeveMat)
    cuff.position.set(-.018,-.046,.19);cuff.rotation.set(.26,-.12,0)
    h.add(palm,cuff)
    return h
  }

  // 1) M16 Rifle with holographic sight, glowing red dot, curved mag & gloved hands.
  const buildRifle=()=>{
    const g=new T.Group()
    const lower=new T.Mesh(new T.BoxGeometry(.058,.062,.34),darkMat);lower.position.set(0,-.01,.02)
    const upper=new T.Mesh(new T.BoxGeometry(.064,.05,.36),trimMat);upper.position.set(0,.032,.01)
    const port=new T.Mesh(new T.BoxGeometry(.014,.026,.09),steelMat);port.position.set(.032,.03,-.02)
    const rail=new T.Mesh(new T.BoxGeometry(.032,.014,.28),darkMat);rail.position.set(0,.062,.0)
    // Holographic reflex optic with glowing red reticle dot.
    const opticBase=new T.Mesh(new T.BoxGeometry(.042,.02,.085),darkMat);opticBase.position.set(0,.076,.02)
    const opticL=new T.Mesh(new T.BoxGeometry(.007,.044,.07),darkMat);opticL.position.set(-.019,.104,.02)
    const opticR=new T.Mesh(new T.BoxGeometry(.007,.044,.07),darkMat);opticR.position.set(.019,.104,.02)
    const opticTop=new T.Mesh(new T.BoxGeometry(.046,.007,.07),darkMat);opticTop.position.set(0,.126,.02)
    const reticle=new T.Mesh(new T.SphereGeometry(.0055,6,6),redDotMat);reticle.position.set(0,.104,.025)
    // Ribbed cylindrical handguard + front sight + barrel + flash hider.
    const handguard=new T.Mesh(new T.CylinderGeometry(.034,.036,.24,10).rotateX(Math.PI/2),darkMat)
    handguard.position.set(0,.022,-.26)
    for(let r=0;r<4;r++){
      const ring=new T.Mesh(new T.CylinderGeometry(.038,.038,.014,10).rotateX(Math.PI/2),trimMat)
      ring.position.set(0,.022,-.18-r*.052);g.add(ring)
    }
    const barrel=new T.Mesh(new T.CylinderGeometry(.011,.011,.36,8).rotateX(Math.PI/2),steelMat)
    barrel.position.set(0,.024,-.42)
    const hider=new T.Mesh(new T.CylinderGeometry(.017,.015,.055,8).rotateX(Math.PI/2),darkMat)
    hider.position.set(0,.024,-.59)
    const fSight=new T.Mesh(new T.BoxGeometry(.016,.058,.035),darkMat);fSight.position.set(0,.056,-.42)
    // Curved 2-segment magazine.
    const mag1=new T.Mesh(new T.BoxGeometry(.032,.075,.058),trimMat);mag1.position.set(0,-.068,-.09);mag1.rotation.x=.14
    const mag2=new T.Mesh(new T.BoxGeometry(.031,.07,.054),trimMat);mag2.position.set(0,-.125,-.108);mag2.rotation.x=.32
    // Pistol grip + buffer tube + buttstock.
    const grip=new T.Mesh(new T.BoxGeometry(.036,.105,.048),darkMat);grip.position.set(0,-.068,.12);grip.rotation.x=-.26
    const tube=new T.Mesh(new T.CylinderGeometry(.016,.016,.18,8).rotateX(Math.PI/2),trimMat);tube.position.set(0,.018,.25)
    const stock=new T.Mesh(new T.BoxGeometry(.048,.085,.17),darkMat);stock.position.set(0,-.01,.34)
    // Two gloved hands gripping rifle.
    const handR=makeHand(.008,-.072,.15,.18,0,0,.92)
    const handL=makeHand(-.022,-.028,-.22,.02,-.28,-.18,.9)
    g.add(lower,upper,port,rail,opticBase,opticL,opticR,opticTop,reticle,handguard,barrel,hider,fSight,mag1,mag2,grip,tube,stock,handR,handL)
    return g
  }

  // 2) Pump-Action Shotgun with sliding pump + left hand animation + fiber-optic bead sight.
  const pumpGroup=new T.Group()
  const buildShotgun=()=>{
    const g=new T.Group()
    const body=new T.Mesh(new T.BoxGeometry(.072,.092,.34),darkMat);body.position.set(0,.008,.0)
    const port=new T.Mesh(new T.BoxGeometry(.014,.032,.095),steelMat);port.position.set(.037,.02,-.02)
    const barrel=new T.Mesh(new T.CylinderGeometry(.018,.02,.56,10).rotateX(Math.PI/2),trimMat)
    barrel.position.set(0,.036,-.38)
    const rib=new T.Mesh(new T.BoxGeometry(.016,.01,.52),darkMat);rib.position.set(0,.056,-.36)
    const bead=new T.Mesh(new T.SphereGeometry(.007,6,6),tritiumMat);bead.position.set(0,.066,-.62)
    const tube=new T.Mesh(new T.CylinderGeometry(.015,.015,.42,8).rotateX(Math.PI/2),darkMat)
    tube.position.set(0,-.006,-.32)
    const cap=new T.Mesh(new T.CylinderGeometry(.019,.019,.04,8).rotateX(Math.PI/2),steelMat)
    cap.position.set(0,-.006,-.53)
    const stock=new T.Mesh(new T.BoxGeometry(.058,.082,.26),woodMat);stock.position.set(0,-.034,.25);stock.rotation.x=.14
    const handR=makeHand(.01,-.062,.15,.15,0,0,.98)

    // Animated sliding pump forend + left support hand.
    const pump=new T.Mesh(new T.CylinderGeometry(.032,.034,.18,10).rotateX(Math.PI/2),woodMat)
    pump.position.set(0,-.016,-.32)
    for(let r=0;r<4;r++){
      const groove=new T.Mesh(new T.CylinderGeometry(.036,.036,.012,10).rotateX(Math.PI/2),darkMat)
      groove.position.set(0,-.016,-.26-r*.04);pumpGroup.add(groove)
    }
    const handL=makeHand(-.022,-.042,-.28,.02,-.28,-.16,.9)
    pumpGroup.add(pump,handL)

    g.add(body,port,barrel,rib,bead,tube,cap,stock,handR,pumpGroup)
    return g
  }

  // 3) Tactical Pistol with animated blowback slide + 3-dot tritium sights + tactical light.
  const slideGroup=new T.Group()
  const buildPistol=()=>{
    const g=new T.Group()
    const slide=new T.Mesh(new T.BoxGeometry(.044,.048,.24),trimMat);slide.position.set(0,.028,-.04)
    const slideTop=new T.Mesh(new T.BoxGeometry(.036,.012,.22),steelMat);slideTop.position.set(0,.054,-.04)
    const rSightL=new T.Mesh(new T.SphereGeometry(.0042,5,5),tritiumMat);rSightL.position.set(-.012,.064,.055)
    const rSightR=new T.Mesh(new T.SphereGeometry(.0042,5,5),tritiumMat);rSightR.position.set(.012,.064,.055)
    const fSight=new T.Mesh(new T.SphereGeometry(.0048,5,5),tritiumMat);fSight.position.set(0,.064,-.145)
    slideGroup.add(slide,slideTop,rSightL,rSightR,fSight)

    const frame=new T.Mesh(new T.BoxGeometry(.04,.034,.2),darkMat);frame.position.set(0,-.006,-.03)
    const guard=new T.Mesh(new T.BoxGeometry(.016,.032,.072),darkMat);guard.position.set(0,-.032,-.02)
    const tacLight=new T.Mesh(new T.CylinderGeometry(.014,.014,.075,8).rotateX(Math.PI/2),darkMat)
    tacLight.position.set(0,-.028,-.105)
    const bezel=new T.Mesh(new T.CylinderGeometry(.012,.012,.012,8).rotateX(Math.PI/2),steelMat)
    bezel.position.set(0,-.028,-.146)
    const grip=new T.Mesh(new T.BoxGeometry(.038,.125,.058),darkMat);grip.position.set(0,-.07,.04);grip.rotation.x=-.22
    const magBase=new T.Mesh(new T.BoxGeometry(.042,.018,.062),trimMat);magBase.position.set(0,-.132,.054);magBase.rotation.x=-.22
    const handR=makeHand(.008,-.062,.08,.16,0,0,.92)
    const handL=makeHand(-.044,-.065,.02,.05,-.48,-.28,.9)
    g.add(slideGroup,frame,guard,tacLight,bezel,grip,magBase,handR,handL)
    return g
  }

  const models=[buildRifle(),buildShotgun(),buildPistol()]
  models.forEach((m,i)=>{m.visible=i===0;gunPivot.add(m)})

  // Crossed multi-blade star muzzle flash + hot core.
  const flash=new T.Group()
  const f1=new T.Mesh(new T.PlaneGeometry(.24,.06),flashMat)
  const f2=new T.Mesh(new T.PlaneGeometry(.06,.24),flashMat)
  const f3=new T.Mesh(new T.OctahedronGeometry(.055,0),flashCoreMat)
  flash.add(f1,f2,f3)
  flash.position.set(0,.026,-.64);flash.visible=false
  gunPivot.add(flash)

  const flashLight=new T.PointLight(0xffb850,0,16)
  flashLight.position.set(0,.05,-.62)
  gunPivot.add(flashLight)

  let recoil=0,shove=0,reloadDip=0,flashT=0,bobT=0,active=0,pumpAnim=0,slideAnim=0

  return {
    root,
    setWeapon(i){
      active=i
      pumpAnim=0;slideAnim=0
      pumpGroup.position.z=0
      slideGroup.position.z=0
      models.forEach((m,k)=>{m.visible=k===i})
      flash.position.set(0,i===1?.036:i===2?.03:.026,i===1?-.7:i===2?-.26:-.64)
    },
    triggerFire(){
      recoil=1;flashT=.055;flash.visible=true
      flash.rotation.z=Math.random()*6.28
      flash.scale.setScalar(active===1?1.5:active===2?.76:1.05)
      flashLight.intensity=active===1?4.4:2.8
      if(active===1)pumpAnim=1
      else if(active===2)slideAnim=1
    },
    triggerShove(){shove=1},
    update(dt,moving,reloading){
      if(moving)bobT+=dt*9.5
      recoil=Math.max(0,recoil-dt*8.5)
      shove=Math.max(0,shove-dt*4.2)
      pumpAnim=Math.max(0,pumpAnim-dt*1.9)
      slideAnim=Math.max(0,slideAnim-dt*7.5)
      reloadDip=T.MathUtils.lerp(reloadDip,reloading?1:0,Math.min(1,dt*10))
      if(flashT>0){
        flashT-=dt
        if(flashT<=0){flash.visible=false;flashLight.intensity=0}
      }
      // Pump-action rack back/forward on shotgun after shot.
      pumpGroup.position.z=active===1&&pumpAnim>0&&pumpAnim<.78?Math.sin((pumpAnim/.78)*Math.PI)*.105:0
      // Blowback slide kick on pistol.
      slideGroup.position.z=active===2?slideAnim*.058:0

      const bx=Math.sin(bobT)*(moving?.012:.002)
      const by=Math.abs(Math.cos(bobT))*(moving?.01:.002)
      const shoveSwing=Math.sin(shove*Math.PI)
      gunPivot.position.set(
        .26+bx-shoveSwing*.22,
        -.24-by-reloadDip*.16-shoveSwing*.04,
        -.48+recoil*(active===1?.095:.055)+shoveSwing*.08
      )
      gunPivot.rotation.set(
        recoil*(active===1?.2:.09)-reloadDip*.62,
        shoveSwing*.95,
        shoveSwing*.45-reloadDip*.35
      )
    }
  }
}

export class TracerPool{
  constructor(scene){
    this.scene=scene
    this.items=[]
    this.mat=new T.LineBasicMaterial({color:0xffdf88,transparent:true,opacity:.85})
  }
  add(from,to,color=0xffdf88){
    const g=new T.BufferGeometry().setFromPoints([from.clone(),to.clone()])
    const mat=color===0xffdf88?this.mat:new T.LineBasicMaterial({color,transparent:true,opacity:.85})
    const line=new T.Line(g,mat)
    this.scene.add(line)
    this.items.push({line,mat,life:.075})
  }
  update(dt){
    for(let i=this.items.length-1;i>=0;i--){
      const it=this.items[i];it.life-=dt
      if(it.life<=0){
        this.scene.remove(it.line);it.line.geometry.dispose()
        if(it.mat!==this.mat)it.mat.dispose()
        this.items.splice(i,1)
      }else if(it.mat!==this.mat){
        it.mat.opacity=it.life/.075
      }
    }
  }
  clear(){
    for(const it of this.items){
      this.scene.remove(it.line);it.line.geometry.dispose()
      if(it.mat!==this.mat)it.mat.dispose()
    }
    this.items.length=0
  }
}
