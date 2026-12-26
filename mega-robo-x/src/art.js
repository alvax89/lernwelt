// Pixel primitives shared by the level, the title and the menu icons.
export const ink='#091832',white='#fff9dc',gold='#ffda58',aqua='#3ffff1',coral='#ff6657'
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
  function panel(x,y,w,h,bg,edge=ink){
    rect(x+2,y,w-4,h,edge);rect(x,y+2,w,h-4,edge)
    rect(x+2,y+2,w-4,h-4,bg)
  }
  function text(str,x,y,size=10,color=white,align='center',maxWidth){
    c.font='900 '+size+'px system-ui, sans-serif'
    c.textAlign=align
    c.textBaseline='middle'
    c.fillStyle=color
    if(maxWidth) c.fillText(str,Math.round(x),Math.round(y),maxWidth)
    else c.fillText(str,Math.round(x),Math.round(y))
  }
  function at(x,y,scale,fn,dir=1){
    c.save()
    c.translate(Math.round(x),Math.round(y))
    c.scale(dir*scale,scale)
    fn()
    c.restore()
  }
  function star(x,y,col=white){
    rect(x-2,y,5,1,col);rect(x,y-2,1,5,col)
  }
  return {c,rect,disc,line,panel,text,at,star}
}
export function hero(d,p,t,zoom=1){
  const {rect:r,disc:o,at,line}=d
  const saw=p.weapon==='saw'
  const shell=saw?'#ff772f':'#078fe3',lit=saw?'#ffdd58':aqua,shade=saw?'#bb3043':'#2850ab'
  const running=p.grounded && Math.abs(p.vx)>.3
  const dash=p.dashTime || p.dashAir
  const phase=running?Math.round(Math.sin(t*.43)*4):0
  at(p.x+7,p.y+22,zoom,()=>{
    // Segmented boots with wide magnetic soles.
    function foot(x,y){
      r(x-3,y-6,6,6,ink);r(x-2,y-5,4,3,shade)
      r(x-3,y-4,7,4,ink);r(x-2,y-3,5,2,shell);r(x-2,y-3,3,1,lit)
    }
    foot(-4-(dash?5:phase),dash?-2:p.slide?-6:!p.grounded?-4:Math.min(0,phase))
    foot(3+(dash?3:phase),p.slide?-2:!p.grounded?-1:Math.min(0,-phase))
    at(dash?3:0,dash?4:running && Math.abs(phase)>2?1:0,1,()=>{
      // Flight scarf and backpack.
      const flutter=Math.floor(Math.sin(t*.13)*1.4)
      r(-10,-12,6,6,ink);r(-9,-11,4,4,shade)
      line(-5,-12,-12,-13+flutter,'#c5284a',3)
      line(-11,-13+flutter,-15,-15+flutter,coral,2)
      r(-6,-13,12,9,ink);r(-5,-12,9,6,shade);r(-4,-11,8,4,shell)
      r(-2,-10,6,2,white);r(0,-8,2,1,white)
      r(-8,-11,5,6,ink);r(-7,-10,3,3,shell);r(-7,-10,2,1,lit)
      // Rounded pressure helmet, aerial and wraparound visor.
      r(-7,-21,14,8,ink);r(-5,-23,10,12,ink);r(-8,-19,16,5,ink)
      r(-6,-20,12,6,shell);r(-4,-22,8,3,shell)
      r(-4,-22,7,1,lit);r(-6,-20,3,2,lit)
      r(-5,-25,2,4,ink);r(-5,-26,2,2,gold)
      r(-3,-19,11,6,ink);r(-1,-18,8,4,'#174266')
      r(0,-18,2,3,gold);r(5,-18,2,3,gold);r(0,-18,2,1,white);r(5,-18,2,1,white)
      r(-5,-14,10,2,shade);r(-2,-14,8,1,lit)
      o(-6,-16,2,ink);o(-6,-16,1,lit)
      r(-5,-12,9,2,coral);r(-1,-12,4,1,gold)
      const y=p.slide?-8:-10
      r(3,y,9,6,ink);r(4,y+1,7,4,shade);r(4,y+1,6,2,shell)
      r(7,y-1,5,7,ink);r(8,y,3,5,lit);r(10,y+1,2,3,ink);r(11,y+1,1,3,gold)
    })
  },p.slide?-p.wall:p.dir)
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
      case 'tank':case 'station':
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
