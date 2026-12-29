import {browser,localPage} from './browser.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const proof=process.argv.includes('--proof'),fps=24,seconds=46
const override=process.env.INN_FILE
const url=override?pathToFileURL(resolve(override)).href:localPage
const b=await browser(),issues=[],out=override?'dist/portrait-before':proof?'dist/portrait-proof':'dist/portrait-film'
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
      const times=[0,3.5,7,10,13.5,17.5,21,24,27.5,31,35,39,42,46]
      const i=times.findIndex(end=>end>t)-1
      const u=(t-times[i])/(times[i+1]-times[i]),e=u*u*(3-2*u)
      const init=last!==i;last=i
      let camera
      const shot=(x,y,z,a,b,c,fov)=>{camera=cam=>{cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.fov=fov}}
      const place=(x,z,yaw=0,out=true,first=true)=>{
        if(init)teleport(x,0,z,yaw,.06,first,4.14,out)
      }
      keys.clear();setHour(19.78)
      const talk=()=>{if(init)document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF',bubbles:true}))}
      if(i===0){
        place(0,6.9,0,false,false)
        shot(.68-.61*e,1.422+.06*e,5.94-.11*u,0,1.508,6.9,40-8*e)
      }else if(i===1){
        place(0,7.51,0,false,false);keys.add('KeyW')
        shot(1.45-.63*e,1.206+.23*u,10.328-6.75*u,0,1.18,7.26-6.75*u,54)
      }else if(i===2){
        place(0,6.05,0,false)
        shot(-4.78+.61*u,1.145+.044*e,4.31+.165*u,-4.49,1.04,3.14,39)
      }else if(i===3){
        setHour(8.61);place(0,9.63,0,true,false)
        keys.add('KeyW')
        shot(.49+.27*e,1.71+1.19*e,12.11-6.47*u,0,1.43+1.21*e,8.79-6.48*u,57)
      }else if(i===4){
        setHour(18.55);place(1.81,11.56,pi*.5);talk()
        shot(4.231-.088*u,1.394+.075*e,11.817-.473*u,4.99,1.446,11.56,39-5*e)
      }else if(i===5){
        place(-8.7,-13.48);talk()
        shot(-8.387-.336*e,1.488+.072*e,-15.558+.151*u,-8.7,1.5,-16.47,35)
      }else if(i===6){
        place(8.7,-13.48);talk()
        shot(8.355+.45*u,1.486,-15.377-.14*u,8.7,1.466,-16.47,38-4*e)
      }else if(i===7){
        setHour(10.12);place(0,8.21)
        shot(-2.04-1.73*u,1.066+.194*u,5.341,-9.03,1.09,7.22,51)
      }else if(i===8){
        setHour(8.6);place(3,6,pi*.5)
        if(init&&read().drizzle)click('weather')
        shot(3.84+2.379*u,1.06+.25*e,1.44,13.6,2.11,-3.67,65)
      }else{
        if(init){
          const s=[6.15,12,47.9,162.7][i-9]
          if(i===9){
            teleport(8.45,0,5.32,0,.14,false,5.13,true)
            click('boat')
            for(let k=0;k<200&&!read().ride;k++)simulate(.025)
          }
          if(!read().ride)throw Error('Expected skiff')
          wait(Math.round(40*(s-read().ride.time)))
        }
        if(i===9){
          setHour(9.24)
          shot(22+1.81*u,1.365+.295*u,-.25+.29*u,34.55,4.0,0,62)
        }
        if(i===10)setHour(17.94)
        if(i===11)setHour(18.36)
        if(i===12){
          setHour(20.11)
          if(init&&!read().drizzle)click('weather')
          shot(3.4+1.18*u,1.23+.23*u,1.32,13.3,2.41,-4,66)
        }
      }
      simulate(.5/fps);simulate(.5/fps)
      if(!save)return ''
      render(camera)
      return renderer.domElement.toDataURL('image/jpeg',.958).split(',')[1]
    }
  },fps)
  const count=seconds*fps
  for(let i=0;i<count;i++){
    const sample=!proof||i%12===0
    const data=await p.evaluate(([t,s])=>record(t,s),[i/fps,sample])
    if(sample)writeFileSync(out+'/'+String(i).padStart(4,'0')+'.jpg',Buffer.from(data,'base64'))
    if(i%(fps*4)===0)console.log(new Date().toISOString(),i/fps,'seconds captured')
  }
  assert.deepEqual(issues,[])
}finally{console.log(issues.slice(0,2));await b.close()}
