// Short, non-musical contact sounds. A gain shared with the room mix also
// silences decaying sounds if the player mutes part-way through an action.
export function kitchenSounds(){
  let audio,output,volume=0
  function gain(value){
    if(volume===value)return
    volume=value
    if(output)output.gain.setTargetAtTime(value,audio.currentTime,.008)
  }
  function enable(){
    if(!window.AudioContext)return
    if(!audio){
      audio=new AudioContext()
      output=audio.createGain()
      output.gain.value=volume;output.connect(audio.destination)
    }
    if(audio.state==='suspended')audio.resume().catch(()=>{})
  }
  function strike(at,f,h,decay,detune=0){
    const wave=audio.createOscillator(),env=audio.createGain()
    wave.frequency.value=f
    wave.frequency.exponentialRampToValueAtTime(f*(1+detune),at+decay)
    wave.connect(env);env.connect(output)
    env.gain.setValueAtTime(.00001,at)
    env.gain.exponentialRampToValueAtTime(h,at+.0025)
    env.gain.exponentialRampToValueAtTime(.00001,at+decay)
    wave.start(at);wave.stop(at+decay+.02)
  }
  function play(kind){
    if(!audio||!volume)return
    const at=audio.currentTime
    if(kind==='coin'){
      for(const t of [0,.062,.166]){
        const k=1+Math.random()*.14
        strike(at+t,3264*k,.046,.22);strike(at+t,5283*k,.028,.19)
        strike(at+t,1215*k,.034,.052)
      }
    }else if(kind==='pour'){
      const count=audio.sampleRate*.96
      const buf=audio.createBuffer(1,count,audio.sampleRate),data=buf.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=(Math.random()-.5)*.32*Math.sin(Math.PI*i/data.length)**.62
      const noise=audio.createBufferSource(),filter=audio.createBiquadFilter()
      filter.type='bandpass';filter.frequency.value=1870;filter.Q.value=.84
      noise.buffer=buf;noise.connect(filter);filter.connect(output);noise.start(at)
      for(let j=0;j<29;j++)strike(at+.032*j,470+14*j+Math.random()*490,.016,.062,.56)
    }else if(kind==='cup'){
      strike(at,612,.056,.071);strike(at,2936,.019,.44);strike(at,4050,.009,.23)
    }else{
      strike(at,951,.035,.053);strike(at+.029,1410,.026,.083)
    }
  }
  return {play,gain,enable}
}
