import {pourPose,teaColors,portions} from './serving.js'
// The static place setting exchanges props with this rig only at contact.
// Metre coordinates are relative to the seat centre. The guest faces -Z.
export function diningPose(T,r){
  const {root,body,chest,head,hat,chinCord,sword,sling,robe,tail,limbs,
    mat,cord,ball,band,rig,mesh,v,leather,teak,gold,batch}=r
  const {sin,cos,PI,max,min,abs}=Math
  const mix=(a,b,t)=>a+(b-a)*t
  const ramp=(a,b,t)=>{const f=min(1,max(0,(t-a)/(b-a)));return f*f*(3-2*f)}
  const china=mat(0xfff7df,.19),blue=mat(0x16356c,.21),tea=mat(0xac5613,.21)
  const flour=mat(0xffdfa4),blush=mat(0xffc4ac),caramel=mat(0xc47d36),bean=mat(0x661923)
  const berry=mat(0xe02b0d,.2),bamboo=mat(0xe5b878)
  const cup=rig(root),sticks=rig(root),spoon=rig(root)
  cup.name='Tea in hand';sticks.name='Bamboo chopsticks';spoon.name='Porridge spoon'
  const mouth=ball(head,mat(0x582220),0,.052,-.0896,.017,.005,.0018,14)
  mouth.visible=false
  // Profile doubles back into the bowl so the inner rim remains visible while tilted.
  const profile=[[0,-.029],[.023,-.029],[.023,-.023],[.027,-.02],[.035,-.008],
    [.041,.011],[.044,.029],[.041,.029],[.038,.01],[.03,-.007],[.021,-.015],[0,-.016]]
  mesh(cup,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36),china)
  const lip=mesh(cup,new T.TorusGeometry(.0426,.0022,6,44),blue,0,.028)
  lip.rotation.x=PI/2
  band(cup,blue,-.019,.029,.029,.0024)
  for(let i=0;i<10;i++){
    const a=i*PI/5
    ball(cup,blue,.037*sin(a),.001,.037*cos(a),.002,.003,.002,8)
  }
  const liquid=mesh(cup,new T.CylinderGeometry(.038,.032,.004,32),tea,0,.018)
  const handles=[]
  const length=Math.hypot(.255,.012)
  for(const s of [-1,1]){
    const h=rig(sticks)
    handles.push(h)
    function segment(z,len,rr,material){
      const o=mesh(h,new T.CylinderGeometry(rr,rr,len,10),material,0,0,z)
      o.rotation.x=PI*.5
    }
    segment((length-.08)/2,length-.08,.0036,bamboo)
    segment(length-.04,.08,.0039,teak)
    for(const z of [length-.075,length-.068,length-.01])segment(z,.0022,.0041,gold)
  }
  ball(spoon,china,0,0,0,.026,.01,.042,20)
  cord(spoon,china,.008,[0,0,.026],[0,.003,.06],[0,.017,.128],[0,.02,.159])
  ball(spoon,blue,0,.026,.15,.004,.002,.005)
  const bites=[]
  for(let i=0;i<6;i++){
    const b=rig(root)
    b.name='Morsel '+i;b.visible=false;bites.push(b)
    if(i===0){
      ball(b,flour,0,0,0,.033,.026,.033,20)
      for(let j=0;j<9;j++){
        const a=j*2*PI/9
        ball(b,flour,.012*sin(a),.019,.012*cos(a),.006,.01,.006,8)
      }
    }else if(i===1){
      ball(b,blush,0,0,0,.023,.008,.038,18)
      for(let j=0;j<5;j++){
        ball(b,bean,.011*cos(j*2.45),.005,.024*sin(j*2.45),.0035,.003,.005,8)
        ball(b,caramel,.015*cos(j),.007,.019*sin(j),.0023,.001,.002,6)
      }
    }else if(i===2){
      for(let j=0;j<5;j++){
        const a=j*PI*.4
        ball(b,blush,.016*cos(a),0,.016*sin(a),.016,.016,.016)
        ball(b,caramel,.016*cos(a),.013,.016*sin(a),.01,.0045,.01)
      }
      ball(b,bean,0,.014,0,.009,.006,.009)
    }else if(i===3){
      ball(b,caramel,0,.003,0,.024,.012,.02)
      for(let j=-2;j<=2;j++){
        const x=j*.005
        cord(b,flour,.0023,[x,-.025,-.012],[x,.011,-.014],[x,.015,.005],[x,-.008,.016],
          [x+.004,-.032,.008],[x,-.054-.009*cos(j*3),.013])
      }
    }else if(i===4){
      ball(b,berry,0,0,0,.025,.026,.025,20)
      ball(b,bean,0,.025,0,.005,.002,.005)
    }else{
      for(const x of [-.009,.009]){
        ball(b,caramel,x,0,0,.011,.017,.033,14)
        ball(b,flour,x,.014,0,.005,.004,.027)
      }
    }
    batch(b)
  }
  batch(spoon);batch(sticks)
  cup.visible=sticks.visible=spoon.visible=false

  // Build the seated brocade profile in advance. Each horizontal ring turns around
  // the knees, leaving the back on the bench and a short skirt in front of the shins.
  const attr=robe.geometry.attributes.position,target=new Float32Array(attr.array.length)
  const stations=[
    [.269,-.469,.272,-.226,.248],[.303,-.467,.302,-.222,.247],[.34,-.465,.345,-.219,.244],
    [.386,-.462,.388,-.214,.241],[.435,-.461,.425,-.21,.238],[.484,-.457,.448,-.204,.235],
    [.512,-.447,.452,-.171,.232],[.529,-.426,.451,-.131,.23],[.541,-.398,.45,-.084,.226],
    [.547,-.36,.451,-.039,.223],[.55,-.311,.454,.009,.22],[.552,-.25,.46,.062,.216],
    [.557,-.195,.473,.098,.209],[.561,-.147,.497,.114,.192],[.572,-.109,.531,.123,.182],
    [.607,-.102,.587,.124,.182],[.646,-.098,.63,.122,.179],[.664,-.119,.664,.118,.173]]
  for(let i=0;i<attr.count;i++){
    const row=Math.floor(i/89),a=(i%89/44-1)*PI,[yf,zf,yb,zb,w]=stations[row]
    const f=(cos(a)+1)*.5,fold=.009*sin(17*a+row*.26)+.003*sin(33*a-row*.23)
    target[3*i]=sin(a)*(w+fold)
    target[3*i+1]=mix(yf,yb,f)+.354+fold*(1-f)+.008*sin(a*3)*max(0,1-row/4)
    target[3*i+2]=mix(zf,zb,f)+fold*cos(a)-.03
  }
  const inverse=new T.Quaternion(),down=v(0,-1,0),axis=v(),normal=v(),joint=v(),delta=v(),fore=v()
  const qa=new T.Quaternion(),qb=new T.Quaternion()
  function arm(limb,point,amount){
    const {shoulder,elbow,s}=limb
    const grip=v(-.018*s,-.344,-.006)
    delta.copy(point).sub(body.position).applyQuaternion(inverse.copy(body.quaternion).invert())
    delta.sub(chest.position).applyQuaternion(inverse.copy(chest.quaternion).invert()).sub(shoulder.position)
    const a=.281,b=grip.length(),d=max(b-a+.001,min(a+b-.001,delta.length()))
    const along=(d*d+a*a-b*b)/(2*d),radius=Math.sqrt(max(0,a*a-along*along))
    axis.copy(delta).normalize()
    // Keep the elbow outside the ribs and above the near lip of the tabletop.
    normal.set(s*.54,-.72,.09)
    normal.addScaledVector(axis,-normal.dot(axis)).normalize()
    joint.copy(axis).multiplyScalar(along).addScaledVector(normal,radius)
    fore.copy(delta).sub(joint).normalize()
    qa.setFromUnitVectors(down,joint.normalize())
    qb.setFromUnitVectors(grip.normalize(),fore).premultiply(inverse.copy(qa).invert())
    shoulder.quaternion.slerp(qa,amount);elbow.quaternion.slerp(qb,amount)
  }
  const mouthPoint=v(),left=v(),right=v(),tip=v(),direction=v(),origin=v(),rim=v()
  let active=false
  return function dine(sit,action='idle',phase=0,time=0,foodIndex=0,remaining=3,blend=0,sips=3){
    sit=min(1,max(0,sit))
    if(sit<=0){
      if(active){
        sword.visible=sling.visible=true
        cup.visible=sticks.visible=spoon.visible=mouth.visible=false
        for(const b of bites)b.visible=false
        active=false
      }
      return
    }
    active=true
    hat.visible=chinCord.visible=sword.visible=sling.visible=false
    const eat=action==='eat',drink=action==='drink',talk=action==='talk'
    const t=phase,choice=min(5,max(0,Number(foodIndex)|0)),porridge=choice===1
    const lift=eat?ramp(.24,.515,t)*(1-ramp(.614,.779,t)):
      drink?ramp(.18,.485,t)*(1-ramp(.663,.84,t)):0
    const pick=eat?ramp(.01,.12,t)*(1-ramp(.88,.99,t)):
      drink?ramp(.01,.18,t)*(1-ramp(.84,.99,t)):0
    const tilt=drink?ramp(.485,.566,t)*(1-ramp(.586,.664,t)):0
    const speech=talk?ramp(0,.09,t)*(1-ramp(.84,1,t)):0
    const chew=eat?ramp(.534,.61,t)*(1-ramp(.89,1,t)):0
    const breath=sin(time*1.71)
    const y0=body.position.y
    body.position.lerp(v(0,-.354,.03),sit)
    body.rotation.y*=1-sit
    chest.rotation.x=mix(chest.rotation.x,-.083-.072*pick-.068*lift+.032*tilt+.009*breath,sit)
    chest.rotation.y=mix(chest.rotation.y,-.064*pick+.106*speech+.019*sin(.96*time),sit)
    head.rotation.x=mix(head.rotation.x,-.15-.122*pick+.136*lift+.215*tilt+
      .018*breath+.036*chew*sin(15*time)+speech*(.089+.083*sin(time*4.28)),sit)
    head.rotation.y=mix(head.rotation.y,-.071*pick*(1-lift)+.08*sin(time*.84)*(1-pick)+.24*speech,sit)
    tail.rotation.x=mix(tail.rotation.x,-chest.rotation.x-.082,sit)
    const open=eat?ramp(.45,.521,t)*(1-ramp(.544,.596,t)):0
    mouth.visible=open+speech+chew>.015
    mouth.scale.y=.001+.009*open+.003*chew*(1+sin(time*14))+.004*speech*(1+sin(time*19.2))
    // Interpolate the legs via an ankle target so the soles stay planted.
    for(const {s,thigh,shin,foot} of limbs){
      const z=mix(.056*s,-.352+.019*s,sit)
      const dy=.889+mix(y0,-.354,sit)-.096
      const theta=Math.atan2(-z,dy),bend=Math.acos(min(1,Math.hypot(dy,z)/.812))
      thigh.rotation.x=theta+bend;shin.rotation.x=-2*bend;foot.rotation.x=bend-theta
    }
    // Draw the lower hem forward before the hips settle on the bench.
    const tuck=1-(1-sit)**4
    for(let i=0;i<target.length;i+=3){
      const drape=mix(tuck,sit,ramp(.796,.902,target[i+1]))
      attr.array[i]=mix(attr.array[i],target[i],sit)
      attr.array[i+1]=mix(attr.array[i+1],target[i+1],sit)
      attr.array[i+2]=mix(attr.array[i+2],target[i+2],drape)
    }
    attr.needsUpdate=true;robe.geometry.computeVertexNormals()
    root.worldToLocal(head.localToWorld(mouthPoint.set(0,.054,-.09)))
    left.set(-.271,.874+.004*breath,-.339)
    right.set(.336,.877-.004*breath,-.336)
    if(action==='refill'){
      const pose=pourPose(t)
      const hold=ramp(0,.115,t)*(1-ramp(.90,1,t))
      const handle=v(-.096,.056,0).applyEuler(new T.Euler(0,pose.yaw,pose.tilt,'YXZ'))
      left.lerp(handle.add(v(pose.x,pose.y,pose.z)),hold)
      left.y+=.027*sin(PI*hold)
    }
    if(talk){
      left.y+=speech*(.078+.052*sin(time*3.33))
      left.x+=speech*(.048+.031*cos(time*3.33))
      right.y+=speech*(.055-.034*sin(time*3.33))
    }
    cup.visible=drink&&t>=.18&&t<=.84
    sticks.visible=eat&&!porridge&&t>=.12&&t<=.88
    spoon.visible=eat&&porridge&&t>=.12&&t<=.88
    for(const b of bites)b.visible=false
    if(drink){
      cup.rotation.x=.662*tilt
      rim.set(0,.028,.044).applyQuaternion(cup.quaternion)
      cup.position.set(.255,.866,-.413).lerp(origin.copy(mouthPoint).sub(rim),lift)
      cup.position.y+=.027*sin(PI*lift)
      cup.position.z-=.062*sin(PI*lift)
      liquid.rotation.x=-.36*tilt
      tea.color.setHex(teaColors[blend])
      const level=sips-ramp(.49,.64,t)
      liquid.visible=level>.075
      liquid.position.y=-.015+level*.011+.006*tilt
      liquid.scale.setScalar(.7+.1*level)
      right.lerp(origin.copy(cup.position).add(v(.045+.027*lift+.017*sin(PI*lift),-.006-.011*sin(PI*lift),.004)),pick)
      right.y+=.047*sin(PI*pick)
      const support=ramp(.24,.82,lift)
      left.lerp(origin.copy(cup.position).add(v(-.066,-.025,.001)),support)
      left.y+=.058*sin(PI*support)
    }else if(eat){
      const take=ramp(.12,.24,t)*(1-ramp(.779,.88,t))
      const rest=porridge?tip.set(.201,.856,-.528):tip.set(.196,.853,-.578)
      const ix=min(2,max(0,3-remaining)),[x,z]=portions[ix]
      const depth=porridge||choice===3?.017*ix:0
      const tray=v(x,(porridge?.948:.957)-depth,z)
      rest.lerp(tray,take)
      tip.y+=.083*sin(PI*take)
      tip.lerp(origin.copy(mouthPoint).add(v(0,porridge?-.012:-.002,porridge?-.033:-.022)),lift)
      tip.y+=.021*sin(PI*lift)
      tip.z-=.084*sin(PI*lift)
      const yaw=take*take*mix(.794,2.32,lift),pitch=porridge?-.063*lift:mix(-.047,.665,take)-.99*lift
      const tool=porridge?spoon:sticks
      tool.position.copy(tip)
      tool.rotation.set(-pitch,yaw,0,'YXZ')
      direction.set(0,0,1).applyQuaternion(tool.quaternion)
      const pinch=ramp(.20,.239,t)*(1-ramp(.55,.607,t))
      for(const [j,h] of handles.entries()){
        const s=j===0?-1:1
        h.position.x=s*(.006+.021*take-.019*pinch)
        h.rotation.y=-s*(h.position.x*s-.006)/.177
      }
      right.lerp(origin.copy(tip).addScaledVector(direction,porridge?.116:.145+.027*take),pick)
      right.y+=(.019-.012*take)*pick+.054*sin(PI*pick)
      if(eat&&t>=.24&&t<.59){
        const b=bites[choice];b.visible=true
        b.position.copy(tip);b.scale.setScalar(1-ramp(.505,.59,t))
        if(porridge){b.quaternion.copy(spoon.quaternion);b.position.y+=.011}
        b.position.lerp(mouthPoint,ramp(.499,.58,t))
      }
    }
    const raise=sin(PI*sit)*.103
    left.y+=raise;right.y+=raise
    const reach=ramp(.025,.56,sit)
    arm(limbs[0],left,reach);arm(limbs[1],right,reach)
  }
}
