// Original portrait atlas. A row describes the centre, eye line, half the
// pupil distance, nostrils, lips, chin and hairline in the 1254px source.
// Positions are modelled in millimetres about a neck pivot, facing -Z.
const faces=[
  [220,167,42,233,269,326,75,.98,0xce9270],
  [630,164,45,229,265,324,58,1.041,0xc58863],
  [1055,160,42,222,265,332,54,1.012,0xb47752],
  [220,600,42,665,699,757,497,.944,0xdda584],
  [632,584,43,644,680,747,481,1.041,0xcf9472],
  [1055,581,41,643,680,746,477,.99,0xc18c6b],
  [220,996,43,1051,1089,1153,899,1.083,0xb97b5a],
  [637,1012,42,1079,1114,1173,906,.947,0xd99f7a],
  [1058,1001,43,1070,1111,1170,887,.956,0xc28561]
]
const {sin,cos,exp,abs,PI,max,min}=Math
const sat=x=>min(1,max(0,x))
const smooth=(a,b,v)=>{let t=sat((v-a)/(b-a));return t*t*(3-2*t)}
const bell=(x,y=0)=>exp(-x*x-y*y)
const mix=(a,b,k)=>a+(b-a)*k
const cache=new WeakMap()
export function likeness(p,merchant){
  if(p.oarsman)return 2
  if(merchant){
    if(p.id===3)return p.z< -10?8:1
    if(p.id===11)return p.z< -12?1:2
    return ({6:3,7:2,8:7,9:6,10:4,12:8,13:4,14:0})[p.id]??1
  }
  if(p.host)return p.id===0?7:0
  return p.id%2?[8,1,0,2,6][(p.id>>1)%5]:[3,4,7,5][(p.id>>1)%4]
}
export const complexion=i=>faces[i][8]
function model(T,index){
  const [cx,eye,sep,nose,lip,chin,brow,width,tint]=faces[index]
  const side=new T.Color(tint).multiplyScalar(.91)
  const ash=(index===2||index===5)
  const hair=new T.Color(ash?0x59514c:0x211a19)
  const pos=[],uv=[],colors=[],mask=[],idx=[],speech=[],lid=[]
  function vert(x,y,z,u,v,weight,color,jaw=0,close=0){
    pos.push(x*.001,y*.001,z*.001)
    colors.push(color.r,color.g,color.b);mask.push(weight)
    uv.push(u/1254,1-v/1254)
    speech.push(0,-.0068*jaw,.0016*jaw)
    lid.push(0,close*.001,0)
    return pos.length/3-1
  }
  // Cranial profile. Cross sections follow the jaw, cheekbone, forehead,
  // ears and back of the skull. The lower jaw turns back under the ear.
  const rings=[
    [5,14,-61,-31],[7,24,-73,-16],[11,34,-79,0],[18,41,-82,21],
    [28,48,-81,34],[36,54,-83,48],[42,57,-85,56],[46,59,-86,61],
    [49,60,-86,64],[52,61,-86,66],[52,61,-86,66],[55,62,-86,68],
    [59,63,-86,71],[65,65,-85,79],[70,66,-84,83],[74,67,-84,86],
    [78,68,-84,89],[82,69,-85,92],[86,70,-85,95],[91,71,-85,97],
    [97,72,-85,100],[102,73,-85,102],[107,74,-84,104],[111,75,-84,105],
    [116,75,-85,107],[121,75,-85,108],[126,75,-86,109],[132,76,-87,110],
    [138,76,-87,111],[145,77,-87,111],[155,78,-86,110],[166,79,-84,107],
    [177,79,-80,102],[188,76,-74,96],[200,71,-65,88],[210,63,-54,77],
    [219,51,-40,65],[226,37,-25,52],[231,21,-10,35],[233,1,11,14]]
  function scan(y){
    if(y<=52)return mix(chin,lip,(y-7)/45)
    if(y<=78)return mix(lip,nose,(y-52)/26)
    if(y<=114)return mix(nose,eye,(y-78)/36)
    if(y<=181)return mix(eye,brow,(y-114)/67)
    // Fade into modelled hair before crossing the top of the portrait.
    return mix(brow,418*Math.floor(index/3)+21,(y-181)/52)
  }
  function relief(x,y){
    const a=abs(x)
    const orbital=6.9*bell((a-31)/20,(y-116)/12)-3.1*bell((a-31)/14,(y-114)/5.2)
    const cheeks=-5.9*bell((a-41)/19,(y-92)/20)-3.9*bell((a-32)/23,(y-133)/8)
    const bridge=-12.2*bell(x/9,(y-102)/25)-18*bell(x/10.7,(y-84)/8)
    const nostril=-9*bell((a-11)/6,(y-81)/6)+1.6*bell((a-9)/3,(y-77)/2)
    const mouth=-4*bell(x/21,(y-48)/4)-3.7*bell((a-5)/15,(y-56)/4)+1.8*bell((a-22)/6,(y-53)/4)
    return orbital+cheeks+bridge+nostril+mouth-1.2*bell(x/22,(y-21)/9)
  }
  const n=72
  for(const [j,[y,r,front,back]] of rings.entries()){
    for(let i=0;i<=n;i++){
      // More vertices over the eyes, nose and lips than at the nape.
      const q=(2*i/n-1)*PI,a=q-.598*sin(q),k=cos(a)
      const x=r*sin(a)*width*(1+.035*bell((y-29)/20)),ax=abs(x),f=max(0,k)
      let z=mix(front,back,(1-k)*.5)
      z+=f*relief(x,y)-16*f*(1-f*f)*bell((y-103)/77)
      const h=y+max(0,1-y/76)*max(0,1-k)*6
      const fringe=181-30*(1-f)-60*smooth(.69,.02,k)-54*smooth(.07,-.55,k)
      const roots=smooth(fringe-9,fringe+6,h)
      const under=smooth(5,19,y)
      const matte=smooth(.23,.67,k)*smooth(216,186,y)*under
      const strand=1+.18*sin(a*83-y*.053)+.23*cos(a*216-y*.134)+.13*sin(a*409)
      const c=side.clone().multiplyScalar(.48+.52*under).lerp(hair.clone().multiplyScalar(strand),roots)
      const reach=sep/31
      const u=cx-x*reach*(1-.14*smooth(41,74,ax))*(1-.24*smooth(155,228,y))
      const jaw=(j<=9?1:0)*smooth(25,9,ax)*smooth(.5,.94,k)
      const v=scan(y)
      const b=vert(x,h,z,u,v,matte,c,jaw)
      if(j&&i&&j!==10)idx.push(b-n-2,b-1,b,b-n-2,b,b-n-1)
    }
  }
  // Neck cross-sections lean into the occiput. Paired tendons run down
  // from the ears and soften as they meet the collar. Under-jaw occlusion
  // stays with the head while it turns to speak or lowers for a drink.
  const throat=[[-83,63,54,10],[-63,57,49,11],[-43,53,47,11],[-25,50,46,12],[-8,49,46,13],
    [5,49,47,15],[18,51,48,16],[33,53,48,16],[51,55,47,17],[72,53,45,16],[82,51,45,16]]
  for(const [l,[h,r,w,center]] of throat.entries())for(let i=0;i<=48;i++){
    const a=(i/24-1)*PI,k=cos(a),muscle=bell((abs(a)-.88-.0065*h)/.18)
    const x=(r+muscle*3)*sin(a)*width
    const z=center-(w+muscle*2.7+3*bell(a/.25,(h+14)/14))*k
    const warm=side.clone().multiplyScalar((.61+.081*muscle-.23*bell((h-10)/32)*max(0,k)-.24*smooth(-32,-63,h))*(.96+.04*cos(3*a)))
    warm.lerp(hair,smooth(2.14,2.83,abs(a))*smooth(-15,28,h))
    const b=vert(x,h,z,cx,eye,0,warm)
    if(i&&l)idx.push(b-50,b-1,b,b-50,b,b-49)
  }
  // A shallow mouth cavity is revealed physically as the lower lip falls.
  for(let i=0;i<=14;i++){
    const x=(i-7)*3
    for(const y of [41,54]){
      const b=vert(x,y,-84+x*x*.008,cx,lip,0,new T.Color(0x391318))
      if(i&&y===54)idx.push(b-3,b-2,b,b-3,b,b-1)
    }
  }
  for(const s of [-1,1]){
    // Upper lids fold from the brow over the cornea. A thin dark rim
    // defines the lashes. Each actor uses its own asymmetric blink cycle.
    for(let i=0;i<=18;i++){
      const d=(i-9)/9,x=s*(31+15.9*d),curve=max(0,1-d*d)
      const y0=114+1.4*d+6.55*curve
      for(let l=0;l<5;l++){
        const y=y0+(l<2?l*1.03:(l-1)*2)*curve
        const z=-84.9+.0068*x*x+relief(x,y)*.95-1.7
        const b=vert(x,y,z,cx-x*sep/31,scan(y+1.7),l===0?.13:l===1?.77:1,hair,0,-11.35*curve*[1,1,.65,.26,0][l])
        if(i&&l)idx.push(b-6,b-5,b,b-6,b,b-1)
      }
    }
    // Auricle with folded helix, recessed concha and earlobe.
    for(let l=0;l<=6;l++)for(let j=0;j<=22;j++){
      const a=2*PI*j/22,u=[.02,.34,.54,.73,.87,1,.91][l],v=u*sin(a)
      const h=94+v*26.5
      const x=s*(71*width+v*4+u*10*cos(a)+[2,3,7,6,8,6,1][l])
      const z=-3-15*u*cos(a)-v*4+[0,-1,-6,-4,-7,-4,3][l]
      const c=side.clone().multiplyScalar([.37,.53,.82,.65,.98,.87,.62][l])
      const b=vert(x,h,z,cx,eye,0,c)
      if(j&&l)idx.push(b-24,b-1,b,b-24,b,b-23)
    }
  }
  const g=new T.BufferGeometry()
  for(const [name,data,k] of [['position',pos,3],['uv',uv,2],['color',colors,3],['blend',mask,1]])g.setAttribute(name,new T.Float32BufferAttribute(data,k))
  g.setIndex(idx);g.computeVertexNormals()
  // Winding reverses at the lid on one side. Face normals point outwards.
  g.morphTargetsRelative=true
  g.morphAttributes.position=[speech,lid].map(a=>new T.Float32BufferAttribute(a,3))
  g.computeBoundingSphere()
  return g
}
// Fine, tapered locks under a few chins, varying in density, length and
// colour. Hair and the bottom lip share the same jaw displacement.
function whiskers(T,head,index,id){
  const points=[],colors=[],grey=index===2
  const base=new T.Color(grey?0x878078:0x251c17)
  const length=grey?.042:index===8?.059:.027
  for(let i=0;i<285;i++){
    const x=.033*sin(i*68.2+id),f=abs(x/.033)
    const h=.022+.008*sin(i*6.7)+.01*f,z=-.083+.008*f*f
    const size=length*(1-.67*f*f)*(.87+.12*sin(1.723*i))
    const color=base.clone().multiplyScalar(.67+.33*cos(i*2.87)+(i%13?0:1.56))
    const p=k=>[x*(1-k*.34)+.0014*sin(k*6+i),h-k*size,-.0035*sin(k*3)+z-.007*k]
    for(let j=0;j<3;j++){
      const a=p(j/3),b=p((j+1)/3),w=.00134-j*.00032
      points.push(a[0]-w,a[1],a[2],a[0]+w,a[1],a[2],...b)
      for(let q=0;q<3;q++)colors.push(...color)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const lock=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88}))
  head.add(lock)
  return lock
}
export function portrait(T,parent,map,index,id,player=false,beard=false){
  if(!map)return ()=>{}
  if(!cache.has(map)){
    const material=new T.MeshStandardMaterial({map,roughness:.68,side:T.DoubleSide,vertexColors:true})
    material.onBeforeCompile=shader=>{
      shader.vertexShader='attribute float blend; varying float mixFace;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mixFace=blend;')
      shader.fragmentShader='varying float mixFace;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        vec3 skinAlbedo=texture2D(map,vMapUv).rgb;
        diffuseColor.rgb=mix(vColor.rgb,skinAlbedo*vec3(1.028,1.019,1.014),mixFace);
      `).replace('#include <color_fragment>','')
    }
    cache.set(map,{material,geometries:[]})
  }
  const {material,geometries}=cache.get(map)
  const mesh=new T.Mesh(geometries[index]??=model(T,index),material)
  mesh.name='River portrait '+index
  if(!player)mesh.scale.set(.983+.044*sin(3*id),.998+.046*cos(id*2),.987+.034*sin(id*1.41))
  mesh.receiveShadow=true;parent.add(mesh)
  const tuft=beard?whiskers(T,mesh,index,id):null
  const phase=(id*1.775+index*.473)%4,span=3.15+.751*sin(id+index*.9)+.49*cos(id*1.27)
  return (t,voice=0)=>{
    const t0=(t+phase)%span
    mesh.morphTargetInfluences[0]=sat(voice)
    if(tuft)tuft.position.y=-.0068*sat(voice)
    mesh.morphTargetInfluences[1]=smooth(.0,.086,t0)*smooth(.223,.102,t0)
  }
}
