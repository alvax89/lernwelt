export const W = 400, H = 225, arenaX = 1840, endX = arenaX + W
export const floorY = 184, lowerY = 370
export const pits = [
  {edge:1240, width:52, y:184}, {edge:1440, width:58, y:184}, {edge:1640, width:58, y:172}
]
export const tiles = [
  [0,370,456,100], [344,0,36,311], [456,184,784,286],
  [1292,184,148,286], [1498,172,142,298], [1698,184,542,286],
  [-16,-24,endX+32,24], [-16,0,16,470], [endX,0,16,470]
].map(([x,y,w,h]) => ({x,y,w,h}))
export const stations = [
  {kind:'dash', x:534}, {kind:'checkpoint', x:1020, gate:true},
  {kind:'station', x:1170}, {kind:'boss', x:1790, gate:true}
]
export const counts = { dash:3, checkpoint:2, station:2, boss:3, tank:1, energy:1 }
export const overlap = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y
export const clamp = (x,min,max) => Math.max(min,Math.min(max,x))
export function solids(g) {
  const walls = tiles.slice()
  for (const s of stations) if (s.gate && !g.open[s.kind])
    walls.push({x:s.x,y:0,w:16,h:floorY})
  if (g.boss || g.won) walls.push({x:arenaX-16,y:0,w:16,h:floorY})
  return walls
}
