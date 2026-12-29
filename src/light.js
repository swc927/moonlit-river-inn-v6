import * as T from 'three'
const lerp=T.MathUtils.lerp
export function light(scene,m,renderer){
  const sun=new T.DirectionalLight(0xffdb98,2.4)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-14,right:14,bottom:-13,top:13,near:1,far:65})
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.026;sun.shadow.bias=-.00017;sun.shadow.radius=2
  const ambient=new T.HemisphereLight(0xffe4c6,0xd99567,.86)
  const fill=new T.DirectionalLight(0xffbe7a,1)
  fill.position.set(-.3,3,5)
  scene.add(sun,ambient,fill)
  const lamps=[]
  const lamp=(x,y,z,strength,r,color)=>{
    const l=new T.PointLight(color,strength,r,2)
    l.position.set(x,y,z);scene.add(l)
    const home=l.position.clone()
    let nearest=null,distance=Infinity
    for(const lamp of scene.userData.hallLanterns||[]){
      const d=lamp.center.distanceToSquared(home)
      if(d<distance){nearest=lamp;distance=d}
    }
    // Keep the light slightly below the shade, away from the solid end cap.
    if(distance<.7)home.lerp(nearest.center,.59)
    lamps.push({l,strength,home,nearest,color:l.color.clone()})
  }
  for(const s of [-1,1]){
    lamp(s*4.38,3.05,4.19,17,7.65,0xffac5e)
    lamp(s*5.36,2.75,-1.24,12,6.6,0xffad5e)
    lamp(s*2.36,3.12,-4.82,12,6,0xffb962)
    lamp(s*5.37,6.1,2.91,11,7.8,0xff8341)
  }
  lamp(0,5.26,-3.82,8,5.1,0xffab54)
  lamp(0,3.66,6.15,13,6.3,0xffc781)
  const amber=new T.Color(0xff7128),flame=new T.Color(0xffda98)
  const tone=(light,a,b,t)=>light.color.set(a).lerp(new T.Color(b),t)
  const fog=new T.FogExp2(0x392832,.026)
  scene.fog=fog;scene.background=new T.Color(0x385361)
  return (hour,time)=>{
    const a=(hour-6)*Math.PI/12
    const day=T.MathUtils.smoothstep(Math.sin(a),-.22,.54)
    const high=T.MathUtils.smoothstep(Math.sin(a),.16,.87)
    const dusk=Math.max(0,1-Math.abs(Math.sin(a))/.42)
    ambient.intensity=lerp(.89,1.51,day)
    tone(ambient,0x9ac8fa,0xfff8e7,day)
    ambient.groundColor.set(0xeb945b).lerp(new T.Color(0xf9c697),day)
    fill.intensity=.32+.42*day
    tone(fill,0xffbf87,0xffedd3,high)
    sun.position.set(22*Math.cos(a),4+9*high,8.6)
    sun.intensity=lerp(.99,5.32,day)
    tone(sun,0x8cc3ff,0xffb35f,day);sun.color.lerp(new T.Color(0xffffed),high)
    for(const {l,strength,home,nearest,color} of lamps){
      let output=1
      if(nearest){
        nearest.update(time)
        l.position.copy(nearest.position).sub(nearest.center).add(home)
        output=nearest.power
      }
      l.color.copy(color).lerp(output<1?amber:flame,Math.abs(output-1)*.88)
      l.intensity=strength*(1-.46*day)*output
    }
    fog.color.set(0x322132).lerp(new T.Color(0xffe2af),day*.64)
    fog.density=.0245-.008*day
    m.paper.emissive.set(0xff8020).lerp(new T.Color(0xffebaa),day)
    m.paper.emissiveIntensity=1.18+.49*day+dusk*.32
    renderer.toneMappingExposure=1.18-.19*day
    return day
  }
}
