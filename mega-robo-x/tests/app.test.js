import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {audio} from '../src/audio.js'
import {controls} from '../src/menu.js'
import {game,openMath,screen} from '../src/game.js'

test('inline favicon prevents an implicit favicon.ico request',()=>{
  const html=readFileSync(new URL('../index.html',import.meta.url),'utf8')
  assert.match(html,/<link rel="icon" href="data:,">/)
})

// Minimal browser doubles exercise the real module wiring without a display.
function element(action){
  return {
    dataset:{action},style:{},attrs:{},children:[],classList:{add(){},remove(){}},
    setAttribute(key,value){this.attrs[key]=value},setPointerCapture(){},
    replaceChildren(){this.children=[]},append(el){this.children.push(el)},
    querySelectorAll(){return this.children}
  }
}
test('app boot, frame accumulator, menu clicks, touch, keyboard, debug and render',async t=>{
  const events={},els={},frames=[],texts=[],pads=[]
  const nav=Object.getOwnPropertyDescriptor(globalThis,'navigator')
  t.after(()=>{if(nav) Object.defineProperty(globalThis,'navigator',nav);else delete globalThis.navigator})
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:{getGamepads:()=>pads}})
  for(const id of ['world','overlay','toggle','touch']) els[id]=element()
  const buttons=els.touch.children=['right','jump','shoot','dash'].map(element)
  let draws=0,depth=0,now=0
  const ctx={
    save(){depth++},restore(){depth--},translate(){},scale(){},
    fillText(s,x,y,width){
      assert.ok(!/[\u00df\u2013\u2014]/u.test(s))
      texts.push({s,x,y,width,color:this.fillStyle,align:this.textAlign})
    },
    fillRect(...args){draws++;assert.ok(args.every(Number.isFinite))}
  }
  els.world.getContext=()=>ctx
  const addEventListener=(id,fn)=>{events[id]=fn}
  const window={PointerEvent:class{},addEventListener,matchMedia:()=>({matches:true}),get localStorage(){throw Error()}}
  const document={getElementById:id=>els[id],createElement:()=>element(),addEventListener}
  for(const [key,value] of Object.entries({window,document,requestAnimationFrame:fn=>frames.push(fn)})){
    globalThis[key]=value; t.after(()=>{delete globalThis[key]})
  }
  await import('../src/main.js')
  function tick(delta=17){
    texts.length=0
    frames.shift()(now+=delta)
    assert.equal(depth,0)
  }
  function checkHelp(){
    for(const key of ['←→ / WASD','Laufen','/ Z','Sprung','X','Schuss','X halten','Laden','Shift','Tab / I','Inventar','Esc','Pause']){
      assert.ok(texts.some(t=>t.s===key),key)
    }
    for(const {x,y,width,align} of texts.filter(t=>t.width!==undefined)){
      const left=align==='left'?x:x-width/2
      assert.ok(left>=0 && width>0 && left+width<=400 && y>=8 && y<=217)
    }
  }
  const m=window.__MRX,g=m.game
  tick();assert.equal(m.state().scene,'title')
  checkHelp()
  els.overlay.children[1].onclick();tick();assert.equal(g.scene,'parents')
  els.overlay.children[5].onclick()
  els.overlay.children[0].onclick()
  tick();assert.equal(g.scene,'select')
  els.overlay.children[0].onclick()
  const before=g.frame
  tick(51);assert.equal(g.frame-before,3)
  assert.ok(draws>100 && !els.touch.hidden)
  for(const [id,event] of [[0,'blur'],[1,'visibilitychange']]){
    m.teleport(45,348)
    const pad={buttons:[],axes:[0,0]}
    pads[0]=pad
    pad.buttons[id]={pressed:true}
    tick()
    if(id===0) assert.ok(g.player.vy<0)
    if(id===1) document.hidden=true
    events[event]()
    const paused=g.frame
    tick(60000)
    assert.equal(g.scene,'pause')
    checkHelp()
    assert.ok(texts.some(t=>t.s==='Dash ab Kapsel'))
    // A hidden tab can report a spurious neutral sample.
    if(id===1){
      pads[0]={buttons:[],axes:[0,0]}
      tick()
      pads[0]=pad
    }
    if(id===1){document.hidden=false;events.visibilitychange()}
    else events.focus()
    tick(60000);tick()
    assert.equal(g.scene,'pause')
    pad.buttons[id].pressed=false
    tick()
    assert.equal(g.scene,'pause');assert.equal(g.frame,paused)
    pad.buttons[id].pressed=true
    tick();assert.equal(g.scene,'play')
    pads.length=0
    if(id===0) events.gamepaddisconnected()
    tick()
    assert.equal(g.scene,'pause')
    assert.ok(!g.connected)
    pads[0]=pad
    events.gamepadconnected()
    tick()
    assert.ok(g.connected && g.scene==='pause')
    pad.buttons[id].pressed=false
    tick()
    pad.buttons[id].pressed=true
    tick()
    assert.equal(g.scene,'play')
    pad.buttons[id].pressed=false
    tick()
    pads.length=0
    tick()
    assert.equal(g.scene,'play')
  }
  m.teleport(45,348)
  m.setTouch(false);assert.ok(els.touch.hidden)
  m.setTouch(true)
  buttons[0].onpointerdown({pointerId:5,preventDefault(){}})
  buttons[1].onpointerdown({pointerId:8,preventDefault(){}})
  tick()
  assert.ok(g.player.vx>0 && g.player.vy<0)
  buttons[0].onpointercancel({pointerId:5})
  buttons[1].onpointerup({pointerId:8})
  m.startStage('ice');m.teleport(530,162);tick();els.overlay.children[2].onclick();tick()
  assert.ok(m.state().mathOpen)
  m.answerWrong();tick();assert.ok(g.math.help)
  for(let k=0;k<3;k++)m.answerCorrect()
  tick();assert.ok(m.state().unlocked.dash)
  assert.ok(texts.some(t=>t.s.includes('Shift')) && g.noticeIcon==='dash')
  assert.ok(g.noticeTime>0 && g.noticeTime<=105)
  events.keydown({code:'Tab'});tick();assert.equal(g.scene,'inventory')
  events.keyup({code:'Tab'});m.closeInventory();tick()
  events.blur();tick();assert.equal(g.scene,'pause')
  events.focus()
  checkHelp()
  assert.ok(texts.some(t=>t.s==='Dash') && !texts.some(t=>t.s==='Dash ab Kapsel'))
  els.overlay.children[0].onclick()
  m.toBoss('fire');tick();assert.ok(m.state().bossHp)
  m.defeatBoss();tick();assert.equal(g.scene,'victory')
  els.overlay.children[0].onclick();tick();assert.equal(g.scene,'select')
  m.startStage('ice')
  assert.ok(m.equip('saw'));m.openInventory();tick();m.closeInventory()
  assert.ok(m.openMath('energy'));m.answerCorrect();tick()
  assert.equal(m.state().player.color,'orange')
})
test('all overlay hit areas fit the 400 by 225 canvas and scale within both viewports',()=>{
  const g=game()
  openMath(g,'dash')
  for(const scene of ['play','inventory','pause','victory','title','parents','math','reset','controller','select']){
    screen(g,scene)
    for(const {x,y,w,h} of controls(g)) for(const [vw,vh] of [[1280,720],[844,390],[1024,768],[768,1024]]){
      const scale=Math.min(vw/400,vh/225)
      assert.ok(x>=0 && y>=0 && (x+w)*scale<=vw && (y+h)*scale<=vh)
    }
  }
})
test('audio unlock, synthesized sequence and muting',t=>{
  const sounds=[]
  class Context{
    constructor(){this.currentTime=0;this.state='running'}
    createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}
    createOscillator(){
      const frequency={}
      return {frequency,connect(){},start(){sounds.push(frequency.value)},stop(){}}
    }
  }
  globalThis.window={AudioContext:Context};t.after(()=>{delete globalThis.window})
  const s={sound:true},a=audio(s)
  a.play('jump');assert.equal(sounds.length,0)
  a.unlock();a.play('jump');assert.equal(sounds.length,2)
  s.sound=false;a.play('win');assert.equal(sounds.length,2)
})

test('real sprite, effect and scenery baking, all stage draws and cached layers',async t=>{
  const {renderer}=await import('../src/render.js')
  const {startStage,startBoss,step,selectStage}=await import('../src/game.js')
  const {stages}=await import('../src/level.js')
  const {equip}=await import('../src/inventory.js')
  let created=0,images=0
  function canvas(){
    const ctx={depth:0,save(){this.depth++},restore(){assert.ok(--this.depth>=0)},
      beginPath(){},rect(){},clip(){},translate(){},scale(){},rotate(){},
      fillRect(...args){if(!args.every(Number.isFinite)) assert.fail('invalid rectangle')},
      drawImage(image,...args){
        images++
        if(!image?.width || !image?.height || !args.every(Number.isFinite)) assert.fail('invalid sprite')
      }}
    created++
    return ctx.canvas={width:400,height:225,getContext(){return ctx}}
  }
  globalThis.document={createElement:canvas}
  t.after(()=>{delete globalThis.document})
  const screenCanvas=canvas(),draw=renderer(screenCanvas),g=game()
  draw(g,0)
  selectStage(g);draw(g,10)
  for(const {id,shaft,weapon} of stages){
    startStage(g,id)
    for(const [x,y] of [[0,172],[shaft-155,65],[800,0],[1230,0],[1500,0]]){
      g.cam={x,y}
      draw(g,10)
      const count=created
      draw(g,11)
      assert.equal(created,count)
    }
    startBoss(g)
    if(weapon){
      g.items[weapon]=true;equip(g,weapon)
      step(g,{pressed:{shoot:true}})
      draw(g,12)
      equip(g,'blaster')
      draw(g,13)
    }
    for(let t=0;t<470;t++){
      step(g,{shoot:t%105<95,pressed:{shoot:t%105===0}})
      if(t%9===0) draw(g,t)
    }
    for(const name of ['inventory','reset','parents','controller','pause']){
      screen(g,name);draw(g,24)
    }
  }
  assert.equal(screenCanvas.getContext().depth,0)
  assert.equal(screenCanvas.getContext().imageSmoothingEnabled,false)
  assert.ok(images>1200)
})
