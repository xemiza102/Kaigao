import {crown,PI,ivory,pale,base,tile,ridge,glass,red,frame,gold,stair,stone,section,place,box,post,orb,rod,arc,poly,roof,mansard,starMedallion,taper,sign,canvasMap,printPlane,shade,solid,pick,rng} from './kit.js'
import {windowBay,steps,teeth} from './landmarks.js'
const slab='#a09686', balcony='#a69887',rail='#737f81',tea='#9f4a35',charcoal='#4f545a',tealRail='#3a728a',crisp='#edf0ee'
function parapet(w,d,y,c=pale,wall=ivory) {
  box(0,0,y,w+.61,d+.61,.26,c)
  box(0,0,y+.26,w,d,.18,'#a6a199')
  for(const s of [-1,1]){
    box(s*(w-.25)*.5,0,y+.44,.25,d,.48,wall)
    box(0,s*(d-.25)*.5,y+.44,w,.25,.48,wall)
  }
}
function balconyRail(x,n,y,w,bandColor=balcony,railColor=rail) {
  box(x,n,y,w,.55,.51,bandColor)
  box(x,n,y+.51,w,.55,.082,ivory)
  box(x,n,y+.79,w,.097,.063,railColor)
  box(x,n,y+.99,w,.15,.068,pale)
  for(let i=0;i<=w;i+=.57)box(x-w/2+i,n-.058,y+.58,.041,.065,.47,railColor)
}
function openRail(x,n,y,w,railColor=tealRail){
  box(x,n,y,w,.22,.18,crisp)
  box(x,n,y+.98,w,.14,.07,railColor)
  box(x,n,y+.55,w,.08,.05,railColor)
  for(let i=0;i<=w;i+=.72)box(x-w/2+i,n,y+.18,.045,.06,.82,railColor)
}
function classroomFront(x,n,s) {
  // 3-story neoclassical front teaching block matching real campus photos (charcoal bands + mansard skirt roof + glass stair pavilion).
  const w=39,d=12
  place(x,n,0,0,()=>{
    solid(0,0,w,d)
    shade(0,0,.183,28,11.7)
    box(0,1,.11,w,10,11.97,'#c4bdb0',0,.18)
    for(let k=0;k<3;k++){
      let y=k*3.93+.17
      box(0,0,y,w+.53,d+.4,.29,ivory)
      // Charcoal-grey horizontal spandrel bands across both front and back.
      if(k>0){
        box(0,-5.82,y+.18,w-.1,.42,1.12,charcoal)
        box(0,-5.96,y+1.3,w-.1,.16,.08,pale)
        for(let i=0;i<=w;i+=.75)box(-w/2+i,-5.96,y+1.38,.038,.05,.52,'#a6adb3')
        box(0,-5.96,y+1.88,w-.1,.09,.06,'#c6ccd1')
      }else{
        box(0,-5.16,.12,w,2.87,.34,stair)
      }
      for(let i=0;i<12;i++){
        const xx=(i-5.5)*3.16
        if((i%4===0||i%4===3)&&i!==0&&i!==11){
          box(xx,-4.18,y+.27,1.55,.32,2.72,frame)
          box(xx,-4.36,y+.44,1.27,.052,1.88,glass)
          box(xx,-4.36,y+2.38,1.27,.05,.47,'#83a0aa')
        }else windowBay(xx,-4.1,y+1.09,2.48,2.18,'#484d52')
        place(0,0,0,PI,()=>windowBay(xx,-6.08,y+1.02,2.55,2.29,'#4d5257',2))
      }
      for(let i=0;i<=6;i++){
        const px=(i-3)*6.32
        if(k===2){
          // Free-standing twin shafts, instead of cylinders hidden in a square pier.
          box(px,-5.89,y,.83,1.01,.26,'#bfb9ad')
          for(const offset of [-.194,.194]){
            post(px+offset,-6.04,y+.26,.169,3.43,pale,.149,14)
            post(px+offset,-6.04,y+3.67,.185,.14,ivory,.208,14)
          }
          box(px,-5.95,y+3.81,.88,1.05,.14,pale)
        }else{
          box(px,-5.84,y,.66,.92,3.96,ivory)
          for(let j=1;j<=5;j++)box(px,-6.31,y+j*.63,.665,.032,.024,'#b9b2a6')
          box(px,-5.89,y+3.64,.82,1,.18,'#d1caba')
        }
      }
    }
    for(let end of [-1,1]){
      box(end*19.29,0,.12,.72,d+.26,12.18,ivory)
      for(let i=0;i<=3;i++)box(end*19.6,0,i*3.93+.28,.36,d+.31,.18,base)
    }
    // Single enlarged projecting neoclassical glass-curtain stair pavilion on inner third of south facade.
    const sx=-s*6.5
    box(sx,-6.15,.2,6.6,4.3,12.1,ivory)
    teeth(sx,-8.32,11.65,6.6,.48,.54)
    box(sx,-8.33,.55,4.4,.18,10.8,'#2f4552')
    box(sx,-8.365,.45,4.67,.15,10.84,'#47616a')
    for(const side of [-1,1]){
      box(sx+side*2.22,-8.49,.47,.39,.21,10.92,ivory)
      box(sx+side*2.01,-8.49,.51,.068,.18,10.8,'#3b4b4a')
    }
    box(sx,-8.43,10.4,4.63,.22,1.02,ivory)
    box(sx,-8.49,.23,4.72,.19,.69,'#9c9b95')
    for(let i=-1;i<=1;i++)box(sx+i*1.02,-8.472,.92,.089,.096,9.47,'#283b43')
    for(let k=1;k<6;k++)box(sx,-8.468,.56+1.77*k,4.62,.09,.052,'#31444c')
    for(const [level,span,depth,t,clr] of [[.19,6.88,4.6,.4,'#9d9b96'],[11.32,6.77,4.49,.18,'#b9afa1'],[11.5,6.94,4.6,.17,pale],[12.1,7.18,4.8,.22,pale]]){
      box(sx,-6.15,level,span,depth,t,clr)
    }
    // 3 vertical slit windows on the inner side face facing the courtyard road.
    const sideDir=s>0?-1:1
    for(const wn of [-7.5,-6.6,-5.7]){
      box(sx+sideDir*3.34,wn,.65,.14,.52,10.6,'#2f4552')
      for(let k=0;k<3;k++)box(sx+sideDir*3.38,wn,1.0+k*3.8,.12,.58,.14,pale)
    }
    mansard(sx,-5.8,12.3,7.4,5.4,1.55,1.25,'#445364',false)
    // Pale-blue flat center cap atop the stair pavilion mansard roof.
    box(sx,-5.8,13.92,4.91,2.9,.12,'#384753')
    // Mansard blue-grey tile skirt roof enclosing flat dark concrete roof deck.
    mansard(0,0,12.12,41.99,14.03,2.15,1.99,'#445364',false)
    box(0,-7.01,11.88,42.05,.21,.21,'#e9e8de')
  })
}
function classroomRear(x,n,s) {
  // 4-story crisp white modern rear teaching block with flat concrete roof, teal-blue corridor railings,
  // corner open stairwell, white rooftop water turret, and golden Core Values + red 光荣榜 on inner gable!
  const w=39,d=12,floors=4,fh=3.68,H=floors*fh+.15
  place(x,n,0,0,()=>{
    solid(0,0,w,d)
    shade(0,0,.183,28,11.7)
    box(0,.8,.11,w,10.4,H,crisp,0,.08)
    for(let k=0;k<floors;k++){
      const y=k*fh+.17
      // Crisp white slab edge on front (south) and back (north).
      box(0,0,y,w+.42,d+.28,.28,crisp)
      for(let i=0;i<11;i++){
        const xx=(i-5)*3.4
        windowBay(xx,-4.42,y+.88,2.45,2.05,'#47525c',2)
        place(0,0,0,PI,()=>windowBay(xx,-6.05,y+.88,2.45,2.05,'#47525c',2))
      }
      if(k>0){
        openRail(0,-6.0,y+.28,w-.6,tealRail)
        // Alternating projecting white concrete half-bay balcony boxes with teal-blue railings.
        for(let i=-2;i<=2;i+=2){
          const bx=i*6.3
          box(bx,-6.35,y,4.8,1.15,.22,crisp)
          openRail(bx,-6.88,y+.22,4.7,tealRail)
          for(const fs of [-1,1])box(bx+fs*2.32,-6.35,y+.22,.16,1.12,1.05,crisp)
        }
      }else{
        box(0,-5.16,.12,w,2.87,.34,stair)
      }
      // Structural white vertical columns along open exterior corridor.
      for(let i=0;i<=6;i++)box((i-3)*6.3,-5.92,y,.42,.5,fh,crisp)
    }
    // Flat concrete parapet roof (NO pitched blue tile roof).
    parapet(w,d,H,crisp,crisp)
    // Full-height hollow white corner stair tower with framed vertical slotted cutouts rising into rooftop turret.
    const inner=-s*(w/2-2.2)
    for(const px of [inner-2.0,inner+2.0])for(const pn of [-4.6,-7.2]){
      box(px,pn,.12,.56,.56,H+4.65,crisp)
    }
    // Framed vertical mullions & lintels creating authentic vertical slotted cutouts.
    box(inner,-7.28,.12,.42,.24,H+4.4,crisp)
    for(let k=0;k<floors;k++){
      const y=k*fh+.17
      box(inner,-5.9,y,4.4,2.8,.22,crisp)
      box(inner,-7.28,y+fh-.4,4.4,.28,.34,crisp)
      rod([inner-1.8,-7.1,y+.8],[inner+1.8,-7.1,y+fh-.4],.08,'#a83228',6)
      openRail(inner,-7.1,y+.22,4.0,tealRail)
    }
    // Hollow-crowned white rooftop stair/water turret directly above the inner corner stairwell.
    box(inner,-1.8,H+.45,5.4,9.6,4.0,crisp)
    for(const s2 of [-1,1]){
      box(inner,-1.8+s2*4.75,H+4.45,5.8,.42,.72,crisp)
      box(inner+s2*2.65,-1.8,H+4.45,.42,9.9,.72,crisp)
    }
    box(inner,-1.8,H+4.45,4.9,9.0,.14,'#6d716e')
    // Inner gable wall facing the central road (x = ±31.35): vertical-column golden Core Values + red 光荣榜.
    const cvTex=canvasMap(512,512,(ctx,W,H)=>{
      ctx.clearRect(0,0,W,H)
      ctx.fillStyle='#9a7a2e';ctx.textAlign='center';ctx.textBaseline='middle'
      const cols=['社会主义核心价值观','富强民主文明和谐','自由平等公正法治','爱国敬业诚信友善']
      cols.forEach((col,ci)=>{
        const cx=64+ci*128
        ctx.font=ci===0?'bold 42px KaiTi, STKaiti, serif':'bold 44px KaiTi, STKaiti, serif'
        const chars=[...col]
        const step=Math.min(54,440/chars.length)
        const y0=(H-(chars.length-1)*step)/2
        chars.forEach((ch,ri)=>ctx.fillText(ch,cx,y0+ri*step))
      })
    })
    const gx= -s*(w/2+.08), ang= s>0? -PI/2 : PI/2
    place(gx,0,0,ang,()=>{
      box(0,-.12,.14,d+.2,.24,H,crisp)
      box(0,-.26,1.1,6.4,.18,2.9,'#232629')
      sign('光 荣 榜',0,-.36,3.55,5.8,.56,'#ffd866',0,'Microsoft YaHei, sans-serif','#8d1f1b')
      for(let r=0;r<4;r++)box(0,-.36,1.5+r*.42,5.7,.04,.28,'#fff4eb')
      printPlane(0,-.28,8.7,7.6,7.6,cvTex,'社会主义核心价值观竖排',0)
    })
  })
}
function lectureHall(){
  // Central Report Hall (报告厅): flat grey-white concrete roof, stepped parapet, grand NORTH entrance facing Library lotus plaza.
  box(0,132,.14,40.6,15,6.95,'#b4b6b2',0,.15)
  solid(0,132,40.6,15)
  // The relationship of the two side wings does not establish a central bridge.
  // Flat stepped parapet roof (no pitched blue tile roof).
  box(0,132,7.09,42.4,16.8,.42,'#dcdad3')
  place(0,132,0,0,()=>parapet(40.6,15,7.51,'#dcdad3','#c5c7c2'))
  box(0,132,7.93,38.4,12.8,.12,'#9c9d98')
  // Grand cantilevered bracketed canopy, cyan 报告厅 plaque, dark stone tablets & 4 dark-red steps on NORTH facade (n = 139.5).
  place(0,132,0,PI,()=>{
    box(0,-8.15,4.65,12.6,1.9,.34,'#c8cac6')
    for(const p of [-5.5,-3.82,-2.16,2.16,3.82,5.5])box(p,-7.96,4.2,.24,1.46,.48,'#d8dad5')
      box(0,-9.12,4.93,12.82,.25,.13,'#dcdcd7')
      for(let j=0;j<4;j++)box(0,-7.8-(3-j+.5)*.36,.255+.15*j,6.2-j*.07,.36,.052,'#8d4a43')
    windowBay(0,-7.61,.45,3.2,3.15,'#4a3a30',2)
    box(0,-7.72,3.75,3.5,.24,.87,'#6c432c')
    sign('报告厅',0,-7.86,4.18,3.1,.7,'#6ac6d7',0,'KaiTi, STKaiti, serif')
    for(const fs of [-1,1]){
      box(fs*3.2,-7.65,1.25,2.1,.14,2.45,'#5e6163')
      windowBay(fs*5.8,-7.61,1.0,1.9,3.2,'#464b50',1)
    }
    steps(0,-7.8,6.2,4,.15,.36)
    box(0,-8.65,.15,6.4,.35,.16,'#8a3630')
    for(const fs of [-1,1])box(fs*3.25,-8.35,.15,.34,1.5,.95,'#e5e4df')
    // Remaining flanking windows along north facade.
    for(const fx of [-16.8,-13.8,-10.8,10.8,13.8,16.8])windowBay(fx,-7.61,1.15,2.1,3.95,'#474b50')
  })
  // South side wall with tall dark-framed hall windows.
  for(let i=0;i<14;i++)windowBay((i-6.5)*2.83,124.39,1.15,2.2,3.95,'#474b50')
  for(let i=-3;i<=3;i++)box(i*5.6,124.28,5.6,.24,.65,1.4,'#d2d4cf')
  // East & west end facades: clean tall hall windows + modest secondary doorway.
  for(let s of [-1,1])place(0,132,0,s*PI/2,()=>{
    windowBay(0,-20.38,.35,2.2,2.8,'#4a3a30',1)
    for(const wx of [-4.6,4.6])windowBay(wx,-20.38,1.15,2.1,3.95,'#474b50')
    steps(0,-20.55,3.2,2,.14,.32)
  })
  for(const s of [-1,1]){
    const x=s*50.85
    classroomFront(x,116.9,s)
    classroomRear(x,146.1,s)
    // 3-story crisp white outer connecting wings matching photos 82f18cf1 & 9116d0b7.
    box(s*69,131.5,.12,3.8,18.23,.28,crisp)
    for(let fl=1;fl<=2;fl++)box(s*69,131.5,fl*3.68+.14,3.8,18.23,.26,crisp)
    for(const side of [-1,1]){
      for(let j=0;j<5;j++)
        box(s*69+side*1.69,123.43+4.03*j,.16,.36,.36,11.44,crisp)
      for(let fl=1;fl<=2;fl++){
        box(s*69+side*1.69,131.5,fl*3.68+.4,.16,18.23,.92,tealRail)
      }
    }
    box(s*69,131.5,11.6,4.35,19.1,.32,crisp)
    box(s*69,131.5,11.92,3.9,17.8,.12,'#a4a7a4')
  }
}
function redLibrary(){
  // Authentic T-shaped weathered cement-plaster Library (C) with low-pitched grey roof,
  // 4 full-height central pilasters, individual gold 图 书 馆 chars, flat canopy, and rear north wing.
  const plaster='#c4c2b8', roofGrey='#8c8982', maroon='#7b2e26'
  place(0,170.5,0,0,()=>{
    solid(0,0,41.5,13.5)
    shade(0,0,.19,30,15)
    box(0,0,.12,41.5,13.5,11.2,plaster,0,.12)
    box(0,0,.12,41.7,13.7,.85,'#8e8c85')
    // Low-pitched weathered grey gable/hip roof with overhanging concrete eaves (no flat parapet box).
    box(0,0,11.25,42.8,14.7,.28,'#bdbab0')
    roof(0,0,11.53,42.9,14.9,1.45,roofGrey,3.2)
    // Main E-W window bays (maroon multi-pane wooden frames).
    for(const s of [-1,1]){
      for(let i=0;i<11;i++){
        const px=(i-5)*3.64
        if(s===1&&Math.abs(px)<5.5)continue
        place(0,0,0,s===1?0:PI,()=>{
          box(px-1.83,-6.82,.95,.3,.32,10.2,'#d4d2c9')
          for(let j=0;j<3;j++)windowBay(px,-6.86,1.12+j*3.45,2.42,2.22,maroon,2)
        })
      }
      for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)place(0,0,0,s*PI/2,()=>{
        windowBay(i*3.6,-20.84,1.12+j*3.45,2.38,2.22,maroon,2)
      })
    }
    // Projecting central 3-bay pavilion (wider center bay) with 4 continuous concrete pilasters.
    box(0,-7.05,.12,11.8,1.15,11.2,plaster)
    for(const px of [-5.8,-2.35,2.35,5.8]){
      box(px,-7.55,.12,.48,.68,11.35,'#d4d2c8')
    }
    // Projecting flat concrete top canopy slab of the central pavilion.
    box(0,-7.35,11.25,12.8,2.4,.32,'#ccc9bf')
    // Individual golden characters 图 / 书 / 馆 directly in the 3 bays between 2F and 3F.
    sign('图',-4.05,-7.66,7.45,1.35,1.25,'#b89a38')
    sign('书',0,-7.66,7.45,1.35,1.25,'#b89a38')
    sign('馆',4.05,-7.66,7.45,1.35,1.25,'#b89a38')
    // 2F & 3F maroon windows inside central pavilion.
    for(const j of [1,2]){
      windowBay(-4.05,-7.65,1.12+j*3.45,2.2,2.15,maroon,1)
      windowBay(0,-7.65,1.12+j*3.45,3.55,2.15,maroon,3)
      windowBay(4.05,-7.65,1.12+j*3.45,2.2,2.15,maroon,1)
    }
    // 1F flanking maroon windows & central triple glazed maroon doors.
    windowBay(-4.05,-7.65,1.12,2.2,2.15,maroon,1)
    windowBay(4.05,-7.65,1.12,2.2,2.15,maroon,1)
    for(let i=-1;i<=1;i++)windowBay(i*1.32,-7.65,.48,1.24,2.82,maroon,0)
    // Wide flat entrance canopy (雨棚) on 4 square concrete piers + warm wood 图书馆 plaque.
    box(0,-8.85,4.15,12.6,3.8,.34,'#b9b6af')
    box(0,-10.78,4.12,12.82,.28,.35,'#d2cfc4')
    box(0,-10.78,4.45,12.88,.32,.078,'#878682')
    box(0,-10.65,4.04,12.35,.25,.072,'#8d8b81')
    for(const dx of [-4.05,0,4.05]){
      const span=dx?3:4.17
      for(const y of [4.49,6.88,7.99,10.31]){
        box(dx,-7.77,y,span,.32,.122,'#c8c4b9')
        box(dx,-7.83,y-.057,span,.19,.056,'#98988c')
      }
    }
    for(const dx of [-5.8,-2.35,2.35,5.8]){
      box(dx,-7.61,10.96,.72,.86,.21,'#bebab0')
      box(dx,-7.61,11.17,.81,.92,.13,'#dedcd2')
    }
    box(0,-8.45,11.54,12.95,.44,.12,'#908d83')
    for(const px of [-5.5,-2.35,2.35,5.5])box(px,-10.35,.15,.48,.48,4.05,'#b8b5ac')
    box(0,-7.8,3.23,4.2,.22,.97,'#62402a')
    sign('图书馆',0,-7.93,3.7,3.45,.72,'#f8e4bb')
    steps(0,-10.5,8.6,3,.15,.38)
    // Low neat corner bushes flanking the entrance (no raised brick planter troughs).
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)crown(s*(6.2+j*1.15),-8.45,.58,.62,.52,.42,pick(['#4d783d','#5a8646']),0,j*.7)
    }
    // Attached 3-story Rear North Wing forming the authentic T-shape / 凸-shape plan facing the Auditorium.
    place(0,12.0,0,PI,()=>{
      solid(0,0,18.5,11.5)
      box(0,0,.12,18.5,11.5,10.8,plaster,0,.12)
      box(0,0,10.85,19.6,12.6,.26,'#bdbab0')
      roof(0,0,11.11,19.8,12.8,1.35,roofGrey,2.4)
      for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
        windowBay(i*3.2,-5.82,1.05+j*3.4,2.1,2.05,maroon,1)
      }
      // Curved-arch white north portico facing the old Auditorium (matching drone photo 1d124fef).
      for(const px of [-3.6,-1.4,1.4,3.6])box(px,-6.75,.14,.55,.55,3.45,'#e2e0d8')
      box(0,-6.75,3.4,8.2,2.1,.42,'#dcdad2')
      box(0,-7.55,3.82,8.4,.42,.26,'#eceae4')
      box(0,-6.1,.14,6.4,.6,2.95,'#353d44')
      // Arched canopy fascia curve.
      for(let k=-3;k<=3;k++)box(k*1.1,-7.65,3.55+Math.cos(k*.35)*.45,1.25,.28,.36,'#e8e6de')
      steps(0,-7.65,6.6,2,.15,.35)
      for(const s of [-1,1])for(let j=0;j<2;j++)crown(s*(4.8+j*1.1),-6.8,.58,.58,.48,.38,pick(['#4d783d','#5a8646']),0,j*.7)
    })
  })
}
function oldHalls() {
  // All 3 grey-brick exhibition halls (F) with terracotta-red clay tile roofs & circular bull's-eye gable vents.
  for(let row=0;row<3;row++)place(58.93,212+16.37*row,0,0,()=>{
    solid(0,0,32.92,8.8)
    const wall='#787a76'
    box(0,0,.13,32.92,8.8,3.88,wall,0,.14)
    box(0,0,.15,33.04,8.99,.44,'#595b57')
    for(let j=0;j<16;j++)
      box(0,-4.404,.69+j*.195,32.95,.02,.016,'#b5b6b0')
    for(let i=0;i<=14;i++){
      const px=(i-7)*2.13
      if(i===0||i===7||i===14){
        box(px,-4.49,.29,1.47,.21,2.97,'#6e2c22')
        windowBay(px,-4.67,1.21,1.29,1.94,'#5e261d')
        steps(px,-4.61,1.89,1)
      }else windowBay(px,-4.55,.94,1.34,2.23,'#7a2e22')
      place(0,0,0,PI,()=>windowBay(px,-4.52,.96,1.27,2.29,'#752c22'))
      box(px+1.025,-4.52,.21,.34,.31,3.58,wall)
    }
    box(0,0,3.79,34.03,9.44,.213,'#883c2a')
    for(let i=-15.43;i<=15.5;i+=1.06)box(i,-4.56,3.54,.106,.49,.26,'#7e3e2d')
    roof(0,0,4.05,34.18,9.71,2.22,'#ab5035',.22)
    const ventTex=canvasMap(128,128,(ctx,W,H)=>{
      ctx.clearRect(0,0,W,H)
      ctx.fillStyle='#585a56';ctx.beginPath();ctx.arc(W/2,H/2,58,0,PI*2);ctx.fill()
      ctx.fillStyle='#3d3f3c';ctx.beginPath();ctx.arc(W/2,H/2,46,0,PI*2);ctx.fill()
      ctx.fillStyle='#24221f';ctx.beginPath();ctx.arc(W/2,H/2,40,0,PI*2);ctx.fill()
      ctx.strokeStyle='#5a564f';ctx.lineWidth=4
      for(let y=34;y<=94;y+=12){ctx.beginPath();ctx.moveTo(28,y);ctx.lineTo(100,y);ctx.stroke()}
    })
    for(const s of [-1,1]) {
      place(s*16.42,0,0,s*PI/2,()=>{
        taper(0,0,3.78,8.81,.3,2.3,.2,.3,wall)
        // Outward-facing circular bull's-eye gable vent window matching photo f7adc1bd.
        printPlane(0,-.24,4.68,1.15,1.15,ventTex,'圆窗',0)
      })
    }
    // The attribution of individual exhibition buildings remains open.
  })
  // Historic Replica Gate 1 (x = 58, n = 220.15): 4-column grey-stone 开封第一高中 portal.
  // Piers sit strictly outside walkway 展馆院落0 (n ∈ [218.74, 221.56]) so walking passes cleanly through!
  place(58,220.15,0,PI/2,()=>{
    for(const s of [-1,1]){
      const px=s*2.6
      solid(px,0,1.0,2.1)
      for(const off of [-.55,.55]){
        box(px+off,0,.12,.48,.48,.32,'#8d8d88')
        post(px+off,0,.44,.19,2.85,'#a2a29c',.17,12)
        box(px+off,0,3.29,.52,.52,.22,'#9c9c96')
      }
      box(px,0,3.51,1.5,.68,.38,'#a4a49e')
    }
    // Overhead lintel spanning the 3.6m open passage with 6 outward-facing white round character plaques.
    box(0,0,3.51,6.9,.64,.72,'#9b9b95')
    box(0,0,4.23,7.3,.78,.24,'#b8b7b0')
    const lintelTex=canvasMap(1024,144,(ctx,W,H)=>{
      ctx.clearRect(0,0,W,H)
      const chars=[...'开封第一高中']
      chars.forEach((ch,i)=>{
        const cx=(i+.5)*W/6,cy=H/2
        ctx.fillStyle='#f2efe8';ctx.strokeStyle='#6f6d66';ctx.lineWidth=4
        ctx.beginPath();ctx.arc(cx,cy,56,0,PI*2);ctx.fill();ctx.stroke()
        ctx.fillStyle='#2e2c28';ctx.textAlign='center';ctx.textBaseline='middle'
        ctx.font='bold 64px KaiTi, STKaiti, serif'
        ctx.fillText(ch,cx,cy+3)
      })
    })
    printPlane(0,-.35,3.87,6.5,.68,lintelTex,'开封第一高中',0)
    printPlane(0,.35,3.87,6.5,.68,lintelTex,'开封第一高中',PI)
  })
  // Historic Replica Gate 2 (x = 64, n = 236.52): curved-gable grey-brick 高級中學 archway with diamond lattices.
  // Piers sit strictly outside walkway 展馆院落1 (n ∈ [235.11, 237.93]).
  place(64,236.52,0,PI/2,()=>{
    for(const s of [-1,1]){
      const wx=s*2.62
      solid(wx,0,1.0,1.0)
      box(wx,0,.12,1.65,.72,3.6,'#7c7e79')
      // Flanking white diamond-lattice square windows.
      box(wx,0,1.55,.92,.78,.92,'#2d2e2b')
      box(wx,0,1.55,.98,.82,.98,'#eceae4',PI/4)
      box(wx,0,1.55,.68,.84,.68,'#7c7e79',PI/4)
      // Stepped white ogee-style wing coping & outer finial.
      box(wx,0,3.72,1.8,.84,.2,'#eceae4')
    }
    // Central arched lintel spanning the 3.6m passage with 高級中學 plaque & 3 finials.
    box(0,0,3.55,3.7,.74,1.25,'#7c7e79')
    box(0,0,4.8,4.1,.86,.22,'#eceae4')
    taper(0,0,5.02,2.6,.72,.95,.2,.72,'#eceae4')
    for(const fx of [-1.7,0,1.7])orb(fx,0,fx?5.12:6.12,.18,.18,.22,'#dcd8ce',0)
    box(0,-.39,3.88,2.2,.08,.56,'#4d4b46')
    sign('高級中學',0,-.45,4.16,2.0,.46,'#e8d49e')
    sign('高級中學',0,.45,4.16,2.0,.46,'#e8d49e',PI)
  })
}
function block(w,d,kv,{balc=false,plaster=ivory,band=base,entry=true,entryX=0,omitLeft=0,omitSouth=false,stairColor=null,fh=3.64}={}){
  const h=kv*fh
  solid(0,0,w,d)
  shade(0,0,.187,w*.73,d*.98)
  box(0,0,.11,w,d,h,plaster,0,.16)
  box(0,0,.11,w+.22,d+.22,.67,slab)
  const count=Math.round(w/3.52),unit=(w-1)/count
  for(let j=0;j<kv;j++){
    const y=.15+j*fh
    box(0,0,y+fh-.56,w+.32,d+.3,.46,band)
    for(let f of [-1,1])place(0,0,0,f===1?0:PI,()=>{
      for(let i=0;i<count;i++){
        const dx=(i+.5-count*.5)*unit
        if(f===1&&(dx-unit*.36< -w/2+omitLeft||(entry&&j===0&&Math.abs(dx-entryX)<3.1)))continue
        windowBay(dx,-d/2-.088,y+.86,unit*.71,Math.min(2.1,fh-1.5),'#595e63',2)
      }
      if(balc&&f===1){
        box(0,-d/2-.67,y,w,1.67,.17,plaster)
        balconyRail(0,-d/2-1.44,y+.16,w,plaster,'#647078')
        for(let i=0;i<=count;i+=2)box((i-count/2)*unit,-d/2-1.36,y,.42,.44,fh,plaster)
      }
    })
    if(d<22)for(let f of [-1,1])place(0,0,0,f*PI/2,()=>{
      if(omitSouth&&f===1)return
      for(let i=-1;i<=1;i++)windowBay(i*d*.3,-w/2-.1,y+.85,1.68,2.01)
    })
  }
  if(stairColor){
    // Vertical green-tinted or dark-grey glass stairwell strips matching real north dorm photos.
    for(const sx of [-w*.38,w*.38]){
      box(sx,-d/2-.12,.2,2.8,.22,h-.2,stairColor)
      for(let j=1;j<kv;j++)box(sx,-d/2-.24,.15+j*fh,2.9,.08,.18,plaster)
    }
  }
  parapet(w,d,h+.09,pale,plaster)
  const towerCount=Math.ceil(w/40)
  for(let j=0;j<towerCount;j++) {
    const tx=((j+.5)/towerCount-.5)*w
    box(tx,d*.18,h+.52,6.4,4.3,2.08,plaster)
    box(tx,d*.18,h+2.6,6.77,4.6,.23,pale)
    for(let i=0;i<3;i++)box(tx+4.57+i*1.4,d*.21,h+.52,1.2,2.39,.69,'#d2cabb')
  }
  if(entry)place(entryX,0,0,0,()=>{
    box(0,-d/2-.34,.12,6,.61,3.51,frame)
    for(let i=-1;i<=1;i++)windowBay(i*1.68,-d/2-.69,.36,1.59,2.76)
    box(0,-d/2-1.28,3.43,7.31,3.48,.34,ivory)
    steps(0,-d/2-.65,6,2)
  })
}
function auditorium(){
  // Authentic historic grey-brick Auditorium (D, d=34m) with steep weathered grey clay-tile gable roof,
  // simplified stepped south parapet gable with proud 5-pointed star medallion, and weathered grey door piers.
  const brick='#7f8285', roofTile='#868889', maroon='#782e25', trimW='#eceae4'
  place(3,229.0,0,0,()=>{
    solid(0,0,15,34)
    box(0,0,.14,15,34,6.8,brick,0,.16)
    box(0,0,.13,15.27,34.19,.94,'#5d5f61')
    box(0,0,6.8,15.42,34.3,.28,trimW)
    for(const s of [-1,1]){
      place(0,0,0,s*PI/2,()=>{
        for(let j=0;j<8;j++){
          const xx=(j-3.5)*3.95
          box(xx-1.93,-7.58,.16,.41,.48,6.64,'#6d7073')
          windowBay(xx,-7.69,1.45,2.32,4.15,maroon,2)
          box(xx,-7.86,2.7,2.4,.07,.08,maroon)
          box(xx,-7.86,3.8,2.4,.07,.08,maroon)
        }
        box(0,-7.8,6.75,34.5,.67,.31,'#a8aaa7')
        box(0,-7.98,2.95,4.8,1.2,.26,trimW)
        for(const f of [-1,1])windowBay(.88*f,-7.99,.3,1.65,2.55,maroon)
      })
    }
    // The shallow grey ridge terminates behind a stepped brick screen.
    place(0,0,0,PI/2,()=>roof(0,0,7.02,34.24,16.06,3.36,roofTile,.12))
    for(const s of [-1,1]){
      for(let i=0;i<113;i++){
        const n=-16.88+i*.301
        rod([s*7.98,n,7.095],[s*.15,n,10.41],.054,i%4?'#a1a19a':'#939490',6)
      }
      box(s*7.86,0,6.85,.4,34.44,.18,'#777975')
    }
    box(0,0,10.39,.39,34.36,.18,'#9c9b94')
    const contour=[[15.32,7.93],[11.86,8.57],[8.58,9.27],[5.46,9.89],[2.45,10.55]]
    let prev=6.8
    for(const [width,top] of contour){
      box(0,-17.23,prev,width,.72,top-prev,brick)
      if(width===2.45)box(0,-17.23,top-.13,width+.1,.85,.14,trimW)
      prev=top
    }
    for(const s of [-1,1]){
      for(let i=0;i<4;i++){
        const [width,top]=contour[i],nw=contour[i+1][0]
        box(s*(width+nw)/4,-17.61,top-.12,(width-nw)/2,.18,.16,trimW)
        box(s*nw/2,-17.6,top,.12,.18,contour[i+1][1]-top,trimW)
      }
    }
    starMedallion(0,-17.77,9.17,3.96,4.05)
    box(0,-17.53,6.61,15.36,.24,.18,'#989992')
    box(0,-17.55,6.48,15.28,.17,.1,'#676866')
    // Three dark maroon double doors between weathered grey stone pilasters.
    for(const px of [-3.6,-1.2,1.2,3.6])box(px,-17.12,.15,.48,.48,3.65,'#969896')
    for(const dx of [-2.4,0,2.4]){
      box(dx,-17.1,.3,1.72,.18,2.95,maroon)
      box(dx,-17.21,.3,.08,.06,2.95,'#4b1d17')
    }
    steps(0,-17.55,8.6,2,.14,.36)
    // Matching simpler stepped north gable.
    box(0,17.1,6.8,15.3,.68,1.4,brick)
    taper(0,17.1,8.2,15.0,.68,2.23,.3,.68,brick)
  })
}
function refectory(){
  // Authentic 3-story monumental stone-beige Dining Hall (E, 餐厅) with dark-blue recessed glass curtains,
  // 3F horizontal louvers, signature 3x3 square grid corner cutouts, and grand east & south staircases.
  const wall='#e5dccb', darkMetal='#3c464f'
  place(-44,226.2,0,0,()=>{
    const w=39.6,d=40,H=13.6
    solid(0,0,w,d)
    shade(0,0,.187,32,32)
    box(0,0,.11,w,d,H,wall,0,.14)
    box(0,0,.11,w+.4,d+.4,.85,'#a6a094')
    // Deep bracketed roof cornice & flat rooftop penthouse/vents.
    box(0,0,H,w+1.4,d+1.4,.58,wall)
    box(0,0,H+.58,w+1.7,d+1.7,.32,pale)
    for(const s of [-1,1]){
      for(let i=-8;i<=8;i++){
        box(i*2.2,s*(d/2+.45),H-.55,.28,.55,.58,'#d4cbb8')
        box(s*(w/2+.45),i*2.2,H-.55,.55,.28,.58,'#d4cbb8')
      }
    }
    parapet(w,d,H+.9,pale,wall)
    // 4 raised solid square corner roof pavilions (+1.6m above parapet) with stone relief crests.
    for(const sx of [-1,1])for(const sn of [-1,1]){
      const cx=sx*(w/2-3.4),cn=sn*(d/2-3.4)
      box(cx,cn,H+.9,6.8,6.8,1.65,wall)
      box(cx,cn,H+2.55,7.1,7.1,.24,pale)
      box(cx+sx*3.44,cn,H+1.25,.12,1.8,.95,'#cfc5b2')
      box(cx,cn+sn*3.44,H+1.25,1.8,.12,.95,'#cfc5b2')
    }
    const posterTex=canvasMap(256,176,(ctx,W,H)=>{
      ctx.fillStyle='#e47492';ctx.fillRect(0,0,W,H)
      ctx.fillStyle='#248e5b';ctx.fillRect(0,0,W,46)
      ctx.fillStyle='#ffffff';ctx.font='bold 24px "Microsoft YaHei", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
      ctx.fillText('【餐厅示意图】',W/2,24)
      ctx.strokeStyle='#f5c4d2';ctx.lineWidth=3
      for(let i=0;i<3;i++)ctx.strokeRect(18+i*76,66,64,88)
      ctx.fillStyle='#f4b0c2'
      for(let i=0;i<3;i++)ctx.fillRect(26+i*76,78,48,26)
    })
    // Facade treatment on all 4 sides (prominent monumental bays on south & east).
    for(let side=0;side<4;side++)place(0,0,0,side*PI/2,()=>{
      const span=side%2?d:w, face=-(side%2?w:d)/2
      // Glass behind the horizontal splines, louvres and relief piers.
      box(0,face-.07,.78,17.6,.18,11.67,'#344d5d')
      for(const [y,h,c] of [[.84,3.27,'#455860'],[4.12,.68,'#91a8ab'],[4.84,2.57,'#526978'],[7.42,.87,'#849394'],[8.4,3.4,'#334853']]){
        box(0,face-.182,y,17.65,.07,h,c)
      }
      for(let i=-7;i<=7;i++)box(i*1.14,face-.232,.86,.047,.06,7.41,'#829398')
      for(const y of [4.1,4.81,7.37])box(0,face-.23,y,17.7,.11,.078,'#a5aeac')
      for(let k=0;k<6;k++){
        box(0,face-.41,8.74+k*.57,17.6,.46,.16,darkMetal)
        box(0,face-.657,8.84+k*.57,17.6,.05,.065,'#77838a')
      }
      for(const y of [7.46,8.24,12.06])box(0,face-.43,y,18.2,.64,.26,wall)
      for(let j=-6;j<=6;j++)box(j*1.34,face-.395,7.7,.12,.5,.59,'#cabfb4')
      for(const px of [-8.8,-3.8,3.8,8.8]){
        box(px,face-.38,.12,.96,.87,H-.1,'#d7c7ba')
        box(px,face-.86,1.05,.61,.15,5.58,'#e8dacf')
        for(const y of [1.03,6.53,6.78,11.96])box(px,face-.46,y,1.16,1.08,.125,'#e9dfd5')
        box(px,face-.845,7.14,.6,.1,.125,'#bba998')
        box(px,face-.845,6.92,.11,.1,.56,'#bba998')
      }
      // Flanking 3x3 square grid cutout windows (九宫格方窗) up all 3 floors on corner piers!
      for(const fs of [-1,1]){
        const gx=fs*(span/2-5.0)
        for(let fl=0;fl<3;fl++){
          const gy=1.8+fl*4.0
          for(let r=0;r<3;r++)for(let c=0;c<3;c++){
            box(gx+(c-1)*.72,face-.08,gy+r*.72,.44,.14,.44,'#344450')
          }
        }
        // Corner vertical bay windows.
        for(let fl=0;fl<3;fl++)windowBay(fs*(span/2-9.8),face-.08,1.1+fl*4.0,3.2,2.75,'#424d57',2)
      }
      if(side===0||side===1){
        // Bright white 餐 厅 centered cleanly in unobstructed 7.6m central bay.
        sign('餐 厅',0,face-.32,6.17,4.55,1.32,'#f7f9fa',0,'KaiTi, STKaiti, serif')
        steps(0,face-.85,16.4,5,.15,.36)
        // Green-header pink 【餐厅示意图】 poster in 1F left glass bay.
        box(-6.3,face-.14,1.15,2.5,.1,1.7,'#f2efe8')
        printPlane(-6.3,face-.29,2.0,2.3,1.5,posterTex,'餐厅示意图',0)
        // Twin gold rectangular plaques side-by-side on left-center stone pier (px = -3.8).
        for(const dx of [-.35,.35])box(-3.8+dx,face-.974,1.85,.44,.06,.62,'#d4ad42')
      }
    })
    // Rooftop skylight vents and mechanical stacks.
    for(let i=-1;i<=1;i++){
      box(i*4.15,5.47,H+1.0,2.35,18,.52,'#74817f')
      for(let k=0;k<8;k++)box(i*4.15,-2.32+2.21*k,H+1.52,2.19,2.04,.11,'#b7c8c4')
    }
    for(const s of [-1,1])for(let j=0;j<3;j++){
      post(s*15.27,7.32+2.89*j,H+1.0,.96,1.03,'#7e8581',.8,12)
      post(s*15.27,7.32+2.89*j,H+2.03,.72,.18,'#474c4f',.64,12)
    }
  })
}
function curvedCornerRotunda(){
  // Wide sweeping quarter-round white colonnade canopy & recessed atrium matching ec86d695 (#78) & 5c2c8923 (N10),
  // crowned by a sculptural beige concrete pierced-arch bow-beam (NO protruding drum/wireframe).
  place(77.8,25.8,0,0,()=>{
    // Recessed corner foyer (solid strictly inside r=2.6m).
    solid(-1.0,1.0,2.4,2.4)
    for(const a of [.60*PI,.75*PI,.90*PI]){
      place(Math.cos(a)*2.45,Math.sin(a)*2.45,0,a+PI/2,()=>{
        box(0,0,.12,1.65,.28,4.35,'#324a5a')
        for(const my of [1.4,2.8,4.15])box(0,-.08,my,1.7,.22,.14,pale)
      })
    }
    // Tall narrow vertical glass stairwell bay on the B (north) side.
    box(-.2,4.5,.14,1.6,.4,14.8,'#4e6d82')
    for(let k=0;k<4;k++)box(-.2,4.5,1.2+k*3.6,1.68,.48,.16,pale)
    // Recessed 2F–4F white-mullioned horizontal glass atrium bands.
    for(const a of [.60*PI,.75*PI,.90*PI]){
      place(Math.cos(a)*2.65,Math.sin(a)*2.65,0,a+PI/2,()=>{
        box(0,0,4.6,1.9,.3,9.8,'#e2d8c5')
        for(let fl=0;fl<3;fl++){
          const y=4.6+fl*3.25
          box(0,-.16,y+.65,1.5,.12,2.05,'#4c687c')
          box(0,-.19,y+2.75,1.96,.16,.42,pale)
        }
      })
    }
    // Quarter-pie soffit deck + 10 protruding radial white cantilever fins extending out to r=6.4m.
    const fanPts=[[0,0]]
    for(let i=0;i<=20;i++){
      const a=PI*.5+(PI*.5)*i/20
      fanPts.push([Math.cos(a)*5.95,Math.sin(a)*5.95])
    }
    poly(fanPts,4.75,.28,'#e6e1d6')
    for(let i=0;i<10;i++){
      const a=PI*.54+(PI*.42)*i/9
      const x0=Math.cos(a)*2.6,n0=Math.sin(a)*2.6,x1=Math.cos(a)*6.4,n1=Math.sin(a)*6.4
      box((x0+x1)/2,(n0+n1)/2,4.32,Math.hypot(x1-x0,n1-n0),.16,.24,pale,Math.atan2(n1-n0,x1-x0))
    }
    // Wide outer curved fascia rim (r=5.85m) & top cap + 6 smooth columns along r=5.5m.
    arc(0,0,5.85,PI*.5,PI,.62,4.55,'#f2eee4',24,1.1)
    arc(0,0,5.9,PI*.5,PI,.74,5.65,pale,24,.16)
    for(let i=0;i<6;i++){
      const a=PI*.54+(PI*.42)*i/5
      post(Math.cos(a)*5.5,Math.sin(a)*5.5,.12,.25,4.45,'#a8aaa6',.23,12)
    }
    // Segmented golden curved motto along r=6.22m, y=5.10.
    for(const [frac,txt,w] of [[.60,'教育要面向现代化，',3.2],[.755,'面向世界，',2.0],[.895,'面向未来。',2.0]]){
      const a=frac*PI
      sign(txt,Math.cos(a)*6.22,Math.sin(a)*6.22,5.10,w,.64,'#9a7620',a+PI/2,'KaiTi, STKaiti, serif')
    }
    // Sculptural beige concrete pierced-arch bow-beam grounded solidly across B & G upper roof corners.
    const beamAngle=Math.atan2(6.0,6.0)
    box(-3.0,3.0,16.1,Math.hypot(6.0,6.0),.65,.75,'#e2d8c5',beamAngle)
    const segs=8
    for(let i=0;i<segs;i++){
      const t0=i/segs,t1=(i+1)/segs
      const x0=-6.0*(1-t0),n0=6.0*t0,y0=14.4+Math.sin(t0*PI)*1.25
      const x1=-6.0*(1-t1),n1=6.0*t1,y1=14.4+Math.sin(t1*PI)*1.25
      rod([x0,n0,y0],[x1,n1,y1],.34,'#e2d8c5',8)
      if(i>0)rod([x0,n0,y0],[x0,n0,16.2],.20,'#cfc5b2',6)
    }
  })
}
function qinghuaCorridor(){
  // Relocated EAST–WEST along G's north wall (6d039933, 90344838), strictly south of 实验楼前路 (28.065).
  place(63.75,26.95,0,0,()=>{
    const w=13.5,d=2.15
    // Dark slate tile floor & west entry steps.
    box(0,0,.12,w,d,.22,'#3f4448')
    place(-6.9,0,0,-PI/2,()=>steps(0,0,2.2,2,.12,.32))
    // Stepped flat overhanging cream roof & dropped inner lintel beam.
    box(0,0,3.15,w+.2,d+.25,.22,'#d4cbb9')
    box(0,0,3.37,w+.7,d+.6,.34,'#ebe5d8')
    // Paired cream colonnade posts, stone side benches on both sides, display cases & black wall lanterns.
    for(let i=-3;i<=3;i++){
      const px=i*2.0
      for(const s of [-1,1]){
        box(px,s*.85,.34,.28,.28,2.85,'#d4cbb9')
      }
      box(px,1.04,2.15,.16,.16,.3,'#24282b')
      if(i<3){
        box(px+1.0,-.95,1.25,1.45,.08,1.15,'#2c3032')
        box(px+1.0,-.9,1.33,1.29,.06,.99,'#d4dfe5')
      }
    }
    for(const s of [-1,1])box(0,s*.82,.44,11.8,.42,.14,'#d8d2c4')
    // Tucked south-side solid (world n ∈ [25.98, 27.21], >= 0.85m clear of 实验楼前路 edge 28.065).
    solid(0,-.35,12.5,.55)
    // Black-and-gold 清 華 廊 plaques on west & east portal ends.
    box(-w/2-.06,0,2.55,.14,1.35,.56,'#262a2c')
    sign('清 華 廊',-w/2-.15,0,2.83,1.22,.42,'#d8b95c',-PI/2,'KaiTi, STKaiti, serif')
    box(w/2+.06,0,2.55,.14,1.35,.56,'#262a2c')
    sign('清 華 廊',w/2+.15,0,2.83,1.22,.42,'#d8b95c',PI/2,'KaiTi, STKaiti, serif')
  })
}
function eastBlock(){
  // B (综合楼): 4 stories (1F tall smooth grey round colonnade + 3 upper floors), ONE central projecting stair/sign tower.
  // G (科技楼 / 实验楼): 3 lofty stories matching beige + charcoal-grey bands, 4-column north portico & light blue-grey roof.
  const finish={plaster:'#e2d8c5',band:'#4a5058'}
  place(86,59.9,0,-PI/2,()=>{
    const w=68.2,d=16.4
    solid(0,0,w,d)
    shade(0,0,.187,w*.73,d*.98)
    // Tall 1F smooth recessed colonnade podium (h = 4.6m).
    box(0,.5,.11,w,d-1.0,4.5,finish.plaster,0,.14)
    for(let i=-9;i<=9;i++){
      const px=i*3.4
      if(Math.abs(px)<4.2)continue
      post(px,-d/2+.35,.13,.31,4.45,'#9b9e9a',.28,12)
      if(!(px>=-13.8&&px<=-5.2))windowBay(px,-d/2+1.05,.65,2.6,3.25,'#3c4b57',1)
    }
    // Dark blue-glazed 图书 阅览中心 bay directly north of the central 综 合 楼 tower behind the round colonnade columns.
    box(-9.5,-d/2+1.05,.4,8.2,.22,3.9,'#26587a')
    sign('图|书',-11.2,-d/2+.86,2.45,1.5,2.5,'#ffd866',0,'KaiTi, STKaiti, serif')
    sign('阅|览|中|心',-8.2,-d/2+.86,2.45,1.2,2.7,'#ffd866',0,'KaiTi, STKaiti, serif')
    // 3 upper floors × 3.6m = 10.8m (total h = 15.4m).
    const count=Math.round(w/3.52),unit=(w-1)/count
    for(let j=0;j<3;j++){
      const y=4.6+j*3.6
      box(0,0,y,w,d,3.6,finish.plaster,0,.08)
      box(0,0,y+3.02,w+.32,d+.3,.52,finish.band)
      for(let f of [-1,1])place(0,0,0,f===1?0:PI,()=>{
        for(let i=0;i<count;i++){
          const dx=(i+.5-count*.5)*unit
          if(f===1&&Math.abs(dx)<5.6)continue
          windowBay(dx,-d/2-.08,y+.82,unit*.71,2.0,'#545c63',2)
          // Dark perforated AC grille box beside upper classroom windows.
          if(i%2===0)box(dx+unit*.44,-d/2-.06,y+1.05,.58,.18,.92,'#3d4349')
        }
      })
    }
    parapet(w,d,15.4,pale,finish.plaster)
    // Bracketed dark-grey overhanging cornice crowning the central stair/sign tower.
    box(0,-d/2-.72,.13,10.6,2.1,16.4,finish.plaster)
    box(0,-d/2-.8,16.53,12.4,3.1,.38,finish.band)
    for(let b=-4;b<=4;b++)box(b*1.25,-d/2-1.85,16.08,.24,.6,.45,pale)
    // Left half of central tower: silver-blue glass stairwell with 3 protruding louver fin stacks per floor.
    box(-2.45,-d/2-1.78,4.6,4.8,.22,11.6,'#8da9ba')
    for(let j=0;j<3;j++){
      const h=5.21+3.58*j
      box(-2.45,-d/2-1.98,h,4.88,.42,.77,'#49545b')
      for(const dy of [.06,.58]){
        box(-2.45,-d/2-2.12,h+dy,5.06,.64,.19,'#c3c6c3')
        box(-2.45,-d/2-2.45,h+dy,4.98,.046,.065,'#929998')
      }
      box(-2.45,-d/2-1.91,h+.96,.058,.08,2.45,'#6b818f')
    }
    box(0,-d/2-1.92,4.61,.22,.38,11.57,'#d8cdbf')
    box(0,-d/2-2.02,16.37,11.38,.6,.16,'#b0b3ad')
    // Right half of central tower: 4 small horizontal windows alternating with golden 综 / 合 / 楼.
    for(const wy of [5.5,8.8,12.1,15.1]){
      box(2.65,-d/2-1.82,wy,1.8,.16,.84,pale)
      box(2.65,-d/2-1.9,wy+.06,1.6,.08,.72,'#364a59')
    }
    sign('综',2.65,-d/2-1.86,13.6,1.45,1.4,'#b8983a',0,'KaiTi, STKaiti, serif')
    sign('合',2.65,-d/2-1.86,10.45,1.45,1.4,'#b8983a',0,'KaiTi, STKaiti, serif')
    sign('楼',2.65,-d/2-1.86,7.15,1.45,1.4,'#b8983a',0,'KaiTi, STKaiti, serif')
    // Ground-floor recessed central entrance bay with wide steps.
    box(-1.6,-d/2-.7,.12,6.2,1.6,4.45,'#353d44')
    steps(-1.6,-d/2-1.6,5.8,3,.14,.35)
    // Rooftop stair boxes.
    for(const tx of [-18,18]){
      box(tx,d*.18,15.9,6.2,4.1,2.0,finish.plaster)
      box(tx,d*.18,17.9,6.6,4.4,.22,pale)
    }
  })
  // G (科技楼 / 实验楼): 4 stories (h = 14.2m); main 4-column portico, LED, Core Values & 体育活动中心 sit on WEST END FACADE!
  place(63.6,17.5,0,PI,()=>{
    block(61.2,16.6,4,{...finish,omitLeft:16.4,entry:false,fh:3.55})
    // West end facade (local +x = world west; PI + PI/2 = -PI/2 faces world WEST -x).
    place(30.6,0,0,PI/2,()=>{
      solid(0,-1.1,7.6,2.0)
      // Angled dark-trimmed sloped crown parapet matching photos 0291aeeb & edf9a3a2.
      taper(0,0,14.8,16.8,2.8,1.45,9.6,2.8,finish.plaster)
      taper(0,0,16.25,9.9,3.0,.24,9.7,2.9,finish.band)
      // 4-column circular stone portico protruding 2.3m west.
      box(0,-1.3,3.85,8.4,2.5,.48,finish.plaster)
      box(0,-1.3,4.33,8.7,2.7,.16,pale)
      for(const cx of [-3.4,-1.35,1.35,3.4]){
        post(cx,-2.15,.13,.33,3.72,'#9c9f9b',.3,14)
      }
      box(0,-.15,.13,6.6,.3,3.6,'#3a4248')
      for(const rx of [-2.4,2.4])box(rx,-.2,.7,1.4,.2,2.2,'#7c2220')
      sign('科  技  楼',0,-2.6,4.28,5.6,.68,'#9a7420',0,'KaiTi, STKaiti, serif')
      box(0,-2.52,3.45,5.8,.14,.34,'#381614')
      sign('自由 平等 公正 法治',0,-2.61,3.62,5.4,.26,'#ff5642',0,'Microsoft YaHei, sans-serif')
      // 2F charcoal spandrel band with 2-row golden Socialist Core Values flanking blank dark center pier.
      box(0,-.16,6.3,16.2,.24,1.1,finish.band)
      sign('富强 民主 自由|文明 和谐 平等',-4.6,-.31,6.85,6.2,.96,'#e8cc72',0,'Microsoft YaHei, sans-serif')
      sign('公正 爱国 诚信|法治 敬业 友善',4.6,-.31,6.85,6.2,.96,'#e8cc72',0,'Microsoft YaHei, sans-serif')
      // Shallow projecting cornice hood above 3F center window.
      box(0,-.48,10.35,3.2,.75,.28,pale)
      // Top 4F parapet golden 体育活动中心 (pushed slightly outward & lowered into clear sunlight).
      sign('体 育 活 动 中 心',0,-.32,13.45,8.4,.62,'#e8cc72',0,'KaiTi, STKaiti, serif')
    })
    // Light blue-grey standing-seam metal roof.
    box(0,0,14.75,61.41,16.71,.17,'#7c98a8')
    for(let i=-30;i<=30;i++)box(i,0,14.92,.052,16.65,.053,'#a9c3cb')
  })
  curvedCornerRotunda()
  qinghuaCorridor()
}
function footballTrainingBuilding(){
  // 3-story crisp white sports training building (x = 59.05, n = 286) matching real photo 15115e99.
  place(59.05,286,0,0,()=>{
    const w=30,d=9.5,H=10.6
    solid(0,0,w,d)
    box(0,0,.12,w,d,H,'#f2f4f0',0,.08)
    box(0,0,.12,w+.25,d+.25,.75,'#a6aaa8')
    // Light blue-grey horizontal accent trim bands.
    for(const y of [3.65,7.15,10.45])box(0,0,y,w+.35,d+.3,.32,'#a4b9c4')
    // Cantilevered 2F white terrace bearing bold red 教会 勤练 常赛.
    box(-2,-d/2-.95,3.7,14.5,1.8,1.15,'#f5f7f3')
    sign('教会  勤练  常赛',-2,-d/2-1.88,4.28,11.6,.88,'#c83430',0,'Microsoft YaHei, sans-serif')
    // Green accent banner below 1F eave.
    box(-2,-d/2-.95,3.15,14.5,.18,.52,'#e2eee8')
    sign('青少年校园足球训练基地',-2,-d/2-1.08,3.41,11.2,.32,'#1e6a46',0,'Microsoft YaHei, sans-serif')
    // Windows across 3 floors + 2x2 left stairwell windows.
    for(let fl=0;fl<3;fl++){
      for(let i=-3;i<=3;i++){
        if(i===-3)continue
        windowBay(i*3.6,-d/2-.08,1.1+fl*3.5,2.2,1.95,'#3f4b54',2)
        place(0,0,0,PI,()=>windowBay(i*3.6,-d/2-.08,1.1+fl*3.5,2.2,1.95,'#3f4b54',2))
      }
      // 2x2 stairwell square windows on left end.
      for(let r=0;r<2;r++)for(let c=0;c<2;c++){
        box(-12.2+c*1.05,-d/2-.08,1.35+fl*3.5+r*.95,.66,.12,.66,'#313e47')
      }
    }
    steps(-6,-d/2-.8,4.6,3,.14,.36)
    parapet(w,d,H,pale,'#f2f4f0')
  })
}
function westAnnex(){
  // 2-story pale plaster annex with pilasters, deep green mansard eave ribs & SE corner entry porch.
  place(-75.2,80.5,0,0,()=>{
    const w=10.2,d=24.5,h=7.4
    solid(0,0,w,d)
    box(0,0,.12,w,d,h,'#eceae4',0,.08)
    box(0,0,.12,w+.24,d+.24,.65,'#9c9e9a')
    // 7 pale vertical pilasters dividing the 6 east window bays.
    for(let i=0;i<=6;i++)box(w/2+.06,-10.8+i*3.6,.12,.22,.34,h,'#f4f2ec')
    // Dark-framed windows on east & west facades (2 floors, 6 bays).
    for(const fs of [-1,1])for(let fl=0;fl<2;fl++)for(let i=0;i<6;i++){
      place(fs*(w/2+.06),(i-2.5)*3.6,0,fs*PI/2,()=>windowBay(0,0,1.05+fl*3.55,2.2,1.95,'#3d454c',2))
    }
    // North facade windows & southeast corner entry porch.
    for(let fl=0;fl<2;fl++)for(const wx of [-2.4,2.4]){
      place(wx,d/2+.06,0,PI,()=>windowBay(0,0,1.05+fl*3.55,2.1,1.95,'#3d454c',1))
    }
    place(w/2+.06,-9.5,0,PI/2,()=>{
      box(0,-.85,3.35,4.2,1.7,.28,'#dedcd4')
      box(0,-.04,.14,2.5,.18,2.95,'#323b42')
      steps(0,-.8,3.4,2,.14,.36)
    })
    // Deep green mansard tile eave rim with white rib dividers.
    mansard(0,0,h+.05,w+1.2,d+1.2,1.35,1.55,'#3c6b48',false)
    for(let i=0;i<=6;i++)box(w/2+.35,-10.8+i*3.6,h+.25,1.1,.12,1.1,'#eceae4')
  })
}
export function buildings(){
  section('06  前后教学楼与报告厅',lectureHall)
  section('07  图书馆',redLibrary)
  section('08  钱学森事迹展览馆与青砖平房',oldHalls)
  section('09  东侧综合楼与实验楼',eastBlock)
  section('18  礼堂',auditorium)
  section('19  食堂',refectory)
  section('10  北区长楼与配楼',()=>{
    place(-17,297,0,0,()=>block(103,12,5,{balc:true,plaster:'#f0f2ee',band:'#d4d8d4',stairColor:'#4a7d6d'}))
    place(-64,277,0,PI/2,()=>block(27,10.11,4,{balc:true,plaster:'#f0f2ee',band:'#d4d8d4',stairColor:'#4a7d6d'}))
    place(-17.4,260,0,0,()=>block(76,10.92,4,{balc:true,plaster:'#e7e9e6',band:'#b6bcb8',stairColor:'#4f575e'}))
    place(-53,173,0,0,()=>block(25,12.4,3,{entry:false,plaster:'#e7e9e6',band:'#b6bcb8'}))
    westAnnex()
    footballTrainingBuilding()
  })
}

