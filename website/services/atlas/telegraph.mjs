import {morse,pulses} from './signals.mjs'

// The site mixer owns the audio context, master mute and volume.
export function keySignal(ctx,output,code,volume,done){
 const voice=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+.025,unit=.065
 voice.frequency.value=632
 voice.connect(gain)
 gain.connect(output)
 gain.gain.value=0
 let end=start
 for(const [offset,length] of pulses(code)){
  const t=start+offset*unit
  end=t+length*unit
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(.2*volume,t+.005)
  gain.gain.setValueAtTime(.2*volume,end-.005)
  gain.gain.linearRampToValueAtTime(0,end)
 }
 voice.onended=()=>{gain.disconnect();voice.disconnect();done()}
 voice.start(start)
 voice.stop(end+.01)
 return ()=>{gain.disconnect();voice.stop()}
}
export function levels(){
 const values={mute:true,volume:0}
 window.dispatchEvent(new CustomEvent('lng-receiver-levels',{detail:values}))
 return values
}
export function enable(){
 if(levels().mute)window.dispatchEvent(new Event('lng-enable-sound'))
 if(!levels().volume){
  window.dispatchEvent(new Event('lng-mixer'))
  return false
 }
 return true
}
export function stopKey(){window.dispatchEvent(new Event('lng-stop-morse'))}
export function sendKey(text,done=()=>{}){
 window.dispatchEvent(new CustomEvent('lng-morse',{detail:{code:morse(text),done}}))
}
export function keyButton(button,text){
 let active=false
 const paint=()=>{button.textContent=active?'Stop Morse':levels().mute?'Enable sound & play Morse':'Play Morse'}
 const play=()=>{
  if(active){stopKey();return}
  if(!enable())return
  active=true
  paint()
  sendKey(text,()=>{active=false;paint()})
 }
 paint()
 button.addEventListener('click',play)
 window.addEventListener('lng-receiver-change',paint)
 return ()=>{
  if(active)stopKey()
  button.removeEventListener('click',play)
  window.removeEventListener('lng-receiver-change',paint)
 }
}
