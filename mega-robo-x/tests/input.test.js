import test from 'node:test'
import assert from 'node:assert/strict'
import {Input} from '../src/input.js'

test('all specified keys map to actions and prevent browser defaults',()=>{
  const i=new Input()
  const map={
    left:'ArrowLeft KeyA',right:'ArrowRight KeyD',up:'ArrowUp KeyW',down:'ArrowDown KeyS',
    jump:'ArrowUp KeyW Space KeyK KeyZ',shoot:'KeyX KeyJ KeyF',dash:'KeyL KeyC ShiftLeft ShiftRight',
    inventory:'KeyI KeyE Tab Enter',pause:'Escape KeyP',confirm:'Space Enter KeyZ KeyK',back:'Escape'
  }
  for(let n=1;n<=4;n++)map['answer'+n]='Digit'+n+' Numpad'+n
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
    3:['inventory'],5:['dash'],9:['inventory'],12:['up'],13:['down'],14:['left'],15:['right']})){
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
