// Short non-looping signals share the radio fader and master mute.
export function soundAlarm(ctx,output,id,volume,done){
 const voice=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+.025
 voice.type=id==='bell'?'sine':'triangle'
 voice.connect(gain)
 gain.connect(output)
 gain.gain.value=0
 let end=start
 function pulse(offset,length,low,high){
  const t=start+offset
  end=t+length
  voice.frequency.setValueAtTime(low,t)
  if(high){
   voice.frequency.linearRampToValueAtTime(high,t+length*.55)
   voice.frequency.linearRampToValueAtTime(low,end)
  }
  gain.gain.setValueAtTime(0,t)
  gain.gain.linearRampToValueAtTime(.28*volume,t+.025)
  if(id!=='bell')gain.gain.setValueAtTime(.28*volume,end-.09)
  gain.gain.linearRampToValueAtTime(0,end)
 }
 if(id==='bell'){pulse(0,.55,830);pulse(.68,.55,830)}
 else if(id==='horn'){pulse(0,.9,183);pulse(1.13,.9,183)}
 else if(id==='siren'){pulse(0,1.48,380,850);pulse(1.5,1.48,380,850)}
 else{gain.disconnect();voice.disconnect();done();return ()=>{}}
 voice.onended=()=>{gain.disconnect();voice.disconnect();done()}
 voice.start(start)
 voice.stop(end+.01)
 return ()=>{voice.onended=null;gain.disconnect();voice.stop();voice.disconnect()}
}
export function signalAlarm(tone,owner,done=()=>{},manual=false){
 window.dispatchEvent(new CustomEvent('lng-alarm',{detail:{tone,owner,done,manual}}))
}
export function silence(owner){
 window.dispatchEvent(new CustomEvent('lng-stop-alarm',{detail:owner}))
}
