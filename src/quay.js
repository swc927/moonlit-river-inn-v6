import * as T from 'three'
import {masonry} from './patina.js'
import {vendor,people,boatman} from './people.js'
import {shops} from './shops.js'
import {hawkers,stalls} from './hawkers.js'
import {winter} from './winter.js'
import {scenery} from './scenery.js'
import {town} from './town.js'
import {porcelain} from './porcelain.js'
import {parasols} from './parasols.js'
import {paint,sign,PI,tau} from './materials.js'
import {arch,bridgeEnd} from './passage.js'
import {mill} from './mill.js'
import {garden} from './willows.js'

function quayside(scene,m,path){
  const V=T.Vector3, sides=[-1,1],items=new Map(),obj=new T.Object3D()
  const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,12),sphere=new T.SphereGeometry(1,16,12),plane=new T.PlaneGeometry()
  let parent=new T.Matrix4()
  function local(x,y,z,a,fn){
    const last=parent
    parent=last.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(x,y,z));fn();parent=last
  }
  function place(geo,mat,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    const key=mat.id+' '+geo.id
    if(!items.has(key))items.set(key,{geo,mat,matrices:[]})
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);obj.updateMatrix()
    const matrix=parent.clone().multiply(obj.matrix)
    items.get(key).matrices.push(matrix)
    return matrix
  }
  const box=(...args)=>place(cube,...args)
  const cyl=(mat,x,y,z,r,h)=>place(round,mat,x,y,z,r,h,r)
  function beam(mat,a,b,w,d=w){
    let vec=b.clone().sub(a),mid=a.clone().lerp(b,.5)
    const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),vec.clone().normalize()))
    place(cube,mat,...mid,w,vec.length(),d,e.x,e.y,e.z)
  }
  const stone=m.slate.clone();stone.color.set(0x9da7ab);stone.roughness=.91
  const lightStone=m.slate.clone();lightStone.color.set(0xf5ece4);lightStone.roughness=.72
  // Project the blockwork continuously across the segmented arches.
  // Per-box UVs would shrink an entire wall of bricks into each voussoir.
  const ashlar=m.Masonry.clone()
  ashlar.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 bank;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      bank=(instanceMatrix*vec4(position,1.)).xyz;`)
    s.fragmentShader='varying vec3 bank;\n'+s.fragmentShader.replace('#include <map_fragment>',`
      vec2 metres=vec2(bank.x+bank.z,bank.y);
      vec3 blocks=texture2D(map,metres*vec2(.26,.39)).rgb;
      float wet=1.-smoothstep(-.5,.22,bank.y+.086*sin(bank.x*2.3+bank.z*4.1));
      diffuseColor.rgb*=blocks*mix(vec3(1.17,1.04,.9),vec3(.31,.44,.33),wet);`)
  }
  ashlar.normalMap=null;ashlar.roughnessMap=null;ashlar.roughness=.93
  const facade=masonry(T,m,paint)
  const weathering=facade.onBeforeCompile
  facade.onBeforeCompile=s=>{
    weathering(s)
    s.vertexShader=s.vertexShader.replace('vBuilt=position;', 'vBuilt=(instanceMatrix*vec4(position,1.)).xyz;')
  }
  const windowLight=[0x725946,0x917b65,0x493f36].map(hex=>{
    const lamp=m.paper.clone()
    lamp.color.set(hex);lamp.map=m.paper.emissiveMap
    return lamp
  })
  const tile=m.Pantile
  const moss=new T.MeshStandardMaterial({color:0x243734,roughness:.89})
  const paper=paint(512,384,(ctx,w,h)=>{
    const shade=ctx.createLinearGradient(0,0,0,h)
    for(const [i,c] of [[0,'#590814'],[.21,'#ab0d0a'],[.52,'#ff4810'],[.77,'#bc1007'],[1,'#780819']])shade.addColorStop(i,c)
    ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
    for(let i=0;i<h;i+=7){
      ctx.fillStyle='#47111b47';ctx.fillRect(0,i,w,1.4)
    }
    for(let i=0;i<w;i+=32){
      ctx.fillStyle='#61070086';ctx.fillRect(i,0,2,h)
      ctx.fillStyle='#ffdaa820';ctx.fillRect(i+4,0,6,h)
    }
    for(let y of [65,85,300,320]){
      ctx.fillStyle='#ffbb4f';ctx.fillRect(0,y,w,3)
    }
    ctx.strokeStyle='#ffdb75';ctx.lineWidth=2.8
    for(let k=0;k<4;k++){
      ctx.save();ctx.translate(64+k*128,192);ctx.scale(1,1.58)
      for(let i=0;i<8;i++){
        ctx.rotate(PI*.25);ctx.beginPath();ctx.moveTo(0,-7);ctx.bezierCurveTo(17,-20,12,-30,0,-42);ctx.bezierCurveTo(-12,-30,-17,-20,0,-7);ctx.stroke()
      }
      ctx.beginPath();ctx.arc(0,0,49,0,tau);ctx.stroke();ctx.restore()
    }
  })
  const amber=new T.MeshStandardMaterial({map:paper,emissiveMap:paper,emissive:0xffdfaf,emissiveIntensity:2.68})
  const glass=new T.MeshStandardMaterial({color:0xffcca0,emissive:0xff9328,emissiveIntensity:2.95})
  const halo=new T.SpriteMaterial({map:m.halo,color:0xff8439,transparent:true,opacity:.51,depthWrite:false,blending:T.AdditiveBlending})
  function glow(matrix,r){
    const lamp=new T.Sprite(halo)
    lamp.scale.set(r,r,1);lamp.position.setFromMatrixPosition(matrix)
    scene.add(lamp)
  }
  function lamp(x,y,z,r){
    const pos=place(sphere,amber,x,y,z,r,r*1.14,r)
    glow(pos,7*r)
    for(const s of sides){
      cyl(m.brass,x,y+s*r,z,.53*r,.03)
      cyl(m.black,x,y+s*(r+.052),z,.48*r,.07)
    }

    cyl(m.brass,x,y-r-.119,z,.034,.091)
    for(let k=0;k<7;k++)cyl(m.red,x+.031*Math.cos(tau*k/7),y-r-.271,z+.031*Math.sin(tau*k/7),.014,.245)
    cyl(m.brass,x,y-r-.198,z,.048,.02)
  }
  // Main span is built as voussoirs with a cut-through arch, plus a
  // continuous curved deck that uses the same height function as walking.
  const n=46,L=bridgeEnd*2
  const deck=new T.PlaneGeometry(3.9,L,4,n)
  for(let i=0;i<deck.attributes.position.count;i++){
    const p=deck.attributes.position,z=-p.getY(i)
    p.setXYZ(i,p.getX(i),arch(z),z)
    deck.attributes.uv.setXY(i,p.getX(i)/2.36,z/2.36)
  }
  deck.computeVertexNormals()
  const crown=new T.Mesh(deck,m.slate);crown.receiveShadow=true;crown.castShadow=true;scene.add(crown)
  const postOrnament=new T.OctahedronGeometry(.087)
  for(let k=0;k<n;k++){
    const a=-bridgeEnd+k*L/n,b=a+L/n,z=(a+b)/2
    const ha=arch(a),hb=arch(b),y=arch(z)
    const underside=-1.04+1.92*Math.sqrt(Math.max(0,1-(z/4.55)**2))
    const tilt=-Math.atan((hb-ha)/(b-a)),len=Math.hypot(hb-ha,b-a)
    box(ashlar,0,(y+underside)/2-.05,z,3.84,y-underside-.023,len+.024,tilt)
    box(lightStone,0,ha-.014,a,3.79,.022,.022,tilt)
    for(const s of sides){
      const x=s*1.85
      for(const [hh,w,h,mat] of [[.07,.34,.142,lightStone],[.19,.211,.084,stone],[.801,.21,.122,lightStone],[.716,.15,.041,stone]]){
        box(mat,x,y+hh,z,w,h,len+.012,tilt)
      }
      if(k%2===0){
        box(stone,x,ha+.46,a,.102,.572,.111)
        place(postOrnament,lightStone,x,ha+.484,a,1,1.63,1)
      }
    }
  }
  for(const s of sides){
    for(let i=-5;i<=5;i++){
      const z=i*bridgeEnd/5,y=arch(z),x=s*1.85
      box(lightStone,x,y+.498,z,.269,1,.26)
      box(stone,x,y+.23,z,.31,.225,.31)
      for(const h of [.91,1.013])box(stone,x,y+h,z,.314,.064,.31)
      place(sphere,lightStone,x,y+1.117,z,.125,.149,.125)
      if(Math.abs(i)===5||Math.abs(i)===2){
        const h=Math.abs(i)===5?1.49:1.31
        box(m.black,x,y+1.01+h*.5,z,.086,h,.086)
        box(m.wood,x,y+1.025+h,z,.64,.065,.095)
        box(m.brass,x,y+1+h,z,.678,.021,.099)
        cyl(m.brass,x+s*.234,y+.91+h,z,.012,.24)
        lamp(x+s*.234,y+.516+h,z,.256)
      }
    }
    for(const side of sides){
      for(let k=0;k<29;k++){
        const x=side*(2.5+1.19*k),z=4.62*s
        box(ashlar,x,-.39,z,1.177,.77,.235)
        box(moss,x,-.57,z-s*.122,1.168,.103,.024)
        box(lightStone,x,.018,z,1.178,.105,.35)
        if(k%2===0){
          box(stone,x,.26,z,.195,.52,.193)
          box(lightStone,x,.545,z,.234,.091,.235)
          place(sphere,lightStone,x,.629,z,.086,.094,.086)
        }
      }
      for(let j=0;j<14;j++){
        const z=4.64*s,x=side*(3.69+2.38*j)
        if(s===1&&side===1&&j===2)continue
        for(const h of [.17,.421])box(m.dark,x,h,z,2.36,.067,.077)
        for(let i=-3;i<=3;i++)box(m.wood,x+.27*i,.286,z,.042,.24,.042)
      }
    }
    box(ashlar,0,-.495,s*14.26,76,.968,19.32)
    for(let j=0;j<2;j++)for(const [i,r] of [[3.05,.32],[8.6,.28],[14.45,.27]]){
      const x=s===1&&!j&&i===8.6?9.86:s*i,z=(j?-1:1)*5.01
      box(m.dark,x,.27,z,.35,.54,.35)
      cyl(m.red,x,1.38,z,.088,2.37)
      for(const h of [.53,.65,2.26,2.39])cyl(m.brass,x,h,z,.111,.051)
      box(m.wood,x,2.53,z,.88,.094,.114)
      cyl(m.rope,x+s*.325,2.412,z,.019,.246)
      lamp(x+s*.325,1.985,z,r)
      path.block(x,z,.2,.205,2.66)
    }
  }
  // A second bridge closes the distant reach. Its reflected arch stays in
  // view when the boat comes round the outer bend.
  for(const side of [-1,1])local(side*34.55,0,0,0,()=>{
    for(let j=0;j<42;j++){
      const z=(j-20.5)*.327,h=3.32-.069*z*z,inner=-1.21+3.94*Math.sqrt(Math.max(0,1-(z/4.6)**2))
      const tilt=Math.atan(.138*z)
      box(ashlar,0,(h+inner)/2,z,2.84,h-inner+.012,.337)
      box(lightStone,0,h,z,3.1,.156,.369,tilt)
      box(lightStone,0,inner+.068,z,2.948,.166,.345,tilt)
      for(const x of [-1.35,1.35]){
        box(stone,x,h+.826,z,.129,.12,.423,tilt)
        box(lightStone,x,h+.513,z,.1,.06,.407,tilt)
        if(j%2===1)box(stone,x,h+.462,z,.144,.97,.145)
      }
    }
    for(const z of [-4,-1.6,1.6,4]){
      const h=3.32-.069*z*z
      cyl(m.dark,-1.34*side,h+1.22,z,.069,2.42)
      lamp(-1.34*side,h+2.53,z,.216)
    }
  })
  // River landing with a gap in the rail and a plank down to the gunwale.
  for(let i=-4;i<=4;i++){
    box(m.wood,8.45+i*.176,-.052,4.412,.169,.085,1.052,-.176)
    for(const q of [4.12,4.72])cyl(m.brass,8.45+i*.176,-.004+(q-4.41)*.177,q,.011,.009)
  }
  for(const s of [-1,1]){
    cyl(m.dark,8.45+.864*s,-.256,4.326,.084,1.24)
    for(let j=0;j<4;j++)cyl(m.rope,8.45+.864*s,.214+.034*j,4.326,.096,.032)
  }
  box(m.dark,10.23,1.57,5.083,.512,1.307,.095)
  place(plane,sign('月渡码头',true,true),10.23,1.57,5.143,.476,1.257,1)
  // South face of the inn. The central bay is a clear through passage.
  local(0,0,14,PI,()=>{
    for(const s of sides){
      box(facade,s*4.172,1.765,0,4.14,3.53,.22)
      box(m.dark,s*4.15,.53,.12,4.04,1,.056)
      for(let j=0;j<3;j++){
        const x=s*(2.93+j*1.16)
        box(windowLight[(j+(s+1))%3],x,1.976,.164,1.057,1.944,.054)
        for(const h of [1.01,1.27,2,2.69,2.94])box(m.dark,x,h,.248,1.15,.062,.105)
        for(const dx of [-.52,-.289,.289,.52])box(m.wood,x+dx,1.985,.24,.062,1.98,.094)
        for(const h of [1.627,2.35]){
          for(const side of sides)for(const v of sides)box(m.dark,x+.119*side,h+.119*v,.235,.332,.029,.063,0,0,-side*v*PI/4)
        }
        for(const xx of [-.409,.409])for(let k=0;k<8;k++)box(m.wood,x+xx,1.33+k*.187,.241,.21,.024,.046)
        box(m.dark,x,1.006,.236,1.16,.1,.352)
      }
      for(const x of [2.121,5.91]){
        cyl(m.red,s*x,1.775,.324,.172,3.55)
        for(let h of [.18,.305,3.052,3.192])cyl(m.brass,s*x,h,.324,.2,.064)
        box(m.dark,s*x,1.722,.508,.39,2.82,.071)
        place(plane,sign(s>0?'一杯江上月':'半盏故乡春',true,true),s*x,1.72,.548,.358,2.782,1)
      }
      cyl(m.dark,s*2.705,2.95,.94,.019,.68)
      lamp(2.705*s,2.535,.94,.386)
    }
    box(m.dark,0,3.339,0,12.14,.432,.53)
    box(m.red,0,3.66,0,12.12,.216,.488)
    box(m.dark,0,3.474,.656,3.952,.884,.197)
    place(plane,sign('月渡客栈'),0,3.473,.762,3.831,.847,1)
    box(facade,0,5.19,-.37,12,3.17,.3)
    for(let i=-5;i<=5;i++){
      box(windowLight[(i*i+i+7+(i>0?2:0))%3],i*1.036,5.72,-.15,.964,1.56,.062)
      for(let j=-2;j<=2;j++)box(m.dark,i*1.036+j*.194,5.72,-.11,.044,1.58,.123)
      for(let y of [4.97,5.22,6.22,6.47])box(m.dark,i*1.036,y,-.076,1.036,.056,.089)
    }
    for(const y of [3.91,6.92]){
      for(let i=-42;i<=42;i++){
        const x=i*.154,f=Math.abs(i/42)**4
        box(tile,x,y+f*.41,.14,.16,.14,2.89,.327)
        place(round,tile,x,y+.095+f*.41,.14,.054,2.92,.054,PI*.5+.327)
        place(sphere,m.bronze,x,y-.383+f*.41,1.52,.053,.055,.024)
      }
    }
  })
  const warmMat=glass
  for(let j=0;j<2;j++){
    const z=j?-7.3:10.9
    for(let i=-5;i<5;i++){
      const a=i*2.46,b=a+2.46
      const height=x=>4.6+.0063*x*x
      beam(m.rope,new V(a,height(a),z),new V(b,height(b),z),.017)
      const x=(a+b)*.5
      if(Math.abs(x)<2)continue
      const h=height(x)-.43
      cyl(m.rope,x,h+.334,z,.014,.23)
      lamp(x,h,z,.225)
    }
    for(const s of sides){
      cyl(m.dark,s*12.3,2.8,z,.081,5.61)
      path.block(s*12.3,z,.13,.13,5.6)
    }
  }
  const turn=mill(scene,m,{box,local,lamp,beam,place,round,sphere,glass,cyl})
  const trees=garden(scene,m,path,{place,box,beam,local,cyl,sphere,lamp,glow,glass:warmMat,stone,lightStone})
  for(const {geo,mat,matrices} of items.values()){
    const mesh=new T.InstancedMesh(geo,mat,matrices.length)
    matrices.forEach((matrix,k)=>mesh.setMatrixAt(k,matrix))
    mesh.castShadow=!mat.transparent&&mat!==glass&&mat!==amber&&mat!==m.paper
    mesh.receiveShadow=true;scene.add(mesh)
  }
  return (day,time,weather)=>{
    trees(day,time,weather);turn(time)
    windowLight.forEach((mat,i)=>mat.emissiveIntensity=[.58,1.14,.188][i]*(1-.914*day)*(1+.025*Math.sin(time*2.02+i)))
    amber.emissiveIntensity=2.57-2.426*day;glass.emissiveIntensity=2.28-1.62*day;halo.opacity=.49-.472*day
  }
}

import {rain} from './rain.js'
import {boats} from './boats.js'
export function createQuay(scene,m,path,renderer){
  const sky=scenery(T,scene,true,m)
  const district=town(T,scene,m)
  const port=quayside(scene,m,path)
  const shop=porcelain(T,scene,m,path.block)
  const stands=parasols(T,scene,m,path.block,true)
  const ferry=boats(T,scene,m,boatman)
  const stores=shops(T,scene,m,path.block)
  const cooks=hawkers(scene,m,path,vendor)
  const keepers=[vendor(T,scene,m,0,0,-11.94,PI,3)]
  path.block(0,-11.94,.235,.235,1.74)
  for(const a of [-1,1])for(const b of [-1,1]){
    keepers.push(vendor(T,scene,m,a*8.7,0,b*16.47,b<0?PI:0,keepers.length+10))
    path.block(a*8.7,b*16.47,.24,.24,1.78)
  }
  const crowd=people(T,scene,m,path)
  const weather=rain(scene,m,renderer)
  const snow=winter(scene)
  const sun=new T.DirectionalLight(0xffeee4,2.55)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-21,right:21,bottom:-21,top:21,near:1,far:80})
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.021;sun.shadow.bias=-.00019
  const hemi=new T.HemisphereLight(0x9db5ef,0xbb8d7a,1.35)
  const lights=[]
  function point(x,y,z,intensity,dist,color){
    const l=new T.PointLight(color,intensity,dist,2);l.position.set(x,y,z)
    scene.add(l);lights.push([l,intensity])
  }
  for(const s of [-1,1]){
    point(s*2.24,2.43,-9.5,13,7,0xffac54)
    point(s*2.86,2.72,7.31,15,7.9,0xffb869)
    point(s*1.97,3.61,.22,8.9,6.9,0xff9844)
    point(s*8.7,2.83,s*5,15,9,0xff9048)
  }
  point(0,3.2,11.7,12,6.9,0xffb876)
  const sources=[[0,2.69,-14.23,15,7,0xffbd86]]
  for(const a of [-1,1])for(const b of [-1,1])sources.push([8.7*a,2.54,14.42*b,13,6.82,0xffba73])
  for(const [x,z,angle] of stalls)sources.push([x+.65*Math.sin(angle),1.9,z+.65*Math.cos(angle),5.8,4.75,0xffac55])
  const bonus=Array.from({length:6},()=>{const l=new T.PointLight();scene.add(l);return l})
  for(const s of [-1,1]){
    for(let x=-36;x<=36;x+=6)sources.push([x,2.48,s*24.74,17,8.82,x%12?0xffb267:0xff8a49])
    for(let z=-18;z<=18;z+=6)sources.push([39.2*s,2.68,z,20,9.2,0xffaa65])
  }
  scene.add(sun,hemi,sun.target)
  scene.background=new T.Color(0x597a95)
  const fog=scene.fog=new T.FogExp2(0x34576b,.028)
  const c=new T.Color()
  return {reflect(cam){
    const restore=snow.flakes.visible;snow.flakes.visible=false
    weather.reflect(cam);snow.flakes.visible=restore
  },update(t,d,hour,mode,pos,ride=0,speaking=-1){
    const drizzle=mode==='rain',wintertime=mode==='snow'
    stores(t,d);cooks(t,d,speaking,pos);keepers.forEach((f,i)=>f(t,d,speaking===[6,7,9,8,10][i],pos))
    crowd(t,d,mode,pos);snow.update(t,d,wintertime)
    for(const l of sources)l[6]=Math.hypot(pos.x-l[0],pos.z-l[2])
    sources.sort((a,b)=>a[6]-b[6])
    bonus.forEach((lamp,i)=>{
      const [x,y,z,n,r,col,dist]=sources[i]
      lamp.position.set(x,y,z);lamp.color.setHex(col);lamp.distance=r
      lamp.intensity=n*(1-.49*d)*(1+.034*Math.sin(t*3.17+z))*(1-T.MathUtils.smoothstep(dist,9,15))
    })
    const a=(hour-6)*PI/12
    sky(t,d,hour,drizzle?.82:wintertime?.95:0);district(t,d);port(d,t,mode);shop(t,d);stands(t,d)
    weather.update(t,d,drizzle,ferry(t,d,ride))
    const sx=ride?Math.round(pos.x/7)*7:0,sz=ride?Math.round(pos.z/7)*7:0
    if(sx!==sun.target.position.x||sz!==sun.target.position.z)renderer.shadowMap.needsUpdate=true
    sun.target.position.set(sx,0,sz)
    sun.position.set(28*Math.cos(a)+sx,18+12*Math.max(0,Math.sin(a)),11+sz)
    sun.color.set(0xbbdaff).lerp(c.set(0xffdfb7),d)
    sun.intensity=(.94+2.18*d)*(drizzle?.57:wintertime?.68:1)
    hemi.color.set(0xa0ccf3).lerp(c.set(0xe8f4ff),d)
    hemi.groundColor.set(0x86797b).lerp(c.set(0xc6b098),d)
    hemi.intensity=.79+(drizzle?1.55:1.19)*d
    fog.color.set(0x335674).lerp(c.set(0xbfcfd4),d)
    if(wintertime)fog.color.set(0x4c6785).lerp(c.set(0xd2dceb),d)
    fog.density=(wintertime?.035:drizzle?.023:.017)-.004*d
    for(const [l,n] of lights)l.intensity=n*1.18*(1-.55*d)*(1+.029*Math.sin(4.51*t+n))
    renderer.toneMappingExposure=1.22-.24*d
  }}
}
