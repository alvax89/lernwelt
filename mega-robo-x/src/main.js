import {Input} from './input.js'
import {game,step,screen,openMath,answer,startBoss,victory,back,selectStage,startStage} from './game.js'
import {equip,loadProgress,saveProgress,maxHealth} from './inventory.js'
import {loadSettings,saveSettings} from './settings.js'
import {renderer} from './render.js'
import {audio} from './audio.js'
import {setup} from './ui.js'
import {solids,overlap,clamp,arenaX,stages,stageById} from './level.js'

let storage
try {storage=window.localStorage} catch { /* Storage may be unavailable. */ }
const settings=loadSettings(storage), sound=audio(settings)
const g=game(settings,Math.random,sound.play,loadProgress(storage))
g.save=()=>saveProgress(storage,g.items)
g.onSettings=s=>saveSettings(storage,s)
const input=new Input(),view=renderer(document.getElementById('world'))
const ui=setup(g,input,sound.unlock)
function poll(){
  if(!ui.active()) return
  const previous=input.pad
  try{input.poll(navigator.getGamepads?.())}catch{input.poll([])}
  if(!input.connected && Object.values(previous).some(Boolean) && g.scene==='play'){
    // Verbindungsabbruch beim Laden oder Springen ist kein Loslassen der Taste.
    input.reset()
    screen(g,'pause')
  }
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
  gotoStageSelect(){selectStage(g)},
  startStage(id){if(!stageById(id)) return false; startStage(g,id);return true},
  toBoss(id){if(!stageById(id)) return false; startStage(g,id);startBoss(g);return true},
  unlockAll(){
    for(const {id,weapon,upgrade} of stages){
      if(!g.items.cleared.includes(id)) g.items.cleared.push(id)
      if(weapon){
        g.items[weapon]=g.items[upgrade]=true
        if(!g.items.hearts.includes(id)) g.items.hearts.push(id)
      }
    }
    g.items.tank=true
    g.player.hp=g.player.maxHp=maxHealth(g.items)
  },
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
  openInventory(){if(g.scene==='play') screen(g,'inventory')},
  closeInventory(){if(g.scene==='inventory') back(g)},
  setTouch:ui.setTouch,
  state(){
    const {x,y,hp,weapon,color}=g.player
    return {stage:g.level.id,scene:g.scene,player:{x,y,hp,weapon,color},mathOpen:!!g.math,
      bossHp:g.boss?.hp??0,unlocked:{dash:g.items.dash,saw:g.items.saw},
      checkpoint:g.checkpoint,energy:g.items.ammo[weapon]??20,tank:g.items.tank,won:g.won}
  }
}
