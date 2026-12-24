import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {fileURLToPath,pathToFileURL} from 'node:url'
import path from 'node:path'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const errors=[]
 const p=await b.newPage({viewport:{width:1440,height:900}})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,400))})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.goto(pathToFileURL(path.resolve('index.html')).href)
 assert(await p.evaluate(()=>typeof window.__game==='undefined'))
 const shot=async name=>{await p.waitForTimeout(300);await p.screenshot({path:'preview/'+name+'.jpg',quality:93})}
 await shot('menu')
 await p.click('[data-diff=expert]')
 assert.equal(await p.getAttribute('[data-diff=expert]','aria-pressed'),'true')
 await p.click('[data-diff=normal]')
 await p.click('.mast .quality')
 assert.equal(await p.getAttribute('.mast .quality','aria-pressed'),'false')
 await p.click('.mast .quality')
 await p.click('#btn-start')
 await p.waitForSelector('#hud')
 await shot('start')
 await p.keyboard.down('w')
 await p.waitForFunction(()=>parseFloat(document.querySelector('#obj-pin-text').textContent.match(/[0-9]+/)?.[0])<48,null,{timeout:45000})
 await p.keyboard.up('w')
 await p.keyboard.press('Escape')
 await p.waitForSelector('#overlay-pause')
 await shot('paused')
 assert.equal(await p.locator('#log span').count(),12)
 await p.click('#btn-resume')
 await p.click('#btn-pause')
 await p.click('#btn-restart-p')
 assert.equal(await p.isVisible('#hud'),true)
 assert.deepEqual(errors,[])
 console.log('Direct offline HTML launch / quality / difficulty / WASD / pause / restart passed')
}finally{await b.close()}
