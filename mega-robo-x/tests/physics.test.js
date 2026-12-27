import test from 'node:test'
import assert from 'node:assert/strict'
import {move,player} from '../src/physics.js'
const ground=[{x:0,y:100,w:120,h:32}]
const blocks=[...ground,{x:120,y:-100,w:16,h:240}]
const jump={jump:true,pressed:{jump:true}}
const air=(x=20,y=30)=>({...player(x,y),grounded:false,coyote:0})

test('gravity lands exactly on a tile and horizontal collisions stop movement',()=>{
  const p=air()
  move(p,{},blocks)
  assert.ok(p.vy>0)
  for(let n=0;n<80;n++) move(p,{right:true},blocks)
  assert.equal(p.y,78);assert.equal(p.x,106)
  assert.equal(p.vx,0);assert.ok(p.grounded)
})
test('jump rises and a held jump has a higher apex',()=>{
  function apex(hold){
    const p=player(30,78)
    move(p,jump,ground)
    assert.ok(p.vy<0 && !p.grounded)
    let best=p.y
    for(let i=0;i<50;i++){move(p,{jump:hold},ground);best=Math.min(best,p.y)}
    assert.ok(p.grounded)
    return best
  }
  assert.ok(apex(false)-apex(true)>35)
})
test('coyote jump works shortly after an edge but expires',()=>{
  for(const frames of [4,8]){
    const p=player(119,78)
    for(let k=0;k<frames;k++) move(p,{right:true},ground)
    move(p,jump,ground)
    assert.equal(p.vy<0,frames===4)
  }
})
test('buffered input triggers a jump on landing and expires in midair',()=>{
  for(const y of [72,12]){
    const p=air(20,y)
    p.vy=3
    move(p,jump,ground)
    let rose=false
    for(let k=0;k<30;k++){move(p,{jump:true},ground);rose||=p.vy<0}
    assert.equal(rose,y===72)
  }
})
test('wall slide reduces falling speed only when pressing into wall',()=>{
  const p=air(106)
  p.vy=5
  move(p,{right:true},blocks)
  assert.ok(p.slide && p.vy<=1.65)
  move(p,{},blocks)
  assert.ok(!p.slide && p.vy>1.65)
})
test('wall jump kicks away and locks the direction briefly',()=>{
  const p=air(106)
  move(p,{right:true,...jump},blocks)
  assert.ok(p.vx<-3 && p.vy<0)
  move(p,{right:true,jump:true},blocks)
  assert.ok(p.lock>0 && p.vx<0)
})
test('dash requires boots and dash jump keeps speed in air',()=>{
  const speeds=[]
  for(const boots of [false,true]){
    const p=player(10,78)
    move(p,{right:true,pressed:{dash:true}},ground,boots)
    assert.equal(!!p.dashTime,boots)
    move(p,{right:true,...jump},ground,boots)
    for(let n=0;n<8;n++)move(p,{right:true,jump:true},ground,boots)
    assert.equal(p.dashAir,boots)
    speeds.push(p.vx)
  }
  assert.ok(speeds[1]>2*speeds[0])
})
test('wall dash jump combines both buttons and needs boots',()=>{
  for(const boots of [true,false]){
    const p=air(106)
    move(p,{...jump,dash:true},blocks,boots)
    assert.equal(p.vx<=-4.5,boots)
    assert.ok(p.vy<0)
  }
})

test('at 60 Hz a held jump peaks at 47.5 pixels and falling caps at 5.75',()=>{
  const p=player(10,78)
  move(p,jump,ground)
  assert.equal(p.vy,-4.75)
  for(let n=1;n<20;n++) move(p,{jump:true},ground)
  assert.equal(p.vy,0)
  assert.equal(p.y,78-47.5)
  for(let n=0;n<50;n++) move(p,{},[])
  assert.equal(p.vy,5.75)
})
