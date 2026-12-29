import assert from 'node:assert/strict'
import {outsidePath,arch,doorwayRoute,outerDoor} from './src/passage.js'
import {createPath,doorZ,floorY} from './src/path.js'
const outdoor=outsidePath(),indoor=createPath()
for(let s of [-1,1]){
  outdoor.block(s*4.8,8,1.31,1.36,2.99)
  indoor.block(s*4.5,9.57,.74,.42,2.36)
  for(let [x,z] of [[4.4,4.25],[6.25,.2],[7.9,-3.65]])indoor.block(x*s,z,1.43,1.41)
}
function test(path,p,street){
  const plan=doorwayRoute(path,p,street)
  assert(plan.length)
  for(const [x,z] of plan)path.move(p,x-p.x,z-p.z)
  assert(Math.abs(p.x)<.11&&p.z>=(street?outerDoor:doorZ)-.01,'Cannot cross from '+JSON.stringify(p))
}
for(const [x,z,y=0] of [[0,5.74],[-2.6,4.9],[.04,-5.79,floorY],[.1,-5.04],[8.16,4.32,floorY],[-8.12,2.04],[3.42,-2.17,1.98]])test(indoor,{x,y,z},false)
for(const [x,z] of [[0,-8.25],[-13,-6.5],[14,7.9],[0,0],[9,9],[.8,2.14]])test(outdoor,{x,y:arch(z),z},true)
let p={x:0,y:0,z:10}
outdoor.move(p,0,-10)
assert.equal(p.y,1.36)
outdoor.move(p,7,0)
assert(p.x<1.48)
p={x:6.59,y:0,z:8}
outdoor.move(p,0,-9)
assert(p.z>4.96)
console.log('13 routes to the doorway, bridge height, rail and canal blocking passed.')
