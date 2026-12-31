// Five registered grayscale slices of a synthetic inspection target.
// The preview compares an unmodified source slice with a pixel-wise projection.
const side=56
const spots=[
  [[13,12,4],[44,17,2],[26,42,3]],
  [[20,31,3],[37,39,5],[43,25,2]],
  [[33,19,5],[10,36,2],[13,42,3]],
  [[26,10,2],[43,46,3],[11,26,3]],
  [[45,9,3],[29,29,4],[18,48,2]]
]
export const slices=spots.map((_,z)=>Uint8Array.from({length:side*side},(_,i)=>{
  const x=i%side,y=Math.floor(i/side)
  let light=52+8*Math.cos((x+y)/11)+4*Math.sin(y/2)
  // Fine, repeating grooves stay in register at all depths.
  if((x+2*y)%19<2)light+=15
  for(let layer=0;layer<spots.length;layer++){
    const depth=Math.abs(z-layer)
    if(depth>1)continue
    for(const [cx,cy,r] of spots[layer]){
      const d=Math.hypot(x-cx,y-cy)/r
      if(depth===1)light+=30*Math.exp(-d*d*.65)
      else if(d<1.4)light+=d<=1?195-105*d*d:-36
    }
  }
  const pit=spots[(z+2)%spots.length][0]
  if(Math.hypot(x-pit[0],y-pit[1])<pit[2]*.8)light=8
  return Math.min(255,Math.round(light/8)*8)
}))

export const methods={max:'최대',mean:'평균',min:'최소'}
const labels=slices.map((_,i)=>'Z'+(i+1))
// Like the other editable samples, the blueprint stores zero-based option indices.
export const projectionFields=[
  ['first','시작 단면',labels,0],
  ['last','끝 단면',labels,labels.length-1],
  ['method','밝기 기준',Object.values(methods),0]
]
export function projectionValues({first=0,last=slices.length-1,method=0}={}){
  return {start:first+1,end:last+1,method:Object.keys(methods)[method]}
}
export function updateProjection(state,key,value){
  const next={...state,[key]:value}
  if(next.first>next.last){
    if(key==='first')next.last=next.first
    else next.first=next.last
  }
  return next
}
export function projectSlices(start,end,method){
  if(!Number.isInteger(start)||!Number.isInteger(end)||start<1||end>slices.length||start>end||!Object.hasOwn(methods,method))
    throw RangeError('단면 범위와 투영 방식을 확인하세요.')
  const layers=slices.slice(start-1,end)
  return Uint8Array.from(layers[0],(_,i)=>{
    let value=method==='min'?255:0
    for(const layer of layers){
      if(method==='mean')value+=layer[i]
      else if(method==='min')value=Math.min(value,layer[i])
      else value=Math.max(value,layer[i])
    }
    return method==='mean'?Math.round(value/layers.length):value
  })
}

// Group horizontal runs of identical brightness into compound SVG paths.
// Literal RGB keeps the microscope values independent of the UI theme.
export function planeArt(pixels,x,y,size){
  const paths=new Map()
  for(let i=0;i<pixels.length;){
    const light=pixels[i],left=i%side,top=Math.floor(i/side)
    let width=1
    while(left+width<side&&pixels[i+width]===light)width++
    paths.set(light,(paths.get(light)||'')+`M${left} ${top}h${width}v1h-${width}Z`)
    i+=width
  }
  const shapes=Array.from(paths,([v,d])=>`<path fill="rgb(${v},${v},${v})" d="${d}"/>`).join('')
  return `<g transform="translate(${x} ${y}) scale(${size/side})" shape-rendering="crispEdges">${shapes}</g>`
}
