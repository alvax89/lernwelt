const keys={
  left:['ArrowLeft','a'],right:['ArrowRight','d'],up:['ArrowUp','w'],
  down:['ArrowDown','s'],jump:['Space','z','k','w','ArrowUp'],
  shoot:['x','j','f'],dash:['ShiftLeft','ShiftRight','c','l'],
  inventory:['i','e','Tab'],prev:['q'],next:['r'],pause:['Escape','p'],
  confirm:['Space','Enter','z','k'],back:['Escape'],testExit:['Enter','Escape'],
  ...Object.fromEntries([1,2,3,4,5].map(n=>['answer'+n,['Digit'+n,'Numpad'+n]]))
}
const bindings=new Set(Object.values(keys).flat())
export class Input {
  constructor(){
    this.keyboard=new Map()
    this.pointers=new Map()
    this.pad={}
    this.connected=false
    this.reset(false)
  }
  reset(waitForNeutral=true){
    this.waitForNeutral=waitForNeutral
    this.keyboard.clear()
    this.pointers.clear()
    this.pad={}
    this.held={}
    this.pressed={}
    this.released={}
  }
  key(e,down){
    // Physische Tasten für die Steuerung, auf QWERTZ zählt das aufgedruckte Z.
    const code=e.code||e.key
    const printed=e.key?.toLowerCase()
    const letter=/^Key[A-Z]$/.test(code)?code.slice(3).toLowerCase():printed
    const swap=(code==='KeyY' && printed==='z') || (code==='KeyZ' && printed==='y')
    const key=this.keyboard.get(code) ?? (bindings.has(code)?code:swap?printed:letter)
    if(!bindings.has(key)) return
    e.preventDefault?.()
    if(down && e.repeat) return
    if(down) this.keyboard.set(code,key)
    else this.keyboard.delete(code)
    this.update()
  }
  pointer(id,action){
    if(action) this.pointers.set(id,action)
    else this.pointers.delete(id)
    this.update()
  }
  poll(pads){
    const p=Array.from(pads||[]).find(p=>p && p.connected!==false &&
      (p.mapping==='standard' || p.mapping===undefined))
    this.connected=!!p
    const button=n=>!!p?.buttons?.[n]?.pressed
    const x=p?.axes?.[0]||0, y=p?.axes?.[1]||0
    // Getrennte Ein- und Ausschaltschwelle gegen Menüschritte bei Stickzittern.
    const axis=(dir,value)=>value>(this.pad[dir] ? .30 : .40)
    const pad={left:axis('left',-x)||button(14),right:axis('right',x)||button(15),
      up:axis('up',-y)||button(12),down:axis('down',y)||button(13),
      jump:button(0),shoot:button(2),dash:button(1)||button(7),prev:button(4),next:button(5),
      inventory:button(9)||button(3),confirm:button(0),back:button(1),testExit:button(9)}
    this.raw={x,y,buttons:Array.from({length:16},(_,n)=>button(n))}
    if(this.waitForNeutral && p){
      this.waitForNeutral=Object.values(pad).some(Boolean)
    }
    this.pad=this.waitForNeutral?{}:pad
    this.update()
  }
  update(){
    const touch=new Set(this.pointers.values()),keyboard=new Set(this.keyboard.values())
    for(const [a,codes] of Object.entries(keys)){
      const active=!!this.pad[a] || touch.has(a) || codes.some(k=>keyboard.has(k))
      if(active && !this.held[a]) this.pressed[a]=true
      if(!active && this.held[a]) this.released[a]=true
      this.held[a]=active
    }
  }
  read(){
    const i={...this.held,pad:this.raw,pressed:this.pressed,released:this.released,connected:this.connected}
    this.pressed={}
    this.released={}
    return i
  }
}
