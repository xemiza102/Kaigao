import {gates} from './lanes.js'
import {flagTexture} from './landmarks.js'
import {PI,TAU,printPlane,ivory,pale,base,glass,frame,gold,stone,stair,section,place,box,post,orb,rod,roof,canvasMap,sign,strip,arc,solid,poly} from './kit.js'
const white='#fff9e8',rubber='#c65c43',sea='#297f70',mint='#4e9781',blush='#d68a65'
function lane(r,y,w,c){
  const l=42.195
  for(const s of [-1,1]){
    box(r*s,0,y,w,l*2,.015,c)
    arc(0,l*s,r,s>0?0:PI,s>0?PI:TAU,w,y,c,64,.015)
  }
}
function goal(n,sg){
  const color='#fffced'
  for(let side of [-1,1]){
    const x=3.66*side
    rod([x,n,.22],[x,n,2.66],.083,color)
    rod([x,n,2.66],[x,n+sg*1.94,.22],.059,color)
    rod([x,n,.27],[x,n+sg*1.94,.27],.049,color)
  }
  rod([-3.66,n,2.66],[3.66,n,2.66],.083,color)
  rod([-3.66,n+sg*1.94,.24],[3.66,n+sg*1.94,.24],.056,color)
  for(let x=-3.4;x<3.65;x+=.39)rod([x,n,2.61],[x,n+sg*1.94,.25],.012,'#d3e1d2',4)
}
function pitch() {
  // 84.39 m straights, R 36.50 m, measurement line at +0.30 m.
  box(0,0,.106,94,178.46,.08,'#be573f')
  lane(41.38,.186,9.76,rubber)
  for(let i=0;i<=8;i++)lane(36.5+1.22*i,.21,i%8===0?.185:.097,'#f9eedd')
  for(const s of [-1,1]){
    box(41.28*s,-42.195*s,.23,9.7,.17,.015,white)
    for(let i=0;i<8;i++){
      box((37.11+i*1.22)*s,(-42.195+4.6*i)*s,.23,1.22,.17,.018,white)
      box((37.11+i*1.22)*s,-(43.5+i*.14)*s,.23,.34,.16,.018,'#ffd47b')
    }
    for(let i=0;i<8;i++)box(s*42.6,-36+i*10,.23,6.34,.086,.014,'#edc49b')
  }
  const edge='#f1f7dd'
  box(0,0,.18,72.82,84.39,.04,'#538e4b')
  for(const s of [-1,1]){
    const p=[[0,42.195*s]]
    for(let i=0;i<=50;i++)p.push([Math.cos(PI*i/50)*36.41,(42.195+Math.sin(PI*i/50)*36.41)*s])
    poly(p,.189,.03,s>0?'#639f56':'#bb543d')
  }
  box(0,0,.216,70.64,109.98,.025,'#488147')
  for(let i=0;i<16;i++)box(0,(i-7.5)*6.56,.24,67.99,6.565,.013,i%2?'#509452':'#68a85a')
  box(0,0,.256,68,.17,.021,edge)
  arc(0,0,9.15,0,TAU,.18,.256,edge,64)
  post(0,0,.257,.32,.021,edge)
  for(let s of [-1,1]){
    box(34*s,0,.256,.18,105,.021,edge)
    box(0,52.5*s,.256,68.14,.18,.021,edge)
    for(let [d,w] of [[5.5,18.32],[16.5,40.32]]){
      box(0,(52.5-d)*s,.256,w,.18,.021,edge)
      for(const side of [-1,1])box(side*w/2,(52.5-d/2)*s,.256,.18,d,.021,edge)
    }
    post(0,41.5*s,.257,.26,.021,edge)
    const a=s>0?PI*1.5:PI/2
    arc(0,41.5*s,9.15,a-.926,a+.926,.18,.256,edge,26)
    goal(52.5*s,s)
    for(const side of [-1,1]){
      const x=34*side,n=52.5*s
      post(x,n,.261,.039,1.58,pale)
      box(x+.29,n,1.49,.55,.028,.37,'#eaa338')
    }
  }
}
function stand(){
  place(216.5,225.5,0,-PI/2,()=>{
    solid(0,0,63,10)
    for(let i=0;i<10;i++){
      const n=i*.95-4.47,top=.427*(i+1)
      box(0,n,.17,63.65-i*.042,.982,top,i%2?'#b5b1a9':'#bcb7b0')
      box(0,n-.47,top+.122,63.65-i*.042,.11,.067,'#d5d0c8')
      for(const s of [-1,1])box(14.14*s,n,.16,1.64,.965,top+.087,'#873e34')
    }
    box(0,3.42,.17,27.97,3.2,4.23,stone)
    box(0,3.18,4.34,29,3.58,.31,'#a89e98')
    for(let i=-3;i<=3;i++)box(i*4.56,3.68,4.61,.86,.97,4.54,'#723e37')
    box(0,0,9.02,30.44,11.23,.27,'#7c362e')
    box(0,-.16,9.28,30.76,11.62,.13,'#984b41')
    box(0,-5.91,8.98,30.77,.2,.39,'#77362f')
    for(const s of [-1,1]){
      box(s*14.04,1.83,4.57,.54,6.06,4.58,'#7e3831')
      box(s*15.29,0,8.99,.16,11.81,.36,'#833b30')
    }
    for(let i=-6;i<=6;i++)box(i*2.25,.07,8.82,.16,10.17,.2,'#693b34')
    for(let x=-13.86;x<=13.86;x+=.46)box(x,1.47,4.64,.048,.05,.81,'#e6e3de')
    box(0,1.47,5.42,28.56,.11,.08,'#e9e8e4')
    // Ivy-covered rear brick wall behind the grandstand.
    box(0,5.2,.16,63.4,.55,4.2,'#7d7870')
    for(let i=-12;i<=12;i++){
      const ix=i*2.45
      if(i%3===0)box(ix,4.85,.6,2.1,.28,3.2,'#46763a')
      else orb(ix,4.86,1.8+(i%2)*.9,1.15,.35,1.25,i%2?'#588c44':'#46763a',0,i)
      orb(ix+.8,5.55,1.4+(Math.abs(i)%3)*.7,1.25,.32,1.05,i%2?'#46763a':'#588c44',0,i)
    }
  })
}
function trackRestroom(){
  // 2-tier white-tile red-roof restroom at the northwest corner of the track.
  const latticeTex=canvasMap(256,128,(ctx,W,H)=>{
    ctx.fillStyle='#2a2c2e';ctx.fillRect(0,0,W,H)
    ctx.strokeStyle='#ebe8e0';ctx.lineWidth=10
    for(let x=0;x<=W;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}
    for(let y=0;y<=H;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
    ctx.lineWidth=5
    for(let x=16;x<W;x+=32)for(let y=16;y<H;y+=32){
      ctx.beginPath();ctx.moveTo(x-12,y);ctx.lineTo(x,y-12);ctx.lineTo(x+12,y);ctx.lineTo(x,y+12);ctx.closePath();ctx.stroke()
    }
  })
  place(126.5,310.5,0,0,()=>{
    solid(0,0,16.5,6.0)
    box(0,0,.12,16.5,6.0,3.6,'#f0f0ec',0,.08)
    box(0,0,.12,16.7,6.2,.55,'#9b9d99')
    // Lower sloped red corrugated roof.
    roof(0,0,3.72,17.4,6.9,1.15,'#be3f35',.6)
    // Raised 2F clerestory tier with upper red sloped roof.
    box(0,.5,3.72,12.0,3.2,2.0,'#f0f0ec',0,.06)
    roof(0,.5,5.72,12.9,4.1,.95,'#be3f35',.4)
    // Hollow lattice-block vent windows on south, side & 2F faces.
    for(const lx of [-2.4,0,2.4]){
      printPlane(lx,-3.04,2.35,2.0,.92,latticeTex,'花格砖窗',0)
      printPlane(lx,-1.14,4.82,2.1,.78,latticeTex,'花格砖窗',0)
    }
    for(const s of [-1,1]){
      printPlane(s*8.28,0,2.35,2.4,.92,latticeTex,'花格砖窗',s*PI/2)
      // Twin dark doorways & gender plaques.
      box(s*5.4,-3.02,.14,1.5,.16,2.4,'#2f3336')
    }
    sign('女厕所',-5.4,-3.08,2.85,1.4,.42,'#fff5eb',0,'Microsoft YaHei, sans-serif','#b8322c')
    sign('男厕所',5.4,-3.08,2.85,1.4,.42,'#fff5eb',0,'Microsoft YaHei, sans-serif','#266494')
  })
  // Utility annex immediately east of the restroom.
  place(135.8,311.2,0,0,()=>{
    solid(0,0,3.6,4.4)
    box(0,0,.12,3.6,4.4,3.1,'#ebeae4',0,.08)
    roof(0,0,3.22,4.1,4.9,.72,'#be3f35',.2)
    box(-.5,-2.22,.14,1.1,.14,2.1,'#3c4043')
  })
}
function fitnessBars(x,n,len=7.2){
  // Blue-post pull-up & parallel bars (单双杠).
  solid(x,n,1.5,len)
  const blue='#2d6ea3',bar='#d6dadc'
  for(const dn of [-len/2+.4,0,len/2-.4]){
    post(x,n+dn,.14,.065,2.45,blue,.06,10)
  }
  rod([x,n-len/2+.4,2.38],[x,n,2.38],.038,bar,8)
  rod([x,n,2.12],[x,n+len/2-.4,2.12],.038,bar,8)
  // Paired low parallel bars beside the north end.
  for(const dx of [-.34,.34]){
    for(const dn of [-.9,.9])post(x+dx,n+dn,.14,.045,1.25,blue,.04,8)
    rod([x+dx,n-.9,1.38],[x+dx,n+.9,1.38],.032,bar,8)
  }
}
function waveMural(){
  return canvasMap(1024,160,(ctx,W,H)=>{
    ctx.fillStyle='#f4f0e5';ctx.fillRect(0,0,W,H)
    ctx.fillStyle='#7cb8db'
    ctx.beginPath();ctx.moveTo(0,H)
    for(let x=0;x<=W;x+=32)ctx.lineTo(x,52+Math.sin(x/110)*22)
    ctx.lineTo(W,H);ctx.closePath();ctx.fill()
    ctx.fillStyle='#6ba452'
    ctx.beginPath();ctx.moveTo(0,H)
    for(let x=0;x<=W;x+=32)ctx.lineTo(x,98+Math.cos(x/95)*24)
    ctx.lineTo(W,H);ctx.closePath();ctx.fill()
  })
}
function hoop(x,n,sg) {
  const c='#333c43',a=x+sg*1.19
  box(a,n,.18,.8,.82,.41,c)
  box(a,n,.18,.53,.56,3.52,c)
  box(a,n,.19,.57,.6,1.13,'#e68228')
  solid(a,n,.64,.62)
  rod([a,n,3.35],[x-sg*.93,n,3.67],.095,c)
  rod([a,n,1.52],[x-sg*.93,n,3.48],.075,c)
  box(x-sg*.97,n,3.06,.105,1.88,1.12,'#fff5dd')
  box(x-sg*1.04,n,3.13,.036,1.71,.97,'#a9c5bc')
  arc(x-sg*1.33,n,.27,0,TAU,.07,3.27,'#ba462c',14,.05)
}
export function court(x,n) {
  box(x,n,.133,31.41,15.44,.042,blush)
  box(x,n,.175,28.06,15.08,.038,mint)
  box(x,n,.219,.136,15,.022,white)
  arc(x,n,1.77,0,TAU,.113,.219,white,30)
  for(const s of [-1,1]){
    box(x+s*11.09,n,.214,5.77,4.88,.016,blush)
    box(x+s*14,n,.232,.137,15.07,.015,white)
    box(x,n+s*7.5,.232,28,.14,.015,white)
    box(x+s*8.2,n,.232,.12,4.9,.015,white)
    for(let j of [-1,1])box(x+s*11.1,n+j*2.45,.232,5.8,.123,.012,white)
    arc(x+s*8.2,n,1.8,0,TAU,.13,.233,white,30)
    const a=s===1?PI:0
    arc(x+s*12.42,n,6.75,a-PI/2,a+PI/2,.112,.232,white,32)
    for(let j of [-1,1])box(x+s*13.21,n+j*6.75,.232,1.58,.113,.013,white)
    hoop(x+s*14,n,s)
  }
}
export function sports(){
  section('11  田径场 · 八道与足球场',()=>place(164.5,225.5,0,0,pitch))
  section('12  东看台',stand)
  section('13  篮球场与场边设施',()=>{
    for(let k=0;k<9;k++)court(97.72,153.31+k*18.06)
    // Openings are shared by the fence mesh, the walkable layout and collision tests.
    let start=143.4
    const x=80.96
    for(const centre of [...gates,312.1]){
      const end=centre-2.21, span=end-start, mid=(start+end)*.5
      const count=Math.ceil(span/3.8)
      for(let i=0;i<=count;i++){
        const n=start+span*i/count
        post(x,n,.14,.074,3.37,'#466452')
        if(i<count){
          box(x,n+span/count/2,1.31,.082,span/count-.37,1.05,i%3?'#cad3c8':'#a9c2af')
          box(x-.055,n+span/count/2,2.22,.058,span/count-.37,.13,'#799b7f')
        }
      }
      for(let j=0;j<=8;j++)box(x,mid,.27+j*.4,.063,span,.047,'#637b71')
      solid(x,mid,.15,span)
      start=centre+2.21
    }
    // The three masts and the small red-brown dais face the east grandstand.
    place(115.97,225.55,0,Math.PI/2,()=>{
      for(let i=0;i<3;i++)box(0,0,.13+.155*i,6.7-i*.74,2.17-i*.32,.16,'#98634f')
      for(let i=-1;i<=1;i++){
        post(i*2.03,0,.55,.11,i?11.9:13.4,'#c1c6c1',.053)
        post(i*2.03,0,.58,.23,.25,stone)
      }
      printPlane(1.47,-.07,12.79,2.91,1.94,flagTexture(),'国旗',0,true)
      solid(0,0,6.72,2.17)
    })
    for(let n of [145.12,180.65,214.3,249.4,286.16,307.19]){
      post(115.55,n,.13,.133,9,'#959c97',.084)
      for(let s of [-1,1]){
        rod([115.55,n,8.19],[115.55,n+1.04*s,9.64],.065,ivory)
        box(115.55,n+1.16*s,9.55,.42,.88,.24,pale)
      }
    }
    trackRestroom()
    // Blue-post pull-up & parallel bars (单双杠).
    fitnessBars(44.5,267,7.6)
    fitnessBars(115.5,278,6.0)
    // Long-jump sandpit & runway in NW track apron (strictly clear of curved track & restroom).
    box(125.5,302.0,.14,8.8,3.4,.14,'#eceae2')
    box(125.5,302.0,.23,8.3,2.9,.08,'#d8c59e')
    box(119.5,302.0,.16,5.2,1.3,.05,'#c65c43')
    // North slogan wall shortened to clear utility annex, with sky/green lower wave & red coping.
    const mural=waveMural()
    box(174,315,.11,68,.3,2.85,'#e9dfcd')
    printPlane(174,314.82,.72,67.6,1.15,mural,'北墙彩绘')
    box(174,315,2.96,68.4,.56,.24,'#be3f35')
    sign('每天锻炼一小时　健康工作五十年　幸福生活一辈子',174,314.78,2.08,58,1.32,'#9e2e20')
    // East & southeast perimeter track walls with red tile coping, wave mural & slogan.
    box(224,226,2.1,.56,180,.24,'#be3f35')
    box(161.5,136,2.1,125,.56,.24,'#be3f35')
    printPlane(223.66,226,.72,174,1.05,mural,'东墙彩绘',-PI/2)
    printPlane(161.5,136.34,.72,120,1.05,mural,'南墙彩绘',PI)
    sign('走进自然中  文明其精神  野蛮其体魄',164.5,136.45,1.92,42,1.1,'#a8342a',PI)
  })
}

