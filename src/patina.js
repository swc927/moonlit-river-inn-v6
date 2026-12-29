// Small-scale weather and carpentry maps for the canal houses. Layout noise
// lives here so changing a brush stroke does not move the rest of the village.
export function masonry(T,m,paint){
  let seed=824091
  const random=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
  const stains=paint(1024,1024,(c,w,h)=>{
    c.fillStyle='#888';c.fillRect(0,0,w,h)
    for(let i=0;i<7;i++){
      const src=document.createElement('canvas')
      src.width=src.height=8<<i
      const ctx=src.getContext('2d'),pixels=ctx.createImageData(src.width,src.height)
      for(let j=0;j<pixels.data.length;j+=4){
        const shade=random()*255
        pixels.data[j]=pixels.data[j+1]=pixels.data[j+2]=shade;pixels.data[j+3]=255
      }
      ctx.putImageData(pixels,0,0)
      c.globalAlpha=.72/(1+i*.4)
      c.drawImage(src,0,0,w,h)
    }
    c.globalAlpha=1
    for(let i=0;i<320;i++){
      const x=random()*w,y=random()*h,len=10+random()**3*300
      c.lineWidth=.6+random()*3
      c.strokeStyle=i%3?'#3119152c':'#f6edce36'
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+random()*4,y+len*.3,x+random()*6,y+len);c.stroke()
    }
    for(let i=0;i<16;i++){
      let x=random()*w,y=random()*h
      c.beginPath();c.moveTo(x,y)
      const direction=random()-.5
      for(let k=0;k<20;k++){
        x+=(random()+direction-.5)*14;y+=random()*10
        c.lineTo(x,y)
      }
      c.lineWidth=.6+random()*1.5;c.strokeStyle='#130d0797';c.stroke()
    }
  })
  stains.colorSpace=T.NoColorSpace
  const wall=m.Lime.clone()
  wall.onBeforeCompile=shader=>{
    shader.uniforms.weatherMarks={value:stains}
    shader.uniforms.underBrick={value:m.Masonry.map}
    shader.vertexShader='varying vec3 vBuilt;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vBuilt=position;`)
    shader.fragmentShader='uniform sampler2D weatherMarks,underBrick; varying vec3 vBuilt;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 metre=vec2(vBuilt.x+vBuilt.z,vBuilt.y);
      float patches=texture2D(weatherMarks,metre*vec2(.19,.235)).g;
      float drip=texture2D(weatherMarks,metre*vec2(.56,.09)).r;
      float age=.64*patches+.36*drip;
      float foot=1.-smoothstep(.13,2.27,vBuilt.y+.38*(age-.5));
      float damaged=1.-smoothstep(.311,.372,age-foot*.083);
      vec3 brick=texture2D(underBrick,metre*vec2(.26,.44)).rgb*.71;
      diffuseColor.rgb*=mix(vec3(.41,.442,.386),vec3(1.034,1.01,.981),smoothstep(.327,.561,age));
      diffuseColor.rgb=mix(diffuseColor.rgb,brick,damaged*.82);
      diffuseColor.rgb*=1.-.43*foot;
    `)
  }
  return wall
}

// A four-by-three atlas. Dark branches and shelves read as shadows through
// oiled paper. Some panels are covered by split bamboo or boards instead.
export function shutterAtlas(paint){
  let seed=5002
  const rnd=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
  return paint(1536,2048,(c,w,h)=>{
    for(let k=0;k<12;k++){
      const x=k%4*384,y=Math.floor(k/4)*680
      c.save();c.translate(x,y);c.beginPath();c.rect(0,0,384,680);c.clip()
      const edge=['#170f0c','#20120f','#16191b','#181819'][k%4]
      const glow=c.createRadialGradient(k%2?66:318,430,10,174,404,413)
      glow.addColorStop(0,['#ffd295','#e7b478','#a97958','#555752'][k%4])
      glow.addColorStop(.62,['#aa693e','#885339','#583a2c','#303739'][k%4])
      glow.addColorStop(1,edge)
      c.fillStyle=glow;c.fillRect(0,0,384,680)
      if(k===7||k===10||k===11){
        for(let j=0;j<6;j++){
          const x=j*64
          c.fillStyle=['#412f24','#392821','#4f3826','#3a2921'][(j+k)%4];c.fillRect(x,0,62,680)
          c.fillStyle='#8f6f4f';c.fillRect(x+1,4,2,668)
          c.fillStyle='#201b18';c.fillRect(x+58,0,4,680)
        }
        for(let i=0;i<1400;i++){
          c.fillStyle=i%3?'#cbb5981e':'#130a071e';c.fillRect(384*rnd(),680*rnd(),rnd()*2,39*rnd())
        }
        for(const by of [99,502]){
          c.fillStyle='#241a15';c.fillRect(0,by,384,41)
          c.fillStyle='#614337';c.fillRect(0,by,384,3)
          for(let j=0;j<6;j++){c.fillStyle='#9d7554';c.fillRect(27+j*64,by+16,7,7)}
        }
      }else{
        if(k===2||k===5||k===9){
          c.fillStyle='#160e0bc4'
          for(const by of [360,552]){
            c.fillRect(0,by,384,18)
            for(let j=0;j<4;j++){
              const x=52+j*94,h=47+80*rnd()
              c.beginPath();c.moveTo(x-19,by);c.bezierCurveTo(x-52,by-h*.8,x-16,by-h*.6,x-11,by-h)
              c.lineTo(x+11,by-h);c.bezierCurveTo(x+16,by-h*.6,x+52,by-h*.8,x+19,by);c.fill()
              c.fillRect(x-15,by-h,30,6)
            }
          }
        }
        if(k>=4){
          c.fillStyle='#1f120db0'
          const d=97+rnd()*365
          for(let j=0;j<d;j+=13)c.fillRect(0,j,384,10)
          for(let j=0;j<384;j+=39)c.fillRect(j,0,2,d)
          c.fillStyle='#452d1b';c.fillRect(0,d,384,24)
        }
        for(let i=0;i<5400;i++){
          c.fillStyle=i%2?'#f1dda026':'#35221730';c.fillRect(384*rnd(),680*rnd(),rnd()*1.7,4*rnd())
        }
        for(let j=0;j<680;j+=171){c.fillStyle='#1d130a30';c.fillRect(0,j,384,6)}
        c.lineWidth=12;c.strokeStyle='#1e130e'
        const n=k%3+3
        for(let i=1;i<n;i++)c.fillRect(384*i/n-5,0,11,680)
        c.beginPath()
        for(let i=1;i<n;i++){c.moveTo(i*384/n,0);c.lineTo(i*384/n,680)}
        for(const by of k%2?[115,335,563]:[101,197,478,578]){
          c.moveTo(0,by);c.lineTo(384,by)
        }
        c.stroke()
        if(k%3===0)for(const by of [52,627])for(let j=0;j<n;j++){
          c.save();c.translate((j+.5)*384/n,by);c.rotate(Math.PI/4)
          c.strokeRect(-32,-32,64,64);c.restore()
        }
        if(k===0||k===4){
          c.beginPath();c.arc(192,338,111,0,2*Math.PI);c.stroke()
          c.lineWidth=5;c.beginPath();c.arc(192,338,97,0,2*Math.PI);c.stroke()
        }
      }
      c.lineWidth=24;c.strokeStyle='#1b1210';c.strokeRect(12,12,360,656)
      c.strokeStyle='#946749';c.lineWidth=3;c.strokeRect(18,18,348,644)
      for(let i=0;i<150;i++){
        c.fillStyle=i%2?'#d5a67a52':'#241e174f'
        c.fillRect(rnd()<.5?rnd()*20:364+rnd()*18,rnd()*679,1+rnd()*2,1+rnd()*17)
      }
      c.restore()
    }
  })
}

// Four different sprays. The silhouettes and vane centres are painted once,
// then cut into cards at different angles against the actual rail or eave.
export function ivyAtlas(paint){
  let seed=702
  const random=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
  return paint(1536,768,c=>{
    for(let i=0;i<4;i++){
      c.save();c.translate(i*384,0);c.beginPath();c.rect(0,0,384,768);c.clip()
      for(let branch=0;branch<12;branch++){
        const x=24+328*random(),lean=(.5-random())*118
        const length=(.6+random()*.4)*(728-Math.abs(x-192)*1.71)
        let u=x,y=0
        for(let j=0;j<length/18;j++){
          const v=j*18/length,a=x+lean*v+23*Math.sin(8*v+x),b=18*j
          c.strokeStyle='#3f3821';c.lineWidth=3.5-2*v
          c.beginPath();c.moveTo(u,y);c.lineTo(a,b);c.stroke()
          c.save();c.translate(a,b);c.rotate((.24+random()*1.15)*(j%2?1:-1))
          const r=(22+random()*18)*(1.14-v*.59)
          c.scale(r/26,r/26)
          c.beginPath();c.moveTo(0,3);c.bezierCurveTo(24,-4,18,18,0,36)
          c.bezierCurveTo(-9,20,-26,-5,0,3);c.closePath()
          c.fillStyle=['#425226','#556928','#303e24','#69773a','#828845','#657d34'][(i+branch+Math.floor(random()*5))%6]
          c.fill();c.fillStyle='#33291b55';c.beginPath();c.moveTo(0,3)
          c.bezierCurveTo(-1,11,3,21,0,36);c.bezierCurveTo(-9,20,-26,-5,0,3);c.fill()
          c.restore();u=a;y=b
        }
      }
      c.restore()
    }
  })
}
