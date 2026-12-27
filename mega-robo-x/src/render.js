import {brush,white,gold,coral,aqua,ink,blade,icon} from './art.js'
import {plate,rect} from './pixelart.js'
import {prepareSprites,hero,enemySprite,muzzleOffset} from './sprites.js'
import {explosions,heroEffects,projectile,impact,prepareEffects} from './effects.js'
import {sky,levelArt} from './scenery.js'
import {drawMenus} from './menu.js'
import {stage} from './weapons.js'

function robot(d,e,t,strong){
  if(!e.hp) return
  const x=e.x+e.w/2,y=e.y+e.h/2
  if(e.type==='target'){
    for(const [radius,color] of [[10,ink],[9,coral],[7,white],[5,coral],[3,white],[2,gold]]){
      d.disc(x,y,radius,e.flash?white:color)
    }
    return
  }
  enemySprite(d,e,t)
  impact(d.c,e,strong)
  if(e.type==='cat' && e.warn) d.star(x+e.dir*16,y-5,t%10<5?white:coral)
  if(e.type!=='boss') return
  if(e.phase==='rest'){
    d.star(x-8,e.y-23,aqua)
    d.star(x+7,e.y-26,gold)
  }
  if(e.phase==='warning'||e.phase==='windup'){
    d.text('!',x,e.y-29,14,t%16<8?gold:white)
    if(e.phase==='warning'){
      for(let i=0;i<3;i++){
        d.at(x+e.dir*(35+i*12),e.y+27,1,()=>icon(d,'arrow',0,0,i===Math.floor(t/6)%3?white:gold),e.dir)
      }
    }else blade(d,x+e.dir*31,e.y-15,t)
  }
}

// Die Originalfarben und Lichtkanten mit je einem Segment pro Energiepunkt.
function paintEnergy(c,x,value,max,weapon=false){
  const colors=weapon?['#a74832','#fa913c','#ffd367']:['#458a3d','#7dc950','#c5f78a']
  const pitch=weapon?4:5
  plate(c,x,8,14,88,'#b1b5c1','#0b101b')
  for(let i=0;i<max;i++){
    const y=92-(i+1)*pitch,full=value>i
    rect(c,x+3,y,8,pitch-1,full?colors[0]:'#191f2a')
    rect(c,x+4,y,6,pitch-2,full?colors[1]:'#252c37')
    rect(c,x+4,y,6,1,full?colors[2]:'#353943')
  }
}

function paintBossHUD(d,boss){
  const c=d.c
  plate(c,207,7,118,26,'#b0b8c8','#0b0d15')
  d.text('MEGA-KRALLUS',266,15,7,'#f5d8c9')
  for(const x of [219,312]){
    rect(c,x-5,12,11,6,'#3f3548')
    rect(c,x-3,10,7,10,'#534354')
    rect(c,x-2,12,5,5,'#ffb750')
    rect(c,x-2,12,5,2,'#fff1ab')
  }
  const fill=16*boss.hp/boss.maxHp
  for(let i=0;i<16;i++){
    const x=211+i*7,w=Math.min(6,Math.max(0,Math.round((fill-i)*6)))
    rect(c,x,21,6,7,'#3f3548')
    rect(c,x,21,w,7,'#ac4151')
    rect(c,x,21,w,5,'#e47b9c')
    rect(c,x,21,w,2,'#ffccac')
  }
}

function hud(d,g){
  const {panel,text}=d
  const p=g.player
  paintEnergy(d.c,8,p.hp,p.maxHp)
  if(p.weapon==='saw') paintEnergy(d.c,25,g.items.energy,g.items.maxEnergy,true)
  panel(6,101,18,20)
  icon(d,'tank',15,111,g.items.tank?aqua:'#586176')
  if(g.items.dash){
    panel(6,126,18,20)
    icon(d,'dash',16,135,aqua)
  }
  if(g.connected){
    const x=g.boss?178:301
    panel(x,8,22,20)
    icon(d,'pad',x+11,18,aqua)
  }
  if(g.boss) paintBossHUD(d,g.boss)
  if(g.won && g.scene==='practice'){
    for(const dx of [-1,0,1]) for(const dy of [-1,0,1]){
      if(dx || dy) text('ÜBUNG',200+dx,18+dy,14,'#091832')
    }
    text('ÜBUNG',200,18,14,'#c3faff')
  }
}

export function renderer(canvas){
  const c=canvas.getContext('2d',{alpha:false})
  const d=brush(c), updateExplosions=explosions()
  c.imageSmoothingEnabled=false
  if(c.drawImage){
    prepareSprites()
    prepareEffects()
  }
  return (g,t)=>{
    if(g.scene!=='title'){
      const p=g.player,f=g.frame,fx=updateExplosions(g)
      const power=Math.max(stage(p.charge),g.shots.at(-1)?.power??0)
      sky(d,g.cam)
      c.save()
      c.translate(fx.x-Math.round(g.cam.x),fx.y-Math.round(g.cam.y))
      levelArt(d,g)
      for(const e of g.enemies) robot(d,e,f,power===2)
      if(g.boss) robot(d,g.boss,f,power===2)
      for(const item of g.drops){
        d.disc(item.x+5,item.y+5,5,ink)
        d.star(item.x+5,item.y+5,aqua)
      }
      for(const a of g.trails.slice(0,3)){
        c.globalAlpha=a.life/18
        hero(d,a,f)
      }
      c.globalAlpha=1
      if(!p.inv || (p.hurt ? p.hurt%5>=2 : p.inv%8<5)) hero(d,p,f)
      heroEffects(d,p,f,muzzleOffset,power)
      for(const b of [...g.shots,...g.hostile]){
        if(b.type==='saw'||b.type==='blade') blade(d,b.x+b.w/2,b.y+b.h/2,f)
        else projectile(d,b,f)
      }
      for(const z of g.particles){
        if(z.color==='#ffe971') d.rect(z.x,z.y,z.life>8?3:1,2,z.life>13?white:z.color)
      }
      fx.paint(c)
      c.restore()
      hud(d,g)
    }
    drawMenus(d,g,t)
  }
}
