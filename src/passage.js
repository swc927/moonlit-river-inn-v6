// Inside the inn the south doors face +Z. The same threshold is the
// north-facing entrance of the outdoor scene. A half turn relates the spaces.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {doorZ} from './path.js'
export const outerDoor=14
export const span=outerDoor+doorZ
export const bridgeEnd=5.96
export function arch(z){return Math.max(0,1.36*(1-(z/bridgeEnd)**2))}
export function shopAt(x,z,front=0){
  const a=Math.abs(x)
  if(z<-10.46+front&&a<4.72)return 'Porcelain atelier'
  if(a<10.92&&a>6.45&&Math.abs(z)>11.33-front)
    return z<0?(x<0?'Tea house':'Silk shop'):(x<0?'Apothecary':'Bookshop')
  return ''
}
export function outsidePath(){
  const blocks=[]
  const block=(x,z,hx,hz,height=1)=>blocks.push({x,z,hx,hz,height})
  const solid=(x,z,y,r)=>blocks.some(b=>b.height>y&&Math.abs(x-b.x)<b.hx+r&&Math.abs(z-b.z)<b.hz+r)
  function levelAt(x,z,y){
    const a=Math.abs(x),q=Math.abs(z)
    const shop=shopAt(x,z,1.25)
    if(a>14.83||z<(shop?-17.42:-10.38)||z>(shop?17.36:a<1.48?14.24:a<5.61?13.52:10.47))return
    if(a>6.45&&a<10.92&&q>10.42&&q<11.42&&Math.abs(a-8.7)>1.225)return
    if(q<4.97 && a>1.47)return
    if(q<6.20 && a>1.47 && a<2.27)return
    if(a>1.47 && a<2.45 && q<6.36)return
    const h=a<1.48?arch(z):0
    if(Math.abs(y-h)>.2||solid(x,z,h,.29))return
    return h
  }
  function move(p,dx,dz){
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.05))
    for(let i=0;i<n;i++){
      let x=p.x+dx/n,z=p.z+dz/n
      const h=levelAt(x,p.z,p.y)
      if(h!==undefined){p.x=x;p.y=h}
      const g=levelAt(p.x,z,p.y)
      if(g!==undefined){p.z=z;p.y=g}
    }
    return p
  }
  function obstructs(x,y,z){
    const a=Math.abs(x)
    const room=shopAt(x,z,1)
    if(z<(room?-17.6:-10.47)||z>(room?17.55:a<1.88&&y<3.02?18.8:a<5.8?13.8:10.71)||a>15.65||y<.14)return true
    if(room&&y>3.08)return true
    if(a<2.04&&y<arch(z)+.23)return true
    return solid(x,z,y-.12,.08)
  }
  return {block,blocks,levelAt,move,obstructs}
}
function gates(scene,m,z,screen){
  const root=new T.Group()
  root.position.z=z
  const panels=[]
  for(const s of [-1,1]){
    const door=new T.Group(),batches=new Map()
    door.position.x=s*2.04
    function add(mat,geo,x,y,d){
      if(!batches.has(mat))batches.set(mat,[])
      batches.get(mat).push(geo.translate(-s*(2.04-x),y,d))
    }
    add(m.red,new T.BoxGeometry(2.025,3.12,.152),1.02,1.56,0)
    for(const y of [.16,1.53,2.97])add(m.dark,new T.BoxGeometry(2.02,.13,.084),1.02,y,-.085)
    for(const x of [.07,1.97])add(m.wood,new T.BoxGeometry(.12,3.09,.072),x,1.55,-.083)
    for(let j=0;j<5;j++)for(let i=0;i<6;i++){
      add(m.brass,new T.SphereGeometry(.044,9,7),.24+.39*j,.42+.451*i,-.086)
    }
    add(m.bronze,new T.CylinderGeometry(.19,.19,.06,8).rotateX(Math.PI/2),.36,1.5,-.14)
    add(m.brass,new T.SphereGeometry(.094,12,8),.36,1.5,-.18)
    add(m.brass,new T.TorusGeometry(.127,.02,9,26),.36,1.39,-.273)
    for(const [mat,parts] of batches){
      const mesh=new T.Mesh(mergeGeometries(parts),mat)
      mesh.receiveShadow=true;mesh.castShadow=true
      door.add(mesh)
    }
    root.add(door);panels.push(door)
  }
  const windowPlane=new T.Mesh(new T.PlaneGeometry(4.14,3.18),screen)
  windowPlane.position.set(0,1.575,.03);windowPlane.rotation.y=Math.PI
  root.add(windowPlane);scene.add(root)
  return {root,windowPlane,open(f){
    for(let i=0;i<2;i++)panels[i].rotation.y=(i?1:-1)*f*1.53
  }}
}
export function passage(renderer,hall,quay,m){
  const target=new T.WebGLRenderTarget(860,530,{type:T.HalfFloatType})
  const other=new T.PerspectiveCamera()
  const screen=new T.ShaderMaterial({
    uniforms:{destination:{value:target.texture}},
    vertexShader:`varying vec4 projected;
      void main(){gl_Position=projected=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec4 projected;uniform sampler2D destination;
      void main(){vec2 uv=projected.xy/projected.w*.5+.5;
      gl_FragColor=texture2D(destination,uv);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  })
  const scenes=[hall,quay],doors=[gates(hall,m,doorZ,screen),gates(quay,m,outerDoor,screen)]
  let last=0
  return (outside,cam,pos,refresh)=>{
    const i=Number(outside),door=doors[i],alt=doors[1-i],z=i?outerDoor:doorZ
    const dist=Math.hypot(Math.max(0,Math.abs(pos.x)-.8),pos.z-z)
    const behind=cam.position.z>z-.31&&Math.abs(cam.position.x)<1.98&&cam.position.y<3.13
    const open=behind?1:pos.y<.1?1-T.MathUtils.smoothstep(dist,.94,3.54):0
    door.open(open)
    door.windowPlane.visible=false
    if(open!==last){renderer.shadowMap.needsUpdate=true;last=open}
    if(open<=.002||cam.position.z>=z)return
    const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    if(!f.intersectsBox(new T.Box3(new T.Vector3(-2.1,0,z-.05),new T.Vector3(2.1,3.2,z+.1))))return
    const back=renderer.getRenderTarget()
    other.copy(cam)
    other.position.set(-cam.position.x,cam.position.y,span-cam.position.z)
    other.rotateOnWorldAxis(new T.Vector3(0,1,0),Math.PI)
    other.updateMatrixWorld(true)
    alt.root.visible=false
    const exp=renderer.toneMappingExposure
    refresh(!outside)
    renderer.setRenderTarget(target)
    renderer.render(scenes[1-i],other)
    renderer.setRenderTarget(back)
    renderer.toneMappingExposure=exp
    alt.root.visible=true
    door.windowPlane.visible=true
    renderer.shadowMap.needsUpdate=true
  }
}

// Breadth-first search at walking scale finds a route from any reachable
// spot to the doorway, including both stairs. The actual motion still goes
// through the same clearance and height checks as the keyboard controller.
export function doorwayRoute(path,start,outer,goal){
  const target=goal?goal[1]:outer?outerDoor:doorZ,spacing=.18
  const seen=new Set(),q=[{...start,last:null}]
  const dirs=[[0,1],[1,0],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]
  for(let i=0;i<q.length;i++){
    const p=q[i]
    if(Math.abs(p.x-(goal?.[0]||0))<.125&&Math.abs(p.z-target)<.145&&p.y===0){
      const out=goal?[[goal[0],target]]:[[0,target+.11]]
      let dx=0,dz=0
      for(let a=p;a.last;a=a.last){
        const x=Math.round((a.x-a.last.x)/spacing),z=Math.round((a.z-a.last.z)/spacing)
        if(x!==dx||z!==dz)out.unshift([a.x,a.z])
        dx=x;dz=z
      }
      return out
    }
    for(const [i,j] of dirs){
      const x=p.x+i*spacing,z=p.z+j*spacing
      const id=Math.round(x/spacing)+256*Math.round(z/spacing)+(p.y>2?100000:0)
      if(seen.has(id))continue
      const y=path.levelAt(x,z,p.y)
      if(y===undefined)continue
      if(i&&j&&(path.levelAt(x,p.z,p.y)===undefined||path.levelAt(p.x,z,p.y)===undefined))continue
      const trial=path.move({...p},i*spacing,j*spacing)
      if(Math.hypot(trial.x-x,trial.z-z)>.001)continue
      seen.add(id);q.push({x,z,y,last:p})
    }
  }
  return []
}
