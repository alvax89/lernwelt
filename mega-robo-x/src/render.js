import {brush,ink,white,gold,coral,aqua,hero,blade,icon} from './art.js'
import {sky,levelArt} from './scenery.js'
import {drawMenus} from './menu.js'
import {stage} from './weapons.js'

function robot(d,e,t){
  const {rect:r,disc:o,panel,at,line,star}=d
  if(!e.hp) return
  const light=e.flash?white:coral,body=e.flash?white:'#c24661'
  at(e.x+e.w/2,e.y+e.h/2,1,()=>{
    if(e.type==='boss'){
      const warn=['warning','windup'].includes(e.phase)
      const shell=warn && t%16<8?gold:body
      for(let k of [-1,1]){
        panel(k*10-7,10,15,10,'#693963')
        panel(k*16-7,-9,13,19,shell)
        for(let j=0;j<3;j++) line(k*19,-4+j*5,k*27,1+j*5,white,3)
        r(k*10-3,-20,7,10,ink)
        r(k*10-2,-18,5,7,gold)
      }
      panel(-14,-16,28,30,shell);panel(-10,-12,23,12,ink)
      r(-5,-8,5,4,gold);r(6,-8,5,4,gold)
      r(-7,2,15,8,'#65304e')
      if(e.phase==='rest'){ star(2,6,t%10<5?aqua:white);star(8,-27,gold) }
      else blade(d,2,6,t,5)
      if(warn){
        r(-2,-34,4,7,gold);r(-2,-25,4,3,gold)
        if(e.phase==='warning') for(let i=0;i<3;i++) icon(d,'arrow',34+i*12,12,gold)
        else blade(d,26,-25,t,5)
      }
    }else if(e.type==='target'){
      o(0,0,9,ink);o(0,0,8,light);o(0,0,5,white);o(0,0,3,coral)
    }else if(e.type==='roll'){
      o(0,0,9,ink);o(0,0,7,body);o(0,0,5,ink);o(0,0,2,gold)
      for(let k=0;k<4;k++)r(Math.cos(t*.22+k*1.57)*6-1,Math.sin(t*.22+k*1.57)*6-1,3,3,light)
    }else if(e.type==='cat'){
      for(const k of [-1,1]){
        r(k*8-3,-12,6,10,ink);r(k*8-1,-10,3,6,gold)
      }
      panel(-12,-8,24,20,body)
      r(-8,-5,16,5,ink);r(-5,-4,3,2,gold);r(4,-4,3,2,gold)
      panel(0,1,15,9,'#574163')
      o(13,5,4,e.warn?gold:ink)
      if(e.warn) star(14,5,t%10<5?white:coral)
    }else{
      r(-1,-9,2,5,ink);r(-8,-9,16,2,white)
      panel(-9,-6,18,14,body);r(-6,-3,13,5,ink)
      r(0,-2,5,3,gold);r(-4,6,8,3,ink);r(-2,9,4,2,aqua)
    }
  },e.dir)
}
function hud(d,g){
  const {rect:r,panel,text}=d
  function bar(x,val,max,color){
    panel(x,10,11,66,ink,'#6283a5')
    for(let j=0;j<max;j++){
      const h=60/max
      r(x+3,73-(j+1)*h,5,h-1,j<val?color:'#344661')
    }
  }
  const p=g.player
  bar(8,p.hp,p.maxHp,gold)
  if(p.weapon==='saw') bar(21,g.items.energy,g.items.maxEnergy,coral)
  panel(6,80,17,19,ink)
  icon(d,'tank',14,89,g.items.tank?aqua:'#63748e')
  if(g.items.dash){panel(6,102,17,19,ink);icon(d,'dash',15,111,aqua)}
  if(g.connected){panel(304,10,22,18,ink);icon(d,'pad',315,18,aqua)}
  if(g.boss){
    panel(107,10,186,15,ink)
    r(110,13,180,9,'#58334b');r(110,13,180*g.boss.hp/g.boss.maxHp,9,coral)
    for(let j=1;j<16;j++)r(110+j*180/16,13,1,9,ink)
  }
  if(g.won && g.scene==='practice'){
    for(const dx of [-1,0,1]) for(const dy of [-1,0,1])
      if(dx || dy) text('Übung',200+dx,18+dy,12,ink)
    text('Übung',200,18,12,'#c3faff')
  }
}
export function renderer(canvas){
  const c=canvas.getContext('2d',{alpha:false})
  const d=brush(c), {rect:r,disc:o,star}=d
  c.imageSmoothingEnabled=false
  return (g,t)=>{
    if(g.scene!=='title'){
      const p=g.player,f=g.frame
      sky(d,g.cam,f)
      c.save()
      c.translate(-Math.round(g.cam.x),-Math.round(g.cam.y))
      levelArt(d,g)
      for(const e of g.enemies) robot(d,e,f)
      if(g.boss) robot(d,g.boss,f)
      for(const item of g.drops){o(item.x+5,item.y+5,5,ink);star(item.x+5,item.y+5,aqua)}
      for(const b of [...g.shots,...g.hostile]){
        const x=b.x+b.w/2,y=b.y+b.h/2
        if(['saw','blade'].includes(b.type)) blade(d,x,y,f)
        else{
          o(x,y,Math.floor(b.w/2)+1,ink)
          o(x,y,Math.floor(b.w/2),b.type==='orb'?coral:b.power===2?gold:aqua)
          o(x,y,Math.floor(b.w*.28),white)
        }
      }
      for(const a of g.trails){c.globalAlpha=a.life/21;hero(d,a,f)}
      c.globalAlpha=1
      if(p.charge){
        const power=stage(p.charge)
        for(let j=0;j<4+power*3;j++){
          const a=j*2.4+f*.15,rad=power?16:9
          star(p.x+7+Math.cos(a)*rad,p.y+10+Math.sin(a)*rad,power===2?gold:power?aqua:white)
        }
      }
      if(!p.inv || p.inv%8<5) hero(d,p,f)
      for(const z of g.particles)r(z.x,z.y,z.life>8?3:1,2,z.life>13?white:z.color)
      c.restore()
      hud(d,g)
    }
    drawMenus(d,g,t)
  }
}
