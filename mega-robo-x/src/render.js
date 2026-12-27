import {machine} from './portraits.js'
import {landscape} from './worlds.js'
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
  if(e.type==='boss'){
    machine(d,e,t)
    if(e.stun) d.star(x,e.y-23,aqua)
  }else enemySprite(d,e,t)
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
  const pitch=Math.floor(80/max)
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
  plate(c,176,7,122,20,'#b0b8c8',ink)
  d.text(boss.name,237,17,7,white)
  plate(c,378,39,14,104,'#b0b8c8',ink)
  const fill=24*boss.hp/boss.maxHp
  for(let i=0;i<24;i++){
    const y=136-i*4, lit=i<fill
    rect(c,381,y,8,3,lit?'#ac4151':'#3f3548')
    rect(c,382,y,6,2,lit?'#e47b9c':'#514859')
    rect(c,382,y,6,1,lit?'#ffccac':'#665b68')
  }
}

function hud(d,g){
  const {panel,text}=d
  const p=g.player
  paintEnergy(d.c,8,p.hp,p.maxHp)
  if(p.weapon!=='blaster') paintEnergy(d.c,25,g.items.ammo[p.weapon],g.items.maxEnergy,true)
  if(g.items.sub) panel(6,101,18,20)
  if(g.items.sub) icon(d,'tank',15,111,g.items.tank?aqua:'#586176')
  if(g.items.dash){
    panel(6,126,18,20)
    icon(d,'dash',16,135,aqua)
  }
  if(g.connected){
    const x=301
    panel(x,8,22,20)
    icon(d,'pad',x+11,18,aqua)
  }
  if(g.boss || g.mini) paintBossHUD(d,g.boss||g.mini)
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
    if(!['title','select'].includes(g.scene)){
      const p=g.player,f=g.frame,fx=updateExplosions(g)
      const power=Math.max(stage(p.charge),g.shots.at(-1)?.power??0)
      if(g.level.id==='intro') sky(d,g.cam)
      else landscape(d,g)
      c.save()
      c.translate(fx.x-Math.round(g.cam.x),fx.y-Math.round(g.cam.y))
      levelArt(d,g)
      for(const e of g.enemies) robot(d,e,f,power===2)
      if(g.boss || g.mini) robot(d,g.boss||g.mini,f,power===2)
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
        else if(['ice','volt','spark','storm','twister','wave','flame'].includes(b.type)){
          const x=b.x+b.w/2,y=b.y+b.h/2
          if(b.type==='storm'||b.type==='twister'){
            for(let j=0;j<b.h;j+=3){
              const w=b.w*(1-j/b.h*.7)
              d.rect(x-w/2+Math.sin(f*.4+j)*3,b.y+j,w,2,j%2?white:'#68d4ac')
            }
          }else if(b.type==='ice'){
            for(let j=-6;j<=6;j++) d.rect(x-7+Math.abs(j),y+j,15-2*Math.abs(j),1,j<0?white:aqua)
          }else{
            d.disc(x,y,6,b.type==='spark'||b.type==='volt'?'#ac77dc':coral)
            d.disc(x,y,4,gold);d.star(x,y,white)
          }
        }else projectile(d,b,f)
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
