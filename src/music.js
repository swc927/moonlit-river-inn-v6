import {kitchenSounds} from './foley.js'
// Start both sources from the initial user gesture. Each remembers where it
// left off, and is paused when its gain fades to zero outside its own scene.
export function setupSound($,assets){
  const effects=kitchenSounds()
  const names=['Still Waters','Rain on Porcelain']
  const sources=['Still-Waters.mp3','Rain-on-Porcelain.mp3'].map(n=>assets[n])
  const tracks=sources.map(src=>{const a=new Audio(src);a.loop=true;a.volume=0;return a})
  const voices=new Audio(assets['Teahouse.mp3'])
  voices.loop=true;voices.volume=0
  let bustle=.23
  const river=new Audio(assets['River.mp3'])
  river.loop=true;river.volume=0
  const patter=new Audio(assets['Canal-Rain.mp3'])
  patter.loop=true;patter.volume=0
  function rainOn(){if(voices.paused)voices.play().catch(()=>{});if(river.paused)river.play().catch(()=>{});if(patter.paused)patter.play().catch(()=>{})}
  function stop(){voices.pause();river.pause();patter.pause();tracks.forEach(a=>a.pause())}
  const urls=[null,null],labels=names.map(n=>n+' · Original instrumental')
  let slot=0,auto=true,playing=false,volume=.66,blend=0,wet=1,rain=true,rowing=false,splash=0
  function status(){
    $('music').setAttribute('aria-pressed',String(playing))
    $('music').querySelector('b').textContent=playing?'Playing':'Music'
    $('song').textContent=labels[slot]
    $('audioPlace').textContent=slot?'Porcelain Quay':'Moonlit River Inn'
  }
  function play(i){
    const src=tracks[i].src
    tracks[i].play().catch(e=>{
      if(e.name==='AbortError'||src!==tracks[i].src||i!==slot)return
      playing=false;stop();status()
      $('song').textContent='Playback failed. Choose a supported audio file or use the original.'
    })
  }
  function tick(dt,drizzle=rain,onboard=rowing){
    rowing=onboard;splash+=(Number(rowing)-splash)*Math.min(1,dt*2.7)
    effects.gain(playing?volume:0)
    voices.volume=volume*bustle
    river.volume=volume*splash
    rain=drizzle
    wet+=(Number(rain)-wet)*Math.min(1,dt*12)
    blend+=Math.sign(slot-blend)*Math.min(Math.abs(slot-blend),dt/1.65)
    patter.volume=volume*blend*wet
    tracks.forEach((a,i)=>{
      const gain=i?blend:1-blend
      a.volume=volume*Math.sin(gain*Math.PI*.5)*(i&&!urls[i]? .64:1)
      if(gain===0&&i!==slot&&!a.paused)a.pause()
    })
  }
  function toggle(){
    auto=false;playing=!playing
    if(playing)effects.enable()
    effects.gain(playing?volume:0)
    if(playing){play(slot);rainOn()}
    else stop()
    status()
  }
  function scene(out){
    const i=Number(out)
    if(i===slot)return
    slot=i
    if(playing)play(slot)
    else blend=slot
    tick(0);status()
  }
  function choose(file){
    auto=false
    const a=tracks[slot]
    if(urls[slot])URL.revokeObjectURL(urls[slot])
    urls[slot]=file?URL.createObjectURL(file):null
    a.src=urls[slot]||sources[slot]
    labels[slot]=file?file.name:names[slot]+' · Original instrumental'
    playing=true;effects.enable();play(slot);rainOn();tick(0);status()
  }
  $('music').onclick=toggle
  $('pick').onclick=()=>$('file').click()
  $('file').onchange=e=>{if(e.target.files[0])choose(e.target.files[0]);e.target.value=''}
  $('reset').onclick=()=>choose(null)
  $('volume').oninput=e=>{volume=Number(e.target.value);tick(0)}
  tick(0);status()
  return {get audio(){return tracks[slot]},tracks,patter,river,voices,effects,scene,tick,ambience(gain,dt){bustle+=(gain-bustle)*Math.min(1,dt*2.6)},start:()=>{if(auto){toggle();play(1-slot)}}}
}
