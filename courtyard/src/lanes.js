import {rectangle,polygon,ovalPlan,stroke,join,without,intersect,grow,rounded,pieces,distance,contains,area} from './plan.js'
import {slab,box,section} from './kit.js'

export const site=[[-91,-20],[101,-20],[101,134],[226,134],[226,318],[-81,318],[-81,200],[-84,200],[-84,67],[-91,67]]
export const gates=[162.34,198.46,270.7]
export const lanes=[]
export const teachingX=26.87
const a=teachingX
function route(name,kind,width,points,bend=0){
  const line=bend?rounded(points,bend):points
  const widthWithEdge=width+(kind==='main'?1.45:0)
  lanes.push({name,kind,line,width,widthWithEdge})
}
const main=(name,line,bend,width=6)=>route(name,'main',width,line,bend)
const lane=(name,line,bend,width=5.1)=>route(name,'lane',width,line,bend)
const walk=(name,line,width=3,bend=0)=>route(name,'walk',width,line,bend)
walk('正门大道',[[0,-6.86],[0,53.17]],8.4)
for(const side of [-1,1]){
  const x=side*a,dir=side>0?'东':'西'
  main(dir+'侧教学路',[[x,side>0?45.0:50.5],[x,157.4]],0)
  lane(dir+'教学楼前路',[[x,97.68],[side*(side>0?71.3:67.4),97.68]])
  walk(dir+'侧花园步道',[[x,78.95],[side*35,78.95],[side*61.8,89.5],[side*61.8,98.6]],2.43,3.6)
  walk(dir+'教学楼前廊',[[x,104.06],[side*68.45,104.06]],2.48)
  walk(dir+'教学楼连廊',[[x,126.02],[side*68.8,126.02],[side*68.8,134.94],[x,134.94]],3.07,1.43)
  walk(dir+'侧庭院',[[side*52.2,126.02],[side*52.2,134.94]],2.36)
  walk(dir+'报告厅',[[x,132],[side*22.75,132]],3.65)
}
// Side roads share junction points with the cross-campus lanes.
main('东侧环路',[[0,9],[16,11],[26.0,29.8],[54,32.2],[71.3,47],[71.3,98.6],[75.22,111.35],[75.22,198.46]],6.5,5.31)
main('钟表环岛',[[23.0,28.0],[21.5,36.8],[26.87,45.0]],5.0,5.4)
// The transverse lanes stop at their own frontages. No north–south drive along the west boundary.
lane('西侧花园前路',[[-67.4,64],[-a,64]])
lane('东侧花园前路',[[a,64],[50,64],[71.3,72.6]],6)
lane('教学区后横路',[[-65.8,157.4],[75.22,157.4]])
main('东侧林荫道',[[a,157.4],[a,181.5],[33.7,200],[33.7,249.8]],9.5,5.86)
lane('西侧林荫道',[[-a,157.4],[-a,177.95],[-15.1,192],[-15.1,249.8]],5.25)
lane('运动区横路',[[-64.1,198.46],[78.22,198.46]],0,5.18)
lane('北区南路',[[-62,249.8],[39.27,249.8]],0,4.15)
lane('北区通路',[[33.7,240],[33.7,246.6],[40.3,253.7],[40.3,308]],4.24,5.25)
lane('宿舍前路',[[-55.42,279.5],[40.3,279.5]])
lane('宿舍后路',[[-65.4,308],[40.3,308]])
walk('宿舍西廊',[[-57.15,249.8],[-57.15,279.5],[-55.42,279.5]],2.43)
walk('北楼入口',[[-17,279.5],[-17,288.43]],4.1)
walk('北楼东侧',[[40.3,299.5],[78.22,299.5]],3.46)
walk('北区球场前',[[40.3,255.8],[78.22,255.8]],2.77)
walk('礼堂正门',[[3,198.46],[3,202.1]],4.29)
walk('图书馆门前',[[0,157.4],[0,160.8]],4.36)
walk('礼堂东步道',[[20.63,198.46],[20.63,249.8]],3.83)
walk('礼堂东门',[[13.5,226.5],[33.7,226.5]],4.7)
walk('食堂前路',[[-44,198.46],[-44,202.81]],5.31)
walk('林间步道',[[-65.8,185.55],[-59.37,185.55],[-44.2,188.5],[-30.5,184.4],[-23.67,181.77]],2.43,4.38)
walk('休闲亭步道',[[a,176.71],[40.7,176.71],[49,181.4],[75.22,181.4]],3.14,3.5)
walk('雕塑前路',[[54.5,157.4],[54.5,171.2],[69.7,171.2],[69.7,181.4]],2.53,2.36)
walk('展馆前路',[[33.7,203.22],[78.22,203.22]],3.23)
walk('展馆西路',[[40.23,198.46],[40.23,246.28],[39.27,249.8],[40.3,255.8]],3.32)
for(let k=0;k<2;k++)walk('展馆院落'+k,[[40.23,220.15+k*16.37],[78.22,220.15+k*16.37]],2.82)
walk('篮球场西路',[[78.22,198.46],[78.22,299.5]],3.1)
for(let i=0;i<gates.length;i++){
  const n=gates[i]
  walk('球场通道'+(i+1),[[i===0?75.22:78.22,n],[119.3,n]],2.61)
}
walk('实验楼西侧',[[0,7.43],[23.52,7.43],[24.3,32.85]],3.84,3)
walk('实验楼前路',[[24.3,29.64],[71.3,29.64],[71.3,47]],3.15,3.1)
walk('实验楼外侧',[[23.52,7.43],[29,5.71],[96.64,5.71],[96.64,97.68],[71.3,97.68]],3.15,2.4)
walk('广场中轴',[[0,29],[0,53.17]],8.4)
for(const s of [-1,1]){
  walk('升旗台侧路'+s,[[0,49.5],[7.1*s,54.9],[7.1*s,68.3],[0,75.8]],4.41,3.03)
  walk('广场南段'+s,[[0,49.5],[s*a,49.5]],3.18)
  walk('广场侧口'+s,[[0,75.8],[s*a,75.8]],6.11)
}
walk('办公楼正门',[[0,75.8],[0,92.8]],6.67)
export const plaza=polygon([[-21.7,54.6],[21.7,54.6],[21.7,66.4],[24,69.2],[24,95.4],[-24,95.4],[-24,69.2],[-21.7,66.4]])
function ribbons(kind,field='width'){
  const merged=join(...lanes.filter(l=>l.kind===kind).map(l=>stroke(l.line,l[field])))
  return without(merged,rectangle(0,-16.86,28,20))
}
const trunk=ribbons('main'), secondary=ribbons('lane'), foot=ribbons('walk')
const drive=join(trunk,secondary), verge=join(ribbons('main','widthWithEdge'),secondary)
const all=join(verge,foot,plaza)
export const routes=join(drive,foot,plaza)
export const reserved=grow(all,.34)
export const lawns=[]
export const clearance=(x,n)=>Math.min(...lanes.map(l=>distance(x,n,l.line)-l.widthWithEdge/2))
export function landscape(region,c='#93b665'){
  const actual=without(region,reserved)
  if(!actual.length)return
  lawns.push(actual)
  paint(actual,.243,'#e9dfc7',null,.106)
  paint(grow(actual,-.24),.259,c,'grass',.042)
}
function paint(paths,y,color,texture,depth=0) {
  for(const loops of pieces(paths))slab(loops,y,color,texture,depth)
}
export function groundPlane(){
  const lot=without(polygon(site),rectangle(5,-12.74,192.2,11.76))
  paint(lot,.126,'#e0d9c8','pavers')
  paint(without(foot,plaza,verge),.153,'#f0e7d4','pavers')
  paint(without(plaza,verge),.172,'#f3eada','square')
  // Light stone ceremonial avenue from the main gate to the flagpole plaza.
  paint(without(rectangle(0,25.5,10.6,58),verge),.176,'#f1e9da','square')
  // Terracotta-pink brick apron surrounding the old grey-brick Auditorium (D).
  paint(without(rectangle(3,225.5,33,47),verge),.168,'#c88e7c','pavers')
  // Paved grey parking plaza north of Tech Building (G) & east of Clock Roundabout.
  const clockHub=ovalPlan(28.5,36.8,18.8,18.8)
  paint(without(rectangle(53,36,36,18),verge,clockHub),.168,'#b5babd','pavers')
  for(let i=0;i<=7;i++)box(41.5+i*2.6,42.8,.173,.11,4.4,.01,'#f2f0e6')
  box(50.6,45.0,.173,18.3,.12,.01,'#f2f0e6')
  // South gate east-side parking bay strip.
  paint(without(rectangle(25,16,12,18),verge,foot,plaza),.168,'#b5babd','pavers')
  for(let i=0;i<4;i++)box(24.5,12.5+i*3.0,.173,4.8,.11,.01,'#f2f0e6')
  // Make a rim around the outside of the combined road. Interrupt it at every walkway & the roundabout.
  const rim=without(grow(verge,.25),grow(verge,-.025),grow(foot,.06),plaza,clockHub,rectangle(0,151.5,21,19),rectangle(0,-7.13,13,1))
  paint(rim,.212,'#dfd9cc',null,.094)
  paint(without(verge,grow(drive,.105)),.188,'#bd644f','asphalt')
  paint(without(grow(drive,.105),drive),.188,'#f6f3e3')
  paint(without(drive,trunk),.195,'#798289','asphalt')
  paint(clockHub,.194,'#646f79','asphalt')
  paint(trunk,.195,'#646f79','asphalt')
  // Continuous pale stone lotus plaza spanning cleanly from Report Hall to old Library (x ∈ [-10.5, 10.5], n ∈ [142, 161]).
  paint(without(rectangle(0,151.5,21,19),trunk),.198,'#ece4d5','square')
  for(const s of [-1,1]){
    paint(without(rectangle(s*51.2,105.56,40,8.1),verge),.168,'#e8dfce','square')
    paint(without(rectangle(s*50.81,130.57,38.7,15.7),verge),.171,'#b8b5ac','pavers')
    // Authentic alternating light/dark stone grid bands across both paved teaching courtyards.
    for(let k=-3;k<=3;k++){
      box(s*(50.81+k*4.8),130.57,.175,.55,14.8,.01,'#e2ddd1')
    }
    for(let j=-1;j<=1;j++){
      box(s*50.81,130.57+j*4.4,.175,36.8,.55,.01,'#e2ddd1')
    }
    // Narrow border on the square, with the walk-throughs left open.
    box(s*20.5,80.5,.175,.24,25.8,.009,'#b7a98b')
    box(s*12.66,67.7,.175,15.9,.25,.009,'#b7a98b')
  }
  for(let i=0;i<9;i++){
    const x=(i-4)*4.6
    box(x,90.34,.175,.13,4.72,.01,'#cfc3b0')
  }
  box(0,92.71,.176,41.05,.21,.01,'#b7a98b')
}
export function roadReport(){
  const westStrip=rectangle(-74.3,182,7.4,256)
  return {routes:lanes.length,networks:pieces(routes).length,westStripRoadArea:area(intersect(all,westStrip)),walkableArea:Math.round(area(routes)),greenRoadOverlap:area(intersect(lawns.flat(),all))}
}

