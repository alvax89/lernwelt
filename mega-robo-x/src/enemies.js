import {overlap} from './level.js'
export function enemy(type,x,y,amplitude=14){
  const hp={bee:2,roll:3,cat:4,target:3}[type]
  return {type,x,y,home:x,base:y,amplitude,w:type==='cat'?24:18,h:type==='cat'?23:18,
    hp,maxHp:hp,dir:-1,tick:0,flash:0,warn:false,sleep:0}
}
export function enemies({id,shaft}){
  const group=[enemy('bee',id==='storm'?326:182,333),enemy('roll',shaft-135,352)]
  if(id!=='intro') group.push(enemy('cat',id==='ice'?781:827,161))
  if(id==='ice') group.push(enemy('bee',842,150),enemy('roll',1580,154))
  if(id==='intro') group.push(enemy('bee',1350,148),enemy('roll',1510,166))
  if(id==='volt') group.push(enemy('roll',1310,166),enemy('bee',1490,138))
  if(id==='storm') group.push(enemy('bee',1136,158,8),enemy('bee',1468,158,8))
  if(id==='fire') group.push(enemy('bee',1250,127),enemy('roll',1505,150))
  return group
}
export function damage(e,n){
  if(e.hp<=0) return false
  e.hp=Math.max(0,e.hp-n)
  e.flash=7
  return e.hp===0
}
export function patrol(e,p,blocks,hostile){
  if(e.flash) e.flash--
  if(e.sleep){
    if(!--e.sleep) e.hp=e.maxHp
    return
  }
  e.tick++
  if(e.type==='bee'){
    e.x=e.home+Math.sin(e.tick*.035)*50
    e.y=e.base+Math.sin(e.tick*.066)*e.amplitude
  }
  if(e.type==='roll'){
    const x=e.x+e.dir*1.65
    const foot={x:e.dir>0?x+e.w:x-1,y:e.y+e.h,w:1,h:2}
    if(Math.abs(x-e.home)>66 || !blocks.some(b=>overlap(foot,b)) ||
      blocks.some(b=>overlap({...e,x},b))) e.dir*=-1
    else e.x=x
  }
  if(e.type==='cat'){
    const t=e.tick%144
    if(t>0 && t<108) e.dir=p.x<e.x?-1:1
    e.warn=t>=108
    if(!t && Math.abs(p.x-e.x)<165)
      hostile.push({type:'orb',x:e.x+8,y:e.y+9,w:8,h:8,vx:e.dir*1.65,vy:0,life:86})
  }
}
