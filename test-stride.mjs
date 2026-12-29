// Run with node test-stride.mjs. Only the material painter needs a canvas.
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeTraveller} from './src/traveller.js'
import {arch,bridgeEnd} from './src/passage.js'

const noop=()=>{},gradient=()=>({addColorStop:noop})
const context=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},
  {get:(target,key)=>target[key]??noop})
globalThis.document={createElement:()=>({getContext:()=>context})}
globalThis.Path2D=class {}
const {root,update}=makeTraveller(T)
delete globalThis.document
delete globalThis.Path2D

const boots=['Boot L','Boot R'].map(name=>{
  const joint=root.getObjectByName(name),meshes=[]
  joint.traverse(o=>{if(o.isMesh)meshes.push(o)})
  assert(meshes.length,name+' has no geometry')
  return {joint,meshes}
})
const v=new T.Vector3()
const gap=()=>v.y-arch(v.z)
const mm=metres=>(Math.round(metres*1e5)/100).toFixed(2)
const dt=1/80,start=bridgeEnd+.74
// Keyboard and guided walking. Include both transitions to level paving.
for(const [direction,speed] of [[1,1.97],[-1,1.66]]){
  root.rotation.y=direction>0?0:Math.PI
  let frames=0,lowest=Infinity,highestSupport=-Infinity
  for(const b of boots){b.rolls=0;b.heelDown=false}
  for(let i=-80;i<=Math.ceil(2*start/(speed*dt));i++){
    const z=direction*(start-i*dt*speed)
    root.position.set(0,arch(z),z)
    update(dt,speed,(i+80)*dt,false,true)
    if(i<0)continue // approach the bridge at steady cadence
    root.updateMatrixWorld(true)
    let support=Infinity
    for(const b of boots){
      // Evaluate the actual mesh against the arch at each vertex's own Z.
      let clearance=Infinity
      for(const mesh of b.meshes){
        const vertices=mesh.geometry.attributes.position
        for(let k=0;k<vertices.count;k++){
          v.fromBufferAttribute(vertices,k).applyMatrix4(mesh.matrixWorld)
          clearance=Math.min(clearance,gap())
        }
      }
      assert(clearance>=-.001,`${b.joint.name} penetrated bridge at z=${z}, gap=${clearance}`)
      support=Math.min(support,clearance)
      // Require a grounded heel strike followed by a grounded toe-off within
      // the same stance. Compare sole endpoints to the incline, not world Y.
      if(clearance>.003){b.heelDown=false;continue}
      v.set(0,-.096,.074).applyMatrix4(b.joint.matrixWorld)
      const heel=gap()
      v.set(0,-.096,-.196).applyMatrix4(b.joint.matrixWorld)
      const toe=gap()
      if(heel<.003&&toe>.015)b.heelDown=true
      if(b.heelDown&&toe<.003&&heel>.03){b.rolls++;b.heelDown=false}
    }
    assert(support<=.003,`No stance foot at z=${z}, gap=${support}`)
    lowest=Math.min(lowest,support)
    highestSupport=Math.max(highestSupport,support)
    frames++
  }
  for(const b of boots)assert(b.rolls>=6,`${b.joint.name} completed only ${b.rolls} heel-to-toe rolls at ${speed} m/s`)
  console.log(`Bridge ${speed} m/s, ${frames} frames at 80 Hz, support gap ${mm(lowest)} to ${mm(highestSupport)} mm, heel-to-toe rolls L/R ${boots.map(b=>b.rolls).join('/')}`)
}
