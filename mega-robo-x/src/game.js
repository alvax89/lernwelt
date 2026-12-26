import {arenaX,endX,floorY,W,stations,counts,solids,overlap,clamp} from './level.js'
import {player,move} from './physics.js'
import {inventory,equip,heal,refill} from './inventory.js'
import {defaults} from './settings.js'
import {quiz,attempt} from './math.js'
import {enemies,enemy,patrol,damage} from './enemies.js'
import {boss,bossStep} from './boss.js'
import {advance,trigger} from './weapons.js'

export function game(settings={...defaults},rng=Math.random,fx=()=>{}){
  return {scene:'title',player:player(),items:inventory(),settings,rng,fx,
    open:{},enemies:enemies(),shots:[],hostile:[],particles:[],trails:[],drops:[],
    math:null,boss:null,won:false,checkpoint:false,frame:0,combatTime:0,cam:{x:0,y:172},
    selected:0,connected:false,notice:'',noticeTime:0}
}
export function screen(g,scene,index=0){
  g.scene=scene
  g.selected=index
  g.noticeTime=0
  g.player.charge=0
}
const playScene=g=>g.won?'practice':'play'
function note(g,msg,symbol){
  g.notice=msg
  g.noticeIcon=symbol
  g.noticeTime=105
}
export function nearby(g){
  const p=g.player
  return p.grounded && p.y+p.h===floorY && stations.find(s=>!g.open[s.kind] &&
    Math.abs(p.x+7-(s.x+(s.gate?0:8)))<37)
}
// Preview only on interaction. Use copies so walls, patrols and rebounds
// follow the same rules as combat without advancing the paused world.
function shotOnTarget(g){
  if(!g.shots.length) return false
  const blocks=solids(g)
  return g.shots.some(shot=>{
    const targets=g.enemies.filter(e=>e.hp && e.type!=='target' && !shot.hit.has(e))
      .map(e=>({...e}))
    if(!targets.length) return false
    const b={...shot}
    while(b.life>1 && Math.abs(b.x-g.player.x)<430){
      advance(b,blocks)
      if(!b.life) break
      for(const e of targets){
        if(Math.abs(e.x-g.player.x)<285) patrol(e,g.player,blocks,[])
        if(overlap(b,e)) return true
      }
    }
    return false
  })
}
export function safe(g){
  const p=g.player
  return p.grounded && !g.boss && !p.hurt && !g.combatTime &&
    !g.enemies.some(e=>e.hp && e.type!=='target' && Math.abs(e.y-p.y)<56 &&
      Math.abs(e.x-p.x)<(e.type==='cat'?165:82)) &&
    !g.hostile.some(b=>Math.abs(b.y-p.y)<44 &&
      (Math.abs(b.x-p.x)<32 || (p.x-b.x)*Math.sign(b.vx)>0 &&
        Math.abs(b.x-p.x)<Math.abs(b.vx)*b.life+20)) && !shotOnTarget(g)
}
export function openMath(g,kind){
  if(!Object.hasOwn(counts,kind) || !safe(g) || g.math) return false
  g.math=quiz(kind,g.settings,g.rng)
  g.mathReturn=g.scene==='inventory'?'inventory':playScene(g)
  screen(g,'math')
  g.fx('open')
  return true
}
export function answer(g,index){
  if(!g.math) return
  const q=g.math,kind=q.kind,result=attempt(q,index,g.settings,g.rng)
  g.fx(result)
  if(result==='retry') return
  g.selected=0
  if(result!=='done') return
  if(kind==='dash') g.items.dash=true
  if(kind==='checkpoint'){
    g.checkpoint=true
    g.player.hp=g.player.maxHp
  }
  refill(g.items,kind)
  if(['dash','checkpoint','boss'].includes(kind)) g.open[kind]=true
  g.math=null
  screen(g,g.mathReturn)
  if(kind==='dash') note(g,'Shift  Dash bereit!','dash')
  else note(g,{checkpoint:'Gespeichert!',boss:'Tor offen!',station:'Voll!',tank:'Tank voll!',energy:'Energie voll!'}[kind])
}
export function startBoss(g){
  g.combatTime=0
  g.open.boss=true
  g.player.x=arenaX+28
  g.player.y=floorY-g.player.h
  Object.assign(g.player,{vx:0,vy:0,grounded:true,dashTime:0,dashAir:false})
  g.cam={x:arenaX,y:0}
  g.enemies=[]
  g.hostile=[]
  g.shots=[]
  g.math=null
  g.won=false
  g.boss=boss()
  screen(g,'play')
  g.fx('boss')
}
export function victory(g){
  if(!g.boss) return
  g.burst={x:g.boss.x+18,y:g.boss.y+18}
  g.boss=null
  g.shots=[]
  g.hostile=[]
  g.won=g.items.saw=true
  equip(g,'saw')
  g.items.energy=g.items.maxEnergy
  g.enemies=[enemy('target',arenaX+82,166),enemy('target',arenaX+295,166)]
  g.victory=150
  screen(g,'victory')
  g.fx('win')
}
export function respawn(g){
  g.combatTime=0
  g.player=g.checkpoint?player(1053,162):player()
  g.player.inv=100
  g.cam={x:g.checkpoint?910:0,y:g.checkpoint?0:172}
  g.shots=[]; g.hostile=[]; g.drops=[]; g.trails=[]; g.particles=[]
  g.enemies=enemies()
  g.boss=null
  g.fx('respawn')
}
export function hurt(g,source){
  const p=g.player
  if(p.inv || g.won) return
  p.hp--
  p.inv=94
  p.hurt=10
  p.vx=source.x>p.x?-1.95:1.95
  p.vy=-2.7
  p.grounded=p.dashAir=false
  p.dashTime=p.lock=p.charge=0
  g.fx('hurt')
}
function burst(g,x,y,n=11,color='#ffad42'){
  for(let k=0;k<n;k++){
    const angle=k*2.4
    g.particles.push({x,y,vx:Math.cos(angle)*(1+k%3),vy:Math.sin(angle)*2-1,life:18,color})
  }
}
function effects(g){
  const p=g.player
  if(p.slide && g.frame%3===0) burst(g,p.x+(p.wall>0?14:0),p.y+18,3,'#ffe971')
  if((p.dashTime || p.dashAir) && g.frame%2===0) g.trails.push({...p,life:9})
  g.trails=g.trails.filter(t=>--t.life)
  g.particles=g.particles.filter(t=>{
    t.x+=t.vx; t.y+=t.vy; t.vy+=.13
    return --t.life
  })
}
function combat(g,blocks){
  const p=g.player
  if(g.combatTime) g.combatTime--
  for(const e of g.enemies) if(e.sleep || Math.abs(e.x-p.x)<285) patrol(e,p,blocks,g.hostile)
  if(g.boss) bossStep(g.boss,p,g.hostile)
  const targets=g.boss?[g.boss]:g.enemies
  for(const b of g.shots){
    advance(b,blocks)
    for(const e of targets){
      if(!b.life || !e.hp || !overlap(b,e) || b.hit.has(e)) continue
      b.hit.add(e)
      if(!b.pierce) b.life=0
      if(e===g.boss && e.flash) continue
      const dead=damage(e,b.damage)
      if(e!==g.boss && e.type!=='target') g.combatTime=45
      if(e===g.boss) e.flash=e.phase==='rest'?7:18
      g.fx(dead?'boom':'hit')
      if(dead){
        burst(g,e.x+9,e.y+9)
        if(e===g.boss){ victory(g); return }
        if(e.type==='target') e.sleep=95
        else g.drops.push({x:e.x+4,y:e.y+5,w:10,h:10})
      }
    }
  }
  g.enemies=g.enemies.filter(e=>e.hp||e.sleep)
  g.shots=g.shots.filter(b=>b.life>0 && Math.abs(b.x-p.x)<430)
  for(const e of targets) if(e.hp && e.type!=='target' && overlap(p,e)) hurt(g,e)
  for(const b of g.hostile){
    advance(b,blocks)
    if(b.life && overlap(p,b)){ hurt(g,b); b.life=0 }
  }
  g.hostile=g.hostile.filter(b=>b.life>0)
  g.drops=g.drops.filter(d=>{
    if(!overlap(d,p)) return true
    p.hp=Math.min(p.hp+2,p.maxHp)
    g.fx('next')
    return false
  })
}
export const menus={title:[2,1],parents:[4,1],inventory:[8,2],math:[4,4],pause:[2,1]}
export function back(g){
  switch(g.scene){
    case 'parents': screen(g,g.parentReturn,g.parentReturn==='title'?1:6); break
    case 'math': g.math=null;screen(g,g.mathReturn);break
    case 'pause': case 'inventory': screen(g,playScene(g));break
    case 'victory': screen(g,'practice')
  }
}
export function choose(g,k){
  const s=g.scene
  if(s==='math') return answer(g,k)
  if(s==='parents'){
    if(k===3) return back(g)
    if(k===0) g.settings.limit=g.settings.limit===10?20:10
    if(k===1) g.settings.mixed=!g.settings.mixed
    if(k===2) g.settings.sound=!g.settings.sound
    g.onSettings?.(g.settings)
    g.fx('next')
  }else if((s==='title' && k===1)||(s==='inventory' && k===6)){
    g.parentReturn=s
    screen(g,'parents')
  }else if(s==='title'){ screen(g,'play');g.fx('open') }
  else if(s==='pause'){
    if(k===0) back(g)
    else screen(g,'inventory')
  }else if(s==='inventory'){
    if(k<2){
      if(equip(g,k?'saw':'blaster')) back(g)
      else note(g,'Besiege Mega-Krallus!')
    }
    if(k===2) {
      if(heal(g)){g.fx('done');back(g)}
      else note(g,g.items.tank?'Schon fit!':'Tank leer')
    }
    if(k===3 || k===4){
      if(!openMath(g,k===3?'tank':'energy')) note(g,'Erst sicher landen!')
    }
    if(k===5) note(g,g.items.dash?'Dash bereit!':'Finde die Kapsel!')
    if(k===7) back(g)
  }else if(s==='victory') back(g)
}
function menuInput(g,a){
  if(a.back || a.pause || (a.inventory && !a.confirm && g.scene==='inventory')) return back(g)
  if(g.scene==='math') for(let n=1;n<=4;n++) if(a['answer'+n]) return answer(g,n-1)
  const [count,cols]=menus[g.scene]
  const delta=a.right?1:a.left?-1:a.down?(cols===count?1:cols):a.up?(cols===count?-1:-cols):0
  g.selected=(g.selected+count+delta)%count
  if(a.confirm) choose(g,g.selected)
}
export function step(g,i={}){
  const a=i.pressed||{}
  g.connected=!!i.connected
  if(g.noticeTime) g.noticeTime--
  if(menus[g.scene]) return menuInput(g,a)
  if(g.scene==='victory'){
    if(g.victory%10===0 && g.victory>65)
      burst(g,g.burst.x+Math.sin(g.victory)*20,g.burst.y+Math.cos(g.victory)*16)
    effects(g)
    if(!--g.victory || a.confirm) back(g)
    return
  }
  if(a.pause) return screen(g,'pause')
  if(a.inventory) return screen(g,'inventory')
  const station=nearby(g)
  if(a.down && station && openMath(g,station.kind)) return
  const blocks=solids(g), p=g.player
  g.frame++
  move(p,i,blocks,g.items.dash,g.fx)
  trigger(g,i)
  combat(g,blocks)
  effects(g)
  if((p.y>248 && p.x>1200) || p.hp<=0) return respawn(g)
  if(!g.boss && !g.won && g.open.boss && p.x>=arenaX) return startBoss(g)
  if(!g.boss && !g.won){
    g.cam.x+=(clamp(p.x-144,0,endX-W)-g.cam.x)*.105
    g.cam.y+=(clamp(p.y-157,0,172)-g.cam.y)*.13
  }
}
