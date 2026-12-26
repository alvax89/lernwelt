import {arenaX,floorY,endX} from './level.js'
export function boss(){
  return {type:'boss',x:endX-65,y:floorY-40,w:38,h:40,dir:-1,
    hp:64,maxHp:64,phase:'warning',timer:0,flash:0}
}
export function bossStep(b,p,hostile){
  if(b.flash) b.flash--
  const t=++b.timer
  const next=phase=>{ b.timer=0; b.phase=phase }
  switch(b.phase){
    case 'warning':
      if(t===84) next('sprint')
      break
    case 'sprint':
      b.x+=b.dir*3.1
      if(b.x<=arenaX+24 || b.x>=endX-63){
        b.dir*=-1
        next('windup')
      }
      break
    case 'windup':
      if(t===48) next('leap')
      break
    case 'leap':
      b.y=floorY-b.h-87*Math.sin(Math.PI*t/84)
      b.x+=b.dir*.62
      if(t===42){
        const x=b.x+14,y=b.y+12
        const dx=p.x+7-x,dy=p.y+11-y, len=Math.hypot(dx,dy)||1
        hostile.push({type:'blade',x,y,w:13,h:13,vx:dx/len*2.25,vy:dy/len*2.25,life:180})
      }
      if(t===84){ b.y=floorY-b.h; next('rest') }
      break
    case 'rest':
      if(t===126) next('warning')
  }
}
