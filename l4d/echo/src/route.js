import {obstacles} from '../world/kit.js'
import {allowed} from './nav.js'

// Route field for the player's current objective. A cell is usable only when
// its full footprint is clear, including thin props between cell centres.
const W=316,H=339,count=W*H
const xOf=i=>i%W-90,nOf=i=>Math.floor(i/W)-21
const at=(x,n)=>Math.round(n+21)*W+Math.round(x+90)
const free=new Uint8Array(count),back=new Int32Array(count),queue=new Int32Array(count)
let ready=false,goal=null
function prepare(){
 for(let i=0;i<count;i++){
  const x=xOf(i),n=nOf(i)
  if(x>-88&&x<223&&n>-19&&n<315&&(x<98||n>136))free[i]=1
 }
 for(const [a,b,c,d] of obstacles){
  for(let n=Math.max(-20,Math.ceil(c-.5));n<=Math.min(315,d+.5);n++)
   for(let x=Math.max(-89,Math.ceil(a-.5));x<=Math.min(224,b+.5);x++)free[at(x,n)]=0
 }
 ready=true
}
export function clearLine(a,b){
 if(Math.max(a.x,b.x)>98&&Math.min(a.n,b.n)<136){
  const t=(98-a.x)/(b.x-a.x)
  if(!Number.isFinite(t)||t<0||t>1||a.n+t*(b.n-a.n)<136)return false
 }
 for(const [l,r,s,t] of obstacles){
  if(Math.max(a.x,b.x)<l||Math.min(a.x,b.x)>r||Math.max(a.n,b.n)<s||Math.min(a.n,b.n)>t)continue
  const dx=b.x-a.x||1e-10,dn=b.n-a.n||1e-10
  const u=(l-a.x)/dx,v=(r-a.x)/dx,w=(s-a.n)/dn,z=(t-a.n)/dn
  if(Math.max(0,Math.min(u,v),Math.min(w,z))<=Math.min(1,Math.max(u,v),Math.max(w,z)))return false
 }
 return true
}
function closest(p,reachable){
 for(let r=0;r<=10;r++)for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){
  if(Math.max(Math.abs(y),Math.abs(x))!==r)continue
  const i=at(p.x+x,p.n+y)
  if(free[i]&&(!reachable||back[i]>=0)&&clearLine(p,{x:xOf(i),n:nOf(i)}))return i
 }
 return -1
}
export function route(from,to){
 if(!ready)prepare()
 if(!allowed(to.x,to.n))return []
 if(clearLine(from,to))return [to]
 if(goal!==to){
  const root=closest(to,false)
  if(root<0)return []
  goal=to;back.fill(-1);back[root]=root;queue[0]=root
  let end=1
  for(let i=0;i<end;i++){
   const c=queue[i]
   for(const j of [c+1,c-1,c+W,c-W]){
    if(free[j]&&back[j]<0){back[j]=c;queue[end++]=j}
   }
  }
 }
 let i=closest(from,true)
 if(i<0)return []
 const path=[]
 while(true){
  path.push({x:xOf(i),n:nOf(i)})
  if(back[i]===i)break
  i=back[i]
 }
 path.push(to)
 // Shorten straight sections without ever connecting through an obstacle.
 const result=[]
 for(let j=0;j<path.length;){
  let k=j
  while(k+1<path.length&&clearLine(from,path[k+1]))k++
  from=path[k];result.push(from);j=k+1
 }
 return result
}
