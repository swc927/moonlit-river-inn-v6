// Render a deterministic camera reel from the live meshes and the movement model.
import {browser,localPage} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
const proof=process.argv.includes('--proof'),fps=24
const b=await browser()
const out=proof?'dist/proof':'dist/film'
mkdirSync(out,{recursive:true})
try{
  const p=await b.newPage({viewport:{width:proof?880:1440,height:proof?550:900}})
  p.on('pageerror',e=>console.error(e))
  await p.goto(localPage+'#check')
  await p.waitForFunction(()=>window.inn,null,{timeout:90000})
  await p.evaluate(fps=>{
    const {simulate,render,teleport,keys,setHour,renderer}=inn
    const ease=x=>x*x*(3-2*x),lerp=(a,b,t)=>a+(b-a)*t
    let prior=-1
    window.frameAt=(t)=>{
      const shots=[0,5,10,14,19,26,30,34,39]
      const i=shots.findIndex(end=>end>t)-1
      let u=(t-shots[i])/(shots[i+1]-shots[i]),e=ease(u)
      const init=i!==prior;prior=i
      let camera=null
      function shot(x,y,z,a,b,c,fov){
        if(init)teleport(0,0,5,0,0,true)
        camera=cam=>{cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.fov=fov}
      }
      keys.clear()
      if(i===0){
        if(init)teleport(0,0,5.74,0,.033)
        setHour(5.52+4.4*e)
        if(t>=2.38&&t<4.23)keys.add('KeyW')
      }else if(i===1){
        setHour(10)
        const a=.81+.78*e
        shot(-4.4+1.43*Math.cos(a),1.56-.15*e,4.25+1.43*Math.sin(a),-4.4,.92,4.25,52-5*e)
      }else if(i===2){
        setHour(14)
        const a=2.13+.78*e
        shot(4.4+1.51*Math.cos(a),1.39+.33*e,4.25+1.51*Math.sin(a),4.4,.97,4.25,48)
      }else if(i===3){
        setHour(16.4+e*.7)
        shot(-.35+.51*e,1.58+.14*e,-2.34-2.57*e,0,1.6-.53*e,-6.46+.51*e,55-7*e)
      }else if(i===4){
        if(init)teleport(3.42,0,1.46,0,-.045,false,4.03)
        setHour(17.12+2.48*e)
        if(t<25.53)keys.add('KeyW')
      }else if(i===5){
        setHour(19.62)
        shot(-.14+.21*e,5.61,-5.76-.75*e,0,5.89,-8.13,65-12*e)
      }else if(i===6){
        setHour(20.3)
        shot(-.65+1.3*e,5.81,-5.77+.41*e,.42-.84*e,1.83,2.6,68)
      }else{
        if(init)teleport(0,0,5.74,0,.033)
        setHour(21)
        camera=cam=>{cam.position.set(.73*(1-e),2.28-.157*e,9.17+.72*e);cam.lookAt(0,2.24-.55*e,-4);cam.fov=61-3*e}
      }
      simulate(.5/fps);simulate(.5/fps);render(camera)
      return renderer.domElement.toDataURL('image/jpeg',.955).split(',')[1]
    }
  },fps)
  let i=0
  for(;i<39*fps;i++){
    const sample=!proof||i%(1.5*fps)===0
    if(!sample&&(i<19*fps||i>=26*fps))continue
    const data=await p.evaluate(t=>frameAt(t),i/fps)
    if(sample)writeFileSync(out+'/'+String(i).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
    if(i%(fps*3)===0)console.log(i/fps,'seconds captured')
  }
}finally{await b.close()}
