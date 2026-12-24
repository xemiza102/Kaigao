import {PI,TAU,ivory,pale,base,tile,ridge,glass,red,frame,gold,stair,stone,section,place,box,post,orb,rod,roof,mansard,arch,poly,arc,taper,sign,canvasMap,printPlane,floorMedallion,shade,solid,pick,oval} from './kit.js'
const ink='#564e42', trim='#ded0b9', dark='#625850'
const blues=['#344d60','#38556a','#547088','#4f6879','#4d6879','#3e5969']
export function windowBay(x,n,y,w,h,edge=frame,mullions=1) {
  box(x,n,y,w,.145,h,edge)
  box(x,n-.072,y+.105,w-.18,.062,h-.20,pick(blues))
  box(x,n-.105,y+h*.699,w-.12,.07,.075,edge)
  for(let i=1;i<=mullions;i++)box(x-w/2+i*w/(mullions+1),n-.125,y,.074,.056,h,edge)
  box(x,n-.11,y-.065,w+.2,.26,.11,trim)
}
export function steps(x,n,w,count=3,rise=.16,depth=.39) {
  for(let i=0;i<count;i++)box(x,n-(count-i-.5)*depth,.095,w-i*.07,depth+.01,(i+1)*rise,stair)
}
function column(x,n,y,r,h) {
  post(x,n,y,r*1.3,.18,base)
  post(x,n,y+.18,r*1.17,.17,pale)
  post(x,n,y+.33,r,h-.66,ivory,r*.92,16)
  post(x,n,y+h-.33,r*1.13,.18,trim)
  box(x,n,y+h-.15,r*2.6,r*2.6,.18,pale)
}
export function teeth(x,n,y,w,h=.5,spacing=.56) {
  const count=Math.round(w/spacing)
  for(let i=0;i<count;i++)box(x-w/2+(i+.5)*w/count,n,y,spacing*.33,h*.97,h,ivory)
}
function bands(x,n,w,d,y) {
  for(const [off,extra,h,c] of [[0,.18,.17,trim],[.17,.44,.16,ivory],[.33,.91,.17,pale],[.5,1.08,.11,trim]])
    box(x,n,y+off,w+extra,d+extra,h,c)
}
function banner(x,n,y,s){
  post(x,n,y,.03,1.9,'#f7f3da')
  for(let j=0;j<3;j++){
    orb(x,n,y+1.5-j*.53,.31,.31,.265,s,1)
    post(x,n,y+1.23-j*.53,.144,.075,gold)
  }
  post(x,n,y+.06,.051,.29,gold)
}
function miniUrn(x,n,y,s=1){
  post(x,n,y,.34*s,.22*s,'#a8a298',.46*s,14)
  post(x,n,y+.22*s,.46*s,.12*s,'#b8b2a7',.52*s,14)
  orb(x,n,y+.46*s,.46*s,.46*s,.28*s,'#c43129',0)
  for(let i=0;i<5;i++){
    const a=i*TAU/5
    orb(x+Math.cos(a)*.25*s,n+Math.sin(a)*.25*s,y+.54*s,.2*s,.2*s,.18*s,'#d6382f',-1)
  }
}
export function schoolGate(){
  section('01  铁北街校门',()=>{
    box(0,0,.04,31.6,10.2,.128,'#dfd8c7')
    // Central lintel deck spanning the 4-tower double-depth triumphal gate.
    box(0,0,6.27,11.6,6.1,2.65,ivory)
    box(0,0,6.49,10.5,6.36,.23,trim)
    box(0,0,7.14,11.6,6.48,.13,pale)
    box(0,0,8.64,11.6,6.54,.2,pale)
    box(0,0,8.87,12.2,6.8,.17,trim)
    // Recessed dark flat roof deck between the 4 corner towers.
    box(0,0,9.02,10.4,5.4,.08,'#6a6c68')
    teeth(0,-3.24,6.68,10.58,.48,.56)
    teeth(0,3.24,6.68,10.58,.48,.56)
    // Authentic signage: Traditional on south (street) face, Simplified on north (campus) face.
    sign('開封高中',0,-3.12,7.92,8.7,1.29,'#3a322c')
    sign('开封高中',0,3.12,7.92,8.7,1.29,'#3a322c',PI)
    for(const side of [-1,1]){
      const x=side*6.85
      solid(x,0,3.65,5.5)
      // Rusticated plinth and core body linking front & rear towers.
      box(x,0,.1,3.55,6.2,1.84,'#a29483')
      for(let k=0;k<5;k++){
        box(x,0,.21+k*.327,3.69,6.32,.3,base)
      }
      box(x,0,1.83,3.94,6.64,.18,pale)
      box(x,0,2,3.22,5.6,7.15,ivory,0,.11)
      for(let j=0;j<16;j++)box(x,0,2.17+j*.436,3.25,5.62,.031,base)
      for(const off of [-.85,.85])for(const f of [-1,1])column(x+off,f*3.04,2,.45,7.17)
      // Double-depth 4 square dentil-corniced towers with sunken dark roof wells.
      for(const f of [-1,1]){
        const tn=f*2.25
        bands(x,tn,3.8,2.95,9.13)
        box(x,tn,9.72,3.18,2.52,1.3,ivory)
        box(x,tn,10.62,3.68,2.98,.17,base)
        for(const s2 of [-1,1])teeth(x,tn+s2*1.42,10.68,3.6,.7,.56)
        // Outer hollow crown walls forming recessed dark square well.
        for(const s2 of [-1,1]){
          box(x,tn+s2*1.32,11.02,3.82,.42,.56,pale)
          box(x+s2*1.7,tn,11.02,.42,3.06,.56,pale)
        }
        box(x,tn,11.04,3.04,2.24,.12,'#54524c')
      }
      banner(4.64*side,-1.25,4.45,'#c63121')
      banner(4.64*side,1.25,4.45,'#c63121')
      const bx=side*13.2
      solid(bx,.2,4.54,6.38)
      box(bx,.22,.12,4.53,6.25,4.92,ivory,0,.2)
      box(bx,.22,.12,4.64,6.35,1.36,base)
      box(bx,.22,1.42,4.86,6.54,.18,pale)
      windowBay(bx,-2.945,1.79,1.61,1.97)
      box(bx,-3.02,3.75,2,.31,.16,trim)
      box(bx,-3.06,3.9,.89,.33,.2,pale)
      // Ornate arched pedestrian side door beside guardroom.
      box(side*9.78,-2.92,.12,2.04,0.28,3.45,'#35302c')
      arch(side*9.78,-2.92,2.75,2.32,.32,.95,1.5,ivory)
      place(bx,.22,0,PI,()=>windowBay(0,-3.18,1.84,2.45,2.14))
      box(side*11.89,0,4.58,7.76,6.12,1.28,ivory)
      box(side*11.89,0,4.67,7.62,6.38,.21,trim)
      teeth(side*11.89,-3.16,4.91,7.5,.7,.59)
      box(side*11.89,0,5.63,8.05,6.88,.26,pale)
      box(side*11.89,0,5.89,7.97,6.72,.16,base)
      box(side*11.89,0,6.05,7.4,5.9,.08,'#6a6c68')
      for(let i=0;i<2;i++){
        const xx=side*(10.3+i*2.8)
        post(xx,0,6.05,.028,2.05,stone)
        box(xx+.33,0,7.06,.68,.045,1.02,['#e2453b','#dcab41'][i])
      }
      // Open ornate dark wrought-iron gate leaves folded slightly inside.
      place(5.04*side,1.2,0,side===1?PI*.58:PI*.42,()=>{
        for(let i=0;i<21;i++){
          const t=i/20,h=3.03+(1-Math.cos(t*PI))*.39
          box(4.92*t,0,.21,.045,.075,h,'#2e3336')
          post(4.92*t,0,h+.22,.067,.16,gold,0,6)
          if(i<20)rod([4.92*t,0,h+.1],[4.92*(t+.05),0,3.13+(1-Math.cos((t+.05)*PI))*.39],.057,'#4a443c')
        }
        for(const y of [.37,.88,2.81])box(2.46,0,y,5,.12,.084,'#2e3336')
      })
      for(let i=0;i<4;i++){
        const xx=side*(7.06+2.42*i)
        post(xx,-5.3,.13,.31,.18,stone)
        orb(xx,-5.3,.65,.44,.44,.44,pale,1)
      }
    }
    // Red national flag at center and flanking colorful pennants on the main gate roof.
    post(0,-1.1,9.08,.04,4.2,stone)
    printPlane(.92,-1.1,12.25,1.8,1.2,flagTexture(),'校门国旗',0,true)
    for(const [xx,c] of [[-3.6,'#4a98c4'],[-2.1,'#e26382'],[2.1,'#e26382'],[3.6,'#4a98c4']]){
      post(xx,-1.1,9.08,.03,2.55,stone)
      box(xx+.34,-1.1,10.55,.68,.04,1.02,c)
    }
  })
}
function medallion(){
  const map=canvasMap(512,512,(ctx,W,H)=>{
    ctx.translate(W*.5,H*.5)
    ctx.fillStyle='#d4c2a4';ctx.strokeStyle='#9c8f77'
    for(const r of [238,209,139]){
      ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.lineWidth=8
      if(r===238)ctx.fill()
      ctx.stroke()
    }
    ctx.fillStyle='#847661';ctx.textAlign='center';ctx.font='bold 138px Georgia'
    ctx.fillText('K',0,36);ctx.font='bold 42px Georgia';ctx.fillText('1902',0,96)
    ctx.font='bold 47px KaiTi'
    ;[...'河南省开封高级中学'].forEach((ch,i)=>{ctx.save();ctx.rotate((i-4)*.36);ctx.fillText(ch,0,-160);ctx.restore()})
    ctx.font='bold 30px Georgia';ctx.fillText('KAIFENG',0,187)
  })
  printPlane(0,92.82,16.06,1.76,1.76,map,'校徽示意')
}
function overpassBridge(s){
  // Authentic enclosed overpass bridge spanning across the east & west teaching roads (x = ±26.87).
  // Corner piers sit cleanly outside BOTH the north-south teaching road and the east-west gallery walkway.
  const cx=s*26.9, nMid=106.3, w=11.4, d=10.8
  for(const px of [s*21.75, s*32.0]){
    for(const pn of [101.6, 111.0]){
      box(px,pn,.12,1.18,1.58,4.6,pale)
      box(px,pn,.14,1.32,1.74,.48,base)
      solid(px,pn,1.18,1.58)
    }
    // Red vertical decorative plaque on the south-facing inner pier faces.
    box(px,100.78,1.55,.42,.08,2.15,'#a82820')
    sign(s<0?'為|黨|育|人':'為|國|育|才',px,100.72,2.62,.38,1.9,'#ffe29a')
  }
  // Underside ceiling slab above the open drive-through passage.
  box(cx,nMid,4.55,w,d,.42,ivory)
  // 2F neoclassical beige enclosed bridge gallery.
  box(cx,nMid,4.97,w,d,3.72,ivory,0,.08)
  box(cx,nMid,4.97,w+.42,d+.48,.24,trim)
  box(cx,nMid,8.25,w+.46,d+.54,.18,trim)
  box(cx,nMid,8.42,w+.54,d+.62,.28,pale)
  for(const f of [-1,1]){
    place(cx,nMid,0,f===1?PI:0,()=>{
      teeth(0,-(d/2+.26),7.96,w+.3,.56,.54)
      // Wide center horizontal window + flanking narrow vertical windows on both faces.
      windowBay(0,-(d/2+.04),5.85,5.2,1.92,frame,3)
      for(const off of [-4.05,4.05]){
        windowBay(off,-(d/2+.04),5.85,1.15,1.92,frame,0)
        box(off*.78,-(d/2+.16),4.97,.36,.32,3.62,pale)
      }
    })
  }
  // 3F recessed dark-glass clerestory gallery under a pale corrugated low-pitched roof.
  box(cx,nMid,8.7,w-.5,d-.6,1.65,'#3d4c58')
  for(let i=-3;i<=3;i++){
    box(cx+i*1.45,nMid-d/2+.3,8.7,.14,.14,1.65,pale)
    box(cx+i*1.45,nMid+d/2-.3,8.7,.14,.14,1.65,pale)
  }
  box(cx,nMid,10.35,w+.15,d+.15,.22,'#d8d2c3')
  // Standing-seam light corrugated roof surface.
  for(let i=-5;i<=5;i++)box(cx+i*.95,nMid,10.57,.12,d-.1,.07,'#c4beb0')
}
export function administration(){
  section('02  办公楼与拱廊',()=>{
    solid(0,105,42,16)
    shade(0,104,.192,32,16)
    box(0,105,.09,42.5,16.1,15.52,ivory,0,.13)
    box(0,105,.14,42.9,16.35,.6,base)
    for(let s of [-1,1]){
      for(let i=0;i<5;i++){
        const x=s*(7.12+i*3.014)
        box(x,96.85,4.58,2.27,.45,10.88,'#746f68')
        for(let j=0;j<4;j++){
          windowBay(x,96.5,j*3.51+1.02,1.87,2.29)
        }
        box(x-1.47*s,96.412,4.56,1.08,1.12,7.19,ivory)
        box(x-1.47*s,95.79,10.45,.79,.16,.79,trim)
        // Emphasise the shadow gap and the upper arcade on the two wings.
        column(x+1.47*s,96.03,11.97,.265,3.43)
        box(x-1.47*s,95.84,4.75,.93,.13,.25,'#d6cbb9')
        box(x-1.47*s,95.80,10.36,1.11,.18,.14,'#cabfab')
      }
      // Open ground-floor loggia with arch cutouts & white pergola trellis beams overhead.
      for(let i=0;i<=4;i++){
        const x=s*(5.95+i*3.721)
        box(x,94.45,.12,1.05,1.26,4.51,pale)
        box(x,94.45,.14,1.19,1.45,.42,base)
        if(i<4)arch(x+s*1.861,94.45,2.69,2.705,1.26,1.03,1.97,pale)
        if(i>0){
          box(x,93.757,2.02,.142,.16,.84,frame)
          box(x,93.642,2.19,.21,.21,.47,'#edd7a0')
          box(x,93.638,2.68,.31,.31,.111,frame)
        }
      }
      box(13.36*s,95.4,4.58,16.1,3.33,.19,ivory)
      // White pergola trellis rafters atop the 1F arcade matching real drone photos.
      for(let k=0;k<7;k++)box(s*(7.2+k*2.05),95.35,4.77,.24,3.1,.28,pale)
      box(13.36*s,93.86,4.77,15.8,.22,.28,pale)
      box(13.36*s,95.52,.108,16.1,3.3,.17,stone)
      // Neat low red-and-green flower strip along arcade plinth (replaces oversized bushes).
      box(13.36*s,93.36,.15,14.8,.88,.24,'#9a958b')
      box(13.36*s,93.36,.39,14.4,.68,.18,'#4e7a3d')
      for(let k=0;k<12;k++)orb(s*(7.1+k*1.14),93.36,.63,.36,.24,.16,k%2?'#c4322b':'#9c2222',-1)
      solid(13.36*s,94.45,15.93,1.12)
      for(let i=0;i<6;i++)place(0,105,0,s*PI/2,()=>{
        const xx=-6.2+i*2.5
        for(let j=0;j<4;j++)windowBay(xx,-21.29,j*3.52+1.05,1.56,2.19)
      })
      overpassBridge(s)
    }
    for(let x=-19.5;x<=20;x+=3)for(let j=0;j<4;j++)place(0,105,0,PI,()=>{
      windowBay(x,-8.15,j*3.52+1.1,1.86,2.25)
    })
    sign('创全国文明校园',-13.38,93.788,4.139,11.65,.73,ink)
    sign('树教育良好形象',13.38,93.788,4.139,11.8,.73,ink)
    box(0,105,11.78,42.95,17.31,.27,pale)
    for(const side of [-1,1]){
      const xx=side*13.47
      box(xx,95.94,11.66,16.05,1.13,.21,'#d8cdb9')
      box(xx,95.91,11.87,16.17,1.34,.19,pale)
      teeth(xx,95.62,11.28,15.85,.39,.6)
      box(xx,95.7,15.25,16.2,.8,.18,'#b5ae9f')
    }
    // Authentic blue-grey mansard skirt roof wrapping a flat concrete terrace.
    mansard(0,105,15.56,45.2,19.3,2.44,2.4,'#445364',false)
    // Raised centre bay and recessed paired columns.
    box(0,103.34,6,10.47,15.9,12.84,'#bfae96')
    for(let s of [-1,1]){
      box(s*4.74,94.43,.13,2.19,3.13,6.61,pale)
      box(s*4.64,94.35,.15,2.49,3.34,.52,base)
      box(s*4.69,94.44,3.76,2.44,3.28,.23,trim)
      box(s*4.75,94.67,7,1.85,3.27,11.31,ivory)
      for(let i=0;i<14;i++)box(s*4.75,93.027,7.3+i*.73,1.84,.04,.029,base)
      column(s*2.89,93.81,7.39,.39,6.96)
    }
    box(0,95.088,7,7.95,1.2,8.27,'#766f63')
    for(let j=0;j<2;j++)windowBay(0,94.38,7.78+j*3.5,4.14,2.52,frame,3)
    arch(0,94.09,12.57,4.47,.35,1.06,1.6,'#ad9c84')
    box(0,94.31,10.35,5.09,.34,.19,'#c6b59b')
    arch(0,94.43,3.59,7.32,3.13,1.63,3.14,pale)
    // Red LED motto banner strip across the main entrance arch.
    box(0,93.02,3.76,6.8,.12,.62,'#5e1612')
    sign('富强 民主 文明 和谐 自由 平等',0,92.93,4.07,6.5,.44,'#ff604a',0,'Microsoft YaHei, sans-serif')
    box(0,94.7,6.67,12.17,3.95,.34,trim)
    box(0,94.7,6.99,12.87,4.13,.27,pale)
    box(0,94.15,14.24,7.9,2.5,4.01,ivory)
    box(0,94.1,17.79,11.6,2.61,.14,trim)
    box(0,94.1,14.18,7.81,2.64,.14,trim)
    medallion()
    teeth(0,92.92,18.1,11.75,.58,.63)
    bands(0,102.22,11.83,18.91,18.64)
    mansard(0,102.2,19.39,10.8,14.6,2.04,1.22,'#445364',false)
    box(0,96.476,.31,7.4,.52,4.79,'#384452')
    for(let i=0;i<4;i++)windowBay(-2.47+1.647*i,96.1,.48,1.59,3.11,'#87503a',0)
    // Bronze lettering and the moulded sill below the projecting central bay.
    sign('办公楼',0,92.825,5.975,3.89,.8,'#aa801e')
    teeth(0,92.75,6.40,11.63,.31,.49)
    box(0,92.76,6.71,12.18,.24,.095,'#e9e0cd')
    for(const s of [-1,1]){
      box(s*3.73,93.06,7.25,.14,.19,6.93,'#cabeaa')
      box(s*3.82,93.08,14.2,.28,.2,3.58,'#d7cdbd')
    }
    steps(0,94,8.25,3)
  })
}
function openBook(x,n,y,ang){
  place(x,n,y,ang,()=>{
    // Stepped stone pedestal with sculpted flat open book spread on top.
    box(0,0,0,1.72,1.12,.22,'#8d8b84')
    box(0,0,.22,1.58,1.02,.16,'#d8d2c6')
    box(0,0,.38,1.46,.92,.1,'#ebe7de')
    for(const s of [-1,1]){
      box(s*.36,0,.48,.66,.86,.055,'#f7f4ed')
      // Subtle sculpted horizontal text lines on each open page.
      for(let r=0;r<5;r++)box(s*.36,-.28+r*.14,.536,.48,.032,.012,'#a49d90')
    }
    box(0,0,.48,.09,.9,.07,'#b8b0a0')
  })
}
export function flagCourt(){
  section('05  升旗台与广场',()=>{
    const fn=60.5
    // Semicircular 3-step south-facing terrace strictly inside |x| <= 4.6 < 4.895.
    for(let i=0;i<3;i++){
      const r=4.6-i*.42
      post(0,fn-1.5,.15+i*.16,r,.17,i%2?stair:stone,r,32)
    }
    // Main square marble deck & 4 corner pedestals with red flower urns.
    box(0,fn,.15,8.4,7.4,.48,stone)
    box(0,fn,.63,8.6,7.6,.12,pale)
    for(const sx of [-1,1])for(const sn of [-1,1]){
      box(sx*3.65,fn+sn*3.05,.63,.76,.76,.62,pale)
      miniUrn(sx*3.65,fn+sn*3.05,1.25,.82)
    }
    // Raised central white marble dais with terracotta-red top center.
    box(0,fn,.75,4.8,4.2,.32,pale)
    box(0,fn,1.07,3.8,3.2,.08,'#8c453a')
    for(const sx of [-1,1])for(const sn of [-1,1])box(sx*2.15,fn+sn*1.85,1.07,.55,.55,.16,ivory)
    // Steps on north and south edges of the central dais.
    steps(0,fn-2.1,3.2,2,.14,.32)
    post(0,fn,.75,.52,.42,trim)
    post(0,fn,1.15,.122,20.2,'#abafb1',.057)
    orb(0,fn,21.38,.147,.147,.147,gold)
    solid(0,fn,7.6,5.0)
    const map=flagTexture()
    printPlane(2.07,fn-.01,19.65,4.12,2.75,map,'国旗',0,true)
    // Symmetrical triangular raised green lawn beds with open-book sculptures flanking the flagpole.
    for(const s of [-1,1]){
      const pts=[[s*10.7,57.2],[s*18.6,57.2],[s*10.7,65.2]]
      if(s<0)pts.reverse()
      poly(pts,.17,.26,pale)
      const inner=[[s*11.1,57.6],[s*17.6,57.6],[s*11.1,64.2]]
      if(s<0)inner.reverse()
      poly(inner,.43,.08,'#649246')
      openBook(s*13.0,59.5,.51,s*-.28)
      // Corner stone balls along the plaza edge of each triangular bed.
      for(const [bx,bn] of [[s*10.7,57.2],[s*18.6,57.2],[s*10.7,65.2]]){
        orb(bx,bn,.55,.28,.28,.28,stone,1)
      }
      solid(s*13.6,60.0,4.8,4.6)
    }
    // Iconic circular 3-petal lotus-bud stone plaza medallion (r = 11.2m).
    floorMedallion(0,78.5,.186,11.2,'plaza')
  })
}


export function flagTexture(){
  return canvasMap(600,400,ctx=>{
      ctx.fillStyle='#e22923';ctx.fillRect(0,0,600,400);ctx.fillStyle='#ffda38'
      function star(x,y,r,a){
        ctx.beginPath()
        for(let i=0;i<10;i++){
          const R=r*(i%2?.382:1),b=a+i*PI/5
          ctx.lineTo(x+R*Math.cos(b),y+R*Math.sin(b))
        }
        ctx.closePath();ctx.fill()
      }
      star(100,100,60,-PI/2)
      for(let [x,y] of [[200,40],[240,80],[240,140],[200,180]])star(x,y,20,Math.atan2(100-y,100-x))
    })
}
