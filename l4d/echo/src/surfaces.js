import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

function procedural(draw){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 draw(canvas.getContext('2d'))
 const tex=new T.CanvasTexture(canvas)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 return tex
}
export const contact=procedural(g=>{
 const a=g.createRadialGradient(128,128,0,128,128,128)
 a.addColorStop(0,'#ffffffff');a.addColorStop(.4,'#ffffffbc');a.addColorStop(1,'#ffffff00')
 g.fillStyle=a;g.fillRect(0,0,256,256)
})
let seed=414
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
function wear(fabric){
 return procedural(g=>{
  g.fillStyle='#d8d8d8';g.fillRect(0,0,256,256)
  for(let i=0;i<256;i++){
   g.fillStyle='rgba(0,0,0,'+(rnd()*.12)+')';g.fillRect(0,i,256,1)
   if(fabric)g.fillRect(i,0,1,256)
  }
  for(let j=0;j<460;j++){
   g.save()
   g.translate(rnd()*256,rnd()*256)
   g.rotate(rnd()*(fabric?3.14:.5))
   g.fillStyle=j%3?'#00000018':'#ffffff43'
   if(!fabric)g.fillRect(0,0,2+rnd()**4*54,rnd()*1.7)
   else {
    g.beginPath();g.ellipse(0,0,rnd()*12,rnd()*8,0,0,Math.PI*2);g.fill()
   }
   g.restore()
  }
  const d=g.getImageData(0,0,256,256)
  for(let i=0;i<d.data.length;i+=4){
   const a=(rnd()-.5)*66
   for(let j=0;j<3;j++)d.data[i+j]+=a
  }
  g.putImageData(d,0,0)
 })
}
export const cloth=wear(true),patina=wear(false)
export function edge(x,y,z){return new RoundedBoxGeometry(x,y,z,2,Math.min(.005,Math.min(x,y,z)*.3))}

// One shared, animated mission prop. A receiver, supply case or signal light
// replaces the former full-height translucent cylinder.
export function makeRelay(group){
 const rig=new T.Group(),shell=new T.MeshStandardMaterial({color:0x25333b,roughness:.56,metalness:.38,map:patina})
 const trim=new T.MeshStandardMaterial({color:0xe49037,map:patina})
 const light=new T.MeshBasicMaterial({color:0xffcc70})
 const box=(w,h,d,x,y,z,m,parent=rig)=>{
  const o=new T.Mesh(new RoundedBoxGeometry(w,h,d,1,.022),m)
  o.position.set(x,y,z);parent.add(o);return o
 }
 const radio=new T.Group(),caseBox=new T.Group()
 rig.add(radio,caseBox)
 box(.54,.96,.42,0,.48,0,shell,radio)
 box(.56,.11,.44,0,.91,0,trim,radio)
 box(.4,.23,.44,0,.63,0,light,radio)
 box(.026,.78,.026,.19,1.34,0,shell,radio)
 box(.05,.05,.05,.19,1.76,0,light,radio)
 for(let i=0;i<4;i++)box(.41,.025,.45,0,.2+.065*i,0,trim,radio)
 box(1.12,.56,.72,0,.28,0,shell,caseBox)
 box(1.14,.1,.74,0,.53,0,light,caseBox)
 for(const s of [-1,1])box(.085,.6,.76,.39*s,.3,0,trim,caseBox)
 rig.position.y=.18
 const diamond=new T.Mesh(new T.OctahedronGeometry(.23),light)
 diamond.position.y=2.2;rig.add(diamond)
 const base=new T.Mesh(new T.PlaneGeometry(2.4,2.4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:contact,color:0x02080c,transparent:true,depthWrite:false}))
 base.position.y=.04;rig.add(base)
 group.add(rig)
 return {set(stage,phase){
   rig.visible=phase!=='extract'
   radio.visible=!!(stage.hold||stage.sync)
   caseBox.visible=!radio.visible
   light.color.setHex(stage.color)
 },tick(t){diamond.rotation.y=t*1.7;diamond.position.y=(radio.visible?2.23:1.27)+Math.sin(t*3)*.115}}
}
