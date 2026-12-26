import {tiles,stations,arenaX,pits} from './level.js'
import {nearby} from './game.js'
import {ink,white,aqua,gold,coral,icon} from './art.js'

export function sky(d,cam,t,title=false){
  const {rect:r,line,disc:o,star}=d
  const colors=['#143475','#164487','#18579d','#206cb0','#2981bf','#3e9dca',
    '#5abbd5','#7ed6dd','#aae8de','#ffe7ac','#ffbc84']
  colors.forEach((color,i)=>r(0,i*17,400,18,color))
  r(0,187,400,38,'#dc947b')
  const sx=title?302:285-Math.round(cam.x*.08)
  const sy=title?95:92-Math.round(cam.y*.04)
  o(sx,sy,title?65:35,'#ffbe63')
  o(sx,sy,title?62:33,'#ffdf74')
  for(let i=0;i<6;i++)r(sx-(title?63:34),sy+12+i*8,title?127:69,i%3+1,'#ffb978')
  for(let i=0;i<28;i++){
    const x=(i*137+420-Math.round(cam.x*.015))%400,y=7+(i*i*13)%67
    if(i%5===0) star(x,y,'#a1edff')
    else r(x,y,1,1,'#97cee5')
  }
  for(let i=0;i<11;i++){
    const x=((i*1331+9000-cam.x*.17-t*.035)%540+540)%540-70
    const y=41+(i*47)%102-cam.y*.08
    const col=i%2?'#b0e9e6':'#fff0c4'
    r(x,y,54,3,col);r(x+12,y-4,31,5,col);r(x+18,y-7,15,4,col)
    r(x+56,y+5,14,1,col);r(x-6,y+5,25,2,col)
  }
  for(let layer=1;layer<=2;layer++){
    const shift=Math.floor(cam.x*.16*layer)
    for(let k=Math.floor(shift/32)-1;k<=Math.floor(shift/32)+13;k++){
      const x=k*32-shift, y=100+layer*22+Math.round(21*Math.sin(k*37+layer)-cam.y*.1)
      const color=layer===1?'#5796af':'#336489'
      r(x,y,31,140,color);r(x+3,y-5,21,7,color);r(x+4,y-17,2,12,color)
      r(x+4,y-17,2,2,coral)
      for(let j=0;j<3;j++)r(x+4,y+5+j*7,16,2,j%2?'#57a8bb':'#85c3c6')
      r(x+25,y+4,3,90,layer===1?'#4a86a2':'#2c5378')
    }
  }
  for(let i=0;i<4;i++){
    const x=(((i*147+629-Math.floor(cam.x*.4))%588)+588)%588-30
    const y=102+(i%3)*21-Math.round(cam.y*.12)
    r(x-2,y,5,155,'#235480');r(x-1,y,2,155,'#6fb4cb')
    for(let k=0;k<3;k++){
      const a=t*.008+2.094*k+i
      line(x,y,x+26*Math.cos(a),y+26*Math.sin(a),'#d1f6ee',2)
      line(x,y,x+14*Math.cos(a),y+14*Math.sin(a),'#82cdd7',3)
    }
    o(x,y,4,'#235480');o(x,y,2,gold)
  }
}
export function deck(d,x,y,w,h,cam){
  const {rect:r,line}=d
  r(x,y,w,h,ink)
  const start=x+Math.max(0,Math.floor((cam.x-x)/32))*32
  for(let i=start;i<x+w && i<cam.x+400;i+=32){
    const width=Math.min(32,x+w-i)
    r(i+1,y+3,width-2,10,'#245178')
    r(i+1,y+1,width-2,3,'#93ffeb')
    r(i+1,y+4,width-2,3,'#2596ac')
    if(width>15)r(i+4,y+9,8,2,gold)
    for(let j=y+15;j<y+h && j<cam.y+225;j+=32){
      if(j+32<cam.y) continue
      r(i+1,j,width-2,30,'#152f52');r(i+2,j+1,width-4,2,'#26496b')
      if(width>26){
        line(i+5,j+23,i+22,j+6,'#1f3c60',4)
        r(i+5,j+5,2,2,'#447092');r(i+23,j+23,2,2,'#447092')
      }
    }
  }
  for(const edge of [x,x+w-5]){
    r(edge,y+6,5,h-6,'#284d73')
    for(let j=y+9;j<y+h;j+=15)r(edge+1,j,3,6,'#5c96ab')
  }
}
export function levelArt(d,g){
  const {rect:r,panel,at,line,disc:o,star,text}=d
  const {cam,frame:t}=g
  for(const b of tiles){
    if(b.y<0 || b.x<0 || b.x>cam.x+400 || b.x+b.w<cam.x) continue
    deck(d,b.x,b.y,b.w,b.h,cam)
  }
  // A service tunnel under the wind farm.
  if(cam.x<456){
    for(let x=344;x<378;x+=48){
      r(x,305,36,8,ink);r(x+6,310,23,2,'#5898b6');r(x+9,311,16,2,aqua)
    }
    for(let j=0;j<3;j++){
      const x=418,y=320-j*51
      panel(x-12,y-12,24,24,'#163965')
      for(let n=-1;n<=1;n+=2) line(x,y-6,x+n*6,y+1,gold,2)
      r(x-1,y-4,4,11,gold)
    }
    icon(d,'arrow',122,347,gold)
    icon(d,'arrow',136,347,gold)
  }
  if(cam.x>850)for(const {edge,y} of pits){
    const x=edge-10
    r(x-8,y,17,4,gold)
    for(let j=0;j<3;j++)r(x-5+j*5,y+1,2,3,ink)
  }
  if(cam.x>1400){
    for(const x of [arenaX,arenaX+385]){
      r(x,0,15,184,ink);r(x+4,0,7,184,'#244469')
      for(let y=5;y<184;y+=21)r(x+6,y,3,13,coral)
    }
    if(!g.boss && !g.won) r(arenaX,143,15,41,'#5098ab')
    if(g.boss) text('MEGA-KRALLUS',arenaX+200,48,12,'#c3faff')
  }
  const near=nearby(g)
  for(const s of stations){
    if(s.x<cam.x-30 || s.x>cam.x+420) continue
    const x=s.x+8,col=g.open[s.kind]?aqua:s.gate?gold:aqua
    if(s.gate){
      if(!g.open[s.kind]){
        r(x-8,0,16,184,ink);r(x-5,0,10,184,'#344c6b')
        for(let j=0;j<184;j+=14)r(x-5,j,10,3,coral)
      }
      panel(x-14,112,28,25,'#183454')
      icon(d,s.kind,x,124,col)
      if(g.open[s.kind]) star(x,144)
    }else{
      panel(x-16,140,32,44,'#1b3760')
      r(x-12,144,24,35,'#246788');r(x-10,145,2,32,aqua)
      r(x+8,145,2,32,aqua);r(x-8,180,16,2,gold)
      if(!g.open[s.kind]) icon(d,s.kind,x,160+Math.sin(t*.09)*3,col)
    }
    if(near===s){
      at(x-(s.gate?26:0),s.gate?131:124,1,()=>{
        panel(-12,-11,24,22,gold)
        icon(d,'down',0,Math.sin(t*.12)*2,ink)
      })
    }
  }
}
