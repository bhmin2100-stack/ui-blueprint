import {WIDTH,MAX_HEIGHT,minW,minH,clamp,snap,nextId} from './model.js'

// All transforms start from the original rectangles. A gesture commits once.
export function bounds(items){
  const x=Math.min(...items.map(b=>b.x)),y=Math.min(...items.map(b=>b.y))
  return {x,y,w:Math.max(...items.map(b=>b.x+b.w))-x,h:Math.max(...items.map(b=>b.y+b.h))-y}
}
export function selectIds(items,hidden,ids,id,extend){
  const target=items.find(b=>b.id===id)
  if(!target)return []
  const block=items.filter(b=>!hidden.has(b.id)&&(b.id===id||target.group&&target.group===b.group)).map(b=>b.id)
  if(!extend)return block
  return ids.includes(id)?ids.filter(k=>!block.includes(k)):[...new Set([...ids,...block])]
}
export function translate(items,dx,dy,grid=false){
  const r=bounds(items)
  const x=clamp(snap(r.x+dx,grid),0,WIDTH-r.w)-r.x
  const y=clamp(snap(r.y+dy,grid),0,MAX_HEIGHT-r.h)-r.y
  return items.map(b=>({...b,x:b.x+x,y:b.y+y}))
}
export function scaleSelection(items,r){
  const old=bounds(items)
  return items.map(b=>{
    const w=clamp(Math.round(b.w*r.w/old.w),minW,r.w)
    const h=clamp(Math.round(b.h*r.h/old.h),minH,r.h)
    const x=clamp(r.x+Math.round((b.x-old.x)*r.w/old.w),r.x,r.x+r.w-w)
    const y=clamp(r.y+Math.round((b.y-old.y)*r.h/old.h),r.y,r.y+r.h-h)
    return {...b,x,y,w,h}
  })
}
export function replaceItems(items,changed){
  const byId=new Map(changed.map(b=>[b.id,b]))
  return items.map(b=>byId.get(b.id)||b)
}
export function cloneItems(items,source,offset){
  const first=nextId(items)
  const groups=new Map()
  let group=Math.max(0,...items.map(b=>b.group||0))
  const r=bounds(source)
  const dx=r.x+offset+r.w>WIDTH&&r.x>=offset?-offset:offset
  const dy=r.y+offset+r.h>MAX_HEIGHT&&r.y>=offset?-offset:offset
  return translate(source,dx,dy).map((b,i)=>{
    const copy={...b,id:first+i}
    if(b.group){
      if(!groups.has(b.group))groups.set(b.group,++group)
      copy.group=groups.get(b.group)
    }
    return copy
  })
}
export function arrange(items,mode){
  const r=bounds(items)
  const horizontal=mode.startsWith('x')
  const axis=horizontal?'x':'y',size=horizontal?'w':'h'
  const sorted=items.slice().sort((a,b)=>a[axis]-b[axis])
  const gap=(r[size]-items.reduce((sum,b)=>sum+b[size],0))/(items.length-1)
  let cursor=r[axis]
  return sorted.map(b=>{
    const space=r[size]-b[size]
    const pos=mode.endsWith('gap')?cursor:r[axis]+space*Number(mode.slice(1))
    cursor+=b[size]+gap
    return {...b,[axis]:clamp(Math.round(pos),r[axis],r[axis]+space)}
  })
}
export function stackOrder(items,ids,mode){
  const chosen=new Set(ids)
  if(mode==='front'||mode==='back'){
    const a=items.filter(b=>chosen.has(b.id)),b=items.filter(b=>!chosen.has(b.id))
    return mode==='front'?[...a,...b]:[...b,...a]
  }
  const out=items.slice()
  const step=mode==='up'?1:-1
  for(let i=step===1?1:out.length-2;i>=0&&i<out.length;i+=step){
    if(chosen.has(out[i].id)&&!chosen.has(out[i-step].id))
      [out[i],out[i-step]]=[out[i-step],out[i]]
  }
  return out
}
