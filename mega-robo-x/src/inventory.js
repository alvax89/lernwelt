import {stages} from './level.js'

export const weapons=['blaster','ice','volt','storm','saw']
export const names={blaster:'Blaster',ice:'Eis-Schuss',volt:'Funken-Blitz',storm:'Sturm-Tornado',saw:'Krallen-Säge'}
export const suits={blaster:'cyan',ice:'blue-white',volt:'yellow-purple',storm:'green-silver',saw:'orange'}
export const inventory=()=>({dash:false,armor:false,buster:false,sub:false,tank:false,
  ice:false,volt:false,storm:false,saw:false,ammo:{ice:20,volt:20,storm:20,saw:20},maxEnergy:20,
  cleared:[],hearts:[],checkpoints:[]})
export const maxHealth=items=>16+2*items.hearts.length
export const available=(items,id)=>id==='blaster'||(weapons.includes(id)&&items[id])
export function equip(g,id){
  if(!available(g.items,id)) return false
  if(g.player.weapon!==id) g.player.cool=0
  g.player.weapon=id
  g.player.color=suits[id]
  g.player.charge=0
  return true
}
export function cycle(g,dir){
  const list=weapons.filter(id=>available(g.items,id))
  equip(g,list[(list.indexOf(g.player.weapon)+dir+list.length)%list.length])
}
export function heal(g){
  const p=g.player
  if(!g.items.sub || !g.items.tank || p.hp===p.maxHp) return false
  p.hp=p.maxHp
  g.items.tank=false
  g.save?.()
  return true
}
export function refill(items,kind){
  if(['tank','station','checkpoint'].includes(kind) && items.sub) items.tank=true
  if(['energy','station','checkpoint'].includes(kind))
    for(const id of weapons.slice(1)) items.ammo[id]=items.maxEnergy
}
const key='mrx-progress-v1'
export function loadProgress(storage){
  const items=inventory()
  try{
    const data=JSON.parse(storage.getItem(key))
    if(data?.version!==1) return items
    for(const field of ['dash','armor','buster','sub']) items[field]=data[field]===true
    items.tank=items.sub && data.tank===true
    for(const {id,weapon} of stages){
      for(const list of ['hearts','cleared','checkpoints']){
        if(list==='hearts' && !weapon) continue
        if(Array.isArray(data[list]) && data[list].includes(id)) items[list].push(id)
      }
      if(weapon) items[weapon]=items.cleared.includes(id)
    }
  }catch{ /* Ohne Speicher lokal weiterspielen. */ }
  return items
}
export function saveProgress(storage,items){
  const {dash,armor,buster,sub,tank,cleared,hearts,checkpoints}=items
  try{storage.setItem(key,JSON.stringify({version:1,dash,armor,buster,sub,tank,cleared,hearts,checkpoints}))}
  catch{ /* Privatmodus */ }
}
