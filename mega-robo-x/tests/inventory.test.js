import test from 'node:test'
import assert from 'node:assert/strict'
import {game,choose,step,back,startBoss,victory} from '../src/game.js'
import {start,tap,solve} from './helpers.js'
test('inventory freezes the player, enemies, boss, bullets and clock',()=>{
  const g=start()
  startBoss(g);tap(g,'shoot');tap(g,'inventory')
  const frozen=JSON.stringify(g)
  for(let k=0;k<300;k++)step(g,{right:true,shoot:true})
  assert.equal(JSON.stringify(g),frozen)
  tap(g,'back');step(g);assert.notEqual(JSON.stringify(g),frozen)
})
test('weapon selection locked then usable with navigation and confirm',()=>{
  const g=start()
  tap(g,'inventory');choose(g,1);assert.equal(g.player.weapon,'blaster')
  back(g);startBoss(g);victory(g);back(g)
  tap(g,'inventory');choose(g,0);assert.equal(g.player.color,'cyan')
  tap(g,'inventory');tap(g,'right');tap(g,'confirm')
  assert.equal(g.player.weapon,'saw');assert.equal(g.player.color,'orange')
  assert.equal(g.scene,'practice')
})
test('full tank heals once, no waste at max HP, math restores both resources separately',()=>{
  const g=start()
  tap(g,'inventory');choose(g,2);assert.ok(g.items.tank)
  g.player.hp=2;choose(g,2)
  assert.equal(g.player.hp,16);assert.ok(!g.items.tank)
  g.player.hp=8;tap(g,'inventory');choose(g,2)
  assert.equal(g.player.hp,8)
  g.items.energy=0
  choose(g,3);assert.equal(g.math.kind,'tank');solve(g)
  assert.ok(g.items.tank);assert.equal(g.items.energy,0);assert.equal(g.scene,'inventory')
  choose(g,4);assert.equal(g.math.kind,'energy');solve(g)
  assert.equal(g.items.energy,20);assert.equal(g.scene,'inventory')
})
test('parents entry from title and inventory, settings callback and back',()=>{
  const g=game()
  let changes=0
  g.onSettings=()=>changes++
  choose(g,1);assert.equal(g.scene,'parents')
  for(const k of [0,1,2]) choose(g,k)
  assert.deepEqual(g.settings,{limit:20,mixed:true,sound:false});assert.equal(changes,3)
  back(g);assert.equal(g.scene,'title')
  choose(g,0);tap(g,'inventory');choose(g,6);back(g)
  assert.equal(g.scene,'inventory')
})
