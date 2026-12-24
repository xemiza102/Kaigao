import {stairs,grade,linked} from './walkways.js'
// Exterior studies. The risers and returns compose an elevation, not a floor plan.
// Both handed versions share one set of proportions; the overall projection is estimated.
import {PI,box,post,rod,place,solid,shade,mansard,glazing,slopingBeam} from './kit.js'
const cream='#e3daca',cap='#f0eade',foot='#938f88',joint='#b4ab9d'
const white='#e5e7e4',reveal='#bec4bf',blue='#234d64',rim='#344149'

// A shallow model of a run with a visible sawtooth silhouette and sloping soffit.
function flight(x,n,y,run,lift,depth,c,mirror,steps){
 const dx=run/steps, dy=lift/steps
 slopingBeam(x,n,y-.142,mirror*run,lift,depth,.213,c)
 for(let i=0;i<steps;i++){
   const u=x+mirror*(i+.5)*dx
   box(u,n,y+i*dy-.04,dx+.006,depth,dy+.05,c)
   box(u,n,y+(i+1)*dy,dx+.038,depth+.04,.036,'#b9b6ad')
 }
 const railN=n-depth*.5+.066
 if(depth>2){
   const inner=n+depth*.5-.036
   for(let j=0;j<=steps;j++)post(x+mirror*j*dx,inner,y+j*dy,.022,.94,blue,.022,7)
   rod([x,inner,y+.94],[x+mirror*run,inner,y+lift+.94],.043,blue,9)
 }
 for(let i=0;i<=steps;i++){
   const xx=x+mirror*i*dx
   const yy=y+i*dy
   post(xx,railN,yy+.02,.018,.91,blue,.018,6)
 }
 rod([x,railN,y+.91],[x+mirror*run,railN,y+lift+.91],.042,blue,8)
}
function fence(x,n,y,w){
 box(x,n,y+.94,w,.083,.069,blue)
 box(x,n,y+.11,w,.045,.047,blue)
 const m=Math.ceil(w/.138)
 for(let i=0;i<=m;i++)box(x-w*.5+i*w/m,n,y+.09,.026,.036,.86,blue)
}
export function frontBay(s){
 const x=-s*6.5
 place(x,-8.18,0,0,()=>{
   const st=stairs.find(t=>t.front&&t.s===s)
   solid(0,-.12,6.3,4.74)
   shade(0,-1.39,.223,5,2.93)
   box(0,-2.443,.18,6.43,.32,.79,foot)
   box(0,-2.448,.92,6.55,.34,.118,'#c4bfb6')
   box(0,-2.45,1.03,6.34,.3,.1,'#7a7872')
   box(-s*3.71,1.81,.18,.64,1.2,.13,foot)
   box(-s*3.03,1.81,.18,.76,1.2,.28,foot)
   for(const side of [-1,1]){
     const cut=side===-s
     box(side*3,-.56,.18,.4,3.61,.82,foot)
     box(side*3,-.56,.99,.53,3.61,.11,'#c4bfb6')
     box(side*2.66,-2.01,1.01,1.0,1.02,10.55,cream,0,.08)
     const sill=cut?3.32:.16
     box(side*2.66,2.01,sill,1,1.5,11.56-sill,cream,0,.08)
     for(let i=1;i<=8;i++){
       box(side*2.66,-2.01,1.07+i*1.14,1.004,1.027,.014,'#beb6a8')
       if(1.07+i*1.14>sill)box(side*2.66,2.01,1.07+i*1.14,1.004,1.509,.014,'#beb6a8')
     }
     // A continuous side pane in a deep stone reveal.
     place(side*3.014,-.166,0,side*PI/2,()=>{
       glazing(0,0,1.07,2.69,9.12)
       for(const u of [-1.32,-.006,1.32])box(u,-.048,1.05,.076,.124,9.21,rim)
       for(let k=0;k<=5;k++)box(0,-.067,1.081+k*1.808,2.72,.09,.052,rim)
     })
   }
   // Landings and alternating runs share the same rise and run as the walk surface.
   const {a,b,w,h}=st
   for(let k=0;k<st.count;k++){
     const y=grade(st,k)
     box(0,1.986,y-.24,5.65,1.592,.24,'#d0cdc4')
     if(s>0)box(0,2.69,y,5.63,.14,3.93,'#bbb7af')
     if(k===st.count-1){
       box(0,-.55,y-.24,5.55,3.5,.24,cream)
       fence(0,1.14,y,4.12)
       continue
     }
     box(0,-1.87,y+h/2-.23,5.24,.90,.23,'#cac9bf')
     for(const dir of [-1,1]){
       const sign=s*dir
       place(sign*w,0,0,sign*PI/2,()=>{
         flight(-sign*(dir>0?a:b),0,dir>0?y:y+h/2,b-a,h/2,2.18,'#cecac0',-s,st.steps)
       })
     }
     fence(0,-2.27,y+h/2,4.23)
   }
   glazing(0,-2.38,1.07,4.35,9.12)
   for(let i=-2;i<=2;i++)box(i*1.065,-2.423,1.05,.086,.134,9.2,rim)
   for(let j=0;j<=5;j++)box(0,-2.42,1.076+j*1.813,4.32,.092,.045,rim)
   box(0,-2.43,10.19,6.32,.18,1.36,cream)
   for(const sign of [-1,1])box(sign*3.08,.2,10.19,.16,5.29,1.36,cream)
   box(0,.26,11.29,6.32,5.55,.26,cream)
   // Projecting cornice, dentils, drip edge, and independent slate roof.
   for(const [y,w,h,c] of [[11.23,6.42,.12,joint],[11.35,6.58,.14,cap],[11.49,6.76,.23,cream],[11.72,6.98,.11,joint],[12.19,7.24,.18,cap],[12.37,7.45,.16,cream]]){
     box(0,.14,y,w,w-.94,h,c)
   }
   for(const a of [0,-PI/2,PI/2])place(0,.14,0,a,()=>{
     for(let j=-5;j<=5;j++)box(j*.559,a?-3.46:-2.98,11.8,.249,.52,.39,'#d2c8b9')
   })
   mansard(0,.12,12.59,7.46,6.78,1.9,1.18,'#445364',false)
   box(0,.12,14.5,5.34,4.65,.16,'#384753')
 })
}
export function rearBay(s,H,fh){
 // White return tower, deep recessed stair bay and independent projecting cornice.
 const m=s, corner=-s*17.46
 place(corner,-6.96,0,0,()=>{
   const U=x=>m*x
   const floor=(x,n,y,w,d,h,c=white)=>box(U(x),n,y,w,d,h,c)
   const st=stairs.find(t=>!t.front&&t.s===s)
   const {a,b,w,h:rise}=st
   solid(U(2.42),-.25,8.8,3.42)
   shade(U(2.1),-.84,.214,6.9,3.55)
   floor(2.44,0,.17,8.99,3.84,.29,'#acb0ac')
   floor(0,-2.29,.18,2.8,.63,.13,'#bcbcb7')
   floor(0,-1.95,.27,2.8,.3,.19,'#d2d3ca')
   for(let k=0;k<st.count;k++){
     const y=grade(st,k)
     floor(.038,0,y-.29,3.75,3.74,.29)
     if(k>0){
       floor(0,-1.86,y-.075,3.8,.148,.15,reveal)
       fence(U(.02),-1.82,y,3.51)
     }
     if(k<st.count-1){
       flight(U(a),w,y,b-a,rise/2,1.51,'#d1d3d0',m,st.steps)
       flight(U(b),-w,y+rise/2,b-a,rise/2,1.51,'#dcdfda',-m,st.steps)
       floor(5.94,0,y+rise/2-.23,1.5,3.52,.23,'#d1d3d0')
       floor(4.33,-1.86,y-.26,4.88,.36,1.33)
       floor(5.91,-1.86,y+1.03,1.55,.27,.84)
       fence(U(5.86),-1.74,y+rise/2,1.45)
       floor(6.675,.012,y,.27,3.64,rise,white)
       floor(4.34,1.58,y,4.94,.14,rise,'#b5b9b4')
     }else{
       floor(4.31,.04,y-.25,4.94,3.94,.25)
       fence(U(4.38),-1.79,y,4.56)
       fence(U(0),1.58,y,3.27)
     }
     if(s>0)floor(0,1.69,y,3.68,.14,rise,'#b7bcb9')
     floor(-1.83,.05,y-.3,.36,3.74,.31)
     place(U(-1.8),.04,0,-m*PI/2,()=>fence(0,.019,y,3.35))
   }
   for(const [x,w] of [[-1.79,.63],[1.8,.56],[6.67,.45]]){
     floor(x,-1.88,.2,w,.54,x===6.67?H:H+3.28)
     floor(x,-2.177,.23,w*.79,.094,x===6.67?H-.1:H+3.21,'#f2f1ed')
     floor(x,-2.226,.28,.074,.038,x===6.67?H-.18:H+3.12,reveal)
   }
   for(const x of [-.91,.94])floor(x,-1.992,4.27,.47,.41,H-1.02)
   floor(-1.85,-.14,.31,.51,.49,H+2.64)
   for(let i=0;i<6;i++){
     floor(-1.59+i*.62,-2.002,3.91,.13,.33,.71)
     floor(-1.92,-1.6+i*.60,3.91,.36,.13,.71)
   }
   for(const h of [3.87,4.54]){
     floor(0,-2.005,h,3.86,.38,.12)
     floor(-1.9,.034,h,.41,4.19,.12)
   }
   floor(4.32,.18,H-.11,5.34,4.78,.35)
   floor(4.32,-2.21,H+.16,5.34,.18,.5)
   floor(0,1.25,H+.05,4.21,6.53,3.36,white)
   for(const [h,w,d,t,c] of [[H+.12,4.33,6.63,.17,reveal],[H+3.17,4.35,6.65,.23,reveal],[H+3.4,4.61,6.84,.31,white],[H+3.71,4.7,6.94,.12,'#c5c8c5']]){
     floor(0,1.23,h,w,d,t,c)
   }
   // Inset vertical panels and shallow diamond ornament.
   for(const a of [0,-m*PI/2])place(0,0,0,a,()=>{
     box(0,-2.073,H+.22,1.5,.135,2.63,'#e4e5e1')
     box(0,-2.165,H+1.18,1.21,.13,1.25,reveal)
     box(0,-2.24,H+1.26,1.06,.073,1.09,white)
     for(let j=0;j<4;j++){
       const p=t=>[.37*Math.cos(t),-2.293,H+1.81+.37*Math.sin(t)]
       rod(p(j*PI/2),p((j+1)*PI/2),.039,'#b8bcb9',6)
     }
   })
 })
}
