import test from 'node:test'
import assert from 'node:assert/strict'
import {game,step,nearby,safe} from '../src/game.js'
import {Input} from '../src/input.js'
import {seeded} from '../src/math.js'
import {start,tap} from './helpers.js'
import {solids,arenaX} from '../src/level.js'
import {move} from '../src/physics.js'

// One real controller sample per tick. Number keys answer the quizzes.
function controller(g){
  const input=new Input()
  return ({jump,shoot,dash,inventory,down,left,right,answer}={})=>{
    const buttons=[]
    for(const [id,pressed] of Object.entries({0:jump,1:dash,2:shoot,9:inventory,13:down,14:left,15:right}))
      buttons[id]={pressed}
    input.poll([{buttons}])
    if(answer){
      const key={code:'Digit'+answer}
      input.key(key,true)
      input.key(key,false)
    }
    const state=input.read()
    step(g,state)
    return state
  }
}
function climb(g,play){
  let direction=1,jumps=0,wasJumping=false
  for(let t=0;t<500;t++){
    const p=g.player
    if(p.x>=470 && p.grounded){
      assert.ok(jumps>=3)
      assert.equal(p.y,162)
      return
    }
    let jump=false
    if(p.wall && (p.grounded || p.vy>=-2) && p.x>=380){
      direction=p.grounded?1:-p.wall
      jump=true
      jumps++
    }
    if(p.y<=158)direction=1
    const hold=jump || wasJumping && p.vy<-2.5
    const state=play({right:direction===1,left:direction===-1,jump:hold})
    assert.equal(!!state.pressed.jump,jump)
    wasJumping=hold
  }
  assert.fail('could not climb the shaft')
}
function route(boots,useDash=false){
  const g=game(undefined,seeded(75)),play=controller(g)
  play({jump:true})
  climb(g,play)
  let solved=[],gapJumps=0,releases=0,hold=0
  for(let t=0;t<1000;t++){
    const p=g.player
    const station=nearby(g)
    if(station && (boots || station.kind!=='dash') && !solved.includes(station.kind)){
      // Let the last hit settle before interacting at the gate.
      for(let wait=0;wait<90 && !safe(g);wait++) play()
      play({down:true})
      assert.equal(g.math?.kind,station.kind)
      if(station.kind==='dash'){
        const q=g.math.question,hp=p.hp
        play({answer:1+q.choices.findIndex(n=>n!==q.result)})
        assert.ok(g.math.help);assert.equal(p.hp,hp)
      }
      const total=g.math.total
      for(let k=0;k<total;k++){
        const q=g.math.question
        play({answer:1+q.choices.indexOf(q.result)})
      }
      solved.push(station.kind)
      assert.equal(g.scene,'play')
    }
    const jump=p.grounded && [1220,1420,1620].map(v=>v-(useDash?30:0)).some(x=>p.x>=x && p.x<x+(useDash?30:7))
    if(jump){
      assert.equal(releases,gapJumps)
      hold=23
    }
    // Finish the optional capsule before attacking the cat.
    const shoot=p.x>550 && t%14===0
    const state=play({right:true,jump:hold>0,shoot,dash:useDash && jump})
    assert.equal(!!state.pressed.jump,jump)
    if(state.pressed.jump) gapJumps++
    if(state.released.jump) releases++
    if(hold) hold--
    if(jump && useDash) assert.ok(state.pressed.dash && p.dashAir)
    if(g.boss){
      assert.equal(gapJumps,3);assert.equal(releases,3)
      assert.deepEqual(solved,[...(boots?['dash']:[]),'checkpoint','station','boss'])
      assert.equal(g.items.dash,boots)
      assert.ok(g.checkpoint && g.open.boss)
      return {g,play}
    }
  }
  assert.fail('route stalled near '+g.player.x+', '+g.player.y+' after '+solved)
}
test('wall jump shaft and all three gaps to boss with no dash, no teleport',()=>{
  const {g,play}=route(false)
  assert.ok(g.boss && g.player.x>arenaX)
  for(let n=0;n<25;n++)play({left:true})
  assert.equal(g.player.x,arenaX)
})
test('start, capsule, retry, checkpoint, recharge, boss, victory, inventory, saw',()=>{
  const {g,play}=route(true)
  let ticks=0
  while(g.boss && ticks<5400){
    const p=g.player
    const dir=Math.sign(g.boss.x-p.x),turn=p.dir!==dir,shoot=ticks%45===0
    play({left:turn && dir===-1,right:turn && dir===1,shoot})
    ticks++
  }
  assert.ok(g.won && g.items.saw && g.scene==='victory')
  assert.ok(ticks>=45*60 && ticks<=90*60)
  assert.equal(g.player.color,'orange')
  for(let n=0;n<155;n++)play()
  assert.equal(g.scene,'practice')
  play({inventory:true});play({jump:true})
  assert.equal(g.player.weapon,'blaster')
  play({inventory:true});play({right:true});play({jump:true})
  const energy=g.items.energy
  play({shoot:true})
  assert.equal(g.shots[0].type,'saw')
  assert.equal(g.items.energy,energy-1)
})
test('both locked doors stop movement and survive cancellation',()=>{
  const g=start()
  for(const x of [1020,1790]){
    Object.assign(g.player,{x:x-30,y:162,grounded:true})
    for(let k=0;k<18;k++)move(g.player,{right:true},solids(g))
    assert.equal(g.player.x+g.player.w,x)
    tap(g,'down');assert.ok(g.math);tap(g,'back')
    step(g,{right:true})
    assert.equal(g.player.x+g.player.w,x)
  }
})
test('dash jumps clear all gaps from a longer run-up',()=>{
  const {g}=route(true,true)
  assert.ok(g.boss && g.items.dash)
})
