import * as T from 'three'

// Sample the model once. No external imagery, and no per-frame reflection pass.
function reflectCampus(renderer,scene,campus) {
 const probe=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const cube=new T.CubeCamera(.5,2300,probe)
 cube.position.set(0,7,-70)
 cube.update(renderer,scene)
 const seen=new Set()
 campus.traverse(o=>{
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m?.isMeshStandardMaterial || seen.has(m)) continue
   seen.add(m)
   const scale={'细砂石面':.015,'灰砖':.026,'灰泥':.006,'瓦面':.045,'树皮':.038,'塑胶与铺装':.008,'木纹':.012}[m.name]
   if(scale && m.map){m.bumpMap=m.map;m.bumpScale=scale}
   if(m.map)m.map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy())
   if(['蓝灰窗玻璃','暖灰幕墙反光','楼梯间玻璃'].includes(m.name)){
    const clear=m.name==='楼梯间玻璃'
    if(clear)m.opacity=.46
    m.onBeforeCompile=s=>{
     s.uniforms.reflectionAtlas={value:probe.texture}
     s.uniforms.reflectance={value:clear?.49:.32}
     s.fragmentShader='uniform samplerCube reflectionAtlas;uniform float reflectance;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 eyeDir=normalize(vViewPosition);
       vec3 reflected=inverseTransformDirection(reflect(-eyeDir,normal),viewMatrix);
       vec3 skyLight=textureCube(reflectionAtlas,reflected,1.15).rgb;
       float fresnel=pow(1.-clamp(dot(normal,eyeDir),0.,1.),3.);
       outgoingLight=mix(outgoingLight,skyLight*vec3(.58,.76,.87),reflectance+.38*fresnel);
       #include <opaque_fragment>
     `)
    }
   }
   m.needsUpdate=true
  }
 })
}

export function daylight(renderer,scene,camera,campus){
 reflectCampus(renderer,scene,campus)
 const size=new T.Vector2()
 const rt=new T.WebGLRenderTarget(1,1,{
  samples:Math.min(renderer.capabilities.maxSamples,2),
  depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)
 })
 const screen=new T.Scene(), ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const grade=new T.ShaderMaterial({
  uniforms:{frame:{value:rt.texture},zBuffer:{value:rt.depthTexture},size:{value:size},
    invProj:{value:camera.projectionMatrixInverse},focal:{value:1}},
  depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 vUv;
    void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader:`
   varying vec2 vUv;
   uniform mat4 invProj;
   uniform sampler2D frame;
   uniform highp sampler2D zBuffer;
   uniform vec2 size;
   uniform float focal;

   vec3 unproject(vec2 uv,float z){
    vec4 v=invProj*vec4(uv*2.-1.,z*2.-1.,1.);
    return v.xyz/v.w;
   }
   // Hemisphere sampling in view space, with a fixed world-space falloff.
   float contact(vec3 p,vec3 N){
    float scale=clamp(focal/max(.1,-p.z),2.,60.);
    float spin=6.28318*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec2 dir=vec2(cos(spin),sin(spin));
    float sum=0.;
    for(int i=0;i<10;i++){
      float t=(float(i)+.65)/10.;
      vec2 uv=vUv+floor(dir*(1.5+scale*1.45*t*t)+.5)/size;
      vec3 delta=unproject(uv,texture2D(zBuffer,uv).x)-p;
      float distanceTo=length(delta);
      float cosine=dot(delta,N)/max(.001,distanceTo);
      sum+=max(0.,cosine-.085)*(1.-smoothstep(.09,1.62,distanceTo));
      dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
    }
    return exp(-3.9*sum/10.);
   }
   void main(){
    vec3 color=texture2D(frame,vUv).rgb;
    float depth=texture2D(zBuffer,vUv).x;
    vec3 p=unproject(vUv,depth);
    vec3 N=normalize(cross(dFdx(p),dFdy(p)));
    if(depth<.999999 && -p.z<140.){
     float ao=contact(p,dot(N,p)>0.?-N:N);
     color*=mix(vec3(ao,ao*.98+.02,ao*.95+.05),vec3(1.),smoothstep(72.,140.,-p.z));
    }
    vec2 d=vUv-.5;
    color*=1.12-.74*dot(d,d); color+=vec3(.005,.012,.02);
    color=pow(max(color,vec3(.0)),vec3(1.035));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
   }`
 })
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),grade))
 renderer.info.autoReset=false
 let lastPose=null
 return function draw(){
   renderer.info.reset()
   renderer.getDrawingBufferSize(size)
   if(!size.x||!size.y)return
   rt.setSize(size.x,size.y)
   grade.uniforms.focal.value=camera.projectionMatrix.elements[5]*size.y*.5
   const pose=camera.position.toArray().concat(camera.quaternion.toArray(),camera.aspect,size.x,size.y).join()
   if(pose!==lastPose){
   lastPose=pose
   renderer.setRenderTarget(rt)
   renderer.render(scene,camera)
   renderer.setRenderTarget(null)
   }
   renderer.render(screen,ortho)
 }
}
