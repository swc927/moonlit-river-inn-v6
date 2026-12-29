import * as T from 'three'
import {floorY as F,steps,rise,tread,footZ,topZ,stairX,halfWidth,sideX,frontZ,posts} from './path.js'
import {paint,sign,rand,PI,tau} from './materials.js'
import {adorn} from './decor.js'
export function construct(scene,m,path){
  const V=T.Vector3, sides=[-1,1], cache=new Map(), dummy=new T.Object3D()
  let frame=new T.Matrix4()
  const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,20),ball=new T.SphereGeometry(1,16,10),sheet=new T.PlaneGeometry(1,1)
  function local(x,y,z,a,fn){
    const last=frame
    frame=last.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(x,y,z))
    fn();frame=last
  }
  // Record instance indices so a hanging assembly can move as a unit, while
  // retaining the original one-draw-per-material instancing strategy.
  let capture=null
  const movingBatches=new Set(),scratch=new T.Matrix4(),color=new T.Color()
  function movable(build){
    const slots=capture=[]
    build()
    capture=null
    return (transform,brightness)=>{
      for(const {group,index,base} of slots){
        const mesh=group.mesh
        mesh.setMatrixAt(index,scratch.multiplyMatrices(transform,base))
        if(brightness&&group.mat.userData.candle){
          mesh.setColorAt(index,color.setScalar(brightness))
        }
      }
    }
  }
  function put(geo,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    const k=geo.id+' '+mat.id+(capture?' hanging':'')
    if(!cache.has(k))cache.set(k,{geo,mat,matrices:[]})
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix()
    const matrix=frame.clone().multiply(dummy.matrix)
    const group=cache.get(k)
    if(capture){
      movingBatches.add(group)
      capture.push({group,index:group.matrices.length,base:matrix})
    }
    group.matrices.push(matrix);return matrix
  }
  const box=(...args)=>put(cube,...args),cyl=(mat,x,y,z,r,h)=>put(round,mat,x,y,z,r,h,r)
  function rod(mat,a,b,r,rect=false){
    const d=new V().subVectors(b,a),mid=new V().lerpVectors(a,b,.5)
    const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.clone().normalize()))
    put(rect?cube:round,mat,...mid,r,d.length(),r,e.x,e.y,e.z)
  }
  const gilding=paint(1024,128,(c,w,h)=>{
    c.fillStyle='#224848';c.fillRect(0,0,w,h)
    for(let i=0;i<5200;i++){
      c.fillStyle=i%2?'#ecd89824':'#24101b24'
      c.fillRect((i*47.61)%w,(i*i*.19)%h,1+i%6,2)
    }
    for(let i=0;i<8;i++){
      c.save();c.translate(i*128+64,64)
      for(let j=0;j<4;j++){
        c.rotate(PI/2)
        c.fillStyle='#ae3d2a';c.strokeStyle='#f4c474';c.lineWidth=3
        c.beginPath();c.moveTo(0,-7);c.bezierCurveTo(22,-29,11,-39,0,-45)
        c.bezierCurveTo(-11,-39,-22,-29,0,-7);c.fill();c.stroke()
        c.beginPath();c.moveTo(0,-17);c.lineTo(0,-35);c.stroke()
        c.beginPath();c.moveTo(64,29);c.quadraticCurveTo(47,46,30,34)
        c.bezierCurveTo(10,26,42,10,41,24);c.stroke()
      }
      c.restore()
    }
    for(const y of [4,11,114,121]){c.fillStyle='#e5b572';c.fillRect(0,y,w,3)}
  })
  const collar=new T.MeshStandardMaterial({map:gilding,bumpMap:gilding,bumpScale:.0012,metalness:.22,roughness:.34})
  const band=new T.CylinderGeometry(1,1,1,32,1,true)
  function pillar(x,z,r=.212){
    for(const y of [.632,2.918,4.283,7.018])put(band,collar,x,y,z,r*1.023,.152,r*1.023)
    cyl(m.red,x,4.26,z,r,8.35)
    for(const [y,rad,h,mat] of [[.13,1.38,.26,m.stone],[.285,1.28,.08,m.bronze],[.41,1.07,.19,m.dark],[.535,1.09,.034,m.brass],
      [3.05,1.07,.063,m.brass],[3.13,1.13,.09,m.dark],[3.24,1.16,.12,m.red],[3.33,1.26,.042,m.brass],
      [4.06,1.18,.2,m.dark],[4.18,1.15,.044,m.brass],[7.12,1.04,.045,m.brass],[7.22,1.18,.1,m.wood],[7.3,1.23,.04,m.brass]]){
      cyl(mat,x,y,z,r*rad,h)
    }
    for(const y of [3.5,7.51])for(let j=0;j<3;j++){
      const length=.63+j*.48
      for(const axis of [0,1]){
        box(j===1?m.jade:m.dark,x,y+j*.14,z,axis?.26:length,.15,axis?length:.26)
        for(const s of sides){
          box(m.red,x+(axis?0:s*(length/2-.103)),y+.09+j*.14,z+(axis?s*(length/2-.103):0),.21,.19,.21)
          box(m.brass,x+(axis?0:s*(length/2-.103)),y+.024+j*.14,z+(axis?s*(length/2-.103):0),.216,.022,.216)
        }
      }
    }
  }
  // Deep square spirals on paper, based on the nested fretwork in the preview.
  function panel(x,bottom,z,w,h,glazed){
    if(glazed)box(m.paper,x,bottom+h/2,z-.049,w,h,.022)
    for(const dy of [0,h])box(m.dark,x,bottom+dy,z,w,.082,.096)
    for(const s of sides){
      box(m.dark,x+s*w*.5,bottom+h/2,z,.063,h,.09)
      for(const f of [.25,.75]){
        let y=bottom+f*h
        const edge=f>.5?1:-1
        box(m.dark,x+s*w*.32,y,z,.037,h*.36,.063)
        box(m.dark,x+s*w*.161,y+edge*h*.129,z,.032,h*.101,.062)
        for(const d of [-1,1])box(m.dark,x,y+d*h*.18,z,w*.64,.038,.062)
        box(m.dark,x+s*w*.32,y+edge*h*.078,z,w*.32,.036,.062)
        box(m.dark,x+s*w*.08,y-edge*h*.18,z,w*.15,.036,.062)
      }
    }
    for(const f of [.034,.5,.966])box(m.dark,x,bottom+h*f,z,.032,h*(f===.5?.137:.071),.05)
    box(m.dark,x,bottom+h*.5,z,w,.042,.075)
    for(const y of [.25,.75]){
      for(const s of sides){
        box(m.dark,x+s*w*.15,bottom+y*h,z,.033,.178*h,.054)
        box(m.dark,x,bottom+(y+s*.089)*h,z,w*.33,.032,.054)
      }
    }
  }
  function wall(length,parts,rear=false,entry=false){
    let width=length/parts
    for(let level of [0,F]){
      for(let i=0;i<parts;i++){
        const x=(i+.5)*width-length/2
        local(x,level,0,0,()=>{
          const moon=rear&&level&&Math.abs(x)<1
          const gate=entry&&!level&&Math.abs(x)<1
          const bare=rear&&!level&&Math.abs(x)<5
          const doors=!entry&&level&&!moon&&(rear||i%2===1)
          if(moon){
            const shape=new T.Shape()
            shape.moveTo(-width/2,0);shape.lineTo(width/2,0);shape.lineTo(width/2,4.36);shape.lineTo(-width/2,4.36);shape.closePath()
            const hole=new T.Path();hole.absarc(0,1.97,1.525,0,tau,true);shape.holes.push(hole)
            put(new T.ExtrudeGeometry(shape,{depth:.18,bevelEnabled:false,curveSegments:50}),m.plaster,0,0,-.18,1,1,1)
            for(const [r,z,rad,mat] of [[1.536,0,.118,m.dark],[1.66,.048,.034,m.wood],[1.52,.11,.02,m.brass]]){
              put(new T.TorusGeometry(r,rad,10,96),mat,0,1.97,z,1,1,1)
            }
          }else if(bare)box(m.plaster,0,1.88,-.085,width,3.9,.15)
          else{
            if(!gate){
              box(m.wood,0,.465,0,width,.93,.14)
              for(let j=0;j<4;j++){
                let a=width/4*(j-1.5)
                box(m.dark,a,.49,.087,width/4-.08,.62,.065)
                box(m.red,a,.49,.132,width/4-.2,.49,.035)
              }
              for(let j=0;j<4;j++)panel((j-1.5)*width/4,.94,.05,width/4,2.19,doors||(i+Number(entry))%3===0||rear)
              box(m.dark,0,.93,.1,width,.14,.2)
              box(m.brass,0,1.012,.176,width,.018,.035)
            }
            if(doors){
              for(const s of sides){
                box(m.dark,.051*s,1.56,.143,.092,3.12,.098)
                box(m.bronze,.12*s,1.29,.21,.12,.39,.05)
                put(new T.TorusGeometry(.065,.012,7,16),m.brass,s*.115,1.23,.26,1,1,1)
              }
            }
            box(m.plaster,0,3.69,-.1,width,1.1,.19)
          }
          for(const s of sides)box(m.dark,s*(width/2-.075),2,.049,.16,4,.24)
          for(let dy of (moon?[.12,3.78]:gate?[3.18,3.78]:[.12,3.18,3.78]))box(m.dark,0,dy,.07,width,.18,.25)
          if(!bare&&!moon)for(let j=0;j<11;j++){
            let a=(j-5)*width/11
            box(m.wood,a,3.47,.07,.284,.284,.08,0,0,PI/4)
            box(m.jade,a,3.47,.115,.216,.216,.02,0,0,PI/4)
            put(ball,m.brass,a,3.47,.127,.036,.036,.022)
          }
        })
      }
    }
  }
  local(0,0,-8,0,()=>wall(21,5,true))
  local(0,0,10.35,PI,()=>wall(21,5,false,true))
  for(const s of sides)local(s*10.5,0,1.175,-s*PI/2,()=>wall(18.35,5))
  // Balcony boards, fascia and underside joists
  function deck(x,z,w,d){
    box(m.dark,x,F-.235,z,w,.32,d)
    const n=Math.ceil(w/2.7),k=Math.ceil(d/2.7)
    for(let a=0;a<n;a++)for(let b=0;b<k;b++)box(m.plank,x-w/2+(a+.5)*w/n,F-.04,z-d/2+(b+.5)*d/k,w/n,.08,d/k)
  }
  deck(0,(-8+topZ)/2,21,8+topZ)
  deck(0,(10.35+frontZ)/2,21,10.35-frontZ)
  for(const s of sides){
    deck(s*(10.5+sideX)/2,(frontZ+topZ)/2,10.5-sideX,frontZ-topZ)
    for(const z of posts)pillar(s*sideX,z)
    for(const x of [2.04,4.84])pillar(s*x,-5.52,.175)
    for(let j=0;j<23;j++)box(m.wood,8.69*s,F-.413,topZ+j*.594,3.61,.138,.126)
    for(const z of [topZ,frontZ])for(let j=0;j<16;j++)box(m.wood,s*(j+.5)*.64,F-.425,z+(z===topZ?-1.35:1.18),.14,.145,2.3)
  }
  // Gallery balustrades with recessed meander motifs and brass caps.
  function rail(x,z,angle,len,fascia=false){
    local(x,0,z,angle,()=>{
      if(fascia){
        for(const [y,h,mat] of [[-.273,.24,m.red],[-.372,.034,m.brass],[-.113,.038,m.brass],[.004,.1,m.dark]]){
          box(mat,len*.5,F+y,0,len,h,.185)
        }
        for(let j=.19;j<len;j+=.33)put(ball,m.brass,j,F-.232,.102,.029,.029,.02)
      }
      if(!fascia||angle!==0){
        for(const y of [.13,.81,.978])box(m.wood,len/2,F+y,0,len,y===.978?.105:.072,.114)
        box(m.brass,len/2,F+.928,0,len,.019,.116)
        const n=Math.round(len/.61),w=len/n
        for(let j=0;j<=n;j++){
          const a=w*j
          box(m.red,a,F+.54,0,.081,.87,.081)
          if(j%3===0||j===n){
            box(m.dark,a,F+.554,0,.146,1.09,.146)
            box(m.brass,a,F+1.07,0,.16,.047,.16)
            put(ball,m.wood,a,F+1.155,0,.089,.11,.089)
          }
          if(j<n){
            const b=a+w*.5
            for(const s of sides){
              box(m.wood,b+s*w*.282,F+.472,0,.041,.435,.052)
              box(m.wood,b,F+.472+s*.205,0,w*.62,.042,.052)
              box(m.wood,b,F+.472+s*.265,0,.047,.108,.049)
              box(m.wood,b+s*w*.373,F+.472,0,w*.186,.04,.049)
            }
            box(m.brass,b,F+.47,0,.111,.111,.047,0,0,PI/4)
          }
        }
      }
    })
  }
  rail(-sideX,topZ,0,2*sideX,true)
  rail(-2.3,topZ,0,4.6);rail(-sideX,topZ,0,2.3);rail(4.54,topZ,0,2.3)
  rail(sideX,frontZ,PI,2*sideX,true)
  for(const s of sides)rail(s*sideX,s>0?topZ:frontZ,-s*PI/2,frontZ-topZ,true)
  for(const s of sides){
    const x=stairX*s
    for(let j=0;j<steps;j++){
      // Fitted wainscoting seals the storage space beneath each flight.
      const h=(j+1)*rise-.05
      box(m.dark,x,h/2,footZ-(j+.5)*tread,2*halfWidth-.15,h,tread)
      for(const sign of sides){
        const sx=x+sign*(halfWidth-.074)
        if(h>.25)box(m.wood,sx,h*.45,footZ-(j+.5)*tread,.019,h*.75,tread-.028)
        if(j%4===2)box(m.red,sx,h*.46,footZ-(j+.5)*tread,.09,h*.92,.103)
      }
    }
    for(let i=0;i<steps;i++){
      const z=footZ-(i+.5)*tread,y=rise*(i+1)
      box(m.dark,x,y-.148,z,halfWidth*2,.22,tread)
      box(m.wood,x,y-.038,z+.015,halfWidth*2+.04,.075,tread+.035)
      box(m.bronze,x,y-.031,z+.176,halfWidth*2,.02,.015)
      for(let side of sides)box(m.red,x+side*.925,y-.012,z,.082,.025,.286)
    }
    for(let e of sides){
      const a=x+e*halfWidth
      box(m.bronze,a-e*.08,.086,(footZ+topZ)/2,.088,.125,footZ-topZ)
      for(const [dy,r,mat] of [[-.19,.215,m.red],[.235,.068,m.dark],[.832,.07,m.wood],[.953,.125,m.red],[1.028,.024,m.brass]]){
        rod(mat,new V(a,dy+.09,footZ),new V(a,dy+F+.09,topZ),r,true)
      }
      for(let j=0;j<=steps;j++){
        const z=footZ-j*tread,y=j*rise
        if(j===0||j===steps||j%6===0){
          box(m.dark,a,y+.554,z,.17,1.14,.17)
          for(const d of [.215,.94,1.106])box(m.brass,a,y+d,z,.184,.042,.184)
          put(ball,m.wood,a,y+1.207,z,.119,.128,.119)
        }else{
          for(const d of [.26,.64,.855])cyl(m.brass,a,y+d,z,.054,.044)
          cyl(m.red,a,y+.525,z,.042,1.015)
          put(ball,m.dark,a,y+.583,z,.068,.144,.068)
        }
      }
    }
  }
  // Close the triangular ends with vertical timbers following the pitch.
  for(const z of [-8.01,10.36]){
    for(let j=-35;j<=35;j++){
      const height=2.4-Math.abs(j)*.055
      box(j%3?m.dark:m.black,j*.3,7.94+height*.5,z,.3,height,.21)
      box(m.wood,j*.3+.144,7.94+height*.5,z,.024,height,.238)
    }
    for(const s of sides)box(m.red,s*5.18,9.09,z,10.63,.167,.31,0,0,-s*.181)
  }
  // Exposed timber trusses
  for(const s of sides){
    box(m.dark,5.42*s,9.285,1.175,11.62,.21,19,0,0,-s*.181)
    for(let j=0;j<22;j++)box(m.wood,(j+.5)*.5*s,10.14-(j+.5)*.092,1.17,.131,.192,18.55)
    for(const z of posts){
      box(m.dark,5.29*s,9.022,z,10.93,.284,.35,0,0,-s*.181)
      box(m.dark,s*sideX,7.975,1.15,.386,.342,18.55)
      box(m.jade,s*sideX,7.81,1.15,.39,.09,18.55)
      rod(m.red,new V(6.7*s,7.86,z),new V(2.54*s,9.53,z),.22,true)
    }
  }
  for(const z of posts){
    box(m.dark,0,7.955,z,20.9,.28,.39);box(m.brass,0,7.854,z,20.95,.028,.4)
    box(m.wood,0,8.89,z,.27,1.88,.294)
  }
  const tick=adorn(scene,m,{local,movable,put,box,rod,cyl,ball,sheet},path)
  for(const group of cache.values()){
    const {geo,mat,matrices}=group
    const mesh=group.mesh=new T.InstancedMesh(geo,mat,matrices.length)
    if(movingBatches.has(group)){
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      mesh.name='Hanging lantern · '+(mat.name||'hardware')
    }
    matrices.forEach((a,i)=>mesh.setMatrixAt(i,a))
    mesh.castShadow=mat!==m.paper&&!mat.transparent&&mat.isMeshStandardMaterial
    mesh.receiveShadow=true
    scene.add(mesh)
  }
  return (time,day)=>{
    tick(time,day)
    for(const {mesh} of movingBatches){
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
    }
  }
}
