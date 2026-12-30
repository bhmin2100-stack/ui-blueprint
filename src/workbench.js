import {sampleWafers} from './process-art.js'

// Coordinates in the catalog's 216 by 112 viewBox. Keep the full precision
// until display so selecting a point doesn't change its measured values.
export const analysisRows=sampleWafers(0).map(({key,lot,wf,run,chamber,metrics,avg})=>({
  key,label:lot+' / '+wf,run,chamber,pressure:metrics[0],power:metrics[1],flow:metrics[2],thk:avg,
  x:30+(metrics[0]-37)*19,y:88-(avg-98)*9
}))
export const exampleLoop=[[77,55],[78,50],[91,44],[111,44],[128,48],[132,53],[127,60],[111,65],[101,62],[91,59],[81,59]]

// Count crossings of a horizontal ray. The last segment closes the loop.
// A point on a boundary is included, even on a horizontal edge.
export function insideLoop({x,y},loop){
  if(loop.length<3)return false
  let inside=false
  for(let i=0,j=loop.length-1;i<loop.length;j=i++){
    const [ax,ay]=loop[j],[bx,by]=loop[i]
    if((x-ax)*(by-ay)===(y-ay)*(bx-ax)&&
      (x-ax)*(x-bx)<=0&&(y-ay)*(y-by)<=0)return true
    if((ay>y)!==(by>y)&&x<ax+(y-ay)*(bx-ax)/(by-ay))inside=!inside
  }
  return inside
}

export const fileNames=['RAW_01.csv','RAW_02.csv','REF_01.csv']
export function renameRows(search,replacement){
  const rows=fileNames.map(before=>{
    const pos=before.lastIndexOf('.'),stem=before.slice(0,pos)
    const next=search?stem.split(search).join(replacement):stem
    const invalid=!next||/[<>:"/\\|?*\u0000-\u001f]/.test(next)||/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(next)
    return {before,after:next+before.slice(pos),issue:invalid?'이름 확인':''}
  })
  for(const row of rows){
    if(!row.issue&&rows.some(other=>other!==row&&other.after.toUpperCase()===row.after.toUpperCase()))row.issue='중복'
  }
  return rows
}
