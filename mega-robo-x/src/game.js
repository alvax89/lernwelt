import {arenaX,endX,floorY,W,stages,level,counts,solids,overlap,clamp,standing,platforms,terrain} from './level.js'
import {player,move} from './physics.js'
import {inventory,equip,heal,refill,maxHealth,weapons,cycle} from './inventory.js'
import {defaults} from './settings.js'
import {quiz,attempt} from './math.js'
import {enemies,patrol,damage} from './enemies.js'
import {boss,bossStep,hitBoss} from './boss.js'
import {advance,trigger} from './weapons.js'

export function game(settings={...defaults},rng=Math.random,fx=()=>{},items=inventory()){
  const g={items,settings,rng,fx,connected:false,notice:'',frame:0}
  startStage(g,'intro')
  screen(g,'title')
  return g
}
export function selectStage(g){
  g.math=null
  const next=stages.findIndex(s=>!g.items.cleared.includes(s.id))
  screen(g,'select',Math.max(0,next))
}
export function startStage(g,id){
  const map=level(id),checkpoint=g.items.checkpoints.includes(id)
  Object.assign(g,{level:map,open:{checkpoint,[map.upgrade]:!!g.items[map.upgrade]},
    checkpoint,gateStart:{},math:null,won:false,mini:null,transition:0,miniDone:checkpoint})
  respawn(g,false)
  screen(g,'play')
}
export function screen(g,scene,index=0){
  g.scene=scene
  g.selected=index
  g.noticeTime=0
  g.player.charge=0
}
function note(g,msg,symbol){
  g.notice=msg
  g.noticeIcon=symbol
  g.noticeTime=105
}
export function nearby(g){
  const p=g.player
  return p.grounded && p.y+p.h===floorY && g.level.stations.find(s=>!g.open[s.kind] &&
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
  return p.grounded && !g.boss && !g.mini && !g.transition && !p.hurt && !g.combatTime &&
    !g.enemies.some(e=>e.hp && e.type!=='target' && Math.abs(e.y-p.y)<56 &&
      Math.abs(e.x-p.x)<(e.type==='cat'?165:82)) &&
    !g.hostile.some(b=>Math.abs(b.y-p.y)<44 &&
      (Math.abs(b.x-p.x)<32 || (p.x-b.x)*Math.sign(b.vx)>0 &&
        Math.abs(b.x-p.x)<Math.abs(b.vx)*b.life+20)) && !shotOnTarget(g)
}
export function useStation(g){
  const station=nearby(g)
  if(!station) return false
  if(openMath(g,station.kind)) return true
  note(g,'Erst den Kampf beenden!')
  return false
}
export function openMath(g,kind){
  if(!Object.hasOwn(counts,kind) || !safe(g) || g.math) return false
  g.math=quiz(kind,g.settings,g.rng)
  g.mathReturn=g.scene==='inventory'?'inventory':'play'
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
  if(['dash','armor','buster','sub'].includes(kind)){
    g.open[kind]=g.items[kind]=true
    if(kind==='sub') g.items.tank=true
  }
  if(kind==='checkpoint'){
    g.checkpoint=true
    if(!g.items.checkpoints.includes(g.level.id)) g.items.checkpoints.push(g.level.id)
    g.player.hp=g.player.maxHp
  }
  refill(g.items,kind)
  if(['checkpoint','boss'].includes(kind)){
    g.open[kind]=true
    g.gateStart[kind]=g.frame
  }
  g.save?.()
  g.math=null
  screen(g,g.mathReturn)
  if(kind==='dash') note(g,'Shift  Dash bereit!','dash')
  else note(g,{armor:'Schutz bereit!',buster:'Mega-Buster!',sub:'Sub-Tank voll!',checkpoint:'Gespeichert!',boss:'Tor offen!',station:'Voll!',tank:'Tank voll!',energy:'Energie voll!'}[kind])
}
export function startBoss(g){
  g.combatTime=g.transition=0
  g.open.boss=g.open.inner=true
  Object.assign(g.player,{x:arenaX+28,y:floorY-22,vx:0,vy:0,grounded:true,dashTime:0,dashAir:false,dir:1})
  g.cam={x:arenaX,y:0}
  g.enemies=[]; g.hostile=[]; g.shots=[]; g.drops=[]
  g.math=g.mini=null
  g.won=false
  g.boss=boss(g.level.id)
  screen(g,'play')
  g.fx('boss')
}
export function victory(g){
  if(!g.boss) return
  const {id,weapon}=g.level
  g.burst={x:g.boss.x+18,y:g.boss.y+18}
  g.boss=null
  g.shots=[]; g.hostile=[]
  g.won=true
  if(!g.items.cleared.includes(id)) g.items.cleared.push(id)
  g.items.checkpoints=g.items.checkpoints.filter(v=>v!==id)
  if(weapon){
    g.items[weapon]=true
    equip(g,weapon)
    g.items.ammo[weapon]=g.items.maxEnergy
  }
  g.save?.()
  g.victory=150
  screen(g,'victory')
  g.fx('win')
}
export function respawn(g,sound=true){
  g.combatTime=g.transition=0
  g.player=g.checkpoint?player(1053,162):player()
  g.player.hp=g.player.maxHp=maxHealth(g.items)
  g.lastSafe={x:g.player.x,y:g.player.y}
  if(sound) g.player.inv=90
  g.cam={x:g.checkpoint?910:0,y:g.checkpoint?0:172}
  g.shots=[]; g.hostile=[]; g.drops=[]; g.trails=[]; g.particles=[]
  g.enemies=enemies(g.level)
  g.boss=g.mini=null
  g.open.inner=false
  if(sound) g.fx('respawn')
}
export function hurt(g,source){
  const p=g.player
  if(p.inv || g.won) return
  p.recovering=false
  p.hp-=g.items.armor?1:2
  p.inv=60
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
  const chief=g.boss||g.mini
  if(chief) bossStep(chief,p,g.hostile)
  const targets=chief?[chief,...g.enemies]:g.enemies
  for(const b of g.shots){
    advance(b,blocks)
    for(const e of targets){
      if(!b.life || !e.hp || !overlap(b,e) || b.hit.has(e)) continue
      b.hit.add(e)
      if(!b.pierce) b.life=0
      if(e===chief && (e.flash || e.phase==='slide')) continue
      const dead=e===chief?hitBoss(e,b):damage(e,b.damage)
      if(e!==g.boss && e.type!=='target') g.combatTime=45
      g.fx(dead?'boom':'hit')
      if(dead){
        burst(g,e.x+9,e.y+9)
        if(e===g.boss){ victory(g); return }
        if(e===g.mini){
          g.mini=null;g.miniDone=true;g.hostile=[]
          note(g,'Weg frei!')
        }else if(e.type==='target') e.sleep=95
        else g.drops.push({x:e.x+4,y:e.y+5,w:10,h:10})
      }
    }
  }
  g.enemies=g.enemies.filter(e=>e.hp||e.sleep)
  g.shots=g.shots.filter(b=>b.life>0 && Math.abs(b.x-p.x)<430)
  for(const e of targets) if(e.hp && e.type!=='target' && overlap(p,e)) hurt(g,e)
  for(const b of g.hostile){
    advance(b,blocks)
    if(b.life && overlap(p,b)){ hurt(g,b); if(b.type==='twister') p.vx=Math.sign(b.vx)*5; b.life=0 }
  }
  g.hostile=g.hostile.filter(b=>b.life>0)
  g.drops=g.drops.filter(d=>{
    if(!overlap(d,p)) return true
    p.hp=Math.min(p.hp+2,p.maxHp)
    g.fx('next')
    return false
  })
}
export const menus={title:[2,1],select:[6,1],parents:[6,1],reset:[2,2],controller:[1,1],
  inventory:[14,2],math:[4,4],pause:[2,1]}
export function back(g){
  switch(g.scene){
    case 'parents': screen(g,g.parentReturn,{title:1,inventory:11,select:5}[g.parentReturn]);break
    case 'controller':case 'reset': screen(g,'parents',g.scene==='controller'?3:4);break
    case 'math': g.math=null;screen(g,g.mathReturn);break
    case 'pause':case 'inventory': screen(g,'play');break
    case 'victory': selectStage(g);break
    case 'select': screen(g,'title')
  }
}
export function choose(g,k){
  const s=g.scene
  if(s==='math') return answer(g,k)
  if(s==='controller') return back(g)
  if(s==='reset'){
    if(!k) return back(g)
    g.items=inventory()
    g.save?.()
    startStage(g,'intro')
    return selectStage(g)
  }
  if(s==='parents'){
    if(k===5) return back(g)
    if(k===3) return screen(g,'controller')
    if(k===4) return screen(g,'reset')
    if(k===0) g.settings.limit=g.settings.limit===10?20:10
    if(k===1) g.settings.mixed=!g.settings.mixed
    if(k===2) g.settings.sound=!g.settings.sound
    g.onSettings?.(g.settings)
    g.fx('next')
  }else if((s==='title' && k===1)||(s==='inventory' && k===11)||(s==='select' && k===5)){
    g.parentReturn=s
    screen(g,'parents')
  }else if(s==='title'){selectStage(g);g.fx('open')}
  else if(s==='select'){
    if(k && !g.items.cleared.includes('intro')) return note(g,'Erst die Autobahn!')
    startStage(g,stages[k].id)
    g.fx('open')
  }else if(s==='pause'){
    if(k===0) back(g)
    else screen(g,'inventory')
  }else if(s==='inventory'){
    if(k<5){
      if(equip(g,weapons[k])) back(g)
      else note(g,stages[k].boss+' besiegen!')
    }else if((k===5||k===6) && !g.items.sub) note(g,'In der Feuer-Fabrik!')
    else if(k===5){
      if(heal(g)){g.fx('done');back(g)}
      else note(g,g.items.tank?'Schon fit!':'Tank leer')
    }else if(k===6 || k===7){
      if(!openMath(g,k===6?'tank':'energy')) note(g,'Erst sicher landen!')
    }else if(k<=10) note(g,g.items[stages[k-7].upgrade]?'Bereit!':stages[k-7].name)
    else if(k===12) selectStage(g)
    else if(k===13) back(g)
  }else if(s==='victory') back(g)
}
// Mitte, links oben, rechts oben, links unten, rechts unten, Zahnrad.
const mapPaths={left:[1,2,1,4,3,2],right:[2,2,5,4,5,1],up:[1,3,4,0,0,4],down:[3,0,0,1,2,2]}
function menuInput(g,a){
  if(a.back || a.pause || (a.inventory && !a.confirm && g.scene==='inventory')) return back(g)
  if(g.scene==='math') for(let n=1;n<=4;n++) if(a['answer'+n]) return answer(g,n-1)
  const [count,cols]=menus[g.scene]
  const delta=a.right?1:a.left?-1:a.down?(cols===count?1:cols):a.up?(cols===count?-1:-cols):0
  if(g.scene==='select'){
    const dir=Object.keys(mapPaths).find(key=>a[key])
    if(dir) g.selected=mapPaths[dir][g.selected]
  }else g.selected=(g.selected+count+delta)%count
  if(a.confirm) choose(g,g.selected)
}
function footing(g){
  const p=g.player,l=g.level
  const ground=l.tiles.find(b=>standing(p,b) && b.w>=34 && p.x>=b.x+10 && p.x+p.w<=b.x+b.w-10)
  if(ground) g.lastSafe={x:p.x,y:p.y}
  if(l.heart && !g.items.hearts.includes(l.id) && overlap(p,l.heart)){
    g.items.hearts.push(l.id)
    p.maxHp=maxHealth(g.items)
    p.hp+=2
    g.fx('done');g.save?.();note(g,'Herz-Tank!')
  }
  const pit=l.gaps.find(b=>p.x+p.w>b.x && p.x<b.x+b.w)
  if(p.y>465 || (pit && p.y+p.h>pit.y+(l.id==='fire'?16:48))){
    p.hp-=g.items.armor?1:2
    Object.assign(p,g.lastSafe,{vx:0,vy:0,grounded:true,recovering:true,dashAir:false,dashTime:0,
      hurt:0,inv:75,lock:0,slide:false,wall:0,buffer:0,coyote:6,charge:0})
    g.fx('hurt')
  }
}
export function step(g,i={}){
  const a=i.pressed||{}
  g.connected=!!i.connected
  g.pad=i.pad
  if(g.noticeTime) g.noticeTime--
  if(g.scene==='controller'){
    // Die Testansicht zeigt auch A, B und Y. Nur Start, Enter oder Esc beendet sie.
    if(a.testExit || a.pause) back(g)
    return
  }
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
  const p=g.player
  if(g.transition){
    const u=1-(--g.transition/54)
    g.cam.x=g.panFrom+(arenaX-g.panFrom)*u
    if(g.transition<=42) g.open.boss=false
    if(g.transition<=30) g.open.inner=true
    // Wer an die innere Tür springt, wartet direkt davor, bis sie oben ist.
    const stop=Math.max(g.entryX,arenaX-34)
    const x=g.transition>30 ? g.entryX+(stop-g.entryX)*(54-g.transition)/24
      : stop+(arenaX+28-stop)*(30-g.transition)/30
    p.vx=x-p.x
    p.x=x
    g.frame++
    if(!g.transition) startBoss(g)
    return
  }
  if(a.prev || a.next) cycle(g,a.next?1:-1)
  weapons.forEach((id,k)=>{if(a['answer'+(k+1)]) equip(g,id)})
  if(a.down && useStation(g)) return
  g.frame++
  if(i.left || i.right || a.jump || a.dash) p.recovering=false
  platforms(g)
  const blocks=solids(g)
  move(p,i,blocks,g.items.dash,g.fx,terrain(g))
  footing(g)
  if(g.level.id==='intro' && !g.miniDone && !g.mini && p.x>=605){
    g.mini=boss('copter')
    g.fx('boss')
  }
  if(a.shoot && p.weapon!=='blaster' && !g.items.ammo[p.weapon]){
    equip(g,'blaster')
    note(g,'Blaster bereit!')
  }
  trigger(g,i)
  combat(g,blocks)
  effects(g)
  if(p.hp<=0 && !g.won) return respawn(g)
  if(!g.boss && !g.won){
    if(g.open.boss && p.x>=1766 && p.grounded){
      p.dashTime=p.charge=0
      g.entryX=p.x
      g.panFrom=g.cam.x
      g.transition=54
    }
    g.cam.x+=(clamp(p.x-144,0,endX-W)-g.cam.x)*.105
    g.cam.y+=(clamp(p.y-157,0,172)-g.cam.y)*.13
  }
}
