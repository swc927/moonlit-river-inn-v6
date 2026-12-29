// Oil-paper parasols. All the artwork is drawn on the flat paper before folding.
import {suspension} from './living-hall.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {sin,cos,PI}=Math, tau=2*PI, ribs=32
const colors=[
  ['#ed432b','#9a111d','#5a100f','#fff6d7','#ffe2ac'],
  ['#fff2ce','#edc890','#8c4130','#df3342','#b91225'],
  ['#3a7182','#152d50','#142438','#fff9dc','#ffb5af'],
  ['#edb6a9','#d5726e','#7c2d30','#fff5d1','#c11129']
]
function painting(T,id) {
  let seed=7571+id*83
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const [light,shade,edge,petal,bud]=colors[id]
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=768
  const c=canvas.getContext('2d')
  c.scale(.75,.75)
  c.translate(512,512)
  const disk=(x,y,r,col,a=1)=>{
    c.globalAlpha=a;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill();c.globalAlpha=1
  }
  const line=(x,y,x1,y1,w,col)=>{
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke()
  }
  const grad=c.createRadialGradient(-60,-40,25,0,0,512)
  grad.addColorStop(0,shade);grad.addColorStop(.38,light);grad.addColorStop(.87,light);grad.addColorStop(1,shade)
  c.fillStyle=grad;c.fillRect(-512,-512,1024,1024)
  function flower(x,y,r,small){
    c.save();c.translate(x,y);c.rotate(random()*tau)
    if(small){
      disk(0,0,r*.5,edge);disk(0,-r*.29,r*.51,bud);disk(-r*.14,-r*.48,r*.21,petal,.67)
    }else{
      for(let j=0;j<5;j++) {
        c.rotate(tau/5)
        const t=r*(.87+.28*random())
        c.fillStyle=random()<.3?bud:petal;c.globalAlpha=.86+.14*random()
        c.beginPath();c.moveTo(0,0)
        c.bezierCurveTo(-1.1*t,-.71*t,-.39*t,-1.22*t,0,-t)
        c.bezierCurveTo(.47*t,-1.16*t,.85*t,-.61*t,0,0);c.fill()
        line(0,0,0,-r*.68,1.4,'#77341748')
      }
      disk(0,0,r*.26,edge)
      for(let j=0;j<11;j++){
        c.rotate(tau/11)
        const l=(.3+.26*random())*r
        line(0,0,l,0,.92,'#fcce80');disk(l,0,1.35,'#ffd763')
      }
    }
    c.restore()
  }
  // Angular ink bough, tapering brush strokes and uneven blossoms.
  function branch(points,width){
    for(let i=0;i<points.length-1;i++){
      const [x,y]=points[i],[u,v]=points[i+1],r=width*(1-i/points.length)
      line(x,y,u,v,r,'#341c1d');line(x-2,y-2,u-2,v-2,r*.27,'#865439ae')
      for(let j=0;j<13;j++){
        const f=random()
        disk(x+(u-x)*f+(random()-.5)*r,y+(v-y)*f+(random()-.5)*r,r*random()*.25,'#2a1917',.72)
      }
      if(i<1)continue
      for(let j=0;j<3;j++){
        const f=random(),bx=x+(u-x)*f,by=y+(v-y)*f
        const ang=random()*tau,ax=bx+cos(ang)*(14+42*random()),ay=by+sin(ang)*(14+42*random())
        line(bx,by,ax,ay,1.4+random()*2,'#492122')
        flower(ax,ay,12+15*random(),random()<.32)
      }
    }
  }
  c.lineCap='round'
  c.save();c.rotate(id*.86-.5)
  branch([[-463,242],[-374,200],[-318,116],[-264,78],[-187,-50],[-132,-98],[-91,-201],[9,-262],[72,-350]],22)
  branch([[-319,116],[-314,-10],[-255,-96],[-263,-164],[-203,-280],[-204,-354]],13)
  branch([[-184,-59],[-134,-57],[-68,-115],[23,-118],[103,-183]],8)
  branch([[-372,198],[-293,167],[-176,184],[-110,154],[-33,169]],12)
  branch([[526,-23],[373,47],[329,109],[263,142],[220,213],[149,242],[80,311]],16)
  branch([[334,100],[296,52],[296,-53],[258,-125],[197,-182]],11)
  branch([[220,213],[190,162],[95,106],[93,52]],8)
  for(let i=0;i<44;i++){
    const a=random()*tau,d=80+random()*335
    disk(sin(a)*d,cos(a)*d,2+random()*3,random()<.7?petal:bud,.77)
  }
  c.restore()
  // Lacquer edge, gold brocade, oil darkening along the bamboo splines.
  for(const [r,w,col] of [[477,53,edge],[450,5,'#efc179'],[440,2,'#eab05d'],[498,4,'#ffc766'],[56,6,edge],[66,3,'#f9c780']]){
    c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=w;c.strokeStyle=col;c.stroke()
  }
  for(let i=0;i<ribs;i++){
    c.rotate(tau/ribs)
    for(let j=0;j<2;j++){
      c.save();c.rotate((j+.5)*PI/ribs)
      line(-21,475,0,460,2.3,'#f6cc7d');line(0,460,21,475,2.3,'#f6cc7d')
      line(-21,475,0,490,2.3,'#f6cc7d');line(0,490,21,475,2.3,'#f6cc7d')
      disk(0,475,4,'#edc282');c.restore()
    }
    line(0,18,0,507,11,'#7a2b132b');line(0,22,0,508,4,'#51261677')
    line(3,29,3,510,1.6,'#fff0c3a0')
    c.beginPath();c.moveTo(0,0);c.lineTo(0,508);c.lineTo(49.75,505.5);c.fillStyle='#ffffce12';c.fill()
  }
  for(let i=0;i<15500;i++){
    const x=(random()-.5)*1024,y=(random()-.5)*1024
    line(x,y,x+random()*5-2,y+random()*6,.5+random(),random()<.5?'#3007111a':'#fff6b71f')
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}
function craft(T,root,m={},carried=false){
  const V=T.Vector3,vec=(x=0,y=0,z=0)=>new V(x,y,z)
  const base=(color,roughness=.67,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
  const bamboo=base(0xd6934c),varnish=base(0x904724,.44),dark=m.dark||base(0x442520)
  const brass=m.brass||base(0xf5c070,.32,.54),thread=base(0xb71d21),jade=m.jade||base(0x299e8b,.33)
  const papers=[]
  function paper(id){
    if(!papers[id]){
      const map=painting(T,id)
      papers[id]=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffddbe,emissiveIntensity:.31,roughness:.59,side:T.DoubleSide})
    }
    return papers[id]
  }
  const sets=new Map()
  const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,8)
  const pole=new T.CylinderGeometry(1,1,1,5,1,true),gem=new T.SphereGeometry(1,8,5)
  const unit=vec(0,1,0)
  function piece(shape,mat,frame,x,y,z,a=1,b=1,d=1,rot=null){
    const transform=new T.Matrix4().compose(vec(x,y,z),rot||new T.Quaternion(),vec(a,b,d))
    const g=shape.clone().applyMatrix4(transform.premultiply(frame))
    if(!sets.has(mat))sets.set(mat,[])
    sets.get(mat).push(g)
  }
  function rod(frame,a,b,r,mat=bamboo,slim=false){
    const dir=b.clone().sub(a),h=dir.length()
    const mid=a.clone().lerp(b,.5)
    piece(slim?pole:tube,mat,frame,...mid,r,h,r,new T.Quaternion().setFromUnitVectors(unit,dir.normalize()))
  }
  function local(parent,x,y,z,rx=0,ry=0,rz=0,scale=1){
    const t=new T.Matrix4().compose(vec(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),vec(scale,scale,scale))
    return parent.clone().multiply(t)
  }
  function tassel(f,x,y,z){
    piece(tube,thread,f,x,y-.065,z,.005,.13,.005)
    piece(gem,jade,f,x,y-.105,z,.019,.023,.019)
    piece(tube,brass,f,x,y-.142,z,.019,.034,.019)
    for(let j=0;j<6;j++){
      const a=tau*j/6
      rod(f,vec(x+.01*sin(a),y-.156,z+.01*cos(a)),vec(x+.021*sin(a),y-.292-.018*cos(a*2),z+.021*cos(a)),.008,thread,true)
    }
  }
  // A convex cap with alternating peaks and valleys. UVs retain the painted disk.
  const vertices=[],uv=[],triangles=[],segments=ribs*2,rows=[.012,.24,.48,.72,.89,1]
  const curve=r=>-.34*r-.11*r*r
  for(const [j,r] of rows.entries())for(let i=0;i<segments;i++){
    const a=i*tau/segments,x=r*sin(a),z=r*cos(a)
    vertices.push(x,curve(r)-(i%2)*.013*r,z)
    uv.push(.5+x*.49,.5-z*.49)
    if(j>0){
      const k=j*segments+i,n=j*segments+(i+1)%segments
      triangles.push(k-segments,k,n,n,n-segments,k-segments)
    }
  }
  const cap=new T.BufferGeometry()
  cap.setIndex(triangles)
  cap.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  cap.setAttribute('uv',new T.Float32BufferAttribute(uv,2));cap.computeVertexNormals()
  function open(frame,id,shaft=1.48){
    if(id!==null)piece(cap,paper(id),frame,0,0,0)
    for(let j=0;j<ribs;j++){
      const a=j*tau/ribs,point=(r,y)=>vec(r*sin(a),y,r*cos(a))
      const hinge=point(.5,curve(.5)-.012),tip=point(1.016,curve(1)-.014)
      rod(frame,point(.035,-.026),hinge,.007,bamboo,true)
      rod(frame,hinge,tip,.006,bamboo,true)
      rod(frame,point(.016,-.607),hinge,.0055,varnish,true)
      rod(frame,point(.966,curve(.96)),tip,.009,brass,true)
    }
    piece(tube,bamboo,frame,0,-shaft*.5,0,.019,shaft,.019)
    for(const [y,r,h,mat] of [[.028,.044,.078,varnish],[.078,.027,.028,brass],[-.604,.038,.074,varnish],
      [-.56,.035,.017,brass],[-shaft+.07,.032,.195,varnish],[-shaft+.16,.034,.028,brass],[-shaft-.015,.036,.03,brass]]){
      piece(tube,mat,frame,0,y,0,r,h,r)
    }
  }
  function folded(frame,id){
    const shape=cap.clone(),pos=shape.attributes.position
    for(let i=0;i<pos.count;i++){
      const r=rows[Math.floor(i/segments)],a=tau*i/segments
      const w=(.025+.064*r)*(i%2?.63:1)
      pos.setXYZ(i,w*sin(a),-.73*r,w*cos(a))
    }
    shape.computeVertexNormals();piece(shape,paper(id),frame,0,0,0)
    piece(tube,bamboo,frame,0,-.47,0,.014,1.09,.014)
    for(const [y,r,h,mat] of [[-.512,.069,.043,thread],[-.49,.071,.009,brass],[-.79,.023,.026,brass],[.047,.021,.068,varnish]]){
      piece(tube,mat,frame,0,y,0,r,h,r)
    }
  }
  function rack(f,s,outside) {
    const len=outside?2.25:1.33,depth=outside?.68:.5,offset=outside?.25:0
    piece(cube,dark,f,0,.12,offset,len,.082,depth)
    piece(cube,brass,f,0,.15,offset,len+.012,.013,depth+.014)
    for(const end of [-1,1]){
      const z=offset+end*(depth*.5-.029)
      piece(cube,dark,f,0,.7,z,len,.082,.066)
      piece(cube,brass,f,0,.721,z,len+.012,.013,.074)
      piece(cube,dark,f,end*(len*.5-.047),.7,offset,.094,.081,depth)
    }
    for(const end of [-1,1])for(const back of [-1,1]){
      const x=(len/2-.07)*end,z=offset+back*(depth/2-.045)
      piece(cube,dark,f,x,.405,z,.076,.81,.076)
      for(const y of [.055,.215,.765])piece(cube,brass,f,x,y,z,.083,.035,.083)
      piece(gem,varnish,f,x,.848,z,.051,.057,.051)
      if(back===-1&&outside){
        piece(cube,dark,f,x,1.335,z,.066,2.63,.067)
        piece(gem,brass,f,x,2.7,z,.075,.064,.075)
      }
    }
    piece(cube,m.red||varnish,f,0,.413,offset,len-.16,.426,depth-.103)
    for(const end of [-1,1]){
      const z=offset+end*(depth/2-.02)
      for(const j of [-1,1])piece(cube,dark,f,0,.423+.193*j,z,len-.12,.068,.048)
      const n=outside?14:8
      for(let j=0;j<n;j++){
        const x=(j+.5-n*.5)*(len-.23)/n
        piece(cube,dark,f,x,.415,z,.026,.374,.053)
        piece(gem,brass,f,x,.415,z,.021,.022,.037)
      }
    }
    const n=outside?10:6
    for(let j=0;j<n;j++){
      const lean=(j/(n-1)-.5)
      folded(local(f,lean*(len-.405),1.32+.145*sin(j*2.7),offset+.069+.025*cos(j*2),.072,0,-lean*.45),
        (j+(s<0?2:1))%4)
    }
    if(outside) {
      piece(cube,m.wood||dark,f,0,2.56,-.04,len+.29,.109,.118)
      piece(cube,dark,f,0,1.89,-.04,len-.09,.067,.062)
      for(const end of [-1,1]){
        piece(cube,brass,f,end*(len/2+.11),2.56,-.04,.052,.121,.14)
        tassel(f,end*(len/2+.115),2.5,.016)
        const pair=local(f,end*.652,2.025,.581,1.34,end*.115,.09*end,.636)
        open(pair,end===s?0:1,1.29)
        rod(new T.Matrix4(),vec(0,-1.2,0).applyMatrix4(pair),vec(end*.65,1.89,-.04).applyMatrix4(f),.013,brass)
      }
      const crown=local(f,.08,2.917,-.417,.214,-.2,-.115,.819)
      open(crown,s===1?3:2,3.62)
      open(local(f,0,.883,1.221,1.38,-.11,-.05,.549),s===1?2:3,1.36)
      for(const end of [-1,1])open(local(f,end*.913,.576,1.15,1.19,end*.14,end*.21,.42),end===s?1:0,1.1)
      for(const end of [-1,1])rod(new T.Matrix4(),vec(0,-.58,0).applyMatrix4(crown),vec(.912*end,2.55,-.04).applyMatrix4(f),.021,dark)
      for(const end of [-1,1])rod(f,new T.Vector3(.913*end,.576,1.15),new T.Vector3(.926*end,.426,.47),.028,dark)
      rod(f,new T.Vector3(0,.883,1.22),new T.Vector3(0,.7,.46),.031,dark)
    }else{
      rod(f,new T.Vector3(.079,1.836,-.29),new T.Vector3(.079,.73,-.199),.026,dark)
      open(local(f,.079,1.836,.005,1.345,.026,s*.08,.563),s>0?1:0,.92)
    }
  }
  function finish(){
    for(const [mat,geos] of sets){
      const obj=new T.Mesh(mergeGeometries(geos),mat)
      obj.receiveShadow=true;obj.castShadow=carried||papers.includes(mat)
      root.add(obj)
      for(const g of geos)g.dispose()
    }
    sets.clear()
  }
  return {local,rod,open,rack,tassel,finish,papers,brass,dark,cap,paper}
}

export function parasols(T,scene,m,block,outside=false){
  const root=new T.Group(),identity=new T.Matrix4()
  root.name=outside?'Oil-paper umbrella stalls':'Hanging oil-paper canopies'
  scene.add(root)
  const {local,rack,finish,papers,dark,cap,paper}=craft(T,root,m)
  const rigs=[]
  for(const s of [-1,1]){
    if(outside){
      rack(local(identity,s*4.8,0,8,0,-s*PI/2),s,true)
      block(s*4.8,8,1.31,1.36,2.99)
    }else{
      rack(local(identity,s*4.5,0,9.57,0,PI),s,false)
      block(s*4.5,9.57,.74,.42,2.36)
      for(const [x,y,z,r,id,pitch] of [
        [2.924,4.639,4.374,.762,s<0?1:0,2.09],
        [4.88,4.52,4.62,.635,s<0?0:2,1.86],
        [2.797,3.31,3.354,.623,s<0?3:1,1.93],
        [5.59,3.51,3.46,.605,s<0?2:3,2.16]
      ]){
        const f=local(identity,s*x,y,z,pitch,-.63*s,.24*s,r)
        const tip=new T.Vector3(0,-.45,1).applyMatrix4(f)
        const hook=new T.Vector3(0,-.45,-1).applyMatrix4(f)
        const anchor=hook.clone();anchor.y=7.8
        const center=new T.Vector3().setFromMatrixPosition(f)
        const rig=suspension(anchor,center,tip)
        const thread=new T.Matrix4().makeScale(.006,anchor.y-hook.y,.006)
        thread.setPosition(hook.x,(hook.y+anchor.y)/2,hook.z)
        let lamp=null,distance=Infinity
        for(const l of scene.userData.hallLanterns||[]){
          const d=l.center.distanceToSquared(center)
          if(d<distance){lamp=l;distance=d}
        }
        rigs.push({id,f,thread,rig,lamp,tip:new T.Matrix4().setPosition(tip)})
      }
    }
  }
  finish()
  if(outside)return (time,daylight)=>{
    for(const paper of papers)if(paper)paper.emissiveIntensity=.13+.27*(1-daylight)+.012*sin(time*1.7)
  }
  // Separate the folds, their bamboo support and the pendant. Geometry is
  // shared across the eight hanging canopies and only matrices move each frame.
  const batches=[],matrix=new T.Matrix4(),color=new T.Color()
  function batch(geo,mat,part,members=rigs){
    const mesh=new T.InstancedMesh(geo,mat,members.length)
    mesh.receiveShadow=true
    mesh.name='Oil paper · '+part
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    root.add(mesh)
    batches.push({mesh,part,members})
  }
  const skeleton=new T.Group(),frame=craft(T,skeleton,m)
  frame.open(identity,null,.9)
  frame.finish()
  for(const obj of skeleton.children)batch(obj.geometry,obj.material,'f')
  const trim=new T.Group(),end=craft(T,trim,m)
  end.tassel(identity,0,0,0)
  end.finish()
  for(const obj of trim.children)batch(obj.geometry,obj.material,'tip')
  batch(new T.CylinderGeometry(1,1,1,5),dark,'thread')
  for(let i=0;i<4;i++){
    const a=paper(i)
    a.bumpMap=a.map;a.bumpScale=.0012;a.roughness=.51
    a.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        #ifdef USE_COLOR
          vec2 uvPaper=vMapUv-.5;
          float warmEdge=1.-smoothstep(.06,.58,length(uvPaper-vec2(.14,-.23)));
          totalEmissiveRadiance *= vColor.rgb * (.82+warmEdge*.82);
        #endif`)
    }
    batch(cap,a,'f',rigs.filter(r=>r.id===i))
  }
  return (time,daylight)=>{
    for(const r of rigs)r.rig.update(time)
    for(const a of papers)a.emissiveIntensity=.154+.31*(1-daylight)
    for(const {mesh,part,members} of batches){
      for(const [index,r] of members.entries()){
        const motion=part==='tip'?r.rig.fringe:r.rig.movement
        mesh.setMatrixAt(index,matrix.multiplyMatrices(motion,r[part]))
        if(mesh.geometry===cap){
          const d=r.lamp?r.rig.position.distanceTo(r.lamp.position):1
          const exposure=.78+.245*(r.lamp?.power??1)/Math.max(.69,d)
          mesh.setColorAt(index,color.setRGB(exposure,exposure*.966,exposure*.892))
        }
      }
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
    }
  }
}

export function carry(T,traveller) {
  const rig=new T.Group()
  rig.name='Carried plum-blossom parasol'
  const {local,open,finish,tassel}=craft(T,rig,{},true)
  const f=local(new T.Matrix4(),0,1.226,0,0,.21,0,.676)
  open(f,0,1.91)
  tassel(new T.Matrix4(),0,-.069,0)
  finish()
  traveller.root.add(rig)
  rig.visible=false
  const hand=new T.Vector3()
  return (visible,time,speed)=>{
    rig.visible=visible
    traveller.holdParasol(visible,hand)
    if(!visible)return
    rig.position.copy(hand)
    rig.rotation.set(.296+.009*sin(time*2.4),0,.114+.023*sin(time*1.5)+Math.min(speed,2)*.008*cos(time*4.3))
  }
}
