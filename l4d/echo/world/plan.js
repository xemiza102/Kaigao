// Coordinates here and in the building files are local metres, x east and n towards
// the back of the school. Clipping uses integer millimetres to keep junctions welded.
import Clipper from 'clipper-lib'
const {Clipper:Clip,ClipperOffset,PolyType,PolyFillType,EndType,JoinType,ClipType,PolyTree}=Clipper
const scale=1000
const point=([x,n])=>({X:Math.round(x*scale),Y:Math.round(n*scale)})
const metres=({X,Y})=>[X/scale,Y/scale]
export const polygon=coords=>{
  const path=coords.map(point)
  if(!Clip.Orientation(path))path.reverse()
  return [path]
}
export const rectangle=(x,n,w,d)=>polygon([[x-w/2,n-d/2],[x+w/2,n-d/2],[x+w/2,n+d/2],[x-w/2,n+d/2]])
export function ovalPlan(x,n,w,d,angle=0){
  const cs=Math.cos(angle),sn=Math.sin(angle)
  return polygon(Array.from({length:48},(_,i)=>{
    const a=i*Math.PI/24,dx=w*Math.cos(a)*.5,dn=d*Math.sin(a)*.5
    return [x+cs*dx-sn*dn,n+sn*dx+cs*dn]
  }))
}
function operation(a,b,method,asTree=false){
  const c=new Clip(2)
  c.AddPaths(a,PolyType.ptSubject,true)
  if(b.length)c.AddPaths(b,PolyType.ptClip,true)
  const out=asTree?new PolyTree():[]
  c.Execute(method,out,PolyFillType.pftNonZero,PolyFillType.pftNonZero)
  return out
}
export const join=(...regions)=>operation(regions.flat(),[],ClipType.ctUnion)
export const without=(region,...cuts)=>operation(region,cuts.flat(),ClipType.ctDifference)
export const intersect=(a,b)=>operation(a,b,ClipType.ctIntersection)
export const area=r=>r.reduce((sum,p)=>sum+Clip.Area(p),0)/(scale*scale)
export const pieces=r=>Clipper.JS.PolyTreeToExPolygons(operation(r,[],ClipType.ctUnion,true)).map(({outer,holes})=>[outer.map(metres),...holes.map(loop=>loop.map(metres))])
export function contains(loops,x,n){
  let score=0
  const p=point([x,n])
  for(const loop of loops){
    const hit=Clip.PointInPolygon(p,loop)
    if(hit===-1)return true
    if(hit===1)score+=Clip.Orientation(loop)?1:-1
  }
  return score!==0
}
function offset(paths,distance,closed){
  const o=new ClipperOffset(2,13)
  o.AddPaths(paths,JoinType.jtRound,closed?EndType.etClosedPolygon:EndType.etOpenRound)
  const out=[]
  o.Execute(out,distance*scale)
  return out
}
export const grow=(region,r)=>offset(region,r,true)
export const stroke=(coords,width)=>offset([coords.map(point)],width/2,false)
// Round a bend while keeping the first and last point exactly at their junctions.
export function rounded(points,radius){
  const result=[points[0]]
  for(let i=1;i<points.length-1;i++){
    const a=points[i-1],b=points[i],c=points[i+1]
    const approach=p=>{
      const len=Math.hypot(p[0]-b[0],p[1]-b[1])
      const t=Math.min(.48,radius/len)
      return [b[0]+t*(p[0]-b[0]),b[1]+t*(p[1]-b[1])]
    }
    const u=approach(a),v=approach(c)
    const steps=Math.max(3,Math.ceil(radius*1.7))
    for(let j=0;j<=steps;j++){
      const t=j/steps,k=1-t
      result.push([k*k*u[0]+2*k*t*b[0]+t*t*v[0],k*k*u[1]+2*k*t*b[1]+t*t*v[1]])
    }
  }
  result.push(points.at(-1))
  return result
}
export function distance(x,n,line){
  let best=Infinity
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],dx=line[i][0]-a,dn=line[i][1]-b
    const u=Math.min(1,Math.max(0,((x-a)*dx+(n-b)*dn)/(dx*dx+dn*dn||1)))
    best=Math.min(best,Math.hypot(x-a-dx*u,n-b-dn*u))
  }
  return best
}
export function boxGap(x,n,[l,r,b,t]){
  return Math.hypot(Math.max(l-x,x-r,0),Math.max(b-n,n-t,0))
}
