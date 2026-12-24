import {planPreview} from './plan-preview.mjs'
import {verifyPaths} from './test-paths.mjs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
process.chdir(path.dirname((await import('node:url')).fileURLToPath(import.meta.url)))
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
const quick=process.argv.includes('--quick')
const dir='.work'
fs.mkdirSync(dir,{recursive:true})
fs.mkdirSync('preview',{recursive:true})
try {
 const page=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,reducedMotion:'reduce'})
 const errors=[]
 page.on('console',msg=>{if(['error','warning'].includes(msg.type()))console.log(msg.text().slice(0,260))})
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message,e.stack?.slice(0,380))})
 page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
 await page.goto(pathToFileURL(path.resolve('index.html')).href+'#build',{timeout:90000})
 assert.equal(errors.length,0)
 const snap=async name=>{await page.waitForTimeout(215);await page.screenshot({path:name+'.jpg',quality:94,timeout:90000})}
 const show=async i=>page.evaluate(i=>window.inspection.go(i),i)
 console.log(await page.evaluate(()=>[inspection.view(),inspection.report()]))
 await verifyPaths(page)
 await snap('preview/campus')
 for(const i of [1,2,3,4,5,6,7,8,9]){
   await page.locator('#views button').nth(i).click()
   assert.equal(await page.locator('#relation').isVisible(),i===2)
   await snap(dir+'/test'+i)
 }
 await show(0)
 await page.click('#walk')
 await snap(dir+'/walk')
 await page.keyboard.down('Shift')
 await page.keyboard.down('w')
 await page.waitForFunction(()=>inspection.view().n>=48,null,{timeout:30000})
 await page.keyboard.up('w')
 await page.keyboard.up('Shift')
 assert.ok((await page.evaluate(()=>inspection.view().n))>=48)
 await snap(dir+'/square')
 await page.keyboard.press('Escape')
 assert.equal(await page.locator('#walk').getAttribute('aria-pressed'),'false')
 await page.click('#info')
 assert(await page.locator('#about').isVisible())
 await page.keyboard.press('Escape')
 await page.click('#labels')
 assert.equal(await page.locator('.pin:visible').count(),0)
 await page.click('#labels')
 await page.click('#compass')
 await snap(dir+'/top')
 await page.setViewportSize({width:390,height:844})
 await show(0);await snap(dir+'/mobile')
 assert.equal(await page.locator('.pin:visible').count(),4)
 for(const i of [1,2,3,4,6,7,8,9]){await show(i);await snap(dir+'/mobile'+i)}
 if(!quick){
   await page.setViewportSize({width:1920,height:1080})
   await page.evaluate(()=>inspection.hide())
   for(const [i,name] of [[0,'overview'],[1,'gate'],[2,'office'],[3,'stone'],[4,'library'],[5,'track'],[6,'hall'],[7,'canteen'],[8,'complex'],[9,'lab']]){
     await show(i);await snap('preview/'+name)
   }
   for(const [i,name] of ['front','rear','front-pair','rear-pair','teaching','report','stand','clock'].entries()){
     await page.evaluate(i=>document.querySelectorAll('#details button')[i].click(),i)
     await snap('preview/'+name)
   }
   await planPreview(page)
 }
 assert.deepEqual(errors,[])
 console.log('Checks passed')
} finally {await b.close()}
