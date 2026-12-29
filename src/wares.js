// Original shop stock. Shared cloth, tea labels, medicine inscriptions and book
// covers occupy one atlas. Every vessel, folded edge and wrapper sits in room space.
export function wares(T,m,kit){
  const {box,put,at,cylinder,rod,curve,panel,mark,print,texts,ceramic}=kit
  const {PI:pi,sin,cos}=Math,tau=2*pi,half=pi/2,signs=[-1,1]
  const gold=m.brass,wood=m.wood,dark=m.dark,red=0x982716,bone=0xf2dfb6,ink=0x231a16
  const font='"STKaiti","Kaiti SC",KaiTi,"Noto Serif CJK SC","Songti SC",serif'
  let seed=23104
  const random=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
  const el=document.createElement('canvas');el.width=el.height=2048
  const c=el.getContext('2d')
  function area(x,y,w,h,base,fn){
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
    c.fillStyle=base;c.fillRect(0,0,w,h)
    c.textAlign='center';c.textBaseline='middle'
    fn()
    for(let i=0;i<w*h*.062;i++){
      c.fillStyle=random()<.5?'#fff5d423':'#17060019'
      c.fillRect(random()*w,random()*h,1+random()*2,random()*2)
    }
    c.restore()
  }
  function bloom(x,y,r,petal,inner){
    c.save();c.translate(x,y);c.rotate(random()*tau)
    for(let k=0;k<3;k++){
      const n=[9,8,6][k]
      for(let j=0;j<n;j++){
        c.rotate(tau/n)
        const grad=c.createLinearGradient(0,0,0,-r)
        grad.addColorStop(0,inner);grad.addColorStop(.6,petal);grad.addColorStop(1,'#ffdfa6')
        c.fillStyle=grad
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.34,-r*.23,-r*.57,-r*.968,-r*.18,-r*.917)
        c.quadraticCurveTo(0,-r*1.16,r*.162,-r*.913);c.bezierCurveTo(r*.44,-r*.875,r*.411,-r*.409,0,0);c.fill()
        c.strokeStyle=inner;c.lineWidth=.85;c.stroke()
        c.lineWidth=.64;c.strokeStyle='#ffdac18c'
        for(let a=-3;a<=3;a++){
          c.beginPath();c.moveTo(0,-r*.05);c.quadraticCurveTo(a*r*.079,-r*.544,a*r*.063,-r*.876);c.stroke()
        }
      }
      r*=.671;c.rotate(.36)
    }
    for(let j=0;j<16;j++){
      c.fillStyle=j%2?'#ffda67':'#a66a1d';c.beginPath()
      c.arc((random()-.5)*r,(random()-.5)*r,r*.095,0,tau);c.fill()
    }
    c.restore()
  }
  const silkColors=['#123b42','#92272a','#243551','#754661']
  for(let j=0;j<4;j++)area(j*512,0,512,512,silkColors[j],()=>{
    const flower=['#e84067','#ffb365','#e3e5dc','#f7b2bd'][j],shadow=['#751641','#923119','#386499','#952451'][j]
    for(let n=-1;n<=2;n++)for(let i=-1;i<=2;i++){
      const x=97+i*257+(n%2)*122,y=115+n*257
      c.save();c.translate(x,y)
      for(let k=0;k<5;k++){
        c.rotate(tau/5)
        c.strokeStyle='#d6b65f';c.lineWidth=1.8;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(22,-92,86,-84,68,-143);c.stroke()
        for(const s of signs){
          c.save();c.translate(39,-74);c.scale(s,1);c.rotate(.49)
          const g=c.createLinearGradient(0,0,36,-36)
          g.addColorStop(0,'#163d36');g.addColorStop(.51,j===2?'#4ea7b2':'#5c9c65');g.addColorStop(1,'#a6b95d')
          c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(4,-40,44,-39,59,-40);c.quadraticCurveTo(56,-5,0,0);c.fill()
          c.lineWidth=1;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(20,-12,56,-39);c.stroke();c.restore()
        }
      }
      c.restore()
      bloom(x,y,j===2?54:84,flower,shadow);bloom(x+87,y+75,27,flower,shadow)
    }
    for(let i=0;i<512;i+=2){c.fillStyle='#ffe1bb20';c.fillRect(0,i,512,1);c.fillStyle='#16081618';c.fillRect(i,0,1,512)}
    c.strokeStyle='#e4b764';c.lineWidth=4;c.strokeRect(7,7,498,498)
    c.lineWidth=1.75;c.strokeRect(16,16,480,480)
  })
  for(let j=0;j<4;j++)area(j*512,512,512,512,['#eae0c1','#f4dab0','#c58450','#eee4cb'][j],()=>{
    const tint=['#813212','#19464a','#602317','#2d4e36'][j]
    c.translate(256,256)
    for(let a=0;a<84;a++){
      c.rotate(tau/84)
      c.fillStyle=a%3?'#46190816':'#fff5c72d'
      c.beginPath();c.moveTo(0,-234);c.lineTo(13,-256);c.lineTo(2,-46-random()*120);c.fill()
    }
    c.strokeStyle=tint
    for(const r of [183,195,224,239]){c.lineWidth=r===224?6:2;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
    for(let i=0;i<32;i++){
      c.rotate(tau/32);c.fillStyle=tint;c.beginPath();c.ellipse(0,-209,10,5,.53,0,tau);c.fill()
    }
    c.font='bold 92px '+font;c.fillText('普洱',0,-20)
    c.font='39px '+font;c.fillText(['七 子 饼 茶','云 南 圆 茶','陈 年 饼 茶','古 树 圆 茶'][j],0,76)
    c.font='38px '+font;c.fillText('春 和 茶 庄',0,-119)
    c.fillStyle='#ad2615';c.fillRect(-23,114,46,46);c.fillStyle='#f7ddab';c.font='34px '+font;c.fillText('茶',0,136)
  })
  const labels=['龙井','碧螺春','白牡丹','铁观音','大红袍','祁红','普洱','茉莉']
  for(let i=0;i<8;i++){
    area(i*256,1024,256,256,['#345444','#a54529','#e0ae64','#243d47'][i%4],()=>{
      c.strokeStyle='#f1d29a';c.lineWidth=5;c.strokeRect(10,10,236,236)
      c.fillStyle='#eedcb3';c.fillRect(22,22,212,212)
      c.fillStyle='#6f7863';c.beginPath();c.moveTo(21,234)
      for(let x=22;x<=234;x++)c.lineTo(x,196+14*sin(x*.061)+9*sin(x*.142)+random()*4)
      c.lineTo(234,234);c.fill()
      c.fillStyle='#1c2c28';c.font='bold 66px '+font;c.fillText(labels[i],128,125,188)
      c.fillStyle='#942d19';c.font='32px '+font;c.fillText('春和茶庄',128,55)
      c.fillStyle='#a9261b';c.fillRect(181,181,34,35);c.fillStyle='#fff1cc';c.font='27px '+font;c.fillText('和',198,198)
    })
    area(i*256,1280,256,256,['#1e354c','#334748','#784230','#2d4656'][i%4],()=>{
      for(let j=0;j<82;j++){c.fillStyle='#fcf0df0c';c.fillRect(0,random()*256,256,random()*2)}
      c.fillStyle='#efdead';c.fillRect(173,17,54,186)
      c.strokeStyle='#664731';c.lineWidth=1;c.strokeRect(177,21,46,178)
      c.font='bold 32px '+font;c.fillStyle='#272016'
      const title=texts[48+i]
      ;[...title].forEach((v,j)=>c.fillText(v,200,43+j*32))
      c.fillStyle='#a12f19';c.fillRect(190,168,21,21)
      c.fillStyle='#f5ddb0';c.font='17px '+font;c.fillText('藏',200,178)
    })
  }
  for(let i=0;i<32;i++)area(i%8*256,1536+Math.floor(i/8)*128,256,128,'#3c1812',()=>{
    for(let j=0;j<94;j++){
      c.fillStyle=random()>.45?'#14070122':'#d89c651d'
      c.fillRect(random()*126,random()*128,random()*186,1+random()*2)
    }
    c.fillStyle='#f4dda1';c.font='bold 49px '+font
    for(const s of signs){
      const t=texts[(i+(s===1?7:0))%32]
      ;[...t].forEach((v,j)=>c.fillText(v,128+s*77,39+52*j))
    }
  })
  const atlas=new T.CanvasTexture(el);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=6
  const richly=new T.MeshStandardMaterial({map:atlas,emissiveMap:atlas,emissive:0xffe8c1,emissiveIntensity:.183,roughness:.574})
  const satin=new T.MeshStandardMaterial({map:atlas,emissiveMap:atlas,emissive:0xffd6aa,emissiveIntensity:.175,roughness:.32,metalness:.075,side:T.DoubleSide,bumpMap:atlas,bumpScale:.00031})
  function map(g,n){
    const uv=g.attributes.uv
    const w=n<8?512:256,h=n<24?w:128
    const l=n%(2048/w)*w,top=n<8?Math.floor(n/4)*512:n<24?1024+Math.floor((n-8)/8)*256:1536+Math.floor((n-24)/8)*128
    for(let i=0;i<uv.count;i++)uv.setXY(i,(l+3+uv.getX(i)*(w-6))/2048,1-(top+3+(1-uv.getY(i))*(h-6))/2048)
    return g
  }
  const art=(i,x,y,z,w,h,rx=0,ry=0)=>put(i<4?satin:richly,map(new T.PlaneGeometry(w,h),i),x,y,z,rx,ry)
  const oval=(a,x,y,z,w,h,d,r=0,n=8)=>put(a,new T.SphereGeometry(1,n,Math.max(4,n>>1)).scale(w,h,d),x,y,z,0,r)
  const hoop=(a,x,y,z,r,t,n=20)=>put(a,new T.TorusGeometry(r,t,5,n),x,y,z,half)
  const turn=(a,x,y,z,p,n=18)=>put(a,new T.LatheGeometry(p.map(([r,y])=>new T.Vector2(r,y)),n),x,y,z)
  const ao=new T.MeshBasicMaterial({color:0x1a0e05,map:m.halo,transparent:true,opacity:.82,depthWrite:false})
  const shade=(x,y,z,w,d=w)=>put(ao,new T.PlaneGeometry(w,d),x,y+.0015,z,-half)
  function cake(x,y,z,i){
    const h=.034
    cylinder(i%2?0xe8d7b2:0xcbac77,x,y+h/2,z,.117,h,24,.114)
    put(richly,map(new T.CircleGeometry(.114,26),4+i%4),x,y+h+.001,z,-half)
    hoop(0xbfa278,x,y+.029,z,.1145,.0021,22)
  }
  function teaCakes(i){
    for(const s of signs){
      const x=.264*s
      shade(x,0,0,.384)
      for(let k=0;k<4+((i+(s>0?1:0))%3);k++)cake(x+(random()-.5)*.013,.035*k,(random()-.5)*.013,i+(s>0?1:0))
    }
    put(0xefdfbd,new T.CylinderGeometry(.118,.117,.04,28),0,.134,.034,half-.134)
    put(richly,map(new T.CircleGeometry(.117,32),4+i%4),0,.137,.055, -.134)
    for(const s of signs)box(wood,s*.056,.034,.057,.021,.068,.099)
  }
  function pouch(x,y,z,i,h=.22,herbs=false){
    at(x,y,z,(random()-.5)*.17,()=>{
      const tone=[0xdeb779,0xc99759,0xd29a62,0xdec69b][i%4]
      box(tone,0,h*.43,0,.18,h*.86,.126)
      for(const s of signs)box(tone,0,h*.878,s*.029,.181,.049,.078,s*.34)
      box(tone,0,h-.008,0,.178,.027,.02)
      box(0x8b5b31,0,h*.348,0,.184,.007,.13)
      box(0x8b5b31,0,h*.469,0,.008,h*.976,.131)
      for(const s of signs)rod(0xa88148,[s*.09,.015,.065],[s*.045,.055,.065],.0023)
      if(herbs)panel(i%32,0,h*.554,.067,.108,.066)
      else art(8+i%8,0,h*.52,.067,.105,.117)
      shade(0,0,0,.312,.222)
    })
  }
  function caddy(x,y,z,i,herbs=false){
    if(i%5===2){pouch(x,y,z,i,.22+random()*.047,herbs);return}
    const r=.075+.016*random(),h=.189+.066*random()
    const a=ceramic((herbs?[0x321914,0x715033,0x512619]:[0x1b4644,0x89211b,0x26543c,0x582617])[i%(herbs?3:4)])
    at(x,y,z,(random()-.5)*.269,()=>{
      const neck=herbs?.742:.953
      turn(a,0,0,0,[[r*.839,0],[r*.897,.009],[r,.019],[r,h*.781],[r*.976,h*.859],[r*neck,h*.926],[r*neck,h]],14)
      cylinder(herbs?wood:gold,0,h,0,r*neck+.004,.019,16)
      cylinder(herbs?red:a,0,h+.014,0,r*neck,.011,16,r*.626)
      if(herbs)oval(gold,0,h+.029,0,.018,.014,.018)
      else hoop(gold,0,.021,0,r,.0023,14)
      const label=new T.PlaneGeometry(herbs?.119:.123,herbs?.063:.126,7,1)
      const p=label.attributes.position
      for(let j=0;j<p.count;j++){
        const q=p.getX(j)/r
        p.setX(j,(r+.002)*sin(q));p.setZ(j,(r+.002)*cos(q))
      }
      label.computeVertexNormals()
      put(herbs?print:richly,herbs?mark(label,i%32):map(label,8+i%8),0,h*.478,0)
      shade(0,0,0,r*3.61)
    })
  }
  function teaExtra(){
    at(-1.295,.998,-4.102,-.119,()=>teaCakes(0))
    for(const s of signs){
      const x=.034+s*.108
      turn(wood,x,.996,-4.055,[[.07,0],[.094,.046],[.092,.064],[.082,.064],[.071,.03],[0,.03]],20)
      cylinder(s<0?0x2c3413:0x4a2813,x,1.042,-4.055,.081,.012,19)
      for(let i=0;i<71;i++){
        const a=tau*random(),t=.068*Math.sqrt(random())
        oval([0x29451b,0x50561b,0x4b5d2a,0x2d2c11,0x633015,0x422011][(s<0?0:3)+i%3],x+t*sin(a),1.069-t*.24,-4.055+t*cos(a),.0031,.004,.014,random()*pi,6)
      }
      panel(s<0?32:36,x,1.018,-3.934,.133,.055,-.51)
    }
    at(1.392,.672,-1.841,.176,()=>{
      tray(0,0,0,.435,.184)
      for(let i=-1;i<=1;i++){
        const x=.135*i
        const glaze=ceramic([0xd9e1d9,0xe2d7bd,0x9ec4b8][i+1])
        cylinder(glaze,x,.04,0,.063,.009,14)
        turn(glaze,x,.044,0,[[.032,0],[.033,.007],[.052,.042],[.063,.068],[.052,.07],[.041,.081],[0,.086]],19)
        hoop(ceramic(0x17457e),x,.111,0,.061,.0024,18)
        oval(gold,x,.134,0,.012,.012,.012)
      }
    })
    at(1.396,.672,-.984,-half,()=>{
      const x=.012
      turn(ceramic(0x653022),x,0,0,[[.045,0],[.061,.019],[.058,.158],[.063,.169],[.056,.169],[.051,.11]],18)
      for(let i=-3;i<=3;i++){
        const r=.04*random()
        rod(i%2?wood:0xbf8148,[x+.008*i,.11,r-.024],[x+.022*i,.236+random()*.066,r*1.5-.033],.006)
      }
      hoop(gold,0,.148,0,.059,.002)
    })
  }
  function tray(x,y,z,w,d){
    box(wood,x,y+.012,z,w,.023,d)
    for(const s of signs){
      box(dark,x+s*(w/2-.008),y+.036,z,.016,.057,d)
      box(dark,x,y+.036,z+s*(d/2-.008),w-.027,.057,.016)
    }
    shade(x,y,z,w*1.34,d*1.36)
  }
  function medicineDrawer(x,y,z,w,i){
    const depth=i===40?.08:i===55?.061:.004*random()
    box(wood,x,y,z+depth*.5,w-.018,.194,.07+depth)
    box(dark,x,y,z+.04+depth,w-.028,.185,.02)
    art(24+i%32,x,y,z+.054+depth,w-.045,.161)
    put(gold,new T.CylinderGeometry(.029,.029,.02,10),x,y+.013,z+.065+depth,half)
    put(gold,new T.TorusGeometry(.026,.004,4,10),x,y-.013,z+.085+depth)
  }
  function herbTray(j,z){
    at(1.421,.818,z,-half,()=>{
      const y=.121
      turn(0xa96a35,0,0,0,[[.156,0],[.18,.117],[.177,.131],[.163,.128],[.154,.067],[0,.067]],23)
      for(const t of [.021,.047,.092,.118])hoop(t===.118?0xe7be73:0x80401a,0,t,0,.155+.2*t,.004,24)
      cylinder([0x751916,0xa55c26,0x763422,0x304521][j],0,.099,0,.16,.026,22)
      for(let k=0;k<9;k++)box(0xd7a24c,.168*sin(k*tau/9),.078,.168*cos(k*tau/9),.013,.083,.009,0,k*tau/9)
      const num=[184,78,68,136][j]
      for(let i=0;i<num;i++){
        const a=i*2.401,r=.14*Math.sqrt(i/num),x=r*cos(a),z=r*sin(a),h=y+.033-r*.244+random()*.015
        if(j===0)oval([0xb51c0e,0x9a270e,0xe44613][i%3],x,h,z,.007,.008,.017,random()*pi,6)
        if(j===1)rod(i%2?0x895327:0xb65021,[x-.023*cos(a),h,z-.034*sin(a)],[x+.023*cos(a),h+.007*random(),z+.034*sin(a)],.008,5)
        if(j===2){
          cylinder(0x8f3524,x,h,z,.021,.007,9)
          cylinder(0xf0c080,x,h+.004,z,.017,.002,10)
          oval(0x8b4d2d,x,h+.005,z,.004,.0015,.006,a,6)
        }
        if(j===3)oval([0x728239,0x384922,0x536231][i%3],x,h,z,.01,.0045,.023,random()*pi,6)
      }
      box(wood,0,.086,.189,.206,.089,.016)
      panel([27,9,7,10][j],0,.086,.198,.191,.081)
      shade(0,0,0,.44,.438)
    })
  }
  function herbsExtra(){
    at(-1.417,.996,-4.032,.049,()=>{
      tray(0,0,0,.493,.407)
      for(let i=0;i<46;i++){
        const x=random()*.294-.147,z=random()*.251-.126,h=.046+i*.00142
        const a=random()*pi
        rod([0xcea260,0xb18253,0xe7cb89][i%3],[x-.058*cos(a),h,z-.041*sin(a)],[x+.058*cos(a),h+.011,z+.041*sin(a)],.013,7,.007)
      }
      panel(2,0,.061,.213,.149,.062)
    })
    at(-.093,.996,-4.023,.052,()=>{
      for(let i=0;i<3;i++){
        at((random()-.5)*.031,.046*i,0,(random()-.5)*.28,()=>{
          box(0xd9b076,0,.022,0,.237,.043,.235)
          box(0x6d4723,0,.026,0,.007,.046,.237)
          box(0x6d4723,0,.026,0,.242,.046,.006)
          panel(7+i,0,.05,0,.129,.073,-half)
        })
      }
    })
    for(const s of signs)for(let i=0;i<16;i++){
      const a=tau*random(),r=.097*random()
      oval(s<0?0x998251:0x813f19,-.62+s*.351+r*cos(a),1.344+.019-r*.146,-4.173+r*sin(a),.018,.01,.009,a,6)
    }
  }
  function bolt(x,y,z,id){
    const r=.064+random()*.008,length=.281+random()*.058
    at(x,y,z+(random()-.5)*.047,(random()-.5)*.055,()=>{
      const g=new T.CylinderGeometry(r,r,length,14,1,true).rotateX(half)
      put(satin,map(g,id%4),0,0,0)
      const face=length/2+.001
      put(satin,map(new T.CircleGeometry(r,15),id%4),0,0,face)
      rod(0xb98041,[0,0,face],[0,0,face+.019],.019,10)
      for(const k of [.41,.6,.79,.935])put(k===.935?0xdca764:0x874f30,new T.TorusGeometry(r*k,.0016,3,16),0,0,face+.002)
      if(id%3===0)put(bone,new T.CylinderGeometry(r+.002,r+.002,.038,15,1,true),0,0,.051,half)
    })
  }
  function silkPanel(i,h,z){
    const w=.391
    const g=new T.PlaneGeometry(w,h,16,12)
    const p=g.attributes.position
    for(let j=0;j<p.count;j++){
      const t=p.getX(j)/w,a=(h*.5-p.getY(j))/h
      const fold=(.015+.012*a)*sin(13*t+.81+sin(a*pi)*.57)+.007*sin(27*t+a*1.56)
      p.setZ(j,fold+.019*a)
      p.setY(j,p.getY(j)+a*(.009*cos(t*11)+.012*t))
    }
    g.computeVertexNormals()
    put(satin,map(g,i%4),1.864,2.402-h*.5,z,0,-half)
    for(let k=-8;k<=8;k++){
      const x=1.843-.027*sin(k*13/18+.81)
      rod(k%2?0xc9a45a:0xded1ae,[x,2.4-h,z+.021*k],[x,2.349-h-random()*.023,z+.021*k],.0027,4)
    }
  }
  function folded(i){
    const x=i*.434
    for(let j=0;j<3+(i===-1||i===2?1:0);j++){
      const id=(i+4+j)%4,y=.997+.072*j
      at(x+random()*.016,y,-4.093+random()*.034,(random()-.5)*.092,()=>{
        const g=new T.PlaneGeometry(.393,.311,10,10),p=g.attributes.position
        for(let k=0;k<p.count;k++)p.setZ(k,.006*cos(p.getX(k)*32+p.getY(k)*11)+.006*sin(p.getY(k)*27))
        g.computeVertexNormals();put(satin,map(g,id),0,.069,0,-half)
        put(satin,map(new T.BoxGeometry(.39,.061,.306),id),0,.031,0)
        for(let f=0;f<3;f++){
          const edge=map(new T.CylinderGeometry(.011,.011,.391,8,1,true),id)
          put(satin,edge,0,.011+f*.021,.152,0,0,half)
        }
        if((i+j)%2===0){
          box(bone,.111,.04,0,.046,.081,.343)
          box(red,.111,.082,0,.036,.003,.038,0,-pi/4)
        }
      })
    }
    shade(x,.995,-4.08,.543,.493)
  }
  function silkExtra(){
    at(1.411,.823,-1.113,-half,()=>{
      oval(0xa12434,.081,.044,.043,.111,.044,.092,0,16)
      for(let i=0;i<13;i++){
        const x=.081+random()*.114-.057,z=random()*.102-.008,y=.128+random()*.043
        rod(gold,[x,.048,z],[x+.018,y,z],.0016,5)
        oval(i%2?ceramic(0x90c9b1):bone,x+.018,y,z,.005,.005,.005)
      }
      for(const s of signs){
        hoop(gold,-.101,.02,-.082+s*.036,.035,.005,18)
        rod(gold,[-.074,.019,-.072+s*.031],[.132,.015,-.104-s*.014],.009,8,.002)
      }
      for(let j=0;j<3;j++)curve([red,0xd59924,0x27887b][j],[[0,.091,.067],[-.156,.03,.052],[-.19,.012,.176],[-.096,.019,.29],[.041,.014,.291+j*.026]],.00176,19)
    })
    for(let k=0;k<4;k++)for(let n=0;n<14;n++){
      const x=1.211+k%2*.174,z=-2.295-Math.floor(k/2)*.171
      hoop([0x407969,0xdc4d3d,0x5e90aa,0x9a4546][k],x,.852+n*.01,z,.06,.003,12)
    }
  }
  function bookpile(x,y,z,idx,count){
    let height=0
    shade(x,y,z,.458,.346)
    for(let i=0;i<count;i++){
      const w=.286+random()*.033,d=.196+random()*.046,h=.033+random()*.019
      const id=(idx+i)%8,col=[0x1e354c,0x334748,0x784230,0x2d4656][id%4]
      at(x+(random()-.5)*.028,y+height,z+(random()-.5)*.011,(random()-.5)*.124,()=>{
        const edge=w*.5
        box(col,0,.003,0,w,.006,d)
        box([0xe6cea0,0xe5c598,0xc2a076][i%3],0,h*.5,0,w-.008,h-.009,d-.005)
        for(let j=1;j<4;j++)box(0xa27d50,0,h*j*.25,d*.5-.002,w-.014,.00098,.0018)
        box(col,0,h-.003,0,w,.006,d)
        box(col,-edge+.005,h/2,0,.011,h,d)
        art(16+id,0,h+.0009,0,w-.001,d-.001,-half)
        for(let k=-1.5;k<2;k++) {
          const t=k*d*.254
          box(bone,-edge-.001,h/2,t,.003,h+.002,.003)
          if(i===count-1)box(bone,-edge+.012,h+.002,t,.026,.003,.003)
        }
        if(i===count-1)box(bone,-edge+.024,h+.002,0,.003,.003,d*.762)
      })
      height+=h+.0005
    }
  }
  function bookExtra(){
    function scrolls(x,y,z,a){
      at(x,y,z,a,()=>{
        shade(0,0,0,.476,.281)
        for(let i=0;i<6;i++){
          const u=(i<3?i-1:i<5?i-3.5:0)*.079,h=.041+(i<3?0:i<5?.068:.136)
          const w=.175+random()*.032
          const body=[0xeac999,0xc7ad71,0xede4c5,0x274449,0xdcb27e,0x35526c][i]
          rod(body,[-w,h,u],[w,h,u],.039,14)
          for(const s of signs){
            rod(bone,[s*w,h,u],[s*(w+.002),h,u],.035,14)
            rod(dark,[s*w,h,u],[s*(w+.023),h,u],.011,10)
            rod(i%2?red:0x6c3824,[s*.073,h,u],[s*.082,h,u],.041,14)
            put(0xb2905c,new T.TorusGeometry(.024,.00145,4,14),s*(w+.0025),h,u,0,half)
          }
        }
      })
    }
    scrolls(.981,.994,-4.104,-.197)
    scrolls(1.407,.821,-2.396,.05)
    at(1.409,.82,-1.012,-half,()=>{
      tray(0,0,0,.251,.474)
      for(let j=0;j<8;j++){
        const x=(random()-.5)*.042
        box(j%2?0xf8e8c3:0xd7bc95,x,.032+j*.01,.016,.146,.009,.336,0,(random()-.5)*.129)
      }
      panel(92,.004,.119,0,.163,.324,-half)
      rod(red,[.07,.129,.093],[-.09,.131,.049],.008)
    })
    // A bundle of unmounted paper leans in a glazed brush crock.
    at(-1.449,.995,-4.296,.082,()=>{
      const glaze=ceramic(0x527875)
      turn(glaze,0,0,0,[[.084,0],[.093,.022],[.097,.169],[.102,.182],[.088,.182],[.082,.115]],18)
      hoop(gold,0,.165,0,.096,.003)
      for(let i=0;i<5;i++){
        const a=i*tau/5,x=.091*cos(a),z=.09*sin(a),h=.329+.142*random()
        rod([bone,0xdfbb85,0xf2e3c9][i%3],[x*.431,.086,z*.431],[x,h,z],.026,14)
        cylinder(0x856238,x,h+.0005,z,.013,.002,11)
        hoop(0xdaa45d,x,h,z,.017,.0016,14)
      }
    })
  }
  function spray(z,j){
    for(let i=0;i<40;i++){
      const a=i*2.401,r=.086*Math.sqrt(random())
      const y=2.228-i*.009,x=1.802+r*sin(a),t=z+r*cos(a)
      const leaf=new T.SphereGeometry(1,5,3).scale(.017,.088*random()+.043,.033)
      put([0x837430,0x7a8036,0x43562b,0x33491e,0x9c9240][(j+i)%5],leaf,x,y,t,sin(a)*.589,a,.192+random()*.431)
    }
    for(let k=-1;k<2;k++)hoop(k?0xc59949:0x7a3618,1.856,2.275+k*.014,z,.056,.006,12)
  }
  function embroidery(center,rot){
    put(satin,map(new T.CircleGeometry(.351,40),0),...center,0,rot)
    at(...center,rot,()=>{
      rod(gold,[.041,.114,.001],[.083,.171,.034],.002)
      curve(0xd17f4c,[[.083,.171,.034],[.107,.218,.071],[.186,.112,.07],[.187,-.312,.113],[.234,-.452,.159]],.002,16)
    })
  }
  return {spray,embroidery,caddy,teaCakes,teaExtra,medicineDrawer,herbTray,herbsExtra,bolt,silkPanel,folded,silkExtra,bookpile,bookExtra}
}
