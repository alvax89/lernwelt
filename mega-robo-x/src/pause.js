import {heart} from './worlds.js'
import {available,weapons} from './inventory.js'
import {ink,white,gold,aqua,coral,icon} from './art.js'
import {hero} from './sprites.js'
import {plate,pipe} from './pixelart.js'

// Eigene Ausrüstungssymbole. Ein Zeichen entspricht einem Pixel vor der Vergrösserung.
const colors={
  '#':'#070b19', w:white, s:'#bec8d5', m:'#737d8e', d:'#353e50',
  h:'#c5f7ff', c:'#74e7ff', b:'#379de8', n:'#0560d1', u:'#052765',
  y:'#fff1ab', g:'#ffd367', o:'#fa913c', r:'#a74832', p:'#ac4151',
  l:'#c5f78a', v:'#7dc950', f:'#458a3d'
}
const icons={
  ice:['.......#.......','...#..#h#..#...','..#w##whh##h#..','..#hwwwhhchh#..','...#hwwhhch#...','.###hwwhhch###.','#hwwwwhhcccccb#','.###hhccbbn###.','...#hccbbbn#...','..#hccbbnbbn#..','..#c##bbn##b#..','...#..#b#..#...','.......#.......'],
  volt:['......#####..','.....#yggg#..','....#yggg#...','...#yggg#....','..#yggg#####.','.#ygggggggo#.','#ygggggggo#..','.#####ggo#...','....#ggo#....','...#ggo#.....','..#go#.......','.#o#.........','.#...........'],
  storm:['...##########..','.##wwssssssmm#.','#ws###########.','#s##...##lvv#..','.##..##llvv#...','...##llvvv#....','..#wsvvvf##....','.#ws#####......','.#s##...##.....','..#..##vf#.....','...##lvf#......','...#vf##.......','....##.........'],
  armor:['..####...####..','.#wsss###sssm#.','#wshhcccccchsm#','#sm#ccbbbcc#mm#','###bcgggggcb###','..#bbbgogbbb#..','..#nnnngnnnn#..','..#bbnnunnbb#..','...#bbnunbb#...','...#nnbbbnn#...','....##nnn##....','......###......'],
  map:['###..###..###','#h#..#g#..#h#','###..###..###','......#......','....#####....','....#wcg#....','....#####....','......#......','###..###..###','#g#..#c#..#g#','###..###..###'],

  blaster:[
    '.........####...',
    '....#####hccb#..',
    '..##hcccb#bbn##.',
    '.#b#bbbbb#nnu#w#',
    '#h#bnnnnn#nu#ch#',
    '#c#bnnnnn#nu#wh#',
    '#b#nnuuuu#nu#ch#',
    '.#n#uuuuu#nuu#b#',
    '..##uuuuu#uu#u#.',
    '....#####nun##..',
    '.........###....'
  ],
  saw:[
    '......##...#....',
    '..#..#ws###w#...',
    '..###wsswwww#...',
    '..#wwsmoooms###.',
    '.#wsmogyyygosww#',
    '#wwsogorrrogs##.',
    '.#msogrssdroos#.',
    '..#sogrswdrgos#.',
    '.#wsogrddmrgos#.',
    '#wwsmogrrrogsww#',
    '.###msogggoos##.',
    '...#wwmsssmw#...',
    '...#wwww##ww#...',
    '...#..##..#w#...',
    '...........#....'
  ],
  tank:[
    '...#######...',
    '..#wwssssd#..',
    '..#mmdmmdm#..',
    '.###########.',
    '#wshhhhhhhsm#',
    '#sm#######md#',
    '#sm#lllll#md#',
    '#sm#vvvvv#md#',
    '#sm#######md#',
    '#sm#lllll#md#',
    '#sm#vvvvv#md#',
    '#sm#######md#',
    '#sm#lllll#md#',
    '#sm#vvvvv#md#',
    '#dsmmmmmmmsd#',
    '.###########.'
  ],
  dash:[
    '....########...',
    '...#hcbbnnnu#..',
    '...#bcgggoog#..',
    '...#nbbuunn#...',
    '....#bnnnuu#...',
    '....#hcbnnu#...',
    '...#hcbnnum##..',
    '...#bbnnn#chc#.',
    '..#bbnnnu#bbbc#',
    '..#nuuuuuunnnu#',
    '..#sswwwwwwsss#',
    '..#mdddddddddm#',
    '...###########.'
  ],
  plus:[
    '......##...', '.....#y#...', '....#yg#...', '...#ygg#...', '..#ygg#....',
    '.#ygg#####.', '#yggggggo#.', '.####ggo#..', '...#ygo#...', '...#go#....',
    '..#go#.....', '..#o#......', '..##.......'
  ],
  gear:[
    '.....####.....',
    '..##.#ws#.##..',
    '.#ws##ws##ws#.',
    '..#wwwwsssm#..',
    '..#wsmmmmss#..',
    '##wsd####mss##',
    '#wwsm#..#msss#',
    '#sssm#..#mssm#',
    '##msm####dsm##',
    '..#ssmmmmsm#..',
    '..#msssssmm#..',
    '.#ss##ms##ms#.',
    '..##.#sm#.##..',
    '.....####.....'
  ],
  back:[
    '.....##.......',
    '....#hc#......',
    '...#hc#.......',
    '..#hc########.',
    '.#hcccccccccb#',
    '#hccccbbbbbbb#',
    '.#cbb#######b#',
    '..#cb#....#cb#',
    '...#cb#...#bn#',
    '....#cb#..#bn#',
    '.....##...#n#.',
    '..........##..'
  ]
}

function stamp(d,id,x,y,scale=2,empty=false){
  const rows=icons[id]
  const left=x-Math.floor(rows[0].length*scale/2),top=y-Math.floor(rows.length*scale/2)
  rows.forEach((row,j)=>{
    for(let i=0;i<row.length;i++){
      const key=row[i]
      if(key==='.') continue
      d.rect(left+i*scale,top+j*scale,scale,scale,empty&&'lv'.includes(key)?'#353e50':colors[key])
    }
  })
}

function ammo(d,x,y,ratio,saw){
  const [light,mid,dark]=saw?['#fff1ab','#ffac50','#a74832']:['#c5f7ff','#3cbcfc','#23538b']
  plate(d.c,x,y,50,17,'#586176',ink)
  for(let i=0;i<10;i++){
    const w=Math.max(0,Math.min(3,Math.ceil((ratio*10-i)*3)))
    const sx=x+5+4*i
    d.rect(sx,y+4,3,9,'#30364b')
    d.rect(sx,y+4,w,9,dark)
    d.rect(sx,y+4,w,7,mid)
    d.rect(sx,y+4,w,2,light)
  }
}

function preview(d,g,t){
  const {c,rect:r,panel}=d
  const weapon=available(g.items,weapons[g.selected])?weapons[g.selected]:g.player.weapon
  const light={saw:coral,storm:'#82d8a4',volt:gold,ice:white}[weapon]||aqua
  panel(227,36,155,169,'#10182b','#737d8e')
  for(let x=236;x<380;x+=12) r(x,41,1,157,'#1b2940')
  for(let y=45;y<201;y+=12) r(232,y,145,1,'#1b2940')
  for(const sx of [-1,1]) for(const sy of [-1,1]){
    const x=sx<0?233:374,y=sy<0?42:197
    r(x,y-(sy>0?8:0),2,10,light)
    r(x-(sx>0?8:0),y,10,2,light)
  }
  r(240,192,124,4,ink)
  r(251,191,101,2,'#737d8e')
  r(266,191,72,1,light)
  hero(d,{x:283,y:169,grounded:true,vx:0,dir:1,weapon},t,3)
  for(const [i,x,y] of [[0,247,72],[1,353,59],[2,363,162],[3,249,137]]){
    d.star(x,y,(Math.floor(t/16)+i)%4?light:white)
  }
}

export function inventoryMenu(d,g,boxes,t){
  const {rect:r,panel,c}=d
  panel(7,6,386,212,'#25304a','#a4adca')
  panel(12,11,376,202,'#13182b','#454e64')
  for(const x of [19,271]) pipe(c,x,20,110,9)
  for(const x of [16,380]) for(const y of [15,205]){
    r(x,y,5,5,ink)
    r(x+1,y+1,3,3,'#8591aa')
    r(x+1,y+1,2,1,white)
  }
  if(!g.noticeTime) d.text('Inventar',200,23,14,aqua)
  preview(d,g,t)
  for(let k=0;k<4;k++) heart(d,310+k*16,45,2,k<g.items.hearts.length)
  boxes.forEach(({x,y,w,h},i)=>{
    const active=g.selected===i, weapon=weapons[i]
    const upgrade=['dash','armor','buster'][i-8]
    const locked=weapon?!available(g.items,weapon):upgrade?!g.items[upgrade]:(i===5||i===6)&&!g.items.sub
    const cx=x+w/2,cy=y+h/2
    panel(x,y,w,h,active?'#354769':upgrade&&!locked?'#183753':'#1c2943',
      active?gold:upgrade&&!locked?'#3cbcfc':'#586176')
    r(x+3,y+2,w-6,2,active?'#536e91':'#344563')
    r(x+3,y+h-4,w-6,2,'#10182b')
    if(locked) c.globalAlpha=.36
    if(weapon){
      stamp(d,weapon,x+17,cy,1)
      ammo(d,x+27,cy-8,i?(locked?0:g.items.ammo[weapon]/g.items.maxEnergy):1,i===4)
      if(g.player.weapon===weapon) d.star(x+85,cy,gold)
    }else if(i===5){
      stamp(d,'tank',x+17,cy,1,!g.items.tank)
      ammo(d,x+27,cy-8,Number(g.items.tank),false)
    }else if(i===6||i===7){
      stamp(d,i===6?'tank':'blaster',cx-19,cy,1)
      stamp(d,'plus',cx,cy,1)
      r(cx+12,cy-1,11,3,white);r(cx+16,cy-5,3,11,white)
    }else if(upgrade){
      if(i===10){stamp(d,'blaster',cx-4,cy,1);stamp(d,'plus',cx+9,cy,1)}
      else stamp(d,upgrade,cx,cy,1)
      if(!locked) d.star(cx+23,cy,gold)
    }else stamp(d,['gear','map','back'][i-11],cx,cy,1)
    c.globalAlpha=1
    if(locked) icon(d,'lock',x+w-12,cy,gold)
    if(active) for(const dx of [0,w-4]) r(x+dx,y+6,4,h-12,gold)
  })
}
