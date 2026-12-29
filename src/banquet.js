// Travellers' dining hall. Distances in metres. All ornament, vessels and food
// are constructed locally. Shared batches are split by pair of tables for culling.
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function makeBanquet(T, scene, m, block) {
  const tau = Math.PI * 2, signs = [-1, 1], V = T.Vector3;
  let seed = 90318;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const hall = new T.Group();
  hall.name = 'Tea, wine and supper';
  scene.add(hall);
  const canvas = (w, h, draw) => {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };

  // Unrolled underglaze blue. The two wide floral bands land on the inside
  // and outside of each thrown bowl. Thin rings follow its foot and lip.
  function underglaze(c, w, h) {
    c.fillStyle = '#f4f2e7'; c.fillRect(0, 0, w, h);
    c.strokeStyle = c.fillStyle = '#1c4585';
    const ring = (y, height) => c.fillRect(0, y - height / 2, w, height);
    for (const y of [23,118,138,245]) { ring(y, 5); ring(y+8, 2); }
    for (const y of [74,192]) {
      c.beginPath();
      for (let i=0; i<=w; ++i) c.lineTo(i, y + Math.cos(i * tau / 128) * 18);
      c.lineWidth = 4; c.stroke();
      for (let x=0; x<w; x+=64) {
        const dir = x % 128 ? 1 : -1;
        c.save(); c.translate(x, y + 16*dir); c.scale(1,dir);
        for (let p=0; p<7; ++p) {
          c.rotate(tau/7);
          c.globalAlpha = .44 + .52*rand();
          c.beginPath(); c.ellipse(0, 11, 5, 10, .18, 0, tau); c.fill();
        }
        c.globalAlpha = 1;
        for (const s of signs) {
          c.save(); c.scale(s,1);
          c.beginPath(); c.moveTo(13,-7); c.quadraticCurveTo(17,-28,33,-26);
          c.quadraticCurveTo(26,-14,13,-7); c.fill();
          c.beginPath(); c.moveTo(14,4); c.quadraticCurveTo(32,19,42,6);
          c.quadraticCurveTo(28,8,14,4); c.fill(); c.restore();
        }
        c.restore();
      }
    }
  }
  const ceramic = new T.MeshStandardMaterial({map:canvas(1024,256,underglaze),roughness:.18});
  const seal = new T.MeshStandardMaterial({map:canvas(256,256, (c,w,h)=>{
    c.fillStyle = '#b21e0e'; c.fillRect(0,0,w,h);
    c.strokeStyle = '#ebbc62'; c.lineWidth = 4; c.strokeRect(10,10,236,236);
    c.lineWidth = 2; c.strokeRect(20,20,216,216);
    c.translate(128,128); c.rotate(Math.PI/4);
    c.fillStyle = '#251109'; c.font = 'bold 156px "Kaiti SC", "STKaiti", serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('酒', 0, 8);
  }),roughness:.85});
  const ao = new T.MeshBasicMaterial({
    transparent:true,depthWrite:false,opacity:.8,map:canvas(128,128,c=>{
      const g = c.createRadialGradient(64,64,2,64,64,64);
      g.addColorStop(0,'rgba(15,4,0,.94)'); g.addColorStop(.42,'rgba(17,6,0,.69)');
      g.addColorStop(.75,'rgba(18,6,1,.18)'); g.addColorStop(1,'rgba(15,5,2,0)');
      c.fillStyle=g; c.fillRect(0,0,128,128);
    })
  });
  const speckle = canvas(256,256,(c,w,h)=>{
    c.fillStyle='#fff'; c.fillRect(0,0,w,h);
    for(let i=0;i<8200;i++){
      c.fillStyle=i%3?'#5d27120b':'#56241e15';
      c.fillRect(rand()*w,rand()*h,rand()*4+.7,rand()*2+.65);
    }
  });
  const foods = new T.MeshStandardMaterial({vertexColors:true,roughness:.62,map:speckle});
  const wet = new T.MeshStandardMaterial({vertexColors:true,roughness:.25,map:speckle});
  const rice = new T.MeshStandardMaterial({roughness:.53,map:canvas(256,256,(c,w,h)=>{
    c.fillStyle='#b69976'; c.fillRect(0,0,w,h);
    for(let i=0;i<2200;i++) {
      const a=rand()*tau, x=rand()*w,y=rand()*h;
      c.fillStyle=i%3?'#fff9ec':'#f4e7d1';
      c.beginPath(); c.ellipse(x,y,7,3.6,a,0,tau); c.fill();
      c.lineWidth=.8; c.strokeStyle='#c6a987'; c.stroke();
    }
  })});
  const lacquer = new T.MeshStandardMaterial({vertexColors:true,roughness:.29});
  const colors = new Map();
  const batches = new Map(), steam = [];
  let pose = new T.Matrix4();
  function at(x,y,z,angle,fn) {
    const before = pose;
    pose = before.clone().multiply(new T.Matrix4().makeRotationY(angle).setPosition(x,y,z));
    fn(); pose = before;
  }
  function add(shape, material, x,y,z, rx=0, ry=0, rz=0) {
    if (Array.isArray(material)) {
      const [base,hex] = material;
      if (!colors.has(hex)) colors.set(hex,new T.Color(hex));
      const col = colors.get(hex), rgb = new Float32Array(shape.attributes.position.count*3);
      for(let i=0;i<rgb.length;i+=3) col.toArray(rgb,i);
      shape.setAttribute('color',new T.BufferAttribute(rgb,3));
      material = base;
    }
    shape.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z).premultiply(pose));
    if(!batches.has(material)) batches.set(material,[]);
    batches.get(material).push(shape);
  }
  function flush() {
    for(const [mat, list] of batches) {
      const mesh = new T.Mesh(mergeGeometries(list),mat);
      mesh.castShadow = mat !== ao && mat !== wet;
      mesh.receiveShadow = mat !== ao;
      hall.add(mesh);
    }
    batches.clear();
  }
  const box = (mat,x,y,z,w,h,d,ry=0,rz=0) => {
    const geo=new T.BoxGeometry(w,h,d);
    if(mat===m.wood || mat===m.dark || mat===m.red) {
      // A consistent grain scale and a different cut for each board.
      const uv=geo.attributes.uv;
      const a=(x+y*4)*1.13,b=(z+y*1.7)*.92;
      for(let i=0;i<uv.count;i++) {
        const u=uv.getX(i)*(i<8 ? d:w), v=uv.getY(i)*(i>=8&&i<16 ? d:h);
        if(h>w && h>d) uv.setXY(i,a+v*.69,b+u*.69);
        else uv.setXY(i,a+u*.69,b+v*.69);
      }
    }
    add(geo,mat,x,y,z,0,ry,rz);
  };
  const disc = (mat,x,y,z,r,h,top=r,n=20) => add(new T.CylinderGeometry(top,r,h,n),mat,x,y,z);
  const flat = (mat,x,y,z,r,n=20) => add(new T.CircleGeometry(r,n),mat,x,y,z,-Math.PI/2);
  const shade = (x,y,z,w,d=w) => add(new T.PlaneGeometry(w,d),ao,x,y+.0015,z,-Math.PI/2);
  const oval = (mat,x,y,z,a,b,c,ry=0,rz=0,n=10) => add(new T.SphereGeometry(1,n,6).scale(a,b,c),mat,x,y,z,0,ry,rz);
  function turn(mat, profile, x=0,y=0,z=0,n=20) {
    const pts = profile.map(([r,v]) => new T.Vector2(r,v));
    add(new T.LatheGeometry(pts,n), mat,x,y,z);
  }
  function line(mat,pts,r,n=9,sides=5) {
    const path = new T.CatmullRomCurve3(pts.map(p=>new V(...p)));
    add(new T.TubeGeometry(path,n,r,sides),mat,0,0,0);
  }
  const vapour = (y, size) => steam.push([new V(0,y,0).applyMatrix4(pose),size]);
  const bamboo=[foods,0xcd8e47], cut=[foods,0x965528], silk=[foods,0x9d2716], dark=[lacquer,0x391609];
  const jade=[lacquer,0x8baf9a], sesame=[foods,0xf4d08c], green=[foods,0x77a634];

  // Mitred frame, recessed apron, brass shoes, and rounded carved spandrels.
  function frames(w,d,h,seat,wood) {
    const leg = seat ? .055 : .086, cross = seat ? .042 : .06;
    const ax=w/2-leg-.028, az=d/2-leg-.028;
    for (const i of signs) for (const j of signs) {
      const x = ax*i, z = az*j;
      shade(x,0,z,leg*3);
      box(wood,x,h*.48,z,leg,h*.96,leg);
      box(m.dark,x,.045,z,leg*1.2,.083,leg*1.2);
      box(m.brass,x,.082,z,leg*1.23,.009,leg*1.23);
      box(m.dark,x,h-.093,z,leg*1.25,.053,leg*1.25);
      if(!seat) box(m.brass,x,h-.12,z,leg*1.31,.009,leg*1.31);
    }
    for (let k=0;k<4;k++) at(0,0,0,k*Math.PI/2,()=>{
      const r = (k%2 ? ax:az), a=(k%2 ? az:ax);
      box(wood,0,h-.099,r,2*a,seat?.068:.104,leg*.81);
      box(m.dark,0,seat?.13:.181,r,2*a,cross,cross);
      box(m.dark,0,h-.14,r,a*2,seat?.018:.034,leg*.89);
      if(seat) return;
      const face=r+leg*.424;
      box(m.brass,0,h-.113,face,2*a-.084,.007,.006);
      box(m.red,0,h-.163,r,a*1.03,.044,.051);
      for(const s of signs) {
        line(m.dark,[[s*(a-.01),h-.352,r],[s*(a-.09),h-.251,r],[s*(a-.255),h-.198,r],[s*(a-.36),h-.142,r]],.028,6);
        box(wood,s*(a-.108),h-.18,r,.043,.11,.044);
        box(wood,s*(a-.211),h-.173,r,.036,.077,.044);
        box(m.brass,s*a*.215,h-.165,r+.028,.026,.026,.006,0,Math.PI/4);
      }
    });
    const inset = seat?.049:.084;
    const num = seat ? 2:7, step=(d-2*inset)/num;
    for(let i=0; i<num; ++i) box(i%2?m.wood:wood,0,h-.029,(i+.5-num/2)*step,w-inset*2,.055,step-.002);
    for (const i of signs) {
      box(m.dark,0,h-.034,(d-inset)*.5*i,w,.068,inset);
      box(m.dark,(w-inset)*.5*i,h-.034,0,inset,.068,d-inset*2);
      box(m.brass,0,h+.0001,(d/2-inset*.64)*i,w-inset*1.26,.001,.005);
      box(m.brass,(w/2-inset*.64)*i,h+.0001,0,.005,.001,d-inset*1.26);
    }
  }
  function roundStool(r) {
    shade(0,0,0,.59);
    for(let k=0;k<4;k++) at(0,0,0,k*tau/4,()=>{
      const l=r*.65;
      line(m.dark,[[0,.005,l+.033],[0,.15,l-.005],[0,.29,l+.015],[0,.424,l]],.03,6,6);
      box(m.wood,l/2,.146,l/2,Math.SQRT2*l,.023,.034,Math.PI/4);
    });
    disc(m.dark,0,.399,0,r,.067,r,20);
    disc(m.wood,0,.432,0,r*.91,.013);
    disc(m.brass,0,.413,0,r+.002,.004);
  }
  function diningSet(round,id) {
    const wood = id===3||id===4 ? m.red : m.wood;
    shade(0,0,0,2.61,2.23);
    if(round) {
      frames(1.21,1.21,.759,false,wood);
      turn(m.dark,[[0,.754],[.865,.754],[.89,.762],[.9,.789],[.891,.811],[.86,.816],[.00,.816]],0,0,0,48);
      disc(wood,0,.818,0,.836,.008,.839,48);
      turn(m.brass,[[.833,.823],[.841,.823],[.841,.818]],0,0,0,48);
      for(let i=0;i<5;++i) at(0,0,0,i*tau/5+.11,()=>at(0,0,1.1+.104*rand(),0,()=>roundStool(.204)));
    } else {
      frames(1.755,1.554,.823,false,wood);
      for(const s of signs) {
        const x=rand()*.17-.085,z=s*(1.045+rand()*.06),yaw=rand()*.1-.05
        const reserved=s>0&&(id===0||id===3)
        at(reserved?0:x,0,reserved?1.08:z,reserved?0:yaw,()=>frames(1.22,.353,.446,true,wood));
        if(id!==2 || s<0) at(s*(1.14+rand()*.087),0,rand()*.3-.15,0,()=>roundStool(.209));
      }
    }
  }

  // Thrown porcelain, iron-rich glaze, tea and wine.
  function bowl(r,h,mat=ceramic,n=20) {
    shade(0,0,0,r*2.72);
    turn(mat,[[r*.41,0],[r*.41,h*.12],[r*.62,h*.22],[r*.83,h*.46],[r*.966,h*.8],[r,h],[r-.004,h],[r*.87,h*.62],[r*.67,h*.34],[r*.43,h*.211],[0,h*.211]],0,0,0,n);
  }
  function tea() {
    bowl(.042,.053,ceramic,16);
    flat([wet,0x914916],0,.042,0,.037,16);
    if(rand()>.3) oval([wet,0x4b5418],.009,.0425,0,.012,.001,.0035,rand()*5,0,6);
  }
  function setting(celadon) {
    bowl(.083,.075,celadon?jade:ceramic);
    const heap = new T.SphereGeometry(1,20,6,0,tau,0,Math.PI/2);
    const p=heap.attributes.position;
    for(let i=0;i<p.count;i++) heap.attributes.uv.setXY(i,p.getX(i)*.5+.5,p.getZ(i)*.5+.5);
    add(heap.scale(.074,.027,.074),rice,0,.059,0);
    for(let i=0;i<8;++i) {
      const a = rand()*tau, r = Math.sqrt(rand())*.067;
      oval([foods,i%2?0xf7efdc:0xe7d9b9],r*Math.sin(a),.086-.015*(r/.067)**2,r*Math.cos(a),.005,.003,.0025,rand()*tau,0,5);
    }
    at(-.142,0,.034,rand()*.17,tea);
    at(.145,0,.007,rand()*.18-.09,()=>{
      box(jade,0,.008,-.062,.062,.016,.018);
      for(const s of signs) {
        const x=s*.009;
        add(new T.CylinderGeometry(.0048,.0024,.257,7),dark,x,.015,0,Math.PI/2+.073,s*.017,0);
        add(new T.CylinderGeometry(.0051,.0051,.015,7),m.brass,x-s*.0015,.009,.087,Math.PI/2+.073,s*.017,0);
      }
    });
  }
  function teapot() {
    shade(0,0,0,.354);
    turn(ceramic,[[.063,0],[.065,.01],[.089,.021],[.11,.067],[.106,.108],[.086,.139],[.062,.15],[.062,.159],[0,.159]],0,0,0,32);
    turn(ceramic,[[.07,.16],[.068,.168],[.048,.181],[.018,.187],[0,.187]],0,0,0,24);
    oval(jade,0,.197,0,.021,.015,.021);
    line([lacquer,0xf1ead9],[[-.077,.119,0],[-.133,.151,0],[-.166,.126,0],[-.162,.076,0],[-.093,.047,0]],.012,16,7);
    line([lacquer,0xf9f1dd],[[.09,.072,0],[.135,.096,0],[.165,.158,0],[.206,.175,0]],.017,11,9);
    oval(ceramic,.099,.077,0,.036,.035,.029,0,.5);
    add(new T.CylinderGeometry(.016,.016,.011,11),[lacquer,0x2c568f],.205,.175,0,0,0,-1.23);
    add(new T.CircleGeometry(.012,11).rotateY(Math.PI/2).rotateZ(.34),dark,.211,.177,0);
    vapour(.207,.5);
  }
  function wineJar() {
    shade(0,0,0,.365);
    turn([lacquer,0x442013],[[.077,0],[.086,.008],[.111,.066],[.127,.159],[.12,.211],[.092,.245],[.059,.26],[.059,.282],[.069,.283],[.069,.303],[.055,.303],[.052,.271]],0,0,0,28);
    disc(silk,0,.289,0,.079,.044,.072);
    for(let i=0;i<8;i++) at(0,0,0,i*tau/8,()=>{
      add(new T.PlaneGeometry(.056,.054),silk,0,.269,.073,-.49,0,Math.PI/4);
    });
    disc(cut,0,.284,0,.0795,.013);
    disc(sesame,0,.287,0,.08,.005);
    for (const j of signs) line(cut,[[0,.286,.078],[.023*j,.27,.079],[.021*j,.218,.126],[.033*j,.184,.132]],.003,6);
    for (const s of signs) at(0,0,0,s===1?0:Math.PI,()=>{
      // Project the diamond seal onto the belly rather than floating it in front.
      const tag = new T.PlaneGeometry(.112,.112,8,8).rotateZ(Math.PI/4);
      const pos = tag.attributes.position;
      for(let i=0;i<pos.count;++i) {
        const x=pos.getX(i), y=pos.getY(i);
        const r = .128 + (y>0 ? -.15*y : .17*y);
        pos.setZ(i,Math.sqrt(r*r-x*x)+.002);
      }
      tag.computeVertexNormals();
      add(tag,seal,0,.156,0);
    });
  }
  function garnish(y,r) {
    for(let i=0; i<23; ++i) {
      const a=rand()*tau, d=r*Math.sqrt(rand()), x=d*Math.sin(a), z=d*Math.cos(a);
      box(i%5?i%2?green:[foods,0x3b711a]:[wet,0xd03918],x,y-.016*d/r+.006*rand(),z,.009+rand()*.017,.005,.005,rand()*tau,rand()-.5);
    }
  }
  function side(kind) {
    bowl(.142,.047,kind===2?jade:ceramic,24);
    flat([wet,0x6b2a0b],0,.025,0,.118);
    if(kind===0) {
      // Braised pork belly, soy glaze and spring onions
      for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) {
        const y=.049+rand()*.008;
        at(i*.052,y,j*.051,rand()*.28-.14,()=>{
          box([foods,0x9e4c27],0,0,0,.049,.047,.048);
          box([foods,0xe19651],0,.014,0,.0492,.011,.0486);
          box([wet,0x8c2a0c],0,.024,0,.049,.011,.049);
        });
      }
      garnish(.091,.083);
    }
    if(kind===1) {
      for(let i=0;i<15;++i) at(0,0,0,i*tau/15,()=>{
        oval(i%2?[wet,0x3a701f]:[wet,0x538620],.006,.048,.071,.032,.017,.055,.02,-.22,7);
        oval([wet,0xb7c65c],.006,.05,.038,.017,.013,.047,.03,0,7);
      });
      for(let i=0;i<6;i++) at(0,0,0,i*tau/6,()=>oval([wet,0x764024],0,.071,.044,.025,.015,.031,0,.1,8));
      garnish(.091,.074);
    }
    if(kind===2) {
      for(let i=0;i<10;i++) at(0,0,0,i*tau/10,()=>{
        // Prawns in a ring, with a fan of two tails.
        line([wet,0xe66a29],[[0,.047,.055],[-.02,.054,.062],[-.019,.055,.088],[.002,.047,.103]],.015,6,6);
        for(const s of signs) oval([wet,0xc23d13],.008+s*.007,.046,.112,.008,.005,.018,s*.5,0,6);
      });
      oval([foods,0x558629],0,.043,0,.048,.027,.045);
      garnish(.07,.046);
    }
  }
  function buns() {
    shade(0,0,0,.602);
    const r=.211;
    disc(bamboo,0,.057,0,r,.11,r,36);
    for (const y of [.01,.051,.066,.11,.153]) add(new T.CylinderGeometry(r+.003,r+.003,.008,36,1,true),cut,0,y,0);
    turn(bamboo,[[r,.11],[r,.161],[r-.011,.161],[r-.011,.109]],0,0,0,36);
    for(let i=0;i<6;i++) at(0,0,0,i*tau/6,()=>{
      oval([foods,0x809442],0,.113,.097,.071,.003,.103,0,0,8);
    });
    for(let i=0;i<7;i++) at(0,0,0,i*tau/6,()=>at(0,.116,i?.126:0,rand()*tau,()=>{
      shade(0,0,0,.147);
      const bun = new T.LatheGeometry([[.022,0],[.046,.004],[.055,.022],[.053,.045],[.039,.063],[.021,.072],[.015,.084],[.006,.082],[0,.072]].map(v=>new T.Vector2(...v)),36);
      const p=bun.attributes.position;
      for(let v=0;v<p.count;v++) {
        const y=p.getY(v), a=Math.atan2(p.getX(v),p.getZ(v)), t=Math.max(0,(y-.016)/.069);
        const r=Math.hypot(p.getX(v),p.getZ(v))*(1+.15*t*Math.sin(12*a));
        p.setXYZ(v,Math.sin(a+t*.25)*r,y+.002*t*Math.cos(12*a),Math.cos(a+t*.25)*r);
      }
      bun.computeVertexNormals(); add(bun,[foods,i%2?0xffe7bc:0xf7e4be],0,0,0);
      for(let i=0;i<3;i++) oval(cut,.007*rand(),.083,.007*rand(),.004,.002,.002,rand()*tau,0,5);
    }));
    vapour(.187,1.25);
  }
  function fish() {
    const dish = new T.LatheGeometry([[.5,0],[.52,.006],[.74,.015],[.84,.02],[.95,.035],[1,.049],[.98,.049],[.84,.032],[.69,.025],[.46,.012],[0,.012]].map(v=>new T.Vector2(...v)),32);
    add(dish.scale(.219,1,.159),ceramic,0,0,0);
    shade(0,0,0,.551,.418);
    oval([wet,0xa04a10],0,.028,0,.176,.006,.127,0,0,20);
    for(let i=0;i<12;++i) at(0,0,0,i*tau/12,()=>{
      oval([wet,0x36742a],0,.038,.103,.034,.007,.036,rand()*tau,.14,7);
    });
    oval([wet,0xad7840],-.003,.067,0,.15,.039,.058,0,0,18);
    oval([wet,0x965227],-.123,.066,0,.054,.037,.046);
    oval([wet,0xf6d889],-.14,.098,.006,.012,.006,.012);
    oval(dark,-.141,.103,.006,.006,.003,.006);
    for (const s of signs) oval([wet,0x8c4a23],.151,.061,s*.023,.052,.012,.027,-s*.49,.23);
    for (let i=-2;i<=2;++i) {
      box([wet,0xe0a75f],.032*i,.102-.002*i*i,0,.007,.006,.073,.43);
      box(sesame,.035*i+.014,.109-.002*i*i,.004,.005,.004,.052,-.38);
    }
    garnish(.115,.073); vapour(.113,.89);
  }
  function hotPot() {
    shade(0,0,0,.48);
    turn(m.brass,[[.114,0],[.118,.021],[.086,.038],[.086,.078],[.161,.096],[.19,.154],[.19,.19],[.198,.193],[.198,.201],[.182,.201],[.182,.169]],0,0,0,36);
    flat([wet,0xb23c0f],0,.185,0,.185,32);
    turn(m.brass,[[.068,.171],[.043,.31],[.048,.312],[.048,.319],[.035,.319],[.033,.21]],0,0,0,28);
    flat(dark,0,.306,0,.037,28);
    for(const s of signs) line(m.brass,[[s*.169,.157,-.054],[s*.224,.194,-.044],[s*.224,.194,.044],[s*.169,.157,.054]],.009);
    for(let i=0;i<17;i++) at(0,0,0,i*tau/17,()=>{
      if(i%2) oval([wet,0xe9be8a],0,.184,.134,.022,.015,.026,0,0,8);
      else box(sesame,0,.186,.118,.036,.021,.041,.16,.32);
      oval([wet,0x519134],0,.19,i%2?.087:.153,.021,.008,.013,.41,.19,7);
    });
    vapour(.269,1.34);
  }

  const locations = [[-4.4,4.25],[4.4,4.25],[-6.25,.2],[6.25,.2],[-7.9,-3.65],[7.9,-3.65]];
  const main = [buns,hotPot,fish,buns,hotPot,fish];
  locations.forEach(([x,z],i)=>{
    const round = i===1||i===4;
    block(x,z,1.43,round?1.41:1.28);
    at(x,0,z,0,()=>{
      diningSet(round,i);
      at(0,.823,0,(i%2)*Math.PI+(round?.47:0),()=>{
        at(0,0,0,rand()*.51-.255,main[i]);
        for(const s of signs) {
          at(s*.416,0,s*.031,rand()*tau,()=>side((i+(s>0?1:0))%3));
          if(!((i===0&&s>0)||(i===3&&s<0))) at(s*.259,0,s*.57,s>0?.056:3.04,()=>setting(i%3===1));
          if(!(s>0&&i===2)) at(s*.697,0,-s*.085,s*Math.PI/2,()=>setting((s+i)%2===0));
        }
        at(i===0?-.54:-.326,0,.372,[-.04,.49,1.44,-.27,1.29,.24][i],teapot);
        at(i===3?.52:.342,0,-.376,[.3,-.17,1,.48,-1.3,.76][i],wineJar);
        if(i===1||i===5) at(.079,0,-.319,.26,tea);
        if(i===2) at(-.067,0,.342,.08,tea);
      });
    });
    if(i%2) flush();
  });

  // One transparent pass for all hot dishes. Every wisp follows its own
  // drifting path, billboarding in camera space and fading at both ends.
  const verts=[],uv=[],indices=[],weights=[];
  for(const [p,size] of steam) for(let n=0;n<19;n++) {
    const offset=verts.length/3, phase=rand();
    const x=p.x+(rand()-.5)*.135*size, z=p.z+(rand()-.5)*.135*size;
    for(const a of signs) for(const b of signs) {
      verts.push(x,p.y,z);
      uv.push(a,b); weights.push(phase,size);
    }
    indices.push(offset,offset+2,offset+3,offset,offset+3,offset+1);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setAttribute('weight',new T.Float32BufferAttribute(weights,2));
  geometry.setIndex(indices);
  const mat = new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{ t:{value:0},sun:{value:1} },
    vertexShader:`
      uniform float t;
      attribute vec2 weight;
      varying vec2 q;
      varying float alpha;
      void main(){
        float p=weight.x, size=weight.y;
        float age=fract(p+t*(.36+.1*p));
        vec4 v=modelViewMatrix*vec4(position,1.);
        v.xy+=size*vec2(age*.03*sin(p*42.+age*10.+t),age*.36);
        v.xy+=uv*vec2(.052,.096)*size*(.62+.84*age);
        q=uv;
        alpha=.072*sin(3.14159*age);
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`
      varying vec2 q;
      varying float alpha;
      uniform float sun;
      void main(){
        float f=max(0.,1.-dot(q,q));
        gl_FragColor=vec4(vec3(.85,.77,.63)*(.58+.42*sun),alpha*f*f);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const wisps = new T.Mesh(geometry,mat);
  wisps.frustumCulled = false; hall.add(wisps);
  return (timeSeconds,daylight=1)=>{
    mat.uniforms.t.value=timeSeconds;
    mat.uniforms.sun.value=daylight;
  };
}
