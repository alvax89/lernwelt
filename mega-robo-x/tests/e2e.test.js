import test from 'node:test'
import assert from 'node:assert/strict'
import {game,step,nearby,safe,startStage} from '../src/game.js'
import {Input} from '../src/input.js'
import {loadProgress,saveProgress} from '../src/inventory.js'
import {seeded} from '../src/math.js'
import {tap,start} from './helpers.js'
import {solids,arenaX,stages,overlap} from '../src/level.js'
import {move} from '../src/physics.js'

function route(id,{boots=false,campaign,delay=0,lead=14}={}){
  const g=campaign || game(undefined,seeded(75))
  if(!campaign) startStage(g,id)
  assert.equal(g.level.id,id)
  assert.equal(g.scene,'play')
  let dashes=0
  const pad=new Input(),l=g.level,p=g.player, sides=new Set(), solved=[]
  let direction=1,hold=0,climbed=false,pan=0,mini=false
  const play=({jump,shoot,dash,down,left,right,answer}={})=>{
    const buttons=[]
    for(const [n,pressed] of Object.entries({0:jump,1:dash,2:shoot,13:down,14:left,15:right})) buttons[n]={pressed}
    pad.poll([{mapping:'standard',buttons}])
    if(answer){
      const key={code:'Digit'+answer}
      pad.key(key,true);pad.key(key,false)
    }
    const sample=pad.read()
    step(g,sample)
    assert.equal(g.player,p,id+' unexpected respawn')
    assert.ok(!p.recovering,id+' fell at '+p.x+' frame '+g.frame)
    if(g.math) assert.ok(p.grounded && !g.boss && !g.mini && !g.transition && !g.combatTime)
    if(sample.pressed.dash && g.player.dashAir) dashes++
  }
  for(let t=0;t<delay;t++) play()
  for(let t=0;t<2700;t++){
    assert.ok(!solids(g).some(b=>!['car','lift'].includes(b.kind) && overlap(p,b)),id+' inside solid')
    if(g.boss){
      assert.deepEqual([...sides].sort(),[-1,1])
      assert.ok(climbed && g.checkpoint && g.open.boss && pan===54)
      assert.deepEqual(solved.filter(x=>['checkpoint','boss'].includes(x)),['checkpoint','boss'])
      if(campaign) assert.ok(solved.includes(l.upgrade),id+' missed '+l.upgrade)
      else assert.equal(g.items.dash,boots)
      if(boots) assert.ok(solved.includes('dash') && dashes>=2)
      if(id==='intro') assert.ok(mini && g.miniDone)
      assert.equal(g.cam.x,arenaX)
      for(let n=0;n<25;n++)play({left:true})
      assert.equal(g.player.x,arenaX)
      for(let n=0;g.boss && n<2400;n++){
        assert.equal(p.weapon,'blaster')
        const dir=Math.sign(g.boss.x-p.x)
        play({left:p.dir!==dir && dir===-1,right:p.dir!==dir && dir===1,shoot:n%12===0})
        assert.equal(g.cam.x,arenaX)
      }
      assert.ok(g.won && g.items.cleared.includes(id),id+' failed to win')
      play({jump:true})
      assert.equal(g.scene,'select')
      play()
      return
    }
    if(g.transition){
      if(g.transition===40) assert.ok(!g.open.boss && !g.open.inner)
      if(g.transition===25) assert.ok(!g.open.boss && g.open.inner)
      const x=g.cam.x
      pan++;play()
      assert.ok(g.cam.x>=x)
      continue
    }
    const s=nearby(g)
    if(s && (s.gate || boots || campaign) && !solved.includes(s.kind)){
      if(!safe(g)){play({shoot:t%10===0});continue}
      play({down:true})
      assert.equal(g.math?.kind,s.kind)
      while(g.math){
        const q=g.math.question
        play({answer:q.choices.indexOf(q.result)+1})
      }
      solved.push(s.kind)
      play()
      continue
    }
    const inShaft=p.x>=l.shaft-l.gap && !climbed
    if(inShaft && p.x>=l.shaft && p.grounded){
      climbed=true
      if(campaign && l.heart){
        // Von der oberen Kante auf das Dach links und zurück über den Schacht.
        for(let n=0;p.x>l.shaft+2 && n<60;n++) play({left:true})
        play({left:true})
        for(let n=0;!g.items.hearts.includes(id) && n<100;n++) play({left:true,jump:n<21})
        assert.ok(g.items.hearts.includes(id),id+' missed heart')
        for(let n=0;p.x<l.shaft-l.gap-15 && n<100;n++) play({right:true})
        for(let n=0;n<44;n++) play({right:true,jump:n<21})
        assert.ok(p.x>=l.shaft && p.grounded,id+' return from heart')
        continue
      }
    }
    let jump=false
    if(inShaft && p.wall && (p.grounded || p.vy>=-2)){
      if(!p.grounded) sides.add(p.wall)
      direction=p.grounded?1:-p.wall
      jump=true
    }
    if(p.y<=162) direction=1
    const gap=l.gaps.find(b=>p.x>=b.x-(boots?66:lead) && p.x<b.x+2)
    if(p.grounded && gap) jump=true
    if(p.grounded && l.moving.some(b=>b.kind==='lift' && p.y+p.h===b.y && p.x>b.x+23 && p.x<b.x+b.w)) jump=true
    if(jump) hold=21
    if(g.mini) mini=true
    const wait=g.mini && p.x>640
    const shoot=(!boots || p.x>560) && t%10===0 && (!inShaft || climbed)
    play({jump:hold-->0,shoot,right:direction===1&&!wait,left:direction===-1,
      dash:boots && jump && !!gap})
    if(inShaft && p.vy>=-2.5) hold=0
  }
  assert.fail(id+' stalled '+JSON.stringify({p,solved,mini:g.mini,sides:[...sides],climbed}))
}
for(const {id} of stages) test(id+' from start via both shaft walls and gates to blaster victory without boots',()=>route(id))
test('dash jumps from longer run-up to the arena',()=>route('ice',{boots:true}))
test('one campaign from title to all five victories, hearts and upgrades via input only',()=>{
  const g=game(undefined,seeded(17)),pad=new Input()
  const storage={getItem(key){return this[key]},setItem(key,value){this[key]=value}}
  g.save=()=>saveProgress(storage,g.items)
  const confirm=()=>{
    for(const pressed of [true,false]){
      pad.poll([{mapping:'standard',buttons:[{pressed}]}])
      step(g,pad.read())
    }
  }
  confirm()
  for(const {id} of stages){
    assert.equal(g.scene,'select')
    confirm()
    route(id,{campaign:g})
  }
  assert.ok(g.items.dash && g.items.armor && g.items.buster && g.items.sub)
  assert.equal(g.items.hearts.length,4)
  assert.equal(g.player.maxHp,24)
  assert.ok(g.items.ice && g.items.volt && g.items.storm && g.items.saw)
  assert.deepEqual(loadProgress(storage),g.items)
})
test('routes tolerate changing platform and wind phases and different takeoffs',()=>{
  const full=process.env.MRX_SWEEP==='1'
  const worlds=full?stages.map(s=>s.id):['storm']
  const delays=full?Array.from({length:18},(_,i)=>i*13):[0,13,65,117,169,221]
  for(const id of worlds) for(const delay of delays) for(const lead of [14,28,36]){
    try{route(id,{delay,lead})}
    catch(error){throw new Error(id+' delay='+delay+' lead='+lead,{cause:error})}
  }
})
test('both locked doors stop movement and survive cancellation',()=>{
  const g=start()
  for(const x of [1020,1740]){
    Object.assign(g.player,{x:x-30,y:162,grounded:true})
    for(let k=0;k<18;k++)move(g.player,{right:true},solids(g))
    assert.equal(g.player.x+g.player.w,x)
    tap(g,'down');assert.ok(g.math);tap(g,'back')
    step(g,{right:true})
    assert.equal(g.player.x+g.player.w,x)
  }
})
