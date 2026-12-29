import * as T from 'three'
import {suspension,pools} from './living-hall.js'
import {paint,sign,rand,PI,tau} from './materials.js'
import {sideX,floorY as F,topZ,frontZ,posts} from './path.js'
export function adorn(scene,m,kit,path){
  const {local,movable,put,box,rod,cyl,ball,sheet}=kit,sides=[-1,1], V=T.Vector3
  function shadeTexture(cream){
    return paint(768,512,(c,w,h)=>{
      let g=c.createLinearGradient(0,0,0,h)
      const colors=cream?['#70210d','#ee8329','#ffefb6','#ff9930','#922306']:['#51040a','#b41306','#ff4513','#c71506','#5f0607']
      colors.forEach((v,i)=>g.addColorStop(i/4,v))
      c.fillStyle=g;c.fillRect(0,0,w,h)
      let seed=9086
      const noise=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
      for(let j=0;j<17700;j++){
        c.fillStyle=j%2?'#62201e25':'#fff8c635'
        c.fillRect(noise()*w,noise()*h,.6+noise(),.8+noise()*4)
      }
      c.lineWidth=1
      for(let j=0;j<h;j+=9){c.fillStyle='#3f0b0959';c.fillRect(0,j,w,1.6);c.fillStyle='#ffbd711f';c.fillRect(0,j+2,w,1)}
      for(let j=0;j<16;j++){
        const x=j*w/16
        const rib=c.createLinearGradient(x,0,x+48,0)
        rib.addColorStop(0,'#3d00039a');rib.addColorStop(.06,'#5b020657');rib.addColorStop(.35,'#f7803512');rib.addColorStop(.85,'#9a292028');rib.addColorStop(1,'#3d00039a')
        c.fillStyle=rib;c.fillRect(x,0,48,h)
      }
      c.lineWidth=4;c.strokeStyle=cream?'#843820':'#ffbc52'
      for(const y of [49,92,420,463]){
        c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()
      }
      for(let j=0;j<24;j++)for(let y of [71,441]){
        c.beginPath();c.moveTo(32*j,y);c.lineTo(32*j+16,y-17);c.lineTo(32*j+32,y);c.lineTo(32*j+16,y+17);c.closePath();c.stroke()
      }
      if(cream){
        c.textAlign='center';c.textBaseline='middle';c.font='170px Brush,serif';c.fillStyle='#58190f'
        for(let i=0;i<4;i++)c.fillText(i%2?'酒':'茶',(i+.5)*192,262)
      }else{
        for(let j=0;j<4;j++){
          c.save();c.translate(96+192*j,256);c.scale(1,1.53)
          c.strokeStyle='#ffc65ac7';c.lineWidth=3
          for(let i=0;i<8;i++){
            c.rotate(PI/4);c.beginPath();c.moveTo(0,-21);c.bezierCurveTo(21,-23,22,-49,0,-64);c.bezierCurveTo(-22,-49,-21,-23,0,-21);c.stroke()
          }
          for(let r of [12,72,78]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}c.restore()
        }
      }
    })
  }
  function lampShade(cream){
    const map=shadeTexture(cream)
    const shade=new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,
      bumpMap:map,bumpScale:.00084,emissiveIntensity:2,roughness:.71})
    shade.name=cream?'Tea and wine shade':'Lotus shade'
    shade.userData.candle=true
    shade.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        #ifdef USE_COLOR
          totalEmissiveRadiance *= vColor.rgb;
        #endif`)
    }
    return shade
  }
  const redShade=lampShade(false), ivory=lampShade(true)
  function form(cream){
    const pts=[]
    for(let i=0;i<=20;i++){
      const v=i/20
      const r=(cream?.74+.07*Math.sin(PI*v):.45+.55*Math.sin(PI*v)**.68)
      pts.push(new T.Vector2(r,2*v-1))
    }
    const mesh=new T.LatheGeometry(pts,64),q=mesh.attributes.position
    for(let i=0;i<q.count;i++){
      const a=mesh.attributes.uv.getX(i)*tau
      const crease=1-.011*Math.cos(16*a)-.006*Math.cos(32*a)
      q.setXYZ(i,q.getX(i)*crease,q.getY(i),q.getZ(i)*crease)
    }
    mesh.computeVertexNormals()
    return mesh
  }
  const shell=form(false),column=form(true)
  const lights=[],pendants=[]
  scene.userData.hallLanterns=lights
  const crimson=new T.MeshStandardMaterial({color:0xbc241a,roughness:.63,emissive:0x6c1407,emissiveIntensity:.29})
  const silkCord=new T.CylinderGeometry(.64,1,1,5)
  const knot=new T.TorusGeometry(1,.153,5,15)
  function lantern(x,y,z,r,cream=false,ceiling=7.85){
    const h=cream?r*1.42:r*.96
    const cap=cream?.78*r:r*.49
    let center
    const body=movable(()=>{
      const pos=put(cream?column:shell,cream?ivory:redShade,x,y,z,r,h,r)
      center=new V().setFromMatrixPosition(pos)
      for(const s of sides){
        cyl(m.dark,x,y+s*(h+.035),z,cap,.084)
        cyl(m.brass,x,y+s*(h+.012),z,cap*1.055,.026)
        cyl(m.bronze,x,y+s*(h+.09),z,cap*.82,.042)
      }
      if(ceiling>y+h)cyl(m.rope,x,(ceiling+y+h)/2,z,.012,ceiling-y-h)
      cyl(crimson,x,y-h-.135,z,.016,.119)
    })
    const fringe=.67*r
    const tail=movable(()=>{
      for(let i=0;i<4;i++){
        const a=i*PI/2
        put(knot,crimson,x+.035*Math.sin(a),y-h-.217+.035*Math.cos(a),z+.003*i,.04,.039,.04,0,.18,a)
      }
      put(ball,m.brass,x,y-h-.214,z,.026,.028,.026)
      put(ball,m.jade,x,y-h-.273,z,.031,.039,.031)
      for(let j=0;j<9;j++){
        const a=tau*j/9,d=fringe*(.86+.2*rand())
        put(silkCord,j%4?crimson:m.red,x+.028*Math.cos(a),y-h-.299-d/2,z+.028*Math.sin(a),.013,d,.013,.063*Math.sin(a),0,-.063*Math.cos(a))
      }
      cyl(m.brass,x,y-h-.302,z,.041,.041)
    })
    const hook=center.clone(),tip=center.clone()
    hook.y+=ceiling-y;tip.y-=h+.147
    const rig=suspension(hook,center,tip)
    rig.cream=cream;rig.radius=r;lights.push(rig)
    const glow=new T.SpriteMaterial({map:m.halo,color:cream?0xff9e43:0xff6422,
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.38})
    const sprite=new T.Sprite(glow)
    sprite.name='Candle halo'
    sprite.position.copy(center);scene.add(sprite)
    pendants.push({rig,body,tail,sprite})
  }
  // Draped fabric with a scalloped hem. UVs follow each billow.
  const curtain=new T.PlaneGeometry(1,1,72,16)
  for(let j=0;j<curtain.attributes.position.count;j++){
    const u=curtain.attributes.uv.getX(j),v=1-curtain.attributes.uv.getY(j)
    const f=Math.sin(PI*u),wave=Math.cos(11*PI*u+.92*v)
    curtain.attributes.position.setXYZ(j,u-.5,-.8*f-v*(.36+.59*f)+wave*.039*f,.43*f+.086*wave+.072*Math.sin(8*PI*v+7*u))
    curtain.attributes.uv.setX(j,4*u)
  }
  curtain.computeVertexNormals()
  const silk=m.silk.clone()
  silk.bumpMap=silk.map;silk.bumpScale=.0019;silk.roughness=.57
  const billow=curtain.attributes.position,rest=billow.array.slice()
  billow.setUsage(T.DynamicDrawUsage)
  function swag(x,y,z,w,h){put(curtain,silk,x,y,z,w,h,1)}
  for(const s of sides){
    for(let i=0;i<3;i++){
      let z=(posts[i]+posts[i+1])/2
      local(sideX*s,0,z,-s*PI/2,()=>{
        swag(0,7.79,0,posts[i+1]-posts[i],.82)
        lantern(0,5.59,.5,.365,false)
      })
      lantern(8.66*s,2.65,z,.276,true,3.57)
      lantern(8.66*s,6.69,z,.277,true)
    }
    lantern(s*4.03,3.55,4.23,.485)
    lantern(s*5.74,2.94,1.18,.365,true)
    lantern(s*5.09,5.76,-1.86,.41)
    lantern(s*2.76,2.69,-5.57,.254,true,3.6)
    lantern(s*1.73,4.67,-4.92,.34)
    lantern(s*4.78,6.2,-5.16,.44)
    lantern(s*3.16,5.71,6.4,.46)
    lantern(s*5.93,3.48,6.41,.406)
    lantern(s*2.9,2.58,8.57,.28,true,3.55)
    lantern(s*4.5,5.98,8.1,.34,false)
    swag(s*3.39,7.82,-5.43,6.79,.86)
    swag(s*3.41,7.82,7.82,6.82,.93)
    for(const z of [2.18,6.39]){
      const x=6.84*s
      box(m.dark,x,1.9,z+.216,.353,2.43,.06)
      put(sheet,sign(s<0?'一杯江上月':'半盏故乡春',true,true),x,1.9,z+.248,.327,2.38,1)
    }
  }
  // Brass-framed lintel and couplet by the south doors.
  local(0,0,10.05,PI,()=>{
    for(const s of sides){
      box(m.dark,2.13*s,1.75,.03,.32,3.21,.11)
      put(sheet,sign(s<0?'月照千山路':'门迎万里人',true,true),2.13*s,1.72,.097,.29,3.05,1)
    }
    box(m.wood,0,3.145,.12,3.29,.73,.15)
    put(sheet,sign('水月清风'),0,3.15,.2,3.1,.68,1)
  })
  // The sign is attached to the front of the upper balustrade.
  box(m.dark,0,4.04,-5.09,3.19,1.08,.17)
  box(m.brass,0,4.04,-4.995,3.096,.991,.036)
  put(sheet,sign('月渡客栈'),0,4.04,-4.973,3.04,.934,1)
  for(const s of sides){
    box(m.red,0,4.04+s*.566,-5.088,3.41,.089,.21)
    box(m.brass,0,4.04+s*.565,-4.972,3.43,.026,.021)
  }
  for(let j=0;j<2;j++)for(let s of sides)local(s*(4.19+4.2*j),F,-7.72,0,()=>{
    const chars=['梅','竹','菊','蘭']
    put(sheet,sign(chars[j*2+(s>0)]),0,2.82,0,.95,.33,1)
    lantern(s*1.48,2.83,.24,.245,true,3.76)
  })
  // Peony jars and sprays of bamboo.
  const celadon=new T.MeshStandardMaterial({color:0x457f76,roughness:.23,metalness:.1})
  const pot=new T.LatheGeometry([[.25,0],[.26,.1],[.35,.32],[.385,.58],[.327,.72],[.22,.81],[.24,.88],[.194,.88],[.192,.82]].map(p=>new T.Vector2(...p)),32)
  const greens=[0x385636,0x547738,0x648245,0x9aa155].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide}))
  const leaf=new T.PlaneGeometry(1,1,2,8)
  for(let i=0;i<leaf.attributes.position.count;i++){
    const u=leaf.attributes.uv.getX(i),v=leaf.attributes.uv.getY(i)
    leaf.attributes.position.setXYZ(i,(u-.5)*Math.sin(v*PI)**.76,.8*v-.96*v*v+Math.sin(u*PI)*.034,v)
  }
  leaf.computeVertexNormals()
  function plant(x,y,z,size=1){
    put(pot,celadon,x,y,z,size,size,size)
    for(const [h,w] of [[.08,.266],[.685,.345],[.87,.246]])cyl(m.brass,x,y+h*size,z,w*size,.026)
    for(let k=0;k<10;k++){
      let a=k*2.4,b=(.15+.44*rand())*size
      let end=new V(x+Math.cos(a)*b,y+size*(1.47+1.07*rand()),z+Math.sin(a)*b)
      let start=new V(x,y+size*.75,z)
      rod(m.rope,start,end,.018)
      for(let j=0;j<16;j++){
        let v=new V().lerpVectors(start,end,1-rand()*.53)
        put(leaf,greens[Math.floor(rand()*4)],...v,.064*size,.53*size,size*(.24+.22*rand()),0,rand()*tau,.45-rand())
      }
    }
  }
  for(let s of sides){
    plant(s*8.9,0,7.35);plant(s*8.85,0,-6.84)
    plant(s*1.71,F,-7.47,.64);path.block(s*1.71,-7.47,.24,.25,F+1.23,F)
    for(const z of [-3.21,2.4,6.2]){
      local(s*9.98,F,z,-s*PI/2,()=>{
        box(m.wood,0,.52,0,2.1,.112,.57)
        box(m.red,0,.436,0,1.91,.14,.42)
        for(const a of sides)for(const b of sides){
          box(m.dark,a*.842,.258,b*.192,.101,.516,.101)
          box(m.brass,a*.842,.064,b*.192,.112,.1,.112)
        }
        box(m.wood,0,1.23,-.221,2.05,.11,.12)
        for(let j=-4;j<=4;j++)box(m.dark,j*.217,.886,-.214,.062,.63,.068)
        for(const a of sides)box(m.silk,a*.494,.61,0,.79,.084,.466)
      })
    }
  }
  // Plum branches arranged by hand above the guest benches and entry.
  const petals=[0xb22e41,0xe86571,0xffbca3,0xf7d2c0].map(color=>new T.MeshStandardMaterial({color,roughness:.75}))
  const blossom=new T.IcosahedronGeometry(1,0)
  function plum(x,y,z,scale){
    path.block(x,z,.38*scale,.38*scale,y+2.13*scale,y)
    const jar=new T.LatheGeometry([[.19,0],[.21,.05],[.19,.12],[.32,.48],[.34,.58],[.30,.68],[.15,.79],[.13,1],[.17,1.05],[.11,1.05],[.105,.96]].map(p=>new T.Vector2(...p)),28)
    put(jar,celadon,x,y,z,scale,scale,scale)
    for(const [dy,r] of [[.1,.201],[.56,.349],[.6,.345],[.8,.153],[1.05,.172]])cyl(m.brass,x,y+dy*scale,z,scale*r,.017)
    for(let n=0;n<6;n++){
      const a=n*2.4,reach=(.36+.75*rand())*scale,height=(.64+.84*rand())*scale
      let begin=new V(x,y+.88*scale,z)
      for(let j=1;j<=5;j++){
        let end=new V(x+Math.cos(a)*reach*(j/5)**1.45,y+.88*scale+height*j/5,z+Math.sin(a)*reach*j/7)
        end.x+=.16*scale*(rand()-.5);end.y+=.17*scale*(rand()-.5)
        rod(m.dark,begin,end,(.026-.0037*j)*scale)
        if(j>1){
          const fork=end.clone().add(new V(rand()-.5,.11+rand()*.32,rand()-.5).multiplyScalar(scale*.63))
          rod(m.wood,begin,fork,.008*scale)
          for(let i=0;i<7;i++){
            const p=begin.clone().lerp(i%2?end:fork,.28+.78*rand())
            p.x+=(rand()-.5)*.057;p.z+=(rand()-.5)*.057
            let r=scale*(.015+.035*rand())
            put(blossom,petals[Math.floor(rand()*4)],...p,r,r*.9,r*.85,rand()*PI,rand()*PI)
          }
        }
        begin=end
      }
    }
  }
  for(const s of sides){
    plum(s*3.25,0,9.59,1.18)
    plum(s*6.11,F,9.68,.9)
    plum(s*9.62,F,-6.87,.95)
  }
  const spill=pools(scene,lights)
  const motes=new Float32Array(3*280)
  for(let i=0;i<motes.length;i+=3){motes[i]=rand()*18-9;motes[i+1]=rand()*7;motes[i+2]=rand()*15-7}
  const dustGeo=new T.BufferGeometry();dustGeo.setAttribute('position',new T.BufferAttribute(motes,3))
  const dust=new T.Points(dustGeo,new T.PointsMaterial({size:.037,map:m.halo,color:0xffd694,opacity:.51,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  scene.add(dust)
  const particles=motes.slice(),dustPos=dustGeo.attributes.position
  dustPos.setUsage(T.DynamicDrawUsage)
  const leafPosition=leaf.attributes.position,leafRest=leafPosition.array.slice()
  return (time,day)=>{
    for(let j=0;j<motes.length;j+=3){
      const t=time*(.24+.09*Math.sin(j))+j*2.381
      motes[j]=particles[j]+.28*Math.sin(t)+.13*Math.sin(t*2.81)
      motes[j+1]=particles[j+1]+.332+.23*Math.cos(.82*t)
      motes[j+2]=particles[j+2]+.31*Math.sin(t*.613)
    }
    dustPos.needsUpdate=true
    for(let j=0;j<billow.count;j++){
      const i=3*j,u=rest[i]+.5,v=1-curtain.attributes.uv.getY(j)
      const weight=Math.sin(PI*u)*v
      const breeze=.093*Math.sin(time*1.53-u*10+v*.7)+.048*Math.sin(time*.97+u*5+v)
      billow.setXYZ(j,rest[i]+breeze*.071*weight,rest[i+1]+.041*weight*Math.sin(time*1.81-u*8+v),rest[i+2]+breeze*weight)
    }
    billow.needsUpdate=true
    curtain.computeVertexNormals()
    for(let j=0;j<leafPosition.count;j++){
      const f=leafRest[j*3+2]
      leafPosition.setY(j,leafRest[j*3+1]+.055*f*f*Math.sin(time*1.57-f*2.92))
    }
    leafPosition.needsUpdate=true
    redShade.emissiveIntensity=2.54-1.47*day
    ivory.emissiveIntensity=1.72-1.08*day
    for(const {rig,body,tail,sprite} of pendants){
      rig.update(time)
      body(rig.movement,rig.power)
      tail(rig.fringe)
      sprite.position.copy(rig.position)
      const span=rig.radius*(6.86+1.7*(rig.power-1))
      sprite.scale.set(span,span,1)
      sprite.material.opacity=(.44-.29*day)*rig.power
    }
    spill(time,day)
  }
}
