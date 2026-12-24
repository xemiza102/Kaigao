import * as T from 'three'
import {play} from './foley.js'
const sphere=new T.SphereGeometry(1,24,16), cube=new T.BoxGeometry(), shard=new T.OctahedronGeometry(1)
const m=(color,glow=false)=>glow?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.49,metalness:.23})
const ink=m(0x151128),aqua=m(0x7dfff5,true),bone=m(0xe3edc0),brass=m(0xe3ae58),ice=m(0xeaffff,true)
function part(parent,geo,mat,x,y,z,w,h=w,d=w){
 const o=new T.Mesh(geo,mat);o.scale.set(w,h,d);o.position.set(x,y,z);parent.add(o);return o
}
const glowTex=(()=>{
 const c=document.createElement('canvas');c.width=c.height=128
 const g=c.getContext('2d'),f=g.createRadialGradient(64,64,1,64,64,63)
 for(const [p,a] of [[0,1],[.19,.65],[.48,.22],[1,0]])f.addColorStop(p,'rgba(255,255,255,'+a+')')
 g.fillStyle=f;g.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
})()
function halo(parent,x,y,z,color,size,opacity=.55){
 const o=new T.Sprite(new T.SpriteMaterial({map:glowTex,color,transparent:true,blending:T.AdditiveBlending,opacity,depthWrite:false}))
 o.position.set(x,y,z);o.scale.setScalar(size);parent.add(o);return o
}
function spore(strong){
 const group=new T.Group(),skin=m(strong?0x894fb0:0x2d9980),light=m(strong?0xff8477:0xd8ff55,true),glow=strong?0xff315a:0x95ff35
 part(group,sphere,skin,0,.01,0,.91,.83,.73)
 for(let i=0;i<8;i++){
  const a=i*.79
  const x=Math.sin(a),y=Math.cos(a)
  part(group,sphere,skin,.78*x,.72*y,-.12,.12,.15,.145)
  part(group,shard,light,.98*x,.9*y,-.16,.075,.14,.076).rotation.z=-a
 }
 for(const side of [-1,1]){
  const x=side*.32
  part(group,sphere,ink,x,.13,.625,.27,.235,.112).rotation.z=side*.26
  part(group,sphere,light,x,.13,.732,.128,.104,.048).rotation.z=side*.38
  part(group,cube,ink,x,.135,.78,.04,.125,.012).rotation.z=side*.18
  halo(group,x,.13,.79,glow,.67,.43)
  part(group,shard,skin,side*.75,-.5,.27,.16,.38,.2).rotation.z=side*.8
  for(let i=0;i<3;i++)part(group,shard,bone,side*(.76+i*.083),-.72+i*.052,.41,.04,.116,.056).rotation.z=side*.72
 }
 part(group,sphere,ink,0,-.31,.608,.428,.21,.095)
 for(let i=0;i<5;i++)part(group,shard,bone,(i-2)*.148,-.228,.696,.071,i%2?.084:.135,.054)
 for(let i=0;i<3;i++)part(group,cube,ink,-.43+i*.117,.492+.044*i,.515,.04,.127,.035).rotation.z=.33
 for(let i=0;i<3;i++)part(group,shard,skin,(i-1)*.24,-.77,.05,.21,.34-i*.046,.22)
 halo(group,0,0,-.3,glow,3,.34)
 return group
}
function relic(){
 const g=new T.Group(),steel=m(0x355978)
 for(let i=0;i<11;i++)part(g,new T.CylinderGeometry(.046,.049,.036,12),i%2?ink:steel,0,i*.036,0)
 for(const h of [.16,.36,.41,.52])part(g,new T.CylinderGeometry(.07,.066,.027,12),brass,0,h,0)
 for(const s of [-1,1]){
   part(g,shard,steel,.068*s,.59,0,.067,.24,.061).rotation.z=-s*.29
   part(g,shard,brass,.087*s,.62,.039,.025,.18,.021).rotation.z=-s*.29
   part(g,shard,aqua,.128*s,.762,0,.025,.11,.038).rotation.z=-s*.18
 }
 part(g,sphere,ice,0,.53,0,.054)
 part(g,shard,aqua,0,.87,0,.077,.33,.065)
 part(g,shard,ice,0,.87,.047,.027,.29,.022)
 halo(g,0,.87,0,0x14f7ff,.68,.7)
 halo(g,0,.54,.04,0x33dfff,.36,.78)
 for(let i=0;i<3;i++)part(g,new T.TorusGeometry(.098+i*.011,.006,6,32),aqua,0,.62+i*.074,0).rotation.x=1.16
 return g
}
export function spirits(renderer){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.02,15)
 scene.add(new T.HemisphereLight(0xe0f7ff,0x665589,2.1))
 const sun=new T.DirectionalLight(0xffedbd,2.34);sun.position.set(-1,3,2);scene.add(sun)
 const lamp=new T.PointLight(0x2afcff,1.6,4);lamp.position.set(.62,.42,-1);scene.add(lamp)
 const wand=relic();scene.add(wand)
 const mobs=[spore(false),spore(false),spore(true)]
 const particles=Array.from({length:54},()=>part(scene,shard,Math.random()<.5?aqua:ice,0,0,0,0))
 const arc=new T.Group();scene.add(arc)
 for(let i=0;i<5;i++){
   const mat=new T.MeshBasicMaterial({color:i?0x33edff:0xdbffff,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})
   part(arc,new T.RingGeometry(.85-i*.036,.87-i*.023,56,1,-1.21,2.42),mat,0,0,0,1)
 }
 let t=0,swipe=-1,hit=-1,spawn=.6,counter=0,total=0,damage=0,combo=0,streak=0
 const width=()=>Math.min(1,cam.aspect)
 function reset(){
  t=total=damage=combo=counter=streak=0;swipe=hit=-1;spawn=.8
  mobs.forEach(o=>{o.visible=false;scene.add(o)})
  particles.forEach(o=>{o.visible=false})
 }
 reset()
 function burst(o){
  for(const p of particles){
   if(p.visible&&Math.random()>.54)continue
   p.visible=true;p.position.copy(o.position)
   p.userData={life:.24+.41*Math.random(),v:new T.Vector3(Math.random()*2-1,Math.random()*2-1,Math.random()-.3)}
  }
 }
 function swing(){
  if(t-swipe<.39)return
  swipe=t;play('swipe',.55,1.28+Math.random()*.2)
  let struck=0
  for(const o of mobs){
    if(!o.visible||o.position.length()>2.66||o.stun>0)continue
    hit=t;struck++;o.hp--;o.stun=.42;burst(o)
    if(o.hp<=0){o.visible=false;total++;combo=t-streak<3.65?combo+1:1;streak=t}
  }
  if(struck)play('hit',.75,.84+Math.random()*.22)
 }
 let yaw=0,pitch=0,sway=0,lift=0
 function update(dt,walk,limit=10,look){
   const d=look.yaw-yaw
   sway=T.MathUtils.clamp(sway*Math.exp(-dt*4)+.44*Math.sin(d),-.35,.35)
   lift=T.MathUtils.clamp(lift*Math.exp(-dt*4)+.44*(look.pitch-pitch),-.19,.19)
   yaw=look.yaw;pitch=look.pitch
   t+=dt;spawn-=dt
   const current=mobs.filter(o=>o.visible)
   if(spawn<=0&&current.length+total<limit){
     const o=mobs[[0,1,2,1,0,2][counter%6]]
     if(!o.visible){
       o.visible=true;o.age=0;o.stun=0;o.hp=o===mobs[2]?2:1;o.next=3.7;o.lane=[0,-.52,.46,-.36,.42,0][counter%6]
       play(counter%2?'echo':'snarl',.32,.92+Math.random()*.2)
       spawn=2.7-.15*Math.min(5,counter);counter++
     }
   }
   let nearby=0
   for(const o of mobs){
     if(!o.visible)continue
     o.stun=Math.max(0,o.stun-dt);o.age+=dt
     const a=o.age,drift=a*2.3+o.lane*4,z=3.9-2.14*Math.min(1,a/2.9)+o.stun*2
     
     o.position.set((o.lane+.085*Math.sin(drift)+sway)*z*.6*width(),(.075*Math.sin(drift*1.7)+.042+lift)*z,-z)
     if(o.position.length()<=2.66&&!o.stun)nearby++
     o.rotation.set(.12*Math.sin(drift),-.25*o.lane+.17*Math.cos(drift),.12*Math.cos(drift))
     o.scale.setScalar(.234*Math.min(1,a*4)*Math.min(1,cam.aspect*1.55)*(o===mobs[2]?1.17:1))
     if(a>o.next){damage+=9;o.next+=2.7;play('snarl',.44,.86)}
   }
   for(const p of particles)if(p.visible){
     p.position.addScaledVector(p.userData.v,dt)
     p.userData.life-=dt;p.visible=p.userData.life>0
     p.scale.setScalar(.052*Math.max(0,p.userData.life));p.rotation.z+=dt*7
   }
   const age=t-swipe,u=Math.min(1,age/.39),cut=Math.sin(Math.PI*Math.pow(u,.72)),s=width()
   wand.position.set((.53-.83*cut)*s-.18*(1-s),-.79+.23*cut+.014*Math.sin(walk*6),-1.06)
   wand.rotation.set(-.68-.54*cut,0,-.22*s+cut*1.39+.017*Math.cos(4*t))
   wand.scale.setScalar(.93+.07*s)
   wand.rotation.z+=sway*.18
   arc.visible=age<.31
   if(arc.visible){
     arc.position.set(0,-.64,-.98);arc.rotation.z=-.64+age*4.4
     arc.scale.set(s,1,1);arc.children.forEach((o,i)=>o.material.opacity=(1-age/.31)*(i?.22:.86))
   }
   return {damage,total,nearby,combo:t-streak<3.65?combo:0,hit:t-hit<.16}
 }
 function draw(){
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
  renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,cam);renderer.autoClear=true
 }
 return {draw,update,swing,reset}
}
