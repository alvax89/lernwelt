import {bitmap, plate, ink, white, gold, star as sparkle} from './pixelart.js'
export {ink, white, gold}
export const aqua='#9de8ff', coral='#f48758', steel='#8591aa'

export function brush(c){
  const rect=(x,y,w,h,color)=>{
    c.fillStyle=color
    c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))
  }
  function disc(x,y,r,color){
    for(let dy=-r;dy<=r;dy++){
      const dx=Math.round(Math.sqrt(r*r-dy*dy))
      rect(x-dx,y+dy,dx*2+1,1,color)
    }
  }
  function line(x,y,X,Y,color,w=1){
    const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1)
    for(let i=0;i<=n;i++) rect(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,color)
  }
  function panel(x,y,w,h,bg='#13182b',edge=steel){
    x=Math.round(x)
    y=Math.round(y)
    plate(c,x,y,w,h,edge,bg)
    rect(x+3,y,w-6,1,edge===gold?'#fff1ab':'#bec8d5')
    rect(x+3,y+h-2,w-6,1,edge===gold?'#d39245':'#454660')
  }
  function text(value,x,y,size=10,color=white,align='center',maxWidth){
    const str=String(value)
    // Einfache Zeichenkontexte ohne Bildunterstützung können Text direkt ausgeben.
    if(!c.drawImage){
      c.fillStyle=color
      c.textAlign=align
      c.fillText(str,Math.round(x),Math.round(y),maxWidth)
      return
    }
    const units=str.length*6-1
    const scale=Math.max(1,Math.min(Math.round(size/7),Math.floor((maxWidth??400)/units)))
    const left=align==='left'?x:x-units*scale/2
    bitmap(c,str,Math.round(left),Math.round(y-3.5*scale),scale,color)
  }
  function at(x,y,scale,fn,dir=1){
    c.save()
    c.translate(Math.round(x),Math.round(y))
    c.scale(dir*scale,scale)
    fn()
    c.restore()
  }
  function star(x,y,col=white){sparkle(c,Math.round(x),Math.round(y),2,col)}
  return {c,rect,disc,line,panel,text,at,star}
}
export function blade(d,x,y,t,r=6){
  const {disc:o,rect}=d
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4+t*.21
    rect(x+Math.cos(a)*r-1,y+Math.sin(a)*r-1,3,3,white)
  }
  o(x,y,r,ink);o(x,y,r-1,'#ff9644');o(x,y,2,ink);o(x,y,1,gold)
}
export function icon(d,id,x,y,col=aqua,t=0){
  const {at,rect:r,disc:o,line,star}=d
  at(x,y,1,()=>{
    switch(id){
      case 'space':
        r(-7,-2,2,5,col);r(6,-2,2,5,col);r(-7,2,15,2,col);break
      case 'saw':blade(d,0,0,t);break
      case 'blaster':
        r(-7,-3,12,8,ink);r(-6,-2,10,6,'#2682da');r(-6,-2,10,2,col)
        r(1,-4,5,10,ink);r(2,-3,3,8,col);r(5,0,3,2,gold);break
      case 'armor':
        for(let j=0;j<12;j++) r(-6+Math.max(0,j-6),j-6,13-2*Math.max(0,j-6),1,col)
        r(-1,-5,2,9,white);break
      case 'buster': icon(d,'blaster',0,0,col);star(7,-4,gold);break
      case 'sub':case 'tank':case 'station':
        r(-4,-7,8,14,ink);r(-6,-5,12,11,ink);r(-3,-6,6,1,white)
        r(-4,-4,8,9,col);r(-3,-1,6,2,ink);r(-1,-3,2,6,ink);break
      case 'energy':
        line(2,-7,-4,0,col,3);line(-1,0,3,-1,col,3);line(3,0,-2,6,col,3);break
      case 'dash':
        r(-5,-6,7,10,col);r(-4,-3,5,3,'#2862c3');r(-4,1,10,4,col)
        r(-5,5,12,2,white);r(-9,0,4,1,gold);r(-8,3,3,1,gold);break
      case 'lock':case 'boss':
        o(0,-3,5,col);o(0,-3,3,ink);r(-6,-2,13,9,col);r(-1,1,3,4,ink);break
      case 'parents':
        for(let i=0;i<8;i++)r(Math.cos(i*.785)*6-1,Math.sin(i*.785)*6-1,3,3,col)
        o(0,0,5,col);o(0,0,2,ink);break
      case 'pad':
        r(-8,-4,17,8,col);r(-8,3,4,3,col);r(5,3,4,3,col)
        star(-4,0,ink);r(3,0,2,2,ink);r(5,-2,2,2,ink);break
      case 'bag':
        r(-4,-7,8,4,col);r(-2,-6,4,3,ink);r(-7,-4,14,11,col)
        r(-6,0,12,2,ink);r(-1,0,2,3,white);break
      case 'checkpoint':
        r(-5,-7,2,14,white);r(-3,-7,9,6,col);r(-6,6,5,1,white);break
      case 'arrow':case 'back':
        at(0,0,1,()=>{line(-4,-6,2,0,col,3);line(2,0,-4,6,col,3)},id==='back'?-1:1);break
      case 'down':
        line(-6,-3,0,3,col,2);line(0,3,6,-3,col,2);break
      case 'play':
        for(let j=-6;j<=6;j++)r(-4,j,10-Math.abs(j)*1.5,1,col)
    }
  })
}
