// Independent synthetic records. Missing thickness readings are intentionally blank.
export const siteLabels=['중심','중간','가장자리']
export const wafers=['W01','W02','W03']
export const readings=[99.8,100.2,100.6,100.4,null,101.2,100.0,100.8,101.6]
export const cellLabels=wafers.flatMap(wf=>siteLabels.map(site=>wf+' '+site))
const faults=[
  ['기포',8,75],['흠집',22,120],['잔막',16,160],['이물',64,80],['얼룩',10,65]
]
const targets=[60,70,80,90,100]
const metrics=['발생 건수','정지 시간']
export const months=[3,2,4,3,2,4].map((count,i)=>({
  label:(i+1)+'월',
  files:Array.from({length:count},(_,j)=>{
    const day=3+i+j*6
    return {day,name:`검사_0${i+1}${String(day).padStart(2,'0')}.csv`}
  })
}))
const targetsCSV=['건너뜀','LOT','WF','두께 (nm)']
const columns=[['lot_id','L106'],['slot','W02'],['film_nm','102.8']]
// Explicit matches for these synthetic headers only. Do not infer by column order.
export const suggestedMapping={lot_id:1,slot:2,film_nm:3}
export const inspectionFields={
  semanticZoom:[['month','선택한 달',months.map(m=>m.label),2],['detail','보기',['월별 묶음','파일 목록'],0]],
  columnMapping:columns.map(([key])=>[key,key+' →',targetsCSV,key==='film_nm'?0:suggestedMapping[key]]),
  pareto:[['metric','집계 기준',metrics,0],['target','누적 기준',targets.map(n=>n+'%'),2]],
  rangeStats:[['anchor','선택 시작',cellLabels,0],['end','선택 끝',cellLabels,4]],
  tearOff:[['detached','메모 위치',['원래 창','별도 창'],1]]
}

export function mappingData(state={}){
  const selected=inspectionFields.columnMapping.map(([key,,,initial])=>state[key]??initial)
  const missing=targetsCSV.filter((_,i)=>i&&!selected.includes(i))
  const rows=columns.map(([key,sample],i)=>{
    const value=selected[i]
    const error=!value?'미연결':selected.filter(v=>v===value).length>1?'중복':value!==suggestedMapping[key]?'불일치':''
    return {key,sample,value,label:targetsCSV[value],error}
  })
  const issues=[...new Set(rows.map(r=>r.error).filter(s=>s&&s!=='미연결'))]
  if(missing.length)issues.push('누락된 항목 · '+missing.join(', '))
  return {rows,ready:!issues.length,status:issues.join(' · ')||'연결 완료'}
}

export function paretoData({metric=0,target=2}={}){
  const rows=faults.map(row=>({label:row[0],amount:row[metric+1]})).sort((a,b)=>b.amount-a.amount)
  const total=rows.reduce((sum,row)=>sum+row.amount,0)
  let sum=0
  for(const row of rows){
    sum+=row.amount
    row.running=sum
    row.percent=sum*100/total
  }
  // Compare exact totals before rounding the percentages for display.
  const threshold=targets[target]
  const count=rows.findIndex(row=>row.running*100>=total*threshold)+1
  return {rows,total,count,threshold,unit:metric?'분':'건',covered:rows[count-1]}
}

export function rangeSummary({anchor=0,end=4}={}){
  const width=siteLabels.length
  const between=(n,a,b)=>n>=Math.min(a,b)&&n<=Math.max(a,b)
  const row=i=>Math.floor(i/width)
  const indices=readings.map((_,i)=>i).filter(i=>
    between(row(i),row(anchor),row(end))&&between(i%width,anchor%width,end%width))
  const values=indices.map(i=>readings[i]).filter(Number.isFinite)
  const count=values.length
  const tenths=values.reduce((sum,v)=>sum+Math.round(v*10),0)
  return {
    indices,count,missing:indices.length-count,
    avg:count?(Math.round(tenths*10/count)/100).toFixed(2):'—',
    min:count?Math.min(...values).toFixed(1):'—',
    max:count?Math.max(...values).toFixed(1):'—'
  }
}
