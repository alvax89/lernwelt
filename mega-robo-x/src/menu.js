import {ink,aqua,white,gold,coral,icon} from './art.js'
import {hero} from './sprites.js'
import {centered} from './pixelart.js'
import {inventoryMenu} from './pause.js'
import {sky,deck} from './scenery.js'
import {balls} from './math.js'
import {nearby} from './game.js'

const labels=['Blaster','Krallen-Säge','Tank nutzen','Tank laden','Waffe laden','Dash-Stiefel','Eltern','Zurück']
const titles={dash:'Dash-Stiefel',boss:'Boss-Tür',checkpoint:'Speicherpunkt',station:'Ladestation',tank:'Tank laden',energy:'Waffe laden'}
const box=(x,y,w,h,label,action)=>({x,y,w,h,label,action})
export function controls(g){
  switch(g.scene){
    case 'title':return [box(35,114,145,33,'Start'),box(47,153,121,22,'Eltern')]
    case 'inventory':return labels.map((s,k)=>box(19+(k%2)*103,36+Math.floor(k/2)*43,97,40,s))
    case 'parents':return ['Zahlenraum','Rechenart','Sound','Zurück'].map((s,k)=>box(80,48+k*39,240,33,s))
    case 'math':return [...g.math.question.choices.map((a,k)=>box(40+81*k,150,76,53,String(a))),box(30,22,25,22,'Zurück','back')]
    case 'pause':return [box(121,41,158,30,'Weiter'),box(121,78,158,30,'Inventar')]
    case 'victory':return [box(103,79,194,30,'Ausprobieren')]
    default:{
      const buttons=[box(331,6,29,25,'Pause','pause'),box(365,6,29,25,'Inventar','inventory')]
      if(nearby(g)) buttons.push(box(168,9,64,24,'Öffnen','use'))
      return buttons
    }
  }
}
function keyHelp(d,g){
  const {panel,text}=d
  const compact=g.scene==='title',size=7
  if(compact){
    panel(1,181,398,43,'#13182b')
  }else panel(12,117,376,98,'#13182b','#8591aa')
  function hint(i,x,w,key,keyWidth,label,symbol){
    const y=compact?(i<4?194:214):132+(i%4)*23
    if(!compact){
      x=i<4?23:207
      w=170
      keyWidth+=12
    }
    panel(x,y-8,keyWidth,16,'#25304a','#586176')
    if(key==='space'){
      icon(d,'space',x+12,y,aqua)
      text('/ Z',x+keyWidth-11,y,size,aqua)
    }else text(key,x+keyWidth/2,y,size,aqua,'center',keyWidth-5)
    let left=x+keyWidth+4
    if(symbol){
      icon(d,symbol,left+8,y,gold)
      left+=19
    }
    if(symbol==='dash' && !g.items.dash){
      icon(d,'lock',left+6,y,gold)
      left+=16
      if(!compact) label='Dash ab Kapsel'
    }
    text(label,left,y,size,white,'left',x+w-left)
  }
  hint(0,6,105,'←→ / WASD',60,'Laufen')
  hint(1,112,87,'space',45,'Sprung')
  hint(2,203,65,'X',18,'Schuss')
  hint(3,269,124,'X halten',56,'Laden','energy')
  hint(4,6,105,'Shift',37,'Dash','dash')
  hint(5,113,103,'Tab / I',47,'Inventar')
  hint(6,216,73,'Esc',28,'Pause')
  hint(7,292,80,'↓ / S',35,'Öffnen')
}
function title(d,g,t){
  const {c,rect:r,star,panel,text}=d
  sky(d,{x:0,y:0})
  deck(d,215,166,185,60)
  hero(d,{x:285,y:144,dir:1,grounded:true,vx:0},t,3)
  for(const [x,y] of [[246,51],[350,26],[371,116],[233,123]]) star(x,y,t%60<30?white:aqua)
  panel(17,14,193,86,'#13182b')
  centered(c,'MEGA',82,23,4,aqua,'#23538b')
  centered(c,'ROBO',82,60,4,aqua,'#23538b')
  centered(c,'X',169,26,8,gold,'#a74832')
  for(const x of [23,199]) for(const y of [20,91]) r(x,y,3,3,'#737d8e')
  controls(g).forEach(({x,y,w,h,label},i)=>{
    const active=g.selected===i
    panel(x,y,w,h,active?'#354769':'#13182b',active?gold:'#8591aa')
    icon(d,i?'parents':'play',x+20,y+h/2,active?gold:aqua)
    text(label,x+w/2+8,y+h/2,i?14:21,active?gold:white)
    if(active) icon(d,'arrow',x-12+Math.sin(t*.12)*2,y+h/2,gold)
  })
  keyHelp(d,g)
}
function tile(d,g,b,k,id,label=b.label){
  const {rect:r,panel,text}=d
  const {x,y,w,h}=b, active=g.selected===k
  const bg=active?'#354769':'#1c2943'
  const col=active?gold:white
  panel(x,y+2,w,h,ink)
  panel(x,y,w,h,bg,active?gold:'#737d8e')
  r(x+3,y+2,w-6,2,active?'#536e91':'#344563')
  if(id) icon(d,id,x+19,y+h/2,active?gold:aqua,g.frame)
  text(label,x+w/2+(id?9:0),y+h/2,14,col)
}
function mathMenu(d,g,b){
  const {rect:r,panel,text,line}=d
  const q=g.math,{a,op,b:n}=q.question
  panel(19,12,362,201,'#13182b','#a4adca')
  panel(30,22,25,22,'#25304a')
  icon(d,'back',42,32,white)
  icon(d,q.kind,91,32,aqua)
  text(titles[q.kind],190,32,14,aqua)
  for(let i=0;i<q.total;i++){
    const x=301+i*18
    panel(x,26,13,13,i<q.done?'#7dc950':i===q.done?gold:'#353e50')
  }
  centered(d.c,a+' '+op+' '+n+' = ?',200,q.help?47:73,5,white,'#354769')
  if(q.help){
    const all=balls(q.question)
    all.forEach(({group,crossed},k)=>{
      const row=Math.floor(k/10),len=Math.min(10,all.length-row*10)
      const x=200+(k%10-(len-1)/2)*22,y=all.length<=10?110:99+row*20
      const col=group?'#ffd477':'#77d7f7'
      r(x-5,y-8,10,17,col)
      r(x-8,y-5,16,11,col)
      r(x-4,y-6,5,4,white)
      r(x-5,y+7,10,2,group?'#d39245':'#379de8')
      if(crossed){
        line(x-8,y-8,x+5,y+5,ink,4)
        line(x-7,y-8,x+6,y+5,coral,2)
      }
    })
    text('Versuch es nochmals!',200,139,14,gold)
  }
  b.slice(0,4).forEach(({x,y,w,h,label},k)=>{
    const wrong=q.wrong.includes(k)
    panel(x,y,w,h,wrong?'#252c37':'#253e63',g.selected===k?gold:'#8591aa')
    text(k+1,x+9,y+9,7,'#a4adca')
    text(label,x+w/2,y+28,28,wrong?'#8591aa':white)
  })
}
export function drawMenus(d,g,t){
  const {c,panel,rect:r,text}=d
  const b=controls(g)
  if(g.scene==='title') return title(d,g,t)
  if(['play','practice'].includes(g.scene)){
    b.forEach(({x,y,w,h,action})=>{
      panel(x,y,w,h,'#13182b')
      if(action==='pause'){r(x+9,y+7,4,11,white);r(x+16,y+7,4,11,white)}
      if(action==='inventory') icon(d,'bag',x+14,y+13,gold)
      if(action==='use'){text('Öffnen',x+27,y+12,10,gold);icon(d,'down',x+52,y+11,gold)}
    })
  }else{
    c.globalAlpha=g.scene==='victory' ? .35 : .72
    r(0,0,400,225,ink)
    c.globalAlpha=1
    if(g.scene==='math') return mathMenu(d,g,b)
    if(g.scene==='inventory') inventoryMenu(d,g,b,t)
    if(g.scene==='parents'){
      panel(66,12,268,201,'#13182b','#8591aa')
      text('Eltern',200,31,15)
      const s=g.settings
      const words=['Zahlen bis '+s.limit,s.mixed?'Plus & Minus':'Nur Plus (+)',s.sound?'Sound an':'Sound aus','Zurück']
      b.forEach((item,k)=>tile(d,g,item,k,k===3?'back':'arrow',words[k]))
    }
    if(g.scene==='pause'){
      panel(109,4,182,109)
      text('Pause',200,21,20)
      b.forEach((item,k)=>tile(d,g,item,k,k?'bag':'play'))
      keyHelp(d,g)
    }
    if(g.scene==='victory'){
      // Die Arena bleibt für die mehrstufige Boss-Explosion sichtbar.
      panel(55,7,290,111)
      text('Super!',219,32,28,gold)
      d.at(126,32,2,()=>icon(d,'saw',0,0,gold,t))
      text('Krallen-Säge erhalten!',200,62,14)
      tile(d,g,b[0],0,'play')
    }
  }
  if(g.noticeTime){
    const y=g.scene==='inventory'?24:49
    panel(99,y-11,202,22,'#13182b')
    if(g.noticeIcon) icon(d,g.noticeIcon,113,y,aqua)
    text(g.notice,g.noticeIcon?210:200,y,14,gold,'center',g.noticeIcon?168:190)
  }
}
