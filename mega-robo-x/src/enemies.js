import {overlap} from './level.js'
export function enemy(type,x,y){
  const hp={bee:2,roll:3,cat:4,target:3}[type]
  return {type,x,y,home:x,base:y,w:type==='cat'?24:18,h:type==='cat'?23:18,
    hp,maxHp:hp,dir:-1,tick:0,flash:0,warn:false,sleep:0}
}
export const enemies=()=>[enemy('bee',182,333),enemy('roll',305,352),
  enemy('cat',781,161),enemy('bee',842,150),enemy('roll',1580,154)]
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
    e.y=e.base+Math.sin(e.tick*.066)*14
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
