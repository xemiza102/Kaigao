export const STAGES=[
  {
    id:0,
    title:'突破正门广场',
    short:'办公楼正门',
    desc:'穿过铁北街校门与升旗广场，抵达办公楼前集合',
    target:{x:0,n:88},
    radius:7.5,
    hold:0,
    color:0xf2c14e,
    radio:'陈明：大家跟紧我！穿过升旗广场，去办公楼前汇合！'
  },
  {
    id:1,
    title:'守住图书馆应急电源',
    short:'图书馆广场',
    desc:'从办公楼东/西连廊绕往图书馆南侧广场启动电源，抵御尸潮 25 秒',
    target:{x:0,n:151.5},
    radius:7.5,
    hold:25,
    holdTitle:'防守尸潮',
    color:0xf08c3a,
    radio:'林悦：办公楼正门封死了！从东侧或西侧连廊绕去图书馆莲花广场重启应急电源！'
  },
  {
    id:2,
    title:'突破球场铁门',
    short:'球场通道',
    desc:'沿东侧林荫道与青砖展览馆南路穿过篮球场通道',
    target:{x:123,n:198.46},
    radius:8.0,
    hold:0,
    color:0x66c9f2,
    radio:'周浩：应急电源恢复了！直升机正在赶往田径场，穿过篮球场铁门冲出去！'
  },
  {
    id:3,
    title:'运动场救援决战',
    short:'田径场中央',
    desc:'点燃红色信号弹坚守 45 秒，击败暴君并登上救援直升机',
    target:{x:164.5,n:225.5},
    radius:9.0,
    hold:45,
    holdTitle:'等待直升机降落',
    color:0xe8483c,
    radio:'电台：已锁定东校区 400 米操场！点燃信号弹，坚持 45 秒！'
  }
]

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
