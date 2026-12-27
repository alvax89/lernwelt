import test from 'node:test'
import assert from 'node:assert/strict'
import {step,startBoss,hurt,respawn} from '../src/game.js'
import {boss,bossStep} from '../src/boss.js'
import {damage,enemy,patrol} from '../src/enemies.js'
import {fire} from '../src/weapons.js'
import {start} from './helpers.js'

test('damage, flash, explosion, drop and removal',()=>{
  const g=start(), e=enemy('roll',86,352)
  assert.equal(damage(e,1),false);assert.equal(e.hp,2);assert.ok(e.flash)
  g.enemies=[e]
  fire(g,1)
  for(let k=0;k<8;k++)step(g)
  assert.equal(g.enemies.length,0);assert.equal(g.drops.length,1)
  assert.ok(g.particles.length)
})
test('cat keeps the same aim through 36 warning ticks and fires despite a side change',()=>{
  const e=enemy('cat',100,161),shots=[]
  for(let k=1;k<144;k++){
    patrol(e,{x:k<126?20:180},[],shots)
    assert.equal(e.dir,-1)
    assert.equal(e.warn,k>=108);assert.equal(shots.length,0)
  }
  patrol(e,{x:180},[],shots)
  assert.equal(shots.length,1);assert.equal(shots[0].vx,-1.65);assert.ok(!e.warn)
  assert.equal(e.dir,-1)
  patrol(e,{x:180},[],shots)
  assert.equal(e.dir,1)
})
test('roller turns at both edges and walls',()=>{
  for(const wall of [false,true]){
    const e=enemy('roll',20,0),floor={x:wall?-50:20,y:18,w:120,h:10}
    patrol(e,{},[floor,{x:0,y:0,w:wall?20:1,h:18}],[])
    assert.equal(e.dir,1);assert.equal(e.x,20)
  }
})
test('boss warning, sprint, windup, leap with saw, wave, reversal, rest, repeat',()=>{
  const b=boss(),shots=[],phases=[b.phase]
  for(let t=0;t<450;t++){
    bossStep(b,{x:1880,y:162},shots)
    if(b.phase!==phases.at(-1))phases.push(b.phase)
  }
  assert.deepEqual(phases,['warning','sprint','windup','leap','reverse','rest','warning'])
  assert.deepEqual(shots.map(s=>s.type),['blade','wave','wave','flame'])
})
test('boss contact hurts once, knockback and invulnerability follow',()=>{
  const g=start();startBoss(g)
  g.player.x=g.boss.x-6
  step(g)
  assert.equal(g.player.hp,14);assert.ok(g.player.inv && g.player.vx<0)
  hurt(g,g.boss);assert.equal(g.player.hp,14)
})
test('boss takes real damage, last shot unlocks saw and returns to selection',()=>{
  const g=start('fire');startBoss(g)
  g.boss.hp=1
  fire(g)
  for(let k=0;k<75;k++)step(g)
  assert.equal(g.scene,'victory');assert.ok(g.items.saw)
  for(let k=0;k<150;k++)step(g)
  assert.equal(g.scene,'select')
  assert.ok(g.items.cleared.includes('fire'))
})
test('death returns to start or checkpoint with full health and retained upgrades',()=>{
  const g=start()
  g.items.dash=true
  respawn(g);assert.equal(g.player.x,45)
  g.checkpoint=true;g.open.checkpoint=true;startBoss(g);g.player.hp=0
  step(g)
  assert.ok(g.player.x>1020 && g.player.x<1100)
  assert.equal(g.player.hp,16);assert.ok(g.items.dash && g.open.boss && !g.boss)
})

test('invulnerability blocks contacts for the full second between hits',()=>{
  const g=start(),p=g.player
  hurt(g,{x:0})
  assert.equal(p.inv,60)
  for(let n=1;n<60;n++){
    step(g)
    hurt(g,{x:0})
    assert.equal(p.hp,14)
    assert.equal(p.inv,60-n)
  }
  step(g)
  hurt(g,{x:0})
  assert.equal(p.hp,12)
})
