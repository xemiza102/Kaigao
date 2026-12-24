// Render labels with the current site model. The link diagram has no coordinates
// on the model, since the connection points have not been established.
export async function planPreview(page){
  await page.setViewportSize({width:1440,height:1480})
  await page.evaluate(async()=>{
    inspection.hide()
    await new Promise(requestAnimationFrame)
    inspection.frame(67,149,0,0,89.96,1000,20.6)
    const style=document.createElement('style')
    style.textContent=`
      .plan-title,.zone,.plan-tag,.plan-note {font-family:"Microsoft YaHei",sans-serif}
      .plan-tag, .zone {font-weight:bold;font-size:26px;line-height:46px;color:white;text-align:center;min-width:52px;
          background:#b34429;border:3px solid #fff9ed;border-radius:28px}
      .plan-tag {position:fixed;transform:translate(-50%,-50%);box-shadow:0 2px 6px #203f3f66}
      .anchor {font-size:23px;background:#16463d;line-height:40px;padding:0 13px}
      .plan-note {position:fixed;left:914px;right:67px;top:842px;background:#fffcf5;color:#19413b;padding:26px 24px;
          font-size:24px;border-radius:24px;box-shadow:0 5px 24px #1b3d3616}
      .plan-title {font-weight:bold;font-size:32px;letter-spacing:1px;margin:0}
      .plan-note .sub {font-size:20px;color:#4b6a60;margin-top:3px}
      .plan-note .key {display:grid;grid-template-columns:1fr 1fr;gap:11px 18px;padding:20px 0}
      .plan-note .key div {display:flex;align-items:center;gap:10px}
      .zone {min-width:34px;font:700 21px/34px Arial;border:none}
      .plan-note .link-schema{border-top:2px solid #d9e0d1;padding:20px 0 8px;font-size:22px}
      .plan-note .link-schema i {width:23px}
      .plan-note .detail {font-size:19px;color:#4b6a60;line-height:1.6}
    `
    document.head.append(style)
    const zones=[
      [-55,30,'A','西南草坪'],[86,60,'B','综合楼'],[0,172,'C','图书馆'],[3,226.5,'D','老礼堂'],
      [-44,226,'E','餐厅'],[59,228,'F','青砖展览馆'],[56,17,'G','科技楼']
    ]
    const px=740/(1000*Math.tan(10.3*Math.PI/180))
    for(const [x,n,t] of [...zones,[0,0,'正门'],[0,105,'办公楼'],[164,225,'运动场'],[-51,116.9,'西侧教学楼'],[51,116.9,'东侧教学楼']]){
      const tag=document.createElement('div')
      tag.className='plan-tag'+(t.length===1?'':' anchor')
      tag.textContent=t
      tag.style.left=720+(x-67)*px+'px'
      tag.style.top=740-(n-149)*px+'px'
      document.body.append(tag)
    }
    const note=document.createElement('div')
    note.className='plan-note'
    note.innerHTML='<div class="plan-title">开高东校区 · 俯视示意</div>'+
        '<div class="sub">铁北街本部　/　正门在图下方</div>'+
        '<div class="key">'+zones.map(([x,n,key,label])=>'<div><span class="zone">'+key+'</span>'+label+'</div>').join('')+'</div>'+
        document.querySelector('#relation .link-schema').outerHTML+
        '<div class="detail">办公楼与两侧教学楼通过二层架空连廊相连，综合楼与科技楼在转角经弧形连廊衔接。</div>'+
        '<div class="detail" style="margin-top:10px">已依据校园实景照片与视频校对校门、办公楼与连廊、前后教学楼、西侧配楼、报告厅、图书馆、老礼堂、餐厅、展览馆、综合楼、四层科技楼、钟表环岛、清华廊、操场西北侧公厕及西南草坪。</div>'
    document.body.append(note)
  })
  await page.screenshot({path:'preview/plan.jpg',quality:96,timeout:90000})
  await page.screenshot({path:'.work/positions.png',timeout:90000})
}
