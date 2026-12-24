import {chromium} from 'playwright-core'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try {
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,190))})
 p.on('request',r=>{if(/^http/.test(r.url()))errors.push(r.url())})
 await p.goto(new URL('compare.html',import.meta.url).href)
 for(let i=3;i>=0;i--){
   await p.locator('nav button').nth(i).tap()
   await p.evaluate(()=>Promise.all([...document.images].map(im=>im.decode())))
 }
 await p.locator('input').press('ArrowRight')
 assert.equal(await p.locator('input').inputValue(),'36')
 await p.screenshot({path:'.work/compare.jpg'})
 await p.tap('a')
 await p.waitForSelector('#steps')
 await p.tap('#steps')
 await p.locator('#choices button').nth(1).tap()
 await p.tap('#up')
 await p.waitForFunction(()=>document.getElementById('floorLabel').textContent.includes('2 层 · 平台')&&document.getElementById('pause').hidden,null,{timeout:120000})
 await p.tap('#across')
 await p.waitForFunction(()=>document.getElementById('floorLabel').textContent.includes('左侧走廊'),null,{timeout:90000})
 await p.tap('#pause')
 await p.waitForSelector('#back')
 await p.tap('#back')
 await p.waitForFunction(()=>document.getElementById('floorLabel').textContent.includes('左后楼 · 2 层 · 平台')&&document.getElementById('pause').hidden,null,{timeout:200000})
 await p.tap('#down')
 await p.waitForFunction(()=>document.getElementById('floorLabel').textContent.includes('左后楼 · 1 层 · 平台')&&document.getElementById('pause').hidden,null,{timeout:120000})
 await p.screenshot({path:'preview/offline.jpg',quality:93})
 assert.deepEqual(errors,[])
 console.log('Offline comparison page and touch test: up, cross, stop, resume, down passed.')
} finally {await browser.close()}
