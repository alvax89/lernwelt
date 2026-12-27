import {gold,ink,white,aqua,coral} from './art.js'
import {enemySprite} from './sprites.js'

// Dieselben Helme dienen als Porträt und als beweglicher Kopf in der Arena.
const faces={
  intro:[
    '......#####......','...###wwwww###...','..#wwmmmmmmmww#..',
    '.#mmmdmgggmdmmm#.','.#mmdmmgggmmdmm#.','##dd#########dd##',
    '#gm#rrwwrwwrr#mg#','#gm#rrrrrrrrr#mg#','#mm###########mm#',
    '.##dmwwwwwwwmd##.','..#mm#d#d#d#mm#..','...#d#d#d#d#d#...',
    '....#########....'],
  copter:[
    '...#.........#...','....#.#####.#....','...##ggggggg##...',
    '..#ggggggggggg#..','.#gg#########gg#.','.###aa#####aa###.',
    '#m#awaa###aawa#m#','#m#aaaa###aaaa#m#','.##aaa##g##aaa##.',
    '..####ggggg####..','....#ddgggdd#....','.....###g###.....','........#........'],
  ice:[
    '.......###.......','.....##waa##.....','....#wwaaamm#....',
    '...#waammmmmm#...','..#aammmmmmmmd#..','..#mmwwmmmwwmd#..',
    '.#dmwwwwmwwwwmd#.','.#dmw##www##wmd#.','.#dmwr#www#rwmd#.',
    '.#dmwwgggggwwmd#.','..#dwwwooowwwd#..','...#dwwwwwwwd#...','....#########....'],
  volt:[
    '....#..###..#....','...#g##ggg##g#...','...#ggggggggg#...',
    '.###mgggggggm###.','#gmmdmmmmmmmdmmg#','#gm#wwmmmmmww#mg#',
    '#gm#rrwwwwwrr#mg#','.##m##mmmmm##m##.','..#mgww###wwgm#..',
    '..#mgwwwwwwwgm#..','..#mg#d#d#d#gm#..','...#ggggggggg#...','....#########....'],
  storm:[
    '#.....###.....#..','#w#..#waw#..#w#..','#ww##waaaw##ww#..',
    '.#wwaaaamaaaw#...','..#waammmmmw#....','..#mwwmmmwwm#....',
    '.#dmmrwwwrmmd#...','.#dmm##g##mmd#...','..#mm#ggg#mm#....',
    '...#w#goo#w#.....','....#w#g#w#......','.....#w#w#.......','......###........'],
  fire:[
    '.##....###....##.','.#w#..#ggg#..#w#.','.#ww##ggggg##ww#.',
    '.#wwgggggggggww#.','..#ggooooooogg#..','.#oomwwmmmwwmoo#.',
    '#goomrrwwwrrmoog#','#goommm###mmmoog#','#oo#wmmmmmmmw#oo#',
    '.#o#ww#ddd#ww#o#.','..##ww#ggg#ww##..','....#w#ooo#w#....','.....#######.....']
}
export const paints={
  intro:['#516484','#2e3658','#88bcde'],copter:['#ae643b','#503046','#9ee7ff'],
  ice:['#2464ac','#183460','#86dffa'],volt:['#8357aa','#422e68','#dec6ff'],
  storm:['#39846e','#174858','#7ddaaa'],fire:['#a13c43','#562841','#ff9952']
}
export function portrait(d,id,x,y,scale,grey=false,flash=false){
  const [m,dark,a]=paints[id]
  const pal={'#':ink,w:white,g:gold,r:'#ff5b4a',o:'#db6b36',m,d:dark,a}
  faces[id].forEach((row,j)=>{
    for(let i=0;i<row.length;i++){
      const v=row[i]
      if(v==='.') continue
      const color=grey?({'#':ink,w:'#c6c8ce',d:'#424659'}[v]||'#747b90'):pal[v]
      d.rect(x+(i-8)*scale-Math.floor(scale/2),y+(j-6)*scale,scale,scale,flash?white:color)
    }
  })
}
export function machine(d,b,t){
  if(b.id==='fire') return enemySprite(d,b,t)
  const [mid,dark,light]=paints[b.id],{rect:r,disc:o}=d
  const flash=b.flash && b.flash%6<4, hover=b.id==='copter',wing=b.id==='storm'
  const bob=Math.floor(t/12)%2, slide=b.phase==='slide'
  d.at(b.x+19,b.y+40,1,()=>{
    const metal=(x,y,w,h)=>{
      r(x-1,y-1,w+2,h+2,ink);r(x,y,w,h,flash?white:dark)
      r(x,y,w-2,h-3,flash?white:mid);r(x+1,y,w-3,2,light)
      r(x+1,y+3,2,2,white)
    }
    if(hover){
      metal(-3,-47,6,14)
      const span=12+(t%4)*7
      metal(-span,-48,span*2,4)
    }
    for(const dir of [-1,1]) d.at(0,0,1,()=>{
      if(wing) for(let k=0;k<5;k++) metal(11+k*4,-26-k*(bob+2),7,19-k*2)
      if(!hover) metal(2,-9,15,8)
      if(b.id==='volt'||b.id==='intro'){
        metal(13,b.phase==='hang'?-47:-26,11,17)
        metal(12,b.phase==='hang'?-52:-16,14,12)
        for(let j=0;j<3;j++) r(14+j*4,b.phase==='hang'?-51:-10,2,4,light)
      }else if(!wing) metal(10,-23,9,14)
    },dir)
    metal(-13,-27,26,19)
    if(hover) for(let j=-11;j<12;j+=7) r(j,-21,4,11,gold)
    o(0,-15,6,ink);o(0,-15,4,b.stun?aqua:coral);o(-1,-16,2,white)
    portrait(d,b.id,slide?9:0,slide?-13:-35+bob,2,false,flash)
  },-b.dir)
}
export function car(d,b,t){
  const {rect:r,disc:o}=d
  const x=b.x,y=b.y
  r(x,y+5,46,11,ink);r(x+7,y,31,6,ink)
  r(x+9,y+1,27,5,aqua);r(x+14,y+2,20,4,'#23538b')
  const eye=Math.cos(t*.028)>0?6:0
  for(const offset of [15,22]) r(x+offset+eye,y+3,4,2,t%90<4?ink:gold)
  r(x+1,y+6,44,8,'#ab3649');r(x+2,y+6,42,2,coral)
  r(x+17,y+9,12,4,ink);r(x+19,y+10,8,1,gold)
  for(const dx of [8,37]){
    o(x+dx,y+15,5,ink);o(x+dx,y+15,3,'#8591aa');o(x+dx,y+15,1,ink)
    r(x+dx-3+t%3,y+13,2,2,white)
  }
  r(x+1,y+7,4,3,gold);r(x+41,y+7,4,3,gold)
}
