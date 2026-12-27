import test from 'node:test'
import assert from 'node:assert/strict'
import {Input} from '../src/input.js'

test('all specified keys map to actions and prevent browser defaults',()=>{
  const i=new Input()
  const map={
    left:'ArrowLeft KeyA',right:'ArrowRight KeyD',up:'ArrowUp KeyW',down:'ArrowDown KeyS',
    jump:'ArrowUp KeyW Space KeyK KeyZ',shoot:'KeyX KeyJ KeyF',dash:'KeyL KeyC ShiftLeft ShiftRight',
    prev:'KeyQ',next:'KeyR',inventory:'KeyI KeyE Tab',pause:'Escape KeyP',confirm:'Space Enter KeyZ KeyK',back:'Escape'
  }
  for(let n=1;n<=5;n++)map['answer'+n]='Digit'+n+' Numpad'+n
  for(const [action,group] of Object.entries(map)) for(const code of group.split(' ')){
    let prevented=false
    const key=code.startsWith('Key')?code.slice(3).toLowerCase():''
    i.key({code,key,preventDefault(){prevented=true}},true)
    const state=i.read()
    assert.ok(prevented && state[action] && state.pressed[action],code)
    assert.ok(!i.read().pressed[action])
    i.key({code},false)
    const up=i.read()
    assert.ok(!up[action] && up.released[action])
  }
})
test('gamepad buttons, d-pad, menu dual mapping and disconnect',()=>{
  const i=new Input()
  for(const [id,actions] of Object.entries({0:['jump','confirm'],1:['dash','back'],2:['shoot'],
    3:['inventory'],4:['prev'],5:['next'],7:['dash'],9:['inventory'],12:['up'],13:['down'],14:['left'],15:['right']})){
    const pad={buttons:[],axes:[]}
    pad.buttons[id]={pressed:true}
    i.poll([null,pad])
    const s=i.read()
    for(const a of actions) assert.ok(s.connected && s[a] && s.pressed[a])
    i.poll([])
    const up=i.read()
    for(const a of actions) assert.ok(!up.connected && up.released[a])
  }
})
test('analog stick deadzone and both axes',()=>{
  const i=new Input()
  i.poll([{axes:[-.31,.39]}])
  assert.deepEqual(i.read().pressed,{})
  i.poll([{axes:[-.8,.9]}]);assert.deepEqual(i.read().pressed,{left:true,down:true})
  i.poll([{axes:[.8,-.9]}]);assert.deepEqual(i.read().pressed,{right:true,up:true})
})
test('simultaneous pointers, cancellation and shared keyboard hold',()=>{
  const i=new Input()
  i.pointer(12,'right');i.pointer(37,'jump')
  assert.deepEqual(i.read().pressed,{right:true,jump:true})
  i.key({code:'KeyD',key:'d'},true)
  i.pointer(12,null);i.pointer(37,null)
  const s=i.read()
  assert.ok(s.right && !s.jump);assert.deepEqual(s.released,{jump:true})
  i.key({code:'KeyD'},false);assert.ok(i.read().released.right)
})
test('short taps between simulation ticks preserve both edges',()=>{
  const i=new Input()
  i.pointer(2,'shoot');i.pointer(2,null)
  const s=i.read()
  assert.ok(s.pressed.shoot && s.released.shoot && !s.shoot)
})
for(const [layout,code,key] of [['QWERTZ','KeyY','z'],['QWERTY','KeyZ','z'],['Shift+Z','KeyY','Z']]){
  test(layout+' uses the printed Z for jump and confirm until physical keyup',()=>{
    const i=new Input()
    if(key==='Z') i.key({code:'ShiftLeft',key:'Shift'},true)
    i.key({code,key},true)
    const down=i.read()
    assert.ok(down.pressed.jump && down.pressed.confirm)
    if(key==='Z'){
      assert.ok(down.dash)
      i.key({code:'ShiftLeft',key:'Shift'},false)
    }
    i.key({code,key:'y',repeat:true},true)
    const hold=i.read()
    assert.ok(hold.jump && hold.confirm && !hold.pressed.jump)
    i.key({code,key:'y'},false)
    const up=i.read()
    assert.ok(up.released.jump && up.released.confirm && !up.jump)
    i.key({code:'KeyZ',key:'y'},true)
    assert.deepEqual(i.read().pressed,{})
  })
}
test('reset ignores held buttons and stick until one neutral controller sample',()=>{
  const i=new Input()
  const pad={buttons:[{pressed:true}],axes:[0,0]}
  i.poll([pad]);assert.ok(i.read().pressed.jump)
  i.reset()
  i.poll([]);i.poll([pad]);assert.deepEqual(i.read().pressed,{})
  pad.buttons=[];pad.axes[0]=1
  i.poll([pad]);assert.deepEqual(i.read().pressed,{})
  pad.axes[0]=.1
  i.poll([pad]);assert.deepEqual(i.read().pressed,{})
  pad.buttons=[{pressed:true}]
  i.poll([pad]);assert.ok(i.read().pressed.confirm)
})

import {bindTouch} from '../src/ui.js'
import {game,step,openMath} from '../src/game.js'
import {weapons} from '../src/inventory.js'
import {start} from './helpers.js'

test('standard pad operates map, weapon menu, parents, controller view and four answers',()=>{
  const input=new Input(),g=game()
  const sample=(button,x=0,y=0)=>{
    const buttons=[]
    if(button!==null) buttons[button]={pressed:true}
    input.poll([{connected:true,mapping:'standard',buttons,axes:[x,y]}])
    step(g,input.read())
    input.poll([{buttons:[],axes:[0,0]}]);step(g,input.read())
  }
  sample(0);assert.equal(g.scene,'select')
  sample(null,1);assert.equal(g.selected,2)
  sample(0);assert.equal(g.scene,'select')
  g.items.cleared=['intro']
  sample(0);assert.equal(g.level.id,'volt')
  sample(9);assert.equal(g.scene,'inventory')
  for(let j=0;j<5;j++) sample(13)
  sample(15);sample(0)
  assert.equal(g.scene,'parents')
  sample(0);assert.equal(g.settings.limit,20)
  for(let j=0;j<3;j++) sample(13)
  sample(0);assert.equal(g.scene,'controller')
  sample(0);sample(1);assert.equal(g.scene,'controller')
  sample(9);sample(1);sample(1);assert.equal(g.scene,'play')
  assert.ok(openMath(g,'armor'))
  while(g.math){
    const q=g.math.question
    for(let k=0;k<q.choices.indexOf(q.result);k++) sample(15)
    sample(0)
  }
  assert.ok(g.items.armor)
  g.items.saw=true
  sample(5);assert.equal(g.player.weapon,'saw')
  sample(4);assert.equal(g.player.weapon,'blaster')
  input.poll([]);step(g,input.read())
  assert.ok(!g.connected)
})
test('digit and Q/R quick selection skip locked weapons and defer to quiz',()=>{
  const input=new Input(),g=start()
  const key=code=>{
    input.key({code},true);input.key({code},false)
    step(g,input.read())
  }
  key('Digit2');assert.equal(g.player.weapon,'blaster')
  g.items.saw=true
  key('KeyQ');assert.equal(g.player.weapon,'saw')
  key('KeyR');assert.equal(g.player.weapon,'blaster')
  for(const [n,id] of weapons.entries()){
    g.items[id]=true
    key('Digit'+(n+1)); assert.equal(g.player.weapon,id)
  }
  openMath(g,'tank')
  const q=g.math.question
  key('Digit'+(q.choices.indexOf(q.result)+1))
  assert.equal(g.scene,'play')
  assert.equal(g.player.weapon,'saw')
})
for(const [width,height,pointer] of [[1024,768,true],[768,1024,true],[844,390,true],[844,390,false]])
  test('simultaneous D-pad slide, jump and single shot at '+width+'x'+height+' pointer='+pointer,()=>{
    const input=new Input(),g=start('intro')
    const buttons=['left','right','jump','shoot'].map(action=>({
      dataset:{action},classList:{add(){},remove(){}},setPointerCapture(){},hasPointerCapture(){return true},
      addEventListener(key,fn){this['on'+key]=fn}
    }))
    const [left,right,jump,shoot]=buttons
    const doc={elementFromPoint(x,y){assert.ok(y<height);return x<width*.1?left:right}}
    const cancel=bindTouch(buttons,input,doc,pointer)
    function event(target,id,kind,x=1){
      const method=pointer?'pointer'+kind:'touch'+({down:'start',up:'end'}[kind]||kind)
      const touch={identifier:id,clientX:x,clientY:height-20}
      target['on'+method]({...touch,pointerId:id,changedTouches:[touch],preventDefault(){}})
    }
    assert.equal(typeof shoot[pointer?'ontouchstart':'onpointerdown'],'undefined')
    event(left,1,'down');event(jump,2,'down');event(shoot,3,'down')
    event(left,1,'move',width*.15)
    const state=input.read()
    assert.ok(state.right && !state.left && state.shoot && state.jump)
    step(g,state)
    for(let t=0;t<15;t++)step(g,input.read())
    assert.ok(g.player.vy<0 && g.player.x>45)
    assert.equal(g.shots.length,1)
    assert.equal(g.player.charge,16)
    event(jump,2,'up');event(left,1,'cancel');event(shoot,3,'up')
    assert.equal(input.pointers.size,0)
    assert.ok(input.read().released.shoot)
    event(left,4,'down')
    cancel()
    input.reset()
    event(left,4,'move',width*.15)
    assert.equal(input.pointers.size,0)
  })

test('physical controls survive alternate key labels and preserve the printed Z',()=>{
  const input=new Input()
  for(const [code,key,action] of [['KeyA','q','left'],['KeyW','w','up'],['KeyX','χ','shoot'],['KeyD','D','right']]){
    input.key({code,key},true)
    assert.ok(input.read().pressed[action])
    input.key({code,key:''},false)
    assert.ok(input.read().released[action])
  }
})
test('standard mapping wins over an unrelated device, stick jitter causes one menu step',()=>{
  const input=new Input(),g=game()
  const other={connected:true,mapping:'',buttons:[{pressed:true}]}
  const poll=x=>{
    input.poll([other,{connected:true,mapping:'standard',axes:[0,x,1,1],buttons:[]}])
    step(g,input.read())
  }
  input.reset()
  poll(0)
  for(const y of [.42,.39,.43,.32,.44]) poll(y)
  assert.equal(g.scene,'title')
  assert.equal(g.selected,1)
  poll(.1);poll(.5)
  assert.equal(g.selected,0)
  input.poll([other])
  assert.equal(input.read().connected,false)
})
test('controller test displays A, B and Y, Start exits once even when held',()=>{
  const g=game(),input=new Input()
  function press(n){
    for(const pressed of [true,true,true,false]){
      const buttons=[]
      buttons[n]={pressed}
      input.poll([{buttons,mapping:'standard'}])
      step(g,input.read())
      assert.equal(g.pad.buttons[n],pressed)
    }
  }
  for(const n of [13,0,13,13,13,0]) press(n)
  assert.equal(g.scene,'controller')
  for(const n of [0,1,2,3,4,5,6,7,8,10,11,12,13,14,15]){
    press(n)
    assert.equal(g.scene,'controller')
  }
  press(9)
  assert.equal(g.scene,'parents')
  assert.equal(g.selected,3)
})
test('holding A cannot confirm two screens, holding Start cannot toggle twice',()=>{
  const input=new Input(),g=game()
  for(const [n,scene] of [[0,'select'],[0,'play'],[9,'inventory'],[9,'play']]){
    const buttons=[]
    buttons[n]={pressed:true}
    for(let t=0;t<25;t++){
      input.poll([{buttons,mapping:'standard'}])
      step(g,input.read())
      assert.equal(g.scene,scene)
    }
    input.poll([{buttons:[],mapping:'standard'}])
    step(g,input.read())
  }
})
