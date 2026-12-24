import * as T from 'three'
import {clouds} from '../world/sky.js'
import {lamps} from '../world/grounds.js'

const skyFragment=`
uniform sampler2D air;
uniform float time;
varying vec3 direction;
void main(){
 vec3 d=normalize(direction);
 float h=max(d.y,0.);
 vec3 sun=normalize(vec3(.43,.235,-1.));
 float s=max(0.,dot(d,sun));
 float light=pow(s,9.);
 vec3 dusk=mix(vec3(.49,.35,.31),vec3(.055,.127,.202),smoothstep(.0,.32,h));
 dusk=mix(dusk,vec3(.009,.023,.056),smoothstep(.28,.84,h));
 vec2 p=d.xz*.19/(h+.125)+vec2(time*.0007,.31);
 float n=texture2D(air,p).r+.22*texture2D(air,p*3.8).r+.07*texture2D(air,p*13.).r;
 float edge=smoothstep(.52,.76,n);
 vec3 storm=mix(vec3(.246,.249,.28),vec3(.022,.046,.076),smoothstep(.45,.84,n));
 storm+=vec3(1.,.45,.17)*light*(1.-edge)*.88;
 vec3 col=mix(dusk,storm,smoothstep(.436,.603,n)*smoothstep(.02,.13,h));
 col+=vec3(1.,.395,.103)*(light*.33+pow(s,80.)*.86+pow(s,670.)*1.5)*(1.-edge*.83);
 col+=vec3(1.,.85,.54)*smoothstep(.99956,.99974,s)*(1.-edge);
 gl_FragColor=vec4(mix(vec3(.28,.32,.374),col,smoothstep(-.04,.035,d.y)),1.);
 #include <colorspace_fragment>
}`
function halo(){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [t,a] of [[0,1],[.06,.94],[.13,.44],[.3,.146],[.6,.052],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
}
function cityLights(scene,campus){
 const map=halo()
 const lightMat=new T.SpriteMaterial({map,color:0xffb55d,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 const poolMat=new T.MeshBasicMaterial({map,color:0xffad49,transparent:true,opacity:.39,blending:T.AdditiveBlending,depthWrite:false})
 const pools=new T.InstancedMesh(new T.PlaneGeometry(13,13).rotateX(-Math.PI/2),poolMat,lamps.length)
 lamps.forEach(([x,n,y],i)=>{
  const bulb=new T.Sprite(lightMat)
  bulb.scale.setScalar(5.6);bulb.position.set(x,y,-n);bulb.layers.enable(1)
  scene.add(bulb)
  pools.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.27,-n))
 })
 scene.add(pools)
 const windows=new Set()
 campus.traverse(o=>{
  if(!o.isMesh)return
  const m=o.material
  if(o.parent.name.slice(0,2)!=='00'&&!['grass','pavers','asphalt','square','接触阴影'].includes(m.name))o.layers.enable(1)
  if(m.name==='蓝灰窗玻璃')windows.add(m)
 })
 let k=0
 for(const m of windows){
  if((k++%4)===0){
   m.emissive.setHex(0xffad55);m.emissiveIntensity=1.04
   m.emissiveMap=m.map
  }else{
   m.emissive.setHex(0x334861);m.emissiveIntensity=.48
  }
 }
}

// Re-project the reflected skyline into damp parts of the paving. The reflection
// camera sees static objects only and never re-renders the reflective ground.
export function weather(scene,cam,renderer,campus,mobile){
 const air={value:clouds()},time={value:0}
 const sky=new T.Mesh(new T.SphereGeometry(580,32,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{air,time},
  vertexShader:'varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:skyFragment
 }))
 sky.renderOrder=-5;sky.layers.enable(1)
 scene.add(sky)
 scene.fog=new T.FogExp2('#83929e',.0083)
 const sun=new T.DirectionalLight(0xffcb90,2.25)
 sun.target.position.set(60,0,-155)
 sun.position.copy(sun.target.position).add(new T.Vector3(139,144,-212))
 sun.castShadow=true;sun.shadow.mapSize.setScalar(mobile?1024:2048)
 Object.assign(sun.shadow.camera,{left:-240,right:240,top:220,bottom:-220,near:10,far:620})
 sun.shadow.normalBias=.075;sun.shadow.bias=-.00023
 const fill=new T.HemisphereLight(0xb1d3fa,0x706466,1.18)
 for(const o of [fill,sun])o.layers.enable(1)
 scene.add(fill,sun,sun.target)
 cityLights(scene,campus)
 const mirror=new T.PerspectiveCamera()
 mirror.layers.set(1)
 const rt=new T.WebGLRenderTarget(mobile?256:512,mobile?144:288)
 const projection={value:new T.Matrix4()}
 const mats=new Set()
 campus.traverse(o=>{
  const mat=o.material
  if(!mat||mats.has(mat)||!['pavers','asphalt','square'].includes(mat.name))return
  mats.add(mat);mat.roughness=.63
  mat.color.setScalar(.57)
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{mirrorMap:{value:rt.texture},projection,air})
   s.vertexShader='varying vec3 floorPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloorPos=(modelMatrix*vec4(position,1.)).xyz;')
   s.fragmentShader='varying vec3 floorPos; uniform sampler2D mirrorMap,air;uniform mat4 projection;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 q=floorPos.xz;
    float puddle=texture2D(air,q*.031).r;
    float bump=texture2D(air,q*.35).r;
    vec4 uvp=projection*vec4(floorPos.x,.18,floorPos.z,1.);
    vec2 m=uvp.xy/max(.01,uvp.w)*.5+.5;
    m+=vec2(.009,.045)*(bump-.45)+vec2(.006,.028)*(puddle-.51);
    vec3 mirrorColor=texture2D(mirrorMap,clamp(m,.001,.999)).rgb;
    float grazing=pow(1.-abs(normalize(cameraPosition-floorPos).y),3.);
    float wet=.09+.65*smoothstep(.46,.7,puddle+bump*.105);
    outgoingLight=mix(outgoingLight,mirrorColor*(.76+.26*bump),wet*(.37+.59*grazing));
    #include <opaque_fragment>`)
  }
 })
 const count=mobile?440:1040,points=new Float32Array(count*6)
 const rainGeom=new T.BufferGeometry()
 for(let i=0;i<points.length;i+=6){
  const x=Math.random()*40-20,y=Math.random()*21-7,z=Math.random()*40-20
  points.set([x,y,z,x+.052,y-.32,z+.024],i)
 }
 rainGeom.setAttribute('position',new T.BufferAttribute(points,3))
 const rain=new T.LineSegments(rainGeom,new T.LineBasicMaterial({color:0xe2f7ff,transparent:true,opacity:.17,depthWrite:false}))
 rain.frustumCulled=false;scene.add(rain)
 let frame=0, enabled=!mobile
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function render(dt){
  if(!reduced)time.value+=dt
  rain.visible=!reduced
  rain.position.copy(cam.position)
  if(!reduced)for(let i=0;i<points.length;i+=6){
   points[i+1]-=dt*12
   if(points[i+1]<-6)points[i+1]+=20
   points[i+4]=points[i+1]-.32
  }
  rainGeom.attributes.position.needsUpdate=true
  sky.position.copy(cam.position)
  if(frame++%(enabled?3:9)===0){
   mirror.position.copy(cam.position);mirror.position.y=.36-cam.position.y
   mirror.rotation.set(-cam.rotation.x,cam.rotation.y,0,'YXZ')
   mirror.projectionMatrix.copy(cam.projectionMatrix)
   mirror.updateMatrixWorld()
   projection.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
   const pending=renderer.shadowMap.needsUpdate
   renderer.shadowMap.needsUpdate=false
   renderer.setRenderTarget(rt)
   renderer.render(scene,mirror)
   renderer.setRenderTarget(null)
   renderer.shadowMap.needsUpdate=pending
  }
 }
 return {sky,render,refresh(){frame=0},quality(v){enabled=v;frame=0;rainGeom.setDrawRange(0,(v?count:Math.round(count*.48))*2)}}
}
