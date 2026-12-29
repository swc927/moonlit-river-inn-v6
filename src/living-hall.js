import * as T from 'three'
const {sin,cos}=Math
const turn=new T.Euler(),delta=new T.Vector3()

// Every hanging object sees the same travelling draft. Longer cords swing
// more slowly and the lighter tassels continue moving after each reversal.
export function suspension(anchor,center,tip){
  const length=Math.max(.46,anchor.y-center.y)
  const phase=anchor.x*.604-anchor.z*.733+length*.41
  const omega=Math.sqrt(9.81/length)
  const movement=new T.Matrix4(),fringe=new T.Matrix4(),position=new T.Vector3()
  function pivot(m,around,rx,ry,rz){
    m.makeRotationFromEuler(turn.set(rx,ry,rz,'YXZ'))
    m.setPosition(delta.copy(around).applyMatrix4(m).sub(around).negate())
  }
  let previous=-1
  const rig={movement,fringe,position,center,power:1,phase,update(t){
    if(t===previous)return
    previous=t
    const gust=sin(.93*t+phase*.71)+.42*cos(1.57*t-anchor.z*.69)
    const sway=sin(omega*t+phase)+.55*gust
    const scale=.058/(1+length*.235)
    pivot(movement,anchor,scale*(.61*cos(omega*t+phase*2.07)+.27*gust),
      .135*sin(.727*t+phase)+.059*cos(.463*t+phase*.83),scale*sway)
    position.copy(center).applyMatrix4(movement)
    pivot(fringe,tip,.112*cos(2.55*t+phase)+.041*gust,0,.112*sin(3.07*t+phase*2)+.086*gust)
    fringe.premultiply(movement)
    rig.power=1+.075*sin(2.19*t+phase*1.5)+.043*cos(4.76*t+phase)+.022*sin(8.14*t+phase*3)+.024*gust
  }}
  rig.update(0)
  return rig
}

// A soft, ribbed patch of transmitted light follows each pendant across
// the planks. Opaque furniture and the edge of the stairs occlude the light.
export function pools(scene,lamps){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=192
  const c=canvas.getContext('2d')
  c.translate(96,96)
  const glow=c.createRadialGradient(0,0,0,0,0,96)
  glow.addColorStop(0,'#fff');glow.addColorStop(.35,'#fff9');glow.addColorStop(.76,'#fff2');glow.addColorStop(1,'#fff0')
  c.fillStyle=glow;c.fillRect(-96,-96,192,192)
  c.globalCompositeOperation='destination-out'
  for(let j=0;j<16;j++){
    c.rotate(Math.PI/8)
    c.fillStyle='#0003';c.beginPath();c.moveTo(0,0);c.lineTo(-5,96);c.lineTo(5,96);c.fill()
  }
  const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const list=lamps.filter(a=>a.center.y<3.8||Math.abs(a.center.x)>8)
  const obj=new T.InstancedMesh(new T.PlaneGeometry(1,1),material,list.length)
  obj.name='Lantern light on the floor'
  obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(obj)
  const proxy=new T.Object3D(),color=new T.Color()
  return (time,day)=>{
    for(const [i,rig] of list.entries()){
      const p=rig.position,deck=p.y>4
      const size=deck?2.67:rig.radius*6.8+1.21
      proxy.position.set(p.x+(p.x-rig.center.x)*.75,(deck?3.96:0)+.003,p.z+(p.z-rig.center.z)*.75)
      proxy.rotation.set(-Math.PI/2,0,.23*sin(time*.727+rig.phase))
      proxy.scale.set(size,size*.914,1);proxy.updateMatrix()
      obj.setMatrixAt(i,proxy.matrix)
      obj.setColorAt(i,color.set(rig.cream?0xffaa5a:0xff702c).multiplyScalar(.16*rig.power))
    }
    obj.instanceMatrix.needsUpdate=obj.instanceColor.needsUpdate=true
    material.opacity=.93-.71*day
  }
}
