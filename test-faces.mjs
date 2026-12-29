// Exercise every atlas region and the actual position morphs independently
// from the browser. This does not depend on any particular screen size.
import * as T from 'three'
import {portrait} from './src/portraits.js'
import assert from 'node:assert/strict'
const sheet=new T.Texture(),geometries=new Set()
for(let i=0;i<9;i++){
  const parent=new T.Group()
  const pose=portrait(T,parent,sheet,i,23+i,false,i===2)
  const [head]=parent.children
  geometries.add(head.geometry)
  const {attributes:a,morphAttributes:m}=head.geometry
  assert.equal(head.material.map,sheet)
  assert(m.position.length===2&&head.geometry.morphTargetsRelative)
  for(const attr of [...Object.values(a),...m.position])assert(attr.array.every(Number.isFinite))
  let shuts=false,opens=false
  for(let frame=0;frame<=650;frame++){
    pose(frame*.01,frame/650)
    const [jaw,blink]=head.morphTargetInfluences
    assert.equal(jaw,frame/650)
    shuts||=blink>.99
    opens||=blink===0
  }
  assert(shuts&&opens)
  let low=0,high=0
  for(let j=0;j<a.uv.count;j++){
    const x=a.uv.getX(j),y=1-a.uv.getY(j)
    assert.equal(Math.floor(3*x),i%3)
    assert.equal(Math.floor(3*y),Math.floor(i/3))
    if(m.position[0].getY(j)<-.004)low++
    if(m.position[1].getY(j)<-.006)high++
  }
  assert(low>=8&&high>=18)
}
assert.equal(geometries.size,9)
console.log('Nine independent head meshes, face atlas boundaries, eyelid and speech morphs passed.')
