import {obstacles} from '../../src/kit.js'
import {lanes} from '../../src/lanes.js'

export const allowed=(x,n)=>
  x>-88.2&&x<223&&n>-19.4&&n<315&&!(x>98&&n<136)&&
  !obstacles.some(([a,b,c,d])=>x>a&&x<b&&n>c&&n<d)

export function segmentClear(ax,an,bx,bn,step=.8){
  const len=Math.hypot(bx-ax,bn-an)
  if(len<.001)return allowed(ax,an)
  const count=Math.ceil(len/step)
  for(let i=0;i<=count;i++){
    const t=i/count
    if(!allowed(ax+(bx-ax)*t,an+(bn-an)*t))return false
  }
  return true
}

export function moveSlide(pos,dx,dn){
  const count=Math.max(1,Math.ceil(Math.hypot(dx,dn)/.22))
  const sx=dx/count,sn=dn/count
  for(let i=0;i<count;i++){
    if(allowed(pos.x+sx,pos.n))pos.x+=sx
    if(allowed(pos.x,pos.n+sn))pos.n+=sn
  }
}

export function pushOut(pos){
  if(allowed(pos.x,pos.n))return pos
  for(let r=.5;r<=6;r+=.5){
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,tx=pos.x+Math.cos(a)*r,tn=pos.n+Math.sin(a)*r
      if(allowed(tx,tn)){pos.x=tx;pos.n=tn;return pos}
    }
  }
  return pos
}

const nodes=[]
const adj=[]

function addNode(x,n,force=false){
  if(!allowed(x,n)&&!force)return -1
  for(let i=0;i<nodes.length;i++){
    if(Math.hypot(nodes[i].x-x,nodes[i].n-n)<3.6)return i
  }
  const id=nodes.length
  nodes.push({x,n})
  adj.push([])
  return id
}

function link(a,b){
  if(a<0||b<0||a===b)return
  if(adj[a].some(e=>e.to===b))return
  const d=Math.hypot(nodes[a].x-nodes[b].x,nodes[a].n-nodes[b].n)
  adj[a].push({to:b,cost:d})
  adj[b].push({to:a,cost:d})
}

export function initNav(){
  if(nodes.length)return
  const extra=[
    [0,-12],[0,15],[0,48],[0,75.8],[0,88],[0,151.5],[0,157.4],
    [-26.87,106.3],[26.87,106.3],[-26.87,132],[26.87,132],
    [33.7,198.46],[55,198.46],[78.22,198.46],[81.0,198.46],[98,198.46],[123,198.46],[123,225.5],[145,225.5],
    [164.5,225.5],[164.5,265],[164.5,185],[195,225.5],[145,190],[145,260],[184,190],[184,260],
    [-26.87,157.4],[26.87,157.4],[-26.87,75.8],[26.87,75.8],[123,162.34],[123,270.7]
  ]
  for(const [x,n] of extra)addNode(x,n)
  for(const l of lanes){
    let prev=-1
    for(let i=0;i<l.line.length;i++){
      const [x,n]=l.line[i]
      if(i>0){
        const [px,pn]=l.line[i-1],len=Math.hypot(x-px,n-pn),steps=Math.max(1,Math.ceil(len/11.5))
        for(let s=1;s<=steps;s++){
          const id=addNode(px+(x-px)*s/steps,pn+(n-pn)*s/steps)
          if(prev>=0&&id>=0&&segmentClear(nodes[prev].x,nodes[prev].n,nodes[id].x,nodes[id].n,1.2))link(prev,id)
          if(id>=0)prev=id
        }
      }else{
        prev=addNode(x,n)
      }
    }
  }
  // Connect nearby nodes across junctions and open fields if line-of-sight is clear.
  for(let i=0;i<nodes.length;i++){
    for(let j=i+1;j<nodes.length;j++){
      const d=Math.hypot(nodes[i].x-nodes[j].x,nodes[i].n-nodes[j].n)
      if(d<19&&segmentClear(nodes[i].x,nodes[i].n,nodes[j].x,nodes[j].n,1.25))link(i,j)
    }
  }
}

function nearestNode(x,n){
  let best=0,bestD=Infinity
  for(let i=0;i<nodes.length;i++){
    const d=Math.hypot(nodes[i].x-x,nodes[i].n-n)
    if(d<bestD){bestD=d;best=i}
  }
  return best
}

export function findPath(ax,an,bx,bn){
  if(!nodes.length)return [{x:bx,n:bn}]
  if(segmentClear(ax,an,bx,bn,1.4))return [{x:bx,n:bn}]
  const start=nearestNode(ax,an),goal=nearestNode(bx,bn)
  if(start===goal)return [{x:bx,n:bn}]
  const N=nodes.length
  const gScore=new Float32Array(N).fill(1e9)
  const fScore=new Float32Array(N).fill(1e9)
  const prev=new Int16Array(N).fill(-1)
  const closed=new Uint8Array(N)
  const open=[start]
  gScore[start]=0
  fScore[start]=Math.hypot(nodes[goal].x-nodes[start].x,nodes[goal].n-nodes[start].n)
  let iters=0
  while(open.length&&iters++<220){
    let bi=0
    for(let i=1;i<open.length;i++)if(fScore[open[i]]<fScore[open[bi]])bi=i
    const cur=open.splice(bi,1)[0]
    if(cur===goal)break
    closed[cur]=1
    for(const e of adj[cur]){
      if(closed[e.to])continue
      const ng=gScore[cur]+e.cost
      if(ng<gScore[e.to]){
        prev[e.to]=cur;gScore[e.to]=ng
        fScore[e.to]=ng+Math.hypot(nodes[goal].x-nodes[e.to].x,nodes[goal].n-nodes[e.to].n)
        if(!open.includes(e.to))open.push(e.to)
      }
    }
  }
  const path=[{x:bx,n:bn}]
  let c=goal
  const guard=new Set()
  while(c!==-1&&c!==start&&!guard.has(c)){
    guard.add(c)
    path.push({x:nodes[c].x,n:nodes[c].n})
    c=prev[c]
  }
  path.reverse()
  return path.slice(0,12)
}

export function randomSpawnNear(px,pn,minR=24,maxR=52,forwardDir=null){
  const candidates=[]
  for(const node of nodes){
    const dx=node.x-px,dn=node.n-pn,d=Math.hypot(dx,dn)
    if(d>=minR&&d<=maxR&&allowed(node.x,node.n)){
      if(forwardDir){
        const dot=(dx*forwardDir.x+dn*forwardDir.n)/d
        if(dot<-.45&&Math.random()<.65)continue
      }
      candidates.push(node)
    }
  }
  if(candidates.length){
    const p=candidates[Math.floor(Math.random()*candidates.length)]
    return pushOut({x:p.x+(Math.random()-.5)*1.8,n:p.n+(Math.random()-.5)*1.8})
  }
  for(let k=0;k<16;k++){
    const a=Math.random()*Math.PI*2,r=minR+Math.random()*(maxR-minR)
    const tx=px+Math.cos(a)*r,tn=pn+Math.sin(a)*r
    if(allowed(tx,tn))return {x:tx,n:tn}
  }
  return {x:px,n:Math.min(310,pn+minR)}
}

export function getNavNodes(){return nodes}
