// Kiln batches and presentation cases for the porcelain workshop.
// Coordinates stay in the local frame of the existing cabinet or counter.
export function ceramics(T,tools){
  const {add,box,orb,cyl,curve,ao,paint,mat,wood,bisque,white,gold,celadon,tenmoku,blueWhite,dish}=tools
  const pi=Math.PI,tau=2*pi
  let seed=51845
  const rand=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
  const silk=paint(512,256,(c,w,h)=>{
    c.fillStyle='#a5172f';c.fillRect(0,0,w,h)
    for(let i=0;i<w;i++){
      c.fillStyle=i%2?'#ffb9910b':'#39182a19';c.fillRect(i,0,1,h)
    }
    for(let y=0;y<=h;y+=64)for(let x=0;x<=w;x+=64){
      c.save();c.translate(x,y)
      c.strokeStyle='#e4776f62';c.lineWidth=1.6
      for(let i=0;i<8;i++){
        c.rotate(pi/4);c.beginPath();c.moveTo(0,0)
        c.bezierCurveTo(24,11,0,18,0,30);c.bezierCurveTo(0,18,-24,11,0,0);c.stroke()
      }
      c.restore()
    }
  })
  const satin=mat(0xffffff,.65,0,{map:silk,bumpMap:silk,bumpScale:.00032,emissive:0x83001a,emissiveIntensity:.111})
  const cream=mat(0xffecd6,.69)
  // A lattice opening and a pair of hanging lamps reflected in the thin glaze.
  // A directional approximation keeps the highlight camera-dependent without
  // rendering a separate cube map for a whole shelf of tiny pieces.
  function reflections(shader){
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 glazeRay = inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
      float horizontal = abs(glazeRay.x * glazeRay.z);
      float pane = abs(horizontal - .205);
      float opening = (1. - smoothstep(.097,.136,pane)) *
                      (1. - smoothstep(.185,.237,abs(glazeRay.y - .146)));
      float slat = smoothstep(.05,.23,abs(fract(horizontal * 14.) - .5));
      float shade = .4+.6*smoothstep(.007,.025,abs(glazeRay.y - .187));
      float lamp = max(0.,1.-abs(horizontal-.292)*8.-abs(glazeRay.y-.572)*6.);
      float grazing = pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      outgoingLight += (vec3(.52,.61,.68)*opening*shade*(.32+.68*slat)
                     + vec3(1.,.65,.31)*lamp*lamp*1.34) * (.46+grazing);
      #include <opaque_fragment>`)
  }
  // Translucent rice grains under a clear glaze, each with its own thicker edge.
  function grains(c,w,h,mask){
    c.fillStyle=mask?'#000':'#d7e4e3';c.fillRect(0,0,w,h)
    for(let j=0;j<5;j++)for(let i=0;i<24;i++){
      const x=(i+.25+.5*(j%2))*w/24,y=94+80*j
      c.save();c.translate(x,y);c.rotate(j%2?-.41:.41)
      c.beginPath();c.ellipse(0,0,10,31,0,0,tau)
      c.fillStyle=mask?'#fff':'#fff7d7';c.fill()
      c.lineWidth=4;c.strokeStyle=mask?'#666':'#7eaeac';c.stroke()
      c.restore()
    }
    if(!mask)for(const y of [9,24,467,483,501]){
      c.fillStyle='#163a73';c.fillRect(0,y,w,y===483?8:3)
    }
  }
  const rice=paint(1024,512,(...args)=>grains(...args,false))
  const linglong=mat(0xffffff,.135,.02,{map:rice,bumpMap:rice,bumpScale:.00039,
    emissive:0xffeac2,emissiveMap:paint(1024,512,(...args)=>grains(...args,true)),emissiveIntensity:1.55})
  // The glaze gets darker where it runs down and pools around the foot.
  function kiln(colors,spots){
    const map=paint(768,384,(c,w,h)=>{
      const grad=c.createLinearGradient(0,0,0,h)
      colors.forEach((color,i)=>grad.addColorStop([0,.074,.23,.649,.901,1][i],color))
      c.fillStyle=grad;c.fillRect(0,0,w,h)
      for(let i=0;i<1160;i++){
        const x=rand()*w,d=8+rand()*h*.72
        c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+4,d*.59,x+2,d)
        c.lineWidth=.6+rand()*3.5;c.strokeStyle=i%3?'#fff1d71c':'#33230a1c';c.stroke()
      }
      for(let i=0;i<4200;i++){
        const x=rand()*w,y=rand()*h,r=rand()**3*4+.45
        c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=spots[i%spots.length];c.fill()
      }
    })
    return mat(0xffffff,.19,.045,{map,emissiveMap:map,emissive:0xffedde,emissiveIntensity:.15,bumpMap:map,bumpScale:.00014})
  }
  const copper=kiln(['#fae1cb','#cc7366','#a21632','#760722','#490c17','#e2d9af'],['#fcd0af23','#32010035'])
  const oil=kiln(['#ba8752','#7e472b','#462c22','#132033','#271d1d','#c18f58'],['#ffe09775','#9fc6ef49','#f2ad6742'])
  const blossoms=paint(1024,512,(c,w,h)=>{
    c.fillStyle='#fff4df';c.fillRect(0,0,w,h)
    for(const y of [16,34,471,488]){
      c.fillStyle=y===34?'#377d70':'#ba824a';c.fillRect(0,y,w,5)
    }
    for(let i=-1;i<=3;i++){
      c.save();c.translate(i*w/3,438)
      c.strokeStyle='#4a3733';c.lineWidth=8
      c.beginPath();c.moveTo(-7,17);c.bezierCurveTo(214,-91,31,-219,307,-337);c.stroke()
      for(let j=0;j<8;j++){
        const x=87+j*16,y=-71-j*33,k=j%2?1:-1
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+54*k,y-16,x+k*109,y-6)
        c.lineWidth=3;c.stroke()
        for(let n=1;n<6;n++){
          c.save();c.translate(x+n*19*k,y-9);c.rotate(.4+n*2.8)
          c.beginPath();c.ellipse(0,25,9,29,0,0,tau)
          c.fillStyle=n%2?'#337160':'#6fa692';c.fill();c.restore()
        }
        c.save();c.translate(x+87*k,y-9)
        for(let b=0;b<6;b++){
          c.rotate(tau/6);c.beginPath();c.ellipse(0,16,13,21,0,0,tau)
          c.fillStyle=b%2?'#db6674':'#f49798';c.fill();c.lineWidth=1.5;c.strokeStyle='#9e2846';c.stroke()
          c.beginPath();c.moveTo(0,4);c.lineTo(1,21);c.stroke()
        }
        c.fillStyle='#efb03c';c.beginPath();c.arc(0,0,9,0,tau);c.fill()
        c.restore()
      }
      c.restore()
    }
  })
  const enamel=mat(0xffffff,.16,.01,{map:blossoms,emissiveMap:blossoms,emissive:0xfffee1,
    emissiveIntensity:.119,bumpMap:blossoms,bumpScale:.00039})
  for(const material of [...blueWhite,dish,celadon,white,tenmoku,linglong,oil,copper,enamel])material.onBeforeCompile=reflections
  function turn(a,x,y,z,r,h,p,n=20,lobes=0){
    const body=new T.LatheGeometry(p.map(([w,t])=>new T.Vector2(w*r,t*h)),n)
    const {position:q,uv}=body.attributes
    for(let i=0;i<q.count;i++){
      const t=p[i%p.length][1],theta=uv.getX(i)*tau
      uv.setY(i,t)
      if(lobes){
        const wave=Math.cos(theta*lobes)
        const f=1+.035*wave*t
        q.setXYZ(i,q.getX(i)*f,q.getY(i)+h*.024*wave*t**4,q.getZ(i)*f)
      }
    }
    if(lobes)body.computeVertexNormals()
    add(a,body,x,y,z)
  }
  const cupShape=[[.47,0],[.49,.085],[.64,.15],[.79,.34],[.938,.81],[1,.982],[.993,1],[.943,1],[.888,.805],[.754,.396],[.603,.218],[0,.159]]
  function cup(x,y,z,r,a,lobes=0){
    const h=r*1.22
    ao(x,y,z,2.21*r,2.16*r)
    turn(a,x,y,z,r,h,cupShape,lobes?40:18,lobes)
  }
  function covered(x,y,z,a,handle=false){
    const r=handle?.072:.091,h=handle?.151:.094
    const shape=handle?[[.64,0],[.65,.059],[.836,.094],[.893,.186],[.976,.879],[1,.984],[.99,1],[.94,1]]:cupShape.slice(0,8)
    ao(x,y,z,.218,.212)
    if(!handle){
      turn(a,x,y,z,.09,.022,[[.49,0],[.869,.593],[1,.96],[.98,1],[.61,.438],[0,.412]])
      y+=.01
    }
    turn(a,x,y,z,r,h,shape,26)
    if(handle)curve(white,[[x+.066,y+.126,z],[x+.107,y+.132,z],[x+.121,y+.091,z],[x+.094,y+.055,z],[x+.061,y+.039,z]],.007,12)
    turn(a===linglong?white:a,x,y+h-.005,z,r,.046,[[.887,0],[.995,.084],[.991,.191],[.812,.299],[.572,.48],[.197,.521],[.11,.706],[.251,.946],[.249,1],[.159,1],[.08,.798],[0,.764]],22)
    cyl(gold,x,y+h+.003,z,r*.996,r,.0018,24)
  }
  function flask(x,y,z,h,a){
    const r=h*.311
    ao(x,y,z,r*2.28,r*2.11)
    turn(a,x,y,z,r,h,[[.568,0],[.606,.044],[.861,.102],[.974,.203],[1,.306],[.917,.406],[.56,.519],[.438,.566],[.623,.646],[.677,.718],[.63,.787],[.374,.867],[.23,.89],[.194,.951],[.253,.979],[.249,1],[.147,1],[.138,.931],[0,.927]],23)
    cyl(gold,x,y+h*.911,z,r*.247,r*.258,.008,15)
    cyl(wood,x,y+h*1.019,z,r*.204,r*.148,h*.061,14)
    curve(satin,[[x-.034,y+h*.906,z],[x-.071,y+h*.811,z+.032],[x-.094,y+h*.703,z+.058],[x-.092,y+h*.541,z+.08]],.004,7)
    orb(gold,x-.092,y+h*.539,z+.08,.009,.011,.009)
    cyl(satin,x-.092,y+h*.539-.036,z+.08,.008,.016,.057,9)
  }
  function caseTop(x,y,z,w,d){
    ao(x,y,z,w*1.34,d*1.54)
    box(satin,x,y+.046,z,w,.092,d)
    box(satin,x,y+.117,z,w+.006,.047,d+.006)
    box(gold,x,y+.093,z,w+.008,.004,d+.008)
    for(const k of [-1,1])for(const upper of [0,1]){
      const front=z+.5*d+.004
      box(gold,x+k*(w/2-.022),y+(upper?.133:.008),front,.046,.011,.006)
      box(gold,x+k*(w/2-.005),y+(upper?.125:.018),front,.01,.028,.006)
    }
    for(const k of [-1,1]){
      box(gold,x+k*w*.35,y+.086,z+.5*d+.005,.031,.041,.007)
      orb(gold,x+k*w*.35,y+.081,z+.5*d+.012,.006,.012,.007,7)
    }
    curve(gold,[[x-.05,y+.081,z+.5*d+.009],[x-.04,y+.045,z+.5*d+.022],[x+.04,y+.045,z+.5*d+.022],[x+.05,y+.081,z+.5*d+.009]],.003,8)
  }
  function counter(){
    caseTop(-1.647,.987,-10.302,1.039,.244)
    for(let i=0;i<4;i++)covered(-2.055+.251*i,1.1275,-10.305,[linglong,white,enamel,linglong][i],true)
    for(let i=0;i<3;i++)cup(-1.021+i*.142,.987,-10.258,.059,[celadon,linglong,copper][i],i===0?8:0)
  }
  function lower(x,span,n,id){
    const a=[copper,oil,enamel,linglong][n]
    caseTop(x,.811,-.055,span-.166,.257)
    if(id%3===1){
      for(let i=-1;i<=1;i++)covered(x+i*(span-.166)*.316,.952,-.058,i===0?white:a,true)
    }else{
      flask(x-.088,.952,-.059,.437,a)
      flask(x+.124,.952,-.04,.249,n===0?enamel:celadon)
    }
    for(let i=0;i<5;i++)cup(x+(i-2)*(span-.172)/5,.811,.194,.055,i%2?linglong:a)
  }
  function mid(x,span,n){
    const a=[enamel,linglong,celadon,copper][n]
    const w=span-.163
    caseTop(x,1.549,-.062,w,.256)
    for(let i=-1;i<=1;i++)covered(x+i*w*.318,1.69,-.055,i===0?linglong:a)
    for(let j=-1;j<=1;j++)cup(x+j*.19,1.549,.18,.076,j===0?a:celadon,8)
  }
  function windowStand(s){
    flask(-.293,0,-.046,.506,s===1?enamel:copper)
    flask(.079,0,-.065,.391,s===1?oil:enamel)
    covered(.312,0,-.048,linglong)
    for(let j=-2;j<=2;j++)cup(.154+j*.144,0,.149,.062,[linglong,copper,celadon,oil,enamel][j+2],j===0?8:0)
  }
  function drying(){
    // Drying boards across the wall behind the workbench.
    for(let k=0;k<2;k++){
      const y=1.827,sign=k?1:-1
      box(wood,sign*.961,y,-17.485,1.074,.017,.232)
      for(const x of [1.465,.462])box(wood,sign*x,y-.022,-17.509,.027,.045,.145)
      for(let i=0;i<7;i++){
        const x=sign*(1.388-i*.143)
        const h=(.85+rand()*.16)*(k?.124:.102)
        const shape=k?[[.48,0],[.95,.227],[1,.41],[.888,.628],[.437,.79],[.42,.942],[.52,1],[.369,1],[.3,.804],[0,.748]]:cupShape
        turn(i%3?bisque:cream,x,y+.009,-17.473,.062,h,shape,14)
        ao(x,y+.009,-17.478,.133,.136)
      }
    }
  }
  return {counter,lower,mid,windowStand,drying}
}
