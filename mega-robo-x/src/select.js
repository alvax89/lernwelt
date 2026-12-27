import {aqua,white,gold,icon} from './art.js'
import {sky} from './scenery.js'
import {stages} from './level.js'
import {portrait,paints} from './portraits.js'

export const cards=[[151,69],[37,32],[265,32],[37,109],[265,109]]
export function selection(d,g,t,boxes){
  const {rect:r,panel,text}=d
  sky(d,{x:0,y:0})
  panel(9,5,382,215,'#151d32')
  panel(15,10,370,205,'#0e162c','#485475')
  for(let x=25;x<382;x+=12) r(x,12,1,200,'#1d2942')
  for(let y=17;y<214;y+=12) r(18,y,364,1,'#1d2942')
  for(const dir of [-1,1]) for(const v of [-1,1]){
    const y=101+v*37
    d.line(200+dir*45,101,200+dir*82,y,'#465e7c',3)
    r(200+dir*83,y,8,3,aqua)
  }
  text('Welt wählen',200,22,14,aqua)
  const i=g.selected===5?0:g.selected, current=stages[i]
  boxes.slice(0,5).forEach(({x,y,w,h},k)=>{
    const {id}=stages[k],active=k===g.selected,done=g.items.cleared.includes(id)
    const locked=k>0&&!g.items.cleared.includes('intro')
    const [mid,dark,light]=paints[id]
    if(active) panel(x-3,y-3,w+6,h+6,'#815833',gold)
    panel(x,y,w,h,done?'#303345':dark,active?'#fff1ab':'#7e91af')
    for(let a=4;a<h-5;a+=4) r(x+4,y+a,w-8,1,done?'#3e4050':mid)
    for(const dx of [5,w-8]) for(const dy of [5,h-8]) r(x+dx,y+dy,3,3,active?gold:light)
    portrait(d,id,x+w/2,y+26,3,done)
    if(active) icon(d,'arrow',x-10+Math.round(Math.sin(t*.1)*2),y+27,gold)
    if(locked) icon(d,'lock',x+w-14,y+13,gold)
    if(done){
      d.line(x+w-20,y+12,x+w-15,y+17,'#a9f789',3)
      d.line(x+w-15,y+17,x+w-6,y+7,'#a9f789',3)
    }
    text(stages[k].boss,x+w/2,y+53,7,active?gold:white)
  })
  const gear=boxes[5]
  panel(gear.x,gear.y,gear.w,gear.h,'#25304a',g.selected===5?gold:'#8591aa')
  icon(d,'parents',gear.x+12,gear.y+11,g.selected===5?gold:white)
  panel(43,177,314,33,'#1d2c48','#526888')
  text(g.noticeTime?g.notice:g.selected===5?'Eltern':current.name,200,189,14,gold)
  text(g.selected===5?'Einstellungen':current.boss,200,202,7,white)
  for(let k=0;k<5;k++) r(179+k*9,146,6,4,g.items.cleared.includes(stages[k].id)?'#9ddd72':'#435779')
  text(g.items.cleared.length===5?'Super!':'Start',200,161,7,aqua)
}
