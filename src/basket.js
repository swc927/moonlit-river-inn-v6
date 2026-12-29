import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Hand-held two-tier bamboo food carrier. The grip is the pivot. All motion is
// expressed in the traveller frame, including when the player is on the stairs.
export function basket(T,traveller,m){
  const handle=new T.Group(),silk=new T.Group()
  handle.name='食盒 · lidded bamboo food carrier'
  silk.name='Silk knot and pendant'
  handle.visible=false
  handle.add(silk)
  traveller.root.add(handle)
  const pi=Math.PI,tau=pi*2,X=-.049
  let seed=3962
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  function paint(w,h,fn){
    const c=document.createElement('canvas');c.width=w;c.height=h
    fn(c.getContext('2d'),w,h)
    const t=new T.CanvasTexture(c)
    t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
    return t
  }
  // Alternating warp and weft with split cane fibres along each ribbon.
  const woven=paint(768,384,(c,w,h)=>{
    c.fillStyle='#713615';c.fillRect(0,0,w,h)
    for(let i=-1;i<=48;i++)for(let j=-1;j<=24;j++){
      c.save();c.translate(8+i*16,8+j*16);if((i+j)%2)c.rotate(pi/2)
      const g=c.createLinearGradient(-16,0,16,0)
      g.addColorStop(0,'#8e481b');g.addColorStop(.37,'#e7a044')
      g.addColorStop(.57,'#f5c471');g.addColorStop(1,'#773616')
      c.globalAlpha=.82+rand()*.18;c.fillStyle=g;c.fillRect(-12,-7.68,24,15.36)
      for(let k=0;k<9;k++){
        c.fillStyle=k%3?'#6d351734':'#fff0b644';c.fillRect(-12,rand()*14-7,24,rand()+.42)
      }
      c.restore()
    }
  })
  const stamp=paint(192,192,(c,w,h)=>{
    c.fillStyle='#b51e0d';c.fillRect(0,0,w,h)
    c.lineWidth=4;c.strokeStyle='#ffcd67';c.strokeRect(8,8,176,176);c.lineWidth=2;c.strokeRect(15,15,162,162)
    c.translate(96,96);c.rotate(pi/4);c.fillStyle='#ffe49a';c.textAlign='center';c.textBaseline='middle'
    c.font='bold 111px Brush,"STKaiti","Kaiti SC","KaiTi","Noto Serif CJK SC",serif'
    c.fillText('福',0,4)
  })
  const material=(color,roughness=.5,params={})=>new T.MeshStandardMaterial({color,roughness,...params})
  const cane=material(0xffe6b0,.66,{map:woven,bumpMap:woven,bumpScale:.00064,emissive:0xffa55b,emissiveMap:woven,emissiveIntensity:.145})
  const gold=m.brass, red=material(0xc42a17,.47,{emissive:0xe81f0b,emissiveIntensity:.075})
  const bamboo=material(0xcd813b,.421),cord=material(0xffc868,.665)
  const brown=m.dark
  const paper=material(0xffffff,.669,{map:stamp,emissive:0xffbb65,emissiveMap:stamp,emissiveIntensity:.287})
  const parts=new Map()
  function put(a,g,x,y,z,rx=0,ry=0,rz=0){
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
    if(!parts.has(a))parts.set(a,[])
    parts.get(a).push(g)
  }
  const band=(a,y,r,h)=>put(a,new T.CylinderGeometry(r,r,h,32),X,y,0)
  const ring=(a,y,r,d)=>put(a,new T.TorusGeometry(r,d,6,34),X,y,0,pi/2)
  const ball=(a,x,y,z,rx,ry,rz)=>put(a,new T.SphereGeometry(1,12,7).scale(rx,ry,rz),x,y,z)
  const tube=(a,ps,r,n=13)=>put(a,new T.TubeGeometry(new T.CatmullRomCurve3(ps.map(p=>new T.Vector3(...p))),n,r,7),0,0,0)
  function flush(group){
    for(const [a,geos] of parts){
      const mesh=new T.Mesh(mergeGeometries(geos,false),a)
      mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)
      for(const g of geos)g.dispose()
    }
    parts.clear()
  }
  // Continuous guard hoops bind the two individually woven chambers.
  for(let i=0;i<2;i++){
    const y=-.213-.076*i
    band(cane,y,.111,.073)
    for(const s of [-1,1]){
      band(bamboo,y+s*.034,.115,.009)
      ring(cord,y+s*.029,.112,.0016)
      ring(brown,y+s*.036,.115,.0018)
    }
  }
  band(brown,-.331,.104,.009);band(gold,-.326,.112,.003)
  band(red,-.251,.116,.0075)
  band(bamboo,-.171,.118,.018)
  ring(gold,-.177,.117,.0022)
  band(cane,-.161,.11,.006)
  for(const r of [.112,.083,.044])ring(bamboo,-.158,r,.003)
  band(gold,-.158,.026,.005)
  ball(brown,X,-.15,0,.016,.014,.016)
  ball(gold,X,-.137,0,.011,.005,.011)
  for(let i=0;i<8;i++){
    const angle=pi*i/4,s=Math.sin(angle),c=Math.cos(angle)
    put(i%2?brown:red,new T.BoxGeometry(i%2?.009:.018,.156,.004),X+.114*s,-.249,.114*c,0,angle)
    for(const h of [-.185,-.307])ball(gold,X+.116*s,h,.116*c,.0043,.0043,.0043)
  }
  // The two ends of the arch anchor at front and rear. The small horizontal
  // section is wrapped in silk so the hand does not intersect a rigid hoop.
  // The wrist marker lies on the outside of the palm. Seat the wrap between the fingers.
  for(const k of [-1,1]){
    for(const x of [-.005,.005]){
      tube(bamboo,[[x+.019,-.012,k*.029],[x+.004,-.015,k*.068],[x-.029,-.045,k*.109],
        [X+x,-.109,k*.12],[X+x,-.198,k*.121],[X+x,-.238,k*.119]],.0057,16)
    }
    for(let i=0;i<5;i++){
      const y=-.094-.005*i
      put(i%2?red:cord,new T.CylinderGeometry(.012,.012,.004,12),X,y,k*.119)
    }
    put(gold,new T.CylinderGeometry(.013,.013,.01,14),X,-.181,k*.123,pi/2)
    ball(red,X,-.181,k*.129,.006,.006,.004)
    put(red,new T.BoxGeometry(.069,.069,.006),X,-.251,k*.124,0,k<0?pi:0,pi/4)
    put(paper,new T.PlaneGeometry(.068,.068),X,-.251,k*.1275,0,k<0?pi:0,pi/4)
    put(gold,new T.CylinderGeometry(.013,.013,.006,12),.019,-.012,k*.043,pi/2)
  }
  put(red,new T.CylinderGeometry(.012,.012,.084,12),.019,-.012,0,pi/2)
  for(let i=-4;i<=4;i++)put(cord,new T.TorusGeometry(.012,.001,5,12),.019,-.012,i*.008)
  tube(red,[[X,-.174,.129],[X-.045,-.181,.121],[X-.089,-.165,.101],[X-.102,-.176,.066]],.0038)
  flush(handle)
  silk.position.set(X-.102,-.175,.066)
  for(const k of [-1,1]){
    tube(red,[[0,0,0],[k*.026,.011,0],[k*.04,-.005,.002],[k*.023,-.017,.004],[0,0,.005]],.0034)
    tube(red,[[0,-.003,0],[k*.018,-.023,.004],[k*.015,-.044,.005],[0,-.049,.007]],.0027)
  }
  ball(gold,0,0,.004,.008,.007,.007)
  ball(red,0,-.049,.006,.009,.008,.009)
  ball(gold,0,-.061,.006,.007,.006,.007)
  put(red,new T.CylinderGeometry(.005,.012,.058,12),0,-.094,.007)
  put(gold,new T.CylinderGeometry(.007,.007,.006,10),0,-.073,.007)
  flush(silk)
  const grip=new T.Vector3()
  let lastTime=-1,lastZ=0,lag=0
  return function update(visible,time,speed=0){
    handle.visible=!!visible
    if(!visible){lastTime=-1;lag=0;return}
    traveller.leftWrist(grip)
    handle.position.copy(grip)
    const dt=time-lastTime,walk=Math.min(1,Math.abs(speed)/1.8)
    if(lastTime>=0&&dt>0&&dt<.16){
      const target=Math.max(-.198,Math.min(.198,(grip.z-lastZ)*.128/dt))
      lag+=(target-lag)*(1-Math.exp(-12*dt))
    }else if(dt!==0)lag=0
    lastTime=time;lastZ=grip.z
    const clear=Math.min(.282,Math.max(.058,(grip.x+.389)*3.63))
    handle.rotation.set(lag+.016*Math.sin(time*2.07),walk*.044*Math.sin(time*4.85),-clear)
    silk.rotation.set(-lag*1.22,0,clear-.186+.123*walk*Math.sin(time*6.34))
  }
}
