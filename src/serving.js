import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export const teaColors=[0xb68b29,0xd49429,0x92380e]
export const portions=[[.052,-.435],[.008,-.51],[.096,-.51]]

// Also used by the left arm so the hand stays on the handle throughout.
export function pourPose(phase){
  const ease=(a,b)=>{
    const t=Math.min(1,Math.max(0,(phase-a)/(b-a)))
    return t*t*(3-2*t)
  }
  const carry=ease(.142,.28)-ease(.726,.868)
  const lift=ease(.115,.243)-ease(.767,.9)
  const tilt=ease(.177,.32)-ease(.681,.824)
  return {x:-.198+.242*carry,y:.837+.269*lift,z:-.519+.074*carry,yaw:-.31+.16*carry,tilt:-.93*tilt}
}

// The tray is in the diner's local frame, facing -Z. The three servings, held
// objects and liquids are separate batches so no geometry is rebuilt at runtime.
export function serving(T,scene,m){
  const root=new T.Group()
  root.name='食案 · supper and tea'
  root.visible=false
  scene.add(root)
  const pi=Math.PI,tau=pi*2,up=pi/2,both=[-1,1],V=T.Vector3
  let seed=38798
  const rand=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  function paint(w,h,draw){
    const el=document.createElement('canvas')
    el.width=w;el.height=h
    draw(el.getContext('2d'),w,h)
    const map=new T.CanvasTexture(el)
    map.anisotropy=6;map.colorSpace=T.SRGBColorSpace
    return map
  }
  const grain=paint(256,256,(c,w,h)=>{
    c.fillStyle='#fff';c.fillRect(0,0,w,h)
    for(let i=0;i<6000;i++){
      c.fillStyle=rand()<.62?'#753a201b':'#b08c6629'
      c.fillRect(rand()*w,rand()*h,rand()*3,rand()*3)
    }
  })
  const china=paint(1024,384,(c,w,h)=>{
    c.fillStyle='#fffef2';c.fillRect(0,0,w,h)
    c.fillStyle='#123b78';c.strokeStyle='#1f589e'
    for(const y of [14,95,238,367]){
      c.fillRect(0,y,w,6);c.fillRect(0,y+11,w,2)
    }
    for(const [y,k] of [[57,1],[171,1.86],[311,1.23]]){
      c.lineWidth=2.9
      c.beginPath()
      for(let x=0;x<w;x+=2)c.lineTo(x,y+12*k*Math.sin(x*tau/128))
      c.stroke()
      for(let j=0;j<16;j++){
        c.save();c.translate(32+j*64,y+(j%2?-11:11)*k);c.scale(1.1,k*.74)
        for(let i=0;i<6;i++){
          c.rotate(tau/6);c.fillStyle=i%2?'#4067a4':'#153775'
          c.beginPath();c.moveTo(0,2);c.bezierCurveTo(14,10,5,19,0,22);c.bezierCurveTo(-9,21,-9,11,0,2);c.fill()
        }
        c.fillStyle='#f9db90';c.beginPath();c.arc(0,0,4,0,tau);c.fill();c.restore()
      }
    }
  })
  const cloth=paint(1024,576,(c,w,h)=>{
    c.fillStyle='#134448';c.fillRect(0,0,w,h)
    for(let j=0;j<=11;j++)for(let i=0;i<22;i++){
      c.save();c.translate(i*48+(j%2?0:24),j*54)
      for(let k=0;k<6;k++){
        c.rotate(tau/6);c.lineWidth=1.6;c.strokeStyle='#c2ab6538'
        c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(11,11,0,24);c.quadraticCurveTo(-11,11,0,1);c.stroke()
      }
      c.restore()
    }
    for(let x=0;x<w;x+=2){c.fillStyle='#ac875421';c.fillRect(x,0,1,h)}
    for(let y=0;y<h;y+=3){c.fillStyle='#0115142a';c.fillRect(0,y,w,1)}
    for(let k=0;k<4;k++){
      c.save();c.translate(k%2?w:0,k>1?h:0);c.scale(k%2?-1:1,k>1?-1:1)
      c.strokeStyle='#efd792';c.lineWidth=4;c.stroke(new Path2D('M13 110V43H47V76H74V13H51V30H111 M12 12H34V26H23V51 M70 74H94V58H84'))
      c.restore()
    }
    c.strokeStyle='#d39e60'
    for(const d of [5,12,23]){c.lineWidth=d===12?4:2;c.strokeRect(d,d,w-2*d,h-2*d)}
  })
  const ao=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48)
    g.addColorStop(0,'#0d0401de');g.addColorStop(.41,'#180903a1');g.addColorStop(.77,'#1b08052c');g.addColorStop(1,'#0000')
    c.fillStyle=g;c.fillRect(0,0,96,96)
  })})
  const material=(params)=>new T.MeshStandardMaterial(params)
  const fabric=material({map:cloth,roughness:.83})
  const glaze=material({map:china,roughness:.181,emissive:0xd5eaff,emissiveMap:china,emissiveIntensity:.051})
  const dry=material({vertexColors:true,map:grain,bumpMap:grain,bumpScale:.00019,roughness:.563})
  const wet=material({vertexColors:true,roughness:.164})
  const deep=material({vertexColors:true,roughness:.29,metalness:.07})
  const sugar=material({vertexColors:true,roughness:.108,metalness:.04})
  const cobalt=[wet,0x153c79],white=[wet,0xfff9e3],gold=[deep,0xeab655]
  const lacquer=[deep,0x8f2014],ebony=[deep,0x3b180e],wood=[dry,0xc68644],pale=[dry,0xefbb70]
  const green=[dry,0x588529],leek=[wet,0x91bf47],cream=[dry,0xffe7c4],amber=material({color:teaColors[0],roughness:.145})
  const black=[wet,0x291720],bean=[wet,0x772022],grainRice=[wet,0xffedc5]
  let pose=new T.Matrix4(),batch=null
  const colors=new Map()
  function part(name,fn,container=root){
    const group=new T.Group(),old=batch
    group.name=name;container.add(group)
    batch=new Map();fn()
    for(const [a,geos] of batch){
      const mesh=new T.Mesh(mergeGeometries(geos,false),a)
      mesh.receiveShadow=a!==ao
      mesh.castShadow=a===dry||a===glaze
      group.add(mesh)
      geos.forEach(g=>g.dispose())
    }
    batch=old
    return group
  }
  const basis=(x,y,z,rx,ry,rz)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)
  function at(x,y,z,ry,fn,rx=0,rz=0){
    const prev=pose;pose=pose.clone().multiply(basis(x,y,z,rx,ry,rz));fn();pose=prev
  }
  function add(a,g,x,y,z,rx=0,ry=0,rz=0){
    if(Array.isArray(a)){
      const [base,id]=a
      if(!colors.has(id))colors.set(id,new T.Color(id))
      const color=colors.get(id),v=new Float32Array(g.attributes.position.count*3)
      for(let j=0;j<v.length;j+=3)color.toArray(v,j)
      g.setAttribute('color',new T.BufferAttribute(v,3))
      a=base
    }
    g.applyMatrix4(basis(x,y,z,rx,ry,rz).premultiply(pose))
    if(!batch.has(a))batch.set(a,[])
    batch.get(a).push(g)
  }
  const box=(a,x,y,z,w,h,d,ry=0,rz=0,rx=0)=>add(a,new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz)
  const disk=(a,x,y,z,r,h,n=26)=>add(a,new T.CylinderGeometry(r,r,h,n),x,y,z)
  const orb=(a,x,y,z,rx,ry,rz,rot=0,n=11,tilt=0)=>add(a,new T.SphereGeometry(1,n,Math.max(5,n>>1)).scale(rx,ry,rz),x,y,z,0,rot,tilt)
  const lathe=(a,p,x=0,y=0,z=0,n=40)=>add(a,new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),n),x,y,z)
  const ring=(a,x,y,z,r,wire,n=32)=>add(a,new T.TorusGeometry(r,wire,6,n),x,y,z,up)
  const aoSpot=(x,y,z,w,d=w)=>add(ao,new T.PlaneGeometry(w,d),x,y+.00031,z,-up)
  const tube=(a,points,r,n=10,sides=7)=>add(a,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new V(...q))),n,r,sides),0,0,0)
  function rod(a,p,q,r,end=r,sides=10){
    const v=new V(...p),to=new V(...q),delta=to.clone().sub(v)
    const g=new T.CylinderGeometry(end,r,delta.length(),sides)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),delta.normalize()))
    const c=v.add(to).multiplyScalar(.5)
    add(a,g,c.x,c.y,c.z)
  }
  const base=.837, ox=.052,oz=-.474,cx=.255,cz=-.413
  part('Lacquer tray · cloud brocade',()=>{
    box(m.dark||ebony,.033,.829,-.497,.653,.011,.352)
    add(fabric,new T.PlaneGeometry(.646,.345),.033,.8364,-.497,-up)
    for(const s of both){
      box(lacquer,.033+s*.326,.836,-.497,.008,.021,.359)
      if(s<0)box(lacquer,.033,.836,-.497+s*.175,.653,.021,.008)
      else for(const [x,w] of [[-.0555,.476],[.289,.141]])box(lacquer,x,.836,-.322,w,.021,.008)
      box(gold,.033+s*.325,.8468,-.497,.0026,.0013,.356)
      if(s<0)box(gold,.033,.8468,-.497+s*.175,.653,.0013,.0026)
      else for(const [x,w] of [[-.0555,.476],[.289,.141]])box(gold,x,.8468,-.322,w,.0013,.0026)
      for(const t of both){
        box(gold,.033+s*.312,.842,-.497+t*.175,.032,.011,.009)
        box(gold,.033+s*.326,.842,-.497+t*.159,.009,.011,.036)
      }
    }
    aoSpot(ox,.8366,oz,.282,.27)
    // Tiny dish of pickled ginger and chives.
    at(-.164,base,-.377,0,()=>{
      aoSpot(0,0,0,.123,.104)
      lathe(glaze,[[0,0],[.032,0],[.052,.02],[.052,.024],[.049,.025],[.043,.016],[.029,.009],[0,.009]])
      ring(cobalt,0,.024,0,.051,.0013)
      disk([wet,0x6d2814],0,.012,0,.036,.003,26)
      for(let i=0;i<9;i++){
        const a=i*2.41,r=.021*Math.sqrt(i/9)
        orb([wet,i%2?0xffaba4:0xffdec4],r*Math.cos(a),.016+i*.0015,r*Math.sin(a),.018,.0024,.009,a,12,(rand()-.5)*.44)
      }
      for(let i=-2;i<=2;i++)box(leek,.005*i,.031,.001*i,.002,.002,.019,i*.43)
    })
    // A pair of celadon leaf rests with gold-painted veins.
    at(.196,base,-.521,0,()=>{
      orb([wet,0x57867a],0,.006,0,.029,.007,.009,0,14)
      box(gold,0,.012,0,.044,.001,.001)
    })
  })
  const potShadow=part('Teapot shadow',()=>aoSpot(0,0,0,.196,.204))
  // The handle, twig spout and body move together in their own local frame.
  const pot=part('Blue and white teapot',()=>{
    lathe(glaze,[[.034,0],[.038,.007],[.063,.019],[.073,.046],[.071,.068],[.056,.09],[.037,.097],[.038,.103],[.028,.108],[0,.108]])
    for(const [y,r] of [[.007,.038],[.021,.065],[.08,.064],[.095,.043],[.102,.039]])ring(cobalt,0,y,0,r,.00133)
    lathe(white,[[.039,.103],[.04,.108],[.034,.112],[.021,.117],[0,.118]])
    ring(gold,0,.108,0,.039,.0011)
    orb(cobalt,0,.122,0,.012,.01,.012)
    tube(cobalt,[[-.054,.086,0],[-.093,.094,0],[-.106,.054,0],[-.082,.026,0],[-.052,.031,0]],.006,18,9)
    const p=[[.048,.044,0],[.089,.066,0],[.106,.092,0],[.119,.102,0]]
    for(let i=0;i<3;i++)rod(i===1?glaze:white,p[i],p[i+1],[.024,.015,.011][i],[.015,.011,.01][i],18)
    at(.119,.102,0,0,()=>{
      ring(cobalt,0,.001,0,.01,.00155,18)
      disk(black,0,.001,0,.009,.001,16)
    },0,-.907)
  })
  const cup=part('Cobalt rim tea cup',()=>{
    aoSpot(cx,.8368,cz,.117,.113)
    lathe(glaze,[[.023,0],[.023,.006],[.027,.009],[.035,.021],[.041,.04],[.044,.058],[.041,.058],[.038,.041],[.032,.022],[.025,.013],[.021,.01],[0,.01]],cx,base,cz)
    ring(cobalt,cx,.8944,cz,.0426,.00197)
    ring(cobalt,cx,.8465,cz,.027,.00124)
    ring(gold,cx,.8902,cz,.0433,.00068)
  })
  const teaSurface=part('Amber tea',()=>{
    disk(amber,0,0,0,1,.0015,40)
    add([wet,0xf1b942],new T.TorusGeometry(.986,.012,6,32).scale(1,1,.034),0,.00061,0,up)
    for(let i=0;i<12;i++){
      const a=1.2+rand()*.92
      orb([wet,0xffce6b],.852*Math.cos(a),.00083,.852*Math.sin(a),.016+rand()*.043,.00074,.023,a,7)
    }
    for(let i=0;i<3;i++)orb([wet,0x594a0f],-.24+i*.17,.00085,-.468+rand()*.48,.137,.00057,.046,i+.072,8)
    for(let j=0;j<3;j++){
      const glint=new T.RingGeometry(.905,.939,19,1,.629+j*.246,.17+.062*j)
      add([wet,0xffd478],glint,0,.00089,0,-up)
    }
  },cup)
  const ripple=part('Refill ripple',()=>ring([wet,0xeac364],0,0,0,1,.021,32),cup)
  const echo=ripple.clone()
  cup.add(echo)
  const splash=part('Tea splash',()=>{
    ring([wet,0xffc45b],0,.001,0,.005,.0019,14)
    for(let j=0;j<6;j++){
      const a=j*tau/6
      orb([wet,0xffcf70],.007*Math.cos(a),.003+.002*Math.sin(4*a),.007*Math.sin(a),.0011,.002,.0011,0,7)
    }
  },cup)
  // Reuse one indexed tube, clipping the leading and trailing ends to the
  // time each drop spends in flight. Its origin follows the moving spout.
  const sections=20,sides=10
  const jet=new T.CylinderGeometry(1,1,1,sides,sections,true)
  const stream=new T.Mesh(jet,material({vertexColors:true,roughness:.12,emissive:0x6c2c01,
    transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide}))
  stream.name='Pouring amber tea'
  stream.frustumCulled=false
  root.add(stream)
  const jetPosition=jet.attributes.position
  jetPosition.setUsage(T.DynamicDrawUsage)
  const tint=new Float32Array(jetPosition.count*3)
  const edge=new T.Color(0xffdc82),body=new T.Color(0xe58b1e),shade=new T.Color(0x973903)
  for(let i=0;i<jetPosition.count;i++){
    const side=i%(sides+1)%sides
    ;(side===1||side===7?edge:side===4||side===9?shade:body).toArray(tint,i*3)
  }
  jet.setAttribute('color',new T.BufferAttribute(tint,3))
  const tip=new V()
  function pour(p,ty,tr){
    const ease=(a,b)=>T.MathUtils.smoothstep(p,a,b)
    const pose=pourPose(p)
    const lift=(pose.y-base)/.269
    pot.position.set(pose.x,pose.y,pose.z)
    pot.rotation.set(0,pose.yaw,pose.tilt,'YXZ')
    potShadow.position.set(-.19,.8367,-.501)
    potShadow.visible=lift<.8
    potShadow.scale.setScalar(Math.max(0,1-1.25*lift))
    const head=Math.min(1,(p-.28)/.062),tail=Math.max(0,(p-.665)/.062)
    stream.visible=head-tail>1e-6
    if(stream.visible){
      pot.updateMatrix()
      tip.set(.1198,.1026,0).applyMatrix4(pot.matrix)
      const strength=.15+.85*Math.min(ease(.28,.325),1-ease(.655,.727))
      for(let row=0;row<=sections;row++){
        const f=tail+(head-tail)*row/sections
        const r=(.0062-.0027*f)*strength*(1+.059*Math.sin(f*18-p*216))
        const x=tip.x+(cx-tip.x)*f,y=tip.y+(ty-.001-tip.y)*(.08*f+.92*f*f),z=tip.z+(cz-tip.z)*f
        for(let j=0;j<=sides;j++){
          const a=tau*j/sides
          jetPosition.setXYZ(row*(sides+1)+j,x+r*Math.sin(a),y,z+r*Math.cos(a))
        }
      }
      jetPosition.needsUpdate=true
      jet.computeVertexNormals()
    }
    const impact=p-.342
    splash.visible=impact>0&&p<.741
    if(splash.visible){
      splash.position.set(cx,ty+.0006,cz)
      splash.rotation.y=impact*19
      splash.scale.setScalar((.93+.16*Math.sin(impact*123))*(1-ease(.707,.741)))
    }
    for(const wave of [ripple,echo]){
      const cycle=impact*8-(wave===echo?.5:0)
      const f=cycle%1
      wave.visible=cycle>0&&p<.852
      if(!wave.visible)continue
      wave.position.set(cx,ty+.0012,cz)
      wave.scale.setScalar((.158+.747*f)*tr)
      wave.scale.y*=1-ease(.716,.852)
    }
  }
  const sticks=part('Bamboo chopsticks',()=>{
    for(const x of [.19,.202]){
      rod(pale,[x,.853,-.578],[x,.845,-.412],.00204,.00347)
      rod(lacquer,[x,.845,-.412],[x,.841,-.323],.00347,.00392)
      for(const z of [-.403,-.396,-.333])rod(gold,[x,.841+(-z-.323)*.045,z],[x,.841+(-z-.323)*.045,z-.003],.00411)
    }
  })
  const spoon=part('Porcelain spoon',()=>{
    const g=new T.SphereGeometry(1,28,10,0,tau,pi/2,pi/2).scale(.025,.01,.042)
    add(white,g,.201,.856,-.528)
    const gh=new T.SphereGeometry(1,28,10,0,tau,pi/2,pi/2).scale(.023,.008,.04)
    const idx=gh.index.array,norm=gh.attributes.normal.array
    for(let i=0;i<idx.length;i+=3)[idx[i],idx[i+2]]=[idx[i+2],idx[i]]
    for(let i=0;i<norm.length;i++)norm[i]*=-1
    add(white,gh,.201,.856,-.528)
    add(cobalt,new T.TorusGeometry(1,.042,5,30).scale(.024,.041,.026),.201,.856,-.528,up)
    tube(white,[[.201,.852,-.499],[.201,.86,-.466],[.201,.876,-.369]],.007,14,9)
    orb(cobalt,.201,.876,-.369,.009,.007,.014)
    rod(gold,[.201,.874,-.383],[.201,.8736,-.386],.00733)
  })
  const bunDish=part('Woven bamboo steamer',()=>at(ox,base,oz,0,()=>{
    lathe(wood,[[.101,0],[.118,0],[.12,.006],[.12,.097],[.114,.098],[.11,.091],[.11,.036],[.101,.036]],0,0,0,52)
    for(const [h,tint] of [[.005,ebony],[.015,pale],[.029,wood],[.067,wood],[.085,pale],[.095,pale]]){
      ring(tint,0,h,0,.119,.0029,44)
    }
    for(let j=0;j<12;j++)at(0,0,0,j*tau/12,()=>{
      box(pale,0,.05,.119,.011,.067,.0048)
      for(const h of [.029,.075])orb(gold,0,h,.122,.0024,.0024,.0018,0,7)
    })
    disk(ebony,0,.044,0,.113,.011)
    for(let i=-7;i<=7;i++){
      const x=i*.0145
      box(i%2?wood:pale,x,.064,0,.012,.034,2*Math.sqrt(.11*.11-x*x))
    }
    for(let j=0;j<8;j++){
      const a=j*tau/8
      at(0,.0835,0,a,()=>{
        orb([dry,j%2?0x839443:0x697b31],0,j*.00011,.035,.039,.00138,.063,0,14)
        box([dry,0xb0ba65],0,.00175+j*.00011,.059,.0014,.00072,.071)
      })
    }
  }))
  const plate=part('Footed porcelain sweet dish',()=>at(ox,base,oz,0,()=>{
    lathe(glaze,[[.046,0],[.049,.006],[.031,.022],[.026,.038],[.034,.053],[.065,.071],[.111,.075],[.126,.09],[.125,.094],[.119,.094],[.104,.084],[.039,.082],[0,.082]],0,0,0,52)
    ring(cobalt,0,.093,0,.124,.00178,48)
    ring(gold,0,.0839,0,.102,.00093,44)
    ring(cobalt,0,.008,0,.046,.00141)
    ring(cobalt,0,.073,0,.089,.00171,42)
  }))
  const bowl=part('Wide rice bowl',()=>at(ox,base,oz,0,()=>{
    lathe(glaze,[[.048,0],[.049,.009],[.046,.015],[.082,.038],[.102,.061],[.116,.091],[.122,.111],[.119,.115],[.115,.115],[.111,.092],[.097,.064],[.078,.042],[.043,.021],[0,.021]],0,0,0,48)
    for(const [h,r] of [[.006,.049],[.017,.05],[.072,.108],[.113,.118]])ring(cobalt,0,h,0,r,.00191,46)
    ring(gold,0,.108,0,.1213,.00085,46)
  }))
  const soups=[1,3].map(i=>part(i===1?'Osmanthus rice porridge':'Red braising broth',()=>{
    disk(i===1?[wet,0xefad94]:[wet,0x983e13],0,0,0,1,.003,40)
    for(let j=0;j<48;j++){
      const a=j*2.4+rand()*.375,r=.952*Math.sqrt(j/48),d=.012+rand()*.035
      orb(i===1?grainRice:[wet,0xe59b30],r*Math.cos(a),.00171,r*Math.sin(a),d,.0009,d*.63,a,7)
    }
  }))
  const positions=portions
  function sesame(x,y,z,r,count){
    for(let i=0;i<count;i++){
      const a=i*2.4,t=r*Math.sqrt((i+1)/(count+1))
      orb(i%4?cream:black,x+t*Math.cos(a),y-t*.149,z+t*Math.sin(a),.00128,.00082,.0026,a,7)
    }
  }
  function herb(x,y,z){
    for(let i=0;i<4;i++){
      const a=i*1.571+rand()*.44
      orb(i%2?green:leek,x+Math.cos(a)*.008,y+.0007*i,z+Math.sin(a)*.008,.012,.0019,.0041,-a,9,.251)
    }
  }
  function steamedBun(){
    // Gather the wrapper upwards and twist its pleats into the pinched crown.
    const p=[[.02,0],[.031,.005],[.035,.013],[.036,.024],[.034,.036],[.029,.044],[.019,.051],[.011,.057],[.009,.064],[.003,.063],[0,.058]]
    const g=new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),72)
    const pts=g.attributes.position
    for(let i=0;i<pts.count;i++){
      const x=pts.getX(i),y=pts.getY(i),z=pts.getZ(i),v=Math.min(1,Math.max(0,(y-.023)/.029))
      const f=12*Math.atan2(x,z)+v*2.84
      const s=1+v*(.126*Math.sin(f)+.048*Math.cos(2*f))
      pts.setXYZ(i,x*s,y+.0019*v*Math.sin(f),z*s)
    }
    g.computeVertexNormals()
    add(cream,g,0,.924,0)
    orb([dry,0xe6b77d],0,.984,0,.004,.003,.004)
    aoSpot(0,.9229,0,.086,.079)
    herb(.025,.928,.024)
  }
  function porridge(){
    for(let i=0;i<35;i++){
      const a=i*2.4,r=.046*Math.sqrt(i/35)
      orb(i%3?grainRice:[wet,0xffcab4],r*Math.cos(a),.948+rand()*.005,r*Math.sin(a),.003,.0026,.0056,a,7)
    }
    for(let i=0;i<5;i++){
      const x=rand()*.04-.02,z=rand()*.042-.021
      orb(bean,x,.953,z,.008,.0059,.0053,i,10)
    }
    for(let i=0;i<11;i++){
      const a=i*2.41,r=.033*Math.sqrt(i/11)
      for(let j=0;j<4;j++){
        const k=j*pi/2
        orb([dry,i%2?0xff9b10:0xffc716],r*Math.cos(a)+.002*Math.cos(k),.958,r*Math.sin(a)+.002*Math.sin(k),.0017,.00117,.0021,k,6)
      }
    }
    herb(-.007,.959,-.008)
  }
  function blossomCake(j){
    const blush=[dry,j===1?0xffd393:0xffaba0]
    aoSpot(0,.9199,0,.089)
    disk(blush,0,.942,0,.027,.043)
    for(let i=0;i<5;i++){
      const a=i*tau/5
      at(.023*Math.sin(a),0,.023*Math.cos(a),a,()=>{
        lathe(blush,[[.011,0],[.015,.004],[.018,.029],[.017,.043],[.016,.047],[.009,.051],[0,.052]],0,.92,0,14)
        orb([dry,0xd57434],0,.969,.002,.014,.004,.013,0,10)
        orb([dry,0xfdaf57],0,.972,.003,.011,.003,.011,0,10)
      })
    }
    orb([dry,0xe6974e],0,.967,0,.019,.008,.019)
    for(let i=-1;i<=1;i++)orb(i?grainRice:bean,.008*i,.978,0,.005,.004,.006,i)
    sesame(0,.979,0,.015,8)
  }
  function noodles(j){
    for(let i=0;i<8;i++){
      const points=[]
      for(let n=0;n<=21;n++){
        const a=(n/21)*tau+i*.793,r=.017+i*.00336+.003*Math.sin(i+a*3.75)
        points.push([Math.cos(a)*r,.947+.006*Math.sin(a*3+i)+i*.00142,Math.sin(a)*r*.781])
      }
      tube([wet,i%2?0xffce75:0xffe091],points,.00278,22,6)
    }
    at(.002,.963,.001,.292+j*.34,()=>{
      box([wet,0x9e3517],0,0,0,.059,.021,.027)
      box([wet,0xe4a26c],0,.005,0,.06,.0077,.028)
      box([wet,0xb2440f],0,.011,0,.062,.0043,.028)
      for(let i=-3;i<=3;i++)box([wet,0x6e2210],.008*i,.0134,0,.0012,.00062,.025,.194)
    })
    herb(-.031,.967,.022)
    herb(.029,.965,-.022)
    for(let i=0;i<4;i++){
      const a=rand()*tau,r=.042
      ring(i%2?leek:green,Math.cos(a)*r,.954,Math.sin(a)*r,.0035,.00122,10)
    }
    for(let i=0;i<6;i++){
      const a=i*2.4,r=.034
      orb([wet,0x601a13],Math.cos(a)*r,.952,Math.sin(a)*r,.0038,.002,.0019,a,6)
    }
    for(let i=-2;i<=2;i++)ring(i%2?leek:green,.008*i,.971,-.012,.0035,.0012,11)
  }
  function hawthorn(j){
    aoSpot(0,.92,0,.084,.078)
    orb([sugar,j===1?0xf32b13:0xc81207],0,.949,0,.029,.029,.029,0,30)
    orb([wet,0xff6c39],.001,.976,.004,.009,.0026,.009)
    orb([wet,0x852010],.002,.978,.005,.004,.0022,.004)
    for(let i=0;i<9;i++){
      const a=i*2.41,r=.023*Math.sqrt(i/9)
      orb(cream,r*Math.cos(a),.949+Math.sqrt(.029**2-r*r),r*Math.sin(a),.00135,.00088,.0026,a,7)
    }
    ring([sugar,0xff751d],0,.922,0,.015,.002,20)
    // Short sugared pick, laid on the plate.
    rod(pale,[-.035,.938,-.018],[.037,.961,.019],.00168,.00113)
  }
  function friedDough(){
    aoSpot(0,.9202,0,.078,.078)
    for(const k of both){
      const points=[[-.034,.938,k*.011],[-.021,.939,k*.013],[-.009,.938,k*.01],[.005,.938,k*.012],[.019,.939,k*.012],[.034,.939,k*.011]]
      tube([dry,k>0?0xe88721:0xec9424],points,.0154,15,13)
      for(const s of both){
        orb([dry,0xe88317],.034*s,.938,.011*k,.004,.0155,.0154,0,13)
        orb([dry,0xfee69d],.036*s,.938,.011*k,.0025,.012,.011,0,13)
        for(let i=0;i<5;i++)orb([dry,0xc47b30],.038*s,.932+rand()*.013,.011*k+rand()*.012-.006,.00078,.0024,.0021,0,7)
      }
      for(let i=0;i<32;i++){
        const a=rand()*pi,d=.003*rand()+.00077
        orb([dry,i%2?0xffb733:0xc2640e],rand()*.06-.03,.939+Math.sin(a)*.014,(.011+Math.cos(a)*.014)*k,d,d*.612,d*.781,a,7)
      }
    }
  }
  const recipes=[steamedBun,porridge,blossomCake,noodles,hawthorn,friedDough]
  const foods=recipes.map((fn,i)=>positions.map(([x,z],j)=>part('Serving '+(i+1)+' · portion '+(j+1),()=>{
    at(x,0,z,j===0?.083:(j===1?.283:-.336),()=>fn(j))
  })))
  const steamMap=paint(96,128,(c,w,h)=>{
    c.translate(w/2,h/2);c.scale(w/2,h/2)
    const fog=c.createRadialGradient(0,0,0,0,0,1)
    fog.addColorStop(0,'#fff');fog.addColorStop(.369,'#fff9dfb0');fog.addColorStop(.744,'#ffffff32');fog.addColorStop(1,'#ffffff00')
    c.fillStyle=fog;c.fillRect(-1,-1,2,2)
  })
  const steam=Array.from({length:11},(_,i)=>{
    const p=new T.Sprite(new T.SpriteMaterial({map:steamMap,color:0xffecd4,depthWrite:false,transparent:true}))
    root.add(p)
    return p
  })
  const clamp=a=>Math.min(1,Math.max(0,a))
  let previousItem=-1,lastSip=-1,lastBite=-1,previousPhase=-1
  function update({visible=false,x=0,z=0,yaw=0,item=-1,bites=0,tea=3,blend=0,action='idle',phase=0,time=0,day=.5}={}){
    root.visible=!!visible
    if(!visible){lastBite=lastSip=-1;return}
    amber.color.setHex(teaColors[blend])
    root.position.set(x,0,z);root.rotation.y=yaw
    const eat=action==='eat',drink=action==='drink'
    // Record the count on approach. This also tolerates an inventory update during a lift.
    if(!eat||item!==previousItem||phase<previousPhase)lastBite=-1
    if(!drink||phase<previousPhase)lastSip=-1
    if(eat&&lastBite<0)lastBite=bites
    if(drink&&lastSip<0)lastSip=tea
    previousItem=item;previousPhase=phase
    const n=eat&&phase>=.24?Math.max(0,lastBite-1):bites
    const sipping=drink&&phase>=.18&&phase<=.84
    const utensil=eat&&phase>=.12&&phase<=.88
    const soup=item===1||item===3
    const refill=action==='refill'
    const fill=refill?T.MathUtils.smoothstep(phase,.342,.727):1
    const level=drink&&phase>.84?Math.max(0,lastSip-1):refill?3*fill:tea
    cup.visible=!sipping
    sticks.visible=!utensil&&item!==1
    spoon.visible=!utensil&&item===1
    bunDish.visible=item===0
    plate.visible=item!==0&&!soup
    bowl.visible=soup
    teaSurface.visible=level>.022
    const tr=.021+.0106*Math.min(1,level)+.00427*Math.max(0,level-1)
    const ty=.848+level*.013
    teaSurface.position.set(cx,ty,cz);teaSurface.scale.set(tr,1,tr)
    pour(refill?clamp(phase):0,ty,tr)
    for(let i=0;i<2;i++){
      const pool=soups[i]
      pool.visible=item===(i===0?1:3)&&n>0
      const r=.092+.0066*n
      pool.position.set(ox,.948-(3-n)*.017,oz);pool.scale.set(r,1,r)
    }
    for(let i=0;i<foods.length;i++)for(let j=0;j<3;j++){
      const serving=foods[i][j]
      serving.visible=item===i&&j>=3-n
      if(serving.visible)serving.position.y=soup?-(3-n)*.017:0
    }
    for(let i=0;i<steam.length;i++){
      const sprite=steam[i],beverage=i>=7
      sprite.visible=beverage?cup.visible&&level>.15:n>0&&(soup||item===0||item===5)
      if(!sprite.visible)continue
      const f=(time*(beverage?.563:.66)+i*(beverage?.252:.143))%1
      const k=beverage?.56:1
      const u=time*2.19+i*2.39
      const dx=Math.cos(i*2.86)*(beverage?.012:.042)+.022*f*Math.sin(u)
      const dz=Math.sin(i*1.92)*(beverage?.009:.027)+Math.cos(f*2.14+u)*.009
      sprite.position.set((beverage?cx:ox)+dx,(beverage?ty:soup?.948-(3-n)*.017:.958)+k*(.011+.223*f), (beverage?cz:oz)+dz)
      sprite.scale.set((.028+.047*f)*k,(.044+.093*f)*k,1)
      sprite.material.rotation=.211*Math.sin(u*.41+f)
      sprite.material.opacity=(.134+.046*day)*Math.sin(pi*f)*(beverage&&fill<1?1.57:1)
    }
  }
  return update
}
