export const inventory=()=>({dash:false,saw:false,tank:true,energy:20,maxEnergy:20})
export function equip(g,id){
  if(id!=='blaster' && !(id==='saw' && g.items.saw)) return false
  g.player.weapon=id
  g.player.color=id==='saw'?'orange':'cyan'
  g.player.charge=0
  return true
}
export function heal(g){
  const p=g.player
  if(!g.items.tank || p.hp===p.maxHp) return false
  p.hp=p.maxHp
  g.items.tank=false
  return true
}
export function refill(items,kind){
  if(['tank','station','checkpoint'].includes(kind)) items.tank=true
  if(['energy','station','checkpoint'].includes(kind)) items.energy=items.maxEnergy
}
