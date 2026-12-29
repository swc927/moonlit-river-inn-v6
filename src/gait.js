// One full stride includes a contact from each foot. Clock the stride by
// distance, preserving heel / toe pivots even as cadence changes.
import {arch} from './passage.js'
const {sin,cos,atan2,sqrt,max,min,PI}=Math
const ease=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}
const footprint=Array.from({length:16},(_,i)=>[sin(i*PI/8),cos(i*PI/8)])
export function stepTarget(leg,cycle,length,walk,run,hero){
  const p=(cycle+(leg.s>0?.5:0))%1
  const release=.581-.236*run,lead=.24-.072*run
  const heel=hero?.074:.063,toe=hero?.196:.179,ankle=hero?.096:.064
  const contact=.169-.074*run,roll=.652+.142*run
  let z=(p-lead)*length,pitch,lift=0
  if(p<release){
    pitch=contact*(1-ease(p/.108))-roll*ease((p-release*.687)/(release*.313))
  }else{
    const u=(p-release)/(1-release),arc=sin(PI*u)
    // Cubic Hermite swing. Both endpoints have the support leg's speed, so
    // heel strike and toe-off do not reverse the ankle velocity abruptly.
    z-=length*ease(u)
    pitch=-roll-(.121+.203*run)*ease(u/.17)+(contact+roll+.121+.203*run)*ease((u-.17)/.72)
    lift=arc*arc*(.058+.208*run)*(1+.32*cos(PI*u))
  }
  pitch*=walk
  const pivot=pitch>0?heel:-toe
  leg.z=z*walk+leg.s*(hero?.056:.04)*(1-walk)+ankle*sin(pitch)+pivot*(1-cos(pitch))
  leg.lift=walk*lift+pivot*sin(pitch)-ankle*(1-cos(pitch))
  leg.pitch=pitch
  leg.air=p>release?sin(PI*(p-release)/(1-release))*walk:0
}

// Invert the hip turn and weight shift before solving. This keeps the planted
// boot in the travel frame, while the hip can move freely over its support.
export function underHip(leg,sway,twist,yaw,size,bridge,z,y,hero){
  const x=leg.s*.092
  leg.roll=0
  if(bridge){
    // The bridge curves beneath both the shoe's length and width. Roll the
    // shoe to the tangent, then find its lowest gap around the sole perimeter.
    const centre=z+(leg.z*cos(yaw)-x*sin(yaw))*size
    const pitch=leg.pitch,a=yaw-leg.s*.061
    const toe=hero?.196:.179,heel=hero?.074:.063,ankle=hero?.096:.064
    const u=centre-.058*cos(a)*size
    const gradient=(arch(u+.108)-arch(u-.108))/.216
    const across=gradient*sin(a)
    leg.roll=-Math.atan(across)
    const h=pitch-atan2(gradient*cos(a),sqrt(1+across*across))
    const cs=cos(h),sn=sin(h),ct=cos(leg.roll),st=sin(leg.roll)
    let required=-1
    for(const [sx,sz] of footprint){
      const q=(heel-toe+(heel+toe)*sz)*.5,v=sx*(hero?.058:.052)
      const raised=-ankle*cs-q*sn,forward=q*cs-ankle*sn
      const worldZ=centre+(forward*cos(a)-(v*ct-raised*st)*sin(a))*size
      required=max(required,(arch(worldZ)-y)/size-(v*st+raised*ct))
    }
    leg.lift+=required-(pitch>0?heel:-toe)*sin(pitch)-ankle*cos(pitch)+.0003
    leg.pitch=h
  }
  const local=x-sway
  leg.dx=local*cos(twist)-leg.z*sin(twist)-x
  leg.dz=local*sin(twist)+leg.z*cos(twist)
  const length=hero?.812:.804
  // Limit hip height just before full knee extension instead of stretching
  // the foot away from the floor at the ends of long strides.
  return leg.lift+sqrt(max(.01,length*length-leg.dx**2-leg.dz**2))-(hero?.793:.804)-.001
}
export function softLimit(a,b){
  const d=max(0,.024-Math.abs(a-b))
  return min(a,b)-d*d/.096
}
export function flexLeg(leg,dy,twist,hero,lock=0){
  const {thigh,shin,foot,dx,dz,pitch,s}=leg
  const length=hero?.812:.804
  const roll=atan2(dx,dy),upper=Math.hypot(dx,dy)
  const aim=atan2(-dz,upper),bend=Math.acos(min(1,Math.hypot(upper,dz)/length))
  thigh.rotation.set(aim+bend,0,roll,'ZXY')
  shin.rotation.x=-2*bend
  foot.rotation.set(bend-aim,-s*.061*(1-lock)-twist,-roll,'XZY')
  if(leg.roll)foot.rotateZ(leg.roll)
  if(pitch)foot.rotateX(pitch)
  leg.kneeZ=-.5*length*sin(aim+bend)
  leg.kneeY=(hero?.889:.869)-.5*length*cos(aim+bend)*cos(roll)
  leg.shinSlope=Math.tan(aim-bend)
  leg.ankleY=(hero?.889:.869)-dy
}
