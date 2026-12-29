// All lengths are in metres, y up. z increases towards the entrance.
export const floorY=3.96, steps=22, rise=floorY/steps, tread=.28,
  footZ=.85, topZ=footZ-steps*tread, stairX=3.42, halfWidth=1.12,
  sideX=6.84, frontZ=7.94, wallX=10.5, backZ=-8, doorZ=10.35
const radius=.30
export const posts=[topZ,-1.87,2.18,6.39,frontZ]
export function createPath(){
  const blocks=[]
  const block=(x,z,hx,hz,height=1,low=0)=>blocks.push({x,z,hx,hz,height,low})
  block(0,-6.8,4.45,1.26,2)
  for(const s of [-1,1]){
    for(const z of posts) block(s*sideX,z,.235,.235,8)
    for(const x of [2.04,4.84]) block(s*x,-5.52,.19,.19,8)
    block(s*8.9,7.35,.62,.62,2.5)
    block(s*8.85,-6.84,.5,.5,2.5)
    for(const z of [-3.21,2.4,6.2]) block(s*9.98,z,.37,1.1,5.17,floorY)
  }
  function levelAt(x,z,y){
    if(Math.abs(x)>wallX-.49 || z<backZ+.52 || z>(y<.25&&Math.abs(x)<1.48?doorZ+.24:doorZ-.5))return
    const d=Math.abs(Math.abs(x)-stairX)
    let level=0
    if(y>floorY-.33 && (z<=topZ || z>=frontZ+.37 || Math.abs(x)>=sideX+.38)){
      if(z>topZ-.38 && z<=topZ && d>halfWidth-.36 && Math.abs(x)<sideX+.38)return
      level=floorY
    }else if(z<footZ+.26 && z>=topZ && d<halfWidth+.35){
      if(d>halfWidth-.37)return
      level=rise*Math.max(0,Math.min(steps,Math.ceil((footZ-z)/tread)))
    }else if(z<topZ && d<halfWidth+.32 && y<floorY-.33)return
    if(Math.abs(y-level)>.21)return
    for(const b of blocks){
      if(level>=b.height||level+1.82<=b.low)continue
      const dx=Math.max(0,Math.abs(x-b.x)-b.hx)
      const dz=Math.max(0,Math.abs(z-b.z)-b.hz)
      if(dx*dx+dz*dz<radius*radius)return
    }
    return level
  }
  function move(p,dx,dz){
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.065))
    for(let i=0;i<n;i++){
      const x=p.x+dx/n,z=p.z+dz/n
      const l=levelAt(x,p.z,p.y)
      if(l!==undefined){p.x=x;p.y=l}
      const h=levelAt(p.x,z,p.y)
      if(h!==undefined){p.z=z;p.y=h}
    }
    return p
  }
  // Clip the orbit boom at solid architecture and taller furnishings.
  function obstructs(x,y,z){
    if(Math.abs(x)>wallX-.31 || z<backZ+.35 || z>(Math.abs(x)<1.88&&y<3.02?doorZ+4.8:doorZ-.37)||y<.18||y>8.05)return true
    if(y>3.45&&y<4.1&&(z<topZ+.13||z>frontZ-.1||Math.abs(x)>sideX-.12))return true
    if(z<footZ&&z>topZ&&Math.abs(Math.abs(x)-stairX)<halfWidth+.12&&y<(footZ-z)*rise/tread+.3)return true
    return blocks.some(b=>y<b.height+.12 && y>b.low-.14 && Math.abs(x-b.x)<b.hx+.1 && Math.abs(z-b.z)<b.hz+.1)
  }
  return {blocks,block,levelAt,move,obstructs}
}
