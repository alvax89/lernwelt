import {overlap, clamp} from './level.js'

export function player(x=45,y=348) {
  return {x,y,w:14,h:22,vx:0,vy:0,dir:1,grounded:true,wall:0,lock:0,
    dashTime:0,dashCD:0,dashAir:false,slide:false,coyote:6,buffer:0,
    hp:16,maxHp:16,inv:0,hurt:0,weapon:'blaster',color:'cyan',charge:0,cool:0}
}
export function moveAxis(p,axis,d,blocks) {
  if (!d) return false
  p[axis]+=d
  const size=axis==='x'?'w':'h'
  let hit=false
  for(const b of blocks) if(overlap(p,b)){
    if((b.kind==='car'||b.kind==='lift') && (axis==='x'||d<0||p.y+p.h-d>b.y)) continue
    p[axis]=d>0 ? b[axis]-p[size] : b[axis]+b[size]
    hit=true
  }
  return hit
}
function contact(p,blocks) {
  for(const side of [-1,1])
    if(blocks.some(b=>b.kind!=='car' && b.kind!=='lift' && overlap({...p,x:p.x+side*.6},b))) return side
  return 0
}
// All timers are in fixed 60 Hz ticks.
export function move(p,i,blocks,boots=false,fx=()=>{},terrain={}) {
  const axis=Number(!!i.right)-Number(!!i.left)
  const pressed=i.pressed||{}
  if(p.inv) p.inv--
  if(p.dashCD) p.dashCD--
  // Nach dem Abstoss sofort zur gleichen Wand zurücklenken können.
  if(p.lock){
    p.lock--
    if(!p.lock && !p.dashAir && axis===-p.dir) p.vx=axis*2.34
  }
  if(p.grounded) p.coyote=6
  if(pressed.jump) p.buffer=6
  p.wall=contact(p,blocks)
  if(p.hurt){
    p.hurt--
    p.buffer=0
  } else {
    if(axis && !p.lock && !p.dashTime && !p.dashAir) p.dir=axis
    if(boots && pressed.dash && p.grounded && !p.dashCD){
      p.dashTime=30
      p.dashCD=40
      fx('dash')
    }
    if(p.buffer && (p.coyote || p.wall)){
      const wall=!p.coyote && p.wall
      p.dashAir=!!(p.dashTime || (boots && wall && (i.dash||pressed.dash)))
      if(wall){
        p.dir=-wall
        p.lock=9
        p.vx=p.dir*(p.dashAir?5.47:3.55)
      }
      p.vy=-5
      p.grounded=false
      p.coyote=p.buffer=p.dashTime=0
      fx(wall?'wall':'jump')
    }
    if(p.dashTime || p.dashAir) {
      if(p.dashAir && !p.lock && axis===-p.dir){ p.dashAir=false; p.dir=axis }
      else p.vx=p.dir*5.47
    }
    if(!p.lock && !p.dashTime && !p.dashAir) {
      const target=axis*2.34
      const grip=terrain.ice ? (axis ? .18 : .055) : .85
      p.vx+=clamp(target-p.vx,-grip,grip)
    }
    if(!i.jump && p.vy < -2) p.vy=-2
  }
  if(moveAxis(p,'x',p.vx+(terrain.belt||0)+(terrain.wind||0),blocks)){
    p.vx=0
    p.dashTime=0
    p.dashAir=false
  }
  p.wall=contact(p,blocks)
  p.vy=Math.min(p.vy+.25,5.75)
  p.slide=!!(p.wall && axis===p.wall && p.vy>0 && !p.grounded && !p.hurt)
  if(p.slide) p.vy=Math.min(p.vy,1.65)
  p.grounded=false
  if(moveAxis(p,'y',p.vy,blocks)){
    p.grounded=p.vy>0
    p.vy=0
    if(p.grounded) {
      p.dashAir=false
      p.slide=false
      p.lock=0
    }
  }
  if(p.dashTime) p.dashTime--
  if(p.buffer) p.buffer--
  if(!p.grounded && p.coyote) p.coyote--
}
