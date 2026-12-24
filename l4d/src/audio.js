let ctx=null,muted=false,noiseBuf=null

function ensure(){
  if(muted)return null
  try{
    if(!ctx){
      const AC=window.AudioContext||window.webkitAudioContext
      if(!AC)return null
      ctx=new AC()
      const len=Math.floor(ctx.sampleRate*.6)
      noiseBuf=ctx.createBuffer(1,len,ctx.sampleRate)
      const data=noiseBuf.getChannelData(0)
      for(let i=0;i<len;i++)data[i]=Math.random()*2-1
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
    return ctx
  }catch{return null}
}

export function unlockAudio(){ensure()}
export function setMuted(v){muted=!!v}
export function isMuted(){return muted}

function burst(dur,freq,q,gainVal,type='bandpass',pitchEnd=freq*.4){
  const c=ensure();if(!c||!noiseBuf)return
  const t=c.currentTime
  const src=c.createBufferSource();src.buffer=noiseBuf
  const f=c.createBiquadFilter();f.type=type;f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(Math.max(40,pitchEnd),t+dur);f.Q.value=q
  const g=c.createGain();g.gain.setValueAtTime(gainVal,t);g.gain.exponentialRampToValueAtTime(.001,t+dur)
  src.connect(f);f.connect(g);g.connect(c.destination)
  src.start(t);src.stop(t+dur)
}

function tone(f0,f1,dur,gainVal,type='sine'){
  const c=ensure();if(!c)return
  const t=c.currentTime
  const o=c.createOscillator();o.type=type
  o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+dur)
  const g=c.createGain();g.gain.setValueAtTime(gainVal,t);g.gain.exponentialRampToValueAtTime(.001,t+dur)
  o.connect(g);g.connect(c.destination)
  o.start(t);o.stop(t+dur)
}

export function sfxGun(kind='rifle'){
  if(kind==='shotgun'){
    burst(.24,1100,.6,.28,'lowpass',180)
    tone(140,38,.22,.28,'triangle')
  }else if(kind==='pistol'){
    burst(.09,1800,.9,.16,'bandpass',500)
    tone(220,70,.08,.12,'triangle')
  }else{
    burst(.11,2200,.8,.18,'bandpass',480)
    tone(185,55,.09,.14,'sawtooth')
  }
}

export function sfxShove(){
  burst(.14,420,.6,.16,'lowpass',120)
  tone(130,52,.13,.15,'sine')
}

export function sfxReload(){
  tone(520,380,.06,.07,'square')
  setTimeout(()=>tone(760,920,.07,.08,'square'),160)
}

export function sfxHit(head=false,kill=false){
  if(kill)tone(head?1350:880,head?980:620,.09,.09,'triangle')
  else tone(head?1180:640,head?900:460,.045,.06,'sine')
}

export function sfxHurt(){
  burst(.18,320,.8,.2,'lowpass',90)
  tone(110,45,.2,.18,'sawtooth')
}

export function sfxBile(){
  burst(.42,680,1.2,.24,'bandpass',180)
  tone(190,62,.38,.18,'sawtooth')
}

export function sfxHeal(){
  tone(440,660,.22,.08,'sine')
  setTimeout(()=>tone(660,880,.28,.08,'sine'),120)
}

export function sfxPickup(){
  tone(640,980,.14,.08,'triangle')
}

export function sfxHorde(){
  const c=ensure();if(!c)return
  const t=c.currentTime
  for(const [off,f0,f1] of [[0,210,165],[.06,222,172],[.55,175,112]]){
    const o=c.createOscillator();o.type='sawtooth'
    o.frequency.setValueAtTime(f0,t+off);o.frequency.linearRampToValueAtTime(f1,t+off+1.2)
    const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=650
    const g=c.createGain();g.gain.setValueAtTime(.001,t+off)
    g.gain.linearRampToValueAtTime(.11,t+off+.15)
    g.gain.exponentialRampToValueAtTime(.001,t+off+1.35)
    o.connect(lp);lp.connect(g);g.connect(c.destination)
    o.start(t+off);o.stop(t+off+1.4)
  }
}

export function sfxTank(){
  tone(92,38,.75,.28,'sawtooth')
  burst(.6,260,.7,.22,'lowpass',75)
}

export function sfxHeli(){
  burst(.14,190,1.4,.07,'lowpass',85)
}
