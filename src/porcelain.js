import { ceramics } from './ceramics.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Walk-in porcelain workshop. Dimensions in metres, facing +Z.
export function porcelain(T, scene, m, block) {
  const shop = new T.Group()
  shop.name = '青花瓷坊 · porcelain atelier'
  scene.add(shop)
  let seed = 12302
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296
  const pi = Math.PI, tau = pi*2, v = (x,y,z) => new T.Vector3(x,y,z)
  const mat = (color, roughness=.62, metalness=0, more={}) => new T.MeshStandardMaterial({color,roughness,metalness,...more})
  let batches = new Map()
  let parent = new T.Matrix4()
  const transform = (x,y,z,rx=0,ry=0,rz=0) => new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z)
  function place(x,y,z,rx,ry,rz,fn) {
    const prev = parent
    parent = parent.clone().multiply(transform(x,y,z,rx,ry,rz))
    fn()
    parent = prev
  }
  function add(material, geo, x,y,z,rx=0,ry=0,rz=0) {
    if (!batches.has(material)) batches.set(material,[])
    geo.applyMatrix4(transform(x,y,z,rx,ry,rz).premultiply(parent))
    batches.get(material).push(geo.index ? geo : geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i)))
  }
  const box = (a,x,y,z,w,h,d,rx=0,ry=0,rz=0) => add(a,new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz)
  const cyl = (a,x,y,z,rt,rb,h,n=16,rx=0,rz=0) => add(a,new T.CylinderGeometry(rt,rb,h,n),x,y,z,rx,0,rz)
  const orb = (a,x,y,z,w,h,d,n=10) => add(a,new T.SphereGeometry(1,n,Math.max(4,n/2|0)).scale(w,h,d),x,y,z)
  const ring = (a,x,y,z,r,b,rx=0,n=24) => add(a,new T.TorusGeometry(r,b,5,n),x,y,z,rx)
  const lathe = (a,x,y,z,p,n=22) => add(a,new T.LatheGeometry(p.map(([r,h])=>new T.Vector2(r,h)),n),x,y,z)
  function rod(a,p,q,r,to=r,n=6) {
    const begin = v(...p), end = v(...q), d = end.clone().sub(begin), c = begin.add(end).multiplyScalar(.5)
    const geo = new T.CylinderGeometry(to,r,d.length(),n,1,true)
    geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize()))
    add(a,geo,c.x,c.y,c.z)
  }
  const curve = (a,p,r,n=12) => add(a,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(pt=>v(...pt))),n,r,5,false),0,0,0)
  const quad = (a,x,y,z,w,h,rx=0,ry=0) => add(a,new T.PlaneGeometry(w,h),x,y,z,rx,ry)
  const font = 'Brush,"STKaiti","Kaiti SC","KaiTi","Songti SC","Noto Serif CJK TC","PMingLiU",serif'
  function paint(w,h,draw) {
    const canvas=document.createElement('canvas')
    canvas.width=w; canvas.height=h
    draw(canvas.getContext('2d'),w,h)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=4
    return map
  }
  function flecks(c,w,h,n) {
    for(let i=0;i<n;i++){
      c.fillStyle=rand()>.5?'#fff5d42a':'#1c0e0c20'
      c.fillRect(rand()*w,rand()*h,rand()*3+1,.5+rand()*2)
    }
  }
  const {wood,dark,red,brass}=m
  const both=[-1,1], facing=pi/2
  const ivory=mat(0xf2e6c7,.47), ink=mat(0x132635,.52), cobalt=mat(0x174f87,.23), white=mat(0xe5eee4,.19)
  const tile=mat(0x223e51,.45,.08,{side:T.DoubleSide}),ridge=mat(0x3a5e6d,.32,.14), ab=mat(0x141c27,.46)
  const gold=mat(0xd7aa54,.39,.39,{emissive:0xc88932,emissiveIntensity:.18})
  const lacquer=mat(0x741f15,.41,.06), thread=mat(0xb42714,.64), hemp=mat(0xb28051)
  const contact=new T.MeshBasicMaterial({map:paint(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32)
    g.addColorStop(0,'#0f0800e0');g.addColorStop(.46,'#180d07b4');g.addColorStop(1,'#10090000')
    c.fillStyle=g;c.fillRect(0,0,64,64)
  }),transparent:true,depthWrite:false})
  const ao=(x,y,z,w,d)=>quad(contact,x,y+.002,z,w,d,-pi/2)
  // Brush motifs are painted into fired underglaze maps, never applied as flat cutouts.
  function flower(c,x,y,r,fg,bg,n=7){
    c.save();c.translate(x,y);c.scale(r,r)
    c.lineWidth=.033
    for(let tier=0;tier<2;tier++){
      for(let j=0;j<n;j++){
        c.rotate(tau/n)
        c.beginPath();c.moveTo(0,0)
        c.bezierCurveTo(.29,-.132,.519,-.83,0,-1)
        c.bezierCurveTo(-.49,-.82,-.34,-.265,0,0)
        c.fillStyle=tier?fg:bg;c.fill()
        c.strokeStyle=tier?bg:fg;c.stroke()
        for(let i=-1;i<=1;i++){
          c.beginPath();c.moveTo(0,-.163)
          c.quadraticCurveTo(i*.144,-.57,i*.12,-.822)
          c.stroke()
        }
      }
      c.rotate(pi/n);c.scale(.645,.645)
    }
    c.fillStyle=bg;c.beginPath();c.arc(0,0,.378,0,tau);c.fill()
    c.lineWidth=.093;c.strokeStyle=fg;c.stroke();c.restore()
  }
  function tendril(c,x,y,r,a,fg,bg){
    c.save();c.translate(x,y);c.rotate(a);c.scale(r,r)
    c.strokeStyle=fg;c.lineWidth=.031
    c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(.95,-.39,.96,.69,1.48,.15)
    c.bezierCurveTo(1.84,-.47,1.1,-.59,1.14,-.19)
    c.bezierCurveTo(1.15,-.04,1.29,.01,1.35,-.102);c.stroke()
    for(let j=0;j<4;j++){
      c.save();c.translate(j*.204+.127,-.118+.161*j/4);c.rotate(j%2?.023:2.81)
      c.beginPath(); c.moveTo(0,0)
      c.bezierCurveTo(.32,-.181,.04,-.606,.316,-.74)
      c.bezierCurveTo(.078,-.674,-.146,-.382,0,0)
      c.fillStyle=fg;c.fill();c.stroke()
      c.beginPath();c.moveTo(.018,-.101);c.quadraticCurveTo(.035,-.431,.194,-.611)
      c.strokeStyle=bg;c.lineWidth=.017;c.stroke();c.restore()
    }
    c.restore()
  }
  function border(c,y,fg,bg,h,w=1536){
    c.fillStyle=fg;c.fillRect(0,y,w,h)
    c.fillStyle=bg;c.fillRect(0,y+4,w,3);c.fillRect(0,y+h-7,w,3)
    c.lineWidth=2.6;c.strokeStyle=bg
    for(let i=0;i<32;i++){
      c.save();c.translate(i*w/32,y+h*.5);c.scale(w/1536,(h-22)/28)
      c.beginPath();c.moveTo(0,13);c.lineTo(8,13);c.lineTo(8,-13);c.lineTo(38,-13);c.lineTo(38,4)
      c.lineTo(20,4);c.lineTo(20,-4);c.lineTo(29,-4);c.moveTo(15,13);c.lineTo(48,13);c.stroke();c.restore()
    }
  }
  const blueWhite=[0,1,2].map(kind=>{
    const bg=kind===2?'#15468a':'#f0f4e8', fg=kind===2?'#f1f1d6':'#12418c',light=kind===2?'#9cbcdb':'#4379ae'
    const map=paint(1536,1024,(c,w,h)=>{
      c.fillStyle=bg;c.fillRect(0,0,w,h)
      c.fillStyle=fg
      for(const [y,d] of [[0,12],[20,6],[100,6],[230,7],[273,7],[815,5],[983,5],[1006,14]])c.fillRect(0,y,w,d)
      for(let i=-1;i<16;i++){
        const x=i*96
        c.fillStyle=fg;c.beginPath();c.moveTo(x,230)
        c.quadraticCurveTo(x+41,201,x+48,117);c.quadraticCurveTo(x+55,201,x+96,230);c.fill()
        c.fillStyle=light;c.beginPath();c.moveTo(x,230);c.quadraticCurveTo(x+29,206,x+39,162);c.lineTo(x+31,230);c.fill()
        c.strokeStyle=light;c.lineWidth=3
        c.beginPath();c.moveTo(x,914);c.bezierCurveTo(x,803,x+96,803,x+96,914);c.stroke()
        flower(c,x+48,880,33,fg,bg,6)
      }
      border(c,39,fg,bg,52);border(c,247,fg,bg,49);border(c,923,fg,bg,51)
      if(kind===1){
        // Mountain lake with a pagoda, paired skiffs and a flock of birds.
        c.save();c.beginPath();c.rect(0,298,w,514);c.clip()
        for(let k=0;k<3;k++){
          let shift=0
          const y0=451+90*k
          const mist=c.createLinearGradient(0,y0-145,0,y0+88)
          mist.addColorStop(0,k===0?'#6896c9':fg)
          mist.addColorStop(.68,k===0?'#bed5e1':'#759fca')
          mist.addColorStop(1,'#f3f8ec00')
          const points=[]
          for(let x=0;x<=w;x+=2){
            shift=shift*.864+(rand()-.49)*8
            const p=x*tau/w
            points.push([x,y0-(Math.sin(p*3+k*2)*87+Math.cos(p*6+k)*35+Math.sin(p*12+k)*18)+shift])
          }
          c.beginPath();c.moveTo(0,h);for(const [x,y] of points)c.lineTo(x,y)
          c.lineTo(w,h);c.fillStyle=mist;c.fill()
          c.strokeStyle=fg+'8f';c.lineWidth=1.8
          for(const [x,y] of points){
            c.beginPath();c.moveTo(x,y);c.lineTo(x-4-rand()*16,y+rand()*61);c.stroke()
            if(rand()>.827){c.fillStyle=fg+'ad';c.beginPath();c.arc(x,y-2,2+rand()*3,0,tau);c.fill()}
          }
        }
        for(let i=0;i<505;i++){
          c.fillStyle=rand()>.4?'#4378bb68':'#123f7a45';c.fillRect(rand()*w,668+rand()*146,rand()*85,rand()*3)
        }
        c.fillStyle=fg;c.strokeStyle=fg
        for(let i=0;i<2;i++) {
          c.save();c.translate(180+i*768,600);c.rotate(-.062)
          for(let j=0;j<5;j++){
            const r=65-j*6,y=-j*26
            c.fillRect(-r*.494,y-21,r*.988,26)
            c.beginPath();c.moveTo(-r,y-23);c.quadraticCurveTo(-r*.75,y-8,0,y-47)
            c.quadraticCurveTo(r*.72,y-8,r,y-23);c.lineTo(r*.83,y-12);c.lineTo(-r*.82,y-12);c.fill()
            c.fillStyle=bg;for(let a=-1;a<=1;a++)c.fillRect(r*.25*a-2,y-10,6,10);c.fillStyle=fg
          }
          c.fillRect(-2,-185,4,45)
          c.restore()
          c.save();c.translate(433+768*i,738)
          c.beginPath();c.moveTo(-74,-3);c.quadraticCurveTo(0,5,79,-6);c.lineTo(57,9);c.lineTo(-52,10);c.fill()
          c.fillRect(-30,-82,4,85);c.beginPath();c.moveTo(-28,-82);c.quadraticCurveTo(22,-73,39,-8);c.lineTo(-27,-8);c.fill()
          c.lineWidth=3
          for(let a=0;a<5;a++){
            c.beginPath();const x=-199+34*a,y=-342+Math.sin(a*.8)*26
            c.moveTo(x-12,y-6);c.quadraticCurveTo(x-7,y-5,x,y+3);c.quadraticCurveTo(x+6,y-6,x+13,y-6);c.stroke()
          }
          c.restore()
        }
        c.restore()
      }else{
        for(let i=-1;i<=5;i++){
          const x=i*307.2
          for(const s of both){
            tendril(c,x+79*s,551,121,s===1?-.6:pi-.6,fg,bg)
            tendril(c,x+37*s,558+96*s,84,s===1?.698:pi+.698,light,bg)
          }
          flower(c,x,555,119,fg,bg,kind===2?8:7)
          flower(c,x+155,400,50,fg,bg,6)
          flower(c,x+155,714,53,fg,bg,6)
        }
      }
      flecks(c,w,h,86500)
    })
    const ceramic=mat(0xffffff,.2,.03,{map,emissiveMap:map,emissive:0xefece2,emissiveIntensity:.084})
    ceramic.bumpMap=map;ceramic.bumpScale=.00038
    return ceramic
  })
  const profiles=[
    [[.141,0],[.145,.024],[.13,.047],[.128,.083],[.139,.18],[.182,.31],[.227,.446],[.259,.57],[.266,.643],[.25,.703],[.211,.751],[.142,.778],[.081,.803],[.066,.835],[.068,.889],[.091,.947],[.117,.971],[.121,.993],[.115,1],[.104,.998],[.099,.978],[.075,.944],[.055,.887],[.054,.839],[.042,.804],[0,.801]],
    [[.14,0],[.142,.026],[.128,.044],[.143,.081],[.216,.163],[.264,.267],[.272,.34],[.266,.412],[.214,.518],[.142,.612],[.099,.684],[.077,.772],[.075,.902],[.087,.954],[.112,.985],[.11,1],[.094,1],[.085,.985],[.063,.934],[.061,.813],[0,.792]],
    [[.128,0],[.132,.03],[.103,.068],[.087,.135],[.132,.296],[.175,.417],[.185,.51],[.173,.565],[.116,.625],[.109,.704],[.135,.817],[.203,.926],[.23,.974],[.233,.997],[.219,1],[.206,.978],[.187,.944],[.127,.849],[.094,.757],[.098,.701],[0,.688]]
  ]
  function vase(x,y,z,h,type,pattern,segments=26,yaw=0){
    const profile=profiles[type],body=new T.LatheGeometry(profile.map(([r,t])=>new T.Vector2(r*h,t*h)),segments)
    const uv=body.attributes.uv
    for(let i=0;i<uv.count;i++){
      const j=i%profile.length,t=profile[j][1]
      // The potter accounts for the long neck before painting the main field.
      const neck=[.756,.569,.607][type]
      uv.setY(i,t<neck?t*.712/neck:.712+(t-neck)*.288/(1-neck))
    }
    add(blueWhite[pattern],body,x,y,z,0,pi+yaw,0)
    ao(x,y,z,h*.612,h*.534)
    if(segments>32){
      ring(cobalt,x,y+.035*h,z,.136*h,.006*h,facing,32)
      if(type===0)for(const s of both){
        curve(gold,[[x+s*h*.101,y+h*.804,z],[x+s*h*.231,y+h*.855,z],[x+s*h*.221,y+h*.766,z],[x+s*h*.207,y+h*.745,z]],h*.012,11)
        orb(brass,x+s*h*.199,y+h*.755,z,.03*h,.029*h,.026*h,9)
      }
    }
  }
  function bowl(x,y,z,r,pattern=0,n=22){
    const p=[[.36,0],[.38,.116],[.528,.163],[.759,.31],[.89,.49],[.99,.799],[1,.872],[.961,.898],[.912,.814],[.841,.51],[.714,.36],[.517,.22],[.345,.176],[0,.176]]
    const g=new T.LatheGeometry(p.map(([a,b])=>new T.Vector2(a*r,b*r)),n)
    const uv=g.attributes.uv
    for(let i=0;i<uv.count;i++)uv.setY(i,p[i%p.length][1]*1.106)
    add(blueWhite[pattern],g,x,y,z)
    ring(cobalt,x,y+.865*r,z,.994*r,r*.029,facing,n)
  }
  // The four roof pitches meet along upturned hips. Each longitudinal tile overlaps
  // curved courses, with an individual eave end and a curved gold-finished drip edge.
  const roof=(s,u,t)=>{
    const span=4.053+1.605*t**1.36
    const y=4.404+1.79*(1-t)**1.911+(.167+.652*t**1.62)*Math.abs(u)**6
    return [u*span,y,-13.388+s*t*3.094]
  }
  function skin(fn,n,k){
    const g=new T.PlaneGeometry(1,1,n,k)
    const vp=g.attributes.position
    for(let i=0;i<vp.count;i++){
      const u=(i%(n+1))/n*2-1,t=Math.floor(i/(n+1))/k
      vp.setXYZ(i,...fn(u,t))
    }
    g.computeVertexNormals()
    add(tile,g,0,0,0)
  }
  const steps=(n,cb)=>Array.from({length:n+1},(_,i)=>cb(i/n))
  for(const s of both){
    skin((u,t)=>roof(s,u,t),52,12)
    for(let i=-36;i<=36;i++){
      const u=i/36
      const path=steps(12,t=>roof(s,u,t))
      curve(i%4?ridge:tile,path,.049,12)
      const [x,y,z]=path[12]
      cyl(ridge,x,y,z+s*.013,.064,.064,.088,9,facing)
      cyl(tile,x,y,z+s*.063,.048,.048,.022,9,facing)
      if(s>0)orb(i%3?ridge:gold,x,y,z+.08,.021,.024,.011,6)
      if(i%2===0){
        const [rx,ry,rz]=path[8]
        rod(lacquer,[rx,ry-.165,rz],[x,y-.12,z],.064,.059,6)
      }
    }
    for(const [dy,a,r] of [[-.111,ink,.122],[-.202,lacquer,.072],[-.24,gold,.024]]){
      curve(a,steps(42,t=>{const [x,y,z]=roof(s,2*t-1,1);return [x,y+dy,z+s*.072]}),r,44)
    }
    for(let j=1;j<=9;j++) curve(tile,steps(25,k=>roof(s,2*k-1,j/10)),.023,25)
    const flank=(u,t)=>{
      const [x,y,z]=roof(u,s,t)
      return [x,y-.214*(1-Math.pow(Math.abs(u),3))*t,z]
    }
    skin(flank,24,12)
    for(let j=-12;j<=12;j++)curve(ridge,steps(10,t=>flank(j/12,t)),.049,10)
    for(const e of both){
      const path=steps(16,t=>roof(s,e,t))
      curve(tile,path,.122,16)
      curve(ridge,path.map(([x,y,z])=>[x,y+.125,z]),.066,16)
      const [x,y,z]=path[16]
      curve(tile,[[x-e*.211,y+.036,z-s*.311],[x,y+.238,z],[x+e*.103,y+.505,z+s*.079],[x+e*.049,y+.684,z+s*.105]],.104,8)
      curve(gold,[[x-e*.211,y+.121,z-s*.311],[x-e*.09,y+.246,z],[x+e*.038,y+.502,z+s*.058],[x-e*.024,y+.693,z+s*.066]],.028,8)
      orb(ridge,x+e*.043,y+.661,z+s*.104,.117,.164,.098)
      cyl(gold,x+e*.044,y+.837,z+s*.101,.004,.072,.161,8)
      // Chime below each flying eave.
      rod(brass,[x,y-.21,z],[x,y-.551,z],.012)
      lathe(brass,x,y-.711,z,[[.119,0],[.092,.044],[.075,.13],[.042,.172],[.013,.191]],12)
      orb(gold,x,y-.731,z,.041,.041,.041,7)
      cyl(thread,x,y-.867,z,.012,.047,.189,8)
    }
  }
  const ridgeLine=steps(45,t=>roof(1,2*t-1,0))
  curve(ab,ridgeLine,.17,45)
  curve(ridge,ridgeLine.map(([x,y,z])=>[x,y+.135,z]),.086,44)
  curve(gold,ridgeLine.map(([x,y,z])=>[x,y+.097,z+.154]),.024,44)
  for(const s of both){
    const x=s*4.05,y=6.366,z=-13.388
    curve(tile,[[x-s*.61,y,z],[x-s*.13,y+.213,z],[x+s*.36,y+.665,z],[x+s*.459,y+.899,z],[x+s*.238,y+.849,z]],.167,13)
    curve(ridge,[[x-s*.658,y+.117,z],[x-s*.091,y+.428,z],[x+.161*s,y+.921,z],[x+.369*s,y+1.07,z]],.06,10)
    curve(gold,[[x-s*.604,y+.095,z+.146],[x-s*.085,y+.342,z+.146],[x+s*.34,y+.73,z+.142],[x+s*.238,y+.849,z+.142]],.029,14)
    orb(gold,x-s*.031,y+.351,z+.16,.067,.068,.048)
  }
  const facade=-10.704
  const goldPanel=paint(1536,416,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,h)
    g.addColorStop(0,'#041828');g.addColorStop(.5,'#174069');g.addColorStop(1,'#061728')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let i=0;i<5400;i++){c.fillStyle=rand()>.4?'#ffffff06':'#070d1909';c.fillRect(rand()*w,rand()*h,rand()*382+2,rand()*3)}
    c.strokeStyle='#deb168';c.lineWidth=7;c.strokeRect(13,13,w-26,h-26)
    c.lineWidth=2.5;c.strokeRect(28,28,w-56,h-56)
    for(let i=0;i<4;i++){
      c.save();c.translate(i%2?w:0,i<2?0:h);c.scale(i%2?-1:1,i<2?1:-1)
      c.lineWidth=6;c.stroke(new Path2D('M28 145V87H69V44H105V62H88V28H145 M28 48H48V28 M46 86V113H82V89H62 M110 47H143V66H128'))
      c.restore()
    }
    const foil=c.createLinearGradient(0,41,0,360)
    foil.addColorStop(0,'#e3aa42');foil.addColorStop(.338,'#fff3bc');foil.addColorStop(.8,'#f7c968');foil.addColorStop(1,'#c48029')
    c.textAlign='center';c.textBaseline='middle';c.font='318px '+font;c.fillStyle=foil
    c.shadowColor='#060812';c.shadowOffsetX=7;c.shadowOffsetY=10;c.shadowBlur=7
    ;[...'青花瓷坊'].forEach((a,i)=>c.fillText(a,285+i*322,217))
    flecks(c,w,h,20300)
  })
  const panel=mat(0xffffff,.372,.12,{map:goldPanel,emissiveMap:goldPanel,emissive:0xffeaac,emissiveIntensity:.528})
  const glowing=mat(0xffd694,.82,0,{emissive:0xff9b41,emissiveIntensity:.95,emissiveMap:m.paper.emissiveMap||null})
  const scroll=paint(896,240,(c,w,h)=>{
    c.fillStyle='#132947';c.fillRect(0,0,w,h)
    c.lineWidth=7;c.strokeStyle='#eac273'
    for(const s of both){
      c.save();c.translate(w/2,h/2);c.scale(s,1)
      c.stroke(new Path2D('M0 -52C27 -106 82 -87 87 -50C143 -56 154 -4 183 -22C216 -21 215 -73 250 -67C291 -66 277 -35 313 -28Q357 -42 408 -17C419 14 380 34 337 30C297 10 303 65 261 64C209 71 194 18 148 21C93 56 50 3 0 76'))
      c.stroke(new Path2D('M86 21C28 9 68 -49 94 -21C110 -10 91 -2 91 -3 M213 21C240 4 268 44 287 5C306 -18 244 -58 242 -14C246 2 266 7 264 -8 M337 7Q345 -11 378 -7'))
      c.restore()
    }
    flower(c,448,110,65,'#f5d588','#12417c')
    flecks(c,w,h,9300)
  })
  const clouds=mat(0xffffff,.45,.084,{map:scroll,emissive:0xffdd89,emissiveMap:scroll,emissiveIntensity:.198})
  function frame(x,y,z,w,h,a,d=.049){
    box(a,x,y-h/2,z,w+d,d,d)
    box(a,x,y+h/2,z,w+d,d,d)
    for(const s of both)box(a,x+s*w/2,y,z,d,h,d)
  }
  function lintel(x,y,z,w,h){
    box(dark,x,y,z,w,h,.104)
    quad(clouds,x,y,z+.055,w-.08,h-.069)
    frame(x,y,z+.062,w-.07,h-.055,gold,.018)
  }
  // Layered dougong and transoms. Post feet sit on individual stone plinths.
  box(dark,0,4.29,-12.627,9.95,.198,4.58)
  box(wood,0,4.083,facade,9.848,.388,.452)
  box(ink,0,3.857,facade,9.729,.139,.506)
  box(gold,0,3.781,facade+.039,9.641,.032,.486)
  box(red,0,4.281,facade+.027,10.319,.136,.421)
  for(const s of both){
    for(const x of [2.448*s,4.742*s]){
      for(const z of [facade,-13.552]){
        cyl(lacquer,x,2.11,z,.153,.184,3.883,20)
        cyl(m.stone||ink,x,.138,z,.226,.255,.275,8)
        cyl(dark,x,.301,z,.169,.216,.106,12)
        for(const h of [.355,.394,3.344,3.386,3.552])ring(gold,x,h,z,h<1?.188:.162,.016,facing,20)
        box(dark,x,3.535,z,.428,.193,.392)
        box(wood,x,3.692,z,.818,.161,.48)
        box(lacquer,x,3.85,z,.32,.214,.805)
        box(wood,x,4.083,z,1.062,.24,.626)
        for(const e of both){
          box(red,x+e*.229,3.572,z+.115,.417,.106,.175,0,0,e*.611)
          box(gold,x+e*.189,3.71,z+.251,.125,.098,.049)
          box(wood,x+e*.42,3.896,z+.193,.448,.112,.154,0,0,e*.705)
          box(gold,x+e*.349,3.952,z+.28,.145,.134,.072,0,0,pi/4)
        }
      }
    }
    lintel(s*3.598,3.842,facade+.292,1.79,.532)
    box(wood,s*4.74,4.054,-12.158,.271,.511,3.41)
  }
  box(dark,0,3.802,-10.295,4.092,1.159,.188)
  frame(0,3.802,-10.194,4.022,1.095,red,.07)
  quad(panel,0,3.802,-10.181,3.961,1.029)
  frame(0,3.802,-10.147,3.982,1.041,gold,.023)
  for(const x of [-2.013,2.013]){
    for(const y of [3.293,4.304])cyl(gold,x,y,-10.141,.035,.035,.057,10,facing)
  }
  // Porcelain lamps, tassels and pierced lattice paper screens.
  const lampMap=paint(768,512,(c,w,h)=>{
    c.fillStyle='#fff4cc';c.fillRect(0,0,w,h)
    for(let j=0;j<4;j++){
      flower(c,j*192+96,246,73,'#154382','#fff4cc',8)
      for(const s of both)tendril(c,j*192+96,248+s*83,54,s===1?.39:pi+.4,'#195999','#f9efbe')
    }
    c.fillStyle='#5a270f2a';for(let i=0;i<34;i++)c.fillRect(i*w/34,0,2,h)
    flecks(c,w,h,13000)
  })
  const lamp=mat(0xfffffc,.5,0,{map:lampMap,emissive:0xffbc61,emissiveMap:lampMap,emissiveIntensity:1.2})
  function hang(x,y,z,r,ceiling=4.151) {
    const h=r*1.14
    cyl(hemp,x,(y+h+ceiling)/2,z,.015,.015,ceiling-y-h,7)
    orb(lamp,x,y,z,r,h,r,ceiling<4?16:26)
    for(const i of [-.774,-.716,.716,.774,0]){
      ring(i===0?gold:brass,x,y+h*i,z,r*Math.sqrt(1-i*i),.009,facing,22)
    }
    for(const s of both){
      cyl(cobalt,x,y+s*h*.923,z,r*.487,r*.487,h*.187,16)
      cyl(gold,x,y+s*h*1.003,z,r*.471,r*.471,.029,16)
    }
    rod(gold,[x,y-h,z],[x,y-h-.109,z],.009)
    orb(thread,x,y-h-.158,z,.057,.074,.057,8)
    cyl(thread,x,y-h-.338,z,.037,.079,.296,11)
    ring(gold,x,y-h-.229,z,.046,.011,facing,14)
  }
  for(const s of both){
    hang(2.736*s,2.969,-10.344,.307)
    hang(4.312*s,3.124,-10.541,.256)
  }
  function lattice(x,y,z,w,h,num){
    const dx=w/num
    box(glowing,x,y,z,w,h,.042)
    frame(x,y,z+.055,w,h,dark,.078)
    frame(x,y,z+.112,w-.105,h-.11,wood,.04)
    for(let i=1;i<num;i++)box(dark,x-w/2+i*dx,y,z+.048,.036,h-.092,.052)
    for(const s of both){
      const yy=y+s*(h/2-.551)
      box(dark,x,yy,z+.063,w-.042,.042,.051)
      box(wood,x,yy+s*.125,z+.066,w-.042,.026,.052)
      for(let j=0;j<num;j++){
        const xx=x-w/2+(j+.5)*dx
        const k=Math.min(.242,dx*.58)
        place(xx,yy+s*.305,z+.088,0,0,pi/4,()=>frame(0,0,0,k,k,dark,.023))
        box(wood,xx,y+s*(h/2-.73),z+.064,.023,.313,.046)
      }
    }
  }
  // Two open aisles pass either side of the moon display. The raised window
  // platform from the facade has been replaced with a flush, continuous floor.
  const plankFloor=m.plank||wood
  const floor=new T.PlaneGeometry(9.485,7.381)
  const floorUV=floor.attributes.uv
  for(let i=0;i<floorUV.count;i++)floorUV.setXY(i,floorUV.getX(i)*3.11,floorUV.getY(i)*2.42)
  add(plankFloor,floor,0,.009,-14.22,-facing)
  box(wood,0,.011,-10.585,9.452,.022,.135)
  box(gold,0,.021,-10.604,9.441,.009,.012)
  box(dark,0,3.67,-14.257,9.542,.24,7.423)
  box(ink,0,3.891,-16.44,9.644,.206,3.047)
  box(tile,0,4.01,-16.443,9.894,.135,3.073)
  box(m.plaster||ivory,0,1.883,-17.916,9.613,3.766,.149)
  block(0,-17.916,4.833,.107,4)
  for(const z of [-11.763,-13.604,-15.411,-17.257]){
    box(wood,0,3.48,z,9.515,.175,.182)
    box(gold,0,3.394,z,9.226,.023,.128)
  }
  for(let i=-8;i<=8;i++){
    box(i%2?wood:dark,i*.534,3.513,-14.343,.082,.102,7.021)
  }
  for(const s of both){
    box(m.plaster||ivory,s*4.736,1.897,-15.724,.147,3.794,4.391)
    block(s*4.731,-14.256,.138,3.694,4.01)
    block(s*4.728,-12.156,.247,1.312,3.92)
    block(s*2.448,-13.552,.265,.264,4)
    block(s*4.742,-13.552,.26,.274,4)
    box(wood,s*4.589,3.401,-14.186,.148,.302,6.95)
    box(red,s*4.591,.152,-14.339,.154,.289,6.973)
    for(const z of [-11.757,-13.548,-15.411,-17.228]){
      box(red,s*4.49,3.225,z,.513,.121,.17,0,0,s*.79)
      box(wood,s*4.466,3.302,z,.571,.099,.213)
      box(brass,s*4.32,3.19,z,.074,.094,.21,0,0,pi/4)
    }
    box(dark,s*3.618,3.376,-10.777,1.992,.21,.281)
    box(wood,s*3.618,3.228,-10.814,1.944,.079,.24)
    for(const k of both){
      box(red,s*3.594+k*.789,3.156,-10.773,.506,.116,.119,0,0,k*.708)
      box(brass,s*3.594+k*.782,3.124,-10.707,.095,.093,.059,0,0,pi/4)
    }
  }
  box(dark,0,.265,-13.205,3.849,.478,.827)
  box(wood,0,.051,-13.212,3.927,.091,.873)
  block(0,-13.388,2.015,.661,3.68)
  box(dark,0,4.015,-13.579,9.556,.461,.355)
  for(const s of both){
    box(dark,s*4.732,2.162,-12.166,.127,4.324,2.914)
    place(s*4.633,2.32,-12.166,0,-s*facing,0,()=>lattice(0,0,0,2.453,2.548,6))
    place(s*4.828,2.32,-12.166,0,s*facing,0,()=>{
      lattice(0,0,0,2.453,2.548,6)
      box(wood,0,-1.841,0,2.564,.764,.098)
      lintel(0,-1.794,.06,2.074,.548)
      for(const k of both) {
        box(wood,k*.95,1.42,.113,.719,.136,.182,0,0,k*pi/4)
        box(lacquer,k*1.129,.074,.105,.156,2.613,.095)
      }
    })
    // Recess the original pair of large vases beside the entry lanes.
    const x=s*4.102,z=-11.526
    box(dark,x,.543,z,.791,1.048,.988)
    box(wood,x,.109,z,.859,.169,1.087)
    box(wood,x,1.045,z,.839,.112,1.035)
    lintel(x,.768,z-.02+.532,.77,.343)
    frame(x,.384,z+.505,.648,.302,wood,.029)
    box(red,x,.384,z+.512,.599,.253,.014)
    cyl(brass,x,.385,z+.532,.052,.052,.024,8,facing)
    place(x,.543,z,0,-s*facing,0,()=>lintel(0,0,.411,.85,.511))
    cyl(ink,x,1.159,z,.388,.41,.116,22)
    cyl(gold,x,1.227,z,.379,.396,.025,28)
    vase(x,1.24,z,1.496,0,s<0?0:1,54,s*.177)
    block(x,z,.44,.55,2.824)
    // Ambient contact keeps the low cabinets and stone feet on the plank floor.
    for(const z0 of [-10.78,-13.564])ao(2.448*s,.01,z0,.841,1.013)
    ao(x,.01,z,1.372,2.069)
    ao(s*4.192,.01,-15.489,1.435,4.928)
    ao(s*2.787,.01,-17.168,4.035,1.602)
    // Low cabinet is narrow enough to leave the passage continuous at its sides.
    box(red,s*1.918,1.777,-13.409,.147,3.541,.217)
    for(const y of [.16,3.28])box(gold,s*1.918,y,-13.409,.169,.048,.233)
  }
  parent=new T.Matrix4().makeScale(.945,.924,1).setPosition(0,-.168,0)
  // Circular display shelf with step-shaped backlit compartments.
  const my=2.185,mz=-13.134
  box(ink,0,2.181,-13.605,3.786,3.93,.103)
  cyl(glowing,0,my,-13.527,1.731,1.731,.046,80,facing)
  for(const x of [-1.305,-.891,-.445,0,.445,.891,1.305]){
    box(wood,x,my,-13.472,.041,2*Math.sqrt(1.677**2-x*x),.052)
  }
  for(const z of [-13.364,-13.191,-13.029]){
    ring(dark,0,my,z,1.759,.106,0,74)
  }
  ring(wood,0,my,-12.939,1.738,.064,0,80)
  ring(gold,0,my,-12.888,1.694,.018,0,80)
  ring(gold,0,my,-12.888,1.782,.018,0,80)
  for(const y of [1.022,1.824,2.84]){
    const w=Math.sqrt(1.744**2-(y-my)**2)
    box(dark,0,y,mz,w*2,.073,.618)
    box(gold,0,y,mz+.31,w*2,.017,.018)
  }
  for(const s of both){
    box(wood,s*.694,2.331,mz,.072,.948,.538)
    box(wood,s*.451,1.435,mz,.063,.783,.538)
    box(wood,s*.589,3.283,mz,.059,.797,.538)
    vase(s*1.119,1.862,mz,.804,s<0?1:2,s<0?2:0,32)
    vase(s*.853,1.06,mz,.595,0,s<0?1:2,24)
    vase(s*1.144,1.06,mz,.437,1,0,20)
    vase(s*.884,2.878,mz,.522,1,s<0?1:2,21)
    vase(s*1.173,2.878,mz,.365,0,0,20)
  }
  vase(0,1.06,mz,.685,1,0,26)
  vase(0,2.878,mz,.783,0,2,28)
  const plateArt=paint(640,640,(c,w,h)=>{
    c.fillStyle='#edf6ed';c.fillRect(0,0,w,h)
    for(let i=0;i<14;i++){
      const a=i*tau/14
      flower(c,320+249*Math.cos(a),320+249*Math.sin(a),42,'#163986','#eff3e3',6)
    }
    for(const r of [48,185,196,298,307,316]){
      c.beginPath();c.arc(320,320,r,0,tau);c.strokeStyle='#103779';c.lineWidth=r===316?8:4;c.stroke()
    }
    for(let i=0;i<6;i++){
      const a=i*tau/6
      tendril(c,320+80*Math.cos(a),320+80*Math.sin(a),76,a+.64,'#235195','#fafbe7')
    }
    flower(c,320,320,89,'#134691','#eff5de',8)
    flecks(c,w,h,24800)
  })
  const dish=mat(0xffffff,.17,0,{map:plateArt,emissive:0xe6f5fc,emissiveMap:plateArt,emissiveIntensity:.125})
  function plate(x,y,z,r){
    cyl(white,x,y,z,r*.99,r*.73,r*.177,40,facing)
    const g=new T.CircleGeometry(r,48)
    add(dish,g,x,y,z+r*.091)
    ring(cobalt,x,y,z+r*.073,r,.017*r,0,46)
  }
  plate(0,2.328,mz,.455)
  for(const s of both)box(lacquer,s*.142,1.933,-13.116,.058,.211,.181)
  parent.identity()
  // Painting table, carved apron and workbench.
  const top=.987
  box(wood,0,top-.063,-10.661,4.598,.126,1.037)
  box(gold,0,.892,-10.137,4.614,.021,.027)
  block(0,-10.654,2.313,.534,1.887)
  for(const s of both){
    block(s*2.46,-10.656,.264,.282,4.28)
    block(s*4.747,-10.675,.252,.261,4.28)
    for(const x of [.766,2.127]){
      box(wood,x*s,.446,-11.04,.132,.88,.161)
      box(wood,x*s,.133,-11.04,.183,.137,.201)
      box(brass,x*s,.065,-11.04,.181,.068,.195)
      box(dark,x*s,.145,-10.662,.112,.108,.711)
      box(lacquer,x*s,.442,-10.363,.144,.873,.152)
      box(wood,x*s,.128,-10.363,.212,.156,.201)
      box(brass,x*s,.065,-10.363,.211,.068,.198)
    }
  }
  box(wood,0,.206,-10.698,4.33,.101,.715)
  box(dark,0,.493,-10.522,4.322,.719,.238)
  box(red,0,.166,-10.383,4.418,.104,.146)
  for(const x of [-1.432,0,1.432]){
    lintel(x,.696,-10.322,1.301,.316)
    box(red,x,.37,-10.344,1.283,.227,.107)
    frame(x,.37,-10.279,1.209,.189,brass,.014)
    for(const s of both) {
      cyl(gold,x+s*.238,.402,-10.263,.036,.036,.039,10,facing)
      ring(brass,x+s*.238,.35,-10.228,.049,.008,0,12)
    }
  }
  const sketch=paint(768,512,(c,w,h)=>{
    c.fillStyle='#f7e0aa';c.fillRect(0,0,w,h)
    c.strokeStyle='#906633';c.lineWidth=2;c.strokeRect(27,28,715,456)
    for(let k=0;k<2;k++){
      c.save();c.translate(216+k*312,441)
      c.beginPath()
      for(const s of both){
        const p=profiles[k].filter(([r,y],i)=>i<=(k===0?18:15))
        if(s<0)p.reverse()
        for(const [r,y] of p)c.lineTo(s*r*357,-y*357)
      }
      c.closePath();c.strokeStyle='#173468';c.lineWidth=3;c.stroke()
      flower(c,0,k?-125:-193,63,'#1b4894','#fbecbd',7)
      c.restore()
    }
    c.fillStyle='#903419';c.fillRect(59,385,52,57)
    c.fillStyle='#f2d79e';c.font='40px '+font;c.fillText('瓷',66,429)
    flecks(c,w,h,18914)
  })
  const plan=mat(0xfffdf6,.9,0,{map:sketch})
  place(-.153,top,-10.641,0,-.065,0,()=>{
    quad(plan,0,.006,0,.891,.568,-facing)
    for(const s of both){
      cyl(ivory,s*.447,.036,0,.035,.035,.566,14,facing)
      cyl(dark,s*.447,.036,0,.017,.017,.652,10,facing)
    }
    rod(wood,[.176,.019,.218],[.372,.019,-.123],.008,.01)
    rod(brass,[.345,.019,-.074],[.375,.019,-.129],.011,.011,10)
    rod(ink,[.371,.019,-.119],[.397,.019,-.165],.013,.001,11)
    orb(ink,.176,.019,.218,.009,.009,.009)
    orb(ink,.373,.019,-.124,.013,.013,.013)
  })
  vase(-1.858,top,-10.756,.847,0,1,46,.05)
  vase(-1.35,top,-10.622,.652,1,2,42,.41)
  vase(1.832,top,-10.813,.895,2,0,44)
  vase(1.352,top,-10.871,.698,1,1,42)
  for(let i=0;i<3;i++){
    const x=[1.087,1.5,1.946][i]
    ao(x,top,-10.369,.418,.389)
    for(let j=0;j<3-i;j++)bowl(x,top+.061*j,-10.369,.171,i,28)
  }
  for(const x of [-.887,.706]){
    const z=x<0?-10.675:-10.845
    ao(x,top,z,.364,.371)
    cyl(blueWhite[x<0?0:2],x,top+.141,z,.11,.09,.281,24)
    for(const y of [.025,.21,.253,.27])ring(cobalt,x,top+y,z,.092+y*.065,.006,facing,20)
    cyl(ink,x,top+.274,z,.101,.102,.0175,20)
    for(let j=0;j<9;j++){
      const a=tau*j/9,h=.384+rand()*.16
      place(x+.025*Math.cos(a),top+.085,z+.029*Math.sin(a),.243*Math.sin(a),0,-.243*Math.cos(a),()=>{
        cyl(j%2?hemp:dark,0,h/2,0,.008,.006,h,7)
        cyl(ink,0,h,0,.012,.013,.044,7)
        cyl(j%3?ivory:cobalt,0,h+.046,0,.0003,.013,.054,9)
      })
    }
  }
  for(let i=0;i<2;i++){
    const x=.526+i*.251
    ao(x,top,-10.39,.303,.303)
    bowl(x,top,-10.39,.118,0,22)
    cyl(i?ink:cobalt,x,top+.083,-10.39,.103,.097,.005,22)
  }
  // The surrounding gallery remains visible from the opposite bank. Small objects
  // in the back room use a second batch that is culled beyond the bridge.
  const outside=batches,details=new Map(),distant=new Map()
  function detail(fn){const base=batches;batches=details;fn();batches=base}
  const cabinets=mat(0x224955,.53,.04,{map:wood.map||null,emissive:0x122f35,emissiveIntensity:.475})
  const clay=mat(0xc07750,.644), bisque=mat(0xe5c9a3,.806)
  const crackle=paint(384,384,(c,w,h)=>{
    c.fillStyle='#f2f4e8';c.fillRect(0,0,w,h)
    for(let i=0;i<168;i++){
      c.beginPath()
      let x=rand()*w,y=rand()*h
      c.moveTo(x,y)
      const phase=rand()*tau
      for(let j=0;j<4;j++){
        const a=phase+rand()-.5
        x+=Math.cos(a)*18;y+=Math.sin(a)*18;c.lineTo(x,y)
      }
      c.lineWidth=.32+rand()*.68;c.strokeStyle='#18353438';c.stroke()
    }
    flecks(c,w,h,15296)
  })
  const celadon=mat(0x87c9be,.155,.031,{map:crackle,emissive:0x548885,emissiveIntensity:.19,bumpMap:crackle,bumpScale:.00021})
  const tenmoku=mat(0x3a2721,.172,.02,{map:crackle,emissive:0x3b2819,emissiveIntensity:.112})
  const backlightMap=paint(512,384,(c,w,h)=>{
    const g=c.createRadialGradient(w*.49,h*.31,2,w*.5,h*.386,351)
    g.addColorStop(0,'#fff2ce');g.addColorStop(.486,'#eab881');g.addColorStop(1,'#6e432c')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(let x=0;x<512;x+=32){c.fillStyle='#41181513';c.fillRect(x,0,1,h)}
    flecks(c,w,h,9400)
  })
  const litNiche=mat(0xe7d0b2,.87,0,{map:backlightMap,emissiveMap:backlightMap,emissive:0xffc87b,emissiveIntensity:.593})
  function tray(x,y,z,w,d){
    box(lacquer,x,y+.021,z,w,.042,d)
    for(const s of both){
      box(gold,x+s*(w-.012)/2,y+.043,z,.015,.025,d)
      box(gold,x,y+.043,z+s*(d-.012)/2,w,.025,.015)
    }
    ao(x,y,z,w*1.246,d*1.242)
  }
  function liddedJar(x,y,z,r,a){
    const profile=[[.622,0],[.648,.11],[.899,.386],[1,.947],[.936,1.27],[.602,1.558],[.6,1.652],[.684,1.684],[.701,1.769],[.373,1.87],[.082,1.89],[0,1.925]]
    ao(x,y,z,r*2.496,r*2.377)
    lathe(a,x,y,z,profile.map(([w,h])=>[r*w,h*r]),16)
    cyl(gold,x,y+1.65*r,z,.672*r,.651*r,.063*r,16)
    orb(a,x,y+1.978*r,z,r*.138,r*.158,r*.138,8)
  }
  function kettle(x,y,z,r,a){
    lathe(a,x,y,z,[[.61,0],[.641,.09],[.91,.286],[1,.656],[.948,.947],[.709,1.185],[.63,1.203],[.72,1.262],[.52,1.364],[.126,1.414],[0,1.423]].map(([w,h])=>[r*w,r*h]),21)
    for(const [k,w] of [[.095,.644],[1.209,.681]])ring(gold,x,y+r*k,z,w*r,.012*r+.001,facing,18)
    orb(gold,x,y+1.508*r,z,.135*r,.129*r,.135*r,9)
    const p=[[.766,.539],[1.254,.751],[1.462,1.234],[1.593,1.385]].map(([a,b])=>[x+a*r,y+b*r,z])
    for(let i=0;i<3;i++)rod(a,p[i],p[i+1],r*(.271-i*.049),r*(.222-i*.049),10)
    cyl(ink,x+1.588*r,y+1.387*r,z,r*.102,r*.093,.013*r,10)
    curve(a,[[-.721,1.135],[-1.281,1.276],[-1.419,.841],[-1.201,.463],[-.81,.278]].map(([dx,dy])=>[x+dx*r,y+dy*r,z]),.088*r,12)
    ao(x,y,z,r*2.559,r*2.466)
  }
  const wares=ceramics(T,{add,box,orb,cyl,curve,ao,paint,mat,wood,bisque,white,gold,celadon,tenmoku,blueWhite,dish})
  detail(wares.counter)
  function cabinet(w,kind){
    // Shelves face local +Z. Four differently composed bays on each side.
    const span=(w-.116)/3
    box(dark,0,1.526,-.256,w,3.033,.092)
    box(cabinets,0,.385,0,w,.77,.513)
    for(const y of [.066,.768,1.506,2.31,3.057]){
      box(wood,0,y,0,w+.066,.086,.603)
      box(gold,0,y,.308,w+.055,.016,.015)
      if(y>.8)box(ink,0,y-.056,.248,w+.043,.042,.074)
    }
    box(lacquer,0,3.13,0,w+.094,.09,.631)
    for(let i=0;i<4;i++){
      const x=(i-1.5)*span
      box(wood,x,1.51,.033,.085,3.011,.546)
      box(gold,x,1.86,.311,.016,2.16,.013)
      for(const y of [.814,1.5,2.31,2.987])box(lacquer,x,y,.279,.108,.093,.083)
    }
    for(let i=-1;i<=1;i++){
      const x=span*i,n=(i+kind+5)%4
      box(wood,x,.433,.27,span-.109,.553,.042)
      frame(x,.433,.302,span-.177,.472,gold,.017)
      box(dark,x,.432,.296,span-.214,.402,.023)
      box(cabinets,x,.43,.309,span-.26,.361,.018)
      for(const s of both){
        cyl(gold,x+s*.116,.456,.339,.039,.039,.029,8,facing)
        ring(brass,x+s*.116,.413,.365,.041,.007,0,9)
      }
      for(const [lo,hi] of [[.811,1.463],[1.549,2.267],[2.353,3.014]]){
        const yy=(lo+hi)/2
        quad(litNiche,x,yy,-.205,span-.041,hi-lo)
        for(const s of both){
          box(wood,x+s*(span/2-.115),hi-.083,.223,.211,.034,.041,0,0,s*pi/4)
          box(dark,x+s*(span/2-.112),yy,-.178,.021,hi-lo,.026)
        }
      }
      // Against the lit screens, even distant shelves need a silhouette.
      // Use simple lathed low-poly bodies for the far view instead of empty niches.
      const old=batches
      batches=distant
      function silhouette(dx,y,h,r,a,kind){
        const p=kind===0?[[.49,0],[.92,.353],[1,.58],[.42,.824],[.42,1]]:[[.63,0],[1,.53],[.673,.857],[.45,.938],[.199,1]]
        lathe(a,x+dx,y,.031,p.map(([a,b])=>[a*r,b*h]),7)
      }
      silhouette(0,.812,.363,.167,n===0?celadon:n===3?tenmoku:blueWhite[1],1)
      if((kind+i)%2===0)cyl(dish,x,1.897,-.061,.312,.292,.043,14,facing)
      else silhouette(0,1.55,.636,.146,blueWhite[(n+1)%3],0)
      if(n===0||n===3)for(const s of both)silhouette(.184*s,2.353,.526,.121,blueWhite[n===0?1:2],0)
      else silhouette(0,2.353,.55,.11,blueWhite[0],0)
      batches=old
      detail(()=>{
        const id=kind*3+i+1
        if((id%3)!==2){
          wares.lower(x,span,n,id)
        }else if(n===0||n===2){
          liddedJar(x,.811,.043,.196,n?blueWhite[2]:celadon)
          for(const f of both)liddedJar(x+f*span*.302,.811,.094,.078,n?celadon:tenmoku)
        }else{
          tray(x,.811,.038,span*.777,.399)
          kettle(x-.042,.855,-.003,.158,n===1?blueWhite[1]:tenmoku)
          for(const k of both)bowl(x+k*span*.248,.855,.149,.071,(n+1)%3,12)
        }
        if(i===0){
          wares.mid(x,span,n)
        }else if((kind+i)%2===0){
          plate(x,1.897,-.061,.312)
          for(const s of both)box(lacquer,x+s*.093,1.617,-.041,.034,.138,.129,0,0,s*.121)
          for(const s of both)liddedJar(x+s*.251,1.549,.172,.066,n?celadon:tenmoku)
        }else{
          vase(x,1.55,.045,.651,n%3,(n+1)%3,20,n*.2)
          for(const s of both)liddedJar(x+s*.269,1.55,.119,.084,celadon)
        }
        if(n===0||n===3){
          for(const s of both)vase(x+s*.184,2.353,.043,s<0?.493:.558,s<0?0:1,n===0?1:2,16)
        }else{
          vase(x,2.353,.041,.561,2,0,17)
          for(const s of both)liddedJar(x+s*.256,2.353,.082,.118,n===2?blueWhite[1]:celadon)
        }
      })
    }
  }
  for(const s of both){
    place(2.91*s,0,-17.509,0,0,0,()=>cabinet(2.584,s<0?0:1))
    block(2.91*s,-17.513,1.36,.364,3.193)
    place(4.306*s,0,-15.621,0,-s*facing,0,()=>cabinet(3.327,s<0?2:3))
    block(4.306*s,-15.621,.376,1.732,3.213)
    // Lanterns light the two clear entry lanes. Lowest tassel is above head height.
    hang(s*3.288,2.957,-12.895,.218,3.51)
    hang(s*2.53,2.982,-15.391,.221,3.51)
    box(wood,s*4.406,.528,-12.714,.375,1.029,1.118)
    box(dark,s*4.361,1.07,-12.714,.463,.081,1.128)
    block(s*4.367,-12.714,.256,.58,1.826)
    place(s*4.351,1.111,-12.714,0,-s*facing,0,()=>{
      frame(0,-.577,.205,.984,.843,wood,.033)
      lintel(0,-.369,.205,.927,.279)
      for(const k of both){
        box(cabinets,k*.228,-.717,.196,.423,.354,.036)
        frame(k*.228,-.717,.221,.397,.319,brass,.012)
        cyl(brass,k*.084,-.69,.239,.027,.027,.031,10,facing)
        ring(gold,k*.084,-.728,.261,.034,.006,0,12)
      }
      detail(()=>wares.windowStand(s))
    })
    // Backs of the counter and display are now within reach.
    for(let j=0;j<3;j++){
      const x=(.32+j*.706)*s
      box(cabinets,x,.485,-10.923,.583,.458,.197)
      frame(x,.485,-11.03,.499,.398,wood,.021)
      cyl(brass,x,.504,-11.057,.039,.039,.059,10,facing)
    }
  }
  // The reverse of the circular display carries a matching porcelain tile triptych.
  const landscape=paint(1536,896,(c,w,h)=>{
    c.fillStyle='#f5efdd';c.fillRect(0,0,w,h)
    c.drawImage(blueWhite[1].map.image,0,300,1187,511,0,146,w,685)
    c.fillStyle='#c87440';c.beginPath();c.arc(941,152,84,0,tau);c.fill()
    const mist=c.createRadialGradient(118,200,55,118,200,256)
    mist.addColorStop(0,'#f5efdd');mist.addColorStop(.693,'#f5efdddb');mist.addColorStop(1,'#f5efdd00')
    c.fillStyle=mist;c.fillRect(45,127,351,379)
    c.textAlign='center';c.fillStyle='#153963';c.font='58px '+font
    ;[...'一江烟雨'].forEach((a,j)=>c.fillText(a,122,114+j*62))
    c.fillStyle='#ae3927';c.fillRect(97,327,49,50);c.font='38px '+font;c.fillStyle='#ffe0a9';c.fillText('江',122,365)
    c.strokeStyle='#184274';c.lineWidth=7;c.strokeRect(19,19,w-38,h-38)
    c.lineWidth=3;c.strokeRect(36,36,w-72,h-72)
    flecks(c,w,h,35000)
  })
  const mural=mat(0xfbf5ec,.33,.025,{map:landscape,emissive:0xffecbc,emissiveMap:landscape,emissiveIntensity:.184})
  place(0,0,-13.672,0,pi,0,()=>{
    box(wood,0,1.716,-.014,3.677,3.418,.071)
    box(ink,0,2.069,.033,3.458,2.302,.072)
    quad(mural,0,2.073,.072,3.207,1.902)
    frame(0,2.077,.083,3.264,1.951,gold,.028)
    frame(0,2.077,.096,3.402,2.104,wood,.06)
    for(const s of both){
      box(wood,s*.544,2.078,.093,.047,1.92,.037)
      for(const f of both)box(gold,s*1.642,2.077+f*.985,.114,.089,.089,.022,0,0,pi/4)
    }
    // Low tea table sits flush with the divider, preserving the cross aisle.
    box(dark,0,.652,.348,3.335,.079,.666)
    box(red,0,.59,.343,3.239,.07,.627)
    box(wood,0,.198,.359,3.128,.069,.53)
    for(const x of [-1.521,-.489,.489,1.521]){
      for(const z of [.138,.59]){
        box(red,x,.304,z,.078,.599,.092)
        box(gold,x,.086,z,.09,.035,.106)
      }
    }
    for(const x of [-1.006,0,1.006]){
      box(cabinets,x,.392,.38,.912,.289,.471)
      lintel(x,.389,.628,.905,.254)
    }
    detail(()=>{
      tray(0,.692,.366,1.263,.496)
      kettle(0,.735,.277,.192,celadon)
      for(const s of both){
        for(const x of [.305,.487])bowl(x*s,.735,.508,.075,2,14)
        vase(1.338*s,.692,.341,.666,s>0?2:0,s===1?0:1,24)
        liddedJar(s*.897,.692,.36,.148,tenmoku)
      }
    })
  })
  block(0,-14.047,1.694,.357,1.411)

  // Painted workshop chart and a wooden rack with actual hanging tools.
  const notes=paint(1536,544,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0)
    g.addColorStop(0,'#d8b580');g.addColorStop(.5,'#fae5b7');g.addColorStop(1,'#dfc294')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    c.strokeStyle='#99441d';c.lineWidth=6;c.strokeRect(12,14,w-24,h-28)
    c.lineWidth=2;c.strokeRect(27,25,w-54,h-50)
    const captions=['拉坯','修坯','绘坯','施釉','烧制']
    for(let i=0;i<5;i++){
      c.save();c.translate(218+i*274,404)
      if(i>0){c.strokeStyle='#a25836';c.lineWidth=2;c.strokeRect(-139,-347,4,422)}
      c.fillStyle='#2a2521';c.textAlign='center';c.font='62px '+font.replace('Brush,','');c.fillText(captions[i],0,59)
      c.beginPath()
      for(const s of both){
        let seq=profiles[0].slice(0,19)
        if(s<0)seq=seq.reverse()
        for(const [r,y] of seq)c.lineTo(r*s*306,-y*306-28)
      }
      c.closePath();c.fillStyle=['#bd7852','#d2a276','#eccfa8','#e4dad3','#fffcdf'][i];c.fill()
      c.strokeStyle='#4c3320';c.lineWidth=5;c.stroke()
      if(i>1){
        flower(c,0,-187,59,i===4?'#164d9e':'#534e41',i===4?'#fffdf1':'#e9d8b9')
        c.strokeStyle=i===4?'#124597':'#534e41';c.lineWidth=3
        for(const y of [-239,-114,-87,-66,-49]){
          const q=y===-239?64:y===-114?51:41
          c.beginPath();c.moveTo(-q,y);c.lineTo(q,y);c.stroke()
        }
      }
      c.restore()
    }
    flecks(c,w,h,53762)
  })
  const chart=mat(0xfff7df,.742,0,{map:notes,emissiveMap:notes,emissive:0xffdea3,emissiveIntensity:.288})
  box(dark,0,1.761,-17.742,3.227,3.486,.177)
  lattice(0,2.56,-17.601,2.974,1.365,8)
  box(ink,0,2.491,-17.401,2.523,1.089,.123)
  quad(chart,0,2.491,-17.33,2.441,.902)
  frame(0,2.49,-17.319,2.461,.923,gold,.023)
  for(const y of [1.992,2.997])cyl(wood,0,y,-17.29,.043,.043,2.693,10,0,facing)
  for(const s of both)box(wood,s*1.551,1.733,-17.55,.096,3.458,.488)
  box(wood,0,.832,-17.183,3.21,.134,.986)
  box(gold,0,.813,-16.686,3.19,.023,.018)
  box(dark,0,.119,-17.202,3.081,.152,.831)
  block(0,-17.268,1.631,.598,1.693)
  for(const s of both){
    box(cabinets,s*.986,.465,-17.189,1.042,.603,.797)
    for(const y of [.335,.606]){
      box(wood,s*.987,y,-16.788,.942,.246,.052)
      frame(s*.987,y,-16.752,.876,.184,brass,.016)
      for(const j of both){
        cyl(gold,s*.987+j*.208,y+.029,-16.738,.033,.033,.055,9,facing)
        ring(brass,s*.987+j*.208,y-.008,-16.714,.041,.006,0,10)
      }
    }
    for(const x of [.446,1.51])box(red,s*x,.434,-16.789,.084,.866,.104)
    box(brass,s*1.494,.238,-16.737,.107,.043,.091)
  }
  ao(0,.01,-16.975,5.358,1.911)
  ao(0,.01,-13.681,5.487,2.491)
  const wheel=new T.Group()
  wheel.name='拉坯 · turning wheel'
  wheel.position.set(0,.999,-17.123)
  shop.add(wheel)
  const terracottaMap=paint(512,256,(c,w,h)=>{
    c.fillStyle='#d9976b';c.fillRect(0,0,w,h)
    for(let j=0;j<280;j++){
      c.fillStyle=j%3?'#4c220d11':'#ffd99e19'
      c.fillRect(0,rand()*h,w,rand()*2)
    }
    for(let i=0;i<6;i++){
      const dx=rand()*w
      const g=c.createLinearGradient(dx-68,0,dx+68,0)
      g.addColorStop(0,'#53260b00');g.addColorStop(.5,'#53260b2b');g.addColorStop(1,'#53260b00')
      c.fillStyle=g;c.fillRect(dx-68,0,136,h)
    }
    flecks(c,w,h,3601)
  })
  const damp=mat(0xffe2cb,.262,0,{map:terracottaMap,bumpMap:terracottaMap,bumpScale:.00048})
  const thrown=new T.LatheGeometry([[.103,0],[.108,.027],[.09,.063],[.098,.094],[.158,.156],[.192,.217],[.202,.265],[.199,.322],[.17,.365],[.118,.409],[.082,.452],[.077,.504],[.092,.544],[.098,.557],[.092,.566],[.073,.566],[.065,.541],[.06,.502],[.065,.451],[.1,.396],[.149,.351],[.179,.309],[.181,.24],[.166,.199],[.128,.137],[.071,.078],[0,.064]].map(([x,y])=>new T.Vector2(x,y)),44)
  const tp=thrown.attributes.position
  for(let j=0;j<tp.count;j++){
    const h=tp.getY(j),a=Math.atan2(tp.getX(j),tp.getZ(j))
    tp.setY(j,h+.007*h*Math.sin(3*a+.9))
    tp.setX(j,tp.getX(j)+h*.005*Math.sin(a*4))
  }
  thrown.computeVertexNormals()
  const pot=new T.Mesh(thrown,damp)
  pot.position.y=.039;pot.castShadow=pot.receiveShadow=true
  wheel.add(pot)
  const platen=new T.Mesh(new T.CylinderGeometry(.314,.331,.081,36),wood)
  platen.receiveShadow=true;wheel.add(platen)
  cyl(ink,0,.937,-17.123,.246,.296,.077,30)
  ring(gold,0,.99,-17.123,.329,.009,facing,36)
  ao(0,.899,-17.123,.803,.789)
  cyl(dark,0,.487,-17.184,.051,.051,.561,14)
  cyl(wood,0,.272,-17.182,.385,.391,.077,24)
  ring(brass,0,.274,-17.182,.391,.013,facing,21)
  detail(()=>{
    // Ochre and cobalt marks in the clay catch the light at hand height.
    for(let i=0;i<34;i++){
      const x=rand()*2.46-1.23,z=-16.761-rand()*.101
      if(x>.71||Math.abs(x)<.23)continue
      cyl(i%4?clay:cobalt,x,.9001,z,.009+.006*rand(),.007,.001,7)
    }
    // Dried blanks and glaze test bowls flank the wheel.
    for(const s of both){
      box(wood,s*.961,1.779,-17.498,1.083,.075,.163)
      for(let i=0;i<5;i++){
        const x=s*(.542+i*.192),h=.264+.091*rand()
        cyl(brass,x,1.783,-17.399,.02,.018,.091,8,facing)
        ring(hemp,x,1.721,-17.353,.058,.008,0,12)
        cyl(i%2?hemp:wood,x,1.677-h/2,-17.354,.016,.019,h,8)
        cyl(brass,x,1.663-h,-17.354,.019,.024,.044,7)
        if(s===1)cyl(i%2?ivory:ink,x,1.595-h,-17.354,.023,.002,.103,9)
        else if(i%2){
          box(brass,x,1.592-h,-17.351,.068,.121,.024)
          box(ink,x,1.531-h,-17.351,.067,.017,.024)
        }else{
          ring(brass,x,1.594-h,-17.352,.052,.007,0,14)
        }
      }
      for(let i=0;i<3;i++){
        const x=s*(.648+i*.336)
        const a=[ink,celadon,cobalt,clay][s<0?i:i+1]
        bowl(x,.9,-16.921,.132,i,15)
        cyl(a,x,.993,-16.921,.114,.11,.015,14)
        ao(x,.9,-16.921,.262,.243)
      }
    }
    for(const x of [-1.341,-.961,-.611]){
      const scale=rand()*.145+.277
      lathe(x< -1.1?clay:bisque,x,.9,-17.211,profiles[x< -1?2:1].map(([r,y])=>[r*scale,y*scale]),18)
      ao(x,.9,-17.211,.321,.272)
    }
    for(let i=0;i<3;i++)liddedJar(.593+i*.344,.9,-17.211,.118,[tenmoku,celadon,bisque][i])
    for(let i=0;i<8;i++){
      const x=.366+rand()*.163
      orb(clay,-x,.905,-17.055+rand()*.281,.01+.021*rand(),.012,.017,7)
    }
    wares.drying()
    // Small stacked turning boards and unfired clay samples.
    for(let i=0;i<3;i++)box(wood,1.051,.91+i*.019,-16.769,.587,.017,.099,0,-.021+i*.008,0)
    for(let i=0;i<4;i++)box([celadon,cobalt,bisque,blueWhite[1]][i],.854+i*.136,.966,-16.769,.106,.031,.068)
  })
  // Merge painted and turned objects per material. A distance switch omits the
  // small contents when the shop is across the water, keeping the facade intact.
  const fine=new T.Group(),far=new T.Group(),lod=new T.LOD()
  lod.name='Porcelain · interior details'
  lod.position.set(0,1.5,-15.2);fine.position.set(0,-1.5,15.2)
  far.position.copy(fine.position)
  lod.addLevel(fine,0);lod.addLevel(far,17,.04);shop.add(lod)
  function finish(pool,root,cast){
    for(const [a,geos] of pool){
      const geo=mergeGeometries(geos,false)
      geo.computeBoundingSphere()
      const mesh=new T.Mesh(geo,a)
      mesh.receiveShadow=a!==contact
      // Ornamental glazes and filigree are receive-only in the sun shadow pass.
      mesh.castShadow=cast&&[wood,dark,red,tile,ink,ab,lacquer,m.plaster].includes(a)
      root.add(mesh)
      for(const g of geos)g.dispose()
    }
    pool.clear()
  }
  finish(outside,shop,true)
  finish(details,fine,false)
  finish(distant,far,false)
  function update(t,day){
    wheel.rotation.y=t*1.794
    litNiche.emissiveIntensity=.754-.263*day
    glowing.emissiveIntensity=1.024-.348*day
    lamp.emissiveIntensity=(1.805-.524*day)*(1+.021*Math.sin(t*2.4)+.009*Math.sin(t*7.1))
    panel.emissiveIntensity=.593-.216*day
    for(const a of blueWhite)a.emissiveIntensity=.118-.073*day
  }
  update(0,.45)
  return update
}
