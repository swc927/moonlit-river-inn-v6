import {portrait} from './portraits.js'
// Original travelling swordsman. Units in metres. Rig faces -Z, +Y is up.
import {diningPose} from './dining-pose.js';
import {stepTarget,underHip,softLimit,flexLeg} from './gait.js';
import {handMesh,facing,embroidery} from './tailoring.js';
import {footZ,tread,rise,steps,stairX,halfWidth} from './path.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function makeTraveller(T,atlas) {
  const pi = Math.PI, tau = 2*pi, {sin, cos, abs, max, min} = Math;
  const v = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
  const rig = (parent,x=0,y=0,z=0) => {
    const g = new T.Group();
    g.position.set(x,y,z);
    if (parent) parent.add(g);
    return g;
  };
  const root = rig(), body = rig(root), chest = rig(body,0,.982), head = rig(chest,0,.49);
  root.name = 'Wandering swordsman';
  const mesh = (p,g,m,x=0,y=0,z=0) => {
    const o = new T.Mesh(g,m);
    o.position.set(x,y,z);
    o.castShadow = o.receiveShadow = true;
    p.add(o);
    return o;
  };
  const mat = (color,roughness=.72,metalness=0,map=null) =>
    new T.MeshStandardMaterial({color, roughness, metalness, map});
  let seed = 123;
  const rand = () => (seed = Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  function texture(w,h,draw) {
    const canvas = document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const c = canvas.getContext('2d');
    draw(c,w,h);
    const t = new T.CanvasTexture(canvas);
    t.wrapS = T.RepeatWrapping;
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }

  // Dye, woven cloud embroidery, key-fret border and red selvedge.
  const brocade = texture(1024,512,(c,w,h)=>{
    const fill=(y,height,col)=>{c.fillStyle=col;c.fillRect(0,y,w,height)};
    const dye=c.createLinearGradient(0,0,0,h);
    dye.addColorStop(0,'#173039'); dye.addColorStop(.28,'#215065');
    dye.addColorStop(.79,'#28596e'); dye.addColorStop(1,'#132c3b');
    fill(0,h,dye);
    c.lineJoin='round';
    for(let j=0;j<6;j++) for(let i=-1;i<8;i++) {
      c.save(); c.translate(128*i+64*(j%2)+58,74*j+34);
      c.strokeStyle='#a3d0b536'; c.lineWidth=1.8; c.beginPath();
      c.moveTo(-53,12); c.bezierCurveTo(-24,16,-40,-10,-17,-9);
      c.bezierCurveTo(-8,-35,29,-22,22,-4);
      c.bezierCurveTo(41,-11,42,10,26,10); c.lineTo(-6,10);
      c.bezierCurveTo(-22,10,-12,-8,3,-6); c.bezierCurveTo(14,-5,7,6,1,1);
      c.moveTo(57,16);c.bezierCurveTo(27,14,30,21,-25,17);
      c.moveTo(-42,9); c.quadraticCurveTo(-18,9,-11,-12);
      c.moveTo(-14,23); c.quadraticCurveTo(16,25,28,19); c.stroke();
      c.restore();
    }
    for(const [y,dy,col] of [[441,71,'#122933'],[446,2,'#b49560'],[452,1,'#967f55'],
      [491,3,'#bd9c68'],[500,12,'#761c20'],[507,2,'#c9955d']]) fill(y,dy,col);
    c.strokeStyle='#b59c6f';c.lineWidth=2;
    for(let i=0;i<32;i++){
      const x=i*32;
      c.beginPath(); c.moveTo(x,459); c.lineTo(x+25,459); c.lineTo(x+25,478);
      c.lineTo(x+13,478); c.lineTo(x+13,471); c.lineTo(x+19,471);
      c.moveTo(x+32,485); c.lineTo(x+6,485); c.lineTo(x+6,466); c.lineTo(x+18,466); c.stroke();
    }
    for(let x=0;x<w;x++) { c.fillStyle='rgba(2,8,15,'+rand()*.2+')'; c.fillRect(x,0,1,h); }
    for(let y=0;y<h;y+=2) fill(y,1,'rgba(235,236,195,'+rand()*.08+')');
    embroidery(c,0,0,w,h,true);
  });
  const panel=texture(1024,512,(c,w,h)=>{
    c.drawImage(brocade.image,0,0);
    for(const x of [0,w]){
      c.fillStyle='#741d24'; c.fillRect(x-14,0,28,h);
      c.fillStyle='#ae3e32'; c.fillRect(x-9,0,18,h);
      c.fillStyle='#daa761'; c.fillRect(x-12,0,2,h); c.fillRect(x+10,0,2,h);
    }
  });
  const bamboo = texture(2048,512,(c,w,h)=>{
    c.fillStyle='#80562e'; c.fillRect(0,0,w,h);
    for(let j=0;j<64;j++) for(let i=0;i<128;i++){
      let x=16*i,y=8*j;
      c.fillStyle='hsl('+(31+rand()*7)+' 49% '+(42+rand()*16+6*((i+j)%2))+'%)';
      c.fillRect(x,y,15,7.2);
      c.fillStyle='#ffe7a55a';
      if ((i+j)%2) c.fillRect(x+1,y,1,8);
      else c.fillRect(x,y,16,1);
    }
    for(let i=0;i<32;i++){
      c.fillStyle='#654325a0'; c.fillRect(i*64,0,8,h);
      c.fillStyle='#dfb879';c.fillRect(i*64+1,0,4,h);
      c.fillStyle='#f9d99c';c.fillRect(i*64+2,0,1.7,h);
    }
    for(const y of [114,300,462,476,483,499]) {
      c.fillStyle='#66361d';c.fillRect(0,y,w,4);
      c.fillStyle='#e6bb71';c.fillRect(0,y,w,1.8);
    }
    for(let i=0;i<1400;i++){
      c.fillStyle='rgba(46,27,13,'+rand()*.22+')'; c.fillRect(rand()*w,rand()*h,1+rand()*4,32+80*rand());
    }
  });
  const silk = mat(0xffffff,.58,0,brocade), straw=mat(0xf3e4ca,.84,0,bamboo);
  silk.side=straw.side=T.DoubleSide;
  const gold=mat(0xd1a35b,.41,.63), jade=mat(0x65b594,.24,.18), leather=mat(0x311f1c,.52);
  const dark=mat(0x101f2b), boot=mat(0x201e20,.56), red=mat(0x9f2628,.65),
        cream=mat(0xdfcda6), skin=mat(0xc88e6d), lips=mat(0x965548), hair=mat(0x191519,.54),
        hairSheen=mat(0x302325,.45), white=mat(0xf4e1c5), teak=mat(0x61241a,.39);
  const ball=(p,m,x,y,z,rx,ry=rx,rz=rx,n=12)=>{
    const o=mesh(p,new T.SphereGeometry(1,n,Math.max(5,n/2|0)),m,x,y,z);
    o.scale.set(rx,ry,rz);return o;
  };
  const cord=(p,m,r,...points)=>mesh(p,new T.TubeGeometry(
    new T.CatmullRomCurve3(points.map(a=>v(...a))),max(6,(points.length-1)*4),r,6,false),m);
  // A tailored horizontal cross section is [height, half width, half depth, z, x].
  function loft(parent,m,rings,n=24,deform=null,arc=pi) {
    const g=new T.BufferGeometry(),pos=[],uv=[],ix=[];
    const height=rings.at(-1)[0]-rings[0][0];
    for(let j=0;j<rings.length;j++){
      const [y,rx,rz,z=0,x=0]=rings[j],h=(y-rings[0][0])/height;
      for(let i=0;i<=n;i++){
        const u=i/n,t=(2*u-1)*arc;
        const a=[x+rx*sin(t),y,z+rz*cos(t)];
        if(deform)deform(a,t,h,j);
        pos.push(...a); uv.push(u,h);
        if (i<n && j<rings.length-1){
          const k=j*(n+1)+i;
          ix.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1);
        }
      }
    }
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(ix); g.computeVertexNormals();
    return mesh(parent,g,m);
  }
  const band=(parent,m,y,rx,rz,d,z=0,x=0)=>{
    const edge=min(.002,d*.19);
    return loft(parent,m,[[y-d/2,rx-edge,rz-edge,z,x],[y-d/2+edge,rx,rz,z,x],
                         [y+d/2-edge,rx,rz,z,x],[y+d/2,rx-edge,rz-edge,z,x]],min(28,max(12,Math.ceil(rx*160))));
  };
  function pleats(amount,count) {
    return (a,t,h)=>{
      const wave=(sin(t*count+3*h)+.45*sin(t*count*2-4*h)+.32*cos(t*3+9*h))*amount;
      a[0]+=sin(t)*wave; a[2]+=cos(t)*wave;
    };
  }

  // Continuous pleated skirt. Each vertex follows the nearest knee and shin.
  const cloth=mat(0xffffff,.61,0,panel);
  cloth.side=T.DoubleSide;
  const rings=[];
  for(let i=0;i<=17;i++){
    const t=i/17;
    rings.push([.323+.698*t,.173+.135*(1-t)**1.28,.118+.106*(1-t)**1.4,.015*(1-t)]);
  }
  const pleat=pleats(.0093,13);
  const robe=loft(body,cloth,rings,88,(a,t,h)=>{
    pleat(a,t,h);
    const fold=.0057*(sin(8*t+1.8*h)+.48*sin(24*t-1.3*h))*(1-.43*h)
    a[0]+=fold*sin(t);a[2]+=fold*cos(t)
    a[1]+=(.017*sin(3*t+2)-.027*cos(t))*(1-h)**2;
  });
  const attr=robe.geometry.attributes.position;
  attr.setUsage(T.DynamicDrawUsage);
  const base = attr.array.slice(), weights=[];
  for(let i=0;i<attr.count;i++){
    const x=attr.getX(i), y=attr.getY(i), z=attr.getZ(i);
    weights.push([min(1,max(0,(x+.15)/.30)),min(1,max(0,(z+.16)/.32)),max(0,(.945-y)/.66)]);
  }
  // Sash, leather girdle, jade buckle and bronze rivets.
  loft(body,red,[[.928,.176,.116],[.934,.205,.151],[1.07,.205,.151],[1.075,.154,.095]],32);
  for(const y of [.934,.951,1.055,1.069])band(body,red,y,.211,.156,.011);
  band(body,leather,1.003,.215,.162,.074);
  for(const y of [.97,1.034]) band(body,gold,y,.217,.164,.004);
  for(let i=0;i<16;i++) ball(body,gold,.215*sin(i*pi/8),1.002,.162*cos(i*pi/8),.0075,.0075,.0075,8);
  ball(body,gold,0,1.003,-.163,.058,.042,.013);
  ball(body,jade,0,1.003,-.175,.041,.029,.008);
  ball(body,gold,0,1.003,-.183,.01,.01,.003);
  // Fitted overlapping collar, with the upper lapel continuing to the sash.
  const gathers=pleats(.0034,11)
  const drape=(pt,t,h)=>{
    gathers(pt,t,h)
    const wrinkle=.0063*sin(h*37+sin(t*3.2)*3.46)*Math.max(0,1-h*1.35)
    pt[2]+=cos(t)*wrinkle;pt[0]+=sin(t)*wrinkle
    // Scoop the front opening beneath the lining, retaining the shoulder cap.
    pt[1]-=.046*max(0,min(1,(pt[1]-.326)/.091))*Math.exp(-(pt[0]**2)/.019)
  }
  loft(chest,silk,[[-.034,.155,.11],[.052,.17,.119],[.095,.175,.122],[.149,.185,.127],
    [.221,.203,.136,-.003],[.297,.222,.143,-.006],[.354,.229,.129],[.407,.211,.099],
    [.433,.161,.085],[.454,.085,.08],[.46,.054,.052]],60,drape);
  for (const side of [-1,1]){
    const upper=side===-1
    const rail=[[side*.069,.416,-.066],[side*.069,.391,-.112],
      [side*.042,.348,-.144],[side*.002,.296,upper?-.169:-.151],
      [-side*.077,.209,-.149],[-side*.127,.138,-.111],[-side*.154,.074,-.075]]
    if(!upper)rail.length=4
    for(const [fabric,width,shift,h] of [[dark,.061,0,0],[cream,.01,-side*.023,.009],
      [gold,.003,side*.022,.009],[red,.006,side*.016,.009]]){
      mesh(chest,facing(T,rail,width,shift,h),fabric)
    }
  }
  // Fold the collar back into the lining. All three bindings follow the
  // same rise behind the neck and the same shallow dip below the chin.
  const collar=(mat,rings)=>loft(chest,mat,rings,56,(p,a)=>{
    p[1]+=.021*cos(a)-.004+.002*sin(2*a)
  })
  collar(dark,[[.388,.121,.109],[.421,.116,.121],[.441,.114,.118],
    [.456,.107,.106],[.469,.097,.098],[.476,.083,.083],[.474,.062,.061]])
  collar(red,[[.447,.111,.113],[.45,.116,.116],[.459,.111,.108],[.461,.099,.102]])
  collar(gold,[[.451,.117,.117],[.453,.116,.116]])
  collar(cream,[[.473,.088,.088],[.476,.086,.086],[.479,.076,.074],
    [.479,.056,.054],[.472,.049,.048]])

  const face=portrait(T,head,atlas,0,23,true)
  for(const s of [-1,1]){
    for(let i=0;i<5;i++){
      const dx=.00093*i
      cord(head,i%3?hair:hairSheen,.00125,[s*(.066+dx),.164,-.043],
        [s*(.073+dx),.099,-.024],[s*(.069+dx),.054,-.008],[s*(.063+dx),.016-i*.003,-.021])
    }
  }
  const tail=rig(chest,0,.545,.112);
  loft(tail,hair,[[-.414,.006,.009,.102],[-.362,.025,.019,.098],[-.29,.038,.03,.079],
    [-.223,.042,.03,.07],[-.14,.043,.035,.06],[-.09,.032,.033,.034],
    [-.04,.033,.032,.016],[0,.047,.046],[.039,.018,.012]],38,pleats(.003,11));
  band(tail,red,-.049,.044,.044,.038,.022);
  band(tail,gold,-.041,.045,.045,.008,.02);
  for(const s of [-1,1]) {
    cord(tail,red,.007,[s*.03,-.055,.038],[s*.045,-.136,.084],[s*.047,-.222,.094],
      [s*.056,-.316,.112],[s*.032,-.416+.035*s,.125]);
    cord(tail,hairSheen,.003,[s*.01,-.064,.055],[s*.016,-.153,.095],
      [s*.009,-.238,.103],[s*.02,-.338,.12],[s*.01,-.39,.118]);
  }

  // Split bamboo ribs, two-ply braided edge, crown pin, chin cords.
  const hat=rig(head,0,.142);
  hat.name='Bamboo hat';
  hat.rotation.x=-.102;
  loft(hat,straw,[[0,.404,.404],[.025,.368,.368],[.074,.274,.274],[.134,.173,.173],
       [.187,.078,.078],[.207,.037,.037],[.209,.001,.001]],96,(a,t,h)=>{
    const f=.0016*sin(32*t)*(1-h);a[0]+=sin(t)*f; a[2]+=cos(t)*f;
  });
  for(const [y,r,m,d] of [[.003,.406,leather,.014],[.007,.408,gold,.003],[.02,.382,teak,.007],
      [.185,.085,teak,.012],[.193,.071,gold,.005],[.206,.043,leather,.009],[.211,.031,gold,.006]]){
    const ring = mesh(hat,new T.TorusGeometry(r,d/2,5,88),m,0,y,0);
    ring.rotation.x=pi/2;
  }
  ball(hat,gold,0,.219,0,.023,.015,.023);
  for(let i=0;i<16;i++){
    const t=i*pi/8;
    cord(hat,leather,.0035,[sin(t)*.11,.159,cos(t)*.11],[sin(t)*.27,.069,cos(t)*.27],[sin(t)*.406,0,cos(t)*.406]);
  }
  const chinCord=rig(head);
  for(const s of [-1,1]) cord(chinCord,leather,.0024,[s*.146,.248,-.024],[s*.083,.106,-.027],
    [s*.065,.047,-.060],[s*.047,.016,-.067],[0,.003,-.069]);
  ball(chinCord,jade,0,.002,-.069,.008);

  // Suspended jian. The weapon is rigid, the silk knot trails with the stride.
  const sword = rig(chest,-.044,.077,.241);
  sword.name='Sheathed sword';
  sword.rotation.z=-.662; sword.rotation.x=-.143;
  loft(sword,teak,[[-.604,.017,.01],[-.575,.023,.016],[-.3,.027,.017],[.336,.029,.019],[.346,.029,.018]]);
  for(const s of [-1,1]) cord(sword,gold,.002, [s*.014,-.59,.008],[s*.02,-.33,.013],[s*.023,.329,.013]);
  for(const [a,r,d] of [[-.588,.025,.035],[-.553,.025,.006],[-.333,.03,.024],
       [-.31,.028,.007],[.04,.032,.026],[.074,.031,.009],[.29,.033,.01],[.324,.033,.042],
       [.371,.025,.021],[.549,.025,.025],[.575,.027,.013]]) band(sword,gold,a,r,r*.73,d);
  ball(sword,gold,0,.352,0,.087,.023,.027);
  for(const s of [-1,1]){
    cord(sword,gold,.009,[s*.022,.364,0],[s*.055,.361,0],[s*.081,.341,0],[s*.075,.329,0]);
    ball(sword,jade,s*.047,.355,.02,.008);
  }
  ball(sword,jade,0,.351,.027,.019,.016,.006);
  band(sword,leather,.46,.018,.014,.177);
  for(let i=0;i<10;i++) {
    const wrap=band(sword,teak,0,.02,.016,.008);
    wrap.position.y=.39+i*.015;
    wrap.rotation.z=.18;
  }
  ball(sword,jade,0,.568,0,.024,.023,.019);
  const tassel=rig(sword,.012,.575,.015);
  cord(tassel,red,.003,[0,0,0],[.027,.005,.017],[.046,-.027,.023],[.044,-.072,.028]);
  ball(tassel,gold,.044,-.074,.029,.009);
  ball(tassel,jade,.044,-.091,.03,.012,.014,.012);
  band(tassel,gold,-.113,.011,.011,.014,.03,.044);
  loft(tassel,red,[[-.241,.018,.012,.043,.05],[-.174,.013,.012,.036,.046],
    [-.122,.011,.009,.031,.044],[-.111,.008,.007,.03,.044]],20,pleats(.002,7));
  const sling=rig(chest);
  cord(sling,leather,.011,[-.159,.076,.066],[-.098,.097,.16],[.002,.146,.228],
      [.121,.295,.154],[.193,.385,.066],[.172,.427,.001],[.142,.39,-.092],
      [.115,.314,-.151],[.012,.194,-.152],[-.156,.067,-.076]);

  const limbs=[];
  for(const s of [-1,1]){
    const shoulder=rig(chest,s*.192,.37,0), elbow=rig(shoulder,0,-.281);
    const sleeve=rig(shoulder)
    loft(sleeve,silk,[[-.32,.096,.116,.013],[-.309,.098,.122,.015],[-.273,.097,.119,.019],
      [-.251,.093,.117,.019],[-.219,.089,.101,.009],[-.204,.093,.108,.013],[-.181,.091,.103,.013],
      [-.155,.084,.096,.011],[-.132,.088,.099,.011],[-.116,.082,.089],
      [-.052,.086,.094],[-.011,.086,.094],[.016,.079,.09],[.037,.074,.079,0,-s*.011],
      [.055,.068,.069,0,-s*.029],[.07,.049,.055,0,-s*.044],
      [.072,.031,.044,0,-s*.065],[.071,.002,.003,0,-s*.091]],40,pleats(.0041,9));
    ball(sleeve,dark,0,-.292,.011,.09,.034,.107,20);
    loft(elbow,dark,[[-.156,.046,.05],[-.128,.052,.055],[-.108,.059,.065],
      [-.076,.067,.074],[.023,.069,.072],[.053,.049,.056]],32,pleats(.003,8));
    loft(elbow,leather,[[-.259,.038,.04],[-.235,.043,.047],[-.144,.06,.066],
      [-.127,.068,.069],[-.117,.07,.074]],24);
    for(const [y,r] of [[-.246,.044],[-.227,.047],[-.152,.062],[-.128,.07]])band(elbow,gold,y,r,r+.005,.005);
    ball(elbow,gold,s*.058,-.168,0,.007,.015,.013);
    loft(elbow,red,[[-.277,.018,.019],[-.276,.043,.044],[-.255,.043,.044],[-.252,.034,.036]],24);
    mesh(elbow,handMesh(T,s,true),skin,-s*.002,-.329,-.003)
    const thigh=rig(body,s*.092,.889,0),shin=rig(thigh,0,-.406),foot=rig(shin,0,-.406);
    foot.name=s===1?"Boot R":"Boot L";
    // The upper legs stay inside both layers of cloth. Only exposed lower legs are drawn.
    loft(shin,boot,[[-.435,.052,.059],[-.36,.049,.062],[-.302,.053,.06],[-.178,.058,.065,.005],
      [-.118,.049,.055],[-.088,.045,.052]],24);
    for(const y of [-.36,-.325,-.297])band(shin,leather,y,.055,.067,.016);
    loft(foot,boot,[[-.096,.002,.005,-.062],[-.089,.054,.133,-.062],[-.056,.058,.131,-.06],
      [-.034,.056,.128,-.057],[-.016,.054,.089,-.023],[.025,.049,.062],[.049,.047,.062]],24);
    band(foot,leather,-.089,.058,.135,.014,-.061);
    band(foot,leather,-.077,.061,.139,.009,-.061);
    ball(foot,boot,0,-.047,-.148,.045,.029,.049);
    limbs.push({s,shoulder,elbow,thigh,shin,foot,sleeve});
  }

  // Bake same-material decorations into rigid bone-local geometry for fewer draw calls.

  function batch(node){
    const byMaterial=new Map();
    for(const o of [...node.children]){
      if(o.isGroup){ batch(o);continue; }
      if(!o.isMesh || o===robe) continue;
      if(!byMaterial.has(o.material)) byMaterial.set(o.material,[]);
      byMaterial.get(o.material).push(o);
    }
    for(const [m,parts] of byMaterial) if(parts.length>1) {
      const geos=parts.map(o=>{o.updateMatrix(); node.remove(o); return o.geometry.applyMatrix4(o.matrix)});
      mesh(node,mergeGeometries(geos),m);
      for(const g of geos)g.dispose();
    }
  }
  batch(root);
  let phase=0, walk=0, climb=0;
  function legDrape(y,leg) {
    const t=max(0,min(1,(.889-y)/max(.08,.889-leg.kneeY)))
    const drop=max(0,min(1,(leg.kneeY-y)/max(.236,leg.kneeY-leg.ankleY)))
    const knee=leg.kneeZ*t
    return (knee+(leg.dz-leg.kneeZ)*drop)*.93-.011
  }
  const ramp = x => {
    const q=min(1,max(0,x));
    return q*q*(3-2*q);
  };
  const mix = (a,b,t) => a+(b-a)*t;
  const height = n => min(steps,max(0,n))*rise;
  function update(dt,speed,time,climbing=false,exterior=false){
    face(time)
    // Start from a standing pose before the umbrella or dining layer is applied.
    hat.visible=chinCord.visible=true;
    const smooth=1-Math.exp(-min(.1,dt)*14);
    walk+=(min(1,abs(speed)*1.55)-walk)*smooth;
    climb+=((climbing?1:0)-climb)*smooth;
    const run=ramp((abs(speed)-2.04)/1.33),pace=min(1,abs(speed)/2);
    const strideLength=1.025+.493*pace+.681*run-.21*climb;
    phase=(phase+dt*abs(speed)/strideLength)%1;
    // Index the support foot by its tread, independent of frame rate. The ankle sits
    // 6.1 cm behind the centre of the sole. Reversing direction reverses this arc.
    const yaw=root.rotation.y, facing=cos(yaw);
    const pStep=.5+(footZ-root.position.z+.061*facing)/tread;
    const k=Math.floor(pStep+.5), q=pStep-k+.5;
    const aligned=ramp((abs(facing)-.73)/.22);
    const onFlight=ramp((halfWidth-.08-abs(abs(root.position.x)-stairX))/.3)
      *ramp(pStep+1.55)*ramp(steps+1.55-pStep)
      *ramp((.4-abs(root.position.y-height(pStep)))/.20);
    const lock=aligned*onFlight;
    const a=phase*tau, stairAngle=pi*(.5+pStep*Math.sign(facing));
    const sway=mix(sin(a-.13),sin(stairAngle),lock)*walk;
    const step=mix(cos(a-.10),cos(stairAngle),lock)*walk, breath=sin(time*1.9);
    const armBeat=mix(cos(a-.24),cos(stairAngle-.17),lock)*walk;
    const stairY=height(mix(k,pStep,walk))-root.position.y
      -.024-walk*(.09-.028*sin(pi*q)**2);
    const support=sin(a-.17)**2;
    const bob=mix(-.065+.045*support,-.064+.086*cos(a+.45)**2,run);
    body.position.set(-(.024-.008*run)*sway,0,0);
    body.rotation.y=-.087*step;
    let pelvis=walk*bob+.003*breath
    const bridge=exterior&&abs(root.position.x)<1.62&&abs(root.position.z)<6.55
    for(const leg of limbs){
      stepTarget(leg,phase,strideLength,walk,run,true)
      const cap=underHip(leg,body.position.x,body.rotation.y,yaw,1,bridge,root.position.z,root.position.y,true)
      pelvis=softLimit(pelvis,cap)
    }
    body.position.y=mix(pelvis,stairY+.003*breath,lock)
    const hips=yaw+body.rotation.y;
    chest.rotation.y=.178*step+.021*armBeat;
    chest.rotation.z=-.022*sway;
    chest.rotation.x=-.059*walk-.008*breath-.047*climb-.11*run+.012*walk*sin(2*a);
    head.rotation.y=-.094*step+.046*sin(.87*time);
    head.rotation.x=.019*breath+.038*walk+.066*run-.014*walk*sin(2*a-.21);
    tail.rotation.z=.07+.055*sin(time*1.55)-.15*sway;
    tail.rotation.x=-.05-.13*walk-.054*step;
    tassel.rotation.z=.68+.23*sway+.044*cos(time*1.3);
    tassel.rotation.x=.048+.20*step;
    for(const limb of limbs){
      const {s,shoulder,elbow,sleeve}=limb;
      let lift=limb.lift;
      if (lock>0) {
        const free=((k&1)===0)===(s===1);
        let target=k, ground=height(k);
        if (free) {
          // Clear each riser vertically before carrying the toe across its lip.
          target+=walk*(2*ramp((q-.225)/.64)-1);
          const first=height(k)-height(k-1), second=height(k+1)-height(k);
          ground+=walk*(first*(ramp(q/.23)-1)+second*ramp((q-.16)/.38)+.052*sin(q*pi));
        }
        const offset=(pStep-target)*tread+sin(yaw)*body.position.x+sin(hips)*s*.092;
        limb.dz=mix(limb.dz,offset/cos(hips),lock);
        limb.dx*=1-lock;
        lift=mix(lift,ground-root.position.y,lock);
        limb.pitch*=1-lock;
      }
      const dy=.889+body.position.y-.096-lift;
      flexLeg(limb,dy,body.rotation.y,true,lock);
      // Dining IK can rotate all three axes, including those unused in the gait.
      shoulder.rotation.set(-.112+(.26+.15*run)*s*armBeat-.052*s-.27*run,
        -.055*s*walk,s*(.132+.015*breath+.042*walk+.016*sway));
      elbow.rotation.set(.302+.096*walk+.068*step*s+.65*run,0,-s*.048*walk);
      sleeve.rotation.set(.061*s*walk*sin(a-.42),.042*s*armBeat,.018*s*walk*cos(2*a-.29))
    }
    for(let i=0;i<attr.count;i++){
      const k=i*3,x=base[k],y=base[k+1],z=base[k+2];
      const [side,back,flow]=weights[i];
      const l=limbs[0],r=limbs[1];
      const lz=legDrape(y,l), rz=legDrape(y,r);
      const outer = side*(1-side)*4;
      const average = lz*(1-side)+rz*side;
      const width = abs(lz-rz);
      const shift = average*(.75-.10*outer) + (back-.5)*width*(.18+.68*outer);
      const drape = min(1,flow*1.7);
      const lift = max(0,(l.ankleY*(1-side)+r.ankleY*side)-.17)*flow*flow;
      const trail=flow*flow*(.028*step*(2*side-1)+.016*sway*cos(11*x)+.045*run)
      attr.setXYZ(i,x+flow*flow*(.018*sway+.005*sin(2*time+z*11)),
        y+flow*flow*(.018*walk*sin(a*2+8*x)+.005*breath)+.76*lift,
        z+shift*drape**.6+trail+flow*flow*(.008*walk+.014*sin(2*time+9*x))+.098*walk*drape*(back-.5));
    }
    attr.needsUpdate=true;
    robe.geometry.computeVertexNormals();
  }
  update(0,0,0,false);
  function holdParasol(holding,hand){
    hat.visible=chinCord.visible=!holding
    if (!holding) return
    const {shoulder,elbow}=limbs[1]
    shoulder.rotation.x=.161
    shoulder.rotation.z=.145
    elbow.rotation.x=1.45
    // The wrist is in the forearm frame. Keep the staff upright in the avatar frame.
    hand.set(-.023,-.35,-.008)
    root.worldToLocal(elbow.localToWorld(hand))
  }
  // Apply once after update() when carrying a takeaway basket. Keep room for its
  // handle beside the robe and damp the swing while preserving the resting angle.
  function leftWrist(out=new T.Vector3()){
    const {shoulder,elbow}=limbs[0]
    shoulder.rotation.z-=.14
    const rest=-.112+.052
    shoulder.rotation.x=rest+.65*(shoulder.rotation.x-rest)
    return root.worldToLocal(elbow.localToWorld(out.set(-.015,-.35,.002)))
  }
  const dine=diningPose(T,{root,body,chest,head,hat,chinCord,sword,sling,robe,tail,limbs,
    mat,cord,ball,band,rig,mesh,v,leather,cream,teak,gold,batch});
  return {root,update,holdParasol,dine,head,leftWrist};
}
