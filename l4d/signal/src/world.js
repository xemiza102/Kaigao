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
const sun=new T.DirectionalLight(0xffc496,1.2)
sun.target.position.set(65,0,-157)
sun.position.copy(sun.target.position).add(new T.Vector3(-227,191,218))
const shadow=sun.shadow
shadow.mapSize.setScalar(Math.min(renderer.capabilities.maxTextureSize,4096))
Object.assign(shadow.camera,{left:-240,right:240,top:207,bottom:-207,near:90,far:720})
shadow.camera.updateProjectionMatrix()
shadow.normalBias=.052;shadow.bias=-.00009;shadow.radius=1.7
sun.castShadow=true
const fill=new T.DirectionalLight(0xb8ddff,.11)
fill.position.set(2,4,-3)
scene.add(new T.HemisphereLight(0x8abbee,0x76a2b7,.96),sun,sun.target,fill)
scene.fog=new T.FogExp2('#508299',.0058)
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
const allowed=(x,n)=>x>-88.2&&x<223&&n>-19.4&&n<315&&!(x>98&&n<136)&&!obstacles.some(([a,b,c,d])=>x>a&&x<b&&n>c&&n<d)
function move(position,dx,dn){
  // Resolve a fast step in shorter increments so a tree, rail or wall cannot be skipped.
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dn)/.085))
  for(let i=0;i<count;i++){
    tryStep(position,position.x+dx/count,position.n,allowed)
    tryStep(position,position.x,position.n+dn/count,allowed)
  }
}

export function renderWorld(v){
 const {x,n,y,yaw,pitch}=v,cos=Math.cos(pitch)
 cam.position.copy(V(x,n,y))
 cam.lookAt(cam.position.clone().sub(new T.Vector3(Math.sin(yaw)*cos,Math.sin(pitch),Math.cos(yaw)*cos)))
 sky.position.copy(cam.position)
 floor.position.y=.05;floor.material.opacity=1
 draw()
}
export function resize(high){
 cam.aspect=innerWidth/innerHeight
 cam.fov=cam.aspect<1?84:73;cam.near=.055;cam.updateProjectionMatrix()
 renderer.setPixelRatio(Math.min(high?1.75:1,Math.sqrt((high?2180000:850000)/(innerHeight*innerWidth))))
 renderer.setSize(innerWidth,innerHeight,false)
}
export {renderer,move}
