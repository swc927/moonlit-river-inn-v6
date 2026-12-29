import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Each float board intersects the canal on the downstroke. Droplets peel
// away at the opposite side. The reflected camera sees both assemblies.
export function mill(scene,m,{box,local,lamp,beam,place,round,sphere,glass,cyl}){
  const V=T.Vector3,pi=Math.PI,tau=pi*2
  const wheel=new T.Group(),parts=new Map()
  wheel.position.set(-23.16,1.64,25.12);scene.add(wheel)
  function add(mat,geo){
    if(!parts.has(mat))parts.set(mat,[])
    parts.get(mat).push(geo)
  }
  function board(mat,w,h,d,x,y,z,a){
    add(mat,new T.BoxGeometry(w,h,d).translate(x,y,z).rotateZ(a))
  }
  for(let j=0;j<28;j++){
    const a=j*tau/28
    board(m.wood,.061,.42,.918,0,2.196,0,a)
    for(const s of [-1,1]){
      if(j%2===0)board(m.wood,.118,2.352,.114,0,1.15,s*.328,a)
      for(const r of [1.91,2.26])board(m.dark,r*.238,.095,.088,0,r,s*.434,a)
      add(m.bronze,new T.CylinderGeometry(.038,.038,.078,8).rotateX(pi/2).translate(0,2.26,s*.493).rotateZ(a))
    }
  }
  for(const s of [-1,1]){
    add(m.dark,new T.CylinderGeometry(.43,.43,.138,16).rotateX(pi/2).translate(0,0,.407*s))
    add(m.brass,new T.TorusGeometry(.351,.033,7,32).translate(0,0,.489*s))
  }
  for(const [mat,set] of parts){
    const mesh=new T.Mesh(mergeGeometries(set),mat)
    mesh.receiveShadow=mesh.castShadow=true;wheel.add(mesh)
  }
  local(-23.16,0,25.12,0,()=>{
    place(round,m.dark,0,1.64,-.64,.175,3.28,.175,pi/2)
    place(round,m.brass,0,1.64,1,.109,.052,.109,pi/2)
    box(m.wood,0,.57,.783,1.84,.15,.21)
    for(const s of [-1,1]){
      beam(m.dark,new V(1.323*s,-.74,.784),new V(0,1.68,.784),.218)
      cyl(m.dark,2.915*s,1.18,-.65,.117,3.96)
      lamp(2.915*s,2.498,-.312,.231)
      box(m.dark,2.915*s,2.94,-.39,.071,.088,.62)
    }
  })
  const spray=new T.InstancedMesh(sphere,new T.MeshBasicMaterial({color:0xb0e2ec,transparent:true,opacity:.39,depthWrite:false}),96)
  spray.position.set(-24.02,-.555,25.12);scene.add(spray)
  const drop=new T.Object3D()
  // Suspended strings mark the riverside dining courtyard.
  for(const s of [-1,1]){
    const x=s===1?0:-5.79,z=s*24.61
    for(const q of [-1,1])cyl(m.dark,x+q*7.1,1.86,z,.094,5.21)
    for(const [h,count] of [[3.18,13],[2.18,10]]){
      let prev
      for(let j=0;j<=count;j++){
        const f=2*j/count-1
        const point=new V(x+7.1*f,h+.94*f*f,z)
        if(prev)beam(m.rope,prev,point,.023)
        if(j>0&&j<count){
          const r=j%2===0?.166:.213
          cyl(m.rope,point.x,point.y-.131,z,.013,.266)
          lamp(point.x,point.y-.42,z,r)
        }
        prev=point
      }
    }
  }
  // Candles in overlapping translucent lotus petals, clustered near the
  // eastern steps, leave the central deep-water channel clear.
  const petal=m.silk.clone();petal.color.setHex(0xf9adb4)
  petal.emissive.setHex(0xd62211);petal.emissiveIntensity=.48
  for(let k=0;k<27;k++){
    const x=13+k*.65+.22*Math.cos(k*5),z=25.632+.93*Math.sin(k*9.15)
    for(let j=0;j<9;j++){
      const a=tau*j/9
      place(sphere,petal,x+Math.sin(a)*.117,-.483,z+Math.cos(a)*.117,.062,.122,.029,.829*Math.cos(a),0,-.829*Math.sin(a))
    }
    place(sphere,glass,x,-.439,z,.063,.129,.063)
  }
  return t=>{
    wheel.rotation.z=-.302*t
    for(let i=0;i<96;i++){
      const f=(i*.736+t*1.42)%1
      drop.position.set(.16*Math.sin(i*2.62)-.63*f,.46*f*(1-f)*(1.22+Math.cos(i)),.41*Math.cos(i*1.39)+.24*f*Math.sin(i*.7))
      drop.scale.set(.013,.012+(1-f)*.019,.013);drop.updateMatrix()
      spray.setMatrixAt(i,drop.matrix)
    }
    spray.instanceMatrix.needsUpdate=true
  }
}
