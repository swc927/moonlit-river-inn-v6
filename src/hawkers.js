import * as T from 'three'
import {paint,sign,PI} from './materials.js'
import {kitchen} from './kitchen.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Positive local Z faces the customer. Vendors and carts share the same anchor.
export const stalls=[
  [4.56,11.56,-PI/2,'灌汤包','Soup buns',0x9e1714],
  [-4.56,11.56,PI/2,'桂花糖粥','Osmanthus porridge',0x12605b],
  [13.45,9.45,PI,'梅花糕','Plum blossom cakes',0x952938],
  [-13.45,9.45,PI,'大肉面','Pork noodles',0x214362],
  [13.45,-9.45,0,'糖葫芦','Candied hawthorn',0x933021],
  [-13.45,-9.45,0,'现炸油条','Fried dough',0x4a512a]
]
export function hawkers(scene,m,path,vendor){
  const material=(color,roughness=.62,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
  const iron=material(0x261d19,.45,.4)
  const lamp=material(0xffc45d);lamp.emissive.set(0xff8631)
  const heat=material(0xff7216);heat.emissive.set(0xfb3d09)
  const items=new Map(),updates=[]
  const cooks=kitchen(scene,{...m,heat},stalls)
  const matrix=new T.Matrix4(),local=new T.Object3D()
  function at(geo,mat,x,y,z,rx=0,ry=0,rz=0){
    if(!items.has(mat))items.set(mat,[])
    local.position.set(x,y,z);local.rotation.set(rx,ry,rz);local.updateMatrix()
    geo.applyMatrix4(local.matrix).applyMatrix4(matrix)
    items.get(mat).push(geo.index?geo.toNonIndexed():geo)
  }
  const box=(a,x,y,z,w,h,d,...q)=>at(new T.BoxGeometry(w,h,d),a,x,y,z,...q)
  const stick=(a,x,y,z,r,h,rot=0)=>at(new T.CylinderGeometry(r,r,h,10),a,x,y,z,0,0,rot)
  const ball=(a,x,y,z,r,h=r,d=r,ry=0)=>at(new T.SphereGeometry(1,9,6).scale(r,h,d),a,x,y,z,0,ry)
  const ring=(a,x,y,z,r,w)=>at(new T.TorusGeometry(r,w,5,22),a,x,y,z,PI/2)
  const turned=(a,x,y,z,profile)=>at(new T.LatheGeometry(profile.map(([u,v])=>new T.Vector2(u,v)),24),a,x,y,z)
  const canvas=paint(512,256,c=>{
    c.fillStyle='#ecd9c2';c.fillRect(0,0,512,256)
    for(let j=0;j<256;j++){
      c.fillStyle=j%2?'#fff9df30':'#6f402612'
      c.fillRect(0,j,512,1)
    }
    for(let x=0;x<512;x+=4){
      c.fillStyle=x%16?'#ffffff24':'#3008051a';c.fillRect(x,0,1,256)
    }
    c.lineWidth=2.7;c.strokeStyle='#fff3d3be'
    for(let x=0;x<512;x+=64)for(let y=0;y<256;y+=64){
      c.save();c.translate(x+32,y+32)
      for(let i=0;i<6;i++){
        c.beginPath();c.ellipse(13,0,11,4.2,0,0,PI*2);c.stroke()
        c.rotate(PI/3)
      }
      c.restore()
    }
  })
  for(const [i,[x,z,yaw,label,,color]] of stalls.entries()){
    const M=new T.Matrix4().makeRotationY(yaw).setPosition(x,0,z)
    matrix.copy(M)
    const rotated=i<2
    path.block(x,z,rotated?.945:1.292,rotated?1.32:.93,2.97)
    const attendant=new T.Vector3(0,0,-.43).applyMatrix4(M)
    updates.push(vendor(T,scene,m,...attendant,yaw+PI,i+6))
    const cloth=material(color,.91);cloth.map=canvas;cloth.color.multiplyScalar(1.28)
    const gold=m.brass
    for(const s of [-1,1]){
      for(const dz of [-.74,.705]){
        stick(m.dark,s*1.195,1.194,dz,.048,2.388)
        for(let h of [.14,.87,2.14])stick(gold,s*1.195,h,dz,.061,.044)
      }
      box(m.wood,0,2.26,s*.762,2.68,.104,.092)
      // Handcart wheels with brass hubs, individual spokes and iron tyres.
      for(const [r,w,a] of [[.359,.028,m.wood],[.387,.009,iron],[.313,.012,gold]])
        at(new T.TorusGeometry(r,w,6,24),a,s*1.144,.395,.341,0,PI/2)
      for(let j=0;j<6;j++)box(m.wood,s*1.144,.395,.341,.033,.686,.028,j*PI/6)
      ball(gold,s*1.164,.395,.341,.066)
      for(let j=0;j<2;j++)box(m.dark,s*.986,.424,.08+j*.66,.088,.85,.088)
      box(m.dark,s*1.025,1.14,-.775,.087,2.2,.087)
      // Paired paper lanterns, fine bamboo hoops and silk tassels.
      const lx=s*1.081
      stick(m.rope,lx,2.138,.897,.011,.322)
      ball(lamp,lx,1.894,.897,.15,.211,.15)
      for(let j=-3;j<=3;j++)ring(m.red,lx,1.894+.047*j,.897,.15*Math.sqrt(1-(.047*j/.211)**2),.004)
      for(const q of [-1,1])stick(m.dark,lx,1.894+q*.2,.897,.083,.049)
      stick(m.red,lx,1.566,.897,.019,.211);stick(gold,lx,1.617,.897,.028,.05)
      const glow=new T.Sprite(new T.SpriteMaterial({map:m.halo,transparent:true,opacity:.64,color:0xff8024,depthWrite:false,blending:T.AdditiveBlending}))
      glow.scale.setScalar(1.44);glow.position.set(lx,1.89,.897).applyMatrix4(M);scene.add(glow)
      box(cloth,0,2.502,s*.482,2.843,.048,1.089,s*.391)
      for(let j=-6;j<=6;j++)box(gold,j*.223,2.532,s*.482,.014,.011,1.092,s*.391)
    }
    box(m.wood,0,2.724,0,2.93,.069,.081)
    box(m.dark,0,.622,.346,2.25,.479,.796)
    for(let i=-2;i<=2;i++){
      box(m.wood,i*.437,.623,.749,.397,.396,.039)
      box(cloth,i*.437,.616,.779,.34,.324,.022)
      box(gold,i*.437,.616,.796,.152,.152,.024,0,0,.785)
      box(m.red,i*.437,.616,.813,.114,.114,.013,0,0,.785)
    }
    box(m.wood,0,.881,.352,2.412,.09,.894)
    box(gold,0,.883,.805,2.412,.016,.013)
    // A sewn valance bends outwards under its own weighted piping.
    for(let j=-6;j<=6;j++){
      const h=.184+.016*Math.cos(j*2)
      const g=new T.BoxGeometry(.213,h,.018,8,3,1),p=g.attributes.position
      for(let n=0;n<p.count;n++){
        const u=p.getX(n),fall=(h/2-p.getY(n))/h
        p.setXYZ(n,u,p.getY(n)+fall*.019*Math.cos(29*u+PI),p.getZ(n)+fall*(.018+.014*Math.cos(u*30)))
      }
      g.computeVertexNormals()
      at(g,cloth,j*.215,2.308-h/2,.995)
      if(Math.abs(j)>=4){
        const pts=[]
        for(let n=0;n<=8;n++){
          const u=.026*n-.104
          pts.push(new T.Vector3(j*.215+u,2.317-h+.019*Math.cos(29*u+PI),1.022+.014*Math.cos(u*30)))
        }
        at(new T.TubeGeometry(new T.CatmullRomCurve3(pts),9,.005,4),gold,0,0,0)
        ball(gold,j*.215,2.223,1.023,.018,.018,.005)
      }
    }
    box(m.dark,0,2.265,1.052,1.604,.481,.073)
    at(new T.PlaneGeometry(1.564,.442),sign(label,false,i%2===1),0,2.269,1.094)
    for(const s of [-1,1]){
      stick(m.rope,s*.641,2.407,1.043,.008,.174)
      ball(gold,s*.641,2.477,1.094,.021,.019,.011)
      box(m.dark,s*1.03,2.273,.011,.059,.071,1.514)
      for(const v of [-.74,.705]){
        for(let k=0;k<5;k++)stick(m.rope,s*1.195,2.1+k*.019,v,.06,.016)
      }
    }
    for(let j=0;j<3;j++)box(m.wood,0,.63+j*.26,-.794,2.35,.236,.086)
    for(let j=0;j<4;j++){
      const u=-.97+.149*j
      turned(j%2?m.jade:m.red,u,1.309,-.774,[[.044,0],[.067,.106],[.034,.161],[.038,.19],[0,.191]])
      stick(m.rope,u,1.506,-.774,.035,.021)
    }
    box(m.dark,0,1.284,-.762,2.23,.062,.197)
    cooks.serve(i,M)
  }
  for(const [mat,geos] of items){
    const mesh=new T.Mesh(mergeGeometries(geos),mat)
    mesh.receiveShadow=true;mesh.castShadow=![lamp,heat].includes(mat)
    scene.add(mesh);for(const g of geos)g.dispose()
  }
  const simmer=cooks.simmer()
  return (t,day,speaking,buyer)=>{
    updates.forEach((u,i)=>u(t,day,speaking===i,buyer))
    lamp.emissiveIntensity=2.18-1.26*day+.089*Math.sin(3.21*t)
    heat.emissiveIntensity=1.68+.45*Math.sin(t*11.28)
    simmer(t)
  }
}
