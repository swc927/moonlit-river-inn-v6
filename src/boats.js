// Shaoxing-style wupeng boats. Local X runs from the stern to the bow.
// All geometry sits relative to the waterline except the quay-side moorings.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

import {trip,rigOar} from './voyage.js'
export function boats(T,scene,m,boatman) {
  const V=T.Vector3,tau=Math.PI*2,{sin,cos}=Math, sides=[-1,1]
  const fleet=[],ties=[]
  const tarp=document.createElement('canvas')
  tarp.width=512;tarp.height=512
  const c=tarp.getContext('2d')
  c.fillStyle='#242829';c.fillRect(0,0,512,512)
  for(let i=0;i<128;i++){
    c.fillStyle=['#9a8f7d23','#0b090787','#ab9a7d24','#03030327'][i%4]
    c.fillRect(4*i,0,2,512)
    c.fillStyle='#bdb39919'
    for(let j=0;j<32;j++) c.fillRect(16*j+(i%2)*8,4*i,8,2)
    c.fillStyle='#131618ad'; c.fillRect(0,4*i+2,512,1)
  }
  const woven=new T.CanvasTexture(tarp)
  woven.wrapT=woven.wrapS=T.RepeatWrapping
  woven.colorSpace=T.SRGBColorSpace;woven.anisotropy=4
  const reed=new T.MeshStandardMaterial({map:woven,side:T.DoubleSide,bumpMap:woven,bumpScale:.009,roughness:.54})
  const lampMat=new T.MeshStandardMaterial({color:0xff5a19,emissive:0xff6011,roughness:.71})
  const aura=new T.SpriteMaterial({map:m.halo,color:0xff702c,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
  const rope=m.rope
  const hull=m.dark.clone()
  hull.side=T.DoubleSide
  const stripe=m.red.clone()
  stripe.side=T.DoubleSide
  const gold=m.brass
  const surface=-.56
  const half=2.615
  const width=x=>.739*(1-.904*Math.pow(Math.abs(x)/half,2.63))
  const sheer=x=>.32+.255*Math.pow(Math.abs(x)/half,4.3)
  function craft(index,x,z,yaw,moored){
    const boat=new T.Group()
    boat.name=['稻香','小满','晚晴','月渡'][index]
    boat.rotation.order='YXZ';boat.rotation.y=yaw
    boat.position.set(x,surface,z)
    scene.add(boat)
    const batches=new Map()
    function piece(mat,geometry,x=0,y=0,z=0) {
      if(!batches.has(mat))batches.set(mat,[])
      batches.get(mat).push(geometry.translate(x,y,z))
    }
    function box(mat,x,y,z,w,h,d,roll=0) {
      piece(mat,new T.BoxGeometry(w,h,d).rotateZ(roll),x,y,z)
    }
    function lathe(mat,x,y,z,profile,n=14) {
      piece(mat,new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),n),x,y,z)
    }
    function rod(mat,p,q,r,n=8,rend=r) {
      const d=q.clone().sub(p),mid=p.clone().lerp(q,.5)
      const r1=new T.CylinderGeometry(rend,r,d.length(),n)
      r1.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()))
      piece(mat,r1,...mid)
    }
    function tube(mat,pts,r,n=12,s=5) {
      piece(mat,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,s))
    }
    // Planks follow the sheer of the bow and tuck in under the waterline.
    for(const side of sides){
      for(let k=0;k<6;k++){
        const plank=new T.PlaneGeometry(1,1,26,1)
        const pos=plank.attributes.position,uv=plank.attributes.uv
        for(let i=0;i<pos.count;i++){
          const u=uv.getX(i),v=uv.getY(i)
          const px=(u-.5)*half*2,f=(k+v)/6
          const py=sheer(px)*(f+.08)-.376*(1-f)
          const pz=width(px)*side*(.54+.461*Math.sqrt(f)+.017*v)
          pos.setXYZ(i,px,py,pz)
          uv.setXY(i,u*3,(k+v)*.118)
        }
        plank.computeVertexNormals();piece(k===4?stripe:hull,plank)
      }
      const rail=[],band=[],inner=[]
      for(let i=0;i<=16;i++){
        const px=half*(i/8-1),py=sheer(px),pz=width(px)*side
        rail.push(new V(px,py+.049,pz))
        band.push(new V(px,py-.064,pz*.987))
        inner.push(new V(px,py-.009,pz*.941))
      }
      tube(m.wood,rail,.044,26,7);tube(gold,band,.009,26);tube(m.dark,inner,.036,26)
      box(m.wood,side*(half-.015),.203,0,.051,.824,.144)
      box(gold,side*(half+.01),.527,0,.034,.156,.159)
      // Raised bow and stern ends conceal the plank end grain.
      rod(m.dark,new V(side*2.502,.41,0),new V(side*2.683,.701,0),.086,8,.072)
      rod(gold,new V(side*2.654,.65,0),new V(side*2.685,.708,0),.077,8,.079)
      box(m.dark,side*1.477,.368,0,.157,.079,1.157)
    }
    for(let j=-16;j<=16;j++){
      const px=j*.157,py=sheer(px)-.086
      const slope=Math.atan((sheer(px+.01)-sheer(px-.01))/.02)
      box(m.wood,px,py,0,.154,.061,1.852*width(px),slope)
    }
    for(const end of sides){
      const px=end*1.772,py=sheer(px)
      box(m.dark,px,py+.018,0,.241,.046,1.897*width(px))
      for(const s of sides){
        const pz=s*.408
        box(m.wood,px,py+.101,pz,.071,.199,.077)
        box(gold,px,py+.179,pz,.106,.031,.105)
        for(let j=0;j<3;j++)piece(rope,new T.TorusGeometry(.055,.009,4,10).rotateX(Math.PI/2),px,py+.062+j*.019,pz)
      }
    }
    // Two hooped black awnings with a small open seam for light.
    function canopy(center,length,high){
      const roof=new T.PlaneGeometry(1,1,8,24)
      const p=roof.attributes.position,uv=roof.attributes.uv
      function arch(f,a,r=0) {
        const fall=.044*sin(f*Math.PI)
        return new V(center+(f-.5)*length,.39+(high+r-fall)*cos(a),(.659+r)*sin(a))
      }
      for(let i=0;i<p.count;i++){
        const u=uv.getX(i),v=uv.getY(i)
        p.setXYZ(i,...arch(u,(v-.5)*Math.PI))
        uv.setXY(i,u*1.13,v*1.8)
      }
      roof.computeVertexNormals()
      piece(reed,roof)
      for(let j=0;j<5;j++){
        const pts=[]
        for(let i=0;i<=16;i++)pts.push(arch(j/4,(i/16-.5)*Math.PI,.013))
        tube(j%4===0?m.wood:m.dark,pts,j%4===0?.03:.018,20,6)
      }
      for(const s of sides){
        box(m.wood,center,.412,.671*s,length+.055,.082,.063)
        box(gold,center,.418,.705*s,length+.059,.009,.006)
        box(m.dark,center,.344,.659*s,length+.083,.074,.071)
        const pts=[]
        for(let j=0;j<=8;j++)pts.push(arch(j/8,s*1.36,.017))
        tube(rope,pts,.013,8)
      }
      const trim=[]
      for(let j=0;j<=16;j++)trim.push(arch(.5,(j/16-.5)*Math.PI,.032))
      tube(rope,trim,.008,20)
    }
    if(index!==3){
    canopy(-.728,1.225,.919)
    canopy(.573,1.257,1.016)
    for(const s of sides){
      box(m.dark,s*.675,.365,0,.337,.192,1.171)
      box(stripe,s*.675,.476,0,.378,.056,1.202)
      box(gold,s*.675,.453,0,.38,.01,1.205)
    }
    }
    // Coiled hemp, baskets, bottles and a small box lashed to the deck.
    const coil=[]
    for(let i=0;i<61;i++){
      const a=i*tau/12,r=.038+i*.00181
      coil.push(new V(2.049+r*cos(a),.377+i*.00017,.027+r*sin(a)))
    }
    tube(rope,coil,.012,62,5)
    if(index!==3){
    box(m.wood,-1.502,.407,.236,.376,.281,.287)
    box(m.dark,-1.502,.549,.236,.383,.05,.301)
    for(const s of sides)box(rope,-1.502+s*.101,.422,.236,.018,.32,.309)
    for(let i=0;i<3;i++){
      const x=-1.475-i*.124,z=-.276+i*.086
      lathe(i===1?m.jade:m.wood,x,.318,z,[[.057,0],[.082,.052],[.089,.169],[.053,.217],[.038,.224],[.041,.256]],10)
      rod(m.red,new V(x,.557,z),new V(x,.607,z),.053,9,.042)
      rod(rope,new V(x,.571,z),new V(x,.584,z),.054,9)
    }
    }
    for(const s of sides){
      const x=1.376,z=.234*s
      lathe(m.wood,x,.304,z,[[.133,0],[.155,.131],[.157,.147],[.148,.147],[.146,.121]],14)
      for(let j=0;j<3;j++)piece(rope,new T.TorusGeometry(.14+j*.008,.007,4,14).rotateX(Math.PI/2),x,.33+j*.054,z)
      for(let j=0;j<8;j++){
        const r=j===7?0:.094,a=tau*j/7
        piece(index===1?m.jade:(s<0?m.red:rope),new T.SphereGeometry(.043,7,5),x+r*sin(a),.452+(j===7?.03:0),z+r*cos(a))
      }
    }
    // Sculling oar on the side facing open water.
    const free=z>0?-1:1
    if(index!==3){
    const grip=new V(-1.04,.809,free*.306), blade=new V(-2.736,-.044,free*1.482)
    rod(m.wood,grip,blade,.026)
    const distal=blade.clone().sub(grip).normalize()
    const spade=new T.BoxGeometry(.151,.691,.036)
    spade.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),distal))
    piece(m.wood,spade,...blade)
    const hand=grip.clone().lerp(blade,.09)
    rod(m.dark,grip,hand,.031)
    rod(gold,hand,grip.clone().lerp(blade,.103),.032)
    const pivot=grip.clone().lerp(blade,.399)
    rod(m.dark,new V(pivot.x,.31,.481*free),pivot,.036)
    const lashing=[]
    for(let i=0;i<=31;i++){
      const a=tau*i/10
      lashing.push(new V(pivot.x+i*.0017,pivot.y+.048*sin(a),pivot.z+.048*cos(a)))
    }
    tube(rope,lashing,.01,30)
    }
    // Paper lamp, tied tassel, wood yoke and warm additive halo.
    const postZ=free*.281
    rod(m.dark,new V(1.881,.306,postZ),new V(1.881,1.507,postZ),.026)
    rod(m.wood,new V(1.783,1.467,postZ),new V(2.314,1.467,postZ),.021)
    rod(m.wood,new V(1.881,1.216,postZ),new V(2.056,1.473,postZ),.015)
    rod(gold,new V(2.177,1.294,postZ),new V(2.177,1.469,postZ),.008)
    const light=new V(2.177,1.139,postZ)
    lathe(lampMat,...light,[[.071,-.183],[.122,-.137],[.147,-.063],[.147,.063],[.122,.137],[.071,.183]],16)
    for(const dy of sides)rod(gold,new V(2.177,1.139+dy*.163,postZ),new V(2.177,1.139+dy*.192,postZ),.079)
    for(let i=-3;i<=3;i++)piece(m.red,new T.TorusGeometry([.147,.148,.14,.124][Math.abs(i)],.0038,4,16).rotateX(Math.PI/2),2.177,1.139+i*.046,postZ)
    rod(m.red,new V(2.177,.947,postZ),new V(2.177,.803,postZ),.013,7,.022)
    const sprite=new T.Sprite(aura)
    sprite.scale.setScalar(1.45);sprite.position.copy(light);boat.add(sprite)
    for(const [mat,geos] of batches){
      const mesh=new T.Mesh(mergeGeometries(geos),mat)
      mesh.receiveShadow=true
      boat.add(mesh)
    }
    if(moored){
      for(const end of sides){
        const shore=z>0?1:-1
        const anchorX=Math.sign(x)*(2.5+2.38*Math.round((Math.abs(x+end*1.772)-2.5)/2.38))
        const hitch=new V(1.772*end,sheer(1.772)+.094,shore*.408)
        const target=new V(anchorX,.314,shore*4.62)
        boat.updateMatrix()
        const a=hitch.clone().applyMatrix4(boat.matrix),b=target.clone()
        const course=[a.clone(),a.clone().lerp(b,.27).add(new V(0,-.181,0)),a.clone().lerp(b,.64).add(new V(0,-.204,0)),b.clone()]
        const geo=new T.TubeGeometry(new T.CatmullRomCurve3(course),16,.017,6)
        const turns=[]
        for(let i=0;i<=24;i++){
          const q=i*tau/12
          turns.push(new V(b.x+.139*cos(q),b.y+i*.0026,b.z+.139*sin(q)))
        }
        const loop=new T.TubeGeometry(new T.CatmullRomCurve3(turns),24,.013,5)
        const tied=mergeGeometries([geo,loop])
        const mesh=new T.Mesh(tied,rope)
        scene.add(mesh)
        ties.push({boat,hitch,a,attr:tied.attributes.position,base:geo.attributes.position.array,offset:new V()})
      }
    }
    fleet.push({boat,index,x,z,yaw,moored})
  }
  craft(0,23.45,-3.19,.026,true)
  craft(1,-8,2.18,-.102,true)
  craft(2,-16,-2.3,.192,false)
  craft(3,8.45,3.06,0,false)
  const skiff=fleet[3].boat
  const bowLight=new T.PointLight(0xff9a40,3.6,5.8,2)
  bowLight.position.set(1.826,1.343,-.39);skiff.add(bowLight)
  const stroke=rigOar(skiff,m),rower=boatman(T,skiff,m)
  return (time,daylight,elapsed)=>{
    const q=trip(elapsed,time)
    skiff.position.copy(q.p);skiff.rotation.set(q.roll,q.theta,q.dip,'YXZ')
    bowLight.intensity=(3.9-2.8*daylight)*(1+.04*sin(time*4.16))
    stroke(time,q);rower(time,daylight,q.speed>.04)
    for(const {boat,index,x,z,yaw,moored} of fleet){
      if(index===3)continue
      const t=time+index*3.18
      boat.position.set(x+(moored?.034:.443)*sin(t*.353),surface+.024*sin(t*1.31)+.008*cos(t*2.48),z+.044*sin(t*.639))
      boat.rotation.set(.028*sin(t*1.16),yaw+.016*cos(t*.501),.0092*cos(t*.811),'YXZ')
      boat.updateMatrix()
    }
    // Only the boat ends move. Preserve the knot at each stone bollard.
    for(const {boat,hitch,a,attr,base,offset} of ties){
      offset.copy(hitch).applyMatrix4(boat.matrix).sub(a)
      for(let i=0;i<base.length;i+=3){
        const t=1-Math.floor(i/21)/16
        attr.setXYZ(i/3,base[i]+offset.x*t,base[i+1]+offset.y*t,base[i+2]+offset.z*t)
      }
      attr.needsUpdate=true
    }
    lampMat.emissiveIntensity=(3-2.02*daylight)*(1+.037*sin(time*3.71))
    aura.opacity=.69-.51*daylight
    return q
  }
}
