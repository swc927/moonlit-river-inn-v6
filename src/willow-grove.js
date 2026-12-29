// Riverside Salix. The branches and leaf cards are batched by shoreline so
// unseen banks can be culled together. All dimensions are in world metres.
import * as T from 'three'
import {paint,tau} from './materials.js'

const {sin,cos,abs,min,max,sqrt}=Math
const vec=(...xyz)=>new T.Vector3(...xyz)
const offset=(from,a,r,h)=>vec(from.x+sin(a)*r,from.y+h,from.z+cos(a)*r)
function generator(seed){
  return ()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
}

// Deep fissures and thinner broken edges follow individual growth ridges.
// Draw each mark through the tile seams, including the little lichen islands.
function barkTexture(){
  const random=generator(835121)
  const color=paint(512,1024,(c,w,h)=>{
    c.fillStyle='#75624d';c.fillRect(0,0,w,h)
    for(let j=0;j<2700;j++){
      const x=random()*w,y=random()*h,length=7+random()**2*181
      const width=.55+random()**2*(j<400?13:4)
      const grain=q=>7*sin(q*.031+x*.087)+3*cos(q*.069-x*.047)+1.63*sin(q*.142+x)
      c.beginPath()
      const shape=[]
      for(let k=0;k<=10;k++)shape.push([x+grain(y+length*k*.1)+2*random(),y+length*k*.1,width*sin(k*Math.PI/10)*(.35+.65*random())])
      for(const dx of [0,x<24?w:x>w-24?-w:0])for(const dy of [0,y+length>h?-h:0]){
        c.moveTo(x+dx+grain(y),y+dy)
        for(const [u,v,r] of shape)c.lineTo(u+dx-r,v+dy)
        for(let k=10;k>=0;k--){const [u,v,r]=shape[k];c.lineTo(u+dx+r,v+dy)}
      }
      c.fillStyle=j%3?(j%2?'#2f271c84':'#201c1873'):'#e0c99f8b';c.fill()
      if(j<400){c.strokeStyle='#30281968';c.lineWidth=.92;c.stroke()}
    }
    for(let i=0;i<24000;i++){
      c.fillStyle=i%2?'#cdb59452':'#26181055';c.fillRect(random()*w,random()*h,1,1+random()*4)
    }
    for(let i=0;i<53;i++){
      const x=18+random()*(w-36),y=16+random()*(h-32)
      for(let j=0;j<27;j++){
        const a=random()*tau,r=random()*13
        c.fillStyle=['#7c874930','#98956183','#bec28d68'][j%3]
        c.beginPath();c.arc(x+.68*r*cos(a),y+r*sin(a),.3+random()*2.8,0,tau);c.fill()
      }
    }
  })
  color.wrapS=color.wrapT=T.RepeatWrapping
  return color
}

// Top tiles are long hanging switches. The lower tiles hold radial sprays
// for branch tips. Each lanceolate blade has a curved midrib and two faces.
function paintedLeaflets(){
  const random=generator(9187)
  return paint(2048,2048,c=>{
    function blade(x,y,a,l,w){
      c.save();c.translate(x,y);c.rotate(a)
      const bend=(random()-.5)*w*2.13
      const shade=29+random()*24,yellow=random()<.071,hue=yellow?54+8*random():80+random()*22
      const side=(s,light)=>{
        c.beginPath();c.moveTo(0,0)
        c.bezierCurveTo(s*w,.26*l,bend+s*w*.54,.77*l,bend,l)
        c.bezierCurveTo(bend,.75*l,0,.27*l,0,0)
        c.fillStyle='hsl('+hue+', '+(38+random()*24)+'%, '+(shade+light)+'%)';c.fill()
      }
      side(-1,5);side(1,-4)
      c.lineWidth=max(.6,w*.052);c.strokeStyle='#f2f2ad83'
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(0,.25*l,bend,.75*l,bend,l*.91);c.stroke()
      c.restore()
    }
    function stem(x,y,dx,dy,curve,n,bushy){
      const len=Math.hypot(dx,dy)
      const point=t=>[x+t*dx+curve*sin(t*Math.PI),y+t*dy+.088*len*t*(t-1)]
      c.beginPath();c.moveTo(x,y)
      for(let k=1;k<=22;k++)c.lineTo(...point(k/22))
      c.lineWidth=bushy?4.4:3.4;c.strokeStyle='#867637';c.stroke()
      c.lineWidth=1.1;c.strokeStyle='#d2c65d';c.stroke()
      for(let j=0;j<n;j++){
        const t=(j+.84*random())/n,side=j%2?1:-1,[px,py]=point(t)
        const a=-Math.atan2(dx+curve*Math.PI*cos(t*Math.PI),dy)
        const l=(bushy?64:73)*(1+random()*.78)*(.72+.28*sin(t*2.64))
        blade(px,py,.72*a+side*(.21+random()*(bushy?.93:.68)),l,l*(.129+random()*.11))
      }
    }
    for(let i=0;i<8;i++){
      c.save();c.translate(i%4*512,i>3?1280:0)
      c.beginPath();c.rect(8,8,496,i>3?752:1264);c.clip()
      if(i<4){
        stem(256,8,random()*75-38,1145,random()*126-63,35,false)
        for(const s of [-1,1])stem(256,12,s*(76+random()*69),660+random()*381,s*(28+random()*28),22,false)
        if(i%2)stem(256,10,random()*80-40,906,-55,25,false)
      }else{
        for(let j=0;j<7;j++){
          const side=(j-3)/3
          stem(256,8,154*side,619-(abs(side)*204+random()*129),side*52,15,true)
        }
      }
      c.restore()
    }
  })
}

function leavesMaterial(clock,wind,winter,glow){
  const map=paintedLeaflets()
  const m=new T.MeshStandardMaterial({map,alphaTest:.265,side:T.DoubleSide,vertexColors:true,
    roughness:.84,emissive:0x071304,emissiveIntensity:.045})
  const depth=new T.MeshDepthMaterial({map,alphaTest:.31,side:T.DoubleSide,depthPacking:T.RGBADepthPacking})
  // Root vertices have zero weight. Neighbours share the long wave while
  // the shorter one lifts the ends of individual sprays.
  function sway(shader){
    Object.assign(shader.uniforms,{willowClock:clock,windScale:wind})
    shader.vertexShader=`
      uniform float willowClock,windScale;
      attribute vec2 flex;
      varying float leafTip;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float beat=willowClock*.93+position.x*.72-position.z*.31;
      float gust=sin(beat)+.43*sin(1.61*beat+position.y*.51);
      float flutter=sin(willowClock*2.76+flex.y+position.y*1.64);
      float travel=flex.x*windScale;
      transformed+=travel*vec3(.101*gust+.016*flutter,.008*flutter+.018*gust*gust,.059*sin(beat*1.17)+.025*flutter);
      leafTip=flex.x;
    `)
  }
  depth.onBeforeCompile=sway
  m.onBeforeCompile=shader=>{
    sway(shader)
    Object.assign(shader.uniforms,{snowOnBuds:winter,throughLight:glow})
    shader.fragmentShader=`
      varying float leafTip;
      uniform float snowOnBuds,throughLight;
    `+shader.fragmentShader.replace('#include <alphatest_fragment>',`
      float eyeDist=length(vViewPosition);
      diffuseColor.a*=smoothstep(.81,1.96,eyeDist);
      if(diffuseColor.a<alphaTest*(1.-.62*smoothstep(8.,35.,eyeDist)))discard;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.63,.755,.807),snowOnBuds*(.72-.51*clamp(leafTip,0.,1.)));
    `).replace('#include <normal_fragment_begin>',`
      #include <normal_fragment_begin>
      normal*=faceDirection;
    `).replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      totalEmissiveRadiance+=throughLight*diffuseColor.rgb;
    `)
  }
  return [m,depth]
}

function geometry(){
  const pos=[],normal=[],uv=[],tint=[],wind=[],index=[]
  return {
    vertex(p,n,u,v,color,flex,phase){
      const i=pos.length/3
      pos.push(p.x,p.y,p.z);normal.push(n.x,n.y,n.z)
      uv.push(u,v);tint.push(color.r,color.g,color.b)
      if(flex!==undefined)wind.push(flex,phase)
      return i
    },
    join(i,n){index.push(i-n-1,i-n,i,i-n-1,i,i-1)},
    mesh(scene,material,name){
      const g=new T.BufferGeometry()
      for(const [label,array,n] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['color',tint,3],['flex',wind,2]]){
        if(array.length)g.setAttribute(label,new T.Float32BufferAttribute(array,n))
      }
      g.setIndex(index);g.computeBoundingSphere();g.boundingSphere.radius+=.36
      const object=new T.Mesh(g,material)
      object.name=name;object.castShadow=object.receiveShadow=true
      scene.add(object);return object
    }
  }
}

export function willowGrove(scene){
  const random=generator(31897)
  const clock={value:0},wind={value:1},winter={value:0},glow={value:.19}
  const bark=barkTexture()
  const wood=new T.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.019,roughness:.93,vertexColors:true})
  const [leaf,depth]=leavesMaterial(clock,wind,winter,glow)
  const sectors=new Map()
  const up=vec(0,1,0),side=vec(1,0,0)
  const stemShade=new T.Color(),leafShade=new T.Color()
  function tree(x,z,size,facing,shore='village'){
    const near=shore==='village'
    if(!sectors.has(shore))sectors.set(shore,[geometry(),geometry()])
    const [timber,green]=sectors.get(shore)
    const seed=random()*tau
    const dye=new T.Color().setHSL(.196+.092*random(),.38,.695+.167*random())
    const aspect=.89+.24*random()
    const topColor=.88+random()*.26
    const basis=vec(),cross=vec(),radial=vec(),surface=vec(),tangent=vec()
    function branch(points,base,tip,n,steps,ridges=false){
      const curve=new T.CatmullRomCurve3(points)
      const origin=random(),twist=random()*.34
      let length=0
      const prev=vec()
      for(let j=0;j<=steps;j++){
        const t=j/steps,center=curve.getPoint(t)
        if(j)length+=prev.distanceTo(center)
        prev.copy(center);curve.getTangent(t,tangent)
        if(!j)basis.copy(abs(tangent.x)>.89?up:side)
        basis.addScaledVector(tangent,-basis.dot(tangent)).normalize()
        cross.crossVectors(tangent,basis)
        const r=(tip+(base-tip)*(1-t)**1.18)*size*(ridges?1+.43*Math.exp(-t*16):1)
        for(let k=0;k<=n;k++){
          const a=k*tau/n
          const ridge=sin(a*5+seed+t*6)*.069+cos(a*3-t*4)*.094
          radial.copy(basis).multiplyScalar(cos(a)).addScaledVector(cross,sin(a))
          surface.copy(center).addScaledVector(radial,r*(1+ridge))
          const moss=max(0,1-surface.y/.627)
          stemShade.setRGB(1-moss*.56,1-moss*.17,1-moss*.54).multiplyScalar(.91+ridge*1.34+random()*.107)
          const i=timber.vertex(surface,radial,k/n+twist*t,origin+length/(size*1.915),stemShade)
          if(j&&k)timber.join(i,n+1)
        }
      }
      return curve
    }
    function spray(anchor,a,height,w,spread,youth){
      const cap=spread>0,steps=near?(cap?3:5):3
      const tile=(cap?4:0)+Math.floor(random()*4)
      const lean=(random()-.5)*.39,twist=random()-.5,phase=random()*tau
      const bearing=a+tau*random()*.17
      const bright=(.66+.39*random())*topColor
      const hue=youth?new T.Color(0xffed96):dye
      for(let j=0;j<=steps;j++){
        const t=j/steps
        const r=cap?sin(t*1.49)*spread:height*(.082*sin(t*4.11)+t*lean)
        const y=cap?height*(1.17*sin(t*2.23)-1.29*t*t+lean*3.22*t):(-height*t)
        const angle=(cap?a:bearing)+twist*t
        const center=offset(anchor,a,r,y)
        const width=w*(.69+.31*sin(Math.PI*t))
        for(const s of [-1,1]){
          const point=offset(center,angle+Math.PI/2,width*s*.5,(cap?.193:.038)*s*sin(t*3+phase)*t)
          const normal=vec(.55*sin(a)-.24*s*cos(angle),cap?.886:.42,.55*cos(a)+.24*s*sin(angle)).normalize()
          leafShade.copy(hue).multiplyScalar((.79+.26*t+random()*.061)*bright)
          const u0=tile%4*512+(s<0?4:508),v=(cap?1284:4)+t*(cap?760:1272)
          const i=green.vertex(point,normal,u0/2048,1-v/2048,leafShade,(cap?.48:1)*t*t*size,phase)
          if(j&&s===1)green.join(i,2)
        }
      }
    }
    const root=vec(x,-.075,z)
    const hip=offset(root,facing-.58,.207*size,1.252*size)
    const fork=offset(hip,facing+.54,.358*size,.71*size)
    const trunk=branch([root,offset(root,facing,.054,.48*size),hip,fork,
      offset(fork,facing+1.76,.274*size,.645*size),
      offset(fork,facing+1.29,.382*size,1.419*size)],.294,.067,near?16:10,near?15:10,true)
    for(let j=0;j<(near?7:4);j++){
      const a=seed+j*2.399,knot=trunk.getPoint(.067+random()*.079)
      const end=offset(root,a,(.48+.294*random())*size,.015)
      if(!near)end.z=min(.18,max(-.18,end.z-z))+z
      branch([knot,offset(root,a,.268*size,.194*size),end],.129,.015,near?7:5,3)
    }
    // Fill out the central crown with fresh shoots rising from the forks.
    for(let k=0;k<15;k++){
      const a=k*2.39+seed,origin=trunk.getPoint(.71+.29*(k/15))
      spray(origin,a,size*(.51+.341*random()),1.21*size,(.88+.413*random())*size,k%6===0)
    }
    const count=near?8:7
    for(let j=0;j<count;j++){
      const a=j*2.39996+seed+.367*random()
      const h=(j+.64*random())/count
      const start=trunk.getPoint(.40+.59*h)
      const reach=size*aspect*(1.415+.748*random())*(1.18-.386*h)
      const high=(.76+random()*.884)*size
      const shoulder=offset(start,a-.28,reach*.254,high*.599)
      const distal=offset(start,a+.035,reach*.68,high)
      const tip=offset(start,a,reach,high-(.095+random()*.45)*size)
      const bow=branch([start,shoulder,distal,tip],.123-h*.041,.012,near?8:6,near?7:5)
      for(let n=0;n<3;n++){
        const d=a+(.81+random()*.58)*(n%2?1:-1)
        spray(bow.getPoint(.31+n*.231),d,.583*size,1.04*size,.826*size,false)
      }
      for(let j=0;j<(near?4:3);j++){
        const origin=bow.getPoint(.34+.201*j)
        const d=a+(j%2?1:-1)*(.41+random()*.982)
        const span=(.561+random()*.537)*size
        const knuckle=offset(origin,d-.187,span*.491,(.24+random()*.441)*size)
        const end=offset(origin,d,span,(random()*.279-.123)*size)
        const twig=branch([origin,knuckle,end],.041,.006,near?5:4,4)
        for(let k=0;k<(near?5:4);k++){
          const origin=twig.getPoint(.06+.226*k)
          spray(origin,d+(k%2?1:-1)*(.44+random()*.874),size*(.328+.38*random()),(.83+.413*random())*size,
            size*(.521+.501*random()),random()<.088)
        }
        for(let k=0;k<(near?5:4);k++){
          const anchor=twig.getPoint(k===0?1:random()*.88+.01)
          const overWalk=near&&abs(anchor.z)>5.24&&abs(anchor.x)<15.5
          const clearance=overWalk?2.52:(near?1.02:.66)
          const len=min(anchor.y-clearance,(.835+random()*1.915)*size)
          if(len>.42)spray(anchor,d+(random()-.5)*3.06,len,(.53+.39*random())*size,0,random()<.077)
        }
      }
    }
  }
  function finish(){
    for(const [bank,[trunk,foliage]] of sectors){
      trunk.mesh(scene,wood,'Willow bark · '+bank)
      const leaves=foliage.mesh(scene,leaf,'Willow fronds · '+bank)
      leaves.customDepthMaterial=depth
    }
    return (day,time,weather)=>{
      if(Number.isFinite(time))clock.value=time
      wind.value=weather==='rain'?1.18:weather==='snow'?.76:.86
      winter.value=weather==='snow'?1:0
      glow.value=.116+.132*day
    }
  }
  return {tree,finish}
}
