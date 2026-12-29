import assert from 'node:assert/strict'
import {createPath,floorY,topZ,stairX,footZ,steps,frontZ,sideX} from './src/path.js'
const path=createPath()
for(const side of [-1,1]){
  const p={x:side*stairX,z:footZ+.55,y:0}, heights=new Set()
  const up=z=>{while(p.z>z){const prev=p.z;path.move(p,0,-.04);assert(p.z<prev);heights.add(p.y)}}
  up(-2); path.move(p,side*1.5,0);assert(Math.abs(p.x)<stairX+.8)
  path.move(p,side*stairX-p.x,0)
  up(topZ-.95);assert.equal(heights.size,steps+1);assert.equal(p.y,floorY)
  path.move(p,-side*stairX,0);path.move(p,0,1.5)
  assert(p.z<topZ && p.y===floorY)
  path.move(p,0,-.75);path.move(p,-side*8,0)
  path.move(p,0,15.3);assert(p.z>frontZ && p.y===floorY)
  path.move(p,side*16,0);assert(Math.abs(p.x)>sideX)
  path.move(p,0,-15.3);assert(p.z<topZ)
  path.move(p,side*stairX-p.x,0)
  path.move(p,0,8);assert(p.z>footZ && p.y===0)
  path.move(p,-side*stairX,0);path.move(p,0,-15);assert(p.z>-5.55)
}
console.log('Both stairways, all risers, rails, full upper circuit, return to hall and counter collision passed.')
