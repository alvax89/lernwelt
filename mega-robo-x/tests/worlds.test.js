import test from 'node:test'
import assert from 'node:assert/strict'
import {start,tap,solve} from './helpers.js'
import {game,startStage,startBoss,step,hurt,screen,choose,back,openMath,selectStage} from '../src/game.js'
import {stages,arenaX,platforms,terrain,solids,standing,overlap,gateHeight} from '../src/level.js'
import {boss,bossStep,hitBoss} from '../src/boss.js'
import {patrol} from '../src/enemies.js'
import {equip,inventory,loadProgress,saveProgress,heal} from '../src/inventory.js'
import {fire,advance} from '../src/weapons.js'
import {move,player} from '../src/physics.js'

test('intro gate, free order, grey replay, leaving via inventory',()=>{
  const g=game()
  tap(g,'confirm')
  for(let k=1;k<=4;k++){
    choose(g,k)
    assert.equal(g.scene,'select')
    assert.ok(g.noticeTime)
  }
  choose(g,0)
  assert.equal(g.level.id,'intro')
  g.items.cleared.push('intro')
  for(const k of [4,3,1,2,0]){
    selectStage(g)
    choose(g,k)
    assert.equal(g.level.id,stages[k].id)
    tap(g,'inventory');choose(g,12)
    assert.equal(g.scene,'select')
  }
})
test('fixed run and dash speeds with 30 ground ticks',()=>{
  const p=player(),floor=[{x:0,y:370,w:600,h:50}]
  for(let i=0;i<8;i++)move(p,{right:true},floor)
  assert.equal(p.vx,2.34)
  const x=p.x
  for(let t=0;t<30;t++) move(p,{right:true,pressed:{dash:t===0}},floor,true)
  assert.ok(Math.abs(p.x-x-30*5.47)<.01)
  assert.equal(p.dashTime,0)
})
test('ice coasts much longer, wind moves in air, conveyor carries at rest',()=>{
  const distance=id=>{
    const g=start(id)
    g.player.vx=2.34
    for(let t=0;t<12;t++) step(g)
    return g.player.x-45
  }
  assert.ok(distance('ice')>distance('intro')+15)
  const g=start('storm')
  Object.assign(g.player,{x:1200,y:80,grounded:false})
  assert.ok(terrain(g).wind>0)
  step(g)
  assert.ok(g.player.x>1200)
  g.frame=130
  assert.equal(terrain(g).wind,0)
  startStage(g,'fire')
  const x=g.player.x
  step(g)
  assert.ok(g.player.x<x)
})
test('electric cycle is non-solid when dark and never materialises inside player',()=>{
  const g=start('volt'),b=g.level.moving[0]
  g.frame=96+150-2*b.x%150
  platforms(g)
  assert.equal(b.age,96)
  assert.ok(!solids(g).includes(b))
  Object.assign(g.player,{x:b.x+12,y:b.y-9,grounded:false})
  g.frame+=54
  platforms(g);assert.ok(!b.active)
  g.player.x=45
  platforms(g);assert.ok(b.active)
})
test('lift and car carry the rider and allow jumping off',()=>{
  for(const id of ['storm','intro']){
    const g=start(id),b=g.level.moving.find(v=>['car','lift'].includes(v.kind))
    g.frame=110 // windstill
    Object.assign(g.player,{x:b.x+8,y:b.y-22})
    for(let t=0;t<12;t++)step(g)
    assert.ok(standing(g.player,b))
    assert.ok(Math.abs(g.player.x-b.x-8)<.01)
    tap(g,'jump')
    assert.ok(g.player.vy<0 && !g.player.grounded)
  }
})
test('smoking highway drops after warning and regenerates',()=>{
  const g=start('intro'),b=g.level.moving[0]
  Object.assign(g.player,{x:b.x+8,y:b.y-22})
  for(let t=0;t<45;t++) platforms(g)
  assert.ok(b.active && b.age===45)
  platforms(g);assert.ok(!b.active)
  g.player.x=45
  for(let t=0;t<144;t++) platforms(g)
  assert.ok(b.active && b.y===b.base)
})
test('lava and pits restore the last safe position, zero HP restores checkpoint',()=>{
  for(const id of ['storm','fire']){
    const g=start(id)
    Object.assign(g.player,{x:1111,y:162}); step(g)
    const {x,y}=g.lastSafe,gap=g.level.gaps.at(-1)
    Object.assign(g.player,{x:gap.x+10,y:gap.y+47,grounded:false})
    step(g)
    assert.deepEqual([g.player.x,g.player.y,g.player.hp],[x,y,14])
    g.checkpoint=g.open.checkpoint=true
    Object.assign(g.player,{x:gap.x+10,y:gap.y+47,grounded:false,hp:2})
    step(g)
    assert.equal(g.player.x,1053)
    assert.equal(g.player.hp,16)
  }
})
test('return jump reaches all four heart ledges once and raises maximum permanently',()=>{
  const g=game()
  for(const {id,shaft} of stages.slice(1)){
    for(let pass=0;pass<2;pass++){
      startStage(g,id)
      const p=g.player
      Object.assign(p,{x:shaft,y:162,vx:-2.34})
      for(let t=0;t<95;t++) step(g,{left:true,jump:true,pressed:{jump:t===1}})
      assert.ok(g.items.hearts.includes(id))
      assert.equal(p.hp,p.maxHp)
    }
  }
  assert.equal(g.items.hearts.length,4)
  assert.equal(g.player.maxHp,24)
})
test('three sums per upgrade, protection halves damage, buster increases power, tank recharges',()=>{
  const g=game()
  for(const {id,upgrade} of stages.slice(1)){
    startStage(g,id)
    assert.ok(openMath(g,upgrade))
    solve(g);solve(g)
    assert.ok(!g.items[upgrade])
    solve(g)
    assert.ok(g.items[upgrade] && g.open[upgrade])
  }
  hurt(g,{x:77})
  assert.equal(g.player.hp,15)
  assert.ok(heal(g) && !g.items.tank)
  assert.equal(g.player.hp,16)
  fire(g,2);assert.equal(g.shots[0].damage,10)
})
const expected={
  intro:['sprint','leap','rest'],ice:['slide','blocks','snow'],volt:['sprint','sparks','hang','drop'],
  storm:['dive','gust','tornado'],fire:['leap','reverse','rest'],copter:['hover','rest']
}
for(const id of Object.keys(expected)) test(id+' attack cycle and effects',()=>{
  const b=boss(id),shots=[],phases=new Set(),p=player(1880,162)
  let pushed=false,blocks=false
  for(let t=0;t<510;t++){
    phases.add(b.phase)
    bossStep(b,p,shots)
    pushed||=!!b.wind
    blocks||=!!b.blocks.length
    assert.ok(b.y>=0 && b.y<=144 && Number.isFinite(b.x))
  }
  for(const phase of expected[id]) assert.ok(phases.has(phase))
  if(['ice','storm'].includes(id)) assert.ok(pushed)
  if(id==='ice') assert.ok(blocks)
  if(id==='fire') assert.ok(b.belt===1 && shots.some(s=>s.type==='wave'))
  if(id==='storm') assert.ok(shots.some(s=>s.type==='twister'))
  if(id==='volt'){
    const bolt=shots.find(s=>s.type==='spark')
    const g=start(id);startBoss(g)
    for(let t=0;t<157;t++) advance(bolt,solids(g))
    assert.ok(bolt.vy<0 && bolt.y<174)
  }
  assert.ok(shots.length)
})
for(const {id,weapon,weak} of stages){
  test(id+' can be beaten from full health using only timed blaster inputs',()=>{
    const g=start(id);startBoss(g)
    for(let n=0;g.boss && n<2400;n++){
      const p=g.player,dir=Math.sign(g.boss.x-p.x),turn=p.dir!==dir,shoot=n%12===0
      step(g,{left:turn && dir===-1,right:turn && dir===1,shoot,pressed:{shoot}})
      assert.equal(g.cam.x,arenaX)
    }
    assert.ok(g.won && g.items.cleared.includes(id))
    if(weapon) assert.ok(g.items[weapon] && g.player.weapon===weapon)
    tap(g,'confirm');assert.equal(g.scene,'select')
  })
  if(weak) test(id+' weakness doubles damage, flashes and briefly interrupts movement',()=>{
    const g=start(id)
    g.items[weak]=true
    assert.ok(equip(g,weak))
    assert.notEqual(g.player.color,'cyan')
    fire(g)
    const b=boss(id),normal=boss(id)
    hitBoss(normal,{weapon:'blaster',damage:4})
    hitBoss(b,g.shots[0])
    assert.equal(b.maxHp-b.hp,2*(normal.maxHp-normal.hp))
    assert.ok(b.stun && b.flash)
    bossStep(b,g.player,[])
    assert.equal(b.timer,0)
    if(id==='ice'){
      b.phase='slide';b.flash=0
      hitBoss(b,g.shots[0])
      assert.equal(b.maxHp-b.hp,8)
    }
  })
}
test('progress validates types, derives weapons from wins, restores checkpoint and reset asks twice',()=>{
  let raw
  const storage={getItem(){return raw},setItem(key,s){raw=s}}
  for(raw of [null,'{','null','{}','{"version":0,"dash":true}','{"version":1,"dash":"yes","tank":true,"cleared":42}'])
    assert.deepEqual(loadProgress(storage),inventory())
  assert.deepEqual(loadProgress({getItem(){throw Error()}}),inventory())
  const g=start('ice')
  g.save=()=>saveProgress(storage,g.items)
  Object.assign(g.items,{sub:true,tank:true,armor:true,dash:true,buster:true,hearts:['ice'],cleared:['intro','storm']})
  openMath(g,'checkpoint');solve(g);solve(g)
  const restored=loadProgress(storage)
  assert.ok(restored.sub && restored.tank && restored.armor && restored.buster && restored.dash)
  assert.ok(restored.storm && !restored.saw)
  const next=game(undefined,undefined,undefined,restored)
  startStage(next,'ice')
  assert.equal(next.player.x,1053)
  assert.equal(next.player.maxHp,18)
  g.player.hp=1;heal(g)
  assert.equal(loadProgress(storage).tank,false)
  screen(g,'parents');choose(g,4);back(g)
  assert.ok(g.items.dash)
  choose(g,4);choose(g,1)
  assert.deepEqual(loadProgress(storage),inventory())
  assert.equal(g.scene,'select')
})
test('each capsule can be used at its actual position after clearing enemies',()=>{
  for(const {id,upgrade} of stages.slice(1)){
    const g=start(id)
    const station=g.level.stations.find(s=>s.kind===upgrade)
    Object.assign(g.player,{x:station.x,y:162})
    g.enemies=[]
    tap(g,'down')
    assert.equal(g.math.kind,upgrade)
    for(let n=0;n<3;n++)solve(g)
    assert.ok(g.items[upgrade])
    tap(g,'down')
    assert.equal(g.scene,'play')
  }
})
test('empty special switches to the free blaster and each ammunition bar is independent',()=>{
  const g=start()
  Object.assign(g.items,{volt:true,storm:true})
  g.items.ammo.volt=1
  equip(g,'volt')
  tap(g,'shoot')
  assert.equal(g.items.ammo.volt,0)
  assert.equal(g.items.ammo.storm,20)
  tap(g,'shoot')
  assert.equal(g.player.weapon,'blaster')
  assert.equal(g.shots.at(-1).type,'blast')
})

test('all rollers start on a surface and move without intersecting the floor',()=>{
  for(const {id} of stages){
    const g=start(id),blocks=solids(g)
    for(const e of g.enemies.filter(e=>e.type==='roll')){
      assert.ok(blocks.some(b=>b.y===e.y+e.h && e.x>=b.x && e.x+e.w<=b.x+b.w),id)
      const positions=new Set()
      for(let t=0;t<180;t++){
        patrol(e,g.player,blocks,[])
        assert.ok(!blocks.some(b=>overlap(e,b)),id)
        positions.add(e.x)
      }
      assert.ok(positions.size>10,id)
    }
  }
})
test('no further losses while waiting after a wind, belt or lava fall',()=>{
  for(const id of ['fire','volt','storm']){
    const g=start(id)
    g.enemies=[]
    Object.assign(g.player,{x:1099,y:162})
    for(let n=0;n<400 && !g.player.recovering;n++) step(g)
    assert.equal(g.player.hp,14,id)
    const {x,y}=g.player
    for(let n=0;n<900;n++) step(g)
    assert.deepEqual([g.player.hp,g.player.x,g.player.y],[14,x,y],id)
    step(g,{right:true})
    assert.ok(!g.player.recovering && g.player.x>x)
  }
})
test('steady jumps up one wall work with a range of child-friendly rhythms',()=>{
  for(const {id,shaft} of stages){
    const g=start(id),blocks=solids(g)
    for(const interval of [18,20,24,28,30,35,40]){
      const p=player(shaft-14,348)
      for(let t=0;t<400 && p.x<shaft;t++){
        move(p,{right:true,jump:t%interval<interval-3,pressed:{jump:t%interval===0}},blocks)
      }
      assert.ok(p.x>=shaft && p.y<=162,id+' '+interval)
    }
  }
})
test('the airlock closes in order and never pulls a late landing through a solid door',()=>{
  const g=start('ice'),p=g.player
  Object.assign(p,{x:1726,y:162})
  tap(g,'down')
  solve(g);solve(g);solve(g)
  const heights=[]
  for(let n=0;n<=12;n++){
    heights.push(gateHeight(g,'boss'))
    step(g)
  }
  assert.deepEqual([heights[0],heights[6],heights[12]],[184,92,0])
  tap(g,'jump')
  for(let n=0;n<60 && !g.transition;n++) step(g,{right:true,jump:true})
  assert.equal(g.transition,54)
  assert.equal(p.x,arenaX-16-p.w)
  while(g.transition){
    if(g.transition===48) assert.equal(gateHeight(g,'boss'),92)
    if(g.transition===36) assert.equal(gateHeight(g,'inner'),92)
    assert.ok(!openMath(g,'energy'))
    assert.ok(!solids(g).some(b=>overlap(p,b)))
    step(g)
  }
  assert.equal(g.boss.id,'ice')
  assert.equal(g.cam.x,arenaX)
})
