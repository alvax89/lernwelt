import {moveAxis} from './physics.js'
export const stage=ticks=>ticks>=90?2:ticks>=30?1:0
export function fire(g,power=0){
  const p=g.player, id=p.weapon, saw=id==='saw', special=id!=='blaster'
  if(p.cool || (special && (!g.items[id] || !g.items.ammo[id]))) return false
  if(!special && g.shots.filter(b=>b.type==='blast').length>=3){
    if(!power) return false
    const oldest=g.shots.findIndex(b=>b.type==='blast' && !b.power)
    if(oldest<0) return false
    g.shots.splice(oldest,1)
  }
  if(special) g.items.ammo[id]--
  const size=special?(id==='storm'?18:14):[5,10,16][power], dir=p.slide?-p.wall:p.dir
  g.shots.push({type:special?id:'blast',weapon:id,x:p.x+7-size/2+dir*6,y:p.y+12-size/2,
    w:size,h:size,vx:dir*(saw?3.8:5.6),vy:saw?-1:0,life:saw?155:85,
    power,damage:special?4:[1,3,g.items.buster?10:6][power],pierce:saw||id==='storm'||power===2,hit:new Set()})
  p.cool=special?16:7
  g.fx(saw?'saw':power?'blast':'shoot')
  return true
}
export function trigger(g,i){
  const p=g.player
  if(p.cool) p.cool--
  // A release takes priority over another tap in the same simulation tick.
  // Keep the charge if every slot is already occupied by a charged shot.
  const power=stage(p.charge)
  if(power && (i.released?.shoot || !i.shoot)){
    if(fire(g,power)) p.charge=0
    return
  }
  if(i.pressed?.shoot) fire(g)
  if(i.shoot && p.weapon==='blaster'){
    if(stage(++p.charge)!==stage(p.charge-1)) g.fx('charge')
  }else p.charge=0
}
export function advance(b,blocks){
  b.life--
  if(b.type==='saw') b.vy+=.08
  for(const axis of ['x','y']){
    const v='v'+axis
    if(moveAxis(b,axis,b[v],blocks)){
      if(b.type==='spark'){
        if(axis==='x'){ b.vy=-2.5; b.vx=0 }
        else b.life=0
      }else if(b.type!=='saw') b.life=0
      else b[v]=axis==='y' && b.vy>0?-Math.max(2.9,b.vy):-b[v]
    }
  }
  if(b.type==='saw' && b.y<10) b.vy=Math.abs(b.vy)
}
