// Cooked at cart scale, in local metres. Each cart has its own opaque food
// batches so detail on the other bank can be culled with the camera frustum.
import * as T from 'three'
import {paint} from './materials.js'
import {price} from './neighbours.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export function kitchen(scene,m,stalls){
  let seed=7351
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  const {cos,sin,PI:pi,sqrt}=Math,tau=2*pi,half=pi/2,both=[-1,1]
  const atlas=paint(1024,1024,c=>{
    for(let t=0;t<16;t++){
      c.save();c.translate(t%4*256,Math.floor(t/4)*256)
      c.beginPath();c.rect(0,0,256,256);c.clip()
      c.fillStyle=['#fff','#ffdda7','#ffedcf','#fff','#c77d3f','#bd1608','#e8a05a','#fff7df','#fffbee','#96371a'][t]||'#ebca89'
      c.fillRect(0,0,256,256)
      if(t>0&&t<6){
        for(let n=0;n<1400;n++){
          const x=rand()*256,y=rand()*256,r=.65+rand()**4*25
          const g=c.createRadialGradient(x,y,0,x,y,r)
          g.addColorStop(0,(rand()<.49?'#481709':'#fff6d1')+(t===1||t===4?'6e':'28'));g.addColorStop(1,'#0000')
          c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
        }
      }
      if(t===6)for(let j=0;j<260;j++){
        c.fillStyle=rand()<.5?'#ffe69041':'#3518072f'
        c.fillRect(rand()*320-150,rand()*256,rand()*290,rand()*2)
      }
      if(t===7||t===9){
        c.strokeStyle=t===7?'#163e82':'#ffeab1';c.lineWidth=t===7?5:3
        for(const y of [8,15,239,248]){c.beginPath();c.moveTo(0,y);c.lineTo(256,y);c.stroke()}
        for(let k=0;k<8;k++){
          c.save();c.translate(16+32*k,127);c.scale(.53,2.4)
          for(let j=0;j<6;j++){
            c.rotate(pi/3);c.beginPath();c.ellipse(0,15,6,13,0,0,tau);c.stroke()
          }
          c.restore()
        }
      }
      if(t>9){
        const i=t-10
        c.fillStyle='#fff0c9';c.fillRect(12,12,232,232)
        c.strokeStyle='#8f311c';c.lineWidth=4;c.strokeRect(19,19,218,218)
        c.lineWidth=1.7;c.strokeRect(24,24,208,208)
        c.fillStyle='#382019';c.textAlign='center';c.textBaseline='middle'
        c.font='bold 61px Brush,STKaiti,KaiTi,serif'
        c.fillText(stalls[i][3],128,80,191)
        c.fillStyle='#941e11';c.font='bold 69px STKaiti,KaiTi,serif'
        c.fillText('〇一二三四五六七八九'[price[i]]+'文',128,172)
      }
      if(t)for(let n=0;n<5700;n++){
        c.fillStyle=rand()<.49?'#1a0a0522':'#fff6e431'
        c.fillRect(rand()*256,rand()*256,rand()*2,rand()*2)
      }
      c.restore()
    }
  })
  const mat=(roughness,bumpScale=0)=>new T.MeshStandardMaterial({vertexColors:true,map:atlas,roughness,bumpMap:bumpScale?atlas:null,bumpScale,emissiveMap:atlas,emissive:0xffba72,emissiveIntensity:.023})
  const dry=mat(.63,.00064),wet=mat(.209),sugar=mat(.084,.00012)
  const clear=new T.MeshStandardMaterial({color:0xffb749,opacity:.239,transparent:true,roughness:.103,depthWrite:false})
  const shade=new T.MeshBasicMaterial({map:m.halo,transparent:true,color:0x220e04,opacity:.96,depthWrite:false})
  const batches=new Map(),steam=[],bubbles=[]
  let transform=new T.Matrix4(),world
  const group=(x,y,z,a,fn)=>{
    const prev=transform
    transform=prev.clone().multiply(new T.Matrix4().makeRotationY(a).setPosition(x,y,z))
    fn();transform=prev
  }
  function put(a,g,x,y,z,rx=0,ry=0,rz=0){
    if(typeof a==='number')a=[dry,a]
    if(Array.isArray(a)){
      const [p,color,t=0]=a,uv=g.attributes.uv,u=new T.Color(color)
      const buf=new Float32Array(uv.count*3)
      for(let k=0;k<uv.count;k++){
        u.toArray(buf,k*3)
        uv.setXY(k,(t%4*256+4+uv.getX(k)*248)/1024,1-(Math.floor(t/4)*256+4+(1-uv.getY(k))*248)/1024)
      }
      g.setAttribute('color',new T.BufferAttribute(buf,3));a=p
    }
    if(!batches.has(a))batches.set(a,[])
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z).premultiply(transform))
    batches.get(a).push(g)
  }
  const sphere=(a,x,y,z,w,h=w,d=w,ang=0,n=7)=>put(a,new T.SphereGeometry(1,n,Math.max(4,n>>1)).scale(w,h,d),x,y,z,0,ang)
  const box=(a,x,y,z,w,h,d,...r)=>put(a,new T.BoxGeometry(w,h,d),x,y,z,...r)
  const ring=(a,x,y,z,r,w,n=20)=>put(a,new T.TorusGeometry(r,w,4,n),x,y,z,half)
  const tube=(a,x,y,z,r,h,n=18,b=r)=>put(a,new T.CylinderGeometry(r,b,h,n),x,y,z)
  const shell=(pairs,n)=>new T.LatheGeometry(pairs.map(p=>new T.Vector2(...p)),n)
  const turn=(a,x,y,z,p,n=22)=>put(a,shell(p,n),x,y,z)
  const cord=(a,p,r,n=14,m=5)=>put(a,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v))),n,r,m),0,0,0)
  function rod(a,p,q,r,n=7){
    const v=new T.Vector3(...p),u=new T.Vector3(...q),d=u.clone().sub(v)
    const g=new T.CylinderGeometry(r,r,d.length(),n)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()))
    put(a,g,...v.lerp(u,.5))
  }
  const shadow=(x,y,z,w,d=w)=>put(shade,new T.PlaneGeometry(w,d),x,y+.001,z,-half)
  const pos=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(transform).applyMatrix4(world)
  const vapor=(x,y,z,s=1)=>steam.push([pos(x,y,z),s])
  const cream=[dry,0xffffff,2],porcelain=[wet,0xffffff,8],blue=[wet,0x0e418a],bamboo=[dry,0xffffff,6]
  const glaze=[wet,0xffffff,7],ebony=0x462316,red=0x981813,gold=0xdca052,white=0xffffff
  const base=.931
  function bowl(x,z,r,h,y=base){
    const foot=Math.min(h*.229,.014)

    shadow(x,y,z,r*3.81)
    turn(porcelain,x,y,z,[[0,0],[r*.47,0],[r*.48,foot*.54],[r*.47,foot],[r*.75,h*.449],[r*.948,h*.8],[r,h],[r*.951,h],[r*.91,h*.821],[r*.643,h*.467],[0,h*.371]])
    put(glaze,new T.CylinderGeometry(r*.953,r*.762,h*.334,22,1,true),x,y+h*.621,z)
    ring(blue,x,y+h-.001,z,r*.985,.0025)
    ring(blue,x,y+foot*.65,z,r*.478,.002)
    ring(blue,x,y+h*.453,z,r*.756,.00147)
    ring(blue,x,y+h*.798,z,r*.949,.00139)
  }
  function bun(x,y,z,j){
    const g=shell([[.034,0],[.053,.006],[.062,.021],[.064,.038],[.061,.054],[.051,.068],[.038,.078],[.023,.086],[.015,.096],[.008,.094],[.004,.085]],42)
    const p=g.attributes.position
    for(let i=0;i<p.count;i++){
      const u=p.getX(i),v=p.getZ(i),h=p.getY(i),a=Math.atan2(u,v),l=Math.max(0,Math.min(1,(h-.032)/.046))
      const f=a*10+j*.634+l*2.58,s=1+l*(.13*sin(f)+.045*cos(f*2))+.029*sin(a*3+j)
      p.setXYZ(i,u*s,h+.0039*l*sin(f),v*s)
    }
    g.computeVertexNormals();put(cream,g,x,y,z)
    sphere(0xbc8141,x,y+.086,z,.008,.003,.008)
    shadow(x,y,z,.178)
  }
  function buns(){
    for(let j=0;j<3;j++){
      const x=-.806+.561*j,z=.354+(j===1?.104:0),n=[3,1,2][j]
      shadow(x,base,z,.821)
      for(let k=0;k<n;k++){
        const y=base+.108*k
        turn(bamboo,x,y,z,[[0,0],[.228,0],[.239,.009],[.239,.109],[.224,.109],[.221,.056],[0,.056]],30)
        for(const d of [.012,.026,.092])ring(d===.026?0xad692d:0xf5ca77,x,y+d,z,.239,.0046,27)
        for(let q=0;q<9;q++){
          const a=q*tau/9
          box(0xebac56,x+.24*sin(a),y+.057,z+.24*cos(a),.016,.083,.006,0,a)
          for(const h of [.038,.077])sphere(0x7e4724,x+.244*sin(a),y+h,z+.244*cos(a),.0038)
        }
      }
      const y=base+.108*n-.044
      for(let i=0;i<7;i++){
        const a=tau*i/6,u=x+(i===6?0:.141)*sin(a),v=z+(i===6?0:.141)*cos(a)
        sphere(i%2?0x82964b:0x9ba259,u,y-.003,v,.072,.005,.079,a,10)
        bun(u,y+.001,v,j+i)
      }
      vapor(x,y+.117,z,.9)
    }
  }
  function stove(i){
    const x=-.684,z=.355
    shadow(x,base,z,.721)
    turn(0x342a24,x,base,z,[[.286,0],[.263,.021],[.257,.166],[.284,.181],[.29,.193],[.231,.204],[0,.201]])
    for(let j=-4;j<=4;j++){
      const a=.224*j
      box(m.heat,x+sin(a)*.261,1.038,z+cos(a)*.261,.033,.071,.014,0,a)
    }
    ring(0x99633e,x,.965,z,.265,.011)
    turn([wet,0x342822],x,1.109,z,[[.105,.006],[.202,.023],[.274,.095],[.313,.17],[.317,.186],[.301,.186],[.263,.112],[.202,.038],[0,.021]],30)
    ring([wet,0x645451],x,1.294,z,.309,.007,30)
    for(const s of both)put(ebony,new T.TorusGeometry(.055,.013,6,14),x+s*.332,1.298,z)
    tube([wet,[0,0xc56a44,0,0x822b13,0,0xb64e0c][i],3],x,1.247,z,.29,.009,30)
    for(const s of both){
      for(let j=0;j<5;j++){
        const a=s*(j*.144+.844)
        sphere([wet,0x9a6439],x+.26*sin(a),1.031,z+.26*cos(a),.008)
      }
      ring([wet,0x70533a],x,1.035+s*.046,z,.266,.004)
    }
    for(let j=0;j<50;j++){
      const a=j*2.4,r=.268*sqrt(j/50)
      const u=x+r*sin(a),v=z+r*cos(a)
      if(i===1)sphere(j%3?cream:[wet,0x791723],u,1.251,v,.011,.008,.015,a)
      if(i===3)sphere(j%2?0x669328:0x22430d,u,1.253,v,.012,.003,.027,a)
      bubbles.push(pos(u,1.252,v))
    }
    if(i!==5){
      const a=[wet,0xb28d60]
      turn(a,x-.139,1.212,z+.105,[[0,0],[.036,0],[.074,.046],[.076,.059],[.07,.06],[.063,.042],[0,.012]],14)
      rod(a,[x-.131,1.26,z+.056],[x-.069,1.417,z-.21],.011)
      rod(ebony,[x-.069,1.417,z-.21],[x-.038,1.498,z-.349],.019)
    }
    vapor(x,1.295,z,1.29)
  }
  function congee(){
    for(let j=0;j<68;j++){
      const a=j*2.39,d=.121*sqrt(j/68)
      const col=j%6?[wet,j%3?0xffedc8:0xffd4b4]:[wet,0x78142a]
      sphere(col,d*cos(a),.108+.016*(1-d/.121),d*sin(a),j%6?.005:.011,.005,.012,a,6)
    }
    for(let j=0;j<15;j++){
      const a=j*2.4,r=.081*sqrt(j/15),h=.13-.132*r
      for(let k=0;k<4;k++){
        const q=k*half+a
        sphere(j%2?0xffc11e:0xf28a08,r*sin(a)+.005*sin(q),h,r*cos(a)+.005*cos(q),.003,.002,.005,q,5)
      }
    }
    for(let j=0;j<4;j++)sphere(j%2?0x629736:0x3e7920,.016*sin(j*half),.133,.016*cos(j*half),.009,.002,.021,j*half+.52)
  }
  function noodles(j){
    for(let k=0;k<9;k++){
      const p=[]
      for(let n=0;n<=20;n++){
        const a=tau*n/20+k*1.42+j,r=.043+k*.009+.009*sin(3*a+k)+.006*cos(5*a+j)
        p.push([r*cos(a),.114+.009*cos(4*a-k*.936)+.0005*k,r*sin(a)*.866])
      }
      cord([wet,k%2?0xffcf69:0xffe19b],p,.0059,22)
    }
    // Wavy cut surfaces let alternating fat and red-braise bands extend to
    // the exposed ends. Score the glazed rind across the grain.
    for(let h=0;h<2;h++)group(-.002+.009*h,.131+.018*h,.042-h*.05,.179+j*.149+h*.247,()=>{
      const width=.148+.011*rand(),phase=rand()*tau
      const contour=(x,z)=>.002*cos(x*51+phase)+.0012*sin(119*x+2*phase)+z*.213
      for(const [height,d,c] of [[0,.013,0x8f3012],[.009,.005,0xe29d62],[.014,.006,0x903514],[.019,.005,0xba6c41],[.025,.007,0x942905]]){
        const g=new T.BoxGeometry(width,d,.051,12,1,4),p=g.attributes.position
        for(let l=0;l<p.count;l++){
          const x=p.getX(l),z=p.getZ(l),y=p.getY(l)
          p.setXYZ(l,x*(1-.074*Math.pow(z/.0255,4))+z*.12,y+contour(x,z)-.005*Math.pow(x*2/width,6),
            z*(1-.16*Math.pow(x*2/width,4))+.003*sin(138*x+phase)+.004*cos(40*x))
        }
        g.computeVertexNormals()
        put([wet,c,3],g,0,height,0)
      }
      for(let n=-5;n<=5;n++){
        const x=n*.0128
        box([wet,n%3?0xad4b1d:0x5b210d],x,.029+contour(x,0),0,.003,.0012,.044,-.2,.066)
      }
      for(let n=0;n<11;n++){
        const x=.127*rand()-.063,z=.04*rand()-.02
        sphere(n%3?0xffda98:0x58250c,x,.029+contour(x,z),z,.0014,.0013,.0026,n*2.4,5)
      }
    })
    for(let n=0;n<19;n++){
      const a=n*2.4,r=.093*sqrt(n/19)
      if(n<8)sphere(n%2?0x77ad2f:0x316720,-.056+.021*sin(a),.134+n*.001,-.061+.018*cos(a),.014,.004,.036,a)
      else ring(n%2?0x588619:0x6db443,r*cos(a),.166-.04*Math.abs(sin(a)),r*sin(a),.008,.0025,8)
    }
  }
  function soup(i){
    for(let j=0;j<6;j++){
      const x=-.127+.335*(j%3),z=.166+Math.floor(j/3)*.349
      group(x,base,z,(rand()-.5)*.54,()=>{
        bowl(0,0,.151,.124,0)
        tube([wet,i===1?0xe3a484:0x832413,3],0,.101,0,.134,.008,22)
        for(let k=0;k<34;k++){
          const a=2.39*k,d=.128*sqrt((k+.5)/34)
          sphere([wet,i===1?0xffd9ae:0xd96913],d*sin(a),.106,d*cos(a),.004,.0007,.008,a,5)
        }
        tube(clear,0,.107,0,.137,.002,22)
        if(i===1)congee()
        else noodles(j)
        if(j===3||j===5)vapor(0,.161,0,.61)
      })
    }
  }
  function blossom(g,x,y,z,material,shift=0){
    const p=g.attributes.position
    for(let k=0;k<p.count;k++){
      const a=Math.atan2(p.getX(k),p.getZ(k))
      const s=1+.149*cos(5*a)+.017*sin(10*a)+.017*sin(a*7+shift)
      p.setXYZ(k,p.getX(k)*s,p.getY(k)+.0014*sin(5*a+.4),p.getZ(k)*s)
    }
    g.computeVertexNormals();put(material,g,x,y,z)
  }
  function cakes(){
    // Dark cast moulds with brass handles. A fresh batch cools in folded paper.
    group(-.686,base,.347,0,()=>{
      shadow(0,0,0,.696)
      tube(ebony,0,.084,0,.264,.167,20,.244)
      tube(0x2c2523,0,.172,0,.291,.03,24)
      ring(gold,0,.031,0,.248,.006)
      ring([wet,0x40332b],0,.189,0,.287,.009,25)
      for(const s of both){
        rod(0xa86a3a,[s*.266,.166,.02],[s*.326,.211,.02],.017)
        rod(ebony,[s*.326,.211,-.072],[s*.326,.211,.099],.021)
      }
      for(let n=0;n<7;n++){
        const x=n===6?0:.178*sin(n*pi/3),z=n===6?0:.178*cos(n*pi/3)
        blossom(shell([[.081,0],[.079,.024],[.071,.024],[.071,0],[0,0]],30),x,.188,z,[wet,0x50443b])
        blossom(shell([[.068,0],[.068,.025],[.06,.029],[0,.038]],30),x,.189,z,[dry,n%2?0xfac36a:0xe9a842,1])
        for(let k=0;k<7;k++){
          const a=k*tau/7,r=.044*sqrt(k/7)
          sphere(k%3?cream:[wet,0x8e1e1a],x+r*cos(a),.223,z+r*sin(a),.009,.008,.011,a)
        }
      }
      vapor(.076,.246,.069,.78)
    })
    for(let row=0;row<2;row++)for(let j=0;j<3;j++){
      const x=-.119+j*.332,z=.173+row*.332
      group(x,base,z,(rand()-.5)*.421,()=>{
        bowl(0,0,.146,.034,0)
        shadow(0,.017,0,.191)
        blossom(shell([[.043,0],[.049,.004],[.069,.089],[.082,.132],[.087,.15],[.083,.163],[.063,.17],[0,.174]],40),0,.017,0,[dry,j%2?0xffe0a4:0xffc988,1],j)
        blossom(shell([[.079,0],[.081,.014],[.062,.022],[0,.028]],40),0,.172,0,[wet,0xffc982,4],j)
        if(row===0||j===2){
          const g=shell([[.051,0],[.057,.016],[.087,.095],[.083,.099],[.077,.067]],50)
          const p=g.attributes.position
          for(let k=0;k<p.count;k++){
            const a=Math.atan2(p.getX(k),p.getZ(k)),s=1+.043*cos(a*25)
            p.setXYZ(k,p.getX(k)*s,p.getY(k)+.0018*sin(25*a),p.getZ(k)*s)
          }
          g.computeVertexNormals();put([dry,0xf4d29c,8],g,0,.017,0)
          ring(red,0,.059,0,.069,.0022)
          ring(gold,0,.068,0,.072,.0022)
        }
        for(let k=0;k<17;k++){
          const a=k*2.4+rand()*.37,r=.064*sqrt(k/17),u=r*cos(a),v=r*sin(a)
          const c=[cream,[wet,0xa82211],[wet,0x8d2424],cream,[wet,0xf9d49b]][k%5]
          sphere(c,u,.206-r*.152,v,.011,.009,.013,a)
        }
        for(let k=0;k<23;k++){
          const a=k*2.4,r=.059*sqrt(k/23)
          sphere(k%3?0xffdf93:0x5e2116,r*cos(a),.218-r*.167,r*sin(a),.0021,.0013,.0041,a,5)
        }
      })
    }
  }
  function hawthorn(){
    for(const u of [-.697,.403]){
      shadow(u,base,.329,.516)
      turn([wet,0x9c1a0c],u,base,.329,[[.14,0],[.15,.016],[.145,.042],[.196,.167],[.187,.228],[.197,.244],[.168,.249],[.161,.198],[0,.19]],24)
      for(const [r,h] of [[.145,.026],[.194,.17],[.192,.244]])ring([wet,gold],u,base+h,.329,r,.006)
      tube([dry,0xe9b772,6],u,base+.211,.329,.173,.028,20)
      box(red,u,base+.119,.515,.129,.129,.022,0,0,pi/4)
      box(gold,u,base+.119,.528,.079,.079,.009,0,0,pi/4)
      for(let j=-3;j<=3;j++){
        const a=j*.159+.013*rand(),v=.329-.066*(j%2),h=1.084-.024*Math.abs(j)+rand()*.032
        const point=l=>[u+sin(a)*l,h+cos(a)*l,v]
        rod(bamboo,point(.012),point(.779),.0056)
        for(let k=0;k<6;k++){
          const l=.344+.078*k,r=.0383+rand()*.004
          const [x,y,z]=point(l)
          sphere([sugar,(j+k)%3?white:0xff9252,5],x,y,z,r,r*.965,r,0,13)
          sphere(clear,x,y-.001,z,r*1.028,r,r*1.028,0,13)
          sphere([sugar,0xff791c],x,y-.032,z+.004,.016,.007,.02)
          sphere([sugar,0xffe4a1],x-.014,y+.021,z+.031,.0043,.006,.002)
          if(k===5)sphere(ebony,x,y+.037,z,.007,.0027,.006)
          if(j%2)for(let b=0;b<6;b++){
            const q=rand()*tau,h1=rand()*.046-.023
            const d=sqrt(r*r-h1*h1)
            sphere(0xffecbb,x+d*sin(q),y+h1,z+d*cos(q),.0022,.0036,.0015,q,5)
          }
          if(k%3===0)sphere([sugar,0xf55011],x+.022,y-.034,z+.015,.004,.012,.004)
        }
      }
    }
    // Spare bamboo picks and a lacquered tray of freshly dipped fruit.
    group(-.138,base,.606,.035,()=>{
      box(ebony,0,.017,0,.793,.032,.226)
      box(red,0,.035,0,.773,.008,.211)
      for(const s of both)box(gold,0,.042,.108*s,.783,.009,.008)
      for(const s of both){
        rod(bamboo,[-.362,.07,s*.051],[.36,.07,s*.051],.004)
        for(let j=0;j<6;j++){
          const x=s*(j*.074-.032),z=s*.051
          sphere([sugar,white,5],x,.077,z,.036,.038,.038,0,12)
          sphere([sugar,0xffc266],x,.049,z,.027,.005,.031)
        }
      }
    })
  }
  function fritter(x,y,z,a,length,inOil){
    group(x,y,z,a,()=>{
      for(const s of both){
        const phase=rand()*tau
        const samples=[]
        for(let j=0;j<=16;j++){
          const v=j/16
          samples.push(new T.Vector3(.031*s+.005*sin(phase+v*8),.006*sin(v*11+phase),length*(v-.5)))
        }
        const g=new T.TubeGeometry(new T.CatmullRomCurve3(samples),17,.036,11)
        const p=g.attributes.position
        for(let k=0;k<p.count;k++){
          const j=Math.floor(k/12),v=j/17,a=(k%12)*tau/11
          const d=1+.112*sin(4*a+v*4)+.075*sin(3*a+v*12)+.104*cos(v*16+phase)
          p.setXYZ(k,(p.getX(k)-.031*s)*d+.031*s,p.getY(k)*d,p.getZ(k))
        }
        g.computeVertexNormals()
        const surface=[inOil?wet:dry,inOil?0xffd484:s===1?0xfca336:0xffb340,1]
        put(surface,g,0,0,0)
        for(const q of [0,16]){
          const {x,y,z}=samples[q]
          sphere(surface,x,y,z,.036,.036,.018,0,10)
          if(!inOil){
            sphere([dry,0xffe4a5,2],x,y,z+Math.sign(z)*.013,.027,.029,.009,0,10)
            for(let j=0;j<8;j++){
              const a=j*2.4,r=.021*sqrt(j/8)
              sphere(j%2?0xb45b15:0xd28a32,x+r*sin(a),y+r*cos(a),z+Math.sign(z)*(.022-r*.196),.004,.006,.0018,a,5)
            }
          }
        }
        for(let j=0;j<25;j++){
          const path=samples[Math.floor(rand()*17)],ang=rand()*pi,b=rand()*.005+.002
          sphere(j%2?0xffb931:0xce5910,path.x+.034*cos(ang),path.y+.034*sin(ang),path.z,b,b*.71,b*.88,ang,5)
        }
      }
    })
  }
  function dough(){
    for(const s of both)fritter(-.674,1.264,.356+s*.087,half+s*.041,.406,true)
    group(.211,base,.352,-.013,()=>{
      shadow(0,0,0,1.013,.78)
      box(ebony,0,.026,0,.967,.048,.692)
      box([dry,0xf5dcaa,8],0,.057,0,.931,.014,.658)
      for(const s of both){
        box(bamboo,0,.06,s*.342,.954,.058,.02)
        box(bamboo,s*.478,.06,0,.02,.058,.691)
      }
      for(let j=-3;j<=3;j++){
        const z=rand()*.045-.023
        shadow(.13*j,.064,z,.22,.74)
        fritter(j*.13,.104,z,.036*rand()-.018,.456+rand()*.051,false)
      }
      for(let j=-1;j<=1;j++)fritter(j*.148-.012,.181,0,.143+rand()*.1,.461,false)
      for(let j=0;j<51;j++)sphere(j%2?0xcc6210:0xfdab29,rand()*.881-.44,.067,.308-rand()*.056,.004,.0023,.0036)
    })
  }
  function setting(i){
    // A runner under the display, rope-wrapped chopstick cup, dipping sauces
    // and a front-mounted card tied through its corners.
    const color=stalls[i][5]
    box([dry,color,8],0,.928,.354,2.217,.004,.844)
    for(const s of both)box([dry,white,9],1.083*s,.9306,.354,.055,.001,.829)
    for(let k=-8;k<=8;k++){
      const x=k*.119
      box(gold,x,.9305,.747,.017,.001,.017,0,pi/4)
    }
    for(const z of [.735,.758,-.041])box(gold,0,.931,z,2.185,.002,.006)
    box(ebony,0,.665,.847,.39,.315,.038)
    put([dry,white,10+i],new T.PlaneGeometry(.366,.29),0,.665,.868)
    for(const s of both){
      rod(0xcf9861,[s*.149,.914,.811],[s*.149,.781,.872],.006)
      sphere(gold,s*.149,.782,.876,.01,.009,.007)
    }
    const x=.916,z=.098
    shadow(x,base,z,.251)
    turn([wet,0x175141],x,base,z,[[.059,0],[.069,.012],[.074,.194],[.079,.208],[.067,.212],[.061,.161],[0,.161]])
    for(const h of [.025,.031,.037,.174,.182,.196])ring(gold,x,base+h,z,.072,.003)
    for(let j=0;j<14;j++){
      const a=j*2.4,r=.041*sqrt(j/14)
      rod([bamboo,ebony,red][j%3],[x+r*cos(a),1.067,z+r*sin(a)],[x+r*2*cos(a),1.403+rand()*.053,z+r*2*sin(a)],.0048)
    }
    for(let k=0;k<2;k++){
      const z=.366+k*.231,sweet=i===1||i===2||i===4
      bowl(x,z,.097,.046)
      tube([wet,sweet?k?0x862017:0xa94507:k?0x421711:0x911307],x,.961,z,.078,.006,18)
      for(let j=0;j<27;j++){
        const a=j*2.401,r=.067*sqrt(j/27),q=sweet?[0xffdc61,0xc8741a,0xffbb12]:[0xfc8a26,0xe2340f,0x79ab37]
        sphere(k?j%2?cream:0xe6c089:q[j%3],x+r*cos(a),.966,z+r*sin(a),.0037,.0023,.006,a,5)
      }
    }
    // Pots of dry ingredients on the back ledge. Distinct paper closures.
    for(let j=0;j<3;j++){
      const x=.487+j*.182,h=.196+rand()*.067
      turn([wet,j%2?0xaa6532:0x4d2b20],x,1.316,-.762,[[.05,0],[.073,.024],[.081,h*.612],[.055,h*.81],[.055,h]])
      tube([dry,j%2?0xc34528:0xf4c28d,8],x,1.302+h,-.762,.062,.04,10,.071)
      ring(0x6c3514,x,1.299+h,-.762,.067,.006,14)
      box(gold,x,1.316+h*.43,-.684,.062,.062,.006,0,0,pi/4)
    }
    for(const s of both){
      const x=s*1.029
      rod(0x7b492b,[x,2.426,.18],[x,1.889,.18],.004)
      put(gold,new T.TorusGeometry(.022,.004,5,11),x,1.872,.18)
      rod(ebony,[x,1.856,.18],[x,1.629,.18],.011)
      rod([wet,0xa58552],[x,1.634,.18],[x,1.541,.18],.007)
      if(s<0){
        for(const r of [.036,.058,.079,.097])put([wet,0xaa835b],new T.TorusGeometry(r,.003,4,15),x,1.451,.18)
        for(let j=0;j<6;j++){
          const u=.096*sin(j*pi/6),v=.096*cos(j*pi/6)
          rod(0xbd9c72,[x-u,1.451-v,.179],[x+u,1.451+v,.179],.002)
        }
      }else sphere([wet,0x996b42],x,1.503,.18,.063,.074,.028,0,12)
    }
  }
  function serve(i,matrix){
    world=matrix
    setting(i)
    if(i===0)buns()
    if([1,3,5].includes(i))stove(i)
    if(i===1||i===3)soup(i)
    if(i===2)cakes()
    if(i===4)hawthorn()
    if(i===5)dough()
    const root=new T.Group()
    root.name=stalls[i][4]+' · cart display'
    root.applyMatrix4(world)
    for(const [material,geos] of batches){
      const mesh=new T.Mesh(mergeGeometries(geos),material)
      mesh.receiveShadow=material!==shade
      mesh.castShadow=!material.transparent&&material!==m.heat
      root.add(mesh)
    }
    batches.clear()
    scene.add(root)
  }
  function simmer(){
    // Both the surface bubbles and the steam are camera-facing. One blended
    // pass for all six carts keeps the number of transparent draws bounded.
    const xyz=[],uv=[],type=[],index=[]
    function mote(p,start,size,bubble){
      const n=xyz.length/3
      for(const u of both)for(const v of both){
        xyz.push(...p);uv.push(u,v);type.push(start,size,bubble)
      }
      index.push(n,n+2,n+3,n,n+3,n+1)
    }
    for(const p of bubbles)mote(p,rand(),.004+rand()*.012,1)
    for(const [p,size] of steam)for(let j=0;j<19;j++)mote(p,rand()*.037+j/19,size,0)
    const geo=new T.BufferGeometry()
    for(const [name,data,n] of [['position',xyz,3],['uv',uv,2],['kind',type,3]])geo.setAttribute(name,new T.Float32BufferAttribute(data,n))
    geo.setIndex(index)
    const material=new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms:{clock:{value:0}},
      vertexShader:`
      attribute vec3 kind;
      varying vec2 q;
      varying float alpha;
      varying float bubble;
      uniform float clock;
      void main(){
        q=uv;
        bubble=kind.z;
        float seed=kind.x;
        float age=fract(seed+clock*mix(.52,1.4+.63*seed,bubble));
        float flutter=sin(age*3.1415926);
        float size=kind.y;
        vec4 p=modelViewMatrix*vec4(position,1.);
        if(bubble>.5){
          p.xy+=vec2(0.,size*.34*flutter)+q*size*vec2(1.,.61)*flutter;
          alpha=.84*flutter;
        }else{
          p.xy+=size*vec2(.099*sin(10.*seed+age*5.1+clock*.83)+age*.127*sin(clock*.69+position.x),age*.568);
          p.xy+=size*q*vec2(.064,.113)*(.8+1.6*age);
          alpha=.057*flutter*smoothstep(.19,.72,-p.z);
        }
        gl_Position=projectionMatrix*p;
      }`,
      fragmentShader:`
      varying vec2 q;
      varying float alpha;
      varying float bubble;
      void main(){
        float r=length(q);
        if(r>1.)discard;
        float weight=pow(max(0.,1.-r*r),2.);
        if(bubble>.5)weight=.61*smoothstep(.49,.83,r)+.9*(1.-smoothstep(.03,.36,length(q-vec2(-.31,.37))));
        gl_FragColor=vec4(mix(vec3(.93,.87,.79),vec3(1.,.72,.29),bubble),weight*alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
    })
    scene.add(new T.Mesh(geo,material))
    return t=>material.uniforms.clock.value=t
  }
  return {serve,simmer}
}
