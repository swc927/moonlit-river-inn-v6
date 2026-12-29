import {browser,localPage} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const proof=process.argv.includes('--proof'),fps=24,seconds=46
const override=process.env.INN_FILE
const url=override?pathToFileURL(resolve(override)).href:localPage
const b=await browser(),issues=[],out=override?'dist/earlier':proof?'dist/circuit-proof':'dist/circuit-film'
mkdirSync(out,{recursive:true})
try{
  const p=await b.newPage({viewport:{width:proof?960:1440,height:proof?600:900}})
  p.on('pageerror',e=>issues.push(e.message))
  p.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,490))})
  p.on('request',r=>{if(/^https?:/.test(r.url()))issues.push(r.url())})
  await p.goto(url+'#check')
  await p.waitForFunction(()=>window.inn,null,{timeout:120000})
  await p.evaluate(fps=>{
    const {simulate,render,teleport,keys,setHour,renderer,read}=inn
    const click=id=>document.getElementById(id).click(),pi=Math.PI
    const wait=n=>{for(let k=0;k<n;k++)simulate(.025)}
    let last=-1
    window.record=(t,save)=>{
      const times=[0,4,7,10,13.5,16,18.5,21,23.5,26,28.5,31,34.5,38.5,42,46]
      const i=times.findIndex(end=>end>t)-1
      const u=(t-times[i])/(times[i+1]-times[i]),e=u*u*(3-2*u)
      const init=last!==i;last=i
      let camera
      const shot=(x,y,z,a,b,c,fov)=>{camera=cam=>{cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.fov=fov}}
      const place=(x,z,yaw=0,out=true,first=true)=>{
        if(init)teleport(x,0,z,yaw,.06,first,4.14,out)
      }
      keys.clear();setHour(19.78)
      if(i===0){
        place(0,7.51,0,false,false);keys.add('KeyW')
        shot(.36-.67*e,1.545+.48*u,10.06-4.13*u,0,2.818,-4.25,66)
      }else if(i===1){
        place(0,7,0,false)
        shot(2.18-.29*u,1.22+.19*e,9.47-.42*u,3.14,.728+.81*e,4,58)
      }else if(i===2){
        place(0,6.05,0,false)
        shot(1.36+.51*e,3.537+.22*u,6.45-.287*e,3.62,3.985,4.37,53)
      }else if(i===3){
        place(0,10.11,0,true,false)
        shot(-1.33+1.97*e,2.07+.44*u,13.89-2.77*u,0,1.894,-8,65)
      }else if(i===4){
        place(1.86,11.56,pi*.5)
        shot(3.18+.25*e,1.595,10.781+.827*u,4.13,1.137,11.21,45)
      }else if(i===5){
        place(-13.45,6.7,pi)
        shot(-14.126+.871*u,1.502,8.35+.22*e,-13.714,1.044,9.014,45)
      }else if(i===6){
        place(-8.7,-13.48)
        shot(-9.43+1.194*e,1.418,-14.319-.177*u,-8.75,1.196,-15.881,50)
      }else if(i===7){
        place(8.7,-13.48)
        shot(9.06-.79*e,1.565,-14.117-.281*u,8.68,1.366,-16.58,52)
      }else if(i===8){
        place(-1.64,-9.31)
        shot(-2.12+.94*e,1.477,-9.48-.125*u,-1.58,1.236,-10.35,43)
      }else if(i===9){
        setHour(8.53);place(0,8.21)
        if(init&&read().drizzle)click('weather')
        shot(-3.91-.95*e,1.021,5.258,-9.03,1.05,7.11,57)
      }else if(i===10){
        place(0,8.21)
        if(init)click('snow')
        shot(.85-1.57*e,3.28-.42*e,10.2-1.83*u,.03,2.39,-9,69)
      }else{
        if(init){
          const s=[12,39.1,105.3,117.6][i-11]
          if(i===11){
            click('snow');click('weather')
            teleport(8.45,0,5.32,0,.14,false,5.13,true)
            click('boat')
            for(let k=0;k<200&&!read().ride;k++)simulate(.025)
          }
          if(!read().ride)throw Error('Expected skiff')
          wait(Math.round(40*(s-read().ride.time)))
        }
        if(i===12)setHour(9.24)
        if(i===13)setHour(18.14)
        if(i===14)setHour(21)
      }
      simulate(.5/fps);simulate(.5/fps)
      if(!save)return ''
      render(camera)
      return renderer.domElement.toDataURL('image/jpeg',.958).split(',')[1]
    }
  },fps)
  const count=(override?31:seconds)*fps
  for(let i=0;i<count;i++){
    const sample=!proof||i%12===0
    const data=await p.evaluate(([t,s])=>record(t,s),[i/fps,sample])
    if(sample)writeFileSync(out+'/'+String(i).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
    if(i%(fps*4)===0)console.log(new Date().toISOString(),i/fps,'seconds captured')
  }
  assert.deepEqual(issues,[])
}finally{console.log(issues.slice(0,2));await b.close()}
