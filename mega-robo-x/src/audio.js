const tunes={
  jump:[300,470],wall:[400,710],dash:[190,85],shoot:[690,315],blast:[470,240,105],
  saw:[190,260,190],charge:[480,680,940],hit:[130],hurt:[190,120,90],boom:[110,70,50],
  next:[523,659],retry:[349,330],done:[523,659,784,1046],open:[392,523,784],
  respawn:[330,494,660],boss:[165,147,131],win:[392,523,659,784,659,784,1046]
}
export function audio(settings){
  let ctx,master
  function unlock(){
    try{
      if(!ctx){
        const Context=window.AudioContext||window.webkitAudioContext
        if(!Context) return
        ctx=new Context()
        master=ctx.createGain()
        master.connect(ctx.destination)
      }
      master.gain.value=settings.sound ? .06 : 0
      if(ctx.state==='suspended') ctx.resume().catch(()=>{})
    }catch{ /* Silent fallback */ }
  }
  function play(name){
    if(!master) return
    master.gain.value=settings.sound ? .06 : 0
    if(!settings.sound) return
    const length=['done','win','boss','retry'].includes(name) ? .115 : .049
    tunes[name]?.forEach((f,n)=>{
      const t=ctx.currentTime+n*length, o=ctx.createOscillator(),v=ctx.createGain()
      o.type=['boom','saw','hurt'].includes(name)?'sawtooth':'square'
      o.frequency.value=f
      v.gain.setValueAtTime(.65,t)
      v.gain.exponentialRampToValueAtTime(.001,t+length*1.5)
      o.connect(v);v.connect(master)
      o.start(t);o.stop(t+length*1.6)
    })
  }
  return {unlock,play}
}
