import {chromium} from 'playwright-core'
import {fileURLToPath} from 'node:url'
import fs from 'node:fs'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1152,height:800},reducedMotion:'reduce'})
 const errs=[]
 p.on('pageerror',e=>{console.log(e.stack);errs.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.log(m.text().slice(0,2000));errs.push('shader')}})
 const names=['front','rear','front-pair','rear-pair']
 const suffix=process.argv[2]||'test'
 const views=[]
 for(const ver of ['current','old']){
   if(ver==='old'&&process.argv[3]!=='compare')break
   await p.goto(new URL((ver==='old'?'../album/':'')+'index.html#build',import.meta.url).href)
   console.log(ver,await p.evaluate(()=>inspection.audit()))
   await p.evaluate(()=>inspection.hide())
   for(const [i,key] of names.entries()){
     if(ver==='current'){
       const v=await p.evaluate(i=>{document.querySelectorAll('#details button')[i].click();return inspection.view()},i)
       views.push(v)
     }else{
       await p.evaluate(v=>inspection.frame(v.x,v.n,v.y,v.yaw*180/Math.PI,v.pitch*180/Math.PI,v.r,v.fov),views[i])
     }
     await p.waitForTimeout(200)
     await p.screenshot({path:'preview/'+key+'-'+(ver==='old'?'before':suffix)+'.jpg',quality:94})
   }
 }
 if(errs.length)throw Error(errs.join())
}finally{await browser.close()}
