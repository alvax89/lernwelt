import test from 'node:test'
import assert from 'node:assert/strict'
import {problem,balls,seeded} from '../src/math.js'
import {defaults,loadSettings,saveSettings} from '../src/settings.js'
import {safe,openMath,step,answer,choose,startBoss,victory,back} from '../src/game.js'
import {solve,start,tap} from './helpers.js'

for(const limit of [10,20]) for(const mixed of [false,true])
  test('10000 seeded questions within '+limit+' mixed='+mixed,()=>{
    const rng=seeded(103),ops=new Set(),results=new Set()
    for(let k=0;k<10000;k++){
      const {a,b,op,result,choices}=problem({limit,mixed},rng)
      ops.add(op);results.add(result)
      assert.ok([a,b,result,...choices].every(n=>Number.isInteger(n)&&n>=0&&n<=limit))
      assert.ok(a>=1 && b>=1)
      const dots=balls({a,b,op})
      if(op==='+'){
        assert.equal(dots.filter(v=>v.group===0).length,a)
        assert.equal(dots.filter(v=>v.group===1).length,b)
      }else assert.equal(dots.filter(v=>v.crossed).length,b)
      assert.equal(result,op==='+'?a+b:a-b)
      assert.equal(choices.length,4);assert.equal(new Set(choices).size,4)
      assert.ok(choices.includes(result))
    }
    assert.ok(ops.has('+') && results.has(limit))
    assert.equal(ops.has('-'),mixed)
    assert.equal(results.has(0),mixed)
  })
test('counting aid represents both groups and crossed-out subtraction',()=>{
  const plus=balls({a:4,b:3,op:'+'}),minus=balls({a:7,b:3,op:'-'})
  assert.deepEqual(plus.map(v=>v.group),[0,0,0,0,1,1,1])
  assert.ok(!plus.some(v=>v.crossed))
  assert.equal(minus.length,7);assert.equal(minus.filter(v=>v.crossed).length,3)
  assert.ok(balls({a:1,b:1,op:'-'}).every(v=>v.crossed))
})
test('unlimited wrong answers keep question, health and world frozen and give help',()=>{
  const g=start()
  openMath(g,'dash')
  const q=g.math.question
  const snapshot=JSON.stringify([g.player,g.enemies,g.cam,g.frame])
  for(let k=0;k<250;k++){
    answer(g,q.choices.findIndex(n=>n!==q.result))
    step(g,{left:true,shoot:true})
  }
  assert.equal(g.math.question,q)
  assert.equal(g.math.done,0);assert.ok(g.math.help);assert.equal(g.math.wrong.length,1)
  assert.equal(JSON.stringify([g.player,g.enemies,g.cam,g.frame]),snapshot)
  solve(g);assert.equal(g.math.done,1);assert.ok(!g.math.help)
})
test('all station lengths and rewards, including checkpoint health',()=>{
  for(const [kind,total] of Object.entries({checkpoint:2,boss:3,dash:3,station:2})){
    const g=start()
    g.player.hp=2;g.items.energy=0;g.items.tank=false
    assert.ok(openMath(g,kind))
    for(let n=0;n<total;n++){
      assert.equal(g.scene,'math');assert.equal(g.math.done,n);assert.ok(!g.open[kind])
      const q=g.math.question
      tap(g,'answer'+(1+q.choices.indexOf(q.result)))
    }
    assert.equal(g.scene,'play');assert.equal(g.math,null)
    if(kind!=='station') assert.ok(g.open[kind])
    if(kind==='checkpoint') assert.ok(g.checkpoint && g.player.hp===16)
    if(kind==='station'||kind==='checkpoint')assert.ok(g.items.energy===20 && g.items.tank)
    if(kind==='dash')assert.ok(g.items.dash)
  }
})
test('cannot open math midair, near an enemy or in a boss fight',()=>{
  const g=start()
  g.player.x=530;g.player.y=140;g.player.grounded=false
  tap(g,'down');assert.equal(g.math,null);assert.equal(openMath(g,'dash'),false)
  g.player.grounded=true;g.player.y=162;g.player.x=780
  assert.equal(openMath(g,'tank'),false)
  startBoss(g);assert.equal(openMath(g,'energy'),false)
  tap(g,'inventory');choose(g,3);assert.equal(g.scene,'inventory')
})
test('cancel does not grant reward, returning requires solving the quiz',()=>{
  const g=start()
  openMath(g,'checkpoint');solve(g);back(g)
  assert.equal(g.scene,'play');assert.ok(!g.checkpoint && !g.open.checkpoint)
  openMath(g,'checkpoint');assert.equal(g.math.done,0)
})
test('settings round-trip, malformed storage, absent or blocked storage',()=>{
  let raw
  const store={getItem:key=>{assert.equal(key,'mrx-settings-v1');return raw},
    setItem:(key,value)=>{assert.equal(key,'mrx-settings-v1');raw=value}}
  for(raw of ['{','null','false','{"mixed":42,"limit":15,"sound":"false"}'])
    assert.deepEqual(loadSettings(store),defaults)
  const s={limit:20,mixed:true,sound:false}
  saveSettings(store,s);assert.deepEqual(loadSettings(store),s)
  assert.deepEqual(loadSettings(),defaults)
  const blocked={getItem(){throw Error()},setItem(){throw Error()}}
  assert.deepEqual(loadSettings(blocked),defaults);assert.doesNotThrow(()=>saveSettings(blocked,s))
})
test('inventory quiz waits until an incoming plasma ball has passed',()=>{
  const g=start()
  g.hostile.push({type:'orb',x:158,y:358,vx:-1.65,life:80})
  tap(g,'inventory');choose(g,3)
  assert.equal(g.scene,'inventory')
  g.hostile[0].vx=1.65
  choose(g,3);assert.equal(g.scene,'math')
})
test('ranged combat at x=600 blocks both refills in flight, on hit and until combat ends',()=>{
  const g=start()
  Object.assign(g.player,{x:600,y:162,dir:1})
  const cat=g.enemies.find(e=>e.type==='cat')
  const blocked=()=>{
    assert.equal(safe(g),false)
    tap(g,'inventory')
    for(const k of [3,4]){
      choose(g,k)
      assert.equal(g.scene,'inventory')
      assert.equal(g.math,null)
    }
    back(g)
  }
  assert.ok(safe(g))
  tap(g,'shoot')
  blocked()
  for(let k=1;k<30;k++) step(g)
  assert.equal(cat.hp,3);assert.equal(cat.flash,7)
  assert.equal(g.frame,30);assert.equal(g.shots.length,0)
  blocked()
  tap(g,'shoot')
  for(let k=1;k<30;k++) step(g)
  assert.equal(cat.hp,2)
  blocked()
  const remaining=g.combatTime
  tap(g,'inventory')
  for(let k=0;k<120;k++) step(g)
  assert.equal(g.combatTime,remaining)
  back(g)
  for(let k=1;k<remaining;k++){
    step(g)
    assert.equal(safe(g),false)
  }
  assert.ok(remaining>30 && remaining<=90)
  step(g);assert.ok(safe(g))
  tap(g,'inventory');choose(g,3)
  assert.equal(g.math.kind,'tank')
  solve(g);choose(g,4);assert.equal(g.math.kind,'energy')
})
test('shots away from enemies, behind a closed gate and at practice targets allow math',()=>{
  const g=start()
  Object.assign(g.player,{x:600,y:162,dir:-1})
  tap(g,'shoot');assert.ok(safe(g))
  Object.assign(g.player,{x:1053,dir:-1,cool:0})
  tap(g,'shoot');assert.ok(safe(g))
  startBoss(g);victory(g);back(g)
  tap(g,'inventory');choose(g,0)
  g.player.dir=1;g.player.cool=0
  tap(g,'shoot');assert.ok(safe(g))
  for(let k=1;k<10;k++) step(g)
  assert.ok(g.enemies[0].flash)
  assert.ok(openMath(g,'energy'))
})
