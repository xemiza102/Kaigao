import {build} from 'esbuild'
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=f=>fs.readFileSync(f,'utf8')
const result=await build({absWorkingDir:process.cwd(),entryPoints:['src/game.js'],bundle:true,format:'iife',write:false,minify:true,legalComments:'inline',target:'es2020',charset:'utf8'})
const source=result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const credit=read('../../node_modules/clipper-lib/clipper.js').split('(function ()')[0]
const html=read('src/page.html')
 .replace('/*STYLE*/',()=>read('src/style.css')+'\n'+read('src/echo.css'))
 .replace('/*SCRIPT*/',()=>source)
 .replace('</head>',()=> '<!-- '+credit+'\nThree.js\n'+read('../../node_modules/three/LICENSE')+'-->\n</head>')
fs.writeFileSync('index.html',html)
console.log('Built l4d/echo/index.html',Buffer.byteLength(html),'bytes')
