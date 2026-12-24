import * as T from 'three'
// All surface variation is independent of the original model's placement random stream.
let state=8497
function sample(a=0,b=1){state=(Math.imul(state,1664525)+1013904223)>>>0;return a+(b-a)*state/4294967296}
function texture(w,h,paint){
 const c=document.createElement('canvas')
 c.width=w;c.height=h;paint(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
 map.colorSpace=T.SRGBColorSpace
 return map
}
function grain(g,w,h,amplitude){
 const a=g.getImageData(0,0,w,h)
 for(let i=0;i<a.data.length;i+=4){
  const v=(sample()+sample()-1)*amplitude
  for(let j=0;j<3;j++)a.data[i+j]+=v
 }
 g.putImageData(a,0,0)
}
function surface(name,span,draw,props={}){
 const m=new T.MeshStandardMaterial({map:texture(512,512,draw),vertexColors:true,roughness:.9,...props})
 m.userData.span=span;m.name=name
 return m
}
function blocks(nx,ny,gap,contrast,stagger){
 return (g,w,h)=>{
  g.fillStyle='#b8ae9e';g.fillRect(0,0,w,h)
  let dx=w/nx,dy=h/ny
  for(let j=0;j<ny;j++)for(let i=-1;i<nx;i++){
   const v=255-sample(1,contrast)
   const x=(i+(stagger&&j%2?.5:0))*dx,y=j*dy
   g.fillStyle='rgb('+v+','+v+','+(v-sample(0,4))+')'
   g.fillRect(x+gap,y+gap,dx-gap,dy-gap)
   g.fillStyle='#71645631';g.fillRect(x+gap,y+gap,dx-gap,1.5)
   g.fillStyle='#ffffffb0';g.fillRect(x+gap,y+dy-1.35,dx-gap,1.35)
  }
  grain(g,w,h,19)
 }
}
const wall=surface('细砂石面',3.6,blocks(4,8,1.04,12,false))
const masonry=surface('灰砖',2.08,blocks(8,24,2.1,46,true))
const ceramic=surface('瓦面',3.8,blocks(17,12,2.6,21,false),{roughness:.65})
const plaster=surface('灰泥',1.45,(g,w,h)=>{
 g.fillStyle='#fafafa';g.fillRect(0,0,w,h);grain(g,w,h,18)
})
const wood=surface('木纹',1.2,(g,w,h)=>{
 g.fillStyle='#f4efe9';g.fillRect(0,0,w,h)
 for(let i=0;i<1230;i++){
  g.fillStyle=sample()>.5?'#4714022a':'#fff0c465';g.fillRect(sample(0,w),sample(0,h),sample(5,390),sample(.7,2.5))
 }
 grain(g,w,h,19)
})
const bark=surface('树皮',1.5,(g,w,h)=>{
 g.fillStyle='#e1d9cc';g.fillRect(0,0,w,h)
 for(let i=0;i<3400;i++){
  g.fillStyle=sample()>.4?'#2a1f0f24':'#fff9ec41';g.fillRect(sample(0,w),sample(0,h),sample(1,7),sample(2,96))
 }
 grain(g,w,h,39)
})
const gravel=surface('塑胶与铺装',2.3,(g,w,h)=>{
 g.fillStyle='#f5f5f5';g.fillRect(0,0,w,h);grain(g,w,h,52)
})
const turf=surface('草纹',3,(g,w,h)=>{
 g.fillStyle='#f8f8f4';g.fillRect(0,0,w,h)
 for(let i=0;i<28000;i++){
  const x=sample(0,w),y=sample(0,h)
  g.strokeStyle=sample()>.46?'#23430b37':'#ffffd79a'
  g.beginPath();g.moveTo(x,y);g.lineTo(x+sample(-3,3),y-sample(3,9));g.stroke()
 }
 grain(g,w,h,26)
})
const frame=new T.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.16})
frame.name='烤漆窗框'
// A thin recessed panel allows the silhouettes in the glazed bays to remain legible.
export const stairGlass=new T.MeshStandardMaterial({
   color:0x38616a,transparent:true,opacity:.31,depthWrite:false,roughness:.19,metalness:.26
})
stairGlass.name='楼梯间玻璃'
const paneColors=['#344d60','#38556a','#547088','#4f6879','#4d6879','#3e5969','#416077']
const windowMats=paneColors.map((c,i)=>{
 const m=new T.MeshStandardMaterial({map:texture(256,256,(g,w,h)=>{
  const a=g.createLinearGradient(0,0,21,256)
  a.addColorStop(0,'#384452');a.addColorStop(.16,'#506477');a.addColorStop(.63,'#96b5ce');a.addColorStop(1,'#65776c')
  g.fillStyle=a;g.fillRect(0,0,w,h)
  for(let k=0;k<160;k++){
   const x=sample(0,w),y=sample(220+17*Math.cos(x*.027+i*2),305)
   g.fillStyle='#1025201a';g.beginPath();g.arc(x,y,sample(3,21),0,Math.PI*2);g.fill()
  }
  for(let s=0;s<2;s++){
   const size=sample(4,58)
   for(let j=0;j<size;j++){
    g.fillStyle='rgba(230,224,201,'+(.24+.13*Math.cos(j*.39))+')'
    g.fillRect(s?w-1-j:j,0,1,h)
   }
  }
  g.fillStyle='#fff6cf95';g.fillRect(88,32+i*3,79,2)
  g.fillStyle='#10182356';g.fillRect(0,0,w,6)
 }),vertexColors:true,metalness:.18,roughness:.26,emissive:0x203246,emissiveIntensity:.26})
 m.name='蓝灰窗玻璃'
 return m
})
const glassBand=surface('暖灰幕墙反光',5.9,(g,w,h)=>{
 const a=g.createLinearGradient(0,0,0,h)
 for(const [p,c] of [[0,'#f9fafb'],[.26,'#e2e8ea'],[.5,'#c4d1db'],[.8,'#fbf9f2'],[1,'#f9fafb']])a.addColorStop(p,c)
 g.fillStyle=a;g.fillRect(0,0,w,h)
 for(let i=0;i<42;i++){
   g.fillStyle=i%2?'#202f3c14':'#fff7ed22'
   g.fillRect(sample(0,w),0,sample(1,38),h)
 }
 grain(g,w,h,9)
},{metalness:.1,roughness:.36})
export function materialFor(section,c,w,h,d,base,isRoof){
 if(section==='19'&&['#455860','#526978','#91a8ab','#849394'].includes(c))return glassBand
 if(c==='#776044')return bark
 if(c==='#a36a44'||c==='#a86b42')return wood
 if(isRoof||['#445364','#868889','#ab5035','#8c8982','#3c6b48','#be3f35','#7c362e','#8e4036'].includes(c)&&Math.max(w,d)>5)return ceramic
 if(['#c65c43','#be573f','#bb543d','#297f70','#4e9781','#d68a65','#797f83','#c88e7c'].includes(c))return gravel
 if(['#538e4b','#639f56','#488147','#509452','#68a85a','#74a24d'].includes(c))return turf
 if(['00','05','11','12','13','14','15','16','17'].includes(section))return base
 const i=paneColors.indexOf(c)
 if(i!==-1&&w>.36&&h>.35&&d<.5)return windowMats[i]
 if(['#384958','#99392e','#913b2d','#796e60','#695e4e','#64605b','#863022','#7b2e26','#782e25'].includes(c))return frame
 if((section==='08'||section==='18')&&['#595858','#837365','#787a76','#7f8285'].includes(c))return masonry
 if(Math.max(w,d)>2&&h>1.23)return wall
 if(Math.max(w,h,d)>1.6&&Math.min(w,h,d)>.1)return plaster
 return base
}
export const leafLayer=new T.MeshLambertMaterial({map:texture(256,256,(g,w,h)=>{
 for(let i=0;i<314;i++){
  const a=sample(0,Math.PI*2),l=Math.sqrt(sample())*102,x=128+Math.cos(a)*l,y=128+Math.sin(a)*l
  const v=sample(.62,1)*(.74+.32*(1-y/256))
  g.save();g.translate(x,y);g.rotate(a+sample(-1,1))
  const k=sample(.37,1.1)
  g.scale(k,k);g.beginPath();g.moveTo(-12,0);g.quadraticCurveTo(3,-14,19,0);g.quadraticCurveTo(3,13,-12,0)
  g.fillStyle='rgb('+v*256+','+v*267+','+v*209+')';g.fill();g.restore()
 }
}),side:T.DoubleSide,vertexColors:true,alphaTest:.36})
leafLayer.name='树叶'
leafLayer.shadowSide=T.DoubleSide
// Each tuft lives in a unit ellipsoid scaled by the original tree crown, with smoothed radial normals.
export function tuft(count){
 const pos=[],normal=[],uv=[],ix=[]
 for(let i=0;i<count;i++){
  const y=(i+.5)*2/count-1,theta=i*2.4,r=Math.sqrt(1-y*y)
  const dir=new T.Vector3(Math.cos(theta)*r,y,Math.sin(theta)*r)
  const x=new T.Vector3(-Math.sin(theta),0,Math.cos(theta)),z=dir.clone().cross(x)
  const a=sample(.39,.54),b=sample(.38,.52),f=sample(.54,.7)
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   const p=dir.clone().multiplyScalar(f).addScaledVector(x,a*(u*2-1)).addScaledVector(z,b*(v*2-1))
   p.clampLength(0,1);pos.push(...p.toArray());normal.push(...p.normalize().toArray());uv.push(u,v)
  }
  const k=i*4;ix.push(k,k+1,k+2,k,k+2,k+3)
 }
 const g=new T.BufferGeometry()
 for(const [key,array,size] of [['position',pos,3],['normal',normal,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(array,size))
 g.setIndex(ix);return g
}
