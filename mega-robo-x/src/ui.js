import {W,H} from './level.js'
import {controls} from './menu.js'
import {choose,back,screen,nearby,openMath} from './game.js'

export function setup(g,input,unlock){
  const byId=id=>document.getElementById(id)
  const overlay=byId('overlay'),toggle=byId('toggle'),touch=byId('touch')
  const buttons=Array.from(touch.querySelectorAll('button'))
  let signature='',enabled=false
  const playing=()=>g.scene==='play'||g.scene==='practice'
  function releaseTouch(){
    for(const id of input.pointers.keys()) input.pointer(id,null)
    for(const b of buttons) b.classList.remove('held')
  }
  function setTouch(value){
    enabled=!!value
    toggle.setAttribute('aria-pressed',String(enabled))
    touch.hidden=!enabled || !playing()
    if(!enabled) releaseTouch()
  }
  function update(){
    const boxes=controls(g)
    const newKey=g.scene+boxes.map(b=>b.label).join('|')
    if(signature!==newKey){
      signature=newKey
      overlay.replaceChildren()
      boxes.forEach(({x,y,w,h,label,action},k)=>{
        const b=document.createElement('button')
        b.setAttribute('aria-label',label)
        Object.assign(b.style,{left:x/W*100+'%',top:y/H*100+'%',width:w/W*100+'%',height:h/H*100+'%'})
        b.onpointerenter=e=>{
          if(e.pointerType==='mouse' && !action) g.selected=k
        }
        b.onclick=()=>{
          unlock()
          if(action==='use'){
            const station=nearby(g)
            if(station) openMath(g,station.kind)
          }else if(action==='back') back(g)
          else if(action) screen(g,action)
          else choose(g,k)
          update()
        }
        overlay.append(b)
      })
    }
    if(!playing() && !touch.hidden) releaseTouch()
    touch.hidden=!enabled||!playing()
    for(const b of buttons) if(b.dataset.action==='dash') b.disabled=!g.items.dash
  }
  for(const b of buttons){
    const action=b.dataset.action
    b.onpointerdown=e=>{
      e.preventDefault()
      b.setPointerCapture(e.pointerId)
      b.classList.add('held')
      input.pointer(e.pointerId,action==='up'?'jump':action)
    }
    b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{
      input.pointer(e.pointerId,null)
      b.classList.remove('held')
    }
  }
  window.addEventListener('pointerdown',unlock,{capture:true})
  let blurred=false
  const active=()=>!blurred && !document.hidden
  window.addEventListener('keydown',e=>{if(active()){unlock();input.key(e,true)}})
  window.addEventListener('keyup',e=>input.key(e,false))
  function suspend(){
    releaseTouch()
    input.reset()
    if(playing()) screen(g,'pause')
  }
  window.addEventListener('blur',()=>{blurred=true;suspend()})
  window.addEventListener('focus',()=>{blurred=false})
  document.addEventListener('visibilitychange',()=>{if(document.hidden) suspend()})
  window.addEventListener('contextmenu',e=>e.preventDefault())
  toggle.onclick=()=>setTouch(!enabled)
  setTouch(window.matchMedia('(pointer: coarse)').matches||'ontouchstart' in window)
  update()
  return {update,setTouch,active}
}
