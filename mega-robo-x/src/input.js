const keys={
  left:['ArrowLeft','a'],right:['ArrowRight','d'],up:['ArrowUp','w'],
  down:['ArrowDown','s'],jump:['Space','z','k','w','ArrowUp'],
  shoot:['x','j','f'],dash:['ShiftLeft','ShiftRight','c','l'],
  inventory:['i','e','Tab','Enter'],pause:['Escape','p'],
  confirm:['Space','Enter','z','k'],back:['Escape'],
  ...Object.fromEntries([1,2,3,4].map(n=>['answer'+n,['Digit'+n,'Numpad'+n]]))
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
    const key=this.keyboard.get(e.code) ??
      (bindings.has(e.code)?e.code:e.key?.toLowerCase())
    if(!bindings.has(key)) return
    e.preventDefault?.()
    if(down && e.repeat) return
    if(down) this.keyboard.set(e.code,key)
    else this.keyboard.delete(e.code)
    this.update()
  }
  pointer(id,action){
    if(action) this.pointers.set(id,action)
    else this.pointers.delete(id)
    this.update()
  }
  poll(pads){
    const p=Array.from(pads||[]).find(p=>p && p.connected!==false)
    this.connected=!!p
    const button=n=>!!p?.buttons?.[n]?.pressed
    const x=p?.axes?.[0]||0, y=p?.axes?.[1]||0
    const pad={left:x<-.4||button(14),right:x>.4||button(15),up:y<-.4||button(12),
      down:y>.4||button(13),jump:button(0),shoot:button(2),dash:button(1)||button(5),
      inventory:button(9)||button(3),confirm:button(0),back:button(1)}
    if(this.waitForNeutral && p){
      this.waitForNeutral=!!(p.buttons?.some(b=>b?.pressed) || p.axes?.some(v=>Math.abs(v)>.4))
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
    const i={...this.held,pressed:this.pressed,released:this.released,connected:this.connected}
    this.pressed={}
    this.released={}
    return i
  }
}
