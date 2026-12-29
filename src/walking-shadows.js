// A single draw per occupied floor, independent of the cached sun shadow map.
// Project articulated joints, then union the softened silhouettes in the shader:
// arms, robe and legs can cross without the overlap turning into a black patch.
import {footZ,topZ,stairX,tread,rise,steps,halfWidth,sideX,frontZ,floorY} from './path.js'
import {arch,bridgeEnd} from './passage.js'
const {max,min,abs,cos,hypot}=Math
const groups=new WeakMap()
export function shadowPeople(parent,people){
  if(!groups.has(parent))groups.set(parent,[])
  groups.get(parent).push(...people)
}

const vary=`
varying vec2 p;
varying vec4 L,R,K,B,A,H,U,D,E,S;
`
const vertexShader=vary+`
attribute vec4 rect,deck,bootL,bootR,knees,bodyLine,sleeves,skull,canopy,base,elbows,slant;
void main(){
  p=mix(rect.xy,rect.zw,uv);
  float h=mix(deck.x,deck.y,uv.y);
  L=bootL;R=bootR;K=knees;B=bodyLine;A=sleeves;H=skull;U=canopy;D=base;
  E=elbows;S=slant;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,h,p.y,1.);
}`
const fragmentShader=vary+`
float limb(vec2 a,vec2 b,float ra,float rb){
  vec2 d=b-a;
  float t=clamp(dot(p-a,d)/max(dot(d,d),.00001),0.,1.);
  return length(p-a-t*d)-mix(ra,rb,t);
}
float foot(vec4 f){
  vec2 q=p-f.xy;
  vec2 u=vec2(sin(f.w),cos(f.w));
  vec2 d=vec2(dot(q,vec2(u.y,-u.x)),dot(q,u));
  vec2 r=vec2(.068,.149)*D.z;
  float h=f.z;
  float hard=length(d/(r+h*.23));
  float soft=length(d/(r*1.7+h*.65));
  return (.65*(1.-smoothstep(.35,1.34,hard))+.2*exp(-soft*soft))*exp(-h*12.);
}
void main(){
  float s=D.z;
  float shoe=max(foot(L),foot(R));
  float ao=length((p-D.xy)/s);
  float ambient=.35*exp(-ao*ao*8.);
  float legs=min(limb(L.xy+L.z*S.xy,K.xy,.053*s,.127*s),limb(R.xy+R.z*S.xy,K.zw,.053*s,.127*s));
  float edge=min(limb(K.xy,B.xy,.138*s,.184*s),limb(K.zw,B.xy,.138*s,.184*s));
  edge=min(edge,limb(K.xy,K.zw,.121*s,.121*s));
  edge=min(edge,limb(B.xy,B.zw,.179*s,.222*s));
  edge=min(edge,min(limb(B.zw,E.xy,.162*s,.101*s),limb(B.zw,E.zw,.162*s,.101*s)));
  edge=min(edge,min(limb(E.xy,A.xy,.101*s,.053*s),limb(E.zw,A.zw,.101*s,.053*s)));
  edge=min(edge,limb(B.zw,H.xy,.091*s,.103*s));
  edge=min(edge,length(p-H.xy)-H.z);
  float blur=D.w;
  float penumbra=1.-smoothstep(-blur,blur*1.33,edge);
  float umbra=1.-smoothstep(-.052,.077,legs);
  float paper=0.;
  if(U.z>0.){
    // Tilted paper projects to an ellipse. Keep the bamboo staff much thinner.
    vec2 q=p-U.xy;
    vec2 radial=q-S.xy*dot(q,S.zw)/max(.62,1.+dot(S.xy,S.zw));
    paper=1.-smoothstep(U.z-.15,U.z+.19,length(radial));
    paper=max(paper,.51*(1.-smoothstep(0.,.064,limb(A.zw,U.xy,.009,.009))));
  }
  float projected=max(max(penumbra,umbra),paper*U.w)*H.w;
  float opacity=1.-(1.-projected)*(1.-ambient)*(1.-shoe);
  if(opacity<.006)discard;
  gl_FragColor=vec4(0.,0.,0.,min(.92,opacity*1.16));
}`

function batch(T,parent,out,boat=false){
  const g=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(1,1)
  g.setAttribute('position',quad.attributes.position)
  g.setAttribute('uv',quad.attributes.uv);g.setIndex(quad.index)
  const entries='rect deck bootL bootR knees bodyLine sleeves skull canopy base elbows slant'.split(' ')
  const attrs=entries.map(name=>{
    const a=new T.InstancedBufferAttribute(new Float32Array((boat?42:256)*4),4)
    a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a)
    return a
  })
  const mesh=new T.Mesh(g,new T.ShaderMaterial({vertexShader,fragmentShader,transparent:true,
    depthWrite:false,side:T.DoubleSide,forceSinglePass:true,toneMapped:false}))
  mesh.name='Moving silhouettes and sole contact'
  mesh.renderOrder=3;mesh.frustumCulled=false;parent.add(mesh)
  const lights=parent.children.filter(o=>o.isPointLight)
  const sun=parent.children.find(o=>o.isDirectionalLight&&o.castShadow)
  const inv=new T.Matrix4(),v=()=>new T.Vector3()
  const L=v(),R=v(),kl=v(),kr=v(),hip=v(),chest=v(),a=v(),b=v(),head=v(),umbrella=v()
  const data=Array.from({length:10},()=>new T.Vector4())
  const elbow=v(),up=v()
  let count=0
  function rect(x0,z0,x1,z1,y0,y1=y0){
    if(x0>=x1||z0>=z1)return
    attrs[0].setXYZW(count,x0,z0,x1,z1)
    attrs[1].setXY(count,y0,y1)
    for(let i=0;i<data.length;i++){
      const q=data[i];attrs[i+2].setXYZW(count,q.x,q.y,q.z,q.w)
    }
    count++
  }
  function sample(dst,node,y=0,z=0){
    dst.set(0,y,z).applyMatrix4(node.matrixWorld)
    if(boat)dst.applyMatrix4(inv)
  }
  function actor(p,day,angle){
    const {legs,arms,size,player,body}=p
    const {x,y,z}=p
    const gallery=!out&&y>floorY-.05
    const stepsHere=!out&&abs(abs(x)-stairX)<halfWidth+.3&&z>topZ-1.45&&z<footZ+1.4
    const bridge=out&&!boat&&abs(x)<1.94&&abs(z)<bridgeEnd+1.6
    const slope=bridge&&abs(z)<bridgeEnd?-2*1.36*z/bridgeEnd**2:
      stepsHere&&z<=footZ&&z>=topZ?-rise/tread:0
    // Blend the incident directions, so walking between lanterns has no snap.
    const daylight=boat?.14:out?day:day*.39
    const sunX=sun?(sun.target.position.x-sun.position.x)/sun.position.y:-cos(angle)
    const sunZ=sun?(sun.target.position.z-sun.position.z)/sun.position.y:-.44
    const sunlight=.106+daylight*(out?1.73:.68)
    let dx=slot(sunX)*sunlight,dz=slot(sunZ)*sunlight,sum=sunlight
    for(const l of lights){
      const ax=x-l.position.x,az=z-l.position.z,h=l.position.y-y
      if(h<.5||!l.intensity)continue
      const d2=ax*ax+az*az+(h-.55)**2
      const w=l.intensity*max(0,1-d2/((l.distance||7)**2))**2/(d2+.42)*(1-.78*daylight)
      dx+=w*slot(ax/h);dz+=w*slot(az/h);sum+=w
    }
    const scale=1/max(sum+slope*dz,hypot(dx,dz)/(boat?.36:out?1.34:.92),sum*.46)
    dx*=scale;dz*=scale
    const project=q=>{
      const h=max(0,q.y-y-slope*(q.z-z))
      q.x+=h*dx;q.z+=h*dz
    }
    for(let j=0;j<2;j++){
      const leg=legs[j],shoe=j?R:L,knee=j?kr:kl
      sample(shoe,leg.foot,player?-.095:-.065,-.059)
      const floor=stepsHere?min(steps,max(0,Math.ceil((footZ-shoe.z)/tread)))*rise:
        bridge?arch(shoe.z):y
      const height=max(0,shoe.y-floor-.008)
      data[j].set(shoe.x,shoe.z,height,p.yaw+(j?-.077:.077))
      sample(knee,leg.foot.parent);project(knee)
      const hand=j?b:a
      if(arms)sample(hand,arms[j].elbow,-.302)
      else sample(hand,p.chest,.016,-.16)
      project(hand)
      if(arms)sample(elbow,arms[j].elbow)
      else sample(elbow,p.chest,.097)
      project(elbow)
      data[8].setComponent(j*2,elbow.x).setComponent(j*2+1,elbow.z)
    }
    sample(hip,body,.868);sample(chest,p.chest,.361);sample(head,p.head,.114)
    project(hip);project(chest);project(head)
    data[2].set(kl.x,kl.z,kr.x,kr.z)
    data[3].set(hip.x,hip.z,chest.x,chest.z)
    data[4].set(a.x,a.z,b.x,b.z)
    const shade=boat?.29:out?.405+.12*day:.53-.055*day
    data[5].set(head.x,head.z,(player&&p.hat?.visible?.294:.126)*size,shade)
    const cover=p.canopy&&p.wet
    if(cover){
      sample(umbrella,p.canopy,player?1.03:.951);project(umbrella)
      data[6].set(umbrella.x,umbrella.z,(player?.693:.617)*size,.79)
      up.set(0,1,0).transformDirection(p.canopy.matrixWorld)
      data[9].set(dx,dz,-up.x,-up.z)
    }else data[6].set(0,0,0,0)
    if(!cover)data[9].set(dx,dz,0,0)
    data[7].set(.56*x+.22*(L.x+R.x),.56*z+.22*(L.z+R.z),size,out?.136-.052*day:.134)
    const pad=1.24
    const x0=min(x-.72,head.x-.54,cover?umbrella.x-pad:x,a.x-.29,b.x-.29)
    const x1=max(x+.72,head.x+.54,cover?umbrella.x+pad:x,a.x+.29,b.x+.29)
    const z0=min(z-.8,head.z-.54,cover?umbrella.z-pad:z,a.z-.29,b.z-.29)
    const z1=max(z+.8,head.z+.54,cover?umbrella.z+pad:z,a.z+.29,b.z+.29)
    if(boat){
      for(let i=-9;i<10;i++){
        const px=i*.157,py=.275+.255*(abs(px)/2.615)**4.3
        const w=.668*(1-.904*(abs(px)/2.615)**2.63)
        rect(max(x0,px-.0785),max(z0,-w),min(x1,px+.0785),min(z1,w),py)
      }
    }else if(bridge){
      // Match the 46 voussoirs, including the two flat abutments.
      for(let j=0;j<46;j++){
        const u=j*bridgeEnd/23-bridgeEnd,v=u+bridgeEnd/23
        if(u>=z1||v<=z0)continue
        rect(max(x0,-1.94),u,min(x1,1.94),v,arch(u)+.006,arch(v)+.006)
      }
      rect(x0,z0,x1,min(z1,-bridgeEnd),.008)
      rect(x0,max(z0,bridgeEnd),x1,z1,.008)
    }else if(stepsHere){
      for(let j=0;j<steps;j++){
        const xc=Math.sign(x)*stairX,u=footZ-j*tread+.031
        rect(max(x0,xc-halfWidth),max(z0,u-tread),min(x1,xc+halfWidth),min(z1,u),(j+1)*rise+.005)
      }
      rect(x0,max(z0,footZ+.031),x1,z1,.008)
      rect(x0,z0,x1,min(z1,topZ+.031),floorY+.008)
    }else if(gallery){
      rect(x0,z0,x1,min(z1,topZ),floorY+.006)
      rect(x0,max(z0,frontZ),x1,z1,floorY+.006)
      rect(x>0?max(sideX,x0):x0,max(topZ,z0),x>0?x1:min(-sideX,x1),min(frontZ,z1),floorY+.006)
    }else if(out){
      rect(x0,z>0?max(4.601,z0):z0,x1,z<0?min(-4.601,z1):z1,abs(z)>10.3?.016:.007)
    }else rect(x0,z0,x1,z1,.008)
  }
  function slot(n){return min(1.53,max(-1.53,n))}
  return (day,angle,player)=>{
    count=0
    if(boat){parent.updateWorldMatrix(true,false);inv.copy(parent.matrixWorld).invert()}
    for(const p of groups.get(parent)||[]){
      p.body.updateWorldMatrix(true,true)
      actor(p,day,angle)
    }
    if(player)actor(player,day,angle)
    g.instanceCount=count;mesh.visible=count>0
    for(const a of attrs){
      a.clearUpdateRanges();a.addUpdateRange(0,count*4);a.needsUpdate=true
    }
  }
}

export function walkingShadows(T,hall,quay,traveller){
  const inside=batch(T,hall,false),outside=batch(T,quay,true)
  const boat=quay.children.find(c=>groups.get(c)?.some(p=>p.oarsman))
  const aboard=boat&&batch(T,boat,true,true)
  const {root,head}=traveller,chest=head.parent,body=chest.parent
  const legs=['Boot L','Boot R'].map(name=>({foot:root.getObjectByName(name)}))
  const arms=chest.children.filter(n=>n.isGroup&&Math.abs(n.position.x)===.192)
    .map(n=>({elbow:n.children.find(o=>o.isGroup)}))
  const player={player:true,size:1,body,head,chest,legs,arms:arms.length===2?arms:null,
    hat:root.getObjectByName('Bamboo hat'),canopy:root.getObjectByName('Carried plum-blossom parasol')}
  const local=new T.Vector3()
  return (out,day,hour,riding,sit,wet)=>{
    root.updateWorldMatrix(true,true)
    const angle=(hour-6)*Math.PI/12
    const ridingBoat=out&&riding&&aboard
    if(ridingBoat)boat.worldToLocal(local.copy(root.position))
    const deck=ridingBoat&&abs(local.z)<.71&&abs(local.x)<1
    const pos=deck?local:root.position
    player.x=pos.x;player.y=deck?.265:pos.y;player.z=pos.z;player.yaw=root.rotation.y+(deck?boat.rotation.y:0)
    player.wet=wet;player.seated=!!sit
    const visible=root.visible?player:null
    inside(day,angle,out?null:visible)
    outside(day,angle,out&&!riding?visible:null)
    if(aboard)aboard(day,angle,deck?visible:null)
  }
}
