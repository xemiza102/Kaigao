import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:1120,height:690}})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,320))})
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,360))}})
 p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())})
 const snap=async key=>p.screenshot({path:'preview/'+key+'.jpg',quality:95})
 const call=async (n,auto=true)=>{const status=await p.evaluate(([n,auto])=>{review.step(n,auto);return review.status()},[n,auto]);console.log(status.state,status.index,status.kills,status.part,status.route,status.shield);return status}
 await p.goto(new URL((process.argv.includes('--main')?'../':'')+'index.html#test',import.meta.url).href)
 assert.deepEqual(errors,[])
 await snap('title');await p.click('#start')
 await call(58,false);await snap('start')
 await p.keyboard.press('Space')
 await p.click('#up')
 assert.equal((await call(156)).index,1)
 await p.click('#across')
 await call(154,false)
 await snap('link')
 await p.click('#pause')
 await p.click('#back')
 assert.equal((await call(442)).index,2)
 await p.click('#down');assert((await call(200)).index>=3)
 assert.equal((await call(480)).index,4)
 console.log('decoded',await p.evaluate(()=>review.status().audio))
 await p.waitForFunction(()=>review.status().audio[0]===10)
 await snap('radio')
 for(let i=0;i<3;i++){
   await p.waitForFunction(i=>{
     if(review.status().signal>i)return true
     if(document.querySelector('#beacon').classList.contains('locked'))document.querySelector('#beacon').click()
     return review.status().signal>i
   },i)
   console.log('Tuned',i+1)
 }
 assert.equal((await call(58)).state,'win')
 await snap('sent')
 await p.click('#start')
 assert.equal((await call(720,false)).state,'lost')
 await p.click('#start')
 await p.keyboard.press('Escape')
 await p.click('#free')
 for(let i=0;i<5;i++){
   await p.locator('#freeMenu button').nth(i).click()
   assert((await call(14)).free);await p.click('#menu')
   if(i<4)await p.click('#free')
 }
 await p.setViewportSize({width:390,height:844})
 await p.click('#again');await call(65,false);await snap('phone')
 await p.click('#audio')
 await p.click('#swing')
 await p.click('#menu')
 await snap('paused')
 assert.deepEqual(errors,[])
 console.log('Passed')
}finally{await b.close()}
