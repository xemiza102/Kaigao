import {chromium} from 'playwright-core'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1.5,hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.goto(new URL('index.html',import.meta.url).href)
 for(let i=0;i<8;i++){
  await p.tap('#info')
  assert(await p.isVisible('#about'))
  await p.locator('#details button').nth(i).tap()
  assert(!await p.isVisible('#about'))
  await p.waitForTimeout(190)
  await p.screenshot({path:'.work/detail'+i+'.jpg',quality:88})
 }
 await p.locator('#views button').nth(4).tap()
 await p.waitForTimeout(230)
 assert.match(await p.innerText('#help'),/在校时/)
 await p.screenshot({path:'preview/phone.jpg',quality:92})
 await p.locator('#views button').nth(7).tap()
 await p.waitForTimeout(180)
 await p.screenshot({path:'.work/phoneCanteen.jpg',quality:88})
 await p.tap('#walk')
 await p.tap('#dpad button')
 await p.tap('#walk')
 assert.equal(await p.getAttribute('#walk','aria-pressed'),'false')
 assert.deepEqual(errors,[])
 console.log('Eight detail views, captions and walk controls passed on offline mobile simulation')
}finally{await b.close()}
