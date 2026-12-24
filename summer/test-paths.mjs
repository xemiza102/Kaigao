import assert from 'node:assert/strict'
// Trace each branch with exactly the same collision handling as the walking camera.
const entry=[[0,-15],[0,28],[0,49]]
const west=[...entry,[-6.9,55],[-6.9,70],[-12,75.8],[-26.87,75.8],[-26.87,116],[-26.87,157.4]]
const east=[...entry,[7,55],[7,70],[12,75.8],[26.87,75.8],[26.87,116],[26.87,157.4]]
const rear=[...east,[26.87,181.5],[33.7,198.46]]
const courts=[...rear,[75.22,198.46]]
const north=[...rear,[33.7,240],[33.7,246.6],[40.3,253.7],[40.3,279.5]]
const tours={
  '正门到办公楼':[...entry,[7,55],[7,70],[0,75.8],[0,92.8]],
  '教学区两侧':[...east,[-26.87,157.4],...west.slice().reverse().slice(1)],
  '食堂东侧至北区':[...west,[-26.87,177.95],[-15.1,192],[-15.1,249.8],[-57.15,249.8],[-57.15,279.5]],
  '西花园前':[...entry,[-26.87,49.5],[-26.87,64],[-67.4,64]],
  '东花园前':[...entry,[26.87,49.5],[26.87,64],[50,64],[71.3,72.6]],
  '东侧环路':[[0,-15],[0,9],[16,11],[26.0,29.8],[54,32.2],[71.3,47],[71.3,98.6],[75.22,111.35],[75.22,198.46]],
  '西教学楼庭院':[...west.slice(0,-1),[-26.87,126.02],[-52.2,126.02],[-52.2,135.6],[-26.87,135.6]],
  '东教学楼庭院':[...east.slice(0,-1),[26.87,126.02],[52.2,126.02],[52.2,135.6],[26.87,135.6]],
  '原图书馆':[...east,[0,157.4],[0,160.8]],
  '原礼堂正面':[...rear,[3,198.46],[3,201.9]],
  '食堂':[...rear,[-44,198.46],[-44,202.81]],
  '礼堂东侧':[...rear,[33.7,226.5],[13.5,226.5]],
  '北区宿舍':[...north,[-17,279.5],[-17,288.43]],
  '北区西侧':[...north,[40.3,308],[-65.4,308]],
  '运动场南侧':[...east,[75.22,157.4],[75.22,162.34],[119.3,162.34]],
  '运动场中段':[...courts,[119.3,198.46],[122.6,198.46],[122.6,225.5]],
  '运动场北侧':[...courts,[78.22,198.46],[78.22,270.7],[119.3,270.7]],
  '展馆前路':[...rear,[33.7,203.22],[78.22,203.22],[78.22,220.15],[40.23,220.15]],
  '实验楼至综合楼':[[0,-15],[0,7.43],[23.52,7.43],[24.3,29.64],[71.3,29.64],[71.3,63.5]],
  '实验楼外侧':[[0,-15],[0,7.43],[23.52,7.43],[29,5.71],[96.64,5.71],[96.64,97.68],[71.3,97.68]]
}
export async function verifyPaths(page){
 const audit=await page.evaluate(()=>inspection.audit())
 const failed={}
 for(const [name,route] of Object.entries(tours)){
   const result=await page.evaluate(points=>inspection.trace(points),route)
   if(result!==true)failed[name]=result
 }
 console.log(JSON.stringify({audit,tours:Object.keys(tours).length,failed}))
 assert.deepEqual(failed,{})
 assert(audit.courtTrees.length<=2,'东西教学楼庭院仅保留实景梧桐各一株')
 assert.deepEqual((await page.evaluate(()=>inspection.starts())).filter(o=>!o.clear),[],'步行起点应当避开障碍物')
 assert.equal(audit.networks,1)
 assert.equal(audit.westStripRoadArea,0,'西墙内侧不应有南北长路')
 assert.equal(audit.greenRoadOverlap,0)
 assert.equal(audit.hedgeOverlap,0)
 for(const key of ['obstaclesOnRoad','roofs','collisions','nearRoad'])assert.deepEqual(audit[key],[],key)
 assert(audit.minTrunkGap>=.8)
 for(let n of [154,175,203,231,285]){
   // A route across a solid part of the court fence must be rejected.
   assert.notEqual(await page.evaluate(n=>inspection.trace([[79.4,n],[82.5,n]]),n),true)
 }
}
