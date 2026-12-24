import fs from 'node:fs'
import {build} from 'esbuild'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=f=>fs.readFileSync(f,'utf8')
const js=await build({absWorkingDir:process.cwd(),entryPoints:['src/play.js'],bundle:true,format:'iife',write:false,minify:true,target:'es2020',charset:'utf8'})
const credits=read('../../node_modules/clipper-lib/clipper.js').split('(function ()')[0]+read('../../node_modules/three/LICENSE')
const html=read('src/play.html').replace('/*STYLE*/',()=>read('src/play.css')).replace('/*SCRIPT*/',()=>js.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')).replace('</head>',()=>'<!-- '+credits+' --></head>')
fs.writeFileSync('index.html',html)
if(process.argv.includes('--publish'))fs.writeFileSync('../index.html',html)
console.log('Signal',Buffer.byteLength(html),'bytes')
