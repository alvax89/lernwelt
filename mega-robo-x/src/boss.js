import {arenaX,endX,floorY,stageById,overlap} from './level.js'
import {damage} from './enemies.js'

const patterns={
  copter:[['warning',42],['hover',150],['rest',90]],
  intro:[['warning',68],['sprint',100],['windup',42],['leap',84],['rest',105]],
  ice:[['warning',60],['slide',87],['blocks',80],['snow',118],['rest',94]],
  volt:[['warning',56],['sprint',80],['sparks',70],['hang',105],['drop',22],['rest',98]],
  storm:[['warning',56],['dive',90],['gust',100],['tornado',62],['rest',108]],
  fire:[['warning',55],['sprint',100],['windup',48],['leap',84],['reverse',46],['rest',115]]
}
export function boss(id='fire'){
  const mini=id==='copter', hp=mini?10:id==='intro'?20:36
  return {id,type:'boss',name:mini?'Summ-Kopter':stageById(id).boss,
    x:mini?818:endX-65,y:floorY-40,w:38,h:40,dir:-1,
    hp,maxHp:hp,phase:'warning',timer:0,index:0,flash:0,stun:0,wind:0,belt:-1,blocks:[]}
}
export function hitBoss(b,shot){
  if(b.flash || b.phase==='slide') return false
  const weak=!!shot.weapon && stageById(b.id)?.weak===shot.weapon
  const dead=damage(b,shot.damage*(weak?2:1))
  b.flash=weak?15:8
  if(weak){b.stun=22;b.wind=0}
  return dead
}
export function bossStep(b,p,hostile){
  if(b.flash) b.flash--
  if(b.stun){b.stun--;return}
  const t=++b.timer, pattern=patterns[b.id], duration=pattern[b.index][1]
  const floor=floorY-b.h, u=t/duration, left=arenaX+26,right=endX-65
  const send=(type,x,y,vx,vy,w=10,h=w,life=190)=>hostile.push({type,x,y,w,h,vx,vy,life})
  const aim=type=>{
    const x=b.x+14,y=b.y+12,dx=p.x+7-x,dy=p.y+11-y,len=Math.hypot(dx,dy)||1
    send(type,x,y,dx/len*2.25,dy/len*2.25,13)
  }
  if(t===1){
    b.from=b.x
    b.dir=b.x>(left+right)/2?-1:1
    if(b.id==='copter') b.dir=p.x<b.x?-1:1
    b.to=b.dir<0?left:right
  }
  b.wind=0
  switch(b.phase){
    case 'hover':
      b.y=floor-72*Math.sin(Math.PI*u)
      b.x=765+53*Math.cos(u*Math.PI*2)
      if(t%48===0) aim('orb')
      break
    case 'slide':case 'sprint':case 'dive':
      b.x=b.from+(b.to-b.from)*u
      if(b.phase==='dive') b.y=floor-112*Math.sin(Math.PI*Math.min(1,u*1.24))
      if(b.id==='volt' && t%16===0) send('spark',b.x+15,174,-b.dir*2,0)
      break
    case 'leap':
      b.y=floor-87*Math.sin(Math.PI*u)
      b.x=b.from+b.dir*66*u
      if(t===42) aim('blade')
      if(t===duration && b.id==='fire')
        for(const dir of [-1,1]) send('wave',b.x+16,171,dir*2.6,0,14,13)
      break
    case 'reverse':
      if(t===1) b.belt*=-1
      if(t===32) aim('flame')
      break
    case 'blocks':
      if(t===12 || t===40){
        const block={x:b.x+10+b.dir*(t===12?95:165),y:158,w:20,h:26,kind:'frost'}
        if(!overlap(block,p)) b.blocks.push(block)
      }
      break
    case 'snow':
      b.wind=b.dir*1.15
      if(t%42===0) send('ice',b.x+13,137,b.dir*2.6,0)
      if(t===duration) b.blocks=[]
      break
    case 'sparks':
      if(t===1 || t===45) send('spark',b.x+12,174,b.dir*2.5,0)
      break
    case 'hang':
      b.y=floor-112*Math.min(1,u*4)
      b.x=b.from+(b.to-b.from)*u
      break
    case 'drop': b.y=floor-112*(1-u*u);break
    case 'gust': b.wind=b.dir*1.65;break
    case 'tornado':
      if(t===5) send('twister',b.x+6,139,b.dir*2.45,0,24,45)
      break
  }
  if(t===duration){
    b.index=(b.index+1)%pattern.length
    b.phase=pattern[b.index][0]
    b.timer=0
    if(b.phase!=='drop') b.y=floor
  }
}
