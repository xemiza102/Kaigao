import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'

process.chdir(path.dirname(fileURLToPath(import.meta.url)))
fs.mkdirSync('preview',{recursive:true})

function overlap(a,b){
  return a.x<b.x+b.width-2&&a.x+a.width>b.x+2&&a.y<b.y+b.height-2&&a.y+a.height>b.y+2
}

async function verifyMobileWeaponSwitch(page,label,vw,vh){
  const boxes=await page.evaluate(()=>{
    const ids=['#joy-base','#btn-fire','#btn-shove','#btn-reload','#btn-heal','#minimap','.w-pill[data-w="0"]','.w-pill[data-w="1"]','.w-pill[data-w="2"]','.hud-utils']
    return ids.map(sel=>{
      const el=document.querySelector(sel)
      const r=el.getBoundingClientRect()
      const cx=r.x+r.width/2,cy=r.y+r.height/2
      const hit=document.elementFromPoint(cx,cy)
      return {
        sel,x:r.x,y:r.y,width:r.width,height:r.height,
        hitSelf:hit===el||el.contains(hit),
        hitTag:hit?`${hit.tagName}#${hit.id}.${hit.className}`:'null'
      }
    })
  })
  for(const b of boxes){
    assert.ok(b.width>0&&b.height>0,`${b.sel} visible on ${label}`)
    assert.ok(b.x>=0&&b.y>=0&&b.x+b.width<=vw+1&&b.y+b.height<=vh+1,`${b.sel} within ${label} bounds ${JSON.stringify(b)}`)
  }
  const acts=boxes.slice(1,5)
  const pills=boxes.slice(6,9)
  const utils=boxes[9]
  for(let i=0;i<acts.length;i++)for(let j=i+1;j<acts.length;j++){
    assert.ok(!overlap(acts[i],acts[j]),`${label} action overlap: ${acts[i].sel} vs ${acts[j].sel}`)
  }
  for(const p of pills){
    assert.ok(p.hitSelf,`${label} ${p.sel} blocked by ${p.hitTag}`)
    assert.ok(!overlap(p,utils),`${label} ${p.sel} overlaps .hud-utils`)
    for(const a of acts){
      assert.ok(!overlap(p,a),`${label} ${p.sel} overlaps ${a.sel}`)
    }
  }
  // Real touch taps on 霰弹 -> 手枪 -> 步枪.
  await page.tap('.w-pill[data-w="1"]')
  await page.waitForTimeout(80)
  let st=await page.evaluate(()=>({activeW:__game.state().activeW,name:document.getElementById('w-name').textContent,on:document.querySelector('.w-pill[data-w="1"]').classList.contains('on')}))
  assert.deepEqual(st,{activeW:1,name:'泵动霰弹枪',on:true},`${label} tap shotgun failed: ${JSON.stringify(st)}`)

  await page.tap('.w-pill[data-w="2"]')
  await page.waitForTimeout(80)
  st=await page.evaluate(()=>({activeW:__game.state().activeW,name:document.getElementById('w-name').textContent,on:document.querySelector('.w-pill[data-w="2"]').classList.contains('on')}))
  assert.deepEqual(st,{activeW:2,name:'战术手枪',on:true},`${label} tap pistol failed: ${JSON.stringify(st)}`)

  await page.tap('.w-pill[data-w="0"]')
  await page.waitForTimeout(80)
  st=await page.evaluate(()=>({activeW:__game.state().activeW,name:document.getElementById('w-name').textContent,on:document.querySelector('.w-pill[data-w="0"]').classList.contains('on')}))
  assert.deepEqual(st,{activeW:0,name:'M16 步枪',on:true},`${label} tap rifle failed: ${JSON.stringify(st)}`)
  console.log(`${label} weapon-switch hit-test & touch taps passed`)
}

const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
  const errors=[]
  // 1) Desktop checks (1440×900)
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,reducedMotion:'reduce'})
  page.on('console',m=>{if(m.type()==='error')errors.push('console:'+m.text())})
  page.on('pageerror',e=>errors.push('page:'+e.message))
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('net:'+r.url())})
  await page.goto(pathToFileURL(path.resolve('index.html')).href+'#test',{timeout:90000})
  await page.waitForTimeout(350)
  await page.screenshot({path:'preview/title.jpg',quality:92,timeout:90000})

  await page.click('#btn-start')
  await page.waitForTimeout(260)
  assert.equal(await page.locator('#hud').isVisible(),true,'HUD should be visible after start')

  // Engage infected on the main avenue past the gate
  await page.evaluate(()=>{
    __game.clearZombies()
    __game.move(0,18,0,-.01)
    __game.spawn('common',0,30)
    __game.spawn('boomer',-2.4,34)
    __game.spawn('runner',2.6,32)
    __game.step(.1)
  })
  const before=await page.evaluate(()=>__game.state())
  await page.evaluate(()=>{
    __game.shoot();__game.shoot();__game.shoot()
    __game.step(.15)
    __game.switchWeapon(1)
    __game.shoot()
    __game.shove()
    __game.switchWeapon(0)
    __game.step(.08)
  })
  const after=await page.evaluate(()=>__game.state())
  console.log('Desktop report:',JSON.stringify(await page.evaluate(()=>__game.report())))
  console.log('Combat before/after:',JSON.stringify({before,after}))
  assert.ok(!Number.isNaN(after.x)&&!Number.isNaN(after.n),'Player position valid')
  assert.ok(after.shotsFired>=4,'Shots fired should increment')
  assert.ok(after.kills>=1||after.shotsHit>=1,'Combat should register hits/kills')

  // Test reload & heal mechanics
  await page.evaluate(()=>{__game.setHp(40);__game.heal();__game.reload();__game.step(1.7)})
  const afterHeal=await page.evaluate(()=>__game.state())
  assert.ok(afterHeal.hp>=95,'Heal should restore HP')
  assert.equal(afterHeal.medkits,0,'Medkit should decrement')

  // Full end-to-end 4-stage campaign progression & Stage 2 softlock regression test
  const prog=await page.evaluate(()=>{
    const log={}
    __game.clearZombies()
    // Stage 0 -> Stage 1
    __game.move(0,88,0,0);__game.step(.15)
    log.afterS0=__game.state()
    // Check path around office building to Library
    const p12=__game.findPath(0,88,0,151.5)
    log.p12Len=p12.length
    log.p12Allowed=p12.every(pt=>__game.allowed(pt.x,pt.n))
    // Stage 1 hold start
    __game.move(0,151.5,0,0);__game.step(.15)
    log.s1Hold=__game.state()
    // Simulate 26s holdout completion (must advance to Stage 2, NOT restart holdout!)
    for(let i=0;i<5;i++){__game.setHp(100);__game.step(5.2)}
    log.afterS1=__game.state()
    // Verify basketball fence center gate is walkable
    log.gateAllowed=__game.allowed(80.96,198.46)
    // Stage 2 -> Stage 3
    __game.clearZombies();__game.move(123,198.46,0,0);__game.step(.15)
    log.afterS2=__game.state()
    // Stage 3 Finale holdout start
    __game.move(164.5,225.5,0,0);__game.step(.15)
    log.s3Hold=__game.state()
    // Kite away from pad during Finale holdout and wait 46s -> heli must still land!
    __game.move(152,225.5,0,0)
    for(let i=0;i<9;i++){__game.setHp(100);__game.step(5.2)}
    log.afterS3Hold=__game.state()
    // Step into extraction circle -> victory!
    __game.setHp(100);__game.move(164.5,225.5,0,0);__game.step(.2)
    log.victory=__game.state()
    return log
  })
  console.log('Progression log:',JSON.stringify({
    afterS0:{stageIdx:prog.afterS0.stageIdx,phase:prog.afterS0.stagePhase},
    p12Len:prog.p12Len,p12Allowed:prog.p12Allowed,
    s1Hold:{stageIdx:prog.s1Hold.stageIdx,phase:prog.s1Hold.stagePhase,holdTimer:prog.s1Hold.holdTimer},
    afterS1:{stageIdx:prog.afterS1.stageIdx,phase:prog.afterS1.stagePhase,holdActive:prog.afterS1.holdActive},
    gateAllowed:prog.gateAllowed,
    afterS2:{stageIdx:prog.afterS2.stageIdx,phase:prog.afterS2.stagePhase},
    s3Hold:{stageIdx:prog.s3Hold.stageIdx,phase:prog.s3Hold.stagePhase,holdTimer:prog.s3Hold.holdTimer},
    afterS3Hold:{stageIdx:prog.afterS3Hold.stageIdx,phase:prog.afterS3Hold.stagePhase,heliLanded:prog.afterS3Hold.heliLanded},
    victory:prog.victory.mode
  }))
  assert.equal(prog.afterS0.stageIdx,1,'Stage 0 should advance to Stage 1')
  assert.equal(prog.afterS0.stagePhase,'approach','Stage 1 starts in approach phase')
  assert.ok(prog.p12Len>=2&&prog.p12Allowed,'Path from Office to Library must be valid & walkable')
  assert.equal(prog.s1Hold.stagePhase,'hold','Stage 1 should enter hold phase')
  assert.ok(prog.s1Hold.holdTimer>20,'Stage 1 hold timer should start ~25s')
  assert.equal(prog.afterS1.stageIdx,2,'Stage 2 (stageIdx=1) holdout MUST advance to Stage 3 (stageIdx=2)')
  assert.equal(prog.afterS1.stagePhase,'approach','Stage 3 must start in approach phase')
  assert.equal(prog.afterS1.holdActive,false,'holdActive must be false after Stage 2 holdout completes')
  assert.equal(prog.gateAllowed,true,'Basketball fence gate (80.96, 198.46) must be walkable')
  assert.equal(prog.afterS2.stageIdx,3,'Stage 2 should advance to Stage 3 Finale')
  assert.equal(prog.s3Hold.stagePhase,'hold','Stage 3 Finale should enter hold phase')
  assert.ok(prog.s3Hold.holdTimer>40,'Stage 3 hold timer should start ~45s')
  assert.equal(prog.afterS3Hold.stagePhase,'extract','Stage 3 Finale must transition to extract after 45s even when kiting')
  assert.equal(prog.afterS3Hold.heliLanded,true,'Helicopter must land after 45s')
  assert.equal(prog.victory.mode,'victory','Entering green extraction ring must trigger victory')
  assert.equal(await page.locator('#overlay-end').isVisible(),true,'End overlay must be visible on victory')

  // Replay reset check
  await page.click('#btn-replay')
  await page.waitForTimeout(160)
  const replaySt=await page.evaluate(()=>({
    s:__game.state(),
    w0On:document.querySelector('.w-pill[data-w="0"]').classList.contains('on'),
    tankHidden:document.getElementById('tank-bar').hidden
  }))
  assert.equal(replaySt.s.mode,'playing','Replay returns to playing')
  assert.equal(replaySt.s.stageIdx,0,'Replay resets to stageIdx 0')
  assert.equal(replaySt.s.activeW,0,'Replay resets activeW to 0')
  assert.equal(replaySt.w0On,true,'Replay resets .w-pill[data-w="0"] active highlight')
  assert.equal(replaySt.tankHidden,true,'Replay hides tank bar')

  // Screenshot main campus combat view (upgraded zombies + M16 red-dot sight + gloved hands)
  await page.evaluate(()=>{
    __game.move(0,22,0,.02)
    __game.clearZombies()
    __game.spawn('common',-2.2,35)
    __game.spawn('boomer',1.8,37)
    __game.spawn('spitter',4.5,41)
    __game.spawn('runner',-5.0,39)
    __game.step(.12)
  })
  await page.waitForTimeout(180)
  await page.screenshot({path:'preview/desktop.jpg',quality:92,timeout:90000})

  // Jump to Stage 3 Finale (Track + Tank + upgraded Helicopter with searchlight & nav strobes)
  await page.evaluate(()=>{
    __game.clearZombies()
    __game.setStage(3)
    __game.step(.25)
  })
  await page.waitForTimeout(200)
  await page.screenshot({path:'preview/finale.jpg',quality:92,timeout:90000})
  await page.close()

  // 2) Mobile Landscape checks (844×390, touch)
  const ml=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1})
  ml.on('console',m=>{if(m.type()==='error')errors.push('ml-console:'+m.text())})
  ml.on('pageerror',e=>errors.push('ml-page:'+e.message))
  ml.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('ml-net:'+r.url())})
  await ml.goto(pathToFileURL(path.resolve('index.html')).href+'#test',{timeout:90000})
  await ml.click('#btn-start')
  await ml.waitForTimeout(280)
  await verifyMobileWeaponSwitch(ml,'Mobile Landscape',844,390)
  // Switch to Shotgun for landscape preview to visually inspect upgraded Shotgun viewmodel!
  await ml.tap('.w-pill[data-w="1"]')
  await ml.evaluate(()=>{
    __game.move(0,48,0,.02)
    __game.clearZombies()
    __game.spawn('common',-2.2,61)
    __game.spawn('boomer',2.5,64)
    __game.step(.12)
  })
  await ml.waitForTimeout(180)
  await ml.screenshot({path:'preview/mobile-landscape.jpg',quality:92,timeout:90000})
  await ml.close()

  // 3) Mobile Portrait checks (390×844, touch)
  const mp=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1})
  mp.on('console',m=>{if(m.type()==='error')errors.push('mp-console:'+m.text())})
  mp.on('pageerror',e=>errors.push('mp-page:'+e.message))
  mp.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('mp-net:'+r.url())})
  await mp.goto(pathToFileURL(path.resolve('index.html')).href+'#test',{timeout:90000})
  await mp.click('#btn-start')
  await mp.waitForTimeout(280)
  await verifyMobileWeaponSwitch(mp,'Mobile Portrait',390,844)
  await mp.evaluate(()=>{
    __game.move(0,48,0,.02)
    __game.clearZombies()
    __game.spawn('common',0,62)
    __game.spawn('spitter',-3.0,66)
    __game.step(.12)
  })
  await mp.waitForTimeout(180)
  await mp.screenshot({path:'preview/mobile-portrait.jpg',quality:92,timeout:90000})
  await mp.close()

  assert.deepEqual(errors,[],'Errors detected: '+errors.join('; '))
  console.log('L4D checks passed')
}finally{
  await browser.close()
}
