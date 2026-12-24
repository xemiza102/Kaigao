import * as T from 'three'
function clouds(){
 const w=512,f=new Float32Array(w*w)
 let state=104
 for(let n=8;n<=256;n*=2){
  const v=Array.from({length:n*n},()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296))
  const at=(x,y)=>v[(x%n)+n*(y%n)]
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){
   const x=i*n/w,y=j*n/w,a=Math.floor(x),b=Math.floor(y)
   const u=(x-a)**2*(3-2*(x-a)),t=(y-b)**2*(3-2*(y-b))
   f[i+j*w]+=Math.pow(8/n,.78)*((at(a,b)*(1-u)+at(a+1,b)*u)*(1-t)+(at(a,b+1)*(1-u)+at(a+1,b+1)*u)*t)
  }
 }
 const noise=new T.DataTexture(Uint8Array.from(f,x=>Math.min(255,x*109)),w,w,T.RedFormat)
 noise.wrapS=noise.wrapT=T.RepeatWrapping
 noise.minFilter=T.LinearMipMapLinearFilter;noise.magFilter=T.LinearFilter
 noise.generateMipmaps=true;noise.needsUpdate=true
 return noise
}
export function skylight(){
 return new T.ShaderMaterial({
 uniforms:{air:{value:clouds()}},side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`varying vec3 dir;uniform sampler2D air;
 void main(){
  vec3 p=normalize(dir);float h=max(0.,p.y);
  vec3 paper=mix(vec3(.89,.92,.864),vec3(.68,.82,.855),smoothstep(-.96,.03,p.y));
  float shine=pow(max(0.,dot(p,normalize(vec3(-.6,.58,.65)))),8.);
  vec3 c=mix(vec3(.996,.912,.8),vec3(.21,.566,.91),smoothstep(.005,.26,h));
  c=mix(c,vec3(.021,.205,.528),smoothstep(.18,.84,h));
  vec2 q=p.xz*.29/(h+.19)+vec2(.7,.92);
  float n=texture2D(air,q).r+.103*texture2D(air,3.7*q).r;
  vec3 cloud=mix(vec3(.642,.791,.881),vec3(1.05,1.03,.96),smoothstep(.542,.718,n));
  c=mix(c,cloud,smoothstep(.54,.656,n)*smoothstep(.032,.166,h));
  c+=shine*vec3(.52,.31,.13);
  gl_FragColor=vec4(mix(paper,c,smoothstep(-.035,.012,p.y))*vec3(.23,.34,.46),1.);
  #include <colorspace_fragment>
 }`
 })
}
