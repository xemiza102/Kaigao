// Fictional emergency relay network for the existing game world.
const stops=[
 ['广场','接收求救信号',0,40,'link',2,'陈明','听到杂音了吗？先把广场的接收器调到应急频道。'],
 ['实验区','取回备用电池',51,32,'pickup',0,'林悦','电台没电了。蓝色箱子里有备用电池。'],
 ['东花园','点亮引导灯',66,72,'link',3,'周浩','把电池装进灯座，让后面的人看得见。'],
 ['办公楼','收集失联名单',0,85,'pickup',0,'陈明','找到名单了。还有一批人没收到撤离消息。'],
 ['西花园','修复转发器',-51,64,'link',4,'林悦','转发器的灯还在闪，靠近它完成校准。'],
 ['图书馆','重启应急电源',0,151.5,'hold',25,'周浩','发电机需要预热，等电压稳定再走。'],
 ['餐厅','补充应急物资',-44,198.46,'aid',0,'陈明','这里还有医疗箱，带上它再出发。'],
 ['礼堂','播送疏散通知',3,198.46,'link',4,'林悦','广播恢复了。别走远，等整条消息发出去。'],
 ['北苑','回收录音带',-16,279.5,'pickup',0,'周浩','有人留下了一段录音，里面是救援队的呼号。'],
 ['展馆','发送救援呼号',56,203.22,'link',4,'陈明','频率对上了，把刚才的呼号传给机组。'],
 ['球场','取回信标',123,198.46,'pickup',0,'机组','我们已收到呼叫，请用应急信标指示降落区。'],
 ['田径场','接应救援直升机',164.5,225.5,'final',45,'机组','看见信号了。等我们降落，再回到绿色标记内。']
]
export const STAGES=stops.map(([short,title,x,n,kind,seconds,who,msg],id)=>{
 const hold=kind==='hold'||kind==='final'?seconds:0
 const sync=kind==='link'?seconds:0
 const color=hold?0xff8556:sync?0xffcc65:kind==='aid'?0x6de6b0:0x72deff
 const desc=hold?'进入信标范围，坚守 '+hold+' 秒':sync?'在光圈内停留 '+sync+' 秒完成同步':'进入光圈自动拾取'
 return {id,title,short,kind,target:{x,n},radius:hold?6:4,hold,sync,color,desc,radio:who+'  /  '+msg,holdTitle:kind==='final'?'直升机抵达倒计时':'应急电源预热'}
})
export const FINAL=STAGES.length-1
export const SUPPLY_POINTS=[
  {x:-4.5,n:89,kind:'ammo'},
  {x:4.5,n:89,kind:'medkit'},
  {x:-5.5,n:152,kind:'ammo'},
  {x:5.5,n:152,kind:'pills'},
  {x:75.22,n:195.8,kind:'ammo'},
  {x:123,n:203.2,kind:'medkit'},
  {x:157.5,n:225.5,kind:'ammo'},
  {x:171.5,n:225.5,kind:'medkit'},
  {x:164.5,n:216,kind:'pills'}
]

export const START_POS={x:0,n:-12,yaw:0}
