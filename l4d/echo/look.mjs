import {chromium} from 'playwright-core'
import {pathToFileURL,fileURLToPath} from 'node:url'
import path from 'node:path'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await b.newPage({viewport:{width:1360,height:800}})
page.on('pageerror',e=>console.log(e.stack))
page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,1200))})
await page.goto(pathToFileURL(path.resolve('index.html')).href+'#test')
const snap=async name=>{await page.waitForTimeout(350);await page.screenshot({path:'preview/'+name+'.jpg',quality:92})}
await snap('menu')
console.log(await page.evaluate(()=>{
let a={x:0,n:-12}
return __game.stages.map(s=>{
 const r=__game.route(a,s.target)
 const clean=r.every((p,i)=>__game.clearLine(i?r[i-1]:a,p))
 a=s.target
 return [s.id,__game.allowed(a.x,a.n),r.length,clean]
})
}))
await page.click('#btn-start')
await snap('start')
await page.evaluate(()=>{__game.move(0,18,0,.03);__game.step(.03)})
await snap('view')
await page.click('#btn-pause')
await snap('paused')
}finally{await b.close()}
