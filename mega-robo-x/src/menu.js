import {ink,aqua,white,gold,coral,icon,hero} from './art.js'
import {sky,deck} from './scenery.js'
import {balls} from './math.js'
import {nearby} from './game.js'

const labels=['Blaster','Krallen-Säge','Tank nutzen','Tank laden','Waffe laden','Dash-Stiefel','Eltern','Zurück']
const symbols=['blaster','saw','tank','station','energy','dash','parents','back']
const titles={dash:'Dash-Stiefel',boss:'Boss-Tür',checkpoint:'Speicherpunkt',station:'Ladestation',tank:'Tank laden',energy:'Waffe laden'}
const box=(x,y,w,h,label,action)=>({x,y,w,h,label,action})
export function controls(g){
  switch(g.scene){
    case 'title':return [box(35,114,145,33,'Start'),box(47,153,121,22,'Eltern')]
    case 'inventory':return labels.map((s,k)=>box(45+(k%2)*157,40+Math.floor(k/2)*40,152,35,s))
    case 'parents':return ['Zahlenraum','Rechenart','Sound','Zurück'].map((s,k)=>box(80,48+k*39,240,33,s))
    case 'math':return [...g.math.question.choices.map((a,k)=>box(40+81*k,150,76,53,String(a))),box(30,22,25,22,'Zurück','back')]
    case 'pause':return [box(121,41,158,30,'Weiter'),box(121,78,158,30,'Inventar')]
    case 'victory':return [box(127,153,146,30,'Ausprobieren')]
    default:{
      const buttons=[box(331,6,29,25,'Pause','pause'),box(365,6,29,25,'Inventar','inventory')]
      if(nearby(g)) buttons.push(box(168,9,64,24,'Öffnen','use'))
      return buttons
    }
  }
}
const letters={
  M:['10001','11011','11111','10101','10001','10001','10001'],
  E:['11111','10000','10000','11110','10000','10000','11111'],
  G:['01111','11000','10000','10111','10001','11001','01111'],
  A:['01110','11011','10001','11111','10001','10001','10001'],
  R:['11110','10011','10001','11110','10110','10011','10001'],
  O:['01110','11011','10001','10001','10001','11011','01110'],
  B:['11110','10001','10001','11110','10001','10001','11110'],
  X:['1100011','0110110','0011100','0011100','0011100','0110110','1100011']
}
function logo(d,str,x,y,s,colors){
  for(const pad of [4,2,0]) Array.from(str).forEach((ch,i)=>{
    letters[ch].forEach((row,j)=>Array.from(row).forEach((v,k)=>{
      if(v==='1') d.rect(x+(i*6+k)*s-pad+Math.floor((6-j)*s/5),y+j*s-pad+(pad===4?3:0),
        s+2*pad,s+2*pad,pad?ink:colors[j<2?0:j<5?1:2])
    }))
  })
}
function keyHelp(d,g){
  const {rect:r,panel,text}=d
  const compact=g.scene==='title',size=compact?9:11
  if(compact){
    r(0,181,400,44,ink)
    r(0,181,400,2,'#326489')
  }else panel(12,117,376,98,'#102648','#487fa1')
  function hint(i,x,w,key,keyWidth,label,symbol){
    const y=compact?(i<4?194:214):132+(i%4)*23
    if(!compact){
      x=i<4?23:207
      w=170
      keyWidth+=12
    }
    panel(x,y-8,keyWidth,16,'#26436b','#48729b')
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
  hint(1,115,84,'space',39,'Sprung')
  hint(2,203,65,'X',18,'Schuss')
  hint(3,272,122,'X halten',51,'Laden','energy')
  hint(4,6,110,'Shift',33,'Dash','dash')
  hint(5,120,91,'Tab / I',39,'Inventar')
  hint(6,216,73,'Esc',28,'Pause')
  hint(7,292,72,'↓ / S',30,'Öffnen')
}
function title(d,g,t){
  const {rect:r,star,panel,text,at}=d
  sky(d,{x:0,y:0},t,true)
  deck(d,216,168,175,62,{x:0,y:0})
  r(244,166,112,3,ink)
  r(257,164,84,3,'#255885')
  for(let i=0;i<6;i++) star(234+(i*59)%139,44+(i*37)%105,i%2?white:aqua)
  hero(d,{x:291,y:137+Math.round(Math.sin(t*.07)),dir:1,grounded:true,vx:0},t,5)
  logo(d,'MEGA',26,25,5,[white,'#ddfaff','#66eafb'])
  logo(d,'ROBO',18,68,5,[white,'#ddfaff','#66eafb'])
  logo(d,'X',150,52,8,['#fff0a4',gold,'#ff8939'])
  r(154,32,31,3,gold);r(153,38,22,3,coral)
  star(206,42,gold)
  const b=controls(g)
  b.forEach(({x,y,w,h,label},i)=>{
    const active=g.selected===i
    panel(x,y+3,w,h,ink)
    panel(x,y,w,h,active?gold:'#183563',active?white:ink)
    r(x+3,y+2,w-6,2,active?'#fff199':'#456e98')
    icon(d,i?'parents':'play',x+24,y+h/2,active?ink:aqua)
    text(label,x+w/2+7,y+h/2,i?12:18,active?ink:white)
    if(active) icon(d,'arrow',x-11+Math.sin(t*.12)*2,y+h/2,gold)
  })
  keyHelp(d,g)
  at(386,170,.9,()=>icon(d,'pad',0,0,white))
}
function tile(d,g,b,k,id,label=b.label,disabled=false){
  const {rect:r,panel,text}=d
  const {x,y,w,h}=b, active=g.selected===k
  const bg=disabled?'#20314e':active?'#285388':'#1a365f'
  const col=disabled?'#95a8ba':active?gold:white
  panel(x,y+2,w,h,ink)
  panel(x,y,w,h,bg,active?gold:'#436390')
  r(x+3,y+2,w-6,2,active?'#4484b5':'#254675')
  if(id) icon(d,id,x+19,y+h/2,disabled?'#8697ae':active?gold:aqua,g.frame)
  text(label,x+w/2+(id?9:0),y+h/2,11,col)
}
function mathMenu(d,g,b){
  const {rect:r,disc:o,panel,text,line}=d
  const q=g.math,{a,op,b:n}=q.question
  panel(19,12,362,201,'#102648','#487fa1')
  icon(d,q.kind,105,32,aqua)
  text(titles[q.kind],188,32,13)
  for(let i=0;i<q.total;i++)o(287+i*14,32,4,i<q.done?aqua:i===q.done?gold:'#456283')
  text(a+' '+op+' '+n+' = ?',200,q.help?70:89,34,white)
  if(q.help){
    const all=balls(q.question)
    all.forEach(({group,crossed},k)=>{
      const row=Math.floor(k/10),len=Math.min(10,all.length-row*10)
      const x=200+(k%10-(len-1)/2)*22,y=all.length<=10?115:104+row*23
      o(x,y,8,group?gold:aqua);o(x-2,y-3,2,white)
      if(crossed){line(x-6,y-7,x+6,y+6,ink,3);line(x-6,y-7,x+6,y+6,coral,2)}
    })
    text('Versuch es nochmals!',200,141,8,gold)
  }
  b.slice(0,4).forEach(({x,y,w,h,label},k)=>{
    const wrong=q.wrong.includes(k)
    panel(x,y,w,h,wrong?'#33445a':'#205382',g.selected===k?gold:'#518bb5')
    text(k+1,x+9,y+10,8,'#a6c4d9')
    text(label,x+w/2,y+28,25,wrong?'#97aabd':white)
  })
  icon(d,'back',42,32,white)
}
export function drawMenus(d,g,t){
  const {c,panel,rect:r,text}=d
  const b=controls(g)
  if(g.scene==='title') return title(d,g,t)
  if(['play','practice'].includes(g.scene)){
    b.forEach(({x,y,w,h,action})=>{
      panel(x,y,w,h,'#173354','#6eaec3')
      if(action==='pause'){r(x+9,y+7,4,11,white);r(x+16,y+7,4,11,white)}
      if(action==='inventory') icon(d,'bag',x+14,y+13,gold)
      if(action==='use'){text('Öffnen',x+27,y+12,10,gold);icon(d,'down',x+52,y+11,gold)}
    })
  }else{
    c.globalAlpha=.75;r(0,0,400,225,'#060d20');c.globalAlpha=1
    if(g.scene==='math') return mathMenu(d,g,b)
    if(g.scene==='inventory'){
      panel(34,9,332,200,'#0e2041','#5078a0')
      text('Inventar',200,25,15)
      b.forEach((item,k)=>{
        const locked=k===1&&!g.items.saw||k===5&&!g.items.dash
        tile(d,g,item,k,locked?'lock':symbols[k],item.label,locked)
        if(k<2 && (g.player.weapon==='saw'?1:0)===k) d.star(item.x+139,item.y+17,aqua)
        if(k===2||k===4) {
          const fraction=k===2?Number(g.items.tank):g.items.energy/g.items.maxEnergy
          r(item.x+37,item.y+27,87,3,ink);r(item.x+37,item.y+27,87*fraction,3,aqua)
        }
      })
    }
    if(g.scene==='parents'){
      panel(66,12,268,201,'#0e2041','#5078a0')
      text('Eltern',200,31,15)
      const s=g.settings
      const words=['Zahlen bis '+s.limit,s.mixed?'Plus & Minus (+/-)':'Nur Plus (+)',s.sound?'Sound an':'Sound aus','Zurück']
      b.forEach((item,k)=>tile(d,g,item,k,k===3?'back':'arrow',words[k]))
    }
    if(g.scene==='pause'){
      text('Pause',200,21,20)
      b.forEach((item,k)=>tile(d,g,item,k,k?'bag':'play'))
      keyHelp(d,g)
    }
    if(g.scene==='victory'){
      text('Super!',200,59,30,gold)
      d.at(200,101,2.5,()=>icon(d,'saw',0,0,gold,t))
      text('Krallen-Säge erhalten!',200,134,13)
      tile(d,g,b[0],0,'play')
    }
  }
  if(g.noticeTime){
    const y=g.scene==='inventory'?24:49
    panel(122,y-11,156,22,'#11294a')
    if(g.noticeIcon) icon(d,g.noticeIcon,141,y,aqua)
    text(g.notice,g.noticeIcon?210:200,y,10,gold)
  }
}
