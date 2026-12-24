// Local coordinates are metres. Plan axes are east and into the campus from the gate.
// All modelling helpers take (x, north, elevation), with elevation at the foot of a solid.
import * as T from 'three'
import {materialFor,leafLayer,tuft,stairGlass} from './finish.js'
export const campus = new T.Group()
campus.name = '开封高中 · 东校区'
export const PI = Math.PI, TAU = 2 * PI
export const ivory = '#f1e5cd', pale = '#fff5df', base = '#bba993', tile = '#48576b', ridge = '#344359'
export const glass = '#416077', frame = '#384958', red = '#99392e', gold = '#f7c963'
export const stone = '#c8c0af', stair = '#e1daca', road = '#858d92', lawn = '#96b86c'
export const pick = l => l[Math.floor(rng()*l.length)]
let seed = 1902
export function setSeed(value){seed=value>>>0}
export function rng(a=0,b=1){
  seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
  return a + (b-a)*seed/4294967296
}
export const clamp = (x,a,b)=>Math.max(a,Math.min(b,x))
export const V = (x,n,y)=>new T.Vector3(x,y,-n)
const cube = new T.BoxGeometry()
const geometries = new Map()
const colors = new Map()
const paint = new T.MeshStandardMaterial({vertexColors:true,roughness:.94})
paint.name = '建筑与植被 · 顶点色'
const iron = new T.MeshStandardMaterial({vertexColors:true,metalness:.2,roughness:.55})
iron.name = '金属构件'
let part, origin=new T.Matrix4(), batches
const local=new T.Matrix4(),m=new T.Matrix4(),norm=new T.Matrix3()
const q = new T.Quaternion(), v=new T.Vector3(), yAxis=new T.Vector3(0,1,0)
function geometry(k,make) {
  if(!geometries.has(k)) geometries.set(k,make())
  return geometries.get(k)
}
// Batch repeating details by landmark to keep the number of web draw calls small.
export function section(name,make) {
  part = new T.Group();part.name = name
  batches=new Map()
  make()
  for (const [mat,b] of batches){
    if(!b.p.length)continue
    const g = new T.BufferGeometry()
    for (const [key,a] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(key,new T.Float32BufferAttribute(a,3))
    if(b.uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    g.setIndex(b.i)
    g.computeBoundingSphere()
    const item=new T.Mesh(g,mat)
    item.name=name+' · '+mat.name
    item.castShadow=!mat.transparent
    item.receiveShadow=true
    if(mat.transparent)item.renderOrder=1
    part.add(item)
  }
  campus.add(part)
  batches=null
}
export function place(x,n,y,angle,fn) {
  const save=origin
  const tr = new T.Matrix4().makeRotationY(angle).setPosition(x,y,-n)
  origin=save.clone().multiply(tr)
  fn()
  origin=save
}
function stamp(g,c,x,n,y,w=1,d=1,h=1,angle=0,mat=paint,shade=0) {
  if(mat===paint&&(g===cube||g.type==='CylinderGeometry'||g.type==='ExtrudeGeometry'||g.type==='BoxGeometry'))
    mat=materialFor(part.name.slice(0,2),c,w,h,d,paint,g!==cube&&g.type==='BoxGeometry'&&w>5)
  if(!batches.has(mat))batches.set(mat,{p:[],n:[],c:[],i:[],uv:[]})
  const b=batches.get(mat), offset=b.p.length/3
  if(!colors.has(c))colors.set(c,new T.Color(c))
  const color=mat.name==='蓝灰窗玻璃'?new T.Color('#f3f7fd'):colors.get(c)
  local.compose(V(x,n,y),typeof angle==='number'?q.setFromAxisAngle(yAxis,angle):angle,v.set(w,h,d))
  m.multiplyMatrices(origin,local)
  norm.getNormalMatrix(m)
  const {position:pos,normal,uv}=g.attributes
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i).applyMatrix4(m)
    const wx=v.x,wy=v.y,wz=v.z
    b.p.push(wx,wy,wz)
    v.fromBufferAttribute(normal,i).applyNormalMatrix(norm)
    b.n.push(v.x,v.y,v.z)
    const f=1-shade*clamp(.5-pos.getY(i),0,1)
    b.c.push(color.r*f,color.g*f,color.b*f)
    const span=mat.userData.span
    if(span){
      if(mat.name==='瓦面')b.uv.push(wx/span,wz/span)
      else if(Math.abs(v.y)>.72)b.uv.push(wx/span,wz/span)
      else b.uv.push((Math.abs(v.x)>.7?wz:wx)/span,wy/span)
    }else if(mat.map)b.uv.push(uv.getX(i),uv.getY(i))
  }
  if(g.index)for(const i of g.index.array)b.i.push(offset+i)
  else for(let i=0;i<pos.count;i++)b.i.push(offset+i)
}
export function slopingBeam(x,n,y,dx,dy,d,h,c){
  const g=cube.clone(),p=g.attributes.position
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+p.getX(i)*Math.sign(dx)*dy/h)
  g.computeVertexNormals()
  stamp(g,c,x+dx/2,n,y+dy/2,Math.abs(dx),d,h)
}
export function glazing(x,n,y,w,h){
  stamp(geometry('glassPanel',()=>new T.PlaneGeometry()),'#ffffff',x,n,y+h/2,w,1,h,0,stairGlass)
}
export function box(x,n,y,w,d,h,c,ang=0,shade=0){
  stamp(cube,c,x,n,y+h/2,w,d,h,ang,paint,shade)
}
export function post(x,n,y,r,h,c,top=r,s=12) {
  const t=top/r
  const geo=geometry('c'+s+'/'+t,()=>new T.CylinderGeometry(t,1,1,s))
  stamp(geo,c,x,n,y+h/2,r,r,h,0,paint,.14)
}
export function oval(x,n,y,rx,rn,h,c,s=36){
  stamp(geometry('o'+s,()=>new T.CylinderGeometry(1,1,1,s)),c,x,n,y+h/2,rx,rn,h)
}
export function orb(x,n,y,rx,rn,ry,c,level=0,ang=0) {
  const geo=geometry('b'+level,()=>level===-1?new T.IcosahedronGeometry(1,0):new T.DodecahedronGeometry(1,level))
  stamp(geo,c,x,n,y,rx,rn,ry,ang,paint,.26)
}
export function crown(x,n,y,rx,rn,ry,c,level=0,ang=0){
  const count=level?30:rx<1?14:23
  const inner=new T.Color(c).multiplyScalar(.38)
  stamp(geometry('b0',()=>new T.DodecahedronGeometry(1,0)),'#'+inner.getHexString(),x,n,y,rx*.63,rn*.62,ry*.65,ang,paint,.32)
  const color=new T.Color(c).multiplyScalar(1.78)
  stamp(geometry('leaves'+count,()=>tuft(count)),'#'+color.getHexString(),x,n,y,rx,rn,ry,ang,leafLayer,.32)
}
export function rod(a,b,r,c,s=7) {
  const dir=V(...b).sub(V(...a)), len=dir.length()
  if(len<.0001)return
  const geo=geometry('r'+s,()=>new T.CylinderGeometry(1,1,1,s))
  const mid=V(...a).addScaledVector(dir,.5)
  stamp(geo,c,mid.x,-mid.z,mid.y,r,r,len,q.setFromUnitVectors(yAxis,dir.normalize()),iron)
}
export function poly(pts,y,h,c) {
  const shape=new T.Shape(pts.map(([x,n])=>new T.Vector2(x,n)))
  const g=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false})
  g.rotateX(-PI/2)
  stamp(g,c,0,0,y)
}
export function strip(a,b,w,y,c,h=.034) {
  const dx=b[0]-a[0],dn=b[1]-a[1]
  box((a[0]+b[0])/2,(a[1]+b[1])/2,y,Math.hypot(dx,dn),w,h,c,Math.atan2(dn,dx))
}
export function path(pts,w,y,c,h=.034,rounded=false) {
  for(let i=1;i<pts.length;i++)strip(pts[i-1],pts[i],w,y,c,h)
  if(rounded)for(const [x,n] of pts) post(x,n,y-.002,w/2,h,c,w/2,20)
}
export function arc(x,n,r,a,b,w,y,c,steps=40,h=.021,rn=r) {
  const pts=[]
  for(let i=0;i<=steps;i++){
    const t=a+(b-a)*i/steps
    pts.push([x+(r+w/2)*Math.cos(t),n+(rn+w/2)*Math.sin(t)])
  }
  for(let i=steps;i>=0;i--){
    const t=a+(b-a)*i/steps
    pts.push([x+(r-w/2)*Math.cos(t),n+(rn-w/2)*Math.sin(t)])
  }
  poly(pts,y,h,c)
}
export function taper(x,n,y,w,d,h,wt,dt,c) {
  const g=cube.clone()
  const p=g.attributes.position
  for(let i=0;i<p.count;i++)if(p.getY(i)>0){
    p.setX(i,p.getX(i)*wt/w)
    p.setZ(i,p.getZ(i)*dt/d)
  }
  g.computeVertexNormals()
  stamp(g,c,x,n,y+h/2,w,d,h,0,paint,.09)
}
export function roof(x,n,y,w,d,h,c=tile,hip=3) {
  const tw=Math.max(.32,w-hip*2)
  box(x,n,y-.22,w+.18,d+.18,.27,pale)
  taper(x,n,y,w,d,h,tw,.32,c)
  box(x,n,y+h-.07,tw+.36,.42,.24,c===tile?ridge:c)
  // Small standing seams on both pitched roof slopes.
  const tone = c===tile?'#5a6a7c':['#5a6269','#868889','#8c8982'].includes(c)?'#6c6e70':'#bc7250'
  for(const side of [-1,1]){
    for(let xx=-tw/2+.42;xx<tw/2;xx+=1.04)
      rod([x+xx,n+side*d/2,y+.04],[x+xx,n+side*.14,y+h+.025],.041,tone,4)
    for(const sign of [-1,1])
      rod([x+sign*w/2,n+side*d/2,y+.07],[x+sign*tw/2,n+side*.14,y+h+.075],.13,c===tile?ridge:c,6)
  }
}
export function mansard(x,n,y,w,d,h=2.15,rim=2.55,c='#445364',fence=true){
  const iw=Math.max(1,w-rim*2),id=Math.max(1,d-rim*2)
  box(x,n,y-.22,w+.24,d+.24,.28,pale)
  taper(x,n,y,w,d,h,iw,id,c)
  // Recessed flat roof terrace inside the pitched blue-grey tile skirt.
  box(x,n,y+h-.14,iw+.45,id+.45,.19,'#c8c4b8')
  box(x,n,y+h+.05,iw-.2,id-.2,.06,'#d8d4ca')
  for(const s of [-1,1]){
    rod([x-w/2,n+s*d/2,y+.05],[x-iw/2,n+s*id/2,y+h+.04],.12,ridge,5)
    rod([x+w/2,n+s*d/2,y+.05],[x+iw/2,n+s*id/2,y+h+.04],.12,ridge,5)
    box(x,n+s*id/2,y+h+.04,iw+.32,.24,.18,ridge)
    box(x+s*iw/2,n,y+h+.04,.24,id+.32,.18,ridge)
    // Standing tile seams along long and short sloped skirts.
    const step=1.08
    for(let xx=-iw/2+.5;xx<iw/2;xx+=step)
      rod([x+xx,n+s*d/2,y+.04],[x+xx,n+s*id/2,y+h+.02],.036,'#586a7d',4)
    for(let nn=-id/2+.5;nn<id/2;nn+=step)
      rod([x+s*w/2,n+nn,y+.04],[x+s*iw/2,n+nn,y+h+.02],.036,'#586a7d',4)
  }
  if(fence){
    const fc='#2d5c45'
    for(const s of [-1,1]){
      // Slim semi-open rooftop rail fence (top + mid rail + vertical posts).
      box(x,n+s*(id/2-.16),y+h+.72,iw-.3,.07,.07,fc)
      box(x,n+s*(id/2-.16),y+h+.42,iw-.3,.06,.05,fc)
      box(x+s*(iw/2-.16),n,y+h+.72,.07,id-.3,.07,fc)
      box(x+s*(iw/2-.16),n,y+h+.42,.06,id-.3,.05,fc)
      for(let xx=-iw/2+.3;xx<=iw/2-.3;xx+=2.4)
        post(x+xx,n+s*(id/2-.16),y+h+.12,.045,.72,pale,.045,6)
      for(let nn=-id/2+.3;nn<=id/2-.3;nn+=2.4)
        post(x+s*(iw/2-.16),n+nn,y+h+.12,.045,.72,pale,.045,6)
    }
  }
}
// Stepped masonry backing and raised five-point stone relief.
export function starMedallion(x,n,y,w,h,ang=0){
  place(x,n,y,ang,()=>{
    for(const [a,b] of [[.54,.49],[.33,.74],[.153,.94]]){
      box(0,0,-h*b/2,w*a,.18,h*b,'#e7e5dd')
      box(0,-.085,-h*b/2+.077,w*a-.15,.104,h*b-.154,'#888886')
    }
    for(const [r,z,col] of [[.245,-.135,'#585b5a'],[.213,-.188,'#d6d5cf']]){
      const shape=new T.Shape()
      for(let i=0;i<10;i++){
        const a=PI/2+PI*i/5, t=i%2?r*.46:r
        const xx=w*t*Math.cos(a),yy=h*t*Math.sin(a)
        if(!i)shape.moveTo(xx,yy);else shape.lineTo(xx,yy)
      }
      shape.closePath()
      const geom=new T.ExtrudeGeometry(shape,{depth:.053,bevelEnabled:true,bevelThickness:.012,bevelSize:.015,bevelSegments:1})
      stamp(geom,col,0,z,0)
    }
  })
}
export function emblem1902(x,n,y,w,h,ang=0){
  const tex=canvasMap(512,512,(ctx,W,H)=>{
    ctx.clearRect(0,0,W,H)
    ctx.translate(W/2,H/2)
    ctx.fillStyle='#247a4f';ctx.beginPath();ctx.arc(0,0,248,0,TAU);ctx.fill()
    ctx.fillStyle='#f6f7f2';ctx.beginPath();ctx.arc(0,0,236,0,TAU);ctx.fill()
    ctx.fillStyle='#1f5ea2';ctx.beginPath();ctx.arc(0,0,224,0,TAU);ctx.fill()
    ctx.fillStyle='#247a4f';ctx.beginPath();ctx.arc(0,0,154,0,TAU);ctx.fill()
    ctx.strokeStyle='#f6f7f2';ctx.lineWidth=8;ctx.beginPath();ctx.arc(0,0,154,0,TAU);ctx.stroke()
    ctx.fillStyle='#f6f7f2';ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.font='bold 148px Georgia'
    ctx.fillText('K',0,-18)
    ctx.fillStyle='#f6f7f2';ctx.font='bold 34px Georgia';ctx.fillText('1902',0,96)
    ctx.beginPath();ctx.moveTo(-78,62);ctx.quadraticCurveTo(0,22,78,62);ctx.lineWidth=10;ctx.strokeStyle='#ffffff';ctx.stroke()
    ctx.fillStyle='#ffffff';ctx.font='bold 38px KaiTi, STKaiti, serif'
    const top='诚毅和爱  与时俱进'
    ;[...top].forEach((ch,i)=>{
      ctx.save();ctx.rotate((i-4.5)*.22);ctx.fillText(ch,0,-190);ctx.restore()
    })
    const bot='开封高中'
    ;[...bot].forEach((ch,i)=>{
      ctx.save();ctx.rotate((1.5-i)*.26);ctx.fillText(ch,0,190);ctx.restore()
    })
  })
  printPlane(x,n,y,w,h,tex,'校徽1902',ang)
}
export function floorMedallion(x,n,y,r,kind='plaza'){
  const tex=canvasMap(1024,1024,(ctx,W,H)=>{
    ctx.clearRect(0,0,W,H)
    ctx.translate(W/2,H/2)
    if(kind==='plaza'){
      ctx.strokeStyle='#9b8d79';ctx.lineWidth=26
      ctx.beginPath();ctx.arc(0,0,468,0,TAU);ctx.stroke()
      ctx.strokeStyle='#c9beab';ctx.lineWidth=8
      ctx.beginPath();ctx.arc(0,0,432,0,TAU);ctx.stroke()
      ctx.strokeStyle='#8e8170';ctx.lineWidth=10
      ctx.beginPath();ctx.arc(0,0,396,0,TAU);ctx.stroke()
      ctx.strokeStyle='rgba(120,110,98,.26)';ctx.lineWidth=4
      for(let i=0;i<24;i++){
        const a=i*TAU/24
        ctx.beginPath();ctx.moveTo(Math.cos(a)*110,Math.sin(a)*110);ctx.lineTo(Math.cos(a)*465,Math.sin(a)*465);ctx.stroke()
      }
      for(let i=0;i<3;i++){
        ctx.save();ctx.rotate(i*TAU/3 - PI/2)
        ctx.fillStyle='#4a4b49'
        ctx.beginPath()
        ctx.moveTo(86,0)
        ctx.quadraticCurveTo(220,-92,374,0)
        ctx.quadraticCurveTo(220,92,86,0)
        ctx.closePath();ctx.fill()
        ctx.fillStyle='#e8e2d6'
        ctx.beginPath()
        ctx.moveTo(126,0)
        ctx.quadraticCurveTo(220,-54,322,0)
        ctx.quadraticCurveTo(220,54,126,0)
        ctx.closePath();ctx.fill()
        ctx.fillStyle='#6d645b'
        ctx.beginPath()
        ctx.moveTo(164,0)
        ctx.quadraticCurveTo(225,-28,284,0)
        ctx.quadraticCurveTo(225,28,164,0)
        ctx.closePath();ctx.fill()
        ctx.restore()
      }
      ctx.fillStyle='#c4b9a6';ctx.strokeStyle='#5a564f';ctx.lineWidth=14
      ctx.beginPath();ctx.arc(0,0,92,0,TAU);ctx.fill();ctx.stroke()
    }else{
      ctx.strokeStyle='#a89a84';ctx.lineWidth=18
      ctx.beginPath();ctx.arc(0,0,468,0,TAU);ctx.stroke()
      for(let i=0;i<8;i++){
        ctx.save();ctx.rotate(i*TAU/8)
        ctx.fillStyle='#dfd7c8';ctx.strokeStyle='#8e8271';ctx.lineWidth=12
        ctx.beginPath()
        ctx.moveTo(96,0)
        ctx.quadraticCurveTo(250,-118,430,0)
        ctx.quadraticCurveTo(250,118,96,0)
        ctx.closePath();ctx.fill();ctx.stroke()
        ctx.restore()
      }
      ctx.fillStyle='#c6baa6';ctx.strokeStyle='#8e8271';ctx.lineWidth=12
      ctx.beginPath();ctx.arc(0,0,96,0,TAU);ctx.fill();ctx.stroke()
    }
  })
  const mat=new T.MeshStandardMaterial({map:tex,vertexColors:true,alphaTest:.15,roughness:.92,transparent:true,depthWrite:false})
  mat.name=kind==='plaza'?'广场莲花纹':'图书馆莲花纹'
  const g=geometry('ground',()=>new T.PlaneGeometry().rotateX(-PI/2))
  stamp(g,'#ffffff',x,n,y,r*2,r*2,1,0,mat)
}
export function arch(x,n,y,width,depth,rise,h,c) {
  const a=width*.5
  const shape=new T.Shape()
  shape.moveTo(-a,h);shape.lineTo(a,h);shape.lineTo(a,0)
  shape.absellipse(0,0,a,rise,0,PI,false,0)
  shape.lineTo(-a,h)
  const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:14})
  stamp(g,c,x,n+depth/2,y)
}
export function canvasMap(w,h,draw) {
  const cvs=document.createElement('canvas');cvs.width=w;cvs.height=h
  draw(cvs.getContext('2d'),w,h)
  const texture=new T.CanvasTexture(cvs)
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  return texture
}
export function printPlane(x,n,y,w,h,texture,name,ang=0,side=false) {
  const mat=new T.MeshStandardMaterial({map:texture,vertexColors:true,alphaTest:.32,roughness:1,side:side?T.DoubleSide:T.FrontSide})
  mat.name=name
  stamp(geometry('plane',()=>new T.PlaneGeometry()),'#ffffff',x,n,y,w,1,h,ang,mat)
}
export function sign(str,x,n,y,w,h,color,ang=0,style='KaiTi, STKaiti, serif',bg=null) {
  const rows=str.split('|')
  const tex=canvasMap(Math.min(2048,Math.round(144*w/h*rows.length)),144*rows.length,(ctx,W,H)=>{
    if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)}
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle'
    rows.forEach((row,j)=>{
      const sw=W/row.length,sh=H/rows.length
      ctx.font='bold '+Math.min(sh*.94,sw*1.04)+'px '+style
      ;[...row].forEach((ch,i)=>ctx.fillText(ch,(i+.5)*sw,(j+.523)*sh))
    })
  })
  printPlane(x,n,y,w,h,tex,str,ang)
}
const shadeMat=new T.MeshBasicMaterial({map:canvasMap(128,128,ctx=>{
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'rgba(30,32,35,.43)');g.addColorStop(.45,'rgba(42,40,28,.21)');g.addColorStop(1,'rgba(38,37,27,0)')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
}),transparent:true,depthWrite:false,vertexColors:true})
shadeMat.name='接触阴影'
export function shade(x,n,y,rx,rn=rx) {
  const g=geometry('ground',()=>new T.PlaneGeometry().rotateX(-PI/2))
  stamp(g,'#ffffff',x,n,y,rx*2,rn*2,1,0,shadeMat)
}
export const obstacles=[]
export function solid(x,n,w,d) {
  const center=V(x,n,0).applyMatrix4(origin), e=origin.elements
  const rw=(Math.abs(e[0])*w+Math.abs(e[8])*d)*.5,rd=(Math.abs(e[2])*w+Math.abs(e[10])*d)*.5
  obstacles.push([center.x-rw-.34,center.x+rw+.34,-center.z-rd-.34,-center.z+rd+.34])
}

// Plan surfaces share world-aligned UVs so the paving continues across junctions.
const groundMaterials=new Map()
function groundMaterial(type) {
  if(groundMaterials.has(type))return groundMaterials.get(type)
  const width=512
  const tex=canvasMap(width,width,(ctx,w,h)=>{
    let state=381
    const sample=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
    const image=ctx.createImageData(w,h)
    for(let k=0;k<image.data.length;k+=4){
      const value=type==='asphalt'?204+51*sample():type==='grass'?192+63*sample():235+20*sample()
      image.data[k]=image.data[k+1]=image.data[k+2]=value
      image.data[k+3]=255
    }
    ctx.putImageData(image,0,0)
    if(type==='grass'){
      ctx.lineWidth=1.3
      for(let i=0;i<35000;i++){
        const x=sample()*w,y=sample()*h
        ctx.strokeStyle=sample()>.56?'#3867163a':'#ffffc893'
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+sample()*7-3,y-sample()*7);ctx.stroke()
      }
    }
    if(type==='pavers'||type==='square'){
      const dy=type==='square'?64:32
      for(let j=0;j<512;j+=dy)for(let i=type==='square'?0:-(j/dy%2)*32;i<512;i+=64){
        ctx.fillStyle='rgba(20,12,4,'+(sample()*.046)+')'
        ctx.fillRect(i,j,64,dy)
        ctx.strokeStyle='rgba(28,26,24,.33)';ctx.lineWidth=1.46
        ctx.strokeRect(i+.65,j+.65,64,dy)
      }
    }
  })
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  const span=type==='square'?8:type==='grass'?5:4.8
  tex.repeat.set(1/span,1/span)
  const mat=new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:1})
  mat.name=type;groundMaterials.set(type,mat)
  return mat
}
export function slab(loops,y,c,type,depth=0){
  if(loops[0].length<3)return
  const points=ring=>ring.map(([x,n])=>new T.Vector2(x,n))
  const shape=new T.Shape(points(loops[0]))
  for(const hole of loops.slice(1))shape.holes.push(new T.Path(points(hole)))
  const geo=depth?new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false}):new T.ShapeGeometry(shape)
  geo.rotateX(-PI/2)
  stamp(geo,c,0,0,y-depth,1,1,1,0,type?groundMaterial(type):paint)
}
export const asWorld=(x,n)=>{
  const p=V(x,n,0).applyMatrix4(origin)
  return [p.x,-p.z]
}

// Irregular granite boulder with a flatter, south-facing surface for the inscription.
export function granite(x,n,y,w,d,h){
  const rock=new T.SphereGeometry(1,38,21)
  const attr=rock.attributes.position
  const power=t=>Math.sign(t)*Math.abs(t)**.77
  for(let i=0;i<attr.count;i++){
    const ax=attr.getX(i),ay=attr.getY(i),az=attr.getZ(i)
    const noise=.023*Math.sin(ax*8+az*3)*Math.cos(ay*7)+.021*Math.sin(ay*9+az*5)
    const px=power(ax)*(1-.14*ay+noise)-.048*ay+.061*ay*ay
    const py=power(ay)*(1+.055*ax+noise)
    const pz=Math.min(.79,power(az)*(1+noise-.06*ay))
    attr.setXYZ(i,px,py,pz)
  }
  rock.computeVertexNormals()
  const tex=canvasMap(512,256,(ctx,w,h)=>{
    const img=ctx.createImageData(w,h)
    let seed=587
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const f=(j*w+i)*4
      seed=(Math.imul(1664525,seed)+1013904223)>>>0
      const tint=(seed/4294967296-.5)*42+Math.cos(i*.072+j*.04)*5+Math.cos(i*.087+j*.16)*4+Math.sin((i-130)*.012)*12
      img.data[f]=181+tint;img.data[f+1]=157+tint;img.data[f+2]=134+tint;img.data[f+3]=255
    }
    ctx.putImageData(img,0,0)
  })
  const mat=new T.MeshStandardMaterial({map:tex,roughness:1,vertexColors:true})
  mat.name='校训石'
  stamp(rock,'#ffffff',x,n,y,w,d,h,0,mat,.17)
}

