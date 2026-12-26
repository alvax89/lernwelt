import {Input} from './input.js'
import {game,step,screen,openMath,answer,startBoss,victory,back} from './game.js'
import {equip} from './inventory.js'
import {loadSettings,saveSettings} from './settings.js'
import {renderer} from './render.js'
import {audio} from './audio.js'
import {setup} from './ui.js'
import {solids,overlap,clamp,arenaX} from './level.js'

let storage
try {storage=window.localStorage} catch { /* Storage may be unavailable. */ }
const settings=loadSettings(storage), sound=audio(settings)
const g=game(settings,Math.random,sound.play)
g.onSettings=s=>saveSettings(storage,s)
const input=new Input(),view=renderer(document.getElementById('world'))
const ui=setup(g,input,sound.unlock)
function poll(){
  if(!ui.active()) return
  try{input.poll(navigator.getGamepads?.())}catch{input.poll([])}
}
window.addEventListener('gamepadconnected',poll)
window.addEventListener('gamepaddisconnected',poll)
let last,accumulator=0,t=0
const tick=1000/60
function frame(now){
  accumulator+=Math.min(now-(last??now),150)
  last=now
  poll()
  while(accumulator>=tick){
    step(g,input.read())
    accumulator-=tick
    t++
  }
  ui.update()
  view(g,t)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

function debugAnswer(correct){
  const q=g.math?.question
  if(q) answer(g,q.choices.findIndex(n=>(n===q.result)===correct))
}
window.__MRX={
  game:g,
  teleport(x,y){
    const p=g.player
    Object.assign(p,{x,y,vx:0,vy:0,dashTime:0,dashAir:false,lock:0})
    p.grounded=solids(g).some(b=>overlap({...p,y:y+.1},b)&&!overlap(p,b))
    p.coyote=p.grounded?6:0
    g.cam={x:clamp(x-144,0,arenaX),y:clamp(y-157,0,172)}
  },
  giveDash(){g.items.dash=g.open.dash=true},
  openMath(kind){return openMath(g,kind)},
  answerWrong(){debugAnswer(false)},
  answerCorrect(){debugAnswer(true)},
  startBoss(){startBoss(g)},
  defeatBoss(){victory(g)},
  equip(weaponId){return equip(g,weaponId)},
  openInventory(){if(['play','practice'].includes(g.scene)) screen(g,'inventory')},
  closeInventory(){if(g.scene==='inventory') back(g)},
  setTouch:ui.setTouch,
  state(){
    const {x,y,hp,weapon,color}=g.player
    return {scene:g.scene,player:{x,y,hp,weapon,color},mathOpen:!!g.math,
      bossHp:g.boss?.hp??0,unlocked:{dash:g.items.dash,saw:g.items.saw},
      checkpoint:g.checkpoint,energy:g.items.energy,tank:g.items.tank,won:g.won}
  }
}
