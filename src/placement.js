import {kinds,kindOf,makeBox} from './model.js'
import {isEffect} from './effects.js'
import {parts} from './parts.js'
import {looks} from './skins.js'
import {validSettings} from './process-art.js'

// Only accept known palette identifiers. No titles, HTML or geometry are imported.
export function paletteItem(type,variant,skin,settings){
  if(typeof type!=='string'||typeof variant!=='string'||!Object.hasOwn(kinds,type))return null
  const choices=kinds[type].variants
  if(!Object.hasOwn(choices,variant))return null
  if(skin!==undefined&&(!Object.hasOwn(looks,skin)||typeof skin!=='string'))return null
  if(settings!==undefined&&!validSettings(variant,settings))return null
  return {type,variant,name:variant==='plain'?'':choices[variant],...(skin?{skin}:{}),...(settings?{settings}:{})}
}

const flavor='application/x-blueprint'
export function transferredItem(data,drop=false){
  // While hovering, the browser only makes the type names visible.
  const entry=parts.find(p=>data.types.includes(flavor+'-'+p.id.toLowerCase()))
  if(!drop)return entry?paletteItem('control',entry.id,Object.keys(looks).find(k=>data.types.includes(flavor+'-look-'+k))):null
  try{
    const {type,variant,skin,settings}=JSON.parse(data.getData(flavor))
    if(entry&&(type!=='control'||variant!==entry.id))return null
    return paletteItem(type,variant,skin,settings)
  }catch{return null}
}

export function planPlacement(items,tool,x,y,snapOn,forceSeparate=false,hidden){
  if(tool.type==='control'&&isEffect(tool.variant)&&!forceSeparate){
    // Layer 1 is frontmost. Use the drawn rectangle even in an empty part of it.
    const target=items.find(b=>!hidden?.has(b.id)&&x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)
    if(target){
      const same=target.type==='control'&&target.variant===tool.variant
      return {kind:'attach',box:target,effect:tool.variant,already:same||!!target.effects?.includes(tool.variant)}
    }
  }
  const {w,h}=kindOf(tool)
  return {kind:'insert',box:makeBox(items,tool,x-w/2,y-h/2,snapOn)}
}
