// Run from project root with node src/traveller.test.mjs.
// Geometry-only test. Replace the canvas while constructing the procedural textures.
import assert from 'node:assert/strict'
import * as T from 'three'
import {footZ,steps,tread,rise,stairX} from './path.js'
import {makeTraveller} from './traveller.js'
import {serving} from './serving.js'

const noop=()=>{}
const gradient=()=>({addColorStop:noop})
const context=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient},{
  get:(target,key)=>target[key] ?? noop
})
globalThis.document={createElement:()=>({getContext:()=>context})}
globalThis.Path2D=class {}
const {root,update,holdParasol,dine,head,leftWrist}=makeTraveller(T)
const table=new T.Group(),serve=serving(T,table,{})
delete globalThis.document
delete globalThis.Path2D
const boots=['Boot L','Boot R'].map(name=>root.getObjectByName(name))
const box=new T.Box3()
let checks=0

// Sample the stance foot in the world frame at 60 samples per tread, in both directions.
for(const dir of [1,-1]){
  root.rotation.y=dir>0?0:Math.PI
  for(let frame=-120;frame<=steps*60+120;frame++){
    const p=dir>0?frame/60:steps-frame/60
    const z=footZ-(p-.5)*tread+.061*dir
    const y=rise*Math.max(0,Math.min(steps,Math.ceil((footZ-z)/tread)))
    root.position.set(dir*stairX,y,z)
    update(tread/60,1,frame*tread/60,true)
    if(p<-.45||p>steps+.45)continue
    root.updateMatrixWorld(true)
    const k=Math.floor(p+.5)
    for(const [index,boot] of boots.entries()){
      box.setFromObject(boot,true)
      const highestUnderSole=rise*Math.max(0,Math.min(steps,Math.ceil((footZ-box.min.z)/tread)))
      assert(box.min.y>=highestUnderSole-.002,'Boot struck a riser')
      if(index===(k&1)){
        assert(Math.abs(box.min.y-k*rise)<.002,'Stance foot lost contact')
        assert(Math.abs((box.min.z+box.max.z)/2-(footZ-(k-.5)*tread))<.002,'Stance foot slipped')
        checks++
      }
    }
  }
}
assert(checks>steps*120)
console.log('Checked',checks,'stance poses up and down. Both boots clear the treads.')

// Check the actual place setting against the animated props at every handoff.
root.position.set(1.3,0,6)
root.rotation.y=.63
const actor=name=>root.getObjectByName(name),tray=name=>table.getObjectByName(name)
const cup=actor('Tea in hand'),spoon=actor('Porridge spoon'),sticks=actor('Bamboo chopsticks')
const bites=Array.from({length:6},(_,i)=>actor('Morsel '+i))
function standingPose(){
  update(1/60,0,0,false);holdParasol(false);dine(0)
  const pose=[]
  root.traverseVisible(o=>{if(o.isGroup)pose.push(...o.position,...o.quaternion)})
  return pose
}
for(let i=0;i<40;i++)update(.1,0,0)
const standing=standingPose()
const grip=new T.Vector3()
assert.equal(leftWrist(grip),grip)
assert(grip.x<-.34&&grip.x>-.39&&grip.y>.71&&grip.y<.78,'Basket grip beside robe')
let seated=0
for(const action of ['idle','talk','drink','eat','refill']){
  for(let item=0;item<(action==='eat'?6:1);item++)for(let i=0;i<=100;i++){
    const phase=i/100,time=phase*3.4,key=action+' '+item+' at '+phase
    update(.034,0,time);holdParasol(false);dine(1,action,phase,time,item)
    serve({visible:true,x:1.3,z:6,yaw:.63,action,item,bites:3,phase,time})
    root.updateMatrixWorld(true)
    for(const boot of boots)assert(Math.abs(box.setFromObject(boot,true).min.y)<.002,key+' sole')
    assert(!actor('Bamboo hat').visible&&!actor('Sheathed sword').visible,key+' gear')
    const eating=action==='eat',tool=eating&&i>=12&&i<=88
    assert.equal(cup.visible,action==='drink'&&i>=18&&i<=84,key)
    assert.equal(tray('Cobalt rim tea cup').visible,!cup.visible,key)
    assert.equal(spoon.visible,tool&&item===1,key)
    assert.equal(sticks.visible,tool&&item!==1,key)
    assert.equal(tray('Porcelain spoon').visible,!tool&&item===1,key)
    assert.equal(tray('Bamboo chopsticks').visible,!tool&&item!==1,key)
    assert.equal(tray('Serving '+(item+1)+' · portion 1').visible,!eating||i<24,key)
    assert.deepEqual(bites.filter(b=>b.visible).map(b=>b.name),eating&&i>=24&&i<59?['Morsel '+item]:[],key)
    assert.equal(tray('Pouring amber tea').visible,action==='refill'&&i>28&&i<73,key+' tea stream')
    if(i===55&&(eating||cup.visible)){
      const lips=head.localToWorld(new T.Vector3(0,.054,-.09))
      const contact=eating?bites[item].getWorldPosition(new T.Vector3()):cup.localToWorld(new T.Vector3(0,.028,.044))
      assert(contact.distanceTo(lips)<.02,key+' mouth contact')
    }
    seated++
  }
}
// Interrupt a sip. No arm twist, stowed equipment or props should carry into walking.
update(.034,0,2);dine(1,'drink',.55,2)
const reset=standingPose()
assert.equal(reset.length,standing.length)
assert(reset.every((n,i)=>Math.abs(n-standing[i])<1e-9),'Standing pose retained dining IK')
console.log('Checked',seated,'seated poses, six dishes, tea, prop handoffs and standing reset.')
