import {site,groundPlane,landscape,lanes,reserved,clearance,roadReport,plaza,lawns} from './lanes.js'
import {polygon,rectangle,ovalPlan,join,without,contains,boxGap,distance,area,intersect} from './plan.js'
import {crown,setSeed,granite,obstacles,asWorld,PI,TAU,ivory,pale,base,tile,ridge,glass,red,frame,gold,stair,stone,road,lawn,section,place,box,post,orb,oval,rod,taper,sign,canvasMap,printPlane,emblem1902,floorMedallion,shade,solid,arc,poly,strip,path,rng,pick} from './kit.js'
// L-shaped site. The model axes follow the main avenue instead of true north.
const curb='#e8dfca', paving='#d8d1be', tan='#d4c9aa', redPath='#b8684d'
const outline=site
function foundation(){
  poly(outline,-4.28,2.72,'#aa9d8a')
  poly(outline,-1.56,.3,'#e9ddbf')
  poly(outline,-1.26,1.23,'#c9b899')
  poly(outline,-.03,.09,'#d0c9b2')
  groundPlane()
  box(5,-12.74,.062,191.99,11.77,.056,'#797f83')
  for(let i=-87;i<100;i+=7)box(i,-12.74,.12,3.16,.133,.013,ivory)
  for(let n of [-18.45,-7.02])box(5,n,.117,191.9,.19,.013,ivory)
  for(let i=-6;i<=6;i++)box(.85*i,-12.73,.139,.45,10.91,.023,'#efe8d6')
  for(let s of [-1,1])box(s*6.12,-12.74,.133,.16,11.2,.019,pale)
  // Southwest lawn (Area A) matching real drone photos.
  landscape(rectangle(-55.5,30,63,56),'#74a24d')
  box(60,267,.119,27.42,17.12,.023,'#bd8c66')
  for(let i of [-1,1]){
    box(60+i*6.43,267,.149,11.9,13.01,.024,'#82a16a')
    for(let s of [-1,1])box(60+i*6.43,267+s*6.48,.174,11.9,.1,.017,ivory)
  }
  // Volleyball net posts, white top tape, mesh band & low green perimeter wire fence.
  for(const sn of [-1,1])post(60,267+sn*7.4,.15,.07,2.55,'#3b4a54',.065,10)
  box(60,267,2.32,.05,14.8,.08,'#f5f5f2')
  box(60,267,1.45,.03,14.6,.88,'#c8cec8')
  for(const sn of [-1,1]){
    for(let x=46.5;x<=73.6;x+=4.5)post(x,267+sn*8.5,.14,.05,2.6,'#3f634c',.05,8)
    for(const fy of [.9,1.8,2.6])box(60,267+sn*8.5,fy,27.2,.04,.045,'#557b62')
  }
  for(let n=258.5;n<=275.6;n+=4.25)post(73.6,n,.14,.05,2.6,'#3f634c',.05,8)
  for(const fy of [.9,1.8,2.6])box(73.6,267,fy,.04,17.0,.045,'#557b62')
}
function fence(a,b,front=false){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]),angle=Math.atan2(b[1]-a[1],b[0]-a[0])
  place((a[0]+b[0])/2,(a[1]+b[1])/2,0,angle,()=>{
    box(0,0,.08,length,.45,front?.79:1.88,'#b7a892')
    box(0,0,front?.86:1.91,length,.54,.16,ivory)
    if(front){
      for(let k=0;k<length;k+=.31)box(k-length/2,0,.89,.043,.063,1.61,frame)
      for(let y of [1.23,2.32])box(0,0,y,length,.118,.084,frame)
    }
    const count=Math.ceil(length/6.7)
    for(let k=0;k<=count;k++){
      const x=(k/count-.5)*length
      box(x,0,.09,.62,.62,front?2.58:2.11,ivory)
      box(x,0,front?2.66:2.18,.79,.76,.16,'#6b695b')
    }
  })
}
function border(){
  const perimeter=[[-15.42,0],[-89,0],[-89,65],[-82,65],[-82,199],[-79,199],[-79,316],[224,316],[224,136],[99,136],[99,0],[15.42,0]]
  for(let i=1;i<perimeter.length;i++){
    fence(perimeter[i-1],perimeter[i],i===1||i===perimeter.length-1)
    solid((perimeter[i-1][0]+perimeter[i][0])/2,(perimeter[i-1][1]+perimeter[i][1])/2,Math.abs(perimeter[i][0]-perimeter[i-1][0])+.5,Math.abs(perimeter[i][1]-perimeter[i-1][1])+.5)
  }
}
const greens=['#78a455','#629049','#709846','#8ba84c','#487951','#76a653','#508158','#688e48','#96af52']
const bark='#776044'
const trunks=[], furniture=[], plantBlocks=[], beds=[]
// Approximate positions at the gate-facing corners of the two teaching gardens.
export const stoneBed={x:39.36,n:72.29,angle:-.42}
let walls=[]
function gap(x,n) {
  let free=clearance(x,n)
  for(const rect of [...walls,...beds])free=Math.min(free,boxGap(x,n,rect))
  return free
}
function reserveTree(x,n,height,slender=false){
  const [X,N]=asWorld(x,n)
  const space=gap(X,N)
  const desired=height*(slender?.15:.38)
  if(space<(slender?1.02:1.45)||contains(plaza,X,N))return 0
  const crown=Math.min(desired,space-.12)
  if(trunks.some(p=>Math.hypot(X-p.x,N-p.n)<Math.max(2.26,(crown+p.radius)*.79)))return 0
  trunks.push({x:X,n:N,radius:crown,edge:clearance(X,N)})
  solid(x,n,.46,.46)
  return crown
}
function tree(x,n,h=8,kind=0){
  const limit=reserveTree(x,n,h,kind===1)
  if(!limit)return
  const size=Math.min(limit*.70,h*rng(.242,.311)),c=pick(greens),c2=pick(['#89ab51','#8fb257','#9dbf6c','#7ba753'])
  const r=h*.022
  // Flush tree square, sunken soil and a lower whitewashed trunk.
  if(n>0&&lawns.some(p=>contains(p,x,n))){
    post(x,n,.242,.48,.034,'#76623f',.48,10)
  }else{
    box(x,n,.127,1.43,1.43,.068,'#b4aa94')
    box(x,n,.195,1.25,1.25,.016,'#715b3e')
    for(let s of [-1,1])box(x+.48*s,n,.21,.091,1.24,.024,'#574c3e')
  }
  shade(x,n,.282,size*1.75,size*1.51)
  post(x,n,.15,r,h*.71,bark,r*.55,8)
  post(x,n,.14,r+.013,1.17,'#efe5d0',r*.93,8)
  if(kind===1){
    const tone=pick(['#416f53','#3d694a','#567b44'])
    crown(x,n,h*.54,limit*.87,limit*.88,h*.39,tone,1,rng(0,PI))
    crown(x,n,h*.8,limit*.55,limit*.58,h*.24,tone)
    return
  }
  const light=kind===2?pick(['#dead57','#d19a42','#e09e53','#debd64']):c
  for(let i=0;i<4;i++){
    const t=TAU*i/4+x,px=x+Math.cos(t)*size*.62,pn=n+Math.sin(t)*size*.62
    const y=h*rng(.615,.855)
    rod([x,n,h*.375],[px,pn,y],r*.47,bark,5)
    crown(px,pn,y,size*.73,size*.73,Math.min(size*.87,h*.212),light,0,t)
  }
  crown(x,n,h*.79,size*.993,size*.93,size*1.07,light,1,rng(0,PI))
  crown(x+r*1.7,n-r*2,h*.916,size*.61,size*.61,size*.63,kind===2?light:c2,0,rng(0,PI))
}
function pine(x,n,h){
  const lim=reserveTree(x,n,h)
  if(!lim)return
  shade(x,n,.278,h*.36)
  post(x,n,.15,h*.026,h*.82,bark,h*.015,8)
  for(let i=0;i<5;i++){
    const px=x+Math.sin(i*2)*lim*.34,pn=n+Math.cos(i*2)*lim*.28,y=h*(.4+i*.139)
    rod([x,n,y-.18*h],[px,pn,y],.064,bark)
    crown(px,pn,y,lim*.61,lim*.55,h*.125,i%2===0?'#3b6946':'#4a7c46',0,i*2)
  }
}
function hedge(x,n,w,d,h=.52) {
  const footprint=rectangle(x,n,w+.31,d+.31)
  if(area(intersect(footprint,reserved))>.0001)return
  box(x,n,.17,w+.31,d+.31,.2,curb)
  box(x,n,.37,w,d,h,'#5f8843',0,.22)
  box(x,n,.37+h,w-.22,d-.22,.061,'#84a54e')
  solid(x,n,w,d)
  plantBlocks.push(footprint)
}
function shrub(x,n,r,c=pick(greens)){
  if(gap(x,n)<r+.27)return
  crown(x,n,.51,r,r*.9,.38+r*.22,c,0,x)
}
function lamp(x,n) {
  if(gap(x,n)<.42||trunks.some(p=>Math.hypot(x-p.x,n-p.n)<1.2))return
  post(x,n,.136,.178,.59,'#514e48')
  post(x,n,.56,.086,3.93,frame,.063)
  post(x,n,4.42,.29,.21,frame,.15)
  orb(x,n,4.79,.28,.28,.34,'#fff4ce')
  solid(x,n,.28,.28)
  furniture.push([x,n,.22])
}
function bench(x,n,ang){
  if(gap(x,n)<1.38)return
  place(x,n,0,ang,()=>{
    for(const s of [-1,1])box(s*.86,0,.19,.123,.68,.44,frame)
    for(let i=-1;i<=1;i++)box(0,i*.241,.56,2.46,.217,.083,'#a36a44')
    box(0,.34,.68,2.45,.1,.34,'#a86b42')
    solid(0,0,2.5,.77)
  })
  furniture.push([x,n,1.31])
}
function row(x,n,dx,dn,count,h,kind=0){
  for(let i=0;i<count;i++)tree(x+i*dx,n+i*dn,h*rng(.91,1.1),kind===3?i%5===3?2:0:kind)
}
function gardens(){
  for(const s of [-1,1]){
    landscape(rectangle(s*14.0,19.9,9.2,26.8))
    landscape(polygon([[5.53*s,32],[16*s,32],[25*s,37.46],[24.4*s,47.8],[8*s,47.7]]))
    landscape(rectangle(s*50.96,81.42,36.63,26.85))
    landscape(rectangle(s*50.81,95.49,34.74,1.28))
    landscape(rectangle(s*51,154.53,35.7,2.05))
  }
  landscape(polygon([[30,48.5],[66,48.5],[67,62],[30,62]]))
  // Restored green lawns flanking the narrower Library lotus plaza (2ca775ad).
  landscape(rectangle(-16.8,149.2,11.4,11.6))
  landscape(rectangle(16.8,149.2,11.4,11.6))
  landscape(rectangle(54,175.72,32.6,26.72))
  landscape(rectangle(85.29,118.89,8.76,34.55))
  // Extend the adjacent planting to the western edge without adding any substitute route.
  landscape(polygon([[-81.6,65.8],[-65,65.8],[-67.35,94],[-71.71,100],[-71.71,153.5],[-66.7,158.6],[-66.7,180.5],[-69.65,183],[-69.65,198.55],[-81.6,198.55]]),'#98ad70')
  landscape(polygon([[-78.6,199.55],[-67,199.55],[-65.2,206],[-65.2,247],[-58.25,248],[-58.25,262.7],[-70.4,263.5],[-70.4,311.5],[-78.6,311.5]]),'#9dae75')
  landscape(rectangle(-47.5,187.02,43.82,12.38))
  landscape(rectangle(-34.61,172,5.77,20))
  landscape(rectangle(-38.51,201.89,55.5,2.74))
  landscape(rectangle(-14.5,185.1,10.5,5.59))
  landscape(rectangle(14.5,185.1,10.5,5.59))
  landscape(rectangle(-40,193.29,53,2.81))
  landscape(rectangle(26.4,224,4.99,39.24))
  landscape(rectangle(-21,225,2.61,38.74))
  landscape(rectangle(36.91,224,1.55,37.37))
  landscape(rectangle(-15.6,270.3,71,5.6))
  landscape(rectangle(-10.46,284.6,84,4.8))
  landscape(rectangle(59,296,31.4,3.07))
}
function palmTree(x,n,y,h=4.6){
  // Fan palm tree with slender fibrous trunk and radiating green fronds.
  post(x,n,y,.14,h*.78,'#6c553e',.10,8)
  for(let i=0;i<9;i++){
    const a=i*TAU/9+x*.3
    rod([x,n,y+h*.76],[x+Math.cos(a)*1.35,n+Math.sin(a)*1.35,y+h*.92],.07,'#3d7841',4)
    crown(x+Math.cos(a)*1.1,n+Math.sin(a)*1.1,y+h*.88,.68,.42,.22,i%2?'#448242':'#56964e',0,a)
  }
  crown(x,n,y+h*.96,.55,.55,.32,'#4f8e48',0)
}
function avenuePlanter(x,n){
  // Authentic rectangular boxwood planter bed with tall banner lamp post & red flower stone urn.
  if(area(intersect(rectangle(x,n,2.1,4.6),reserved))>.0001)return
  box(x,n,.17,2.05,4.4,.22,'#c8c4b9')
  box(x,n,.39,1.7,4.05,.38,'#4f7b3b',0,.18)
  box(x,n,.77,1.45,3.8,.08,'#789d4e')
  // Sleek dark-grey lamp post with twin vertical red campus banners.
  post(x,n-.85,.39,.075,4.6,'#3f464c',.065,10)
  box(x,n-.85,4.95,.62,.62,.14,'#525a60')
  for(const s of [-1,1]){
    box(x+s*.42,n-.85,2.75,.52,.04,1.65,'#b82a24')
    sign('立德树人',x+s*.42,n-.88,3.58,.46,1.45,'#ffd875',0,'KaiTi, STKaiti, serif')
  }
  // Large round stone urn filled with bright red flowers.
  post(x,n+1.05,.39,.48,.34,'#9c978d',.58,14)
  post(x,n+1.05,.73,.68,.24,'#b8b3a8',.74,14)
  orb(x,n+1.05,1.08,.68,.68,.38,'#c6302a',0)
  for(let i=0;i<6;i++){
    const a=i*TAU/6
    orb(x+Math.cos(a)*.38,n+1.05+Math.sin(a)*.38,1.18,.26,.26,.2,'#db3d34',-1)
  }
  solid(x,n,1.8,4.0)
  plantBlocks.push(rectangle(x,n,2.1,4.6))
}
function clockMonument(){
  // Iconic 1981 Class Clock Monument relocated to roundabout center (28.5, 36.8).
  place(28.5,36.8,0,-.45,()=>{
    solid(0,0,3.8,3.8)
    // Circular stepped granite island on a crisp paved base disk.
    post(0,0,.15,3.4,.12,'#d8d3c5',3.4,28)
    post(0,0,.27,2.7,.28,'#8c8a84',2.65,24)
    post(0,0,.55,2.45,.26,'#c9c6be',2.4,24)
    post(0,0,.81,2.1,.18,'#dbd8d0',2.05,24)
    // Tapered square granite obelisk body.
    taper(0,0,.99,1.72,1.62,2.45,1.42,1.34,'#b9b6ae')
    // Blue-green round Kaifeng High School 1902 emblem on south-west facing front.
    emblem1902(0,-.84,2.18,1.18,1.18,0)
    for(let j=0;j<4;j++){
      const a=1.76-j*.068
      box(0,0,1.08+j*.565,a,a-.10,.037,'#948e84')
    }
    box(0,0,3.37,1.61,1.54,.12,'#ddd9ce')
    // Upper recessed circular clock chamber framed by 4 stone corner piers.
    for(const sx of [-1,1])for(const sn of [-1,1])box(sx*.56,sn*.52,3.44,.28,.28,1.65,'#b2afa7')
    box(0,0,3.44,1.02,.96,1.65,'#64676a')
    // Clock dial textures on front and back.
    const dialTex=canvasMap(256,256,(ctx,W,H)=>{
      ctx.clearRect(0,0,W,H)
      ctx.translate(W/2,H/2)
      ctx.fillStyle='#3b4246';ctx.beginPath();ctx.arc(0,0,124,0,TAU);ctx.fill()
      ctx.fillStyle='#e8eee9';ctx.beginPath();ctx.arc(0,0,104,0,TAU);ctx.fill()
      ctx.fillStyle='#242a2e';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 24px Georgia'
      for(let h=1;h<=12;h++){
        const a=h*TAU/12-PI/2
        if(h%3===0)ctx.fillText(String(h),Math.cos(a)*78,Math.sin(a)*78)
        else{ctx.beginPath();ctx.arc(Math.cos(a)*82,Math.sin(a)*82,4,0,TAU);ctx.fill()}
      }
      ctx.strokeStyle='#1f262a';ctx.lineCap='round'
      ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-42,-16);ctx.stroke()
      ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(18,-62);ctx.stroke()
    })
    printPlane(0,-.52,4.25,1.08,1.08,dialTex,'钟面',0)
    printPlane(0,.52,4.25,1.08,1.08,dialTex,'钟面背',PI)
    // Plaque strip 一九八一届毕业生敬赠.
    box(0,-.72,5.21,1.65,.12,.34,'#c4c1b8')
    sign('一九八一届毕业生敬赠',0,-.79,5.38,1.58,.24,'#44423c',0,'KaiTi, STKaiti, serif')
    // Flared flat granite canopy roof.
    taper(0,0,5.09,1.65,1.55,.32,2.75,2.65,'#b5b2aa')
    box(0,0,5.41,2.95,2.85,.18,'#cfccc4')
    box(0,0,5.58,2.83,2.75,.058,'#898b87')
    for(let i=-4;i<=4;i++)for(const s of [-1,1]){
      box(i*.26,s*1.14,5.22,.094,.31,.18,'#a59e8f')
      box(s*1.20,i*.26,5.22,.30,.096,.18,'#a59e8f')
    }
  })
}
function springSculpture(x,n){
  // White winged sculpture (春之声) on red pedestal matching real photo 92e64d9a.
  place(x,n,0,-.45,()=>{
    solid(0,0,2.2,1.8)
    box(0,0,.15,1.95,1.15,.98,'#a8322a')
    sign('春之声',0,-.59,.64,1.1,.42,'#ffe49c',0,'KaiTi, STKaiti, serif')
    box(0,0,1.13,2.05,1.25,.14,pale)
    // Flowing white draped figure & sweeping wings.
    taper(0,0,1.27,.68,.42,1.85,.42,.28,'#f2f2ee')
    orb(0,0,3.35,.22,.22,.28,'#f2f2ee',1)
    rod([-.15,0,2.75],[-1.15,0,3.55],.14,'#f2f2ee',8)
    rod([.15,0,2.75],[1.15,0,3.85],.14,'#f2f2ee',8)
    orb(-.75,0,3.05,.52,.16,.72,'#ecece6',0,-.4)
    orb(.75,0,3.2,.52,.16,.8,'#ecece6',0,.4)
  })
}
function planting(){
  gardens()
  for(let s of [-1,1]){
    row(s*18,-3.35,s*9.27,0,8,8.45,3)
    if(s>0){
      row(s*11.5,9.3,0,6.52,4,8.32)
      row(s*15.8,9.3,0,7.12,4,6.5,1)
    }else{
      // Thinned west avenue trees so Southwest Lawn A opens clearly from the gate avenue.
      tree(-15.8,12.5,7.2,0)
      tree(-15.8,28.5,7.0,0)
    }
    for(let k=0;k<3;k++)tree(s*(15.12+k*4.3),35.67+k*3.16,7.14,1)
    for(let k=0;k<3;k++) {
      lamp(s*21.52,69.2+k*9.65)
      bench(s*21.31,71.9+k*8.99,s>0?-PI/2:PI/2)
    }
    row(s*34.8,94.37,s*6.26,0,6,7.85,1)
    row(s*35,69.24,s*6.38,0,6,7.65,3)
    row(s*35.7,154.03,s*6.4,0,6,6.62)
    for(let i=0;i<5;i++){
      tree(s*21.6,116.22+i*8.11,7.74,1)
      lamp(s*21.8,120.26+i*8.17)
    }
    // Follow the alumnus’s correction for both open courts.
    // Independent seeds preserve planting beyond the courtyards.
    setSeed(s<0?1548628070:4044351531)
    for(let i=0;i<3;i++)tree(s*33.13,77.69+6.2*i,6.65,1)
    for(let i=0;i<5;i++){
      const k=s*(41.5+i*5.4)
      pine(k,75.1+i*1.5,rng(4.21,6.3))
      tree(s*(37.6+i*5.31),83.44+i*1.56,7.4,i===3?2:0)
    }
    for(let j=0;j<47;j++)shrub(s*rng(34,67),rng(69,93.78),rng(.63,1.56))
    hedge(s*45.53,91.72,20.46,.76,.52)
    hedge(s*66.59,81,1.09,18.34,.44)
  }
  // Scattered young ornamental trees inside the lush green Southwest Lawn (Area A).
  for(const [ax,an,ah] of [[-68,20,7.2],[-52,36,6.8],[-40,18,6.5],[-64,42,7.6],[-38,44,6.4],[-56,22,7.0]]){
    tree(ax,an,ah,0)
  }
  // 6 fan palm trees in semicircular stone planters flanking Report Hall north entrance (n = 141.4).
  for(const px of [-16,-12,-8,8,12,16]){
    post(px,141.4,.17,1.4,.42,'#b8b5ac',1.4,18)
    post(px,141.4,.59,1.18,.08,'#5b843e',1.18,16)
    palmTree(px,141.4,.65,4.2)
  }
  // Authentic lotus floor medallion south of the old Library (above continuous .198 stone plaza).
  floorMedallion(0,149.8,.204,4.0,'lotus')
  row(-84.87,6.7,0,7.75,7,8.74)
  row(-78,55.64,8.5,0,7,8.96,3)
  row(-78,6.35,8.5,0,7,8.1,3)
  row(-24.96,8.7,0,7.4,6,8.45)
  row(32,51.5,6,0,5,7.5,3)
  row(33,57.18,6,0,6,8.6)
  row(63.71,50,0,8.57,2,6.73,1)
  for(let i=0;i<18;i++)shrub(34+i*1.69,50.2+i*.22,1.28)
  for(let i=0;i<16;i++)tree(-76.83+Math.cos(i*2.7)*1.95,73+i*7.91,8.23,i%6===4?2:0)
  for(let i=0;i<13;i++)tree(-73+Math.sin(i*1.3)*1.75,205+i*8.54,i<7?8:6.65)
  row(-70.6,166.41,0,6.59,5,8.52)
  row(-65.6,193.5,7.2,0,8,8.06,3)
  row(-64.1,202.02,6.47,0,15,7.26,3)
  row(-65,246.11,6.94,0,14,7.85,3)
  row(-68.14,209,0,7.61,5,8.23)
  row(-20.52,211,0,7.24,5,8.29)
  row(26.3,210.7,0,5.9,3,7.3)
  row(26.3,231.3,0,6.04,3,7.36)
  pine(-12.3,162.2,5.41)
  pine(14.65,162.12,6.23)
  row(-11.9,184.87,6,0,5,7.19)
  row(15,210.7,0,6.69,2,7.2,1)
  row(15,236.1,0,6.69,2,7.2,1)
  row(-34.7,163.42,0,7.67,3,8.35)
  row(85.29,103,0,7.83,5,8.51)
  row(46.76,295.38,6.27,0,5,8.97)
  row(-50.22,270.81,6.5,0,12,8.35,3)
  row(-51.43,284.69,6.5,0,14,7.45,3)
  row(-65.63,312.86,8.34,0,17,7.82)
  for(let i=0;i<3;i++)row(45.47,206.34+i*16.37,5.9,0,6,6.79,3)
  for(const x of [-10,10])row(x,118.56,x>0?4.92:-4.92,0,3,6.79)
  for(const x of [-64,-49,-36])row(x,94.28,0,0,1,6.54)
  row(38.27,165.39,6.39,0,6,7.21,1)
  row(42.76,192.85,6.87,0,5,7.37,3)
  for(let j=0;j<9;j++)tree(115.54,147.48+j*18.06,7.86,j===6?2:0)
  for(let j=0;j<6;j++){
    lamp(73.16,111.45+j*14.39)
    lamp(-59.61+j*13.73,194.33)
    lamp(38.67+j*6.76,194.22)
  }
  lamp(-65.33,101.68)
  for(let x of [-62,-39,15,44,64])bench(x,193.98,0)
}
function displayBoard(x,n,ang=0,awning=false){
  place(x,n,0,ang,()=>{
    solid(0,0,2.8,.42)
    for(const sx of [-1.22,1.22])post(sx,0,.14,.055,2.25,'#262b2f',.05,8)
    box(0,0,.85,2.76,.18,1.52,'#262b2f')
    box(0,-.11,.94,2.56,.04,1.32,'#f2efe6')
    box(0,-.14,1.94,2.56,.02,.28,awning?'#2c6496':'#b5332d')
    if(awning){
      box(0,-.08,2.42,3.0,.82,.08,'#4f6d82',0,0)
      box(0,-.48,2.34,3.0,.06,.12,'#2c3842')
    }
  })
}
function gardenStones(){
  // The stone uses traditional calligraphy 和誠|愛毅 with lush crimson 一串红 ring & compact 校训石 plaque.
  const {x,n,angle}=stoneBed
  place(x,n,0,angle,()=>{
    oval(0,0,.188,6.13,3.93,.17,curb)
    oval(0,0,.32,5.97,3.75,.158,'#4f7b38')
    shade(0,0,.481,4,2.38)
    // Rich dark-green inner foliage ring.
    for(let i=0;i<36;i++){
      const a=i*TAU/36
      crown(3.45*Math.cos(a),1.92*Math.sin(a),.66,.66,.5,rng(.28,.46),pick(['#467238','#568542']),0,a)
    }
    // Lush double ring of bright crimson 一串红 salvia blossoms.
    for(let i=0;i<48;i++){
      const a=TAU*i/48
      crown(Math.cos(a)*5.12,Math.sin(a)*3.06,.56,.52,.44,rng(.24,.38),pick(['#c82622','#dd342c','#a81d1c']),0,a)
    }
    for(let i=0;i<36;i++){
      const a=TAU*i/36+.05
      crown(Math.cos(a)*4.35,Math.sin(a)*2.55,.64,.48,.4,rng(.24,.36),pick(['#dd342c','#c82622']),0,a)
    }
    // Compact dark-framed curved-top 校训石 plaque raised cleanly above the red salvia blossoms.
    place(-2.6,-2.55,.62,.28,()=>{
      for(const sx of [-.42,.42])post(sx,0,-.26,.04,1.08,'#26282a',.04,8)
      box(0,0,.36,1.04,.1,.64,'#2c2e30')
      orb(0,0,1.0,.52,.05,.18,'#2c2e30',0)
      sign('校训石',0,-.07,.68,.84,.28,'#f2d478',0,'KaiTi, STKaiti, serif')
    })
    pine(2.93,1.07,4.63)
    pine(-3.16,1.14,4.28)
    granite(0,0,1.49,1.72,1.59,1.66)
    sign('和誠|愛毅',0,-1.267,1.834,1.48,1.44,'#a83226')
    solid(0,0,7,4.21)
  })
  place(-x,n,0,-angle,()=>{
    oval(0,0,.2,5.66,3.4,.26,lawn)
    box(0,0,.41,2.2,.71,2.73,'#d9c9ad')
    sign('诚毅和爱|与时俱进',0,-.367,1.89,1.91,1.67,'#655039')
    pine(-2.66,.24,4.44)
    for(let i=0;i<24;i++)crown(4.15*Math.cos(TAU*i/24),2.5*Math.sin(TAU*i/24),.79,.95,.75,.51,pick(greens))
    solid(0,0,7,4.2)
  })
  // Reserve the full footprint when the remaining garden planting is generated.
  for(const s of [-1,1]){
    beds.push([s*x-5.98,s*x+5.98,n-4.51,n+4.51])
    plantBlocks.push(ovalPlan(s*x,n,s>0?12.26:11.32,s>0?7.86:6.8,s*angle))
  }
  // Reserve ceremonial avenue planters, clock monument, and sculptures before planting().
  for(const s of [-1,1]){
    for(const pn of [19,27,35,43]){
      avenuePlanter(s*7.4,pn)
      beds.push([s*7.4-1.3,s*7.4+1.3,pn-2.6,pn+2.6])
    }
  }
  clockMonument()
  beds.push([28.5-3.6,28.5+3.6,36.8-3.6,36.8+3.6])
  springSculpture(26.3,217.5)
  beds.push([26.3-1.8,26.3+1.8,217.5-1.6,217.5+1.6])
  // 沃土 stone in the southeast lawn of the Auditorium.
  place(26.3,211.5,0,-.35,()=>{
    solid(0,0,1.6,1.0)
    granite(0,0,.72,1.15,.68,1.05)
    sign('沃|土',0,-.56,.88,.48,.92,'#225884')
  })
  beds.push([26.3-1.4,26.3+1.4,211.5-1.2,211.5+1.2])
  // 4-column square pavilion (方亭) with stone sphere bench & upright crimson 育人百年 stele.
  place(-21.2,207.2,0,0,()=>{
    solid(0,0,3.6,3.6)
    box(0,0,.14,3.8,3.8,.32,'#c8c4b9')
    for(const sx of [-1,1])for(const sn of [-1,1]){
      box(sx*1.45,sn*1.45,.46,.32,.32,3.1,'#e6e2d8')
      orb(sx*1.72,sn*1.72,.78,.18,.18,.18,'#b5b2a8',1)
    }
    for(const s of [-1,1]){
      box(0,s*1.45,.46,2.4,.36,.42,'#d4d0c4')
      box(s*1.45,0,.46,.36,2.4,.42,'#d4d0c4')
    }
    // Iconic stone sphere supporting the south bench slab (4f5f3dbc).
    orb(0,-1.45,.58,.26,.26,.26,'#a8a69e',1)
    box(0,0,3.56,4.5,4.5,.28,'#e6e2d8')
    taper(0,0,3.84,4.7,4.7,.95,.6,.6,'#686c6e')
    orb(0,0,4.88,.22,.22,.24,'#a8a69e',1)
  })
  beds.push([-21.2-2.6,-21.2+2.6,207.2-2.6,207.2+2.6])
  place(-21.2,203.4,0,0,()=>{
    solid(0,0,1.4,.7)
    box(0,0,.14,1.45,.72,.32,'#525658')
    box(0,0,.46,1.15,.42,1.95,'#8e2220')
    sign('育|人|百|年',0,-.23,1.44,.62,1.35,'#f7d97e',0,'KaiTi, STKaiti, serif')
  })
  beds.push([-21.2-1.2,-21.2+1.2,203.4-1.0,203.4+1.0])
  // Black-framed standing stele 开封市 钱学森事迹展览馆.
  place(43.6,206.3,0,0,()=>{
    solid(0,0,1.8,.36)
    box(0,0,.14,1.9,.46,.28,'#8c8e8a')
    box(0,0,.42,1.72,.22,2.05,'#24282b')
    box(0,-.12,.56,1.52,.05,1.78,'#f0ece2')
    sign('开封市|钱学森事迹展览馆',0,-.16,1.58,1.42,.88,'#9c2824',0,'KaiTi, STKaiti, serif')
  })
  beds.push([43.6-1.4,43.6+1.4,206.3-1.0,206.3+1.0])
  // Rectangular stepped pale-granite curbed terrace with dark-grey layered rockery & yellow marigold ring (32e00da7).
  place(49.0,176.1,0,0,()=>{
    solid(0,0,5.2,3.8)
    box(0,0,.14,5.2,3.8,.34,'#d8d5cc')
    box(0,0,.48,4.6,3.2,.12,'#527a3c')
    // Bright yellow marigold flower border around the dark rockery base.
    for(let i=0;i<16;i++){
      const a=TAU*i/16
      crown(Math.cos(a)*1.85,Math.sin(a)*1.15,.68,.32,.28,.22,i%2?'#e5b822':'#f2cc38',-1,a)
    }
    for(const [rx,rn,ry,sx,sn,sy] of [[0,0,.88,1.45,.95,.55],[-.85,.12,.76,.85,.62,.42],[.82,-.14,.74,.78,.58,.4],[.1,.18,1.32,.88,.55,.38]]){
      orb(rx,rn,ry,sx,sn,sy,pick(['#4a4b48','#5a5b57']),0,rx)
    }
  })
  beds.push([49.0-3.2,49.0+3.2,176.1-2.4,176.1+2.4])
  // Standing black-framed campus display board rows.
  for(const s of [-1,1])for(const bx of [38,42.5,47,51.5]){
    displayBoard(s*bx,93.8,0)
    beds.push([s*bx-1.8,s*bx+1.8,93.8-1.0,93.8+1.0])
  }
  for(const bn of [20,26.5,33,39.5]){
    displayBoard(-12.5,bn,PI/2)
    beds.push([-12.5-1.0,-12.5+1.0,bn-1.8,bn+1.8])
  }
  // Canteen curved-awning bulletin boards: south side of 运动区横路 facing north (a8380698).
  for(const bx of [-55,-50,-38,-33]){
    displayBoard(bx,194.2,PI,true)
    beds.push([bx-1.8,bx+1.8,194.2-1.0,194.2+1.0])
  }
  // North–south row of curved-awning bulletin boards along east side of Canteen avenue (70647f9a).
  for(const bn of [216,222,228,234]){
    displayBoard(-20.8,bn,-PI/2,true)
    beds.push([-20.8-1.0,-20.8+1.0,bn-1.8,bn+1.8])
  }
  place(9.21,160.11,0,-.31,()=>{
    box(0,0,.13,2.01,1.38,.31,'#9e927d')
    orb(0,0,1.12,.898,.526,1.1,'#d1c6af',1,.45)
    orb(-.14,0,2.02,.42,.417,.63,'#eee4d0',0,-.54)
    orb(.42,.19,.99,.61,.48,.84,'#bda989',0,.73)
    sign('悟',0,-.609,.916,.43,.45,'#a83220')
    solid(0,0,2.02,1.35)
  })
  place(-17.9,161.49,0,.08,()=>{
    orb(0,0,1.18,1.25,.72,1.54,'#ccac92',1,.31)
    sign('立拓|定开|脚眼|跟界',0,-.75,1.34,1.06,1.64,'#8f442b')
    solid(0,0,2.41,1.22)
  })
  for(let i=0;i<6;i++){
    const x=46.8+5.15*i,n=205.24
    box(x,n,1.08,3.61,.24,1.73,'#675847')
    box(x,n-.15,1.21,3.3,.07,1.41,'#d9e0c6')
    box(x,n-.21,2.35,3.3,.021,.27,'#ab5b36')
    for(let j of [-1,1])post(x+j*1.33,n,.15,.08,.99,frame)
  }
}
function pavilion(){
  for(let i=0;i<5;i++){
    const x=41.95+i*7.15,n=186.14+(i%2)*1.28,h=[4.33,5.41,6.37,4.91,4.16][i]
    post(x,n,.24,2.32,.46,base,2.68,16)
    post(x,n,.7,2.7,.12,stair,2.71,16)
    post(x,n,.82,.219,h-.87,pale)
    solid(x,n,.46,.46)
    post(x,n,h-.81,.24,.79,pale,3.32,16)
    post(x,n,h-.04,3.32,.096,'#fffdf2',3.37,16)
    for(let k=0;k<16;k++) {
      const a=TAU*k/16
      rod([x,n,h-.89],[x+3.29*Math.cos(a),n+3.29*Math.sin(a),h+.06],.057,'#eeebdf')
    }
  }
  // Small '拼搏奋进' sculpture group by the playing field.
  place(60.5,175.6,0,.3,()=>{
    solid(0,0,3.21,1.61)
    box(0,0,.14,3.21,1.61,1.18,'#854933')
    box(0,0,1.32,3.25,1.66,.19,pale)
    sign('拼搏奋进',0,-.823,.76,2.21,.51,'#ffdd94')
    for(let s of [-1,1]){
      const a=[s*.22,s*.23,2.22],b=[s*.65,s*.23,2.96]
      rod(a,b,.235,pale)
      orb(.71*s,s*.23,3.26,.214,.218,.26,pale,1)
      for(const [cx,n,cy] of [[1.64,0,3.53],[-.24,.28,2.73]])rod(b,[cx*s,n,cy],.09,pale)
      rod(a,[s*1.17,.36*s,1.54],.145,pale)
      rod(a,[-s*.83,-.33*s,1.52],.144,pale)
    }
    orb(-1.11,-.54,1.733,.237,.237,.237,pale,1)
  })
  post(-30.5,181.77,.14,4.61,.18,stone)
  post(-30.5,181.77,.32,4.24,.17,stair)
  post(-30.5,181.77,.47,.46,4.69,ivory)
  solid(-30.5,181.77,.89,.89)
  post(-30.5,181.77,4.54,.56,.71,base,4.06,18)
  post(-30.5,181.77,5.21,4.17,.22,pale,4.19,18)
}
export function grounds(){
  section('00  校址与铁北街',foundation)
  section('14  院墙及栏杆',border)
  walls=obstacles.slice()
  section('16  诚毅和爱校训石与文化石',gardenStones)
  section('17  休闲亭与运动雕塑',pavilion)
  section('15  林荫路与花园',planting)
}

export function layoutAudit(){
  const obstaclesOnRoad=[], nearRoad=[], roofs=[]
  for(const l of lanes){
    let min=Infinity,where=[]
    for(let i=1;i<l.line.length;i++){
      const [x,n]=l.line[i-1],[u,v]=l.line[i],count=Math.ceil(Math.hypot(u-x,v-n)*4)
      for(let k=0;k<=count;k++){
        const px=x+(u-x)*k/count,pn=n+(v-n)*k/count
        for(let j=0;j<walls.length;j++){
          const d=boxGap(px,pn,walls[j])-l.widthWithEdge/2
          if(d<min){min=d;where=[px,pn,j]}
        }
      }
    }
    if(min<-.02)nearRoad.push([l.name,+min.toFixed(2),...where])
  }
  for(const p of trunks){
    if(contains(reserved,p.x,p.n)||clearance(p.x,p.n)<.8)obstaclesOnRoad.push(p)
    if(walls.some(b=>boxGap(p.x,p.n,b)<=p.radius))roofs.push(p)
  }
  const collisions=furniture.filter(([x,n,r])=>clearance(x,n)<r)
  const courtTrees=trunks.filter(({x,n})=>Math.abs(x)>30.7&&Math.abs(x)<71&&n>122.9&&n<140.1)
  return {...roadReport(),courtTrees,trunks:trunks.length,minTrunkGap:Math.min(...trunks.map(t=>t.edge)),
    obstaclesOnRoad,roofs,collisions,nearRoad,hedgeOverlap:area(intersect(plantBlocks.flat(),reserved))}
}


