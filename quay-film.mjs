// 40-second alternate trailer. The central gate and bridge shots use the
// same movement, geometry and sky as the offline walk.
import {browser,localPage} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
const proof=process.argv.includes('--proof'),fps=24
const b=await browser()
const out=proof?'dist/quay-proof':'dist/quay-film'
mkdirSync(out,{recursive:true})
try{
  const p=await b.newPage({viewport:{width:proof?880:1440,height:proof?550:900}})
  p.on('pageerror',e=>console.error(e))
  p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,480))})
  await p.goto(localPage+'#check')
  await p.waitForFunction(()=>window.inn,null,{timeout:90000})
  await p.evaluate(fps=>{
    const {simulate,render,teleport,keys,setHour,renderer}=inn
    const ease=x=>x*x*(3-2*x)
    let prior=-1
    window.frameAt=(t,save)=>{
      const shots=[0,3.5,9.25,13.25,18.25,22.25,26.25,30.25,34.75,40]
      const i=shots.findIndex(end=>end>t)-1
      const u=(t-shots[i])/(shots[i+1]-shots[i]),e=ease(u)
      const init=i!==prior;prior=i
      let camera=null
      function shot(x,y,z,a,b,c,fov){
        if(init)teleport(0,0,9,0,0,true,4.12,true)
        camera=cam=>{cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.fov=fov}
      }
      keys.clear()
      if(i===0){
        if(init)teleport(0,0,5.74,0,.033)
        setHour(19.2)
        camera=cam=>{cam.position.set(-.55+.55*e,2.27-.15*e,9.94-.21*e);cam.lookAt(0,1.62,-4);cam.fov=60-2*e}
      }else if(i===1){
        if(init)teleport(0,0,5.15,Math.PI,.064)
        setHour(19.2)
        if(u<.87)keys.add('KeyW')
      }else if(i===2){
        setHour(17.53)
        shot(1.48+.62*e,1.64+.374*e,9.6-2.68*e,4.53,1.43,8,58)
      }else if(i===3){
        if(init)teleport(0,0,8.67,0,.062,false,4.14,true)
        setHour(17.7+e*1.82)
        if(u<.883)keys.add('KeyW')
      }else if(i===4){
        setHour(19.52)
        shot(1.52+.9*e,3.31-.75*e,-.35+.86*e,10.9,.9,-.99,65-8*e)
      }else if(i===5){
        setHour(19.52)
        shot(4.71+2.32*e,1.14+.28*e,2.16,7.3,.61,-2.5,59)
      }else if(i===6){
        setHour(18.87)
        shot(-2.35+4.6*e,1.49+.16*e,-8.74,0,1.38,-11.01,53)
      }else if(i===7){
        setHour(18.87)
        shot(-1.83+1.44*e,1.72-.29*e,-9.16,-3.23,1.55,-11.29,56-8*e)
      }else{
        if(init)teleport(0,0,9.89,0,.068,false,4.14,true)
        setHour(19.37)
        camera=cam=>{cam.position.set(1.25-.63*e,2.83-.42*e,13.34+.39*e);cam.lookAt(0,1.22,-8.1);cam.fov=62-3*e}
      }
      simulate(.5/fps);simulate(.5/fps)
      if(!save)return ''
      render(camera)
      return renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
    }
  },fps)
  for(let i=0;i<40*fps;i++){
    const sample=!proof||i%fps===0
    const data=await p.evaluate(([t,s])=>frameAt(t,s),[i/fps,sample])
    if(sample)writeFileSync(out+'/'+String(i).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
    if(i%(fps*5)===0)console.log(i/fps,'seconds captured')
  }
}finally{await b.close()}
