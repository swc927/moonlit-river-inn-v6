import {browser,localPage} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const proof=process.argv.includes('--proof'),fps=24,seconds=42
const b=await browser(),errors=[],out=proof?'dist/preview':'dist/market-film'
mkdirSync(out,{recursive:true})
try{
  const p=await b.newPage({viewport:{width:proof?768:1440,height:proof?480:900}})
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,320))})
  await p.goto(localPage+'#check')
  await p.waitForFunction(()=>window.inn,null,{timeout:95000})
  await p.evaluate(fps=>{
    const {simulate,render,teleport,keys,setHour,renderer,read}=inn
    const ease=x=>x*x*(3-2*x)
    const click=id=>document.getElementById(id).click()
    let prior=-1
    window.frameAt=(t,save)=>{
      const shots=[0,4,7.25,9.5,12,16,18.5,21,23.5,27,31,36,42]
      const i=shots.findIndex(end=>end>t)-1
      const u=(t-shots[i])/(shots[i+1]-shots[i]),e=ease(u)
      const init=i!==prior;prior=i
      let camera=null
      function shot(x,y,z,a,b,c,fov){
        if(init)teleport(x,0,z,0,0,true,4.1,true)
        camera=cam=>{cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.fov=fov}
      }
      keys.clear();setHour(19.2)
      if(i===0){
        if(init)teleport(0,0,9.81,0,.068,false,4.13,true)
        if(u>.18&&u<.88)keys.add('KeyW')
        setHour(17.48+1.9*e)
      }else if(i===1){
        shot(2.55+.34*e,1.68-.21*e,10.78+.56*e,4.24,1.269,11.432,55)
      }else if(i===2){
        shot(-14.23+1.42*e,1.55,7.88,-13.42,1.18,9.12,48)
      }else if(i===3){
        shot(12.83+1.25*e,1.55,-7.71,13.35,1.52,-9,56)
      }else if(i===4){
        if(init)teleport(-8.7,0,-8.62,0,.047,true,4.14,true)
        if(u<.67)keys.add('KeyW')
        camera=cam=>cam.lookAt(-8.7+.41*e,1.44-.24*e,-15.66)
      }else if(i===5){
        shot(-9.48+1.19*e,1.5,13.91,-8.71,1.39,16.02,57)
      }else if(i===6){
        shot(9.16-1.43*e,1.34+.36*e,-13.685,8.72,1.386,-16.24,52)
      }else if(i===7){
        shot(8.14+1.14*e,1.44,13.91,8.77,1.3,16.19,52)
      }else if(i===8){
        shot(3.39,1.57,-14.45-1.63*e,.48,1.39,-14.27-2.08*e,69)
      }else if(i===9){
        if(init){teleport(0,0,9.47,0,.053,false,4.36,true);click('snow')}
        camera=cam=>{cam.position.set(.54+e,2.49,13.54-.87*e);cam.lookAt(0,1.36,-8);cam.fov=61}
      }else if(i===10){
        if(init){
          teleport(8.45,0,5.32,0,.08,false,4.13,true);click('boat')
          for(let j=0;j<250;j++)simulate(.025)
        }
      }else if(init){
        for(let j=0;j<556;j++)simulate(.025)
        if(!read().ride)throw new Error('Missing skiff')
      }
      simulate(.5/fps);simulate(.5/fps)
      if(!save)return ''
      render(camera)
      return renderer.domElement.toDataURL('image/jpeg',.948).split(',')[1]
    }
  },fps)
  for(let i=0;i<seconds*fps;i++){
    const sample=!proof||i%fps===0
    const data=await p.evaluate(([t,s])=>frameAt(t,s),[i/fps,sample])
    if(sample)writeFileSync(out+'/'+String(i).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
    if(i%(fps*5)===0)console.log(i/fps,'seconds captured')
  }
  assert.deepEqual(errors,[])
}finally{console.log(errors.slice(0,2));await b.close()}
