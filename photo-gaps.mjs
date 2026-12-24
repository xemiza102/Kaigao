// Render the existing campus model in plan, then draw survey marks in local metres.
// The export is independent of the live viewport and does not use a map image as a texture.
import { chromium } from 'playwright-core'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
const rows=[
 ['B ＋ G　综合楼与实验楼','据回忆，B 为综合楼，G 为实验楼，两楼相连。','外墙怎样衔接、层数、窗户排列。','从侧前方拍两楼同框，保留转角和屋顶。'],
 ['C　原图书馆','回忆中 C 是图书馆。校方旧照里可见红窗框。','原来正面朝向、外立面后来有哪些变化。','一张带两端楼角的正面照，有旧照更好。'],
 ['D　原礼堂','回忆中 D 是礼堂。影像只看得出长条楼体。','原屋顶形状、山墙样式和今天的外观。','从斜侧面拍到屋脊、短边和一侧长墙。'],
 ['E　食堂','据回忆，E 为食堂。影像可辨大致占地。','楼层、檐口和正面窗户的样式。','拍一张能看清整面外墙和侧边的全景。'],
 ['北侧长楼','卫星图能辨认几排长楼，具体用途待核实。','楼高差、屋顶和外墙样式。','一张能同时看见前后两排楼顶的远景。'],
 ['F　操场西侧平房','影像可见三排房顶。校方旧照有灰砖红窗。','哪一排对应展览馆、各排外墙有何差别。','从操场一侧拍三排山墙同框的横向全景。'],
 ['A　西南空地','据最新反馈，A 目前仍是空地。','地面材质、草地和周边树木的分布。','拍空地全景，带上地面和两侧树线。']
]
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:1170,height:1152},deviceScaleFactor:1,reducedMotion:'reduce'})
  await page.goto(pathToFileURL(path.resolve('index.html')).href+'#build')
  const png=await page.evaluate(rows=>{
    const out=document.createElement('canvas')
    const W=1170,Y=197,H=1152,cardY=Y+H+109,step=240
    out.width=W;out.height=cardY+rows.length*step+162
    const g=out.getContext('2d')
    const ink='#153f38',rust='#b43f24',teal='#236054',bg='#faf9f3'
    const font=(size,bold=false)=>{g.font=(bold?'700 ':'400 ')+size+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif'}
    const text=(t,x,y,size,c=ink,strong=false,fit=1120,align='left')=>{
      font(size,strong)
      while(g.measureText(t).width>fit&&size>27)font(--size,strong)
      g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';g.fillText(t,x,y)
    }
    const rect=(x,y,w,h,c,r=0)=>{
      g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
    }
    const badge=(x,y,num,c,r=32)=>{
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle='white';g.lineWidth=7;g.stroke();g.fillStyle=c;g.fill()
      text(String(num),x,y+1,43,'white',true,60,'center')
    }
    rect(0,0,W,out.height,bg)
    rect(0,0,W,Y,ink)
    text('开高东校区校园漫游补图清单',48,70,71,'#fffdf5',true)
    text('铁北街本部　/　按补图价值排序，优先拍 1 至 3 号',52,150,38,'#c7e3d7')
    const scale=3.16
    inspection.hide()
    inspection.frame(67,149,0,0,89.99,1000,360/Math.PI*Math.atan(H/2/(1000*scale)))
    g.drawImage(document.getElementById('scene'),0,Y,W,H)
    const px=x=>W/2+(x-67)*scale,py=n=>Y+H/2-(n-149)*scale
    const target=(i,x,n,rx,rn,tx,tn)=>{
      const c=i<=3?rust:teal
      const cx=px(x),cy=py(n),a=rx*scale,b=rn*scale
      g.beginPath();g.ellipse(cx,cy,a,b,0,0,2*Math.PI)
      g.fillStyle=i<=3?'#fcb43d33':'#99ffed1a';g.fill()
      g.strokeStyle='#fffefb';g.lineWidth=13;g.stroke();g.strokeStyle=c;g.lineWidth=7;g.stroke()
      const dx=px(tx)-cx,dy=py(tn)-cy,k=1/Math.hypot(dx/a,dy/b)
      g.beginPath();g.moveTo(cx+k*dx,cy+k*dy);g.lineTo(px(tx),py(tn))
      g.lineWidth=11;g.strokeStyle='#fffefb';g.stroke()
      g.lineWidth=6;g.strokeStyle=c;g.stroke()
      badge(px(tx),py(tn),i,c,33)
    }
    target(1,66,50,40.5,50,114,66)
    target(2,0,169,26.7,12.3,3,144)
    target(3,3,226.5,14.6,24.9,24,246)
    target(4,-44.4,226.5,25.9,24.6,-84,226)
    target(5,-18.5,282,64,28,-91,288)
    target(6,59,228.4,23.3,25.8,93,228)
    target(7,-55,30,34.2,29.5,-91,51)
    function tag(x,n,s,w=53) {
      const a=px(x),b=py(n)
      rect(a-w/2,b-24,w,48,'#fffff6f5',10)
      text(s,a,b,34,ink,true,w-8,'center')
    }
    tag(86,61,'B');tag(57,17,'G');tag(0,169,'C');tag(3,226.5,'D')
    tag(-44,226.5,'E');tag(59,228,'F');tag(-55,30,'A')
    tag(0,0,'正门',98);tag(0,105,'办公楼',131);tag(164,225,'运动场',139)
    rect(801,832,333,293,'#fffcf5f7',20)
    text('定位示意图',968,876,44,ink,true,316,'center')
    text('正门在图下方',968,937,36,teal,false,317,'center')
    text('楼形、路网与花坛',968,984,34,teal,false,317,'center')
    text('位置均有估计成分',968,1030,34,teal,false,317,'center')
    text('不代表当前实景',968,1083,34,rust,true,317,'center')
    rect(0,Y+H,W,88,'#e7efe9')
    text('旧照请注明大致年份，方便和同角度近照对比。',49,Y+H+43,40,ink,true,1079)
    rows.forEach(([name,known,miss,photo],i)=>{
      const y=cardY+step*i,c=i<3?rust:teal
      rect(26,y,1118,225,'#ffffff',20)
      badge(84,y+45,i+1,c,30)
      text(name,136,y+44,47,ink,true,920)
      const lines=[['已知',known],['还缺',miss],['拍法',photo]]
      for(let j=0;j<3;j++){
        const yy=y+99+j*49
        text(lines[j][0],58,yy,36,j===2?rust:'#54706a',true,93)
        text(lines[j][1],169,yy,39,j===2?ink:'#324640',j===2,944)
      }
    })
    const end=cardY+rows.length*step
    rect(0,end,W,162,ink)
    text('只拍公共室外外观，避开可识别的人脸和车牌。',48,end+50,40,'#fffdf4',true,1080)
    text('依据　校友回忆、学校公开旧照、年份未核实的卫星影像',48,end+111,35,'#cce1d9',false,1080)
    return out.toDataURL('image/png').split(',')[1]
  },rows)
  fs.mkdirSync('preview',{recursive:true})
  fs.writeFileSync('preview/photo-gaps.png',Buffer.from(png,'base64'))
  console.log(path.resolve('preview/photo-gaps.png'),fs.statSync('preview/photo-gaps.png').size)
}finally{await browser.close()}
