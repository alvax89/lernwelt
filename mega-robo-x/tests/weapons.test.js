import test from 'node:test'
import assert from 'node:assert/strict'
import {stage,fire,trigger,advance} from '../src/weapons.js'
import {step,startBoss,victory} from '../src/game.js'
import {equip} from '../src/inventory.js'
import {enemy} from '../src/enemies.js'
import {start} from './helpers.js'
test('three simultaneous blaster shots and no energy cost',()=>{
  const g=start()
  for(let i=0;i<4;i++){g.player.cool=0;assert.equal(fire(g),i<3)}
  assert.equal(g.shots.length,3);assert.equal(g.items.ammo.saw,20)
})
test('charge at 30 and 90 ticks, sound at each threshold, fire on release',()=>{
  assert.deepEqual([0,29,30,89,90].map(stage),[0,0,1,1,2])
  const g=start(),sounds=[]
  g.fx=n=>sounds.push(n)
  for(let i=0;i<90;i++)trigger(g,{shoot:true,pressed:{shoot:i===0}})
  trigger(g,{released:{shoot:true}})
  assert.deepEqual(sounds,['shoot','charge','charge','blast'])
  assert.equal(g.player.charge,0);assert.ok(g.shots[1].pierce)
  assert.equal(g.shots[1].damage,6)
})
test('full charge passes through two enemies, small shot hits just one',()=>{
  for(const n of [0,1,2]){
    const g=start()
    g.enemies=[enemy('target',80,352),enemy('target',110,352)]
    fire(g,n)
    for(let k=0;k<16;k++)step(g)
    assert.deepEqual(g.enemies.map(e=>e.hp),[[2,3],[0,3],[0,0]][n])
  }
})
test('saw locked before boss, victory changes palette and enables limited ammo',()=>{
  const g=start('fire')
  assert.equal(equip(g,'saw'),false)
  startBoss(g);victory(g)
  assert.ok(g.items.saw);assert.equal(g.player.color,'orange')
  g.items.ammo.saw=1
  assert.ok(fire(g));assert.equal(g.shots[0].type,'saw')
  assert.equal(g.items.ammo.saw,0)
  g.player.cool=0
  assert.equal(fire(g),false)
})
test('saw bounces off wall and floor',()=>{
  const b={type:'saw',x:9,y:9,w:10,h:10,vx:2,vy:2,life:10}
  advance(b,[{x:20,y:0,w:4,h:20},{x:0,y:20,w:40,h:5}])
  assert.equal(b.vx,-2);assert.ok(b.vy<=-2);assert.equal(b.life,9)
})
test('charged release at tick 47 replaces the oldest normal shot at the checkpoint',()=>{
  const g=start(),sounds=[]
  g.fx=s=>sounds.push(s)
  Object.assign(g.player,{x:1053,y:162,dir:1})
  for(let k=0;k<=46;k++){
    const shoot=k===0 || k===7 || k>=14
    step(g,{shoot,pressed:{shoot:k===0 || k===7 || k===14},released:{shoot:k===1 || k===8}})
    assert.ok(g.shots.length<=3)
  }
  assert.equal(g.player.charge,33)
  assert.deepEqual(g.shots.map(b=>b.power),[0,0,0])
  const [first,second,third]=g.shots
  step(g,{released:{shoot:true}})
  assert.deepEqual(g.shots.map(b=>b.power),[0,0,1])
  assert.ok(!g.shots.includes(first) && g.shots[0]===second && g.shots[1]===third)
  assert.equal(g.player.charge,0)
  assert.deepEqual(sounds.slice(-2),['charge','blast'])
})
test('full charge at capacity preserves older charged shots',()=>{
  const g=start()
  for(const power of [1,0,0,2]){
    g.player.cool=0
    assert.ok(fire(g,power))
  }
  assert.deepEqual(g.shots.map(b=>b.power),[1,0,2])
})
test('when only charged shots remain the next release waits for a free slot',()=>{
  const g=start()
  for(let k=0;k<3;k++){
    g.player.cool=0
    fire(g,1)
  }
  g.player.cool=0
  g.player.charge=90
  g.shots[0].life=1
  step(g,{released:{shoot:true}})
  assert.equal(g.shots.length,2)
  assert.equal(g.player.charge,90)
  step(g)
  assert.deepEqual(g.shots.map(b=>b.power),[1,1,2])
  assert.equal(g.player.charge,0)
})
