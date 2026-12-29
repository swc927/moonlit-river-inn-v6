// A landscape composed for the moon gate. Distances, parallax and occlusion
// are in inn coordinates. The three embedded CC0 skies share the world horizon.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function scenery(T,scene,quay=false,m) {
  const group = new T.Group()
  group.name='江上明月 · cliffs, mist, water and the distant pagoda'
  scene.add(group)
  const tau=2*Math.PI, C = c=>new T.Color(c)
  let seed=4077
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  const uniforms={cover:{value:0},day:{value:1},clock:{value:0},dusk:{value:0},sunDir:{value:new T.Vector3()}}
  const noise=`
    float hash(vec2 p){
      vec3 p3 = fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      p3 += dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    float valueNoise(vec2 p){
      vec2 i=floor(p), f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    float mist(vec2 p){
      return .55*valueNoise(p)+.26*valueNoise(p*2.06)+.13*valueNoise(p*4.29)+.06*valueNoise(p*8.21);
    }
  `
  const finish=`
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  const shared=`
    uniform float day,clock,dusk,cover;
    uniform vec3 sunDir;
    varying vec3 world;
  `
  function attach(geom,mat) {
    const mesh=new T.Mesh(geom,mat)
    group.add(mesh)
    return mesh
  }
  function shader(vert,frag,extra={}) {
    return new T.ShaderMaterial({uniforms,vertexShader:shared+vert,fragmentShader:shared+noise+frag+finish,side:T.DoubleSide,fog:false,...extra})
  }
  for(const [i,key] of ['blueSky','goldSky','starSky'].entries())uniforms[key]={value:m.sky[i]}
  const skyMat=shader(`
    void main(){
      world=position;
      vec4 pos=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      gl_Position=pos.xyww;
    }`,`
    uniform sampler2D blueSky,goldSky,starSky;
    void main(){
      vec3 d=normalize(world);
      float u=atan(d.z,d.x)*.159154943+.5;
      float v=.501+.31831*asin(clamp(d.y,0.,1.));
      float wind=clock*.00043;
      vec3 noon=texture2D(blueSky,vec2(u+wind,v)).rgb*vec3(1.18,1.25,1.31);
      vec3 gold=texture2D(goldSky,vec2(u-.16+wind*.63,v)).rgb*vec3(1.36,1.02,.92);
      vec3 night=texture2D(starSky,vec2(u+.052,v)).rgb*vec3(.105,.208,.45);
      float haze=exp(-max(0.,d.y)*5.);
      vec3 col=mix(night+vec3(.004,.009,.025),noon,day);
      col=mix(col,gold,dusk*dusk*.94);
      col+=haze*mix(vec3(.015,.042,.068),vec3(.18,.19,.17),day);
      vec3 moon=normalize(vec3(.035,.239,-1.));
      float r=length(d-moon);
      float stone=mist(250.*d.xy)+.14*valueNoise(570.*d.xy);
      col+=vec3(.5,.69,1.)*(.21*exp(-r*13.)+.79*exp(-r*73.))*(1.-day);
      float disc=1.-smoothstep(.014,.0154,r);
      col=mix(col,vec3(1.38,1.54,1.76)*(.47+.89*stone),disc*(1.-day));
      // Cool, diffuse light between the eaves on wet mornings.
      float cloud=mist(5.4*d.xz/(.32+abs(d.y))+vec2(wind*4.,0.));
      vec3 diffuseSky=mix(vec3(.017,.032,.056),vec3(.51,.595,.65),day)*(.59+.72*cloud+.39*haze);
      col=mix(col,diffuseSky,cover*(.74+.26*day));
      gl_FragColor=vec4(col,1.);
    `,{depthWrite:false,side:T.BackSide})
  if(quay)skyMat.fragmentShader=skyMat.fragmentShader.replace('.035,.239,-1.', '.34,.363,-1.')
  const sky=attach(new T.SphereGeometry(1,26,16),skyMat)
  sky.frustumCulled=false
  const local=`void main(){world=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`
  const lake=shader(local,`
    void main(){
      vec3 v=normalize(world-cameraPosition);
      vec2 p=world.xz*vec2(.54,5.7);
      float n=mist(p+vec2(0.,.84*clock));
      float cut=valueNoise(p*3.2-vec2(.1*clock,.37*clock));
      vec3 ref=reflect(v,normalize(vec3(.065*(cut-.5),1.,.26*(n-.5))));
      float l=length(ref-mix(normalize(vec3(.035,.239,-1.)),sunDir,day));
      vec3 color=mix(vec3(.024,.081,.122),vec3(.106,.355,.378),day);
      color*=.74+.36*n+.24*cut;
      color+=mix(vec3(.24,.44,.59),vec3(.84,.68,.46),day)*pow(1.-abs(v.y),7.)*(.52+.32*n);
      color+=mix(vec3(.67,.83,1.),vec3(1.8,1.2,.65),day)*exp(-17.*l)*smoothstep(.25,.8,cut)*2.7;
      gl_FragColor=vec4(color,1.);
    `)
  if(!quay)attach(new T.PlaneGeometry(130,130).rotateX(-Math.PI/2).translate(0,-.56,0),lake)

  // Concentric, irregular ridge lines. Vertical rock striations and drifting
  // ribbons of cool mist pull their bases together across the intervening lake.
  const ridges=shader(`
    attribute vec3 tint;
    varying vec3 mountain;
    void main(){
      world=position; mountain=tint;
      gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
    }`,`
    varying vec3 mountain;
    void main(){
      vec2 p=vec2(world.x+world.z*.64+world.y*.091,world.y);
      float crevice=mist(p*vec2(1.44,.19));
      float leaves=mist(p*vec2(8.,13.));
      float air=clamp(mountain.x+.36*exp(-max(0.,world.y)*.4),0.,.9);
      vec3 night=mix(vec3(.006,.018,.033),vec3(.104,.219,.294),air);
      vec3 noon=mix(vec3(.018,.096,.066),vec3(.747,.947,.919),air);
      vec3 cliff=mix(night,noon,day);
      cliff+=dusk*vec3(.62,.19,.067)*air;
      cliff*=(.59+crevice*.43+leaves*.28)*mountain.y;
      float stripe=mist(p*vec2(.075,.56)+vec2(clock*.012,.0));
      float wisp=smoothstep(.42,.91,stripe)*(.19+.64*air);
      wisp*=1.-smoothstep(.28,1.1,mountain.z);
      vec3 airCol=mix(vec3(.137,.235,.314),vec3(.88,1.,.98),day)+vec3(.57,.19,.06)*dusk;
      gl_FragColor=vec4(mix(cliff,airCol,wisp),1.);
    `)
  const pos=[],tints=[],indices=[]
  function point(x,y,z,depth,light,vert){
    pos.push(x,y,z);tints.push(depth,light,vert)
    return pos.length/3-1
  }
  for(let k=0;k<4;k++){
    const count=780, radius=[21,28,43,58][k]
    for(let i=0;i<=count;i++){
      const a=tau*i/count, s=Math.sin(a), c=Math.cos(a), offset=k*2.7
      const v=offset+1.42*Math.sin(7*a+offset)+.69*Math.sin(19*a)
      const profile=Math.pow(.5+.5*Math.sin(v+11*a),.47)
      const rid=.063*Math.sin(29*a+offset)+.022*Math.sin(62*a+offset)
      const dist=radius+1.35*Math.sin(15*a+offset)+.41*Math.sin(38*a+offset)
      const gap=1-Math.exp(-Math.pow(10.6*Math.atan2(s,c),2))
      const back = k===1 ? 6.86*Math.exp(-Math.pow((a>Math.PI?a-tau:a)+.043,2)/.009):0
      const y=back+dist*((.075+.29*profile+rid)*gap*.94+(.016+k*.045)*(1-gap))+.28*rnd()
      const depth=[.018,.163,.386,.62][k]
      const x=dist*s,z=-dist*c
      const value=.86+.12*Math.sin(29*a+.63)+.10*rnd()
      for(const [f,dy,shade] of [[.935,-1.2,.84],[.97,y*.42,1.04],[.986,y*.82,.92],[1,y,1.07]]){
        const id=point(x*f,dy,z*f,depth,shade*value,dy/y)
        if(i && f!==.935)indices.push(id-5,id-1,id,id,id-4,id-5)
      }
    }
    // Sparse tapering cypress clusters along the ridge silhouette.
    const base=(count+1)*4
    const first=pos.length/3-base
    for(let i=0;i<count;i++){
      if(rnd()<.17)continue
      const j=(first+i*4+3)*3
      const [x,y,z]=pos.slice(j,j+3)
      const a=tau*i/count, c=Math.cos(a),s=Math.sin(a)
      const h=(.13+rnd()*.61)*(1+.09*k),w=h*(.16+rnd()*.19)
      const d=[.008,.109,.334,.586][k]
      const lean=(rnd()-.5)*h*.45
      const trunk=point(x-.025*c,y-.46,z-.025*s,d,.66,1)
      point(x+.025*c,y-.46,z+.025*s,d,.66,1)
      point(x+lean*c,y+h,z+lean*s,d,.66,1)
      indices.push(trunk,trunk+1,trunk+2)
      for(let j=0;j<5;j++){
        const lower=y+h*(j*.157-.037),upper=y+h*(.372+.157*j), span=w*(1-.15*j)
        const shift=lean*(j+.5)*.157
        const a=shift-span*(.51+rnd()*.7),b=shift+span*(.51+rnd()*.7)
        const id=point(x+a*c,lower-rnd()*.12,z+a*s,d,.77,1)
        point(x+shift*c,upper,z+shift*s,d,.96,1)
        point(x+b*c,lower-rnd()*.12,z+b*s,d,.76,1)
        indices.push(id,id+1,id+2)
      }
    }
  }
  // Rocky spur below the pagoda, visible from the upper gallery.
  for(let i=0;i<=88;i++) {
    const a=tau*i/88
    const c=Math.cos(a),s=Math.sin(a),irregular=.14*Math.sin(9*a)+.08*Math.cos(17*a)
    for(const [height,r] of [[-1.3,4.7],[2.1,3.51],[4.6,2.59],[6.18,2.16],[6.94,1.54],[7,.0]]){
      const t=r*(1+irregular*.57)
      const id=point(-1.28+c*t,height+irregular*.45,-28+s*t,.078,.9+irregular,height/7)
      if(i && height>-1.3)indices.push(id-7,id-1,id,id,id-6,id-7)
    }
  }
  for(let i=0;i<33;i++){
    const a=tau*i/33,c=Math.cos(a),s=Math.sin(a)
    const x=-1.28+c*2.21,z=-28+s*2.21
    const h=.78+rnd()*1.28
    for(let j=0;j<5;j++){
      const lower=5.62+h*(j*.141),upper=lower+h*.446,span=h*.17*(1-.14*j)
      const id=point(x-span,lower,z,.04,.72,.98)
      point(x,upper,z,.04,.97,.98)
      point(x+span,lower,z,.04,.68,.98)
      indices.push(id,id+1,id+2)
    }
  }
  const terrain=new T.BufferGeometry()
  terrain.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  terrain.setAttribute('tint',new T.Float32BufferAttribute(tints,3))
  terrain.setIndex(indices)
  if(quay){
    ridges.fragmentShader=ridges.fragmentShader.replace('gl_FragColor=vec4(mix(cliff,airCol,wisp),1.);',`
      vec3 fog=mix(vec3(.029,.079,.158),vec3(.71,.815,.82),day);
      vec3 slope=mix(cliff,airCol,wisp);
      float distanceToEye=length(cameraPosition-world);
      gl_FragColor=vec4(mix(slope,fog,clamp(.25+distanceToEye*.0057,.38,.973)),1.);`)
    terrain.scale(3.88,1.65,3.17)
    const peaks=attach(terrain,ridges)
    peaks.frustumCulled=false
    return (timeSeconds,daylight,hour,cover=0)=>{
      uniforms.cover.value=cover
      uniforms.day.value=daylight;uniforms.clock.value=timeSeconds
      uniforms.dusk.value=4*daylight*(1-daylight)
      const a=(hour-6)*Math.PI/12
      uniforms.sunDir.value.set(Math.cos(a),Math.sin(a),-.53).normalize()
    }
  }
  attach(terrain,ridges)

  // Five octagonal storeys, bronze finial and raised corners. Warm windows
  // are independent of the lantern lights and fade gently in sunlight.
  const stone=new T.MeshBasicMaterial({fog:false,side:T.DoubleSide})
  const eave=stone.clone(),light=stone.clone(),gold=stone.clone()
  const batches=new Map()
  function piece(mat,geo,x,y,z) {
    if(!batches.has(mat))batches.set(mat,[])
    batches.get(mat).push(geo.translate(x-1.28,y,z-28))
  }
  const ring=(mat,y,r,rt,h,n=8)=>piece(mat,new T.CylinderGeometry(rt,r,h,n),0,y,0)
  ring(stone,6.72,1.28,1.14,1.18)
  for(let level=0;level<5;level++) {
    const y=7.25+level*.748,scale=1-level*.082
    ring(stone,y,.88*scale,.88*scale,.13)
    ring(gold,y+.057,.87*scale,.87*scale,.028)
    ring(light,y+.256,.63*scale,.63*scale,.39)
    ring(stone,y+.348,.652*scale,.652*scale,.027)
    ring(stone,y+.46,.74*scale,.69*scale,.112)
    for(let i=0;i<8;i++){
      const a=tau*i/8,s=Math.sin(a),c=Math.cos(a)
      piece(stone,new T.CylinderGeometry(.058,.058,.46,5),.641*scale*s,y+.25,.641*scale*c)
      piece(stone,new T.CylinderGeometry(.017,.017,.44,4),.596*scale*Math.sin(a+tau/16),y+.25,.596*scale*Math.cos(a+tau/16))
      piece(gold,new T.SphereGeometry(.035,6,4),1.04*scale*s,y+.581,1.04*scale*c)
    }
    for(const [mat,lower,upper,lift,h] of [[eave,1.084,.684,0,.128],[eave,.688,.362,.127,.218],[gold,1.092,1.092,.005,.025]]){
      const roof=new T.CylinderGeometry(upper*scale,lower*scale,h,32,1,true)
      const p=roof.attributes.position
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i),a=Math.atan2(x,z)
        const corner=Math.pow(.5+.5*Math.cos(a*8),2.4)
        const rise=.148*corner*Math.max(0,(Math.hypot(x,z)/scale-.68)/.4)
        p.setXYZ(i,x*(.918+.082*corner),p.getY(i)+rise,z*(.918+.082*corner))
      }
      piece(mat,roof,0,y+.491+lift+h*.5,0)
    }
  }
  ring(eave,11.155,.35,.07,.35)
  ring(gold,11.57,.048,.006,.63)
  for(let i=0;i<4;i++)ring(gold,11.3+.098*i,.125-i*.019,.10-i*.019,.062)
  for(const [mat,geos] of batches)attach(mergeGeometries(geos),mat)
  const colors=[
    [stone,C(0x202c39),C(0x56443d)],
    [eave,C(0x121d2e),C(0x32504f)],
    [light,C(0xffa139).multiplyScalar(2),C(0xffd590)],
    [gold,C(0xffaa46).multiplyScalar(1.8),C(0xc38a3a)]
  ]
  return (timeSeconds,daylight,hour)=>{
    uniforms.day.value=daylight
    uniforms.clock.value=timeSeconds
    uniforms.dusk.value=Math.max(0,4*daylight*(1-daylight))
    const a=((hour??12)-6)/12*Math.PI
    uniforms.sunDir.value.set(Math.cos(a),Math.sin(a),-.47).normalize()
    for(const [mat,dark,bright] of colors)mat.color.copy(dark).lerp(bright,daylight)
  }
}
