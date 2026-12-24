import {stairs,start,point,local,tryStep} from './src/walkways.js'
import {stepsFrom,here} from './src/guide.js'
import assert from 'node:assert/strict'
const run=(p,action)=>{
 const targets=stepsFrom(p,action)
 assert(targets.length>0,action+JSON.stringify(p))
 for(const target of targets){
   const dx=target.x-p.x,dn=target.n-p.n,m=Math.ceil(Math.hypot(dx,dn)/.08)
   for(let i=0;i<m;i++){
    const old=p.y
    tryStep(p,p.x+dx/m,p.n,()=>false)
    tryStep(p,p.x,p.n+dn/m,()=>false)
    assert(Math.abs(old-p.y)<.09)
   }
   if(Math.hypot(p.x-target.x,p.n-target.n)>.001)throw Error(JSON.stringify({p,target,action,z:here(p)}))
 }
}
for(const st of stairs){
 const p=start(st)
 for(let i=0;i<st.count;i++){
  assert.equal(here(p).k,i)
  if(st.s<0&&i<3){
    run(p,'across');assert.notEqual(here(p).st,st);assert.equal(here(p).k,i)
    run(p,'across');assert.equal(here(p).st,st);assert.equal(here(p).k,i)
  }else assert.equal(stepsFrom(p,'across').length,0)
  if(i<st.count-1)run(p,'up')
 }
 assert(!stepsFrom(p,'up').length)
 for(let i=st.count-1;i>0;i--){run(p,'down');assert.equal(here(p).k,i-1)}
 assert(!stepsFrom(p,'down').length)
 console.log('Climbed and descended',st.s,st.front,st.count)
}
