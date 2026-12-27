export const W=400, H=225, arenaX=1840, endX=arenaX+W, floorY=184, lowerY=370
export const counts={dash:3,armor:3,buster:3,sub:3,checkpoint:2,station:2,boss:3,tank:1,energy:1}
export const overlap=(a,b)=>a.x<b.x+b.w && a.x+a.w>b.x && a.y<b.y+b.h && a.y+a.h>b.y
export const clamp=(x,min,max)=>Math.max(min,Math.min(max,x))
export const stages=[
  {id:'intro',name:'Intro-Autobahn',boss:'Panzer-Brumm',shaft:558,gap:66,upgrade:'station'},
  {id:'ice',name:'Eis-Gletscher',boss:'Frost-Pingu',shaft:456,gap:76,upgrade:'dash',weapon:'ice',weak:'saw'},
  {id:'volt',name:'Funken-Kraftwerk',boss:'Volt-Affe',shaft:624,gap:70,upgrade:'armor',weapon:'volt',weak:'ice'},
  {id:'storm',name:'Sturm-Luftschiff',boss:'Sturm-Falke',shaft:510,gap:62,upgrade:'buster',weapon:'storm',weak:'volt'},
  {id:'fire',name:'Feuer-Fabrik',boss:'Mega-Krallus',shaft:570,gap:72,upgrade:'sub',weapon:'saw',weak:'storm'}
]
export const stageById=id=>stages.find(s=>s.id===id)
const block=(x,y,w,h,kind='steel')=>({x,y,w,h,kind})
// Jeder Abschnitt endet an einer festen Landekante. Temporäre Brücken
// dürfen ausfallen, ohne dass der Weg nur noch mit Stiefeln möglich ist.
const routes={
  intro:[[1240,1300,'crumble'],[1400,1452],[1580,1646,'crumble']],
  ice:[[1240,1292],[1440,1498],[1640,1698]],
  volt:[[1170,1232,'electric'],[1370,1436],[1516,1580,'electric']],
  storm:[[1170,1310,'lift'],[1400,1454],[1520,1660,'lift']],
  fire:[[1160,1216],[1284,1338],[1424,1476],[1552,1612]]
}
export function level(id){
  const info=stageById(id)
  const {shaft,upgrade}=info, left=shaft-info.gap-36
  const tiles=[],moving=[],gaps=[]
  const floor=(x,to,y,kind)=>tiles.push(block(x,y,to-x,470-y,kind))
  const gap=(a,b,y,kind)=>{
    gaps.push({x:a,y,w:b-a})
    if(kind){
      const lift=kind==='lift'
      moving.push({...block(a,y,lift?88:b-a,14,kind),home:a,span:b-a,base:y,age:0,active:true})
    }
  }
  const first={intro:[236,296,'crumble'],volt:[304,364,'electric'],storm:[196,256],fire:[245,301]}[id]
  const surface={ice:'ice',volt:'belt',fire:'belt',intro:'road'}[id]
  if(first){
    const [a,b,k]=first
    floor(0,a,lowerY,surface)
    gap(a,b,lowerY,k)
    floor(b,shaft,lowerY)
  }else floor(0,shaft,lowerY,surface)
  if(id==='intro') for(const [home,y] of [[124,lowerY],[1115,floorY]]){
    moving.push({...block(home,y-20,46,20,'car'),home,active:true})
  }
  // Ein tiefer Durchgang unter der linken Schachtwand und eine Rückroute über ihr Dach.
  tiles.push(block(left,164,36,147))
  if(id!=='intro') tiles.push(block(left-102,164,102,14,'ledge'))
  if(id==='storm'){
    floor(shaft,731,floorY)
    gap(731,784,floorY)
    floor(784,1088,floorY)
  }else if(id==='volt'){
    floor(shaft,775,floorY)
    floor(775,919,floorY,'belt')
    floor(919,1088,floorY)
  }else if(id==='fire'){
    floor(shaft,744,floorY)
    gap(744,798,floorY)
    floor(798,1088,floorY)
  }else floor(shaft,1088,floorY)
  let prev=1088
  routes[id].forEach(([a,b,k],i)=>{
    const y=id==='ice' && i===2?172:id==='fire' && i%2?168:floorY
    floor(prev,a,y,surface)
    gap(a,b,184,k)
    prev=b
  })
  floor(prev,arenaX,floorY,id==='intro'?'road':'steel')
  floor(arenaX,endX,floorY,id==='fire'?'belt':'steel')
  tiles.push(block(-16,-24,endX+32,24),block(-16,0,16,470),block(endX,0,16,470))
  const stations=[{kind:upgrade,x:id==='intro'?1134:shaft+78},
    {kind:'checkpoint',x:1020,gate:true},{kind:'boss',x:1740,gate:true}]
  return {...info,left,tiles,moving,gaps,stations,
    heart:id==='intro'?null:block(left-91,144,15,15,'heart')}
}
// Bild und Kollision folgen demselben Schiebetor, auch während der Kamerafahrt.
export function gateHeight(g,kind){
  if(kind==='inner' && (g.boss || g.won)) return floorY
  let ticks=g.open[kind] ? 12 : 0
  if(g.transition && kind==='boss') ticks=g.transition-42
  else if(g.transition && kind==='inner') ticks=42-g.transition
  else if(g.open[kind] && g.gateStart[kind]!==undefined) ticks=g.frame-g.gateStart[kind]
  return Math.round(floorY*(1-clamp(ticks/12,0,1)))
}
export function solids(g){
  const walls=g.level.tiles.slice()
  for(const b of g.level.moving) if(b.active) walls.push(b)
  for(const s of g.level.stations) if(s.gate){
    const h=gateHeight(g,s.kind)
    if(h) walls.push(block(s.x,0,16,h))
  }
  if(g.mini) walls.push(block(906,0,12,floorY),block(558,0,12,floorY))
  const inner=gateHeight(g,'inner')
  if(inner) walls.push(block(arenaX-16,0,16,inner))
  if(g.boss?.blocks) walls.push(...g.boss.blocks)
  return walls
}
export const standing=(p,b)=>p.grounded && p.y+p.h===b.y && p.x<b.x+b.w && p.x+p.w>b.x
export function terrain(g){
  const p=g.player,l=g.level,t=g.frame
  // Nach einem Sturz darf das Kind vor dem nächsten Versuch warten.
  if(p.recovering) return {ice:false,belt:0,wind:0}
  const ground=l.tiles.find(b=>standing(p,b))
  const wind=l.id==='storm' && p.x>1090 && p.x<1680 && t%210<100 ? .55 : 0
  return {ice:ground?.kind==='ice',belt:ground?.kind==='belt'?(g.boss?.belt??(ground.x%3?1:-1))*.56:0,
    wind:wind+(g.boss?.wind||0)}
}
export function platforms(g){
  const p=g.player
  for(const b of g.level.moving){
    const ride=b.active && standing(p,b)
    if(b.kind==='crumble'){
      if(ride || b.age) b.age=(b.age+1)%190
      b.active=b.age<46
      b.y=b.base+Math.max(0,b.age-46)*3
    }else if(b.kind==='electric'){
      b.age=(g.frame+2*b.x)%150
      b.active=b.age<96 && (ride || !overlap(p,b))
    }else{
      const car=b.kind==='car'
      const wave=Math.sin(g.frame*.028)
      // Auch mit Rückenwind landet ein voller Sprung noch auf dem Deck.
      const x=b.home+(car?52*wave:b.span-b.w-16+16*wave)
      if(ride) p.x+=x-b.x
      b.x=x
    }
  }
}
