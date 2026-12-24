import bank from './bank.json'
let ctx,master,bus,wind,echo,disabled=false,playing=false
const decoded={}
function unlock(){
 if(ctx){ctx.resume().catch(()=>{});return}
 try{
   ctx=new AudioContext()
   master=ctx.createGain()
   const limiter=ctx.createDynamicsCompressor()
   limiter.threshold.value=-11;limiter.ratio.value=5
   master.connect(limiter);limiter.connect(ctx.destination)
   bus=ctx.createGain();const delay=ctx.createDelay()
   delay.delayTime.value=.108;echo=ctx.createGain();echo.gain.value=.14
   const filter=ctx.createBiquadFilter();filter.frequency.value=2800
   bus.connect(master);bus.connect(delay);delay.connect(filter);filter.connect(echo);echo.connect(master)
   for(const [name,src] of Object.entries(bank)){
      const data=Uint8Array.from(atob(src),s=>s.charCodeAt(0))
      ctx.decodeAudioData(data.buffer).then(b=>{
        decoded[name]=b
        if(name==='wind'){wind=play('wind',.56,1,true)}
      }).catch(()=>{})
   }
 }catch{}
}
export function play(name,volume=.5,rate=1,loop=false){
 if(!ctx||!decoded[name]||(!loop&&(!playing||disabled)))return
 const src=ctx.createBufferSource(),gain=ctx.createGain()
 src.buffer=decoded[name];src.playbackRate.value=rate;src.loop=loop
 gain.gain.value=volume;src.connect(gain);gain.connect(loop?master:bus);src.start()
 return src
}
export function sound(on,mute){
 playing=on;disabled=mute
 if(on)unlock()
 if(ctx&&master)master.gain.setTargetAtTime(on&&!mute?.82:0,ctx.currentTime,.025)
}
let index=0
export const audioState=()=>[Object.keys(decoded).length,ctx?.state]
export function foot(inside){
 if(echo)echo.gain.value=inside?.18:.03
 play(['step','step2','step3','step2'][index++%4],.22,1.22+Math.random()*.18)
}

