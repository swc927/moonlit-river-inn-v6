import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Hand-built front-of-house furnishings. All measurements are metres in hall space.
export function makeCounter(T, scene, m) {
  const bar = new T.Group()
  bar.name = '掌櫃 · wine shop and accounts'
  scene.add(bar)
  let seed = 39421
  const rand = () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296
  const pi = Math.PI, tau = pi*2, v = (x,y,z) => new T.Vector3(x,y,z)
  const mat = (color, roughness=.62, metalness=0, more={}) => new T.MeshStandardMaterial({color,roughness,metalness,...more})
  const batches = new Map()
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
  const font = '"STKaiti","Kaiti SC","KaiTi","Songti SC","Noto Serif CJK TC","PMingLiU",serif'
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
  const shadow=mat(0x210f0b,.95), edge=mat(0x9c5029,.42), ivory=mat(0xedd7ad), indigo=mat(0x223347)
  const ink=mat(0x191617,.35), rope=mat(0xc29757), silk=mat(0xb11c10,.74)
  const vase=mat(0xc4d8c9,.19), blue=mat(0x16345a,.22), jade=mat(0x36675f,.21)
  const glaze=[mat(0x492315,.22),mat(0x232427,.18),jade,mat(0x986033,.22),mat(0x303b33,.2)]
  // Kiln mottling, thin throwing lines and oxide speckles break up the glaze.
  const patina = paint(512,256,(c,w,h)=>{
    const tone=c.createLinearGradient(0,0,0,h)
    for(const [k,tint] of [[0,'#8e7364'],[.13,'#ded2b4'],[.34,'#fffdf7'],[.72,'#dedad0'],[.9,'#b8b0a5'],[1,'#837768']])tone.addColorStop(k,tint)
    c.fillStyle=tone;c.fillRect(0,0,w,h)
    for(let j=0;j<96;j++){
      c.fillStyle=rand()>.45?'#eed5ad13':'#39211616'
      c.fillRect(0,rand()*h,w,rand()*2)
    }
    flecks(c,w,h,18000)
    for(let i=0;i<521;i++){
      c.fillStyle=rand()<.5?'#ffe7b465':'#3e200c50'
      c.beginPath();c.arc(rand()*w,rand()*h,rand()*1.64,0,tau);c.fill()
    }
  })
  for(const a of [...glaze,vase,blue,jade]){
    a.map=patina; a.bumpMap=patina; a.bumpScale=.00029
  }
  if(wood.map){edge.map=wood.map;edge.color.set(0xffbf87).multiplyScalar(1.73)}
  const contact = new T.MeshBasicMaterial({map:paint(64,64,c=>{
    const g=c.createRadialGradient(32,32,0,32,32,32)
    g.addColorStop(0,'#100600ec'); g.addColorStop(.5,'#14060297'); g.addColorStop(1,'#120a0400')
    c.fillStyle=g; c.fillRect(0,0,64,64)
  }),transparent:true,depthWrite:false})
  const ao=(x,y,z,w,d)=>quad(contact,x,y+.001,z,w,d,-pi/2)
  const corners=[-1,1]
  const facing=pi/2
  function molding(x,y,z,w,h,a,th=.024,d=.028){
    for(const s of corners){
      box(a,x,y+s*h/2,z,w+th,th,d)
      box(a,x+s*w/2,y,z,th,h,d)
    }
  }
  // Recessed panels with ruyi scrolls and scalloped return blocks.
  function relief(x,y,z,w,h,rich=false) {
    box(dark,x,y,z,w,h,.046)
    box(wood,x,y,z+.022,w-.088,h-.076,.024)
    molding(x,y,z+.044,w-.076,h-.072,edge,.024,.034)
    molding(x,y,z+.045,w-.125,h-.124,rich?brass:dark,.009,.009)
    for (const s of corners) for (const f of corners) {
      const u=x+s*(w/2-.084), t=y+f*(h/2-.094)
      box(dark,u-s*.06,t,z+.06,.146,.041,.03)
      box(dark,u,t-f*.056,z+.06,.045,.137,.03)
      box(edge,u-s*.052,t-f*.048,z+.063,.14,.036,.029,0,0,-s*f*.785)
      if(rich) orb(brass,u-s*.015,t-f*.014,z+.078,.016,.016,.008,7)
    }
    if (!rich) return
    const r=h*.237
    cyl(dark,x,y,z+.054,r,r,.042,28,facing)
    cyl(red,x,y,z+.076,r*.87,r*.87,.012,28,facing)
    ring(brass,x,y,z+.079,r*.95,.009)
    for(let i=0;i<8;i++) place(x,y,z+.09,0,0,i*pi/4,()=>{
      orb(i%2?edge:brass,0,r*.434,0,.019,r*.327,.011,8)
    })
    orb(brass,x,y,z+.097,.03,.03,.015)
    for(const s of corners){
      const path=[[.9,0],[1.42,.21],[1.95,.29],[2.27,.04],[2.07,-.24],[1.78,-.15],[1.86,.032]]
      curve(edge,path.map(([dx,dy])=>[x+s*dx*r,y+dy*r,z+.067]),.019,15)
      curve(brass,[[x+s*1.12*r,y-r*.38,z+.063],[x+s*r*1.46,y-r*.16,z+.063],[x+s*r*1.62,y-r*.35,z+.063]],.006,7)
    }
  }
  const shelfZ=-7.515
  // Floor cabinets, pelmet and stepped lintel
  box(shadow,0,1.788,-7.874,8.86,3.51,.08)
  box(dark,0,.43,shelfZ,8.86,.85,.675)
  for(let i=0;i<14;i++) {
    const x=(i-6.5)*.618
    relief(x,.434,-7.17,.595,.596)
    const px=x+(i%2?-1:1)*.18
    cyl(brass,px,.473,-7.112,.04,.04,.016,14,facing)
    ring(brass,px,.433,-7.087,.034,.006,0,12)
  }
  for(const [y,w,d,h,a] of [[.067,8.91,.724,.114,dark],[.79,8.96,.762,.072,wood],[.85,8.91,.733,.049,edge],[3.298,8.87,.672,.14,dark],[3.401,8.96,.747,.075,wood],[3.46,9,.759,.041,edge],[3.536,9.04,.787,.11,dark]]){
    box(a,0,y,shelfZ,w,h,d)
  }
  // Three bays a side. Menu slats flank an ink landscape behind the weighing counter.
  for(const s of corners){
    for (const x of [1.265,2.30,3.335,4.37]){
      box(dark,x*s,2.048,shelfZ,.105,2.394,.63)
      box(edge,x*s,2.048,-7.191,.039,2.38,.039)
      for (const j of [1,-1]){
        box(wood,x*s,2.05+j*1.092,-7.177,.126,.19,.085)
        box(brass,x*s,2.05+j*.998,-7.17,.125,.015,.074)
      }
    }
    for(const x of [2.8175,3.8525]){
      for(const y of [1.443,2.027,2.631]){
        box(wood,s*x,y,shelfZ,.942,.055,.641)
        box(edge,s*x,y,-7.186,.945,.021,.035)
        for(const e of corners) box(dark,s*x+e*.407,y-.073,-7.29,.162,.041,.158,0,0,-e*.785)
      }
    }
    for(const x of [1.7825,2.8175,3.8525]) for(const f of corners){
      box(wood,s*x+f*.37,3.164,-7.22,.355,.064,.1,0,0,f*pi/4)
      box(edge,s*x+f*.37,3.11,-7.185,.383,.019,.027,0,0,f*pi/4)
    }
  }
  const wineLabel=mat(0xffffff,.79,0,{map:paint(256,256,(c,w,h)=>{
    c.fillStyle='#d22a12';c.fillRect(0,0,w,h)
    c.strokeStyle='#efad5e';c.lineWidth=4;c.strokeRect(10,10,236,236)
    c.translate(128,128);c.rotate(pi/4)
    c.fillStyle='#1d0e0d';c.font='bold 150px '+font;c.textAlign='center';c.textBaseline='middle';c.fillText('酒',0,6)
    c.setTransform(1,0,0,1,0,0);flecks(c,w,h,4000)
  })})
  function crock(a,x,y,z,h,w,label=true) {
    place(x,y,z,0,(rand()-.5)*.43,0,()=>{
      ao(0,0,0,w*2.82,w*2.6)
      const p=[[.55,0],[.58,.05],[.6,.09],[.825,.26],[.975,.47],[1,.59],[.971,.69],[.855,.78],[.57,.868],[.536,.893],[.57,.921],[.57,.965],[.34,.96]]
      lathe(a,0,0,0,p.map(([r,t])=>[r*w,t*h]),18)
      if (label){
        // A folded paper square rotates around the curved belly of each crock.
        const g=new T.PlaneGeometry(1,1,6,6), verts=g.attributes.position
        for(let i=0;i<verts.count;i++){
          const xx=verts.getX(i), yy=verts.getY(i), phi=(xx-yy)*.733
          const t=.54+(xx+yy)*.264
          let k=1
          while(t>p[k][1]) k++
          const [r0,t0]=p[k-1],[r1,t1]=p[k]
          const r=w*(r0+(r1-r0)*(t-t0)/(t1-t0))+.003
          verts.setXYZ(i,r*Math.sin(phi),t*h,r*Math.cos(phi))
        }
        g.computeVertexNormals()
        add(wineLabel,g,0,0,0)
        const cap=new T.CylinderGeometry(w*.46,w*.726,h*.177,22,2)
        const pts=cap.attributes.position
        for (let i=0;i<pts.count;i++){
          const x0=pts.getX(i),z0=pts.getZ(i),phi=Math.atan2(z0,x0),t=pts.getY(i)/h
          const fold=1+.084*Math.sin(7*phi)
          pts.setXYZ(i,x0*fold,h*(t+(t<0?.035:0)*Math.cos(phi*4)),z0*fold)
        }
        cap.computeVertexNormals()
        add(silk,cap,0,.91*h,0)
        ring(rope,0,h*.925,0,w*.633,.006,facing,16)
      }else{
        cyl(wood,0,h*.955,0,w*.62,w*.56,h*.081)
        cyl(ink,0,h*.992,0,w*.203,w*.27,h*.09)
      }
    })
  }
  function porcelain(x,y,z,size,kind=0) {
    place(x,y,z,0,0,0,()=>{
      ao(0,0,0,size*.78,size*.78)
      const p=kind===1?[[.156,0],[.16,.079],[.24,.36],[.226,.56],[.148,.64],[.087,.718],[.08,.907],[.105,.962],[.096,1],[.074,1],[.061,.737]]:
        [[.17,0],[.163,.05],[.25,.19],[.286,.377],[.264,.502],[.187,.653],[.108,.736],[.093,.82],[.127,.936],[.17,.97],[.18,1],[.149,1],[.117,.958],[.071,.811]]
      lathe(vase,0,0,0,p.map(([r,t])=>[r*size,t*size]),20)
      for(const i of [1,3,4,7,8]) ring(blue,0,p[i][1]*size,0,p[i][0]*size,size*(i===4?.016:.009),facing,20)
      for(let i=0;i<10;i++){
        place(0,0,0,0,tau*i/10,0,()=>{
          const r=size*(kind===1?.226:.276)
          orb(blue,0,.425*size,r,.032*size,.046*size,.012*size,6)
        })
      }
    })
  }
  const bowl=(x,y,z,r,a=vase,fill=false)=>{
    lathe(a,x,y,z,[[.42,0],[.42,.16],[.73,.36],[.94,.66],[1,.86],[.92,.86],[.84,.641],[.62,.426],[.35,.27],[0,.27]].map(([a,b])=>[a*r,b*r]),16)
    ring(a===vase?blue:brass,x,y+r*.802,z,r*.988,r*.028,facing,16)
    if(fill) cyl(glaze[3],x,y+r*.704,z,r*.854,r*.78,r*.03)
  }
  for(const s of corners){
    for(let b=0;b<2;b++){
      const x=s*(2.8175+1.035*b)
      for(let row=0;row<4;row++){
        const y=[.875,1.471,2.055,2.659][row]
        if((row===1&&s===1&&b===1)||(row===2&&s===-1&&b===0)){
          for(let i=-1;i<=1;i++) porcelain(x+i*.262,y,shelfZ+(i?0:.079),i?.352:.464,i?1:0)
        }else if(row===1&&b===0&&s===-1){
          for(let i=-1;i<=1;i++) for(let j=0;j<(i?4:6);j++) bowl(x+i*.269,y+j*.043,shelfZ+.08,.11)
        }else{
          const count=row===3||row===0?2:3
          for(let i=0;i<count;i++){
            const label=row===3||row===0||i!==0
            crock(glaze[(row+(s===1?0:2)+b+(label?0:1))%5],x+(i-(count-1)/2)*(.885/count),y,shelfZ+.05+rand()*.066,(count===2?.424:.337)+rand()*.048,count===2?.197:.138,label)
          }
        }
      }
    }
  }
  // A round, backlit silk painting in the centre bay. Everything is drawn locally.
  const inkWash=paint(1024,1024,(c,w,h)=>{
    const wash=c.createLinearGradient(0,0,0,h)
    wash.addColorStop(0,'#d29967'); wash.addColorStop(.48,'#ffe0a0');wash.addColorStop(.66,'#c2b38d');wash.addColorStop(1,'#6c887c')
    c.fillStyle=wash;c.fillRect(0,0,w,h)
    function circle(x,y,r,color) {
      c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle=color; c.fill()
    }
    circle(650,348,102,'#da4524');circle(650,345,96,'#ea572b')
    function line(a,b,x,y,color,lw=1){
      c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=lw;c.stroke()
    }
    function ridge(base,amp,scale,phase,tint){
      const heights=[]
      let offset=0
      for(let x=0;x<=w;x++){
        if(x%8===0)offset=offset*.78+(rand()-.5)*9
        heights.push(base-amp*(Math.sin(x/scale+phase)+.39*Math.cos(x/(scale*.4)+phase)+.16*Math.sin(x/(scale*.21)-phase))*.76+offset)
      }
      const shade=c.createLinearGradient(0,base-amp,0,base+amp*.89)
      shade.addColorStop(0,tint+'f3');shade.addColorStop(.6,tint+'97');shade.addColorStop(1,tint+'00')
      c.fillStyle=shade
      c.beginPath(); c.moveTo(0,h)
      for(let x=0;x<=w;x++)c.lineTo(x,heights[x])
      c.lineTo(w,h); c.closePath(); c.fill()
      for(let x=0;x<w;x+=2){
        const t=heights[x]
        line(x,t,x+rand()*23,t+rand()*amp*.52,tint+'34',rand()*3)
        if(rand()>.78) circle(x,t-2,2+rand()*5,tint+'5c')
      }
      return heights
    }
    ridge(407,112,129,.22,'#a26d4f')
    ridge(493,124,92,-.77,'#826951')
    ridge(564,135,120,.1,'#415756')
    for(let i=0;i<660;i++){
      const x=rand()*w,y=615+rand()*430
      line(x,y,x+15+rand()*100,y,rand()<.35?'#f4db9c72':'#213c3c25',rand()*3)
    }
    for(let i=0;i<122;i++){
      const x=650+(rand()-.5)*91,y=631+rand()*340
      line(x,y,x+rand()*42,y,'#ffbf6175',rand()*5)
    }
    const hills=ridge(705,141,152,2.185,'#213e3b')
    const temple='#2c3329'
    for(let i=0;i<5;i++){
      const y=hills[865]+4-26*i,r=69-8*i
      c.fillStyle=temple; c.fillRect(865-r*.51,y-19,r*1.02,32)
      c.beginPath(); c.moveTo(865-r,y-25); c.quadraticCurveTo(865-r*.78,y-6,865,y-45)
      c.quadraticCurveTo(865+r*.78,y-6,865+r,y-25); c.lineTo(865+r*.747,y-12)
      c.lineTo(865-r*.747,y-12); c.closePath();c.fill()
      for(let k=-1;k<=1;k++){c.fillStyle='#fac98e';c.fillRect(865+k*r*.28-3,y-10,6,11)}
    }
    line(865,hills[865]-149,865,hills[865]-181,temple,3)
    for(let i=0;i<6;i++){
      const x=377+35*i,y=259+37*Math.sin(i*.795)+rand()*17,r=8+rand()*10
      c.strokeStyle='#362e27';c.lineWidth=2.5
      c.beginPath(); c.moveTo(x-r,y-5); c.quadraticCurveTo(x-5,y-4,x,y+4)
      c.quadraticCurveTo(x+4,y-6,x+r,y-11); c.stroke()
    }
    // A fishing skiff and the silhouette of a boatman.
    c.fillStyle='#29261d'; c.beginPath(); c.moveTo(512,803); c.quadraticCurveTo(601,814,678,798)
    c.lineTo(659,816);c.lineTo(531,820);c.fill()
    c.beginPath();c.moveTo(587,806);c.quadraticCurveTo(593,762,638,771);c.quadraticCurveTo(658,773,650,806);c.fill()
    c.fillRect(553,778,10,32);circle(559,771,6,'#29261d')
    c.beginPath(); c.moveTo(544,773); c.lineTo(559,762); c.lineTo(573,772);c.fill()
    line(539,744,584,839,'#29261d',2);line(558,784,550,774,'#29261d',5)
    function pine(x,y,angle,r,depth){
      const x2=x+Math.cos(angle)*r,y2=y+Math.sin(angle)*r
      line(x,y,x2,y2,'#152d29',r*.118)
      if(depth){
        pine(x2,y2,angle+rand()*.94,r*.718,depth-1)
        pine(x2,y2,angle-rand()*.88,r*.615,depth-1)
      }else{
        for(let i=0;i<24;i++)circle(x2+(rand()-.5)*66,y2+(rand()-.5)*24,rand()*11,'#142d28bd')
      }
    }
    pine(-43,801,-.52,174,5); pine(-81,729,-1.26,148,4)
    c.fillStyle='#312419'; c.textAlign='center';c.font='bold 49px '+font
    ;[...'江上歸舟'].forEach((a,i)=>c.fillText(a,303,175+i*54))
    c.strokeStyle='#aa3421';c.lineWidth=4;c.strokeRect(288,359,31,33)
    c.fillStyle='#aa3421';c.font='27px '+font;c.fillText('印',303,385)
    flecks(c,w,h,89000)
  })
  const screen=mat(0xfff1d0,.91,0,{map:inkWash,emissiveMap:inkWash,emissive:0xffcc8e,emissiveIntensity:.41})
  const cy=2.046
  box(dark,0,cy,-7.697,2.41,2.31,.12)
  for(let n=-7;n<=7;n++){
    box(wood,n*.147,cy,-7.568,.03,2.29,.045)
    box(wood,0,cy+n*.147,-7.574,2.385,.03,.044)
  }
  cyl(shadow,0,cy,-7.47,1.109,1.109,.144,72,facing)
  add(screen,new T.CircleGeometry(1.011,80),0,cy,-7.388)
  ring(wood,0,cy,-7.368,1.058,.069,0,80)
  ring(brass,0,cy,-7.328,1.011,.012,0,80)
  ring(edge,0,cy,-7.301,1.066,.019,0,80)
  ring(brass,0,cy,-7.347,1.119,.009,0,80)
  for(const s of corners) for(const f of corners){
    box(wood,s*.977,cy+f*.949,-7.335,.685,.059,.11,0,0,-s*f*pi/4)
    box(edge,s*1.092,cy+f*1.036,-7.328,.391,.038,.066,0,0,-s*f*pi/4)
  }
  molding(0,cy,-7.353,2.365,2.269,wood,.082,.269)
  molding(0,cy,-7.208,2.355,2.232,edge,.033,.032)
  const menu=[
    ['桂花酒','八文'],['女兒紅','十文'],['竹葉青','六文'],['梅子酒','五文'],
    ['陽春麵','四文'],['小籠包','六文'],['白米飯','二文'],['龍井茶','三文']
  ]
  const bill=mat(0xffffff,.68,0,{map:paint(1024,896,(c,w,h)=>{
    for(let i=0;i<8;i++){
      const x=i*128
      const g=c.createLinearGradient(x,0,x+127,0)
      g.addColorStop(0,'#a36934');g.addColorStop(.15,'#d69b50');g.addColorStop(.68,'#efc479');g.addColorStop(1,'#b37738')
      c.fillStyle=g; c.fillRect(x,0,128,896)
      c.strokeStyle='#68291f';c.lineWidth=4;c.strokeRect(x+8,9,112,876)
      c.fillStyle='#24130f';c.font='bold 92px '+font;c.textAlign='center'
      ;[...menu[i][0]].forEach((a,k)=>c.fillText(a,x+64,195+k*132))
      c.fillStyle='#9f2412';c.fillRect(x+18,563,92,287)
      c.font='bold 78px '+font;c.fillStyle='#ffe7af'
      ;[...menu[i][1]].forEach((a,k)=>c.fillText(a,x+64,677+k*115))
    }
    flecks(c,w,h,68000)
  })})
  for(const s of corners) {
    box(wood,s*1.78,2.972,-7.398,.978,.072,.106)
    box(wood,s*2.115,2.044,-7.39,.193,1.79,.058)
    molding(s*2.115,2.044,-7.349,.145,1.666,dark,.025,.036)
    for(let j=-2;j<=2;j++) {
      const x=s*2.115,y=2.044+j*.304
      box(dark,x,y,-7.341,.096,.096,.033,0,0,pi/4)
      orb(brass,x,y,-7.316,.022,.022,.009,8)
    }
    for(let i=0;i<4;i++){
      const x=s*1.646+(i-1.5)*.173,index=(s<0?0:4)+i,dy=rand()*.031
      const z=-7.273+rand()*.028
      for(const d of corners){
        rod(rope,[x+d*.054,2.72+dy,z],[x+d*.021,3.014,-7.364],.008, .008,9)
      }
      place(x,2.038+dy,z,(rand()-.5)*.054,(rand()-.5)*.12,0,()=>{
        box(dark,0,0,0,.164,1.427,.049)
        const panel=new T.PlaneGeometry(.152,1.396), uv=panel.attributes.uv
        for(let k=0;k<4;k++)uv.setX(k,(index+.012+.976*uv.getX(k))/8)
        add(bill,panel,0,0,.026)
        for(const f of corners) cyl(brass,0,.632*f,.03,.013,.013,.009,8,facing)
      })
    }
    for(let i=-1;i<=1;i++) crock(glaze[i+1],s*1.78+i*.273,.875,shelfZ+.05,.292,.129,false)
  }
  // Old mortised counter, patinated brass buttons and carved peony doors.
  const surface=1.035
  box(dark,0,.515,-6.034,8.456,.837,.598)
  for(const [y,w,d,h,a] of [[.109,8.512,.682,.068,dark],[.157,8.542,.705,.037,edge],[.795,8.509,.689,.051,wood],[.873,8.603,.716,.109,dark],[.937,8.689,.731,.026,edge],[.9925,8.718,.79,.085,wood]]){
    box(a,0,y,-6.021,w,h,d)
  }
  box(edge,0,.987,-5.62,8.679,.043,.017)
  box(brass,0,.929,-5.647,8.61,.008,.014)
  for(let i=-3;i<=3;i++) {
    const x=i*1.192
    relief(x,.473,-5.714,1.092,.591,true)
    molding(x,.872,-5.66,1.033,.066,edge,.014,.014)
    for(const s of corners){
      box(edge,x+s*.39,.871,-5.652,.202,.012,.02)
      orb(brass,x+s*.246,.869,-5.641,.015,.016,.008,7)
    }
    ring(brass,x,.87,-5.648,.035,.006,0,12)
  }
  for(let i=0;i<8;i++){
    const x=(i-3.5)*1.192
    box(wood,x,.492,-5.683,.097,.679,.113)
    box(edge,x,.46,-5.62,.042,.531,.016)
    for(const y of [.209,.744]) box(dark,x,y,-5.655,.138,.072,.093)
    for(const z of [-6.25,-5.782]) {
      box(dark,x,.055,z,.157,.11,.169)
      box(wood,x,.024,z,.173,.048,.179)
    }
  }
  for(const s of corners){
    place(s*4.22,.474,-6.02,0,s*facing,0,()=>relief(0,0,0,.579,.589))
    box(brass,s*4.29,.994,-5.616,.113,.061,.016)
    box(brass,s*4.36,.994,-5.713,.01,.061,.165)
  }
  const leaf=mat(0x405222,.74),twigs=mat(0x4c2618),peach=mat(0xf1a99a),blush=mat(0xffdbb8)
  function plum(x,y,z,size) {
    porcelain(x,y,z,size,0)
    const stem=(a,b,rad,to)=>rod(twigs,a,b,rad,to,6)
    place(x,y+size*.932,z,0,0,0,()=>{
      for (let i=0;i<4;i++){
        const s=[.52,-.26,.174,-.439][i],u=[.318,.451,.596,.262][i],d=(i%2?.118:-.124)
        const p=[0,-.078,0],q=[s*.21,u*.28,d*.5],r=[s*.756,u*.616,d*.73],t=[s,u,d]
        stem(p,q,.009,.007);stem(q,r,.007,.004);stem(r,t,.004,.0014)
        for(let j=0;j<4;j++){
          const b=j<2?q:r
          const e=[b[0]+(rand()-.5)*.248,b[1]+.09+rand()*.118,b[2]+(rand()-.5)*.192]
          stem(b,e,.004,.0015)
          for (let k=0;k<2;k++) {
            const a=k?.58:1, px=b[0]+(e[0]-b[0])*a,py=b[1]+(e[1]-b[1])*a,pz=b[2]+(e[2]-b[2])*a
            place(px,py,pz,(rand()-.6)*1.89,(rand()-.5)*2.45,rand()*tau,()=>{
              const petal=rand()<.56?peach:blush
              const scale=.009+rand()*.008
              for(let n=0;n<5;n++){
                const phi=n*tau/5
                orb(petal,Math.cos(phi)*scale,Math.sin(phi)*scale,0,scale*.812,scale*.812,scale*.64,6)
              }
              orb(rope,0,0,scale*.5,scale*.52,scale*.56,scale*.52,6)
            })
          }
          orb(peach,e[0]+.014,e[1]+.012,e[2],.009,.011,.009,6)
        }
      }
    })
  }
  plum(-3.686,surface,-6.081,.437)
  // A brass candlestick at each end. Animated luminous cores, no extra light passes.
  const flames=[]
  const flameMat = new T.MeshBasicMaterial({color:0xffecac,toneMapped:false})
  const haloMat = new T.SpriteMaterial({map:paint(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'#ffdb67ef');g.addColorStop(.108,'#ff9725ae');g.addColorStop(.45,'#ed5b0c30');g.addColorStop(1,'#d8420300')
    c.fillStyle=g;c.fillRect(0,0,128,128)
  }),blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  const wax=mat(0xb0180e,.62,0,{emissive:0xd44216,emissiveIntensity:.14})
  function candle(x,z) {
    const y=surface
    ao(x,y,z,.346,.357)
    lathe(brass,x,y,z,[[.114,0],[.115,.014],[.086,.023],[.075,.038],[.073,.049],[.035,.071],[.021,.095],[.018,.176],[.029,.189],[.022,.204],[.057,.214],[.106,.243],[.114,.267],[.109,.267],[.1,.252],[.038,.241],[0,.241]])
    for(const h of [.078,.156,.171,.211])ring(brass,x,y+h,z,h>.185?.038:.027,.006,facing,14)
    cyl(wax,x,y+.354,z,.037,.039,.224,18)
    for(let i=0;i<7;i++){
      const phi=i*tau/7,h=.012+rand()*.028
      orb(wax,x+.035*Math.cos(phi),y+.466-h,z+.035*Math.sin(phi),.006,h,.006,6)
    }
    cyl(ink,x,y+.47,z,.002,.003,.019,6)
    const flame=new T.Mesh(new T.SphereGeometry(1,8,6).translate(0,.9,0),flameMat)
    flame.position.set(x,y+.474,z)
    const halo=new T.Sprite(haloMat)
    halo.position.set(x,y+.505,z+.012)
    bar.add(flame,halo);flames.push([flame,halo])
  }
  candle(-1.423,-5.87); candle(.762,-6.264)
  // Tea service and oranges ready for guests.
  const teaTray=(x,z,w,d)=>{
    ao(x,surface,z,w*1.23,d*1.188)
    box(red,x,surface+.013,z,w,.026,d)
    for(const s of corners){
      box(dark,x+s*w*.5,surface+.031,z,.023,.052,d)
      box(dark,x,surface+.031,z+s*d*.5,w+.02,.052,.022)
    }
  }
  const trayTop=surface+.026
  teaTray(1.452,-6.027,1.048,.536)
  const potX=1.412
  place(potX,trayTop,-6.114,0,.218,0,()=>{
    ao(0,0,0,.394,.376)
    lathe(vase,0,0,0,[[.079,0],[.084,.019],[.126,.045],[.145,.096],[.138,.148],[.101,.196],[.076,.211],[.079,.224],[.087,.227],[.072,.239],[.03,.249],[0,.247]],26)
    for(const h of [.014,.05,.158,.173,.216,.229]) ring(blue,0,h,0,h<.021?.084:h<.057?.128:h<.16?.133:h<.18?.122:.08,.004,facing,22)
    orb(blue,0,.261,0,.021,.019,.021)
    curve(blue,[[-.102,.175,0],[-.19,.206,0],[-.225,.133,0],[-.186,.075,0],[-.113,.046,0]],.015)
    rod(vase,[.105,.092,0],[.182,.124,0],.046,.031,14)
    rod(vase,[.18,.123,0],[.223,.202,0],.032,.023,14)
    ring(blue,.223,.202,0,.023,.004,facing,12)
    cyl(ink,.223,.201,0,.021,.018,.005,12)
    for(let n=0;n<15;n++) place(0,0,0,0,n*tau/15,.0,()=>orb(blue,0,.122,.142,.011,.021,.003,6))
  })
  for(let i=0;i<5;i++){
    const x=1.45+(i-2)*.18
    bowl(x,trayTop,-5.88,.071,vase,true);ao(x,trayTop,-5.88,.171,.172)
  }
  for(const x of [1.087,1.835]){
    ao(x,trayTop,-6.093,.227,.227)
    bowl(x,trayTop,-6.093,.078,jade,true)
  }
  const orange=mat(0xeb8124,.54)
  const fruit=(x,y,z)=>{
    orb(orange,x,y,z,.064,.057,.064,11)
    cyl(twigs,x,y+.054,z,.004,.006,.014,6)
    orb(leaf,x+.022,y+.056,z,.027,.005,.015,6)
  }
  bowl(-1.724,surface,-6.027,.226,jade)
  ao(-1.724,surface,-6.027,.51,.522)
  for(let i=0;i<6;i++) fruit(-1.724+.135*Math.cos(i*tau/6),surface+.176,-6.027+.135*Math.sin(i*tau/6))
  for(let i=0;i<3;i++) fruit(-1.724+.075*Math.cos(i*tau/3+.52),surface+.254,-6.027+.075*Math.sin(i*tau/3+.52))
  teaTray(3.005,-6.014,1.065,.54)
  crock(glaze[1],2.79,trayTop,-6.083,.421,.164)
  crock(glaze[0],3.187,trayTop,-6.038,.353,.146)
  for(let i=0;i<3;i++)bowl(3.398,trayTop+.036*i,-5.92,.084,glaze[2])
  for(let i=0;i<3;i++)bowl(2.612+1e-4*i,trayTop+.027*i,-5.877,.069,glaze[0])
  ao(-3.08,surface,-5.888,.268,.26)
  for(let i=0;i<3;i++)bowl(-3.08,surface+.035*i,-5.888,.117,vase)
  crock(glaze[4],-3.154,surface,-6.122,.312,.124,false)
  // The innkeeper's desk, with a working arrangement of 2:5 suanpan beads.
  place(.48,surface,-5.932,0,.098,0,()=>{
    ao(0,0,0,.757,.466)
    for(const s of corners){
      box(dark,0,.026,s*.165,.575,.052,.021)
      box(dark,s*.281,.026,0,.025,.052,.354)
      for(const f of corners) {
        box(brass,s*.273,.053,f*.166,.045,.004,.019)
        cyl(ink,s*.276,.055,f*.166,.003,.003,.002,6)
      }
    }
    box(wood,0,.026,-.049,.552,.052,.017)
    for(let i=0;i<13;i++){
      const x=(i-6)*.041
      rod(rope,[x,.026,-.167],[x,.026,.165],.0036,.0036,6)
      const near=Math.floor(rand()*5),far=Math.floor(rand()*2)
      for(let j=0;j<7;j++){
        const z=j<2?(j>=2-far?-.073-(1-j)*.025:-.14+j*.025):(j-2<near?-.023+(j-2)*.026:.14-(6-j)*.026)
        orb(i===6||i===2||i===10?red:edge,x,.026,z,.0175,.0175,.012,8)
      }
    }
  })
  const paper=mat(0xfff3de,.85,0,{map:paint(896,688,(c,w,h)=>{
    const tone=c.createLinearGradient(0,0,w,0)
    tone.addColorStop(0,'#d7b880'); tone.addColorStop(.4,'#f3dfb4');tone.addColorStop(.5,'#9e784d')
    tone.addColorStop(.58,'#f8e2b9'); tone.addColorStop(1,'#dfbf8f')
    c.fillStyle=tone;c.fillRect(0,0,w,h)
    c.strokeStyle='#aa463c';c.lineWidth=3
    const entries=['午市','女兒紅十文','梅子酒五文','桂花酒八文','陽春麵四文','小籠包六文','龍井茶三文','早市','陽春麵四文','白米飯二文','桂花酒八文','竹葉青六文','龍井茶三文','掌櫃']
    for(let j=0;j<2;j++){
      const left=39+j*454
      c.strokeRect(left,53,364,577)
      for(let i=0;i<7;i++){
        c.strokeRect(left+i*52,53,52,577)
        c.font='38px '+font;c.textAlign='center';c.fillStyle='#201c17'
        ;[...entries[(1-j)*7+6-i]].forEach((a,k)=>c.fillText(a,left+26+i*52+rand()*3,(i===6?97:154)+k*52))
      }
    }
    c.lineWidth=7;c.strokeRect(117,479,115,115);c.fillStyle='#ae3521';c.font='bold 95px '+font;c.fillText('訖',174,573)
    flecks(c,w,h,49000)
  })})
  function book(x,z,dy,rot){
    place(x,surface+dy,z,0,rot,0,()=>{
      box(indigo,0,.018,0,.234,.036,.35)
      box(ivory,.009,.018,0,.223,.026,.341)
      box(ivory,.073,.037,-.085,.045,.003,.134)
      for(let i=0;i<5;i++) box(rope,-.102,.02,-.14+i*.07,.037,.038,.004)
      rod(rope,[-.091,.039,-.14],[-.091,.039,.14],.002)
    })
  }
  ao(-1.187,surface,-6.114,.417,.483)
  book(-1.176,-6.121,0,.083);book(-1.187,-6.13,.037,-.053);book(-1.178,-6.094,.074,.152)
  place(-.163,surface,-5.952,0,-.113,0,()=>{
    ao(0,0,0,.808,.522)
    box(indigo,0,.006,0,.599,.012,.464)
    box(ivory,0,.02,0,.581,.02,.446)
    const fold=new T.PlaneGeometry(.583,.448,32,1)
    const pts=fold.attributes.position
    for(let i=0;i<pts.count;i++) pts.setZ(i,.004+.012*Math.sin(Math.abs(pts.getX(i))*pi/.293))
    fold.computeVertexNormals()
    add(paper,fold,0,.029,0,-facing)
    box(silk,.013,.025,.26,.021,.004,.087)
  })
  place(-.794,surface,-6.146,0,0,0,()=>{
    ao(0,0,0,.299,.239)
    lathe(wood,0,0,0,[[.084,0],[.085,.018],[.077,.028],[.092,.206],[.094,.225],[.083,.225],[.078,.038]],18)
    for(const y of [.033,.043,.204,.218]) ring(brass,0,y,0,y<.05?.079:.094,.003,facing,16)
    for(let i=0;i<7;i++){
      const a=i*tau/7,k=.32+rand()*.13
      place(.041*Math.cos(a),.021,.041*Math.sin(a),.151*Math.sin(a),0,-.156*Math.cos(a),()=>{
        cyl(i%2?edge:rope,0,k/2,0,.006,.006,k,8)
        cyl(ink,0,k,0,.008,.008,.029,8)
        cyl(ivory,0,k+.035,0,.0005,.01,.044,9)
      })
    }
  })
  ao(-.728,surface,-5.843,.34,.222)
  ao(-.945,surface,-5.832,.146,.147)
  orb(ink,-.733,surface+.022,-5.839,.128,.026,.075,16)
  orb(blue,-.71,surface+.045,-5.839,.06,.004,.036,12)
  box(red,-.941,surface+.052,-5.832,.067,.102,.067)
  box(brass,-.941,surface+.015,-5.832,.068,.014,.068)
  orb(jade,-.941,surface+.115,-5.832,.041,.024,.031,9)
  ao(.371,surface,-6.243,.222,.22)
  cyl(vase,.371,surface+.017,-6.243,.069,.069,.034,16)
  cyl(red,.371,surface+.035,-6.243,.059,.059,.005,16)

  for(const [a,geos] of batches){
    const geo=mergeGeometries(geos,false)
    geo.computeBoundingSphere()
    const mesh=new T.Mesh(geo,a)
    mesh.castShadow=mesh.receiveShadow=a!==contact
    bar.add(mesh)
    for(const g of geos)g.dispose()
  }
  batches.clear()
  function update(timeSeconds,daylight){
    screen.emissiveIntensity=.28+.32*(1-daylight)
    haloMat.opacity=.72-.27*daylight
    wax.emissiveIntensity=.105+.12*(1-daylight)
    for(let i=0;i<flames.length;i++){
      const [flame,halo]=flames[i]
      const t=timeSeconds+i*5
      const flicker=.96+.091*Math.sin(t*7)+.066*Math.sin(t*19)
      flame.scale.set(.013,.036*flicker,.013)
      flame.rotation.z=.091*Math.sin(t*12)+.086*Math.sin(t*3)
      halo.scale.setScalar(.42*flicker)
    }
  }
  update(0,1)
  return update
}
