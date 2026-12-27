import {W,H} from './level.js'
import {controls} from './menu.js'
import {choose,back,screen,useStation} from './game.js'

export function setup(g,input,unlock){
  const byId=id=>document.getElementById(id)
  const overlay=byId('overlay'),touch=byId('touch')
  const buttons=Array.from(touch.querySelectorAll('button'))
  const cancelTouches=bindTouch(buttons,input,document,!!window.PointerEvent)
  let signature='',enabled=false
  const playing=()=>g.scene==='play'
  function releaseTouch(){
    cancelTouches()
    for(const id of input.pointers.keys()) input.pointer(id,null)
    for(const b of buttons) b.classList.remove('held')
  }
  function setTouch(value){
    enabled=!!value
    document.documentElement?.classList.toggle('touch-device',enabled)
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
          if(action==='use') useStation(g)
          else if(action==='back') back(g)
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
  window.addEventListener(window.PointerEvent?'pointerdown':'touchstart',unlock,{capture:true})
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
  setTouch(window.matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0)
  update()
  return {update,setTouch,active}
}

// Nur ein Ereignismodell pro Gerät. Auch nach einem Richtungswechsel bleibt
// der ursprüngliche Finger für das Loslassen zuständig.
export function bindTouch(buttons,input,doc,pointerEvents){
  const directions=['left','right','up','down']
  const fingers=new Set()
  const action=b=>b.dataset.action==='up'?'jump':b.dataset.action
  function set(id,key){
    input.pointer(id,key)
    const held=new Set(input.pointers.values())
    for(const b of buttons) b.classList[held.has(action(b))?'add':'remove']('held')
  }
  for(const b of buttons){
    const pad=directions.includes(b.dataset.action)
    function slide(id,x,y){
      if(!pad || !fingers.has(id)) return
      const target=doc.elementFromPoint(x,y)
      const dir=target?.dataset?.action
      set(id,directions.includes(dir)?action(target):null)
    }
    if(pointerEvents){
      b.onpointerdown=e=>{
        e.preventDefault()
        b.setPointerCapture(e.pointerId)
        fingers.add(e.pointerId)
        set(e.pointerId,action(b))
      }
      b.onpointermove=e=>{
        if(b.hasPointerCapture(e.pointerId)) slide(e.pointerId,e.clientX,e.clientY)
      }
      b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>{
        if(fingers.delete(e.pointerId)) set(e.pointerId,null)
      }
    }else{
      for(const event of ['touchstart','touchmove','touchcancel','touchend']){
        b.addEventListener(event,e=>{
          e.preventDefault()
          for(const v of e.changedTouches){
            if(event==='touchmove') slide(v.identifier,v.clientX,v.clientY)
            else if(event==='touchstart'){
              fingers.add(v.identifier)
              set(v.identifier,action(b))
            }else if(fingers.delete(v.identifier)) set(v.identifier,null)
          }
        },{passive:false})
      }
    }
  }
  return ()=>fingers.clear()
}
