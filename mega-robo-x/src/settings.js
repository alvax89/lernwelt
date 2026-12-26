const key='mrx-settings-v1'
export const defaults={limit:10,mixed:false,sound:true}
export function loadSettings(storage){
  try{
    const s=JSON.parse(storage.getItem(key))
    return {limit:s.limit===20?20:10,mixed:s.mixed===true,sound:s.sound!==false}
  }catch{return {...defaults}}
}
export function saveSettings(storage,settings){
  try{storage.setItem(key,JSON.stringify(settings))}catch{ /* Private browsing */ }
}
