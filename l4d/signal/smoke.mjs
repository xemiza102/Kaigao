import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({viewport:{width:420,height:820},isMobile:true,hasTouch:true,deviceScaleFactor:1})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.goto(new URL('../index.html',import.meta.url).href)
 assert.equal(await p.evaluate(()=>typeof window.review),'undefined')
 await p.tap('#start')
 await p.waitForSelector('#pulse.ready',{timeout:90000})
 await p.tap('#swing')
 await p.waitForFunction(()=>document.querySelector('#tally').textContent.includes('1 / 10'))
 await p.tap('#up')
 await p.waitForFunction(()=>document.querySelector('#floorLabel').textContent.includes('2 层 · 平台'),null,{timeout:140000})
 await p.tap('#menu')
 assert.equal(await p.innerText('#title'),'暂停')
 await p.tap('#start')
 await p.tap('#audio')
 assert.equal(await p.innerText('#audio'),'静音')
 await p.tap('#across')
 await p.waitForFunction(()=>document.querySelector('#floorLabel').textContent.includes('走廊'))
 await p.tap('#pause')
 await p.waitForSelector('#back')
 assert.deepEqual(errors,[])
 console.log('Normal offline entry passed on touch device simulation')
}finally{await b.close()}
