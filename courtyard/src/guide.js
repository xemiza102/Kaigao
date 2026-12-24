import {stairs,point,local,sample,linked} from './walkways.js'
export const names=['左前楼','左后楼','右前楼','右后楼']
export const here=v=>sample(v.x,v.n,v.y-1.64)
const link=[[-44.35,110.62],[-44.35,111.96],[-68.86,111.96],[-68.86,141],[-33.39,141],[-33.39,139.14]].map(([x,n])=>({x,n}))
function resume(v,end){
 const path=end==='back'?link:link.slice().reverse()
 let best=Infinity,plan=[]
 for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   const clamp=(t,l,r)=>Math.max(Math.min(l,r),Math.min(t,Math.max(l,r)))
   const x=clamp(v.x,a.x,b.x),n=clamp(v.n,a.n,b.n)
   const d=Math.hypot(v.x-x,v.n-n)
   if(d<best){best=d;plan=[{x,n},...path.slice(i)]}
 }
 return plan
}
export function stepsFrom(v,action){
 const z=here(v)
 if(z?.part==='左侧走廊'&&(action==='back'||action==='front'))return resume(v,action)
 if(!z?.st)return []
 const {st,k,part}=z
 const {a,b,w}=st
 const home=st.front?-1.9:.44,turn=b+(st.front?.44:.62)
 const P=(u,v)=>point(st,u,v)
 if(action==='across'&&part==='平台'&&st.s===-1&&linked.includes(k)){
   return st.front?link.slice():link.slice().reverse()
 }
 if(action!=='up'&&action!=='down')return []
 const dir=action==='up'?1:-1
 const path=[P(home,dir*w),P(turn,dir*w),P(turn,-dir*w),P(home,-dir*w)]
 if(part==='平台'){
   if(k+dir<0||k+dir>=st.count)return []
   return [P(home,local(st,v.x,v.n)[1]),...path]
 }
 const [u,side]=local(st,v.x,v.n)
 if(part==='楼梯')return path.slice(side*dir>0?1:3)
 if(part==='转台')return [P(turn,side),...path.slice(2)]
 return []
}
export function display(v,active){
 const z=here(v), $=key=>document.getElementById(key)
 $('actions').hidden=!z
 if(!z)return
 const {st,k,part}=z
 $('floorLabel').textContent=(st?names[stairs.indexOf(st)]+' · ':'')+(part==='转台'||part==='楼梯'?(k+1)+'–'+(k+2):k+1)+' 层 · '+part
 for(const action of ['up','down','across','back','front'])$(action).hidden=active||!stepsFrom(v,action).length
 $('pause').hidden=!active
 if(st)$('across').textContent=st.front?'走到后楼':'走到前楼'
}

