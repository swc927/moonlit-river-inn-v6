import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {trip,length,metres,chase} from './src/voyage.js'
let last=trip(0,0),distance=0,arches=0
const anchors=[[-34,8],[34,8],[-34,-8],[34,-8],[0,20],[0,-20],[9,-15],[-9,15],[0,0]]
const winding=anchors.map(()=>0)
const samples=[[0,last.p.x,last.p.z]]
let prior,peak=0
const ends=[0,0,0,0]
for(let i=1;i<=length*60;i++){
  const t=i/60,now=trip(t,t),{p}=now
  samples.push([t,p.x,p.z])
  const {theta,pan}=now,heading=Math.PI/2-theta
  const eye=p.clone()
  eye.y+=.267;eye.x+=.26*Math.cos(theta);eye.z-=.26*Math.sin(theta)
  const cam=chase(eye,heading,heading+pan,.148,5.13,t+1.5)
  if(prior)peak=Math.max(peak,prior.distanceTo(cam.p))
  prior=cam.p
  assert(cam.p.distanceTo(cam.focus)>1.7,'Camera too close at '+t)
  assert(Math.abs(cam.p.z)<4.09||Math.abs(cam.p.z)>26.6||Math.abs(cam.p.x)>39,'Camera hit a quay at '+t)
  assert(Math.abs(cam.p.x-34.55)>1.64||Math.abs(cam.p.z)>20||Math.abs(cam.p.z)<1.86,'Camera meets gate at '+t)
  const dist=Math.hypot(p.x-last.p.x,p.z-last.p.z)
  assert(dist<.042&&dist>=0,'Discontinuous motion')
  distance+=dist
  for(const [k,[x,z]] of anchors.entries()){
    const a=Math.atan2(p.z-z,p.x-x)-Math.atan2(last.p.z-z,last.p.x-x)
    winding[k]+=Math.atan2(Math.sin(a),Math.cos(a))/(2*Math.PI)
  }
  if((p.x-34.55)*(last.p.x-34.55)<0&&Math.abs(p.z)<1)arches++
  if(p.x<-43)ends[0]++
  if(p.x>43)ends[1]++
  if(p.z<-29)ends[2]++
  if(p.z>29)ends[3]++
  const c=Math.cos(now.theta),s=Math.sin(now.theta)
  const delta=now.theta-last.theta
  assert(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<.035,'Heading discontinuity')
  for(let j=-16;j<=16;j++){
    const u=j/16,x=2.685*u,w=.78*(1-.904*Math.abs(u)**2.63)
    for(const z of [-w,w]){
      const X=p.x+x*c+z*s,Z=p.z-x*s+z*c,A=Math.abs(X),B=Math.abs(Z)
      assert(!(A<=38.12&&B>=4.44&&B<=24),'Bank hit at '+t)
      assert(B>6.5||A>2.15,'Centre bridge pier')
      if(Math.abs(X-8.45)<1.01)assert(B<3.95||B>24||Z<0,'Dock post')
      if(Math.abs(X-23.45)<2.98)assert(Math.abs(Z+3.19)>1.54,'Moored boat')
      if(Math.abs(X-34.55)<1.77&&B<4.5)assert(B<1.9,'East gate clearance')
    }
  }
  last=now
}
assert(last.p.distanceTo(trip(0,length).p)<.0001)
assert(ends.every(v=>v>300)&&arches===2)
assert(winding.every(v=>Math.abs(v+1)<.001),'Incomplete circuit '+winding)
assert(Math.abs(distance-metres)<.1)
console.log('60 Hz hull, gate, mooring, seam and one full turn around each of nine landmarks passed. Length',distance.toFixed(1),'m')

console.log('Peak follow camera step',peak.toFixed(4),'m')
assert(peak<.25,'Follow camera cut')
if(process.env.CIRCUIT_REPORT){
  const landmarks=Object.fromEntries(anchors.map((a,i)=>['site'+(i+1),a]))
  writeFileSync(process.env.CIRCUIT_REPORT,JSON.stringify({samples,landmarks}))
}
