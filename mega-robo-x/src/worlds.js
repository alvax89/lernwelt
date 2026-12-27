import {painted,rect,randomSource,pipe,ink,white,gold} from './pixelart.js'
import {terrain} from './level.js'
import {car} from './portraits.js'
import {aqua,coral} from './art.js'

const skies={
  ice:['#192444','#273d65','#355684','#49759c','#79aaca','#afd8df'],
  storm:['#23325a','#3a5482','#566ea4','#868fba','#c9afb2','#f6cd99'],
  volt:['#14142b','#222041','#32285a','#4c3962','#705276','#9a7173'],
  fire:['#24172f','#37203c','#55273c','#793747','#a74a3c','#e48545']
}
const layers=new Map()
function backdrop(id,near){
  const rand=randomSource(near?405:789),pal=skies[id],w=near?744:520
  return painted(w,262,c=>{
    const r=(x,y,width,h,col)=>rect(c,x,y,width,h,col)
    if(!near){
      pal.forEach((col,i)=>r(0,i*28,w,262-i*28,col))
      for(let i=0;i<76;i++) r(rand(w),rand(85),1,1,i%3?pal[4]:white)
      for(let i=0;i<24;i++){
        const x=rand(w),y=54+rand(80)
        r(x,y,rand(56)+20,3,pal[Math.floor(y/28)+1])
      }
    }
    if(id==='ice'){
      for(let x=-30;x<w+50;x+=48+rand(52)){
        const top=(near?102:51)+rand(55)
        for(let y=top;y<240;y+=2){
          const half=Math.floor((y-top)*.8),ridge=Math.floor(half*.21)
          r(x-half,y,2*half+1,2,near?'#243b5c':'#456692')
          r(x-half,y,half+ridge+1,2,near?'#38577e':'#6a96b6')
          if(half<27 || half%11<3 && half<43)
            r(x-half,y,half+ridge+1,2,near?'#79b6ce':'#b7def0')
          if(half>14) r(x+ridge+3,y,Math.floor(half/4),2,near?'#30496c':'#53769d')
        }
      }
      if(near) for(let x=0;x<w;x+=13+rand(25)){
        const y=154+rand(36)
        r(x,y,9,100,'#192943');r(x+1,y,2,98,'#496d91')
      }
    }else if(id==='storm'){
      for(let i=0;i<60;i++){
        const x=rand(w),y=(near?134:66)+rand(100)
        for(let j=0;j<5;j++){
          const a=x+j*13,top=y-rand(19)
          r(a,top,24,13,near?'#a3a9c8':'#dbc9c5')
          r(a-6,top+6,36,18,near?'#a3a9c8':'#dbc9c5')
          r(a-7,top+16,43,11,near?'#7783a7':'#b5b3c9')
          r(a+3,top,15,2,near?'#c5c6d6':'#f5d9ba')
        }
      }
      if(near) for(let x=66;x<w;x+=227){
        r(x,102,65,12,'#414969');r(x+9,98,43,20,'#414969')
        r(x+13,100,35,2,'#8496b5');r(x+23,117,19,6,'#313959')
        for(let j=2;j<62;j+=6) r(x+j,109,3,2,'#aca7a8')
        r(x+1,94,6,25,'#414969')
      }
    }else{
      const fire=id==='fire',lamp=fire?'#e58146':'#c8b2e5'
      for(let x=-12;x<w;x+=near?91:31+rand(24)){
        const y=(near?67:37)+rand(86),base=near?'#1b1c32':pal[1]
        r(x,y,24,236,base);r(x+2,y+3,4,200,near?'#353046':pal[2])
        for(let j=-3;j<=2;j++) r(x-2,y+j*4+16,28,2,j===-2?lamp:pal[2])
        if(fire){
          for(let j=0;j<6;j++) r(x+rand(18)-3,y-9-j*6,12+j*2,10,pal[1])
          r(x-2,y,28,3,lamp)
        }else{
          r(x+10,y-33,3,36,base)
          for(let j=0;j<4;j++) r(x+4,y-27+j*6,16,3,j===0?lamp:pal[2])
        }
        if(near){
          if(fire){
            // Der Ofenmantel umschliesst den hellen Abstich.
            r(x-10,y+23,44,41,'#41233a')
            r(x-6,y+28,36,24,'#25192d')
            r(x-3,y+32,30,16,'#9c4236')
            r(x,y+35,24,11,'#e48145')
            r(x+6,y+42,13,80,'#ee9249')
            r(x+8,y+43,4,78,'#ffd175')
            for(let j=0;j<3;j++) r(x-9,y+22+13*j,6,7,'#714051')
          }else{
            for(let a=0;a<91;a++){
              const dip=Math.round(16*Math.sin(Math.PI*a/91))
              r(x+11+a,y-8+dip,1,2,'#1f1d37')
              r(x+11+a,y-13+dip,1,1,'#aa95c9')
            }
            pipe(c,x+10,y+40,91,46)
          }
          r(x-11,y+62,51,110,base)
          for(let j=0;j<7;j++) r(x-6,y+66+j*7,41,3,j%3?pal[2]:pal[4])
          if(fire) for(let j=0;j<4;j++){
            r(x-6+j*11,y+70,7,54,pal[3])
            r(x-5+j*11,y+75,4,42,lamp)
          }
        }
      }
    }
  })
}
export function landscape(d,g){
  if(!d.c.drawImage) return
  const {id}=g.level
  if(!layers.has(id)) layers.set(id,[backdrop(id,false),backdrop(id,true)])
  layers.get(id).forEach((canvas,i)=>{
    d.c.drawImage(canvas,-Math.round(g.cam.x*(i ? .18 : .06)),-Math.round(g.cam.y*(i ? .18 : .08)))
  })
}
export function machines(d,g){
  const {level:l,frame:t,cam}=g,{rect:r}=d
  for(const b of l.tiles){
    if(b.x>cam.x+400 || b.x+b.w<cam.x || b.y<0) continue
    const {x,y,w,kind}=b
    if(kind==='ice'){
      r(x,y,w,2,white);r(x,y+2,w,5,'#75c7ef')
      for(let k=4;k<w-8;k+=13){
        const h=5+k%12
        r(x+k,y+5,6,h,aqua);r(x+k+1,y+6,2,h+4,'#568cc2')
      }
    }else if(kind==='belt'){
      const dir=g.boss?.belt??(x%3?1:-1)
      r(x,y,w,9,'#232437')
      for(let a=0;a<w-16;a+=18){
        const dx=a+((t*dir+180000)%14)
        for(let j=0;j<7;j++) r(x+dx+dir*(3-Math.abs(j-3)),y+j,3,2,gold)
      }
    }else if(kind==='road'){
      r(x,y,w,9,'#44475d')
      for(let k=5;k<w-19;k+=35) r(x+k,y+3,18,2,'#f0c780')
    }
  }
  if(l.id==='fire') for(const {x,y,w} of l.gaps){
    r(x,y+17,w,52,'#b43932')
    for(let a=0;a<w;a+=4){
      const h=Math.round(Math.sin(a*.24+t*.1)*2)
      r(x+a,y+15+h,4,6,'#ff8535');r(x+a,y+15+h,4,2,gold)
      if((a+t)%42<7) r(x+a,y+6+h,2,3,coral)
    }
  }
  for(const b of l.moving){
    const {kind,x,y,w,age}=b
    if(kind==='car'){car(d,b,t);continue}
    if(kind==='electric'){
      for(let a=0;a<w-4;a+=6) r(x+a,y,4,2,b.active?gold:'#a28bb9')
      r(x,y-6,Math.floor(w*(b.active?1-age/96:(age-96)/54)),2,b.active?aqua:coral)
      if(!b.active) continue
    }
    if(kind==='crumble' && age>0 && age<54){
      for(let k=0;k<6;k++) d.disc(x+k*9,y-((age+k*5)%29),2+k%4,k%2?'#738197':'#afb6c3')
    }
    if(y>cam.y+225) continue
    d.panel(x,y,w,13,'#333d50',kind==='lift'?aqua:kind==='electric'?gold:coral)
    for(let a=4;a<w-5;a+=9) r(x+a,y+5,5,3,kind==='crumble'?ink:gold)
    if(kind==='lift') for(const a of [6,w-16]) r(x+a,y+13,9,3+t%4,aqua)
  }
  if(l.heart && !g.items.hearts.includes(l.id)) heart(d,l.heart.x+7,l.heart.y+7,2)
  for(const b of g.boss?.blocks||[]){
    d.panel(b.x,b.y,b.w,b.h,'#5592c9',aqua)
    d.line(b.x+2,b.y+12,b.x+12,b.y+2,white,2)
    d.line(b.x+7,b.y+14,b.x+16,b.y+5,aqua,2)
  }
  const wind=terrain(g).wind,snow=g.boss?.phase==='snow'
  if(wind || l.id==='ice') for(let j=0;j<(wind?36:20);j++){
    const x=cam.x+((j*137+t*(wind?Math.sign(wind)*5:1))%410+410)%410
    const y=cam.y+(j*67+Math.floor(t/(snow?1:3)))%225
    r(x,y,wind?8+j%12:2,1,snow||!wind?white:aqua)
  }
}
export function heart(d,x,y,s=1,full=true){
  const rows=['0110110','1111111','1111111','0111110','0011100','0001000']
  rows.forEach((row,j)=>[...row].forEach((n,i)=>{
    if(n==='1') d.rect(x+(i-3)*s,y+(j-3)*s,s,s,!full?'#454e64':j===1 && i===1?white:j>3?'#a63249':'#f46571')
  }))
}
