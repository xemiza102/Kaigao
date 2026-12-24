// Dimensions of the model only. One definition feeds the visible steps and the walk surface.
export const stairs=[-1,1].flatMap(s=>[
 {s,front:true,x:s*44.35,n:108.72,a:-1.19,b:1.42,lo:-2.78,hi:2.08,w:1.16,h:3.93,count:3,steps:11},
 {s,front:false,x:s*33.39,n:139.14,a:1.91,b:5.19,lo:-1.43,hi:6.42,w:.81,h:3.68,count:4,steps:11}
])
export const linked=[0,1,2]
export const grade=(st,k)=>.46+st.h*k
export const point=(st,u,v)=>st.front?{x:st.x+st.s*v,n:st.n-u}:{x:st.x+st.s*u,n:st.n+v}
export function start(st){
 const p=point(st,st.front?-1.91:.36,st.w)
 return {...p,y:2.1,yaw:st.front?Math.PI:-st.s*Math.PI/2,pitch:-.24,r:2}
}
export function local(st,x,n){
 return st.front?[st.n-n,(x-st.x)*st.s]:[(x-st.x)*st.s,n-st.n]
}
const between=(v,a,b)=>v>=a&&v<=b
export function sample(x,n,y){
 let near=false, best=null,delta=.26
 function surface(h,st,k,part){
  const d=Math.abs(y-h)
  if(d<delta){delta=d;best={h,st,k,part}}
 }
 for(const st of stairs){
  const [u,v]=local(st,x,n),{a,b,w,front,s,h,count,steps}=st
  if(u<st.lo-4||u>st.hi+1||Math.abs(v)>5.1)continue
  const reach=front?2.03:1.39
  // Porticos open through the ground level. Upper levels stop at the rails.
  if(front&&between(u,-2.16,-1.48)&&between(v,-4.06,-1.98)){
   near=true
   surface(v< -3.4?.31:.46,st,0,'入口')
  }
  if(!front&&between(v,-2.62,-1.27)&&Math.abs(u)<1.24){
   near=true
   surface(v< -2.06?.31:.46,st,0,'入口')
  }
  if(!between(u,st.lo-.04,st.hi)||Math.abs(v)>reach)continue
  near=true
  for(let k=0;k<count;k++){
   const base=grade(st,k)
   if(u<=a)surface(base,st,k,'平台')
   else if(k+1<count){
    if(u>=b)surface(base+h/2,st,k,'转台')
    else if(Math.abs(v)>.18&&Math.abs(v)<w*2-.13){
     const t=(u-a)/(b-a)
     const progress=v>0?t:2-t
     surface(base+h*.5*progress,st,k,'楼梯')
    }
   }
  }
 }
 // The west wing is a virtual connection. It does not add access to the east.
 if(x<=-32&&x>=-69.5&&n>110&&n<142){
  let blend=null
  if(between(x,-69.94,-43.46)&&between(n,111.65,112.26))blend=0
  if(Math.abs(x+44.35)<.83&&between(n,111.39,112.26))blend=0
  if(x< -68.07&&between(n,111.65,141.31))blend=Math.max(0,Math.min(1,(n-123)/16))
  if(between(x,-69.94,-32.76)&&between(n,140.68,141.31))blend=1
  if(Math.abs(x+33.39)<.61&&between(n,140.46,141.31))blend=1
  if(blend!==null){
   near=true
   for(const k of linked)surface(.46+k*(3.93-.25*blend),null,k,'左侧走廊')
  }
 }
 return best|| (near?false:null)
}
export function tryStep(p,x,n,allowed){
 const feet=(p.y??1.86)-1.64
 const floor=sample(x,n,feet)
 if(floor===false||(feet<.25&&floor&&floor.h>.4))return false
 if(!floor&&(feet>.35||!allowed(x,n)))return false
 p.x=x;p.n=n;p.y=1.64+(floor?.h??.22)
 return true
}
