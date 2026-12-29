import * as T from 'three'
const V=T.Vector3
export const jetty=[8.45,5.32],length=174
// Start in the main channel. The long circuit encloses both banks of the
// village, passes outside the western arch, then returns under the east gate.
const knots=[
  [8.45,3.06],[11,2.84],[16,1.64],[22,.65],[29,.06],[34.55,0],[39.6,-.12],
  [44.2,-2.51],[46.3,-9.4],[46.4,-21.6],[44.8,-27.4],[39.3,-30.7],
  [28,-31.2],[12,-30.2],[0,-30.6],[-13,-31.6],[-29,-30.4],[-39.8,-30.2],
  [-44.4,-27.1],[-46.3,-21.5],[-45.8,-11.5],[-46.65,0],[-46.3,12.7],[-45.4,23.4],
  [-43.2,28.5],[-37.9,30.7],[-22.8,31.2],[-6,30.1],[9,31.34],[25.2,30.42],
  [39.3,30.6],[44.6,27.7],[46.8,21.8],[46.8,12.1],[45.6,5.85],[42.2,1.16],
  [38.5,.06],[34.55,0],[29,.13],[23.65,.56],[16.5,-.7],[9.84,-1.98],
  [6.62,-1.89],[4.63,-.46],[4.43,1.49],[5.97,2.74]
]
const course=new T.CatmullRomCurve3(knots.map(([x,z])=>new V(x,0,z)),true)
course.arcLengthDivisions=4096
export const metres=course.getLength()
export const district=(x,z)=>Math.abs(z)<4.6&&x<39&&x>0 ?
  (x<19?'Porcelain Quay':x<31?'Willow reach':'East water gate'):
  x>41?'Silk landing':x<-41?'West ferry':
  z<0?(x>14?'Dyeworks':x>-13?'Tea gardens':'Pagoda bend'):
  x< -14?'Mill race':x<13?'Lantern court':'Lotus wharf'
export function trip(s,t){
  const u=T.MathUtils.clamp(s/length,0,1)
  const ramp=4.5/length,v=(u<ramp?u*u/(2*ramp):u>1-ramp?1-ramp-(1-u)**2/(2*ramp):u-ramp/2)/(1-ramp)
  const p=course.getPointAt(v),d=course.getTangentAt(v)
  const speed=Math.min(1,u/ramp,(1-u)/ramp)
  const theta=-Math.atan2(d.z,d.x)
  p.y=-.56+.022*Math.sin(1.53*t)+.009*Math.sin(2.62*t)
  const clear=T.MathUtils.smoothstep(Math.max(p.x-38,Math.abs(p.z)-4),0,7)
  const pan=T.MathUtils.lerp(.79*(1-T.MathUtils.smoothstep(p.x,20,28)),-.87+.25*Math.sin(s*.349),clear)
  return {p,theta,speed,pan,progress:v,roll:.014*Math.sin(t*1.41),dip:.007*Math.cos(t*1.07)}
}
export function rigOar(boat,m){
  const pivot=new V(-1.56,.627,-.693),handle=new V(-.83,1.13,-.345)
  const drop=handle.distanceTo(pivot),arm=new T.Group()
  arm.position.copy(pivot);boat.add(arm)
  function fix(g,mat,p,a=arm){const obj=new T.Mesh(g,mat);obj.position.copy(p);obj.castShadow=true;a.add(obj);return obj}
  fix(new T.CylinderGeometry(.038,.049,.362,10),m.wood,new V(pivot.x,.452,pivot.z),boat)
  fix(new T.SphereGeometry(.064,12,8),m.brass,pivot,boat)
  fix(new T.CylinderGeometry(.028,.037,2.63,12),m.wood,new V(0,-.291,0))
  fix(new T.CylinderGeometry(.032,.032,.27,12),m.dark,new V(0,drop-.05,0))
  fix(new T.BoxGeometry(.172,.72,.036),m.wood,new V(0,-1.484,0))
  for(const h of [-1.27,-1.76])fix(new T.BoxGeometry(.178,.029,.042),m.brass,new V(0,h,0))
  const wake=[]
  for(const side of [-1,1])for(let j=0;j<3;j++){
    const geo=new T.PlaneGeometry(1,1,52,1)
    const mesh=fix(geo,new T.MeshBasicMaterial({color:0xb9e3e5,transparent:true,opacity:.22,side:T.DoubleSide,depthWrite:false}),new V(),boat)
    mesh.castShadow=false;mesh.frustumCulled=false
    wake.push({side,j,mesh})
  }
  return (t,state)=>{
    const q=handle.clone()
    q.z+=Math.sin(2.48*t)*.17*state.speed
    arm.quaternion.setFromUnitVectors(new V(0,1,0),q.sub(pivot).normalize())
    for(const {side,j,mesh} of wake){
      mesh.visible=state.speed>.02
      if(!mesh.visible)continue
      mesh.material.opacity=(.133-.033*j)*state.speed
      const pos=mesh.geometry.attributes.position
      for(let i=0;i<pos.count;i++){
        const u=(i%53)/52
        const x=1.93-u*5.4
        const a=.27+Math.sqrt(u)*.78+u*.68+.093*j+Math.sin(17*u-4*t+j*2)*.039
        const w=.04*Math.sin(Math.PI*u)*(.57+.41*Math.sin(53*u-6*t))**2
        const z=side*(a+(i<53?w:0))
        pos.setXYZ(i,x,-.548-state.p.y+z*state.roll-x*state.dip,z)
      }
      pos.needsUpdate=true
    }
  }
}

// Draw the course from the same curve used by the ferryman. North is up.
export function riverChart(panel){
  const route=panel.querySelector('#trail'),pin=panel.querySelector('#skiff')
  const pace=panel.querySelector('#pace'),text=panel.querySelector('#remaining')
  route.setAttribute('d','M'+course.getSpacedPoints(260).map(v=>v.x.toFixed(2)+' '+v.z.toFixed(2)).join('L')+'Z')
  return ride=>{
    panel.hidden=!ride
    if(!ride)return
    const state=trip(ride.time-1.5,0)
    pin.setAttribute('transform','translate('+state.p.x+' '+state.p.z+') rotate('+(-state.theta*180/Math.PI)+')')
    const left=Math.round((1-state.progress)*metres)
    text.textContent=left+' m left'
    pace.textContent=ride.rate+'×'
  }
}

// Keep the chase camera in the same channel as the skiff. Blend the
// constraints at each end of the arch to avoid a cut during the bend.
export function chase(pos,heading,yaw,pitch,distance,time){
  const {sin,cos,hypot}=Math,{smoothstep,clamp,lerp}=T.MathUtils
  const dist=clamp(distance,2.7,5.7),tilt=clamp(pitch,-.06,.79)
  const focus=new V(pos.x+.45*sin(heading),pos.y+1.12,pos.z-.45*cos(heading))
  const reach=dist*cos(tilt)
  const p=new V(focus.x-reach*sin(yaw),focus.y+dist*sin(tilt)+.5,focus.z+reach*cos(yaw))
  const entry=Math.max(Math.abs(pos.z),pos.x-38)
  const canal=(1-smoothstep(entry,2.7,6.9))*smoothstep(pos.x,0,2)
  const door=hypot(pos.x-34.55,pos.z)
  const gate=1-smoothstep(door,5.8,10.5)
  const pier=1-smoothstep(Math.abs(p.x-23.45),3.12,4.76)
  const canalZ=clamp(p.z,-3.15+1.43*pier,3.14)
  const side=smoothstep(Math.abs(pos.x),39,43)
  if(side>0)p.x=lerp(p.x,Math.sign(pos.x)*Math.max(40.75,Math.sign(pos.x)*p.x),side*(1-canal))
  if(Math.abs(pos.z)>20)p.z=lerp(p.z,Math.sign(pos.z)*Math.max(27.24,Math.sign(pos.z)*p.z),1-side)
  p.x=lerp(p.x,Math.max(2.64,p.x),canal)
  p.z=lerp(p.z,canalZ,canal)*(1-.79*gate)
  p.y=lerp(p.y,1.78,gate)
  focus.y+=smoothstep(door,5,11)*(.58+.24*cos(time*.109))
  return {p,focus,fov:68-gate*3}
}
