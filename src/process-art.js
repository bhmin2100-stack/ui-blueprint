// Deterministic example measurements. No file or live equipment connection.
import {projectionFields} from './projection.js'
import {inspectionFields} from './inspection.js'
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const mean=a=>a.reduce((sum,n)=>sum+n,0)/a.length
const span=a=>Math.max(...a)-Math.min(...a)
const pad=n=>String(n).padStart(2,'0')
const date=d=>'04/'+pad(d+1)
export const params=[['Pressure','mTorr'],['RF Power','W'],['Flow','sccm']]
export const processKinds={
  thkMap:'THK Map',fdcTrend:'FDC Trend',wfThk:'WF THK',lotThk:'LOT THK',
  thkProfile:'THK Profile',thkRange:'THK Range',thkDelta:'Δ THK',
  fdcTrace:'FDC Trace',runOverlay:'Run Overlay',chamberThk:'Chamber THK',
  fdcThk:'FDC × THK',siteTrend:'Site THK'
}
const positions=seq(9,i=>i-4).flatMap(y=>seq(9,i=>i-4).filter(x=>x*x+y*y<=16).map(x=>({x,y})))
export function sampleWafers(eq){
  return seq(32,i=>{
    const day=Math.floor(i/4),slot=i%4,phase=i*4.23+eq*2
    const center=99+eq*1.32+Math.sin(phase)+.27*day+Math.cos(day*1.32+eq)+(i===21?2:0)
    const sites=positions.map(({x,y})=>{
      const thk=center+.12*x*Math.sin(phase)-.20*y+.072*(x*x+y*y)+Math.sin(x*.7+phase)*Math.cos(y*.5)
      const before=100+.4*Math.cos(phase+x*.4+y*.2)
      return {x,y,thk,before,delta:thk-before}
    })
    const values=sites.map(s=>s.thk)
    const metrics=[40+(center-100)*.85+Math.sin(i*3.7),298+6*Math.cos(phase*.4)+day*2+eq*8,86+eq+4*Math.sin(phase*2)-day*.4]
    return {key:i,day,measured:day+(slot===3?1:0),lot:'L'+(101+day+eq*10),wf:'W'+pad(slot+1),
      chamber:slot%2?'B':'A',run:'R'+(101+i+eq*32),sites,metrics,avg:mean(values),range:span(values)}
  })
}
const fixtures=[sampleWafers(0),sampleWafers(1)]
const slots=fixtures[0].slice(0,4).map(r=>r.wf)
// Geometry in the 216 × 112 preview, shared by rendering and pointer hit testing.
export const linkedPlot={first:86,step:16,days:8}
const linkedFields=[
  ['eq','공정 설비',['EQ-01','EQ-02'],0],
  ['param','FDC 파라미터',params.map(([s,u])=>s+' ('+u+')'),0],
  ['slot','LOT 내 WF',slots,1],
  ['day','공정일',seq(linkedPlot.days,date),5]
]
// Select the same slot in each LOT. Both points come from ONE run record,
// even when the wafer was measured the next day.
export function linkedData({eq=0,param=0,slot=1,day=5}={}){
  const rows=fixtures[eq].filter(r=>r.wf===slots[slot])
  const current=rows[day], [sensor,unit]=params[param]
  const series=[
    {name:sensor,unit,values:rows.map(r=>r.metrics[param]),domain:[[37,45],[290,330],[78,92]][param]},
    {name:'THK',unit:'nm',values:rows.map(r=>r.avg),domain:[98,105]}
  ]
  return {series,current,eq:'EQ-0'+(eq+1),day,processed:date(current.day),measured:date(current.measured)}
}
const contours=new Map()
const isMap=id=>id==='thkMap'||id==='thkDelta'
const isTrace=id=>id==='fdcTrace'||id==='runOverlay'
const hasMetric=id=>isTrace(id)||id==='fdcTrend'||id==='fdcThk'
const hasDate=id=>id==='wfThk'||id==='siteTrend'
// Quantize inverse-distance interpolation to short horizontal SVG runs. Only
// the outlined sample dots represent measurements. No remote image is needed.
function contour(sites,values,bin,palette){
  const dx=1,paths=palette.map(()=>'')
  for(let y=-70;y<70;y+=dx){
    let previous=-1,start=-70
    for(let x=-70;x<=70;x+=dx){
      let color=-1
      if(x*x+y*y<=68*68){
        let z=0,total=0
        for(let i=0;i<sites.length;i++){
          const dist=(sites[i].x*16.7-x)**2+(sites[i].y*16.7+y)**2
          const weight=1/((dist+10)**1.4)
          z+=weight*values[i]
          total+=weight
        }
        color=bin(z/total)
      }
      if(previous===color)continue
      if(previous>=0)paths[previous]+='M'+(111+start)+' '+(124+y)+'h'+(x-start)+'v1h-'+(x-start)+'z'
      previous=color
      start=x
    }
  }
  return '<g style="filter:blur(1px)">'+paths.map((d,i)=>d?'<path d="'+d+'" fill="'+palette[i]+'"/>':'').join('')+'</g>'
}
export function processArt(id,state={},skin='studio'){
  const {eq=0,param=0,index=21,byDate=0,axis=0,site=id==='siteTrend'?28:24}=state
  const rows=fixtures[eq],current=rows[index],{lot,wf}=current
  const [sensor,unit]=params[param]
  const dark=skin==='night',plain=skin==='classic'
  const bg=dark?'#111b30':'#ffffff',ink=dark?'#f1f6ff':'#182440',muted=dark?'#acbdd7':'#556583'
  const line=dark?'#2b3d58':'#dce4f1',blue=dark?'#42ded2':plain?'#174ca7':'#405ce9'
  const alt=dark?'#b095ff':plain?'#047775':'#00867d',focus=dark?'#ffbf60':'#dd6121'
  const soft=dark?'#1b3049':'#eef2ff',r=plain?2:13
  const text=(x,y,s,size=13,c=ink,bold=500,a='start')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${bold}" text-anchor="${a}">${s}</text>`
  const rect=(x,y,w,h,c,rad=3,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${c}" stroke="${stroke}"/>`
  const path=(d,c,w=1,fill='none',dash='')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${dash}"/>`
  const dot=(x,y,rad,c,stroke='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${rad}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
  const poly=(pts,c,w=2,dash='')=>path('M'+pts.map(p=>p.join(' ')).join('L'),c,w,'none',dash)
  const label='EQ-0'+(eq+1)
  const subtitle=hasMetric(id)?sensor+' · '+unit:hasDate(id)?(byDate?'계측일':'공정일')+' · nm':'nm'
  const title=processKinds[id]
  let body=rect(1,1,430,222,bg,r,line)+rect(15,15,4,16,blue,2)+text(27,29,title,17,ink,720)
  body+=text(415,28,label+'   /   '+subtitle,13,muted,550,'end')
  let footer='',stat=''
  if(isMap(id)){
    const delta=id==='thkDelta'
    const colors=delta?['#263ba6','#395dd2','#6599ed','#abccff','#e8edf9','#ffd7ab','#f6a45a','#e96236','#ae2f45']:
      ['#373287','#474ec1','#3e72da','#288fe5','#10adb9','#41cda4','#abda69','#ffce5b','#ff9047']
    const values=current.sites.map(s=>delta?s.delta:s.thk)
    const min=delta?-8:96,max=delta?8:108
    const cx=111,cy=124
    body+=dot(cx,cy,79,dark?'#162842':'#f3f6fb',line,1.5)
    const bin=v=>Math.max(0,Math.min(8,Math.floor((v-min)/(max-min)*9)))
    const smooth=!plain&&state.mode!==1
    if(smooth){
      const levels=delta?colors:['#34328e','#4360d1','#2f88eb','#17b6d3','#1acfae','#98df61','#fada56','#ff9448','#ea5362']
      const key=id+'-'+eq+'-'+index
      if(!contours.has(key))contours.set(key,contour(current.sites,values,bin,levels))
      body+=contours.get(key)
      colors.splice(0,colors.length,...levels)
    }
    for(let i=0;i<values.length;i++){
      const s=current.sites[i],x=cx+s.x*16.7,y=cy-s.y*16.7
      const c=colors[bin(values[i])]
      const mark=smooth?dot(x,y,2.65,'#183458','#ffffffcd',.9):dot(x,y,7.6,c)
      body+=`<g data-site="${i}"><title>X ${s.x} · Y ${s.y} · ${values[i].toFixed(2)} nm</title>${mark}${i===site?dot(x,y,8,'none','#0c1b39',3)+dot(x,y,8,'none','#fff',1.6):''}${dot(x,y,8,'transparent')}</g>`
    }
    body+=path('M105 205l6-6 6 6',muted,2)+text(218,66,lot+'   /   '+wf+'   ·   '+date(current.measured),14,ink,650)
    body+=text(218,91,delta?'공정 후 − 전':'측정점 '+(site+1)+'   ·   X '+current.sites[site].x+'   Y '+current.sites[site].y,13,muted)
    body+=text(217,124,values[site].toFixed(2),27,ink,700)+text(327,124,'nm',15,muted)
    body+=text(218,149,'평균  '+mean(values).toFixed(2)+'  ·  '+values.length+'점'+(smooth?' + 보간':''),13,muted)
    body+=colors.map((c,i)=>rect(218+i*21,168,20,10,c,2)).join('')+text(218,198,min,12,muted)+text(311,198,(min+max)/2,12,muted,500,'middle')+text(405,198,max,12,muted,500,'end')
    stat=lot+' · '+wf+' · ('+current.sites[site].x+', '+current.sites[site].y+')   '+values[site].toFixed(2)+' nm'
  }else{
    const left=58,right=403,top=51,bottom=164
    const x=(i,n=8)=>left+9+i*(right-left-18)/(n-1)
    const yAxis=(min,max,precision=0)=>{
      for(let i=0;i<=3;i++){
        const py=bottom-i*(bottom-top)/3
        body+=text(left-9,py+4,(min+(max-min)*i/3).toFixed(precision),12,muted,500,'end')+path('M'+left+' '+py+'H'+(right+9),line,1,'none',plain?'3 3':'')
      }
      return v=>bottom-(v-min)/(max-min)*(bottom-top)
    }
    const tick=(px,s)=>{body+=text(px,184,s,11.8,muted,500,'middle')}
    const point=(row,px,py,c=blue)=>{
      const on=row.key===index
      body+=`<g data-wf="${row.key}"><title>${row.lot} · ${row.wf}</title>${on?dot(px,py,8,'none',focus,1.7):''}${dot(px,py,on?5:4.4,on?focus:c,bg,1.2)}</g>`
    }
    const dates=hasDate(id)&&byDate?'measured':'day'
    const dayCount=dates==='measured'?9:8
    const [lo,hi]=[[36,48],[288,336],[75,96]][param]
    const reading=current.metrics[param].toFixed(2)+' '+unit
    stat=lot+' · '+wf+' · '+(hasMetric(id)?reading:current.avg.toFixed(2)+' nm')
    footer=lot+'  /  '+wf+'   ·   '+current.avg.toFixed(2)+' nm'
    if(isTrace(id)){
      const y=yAxis(0,Math.ceil(hi*1.1/3)*3)
      for(let i=0;i<=6;i++)tick(x(i,7),i*10+'s')
      for(const [a,s] of [[0,'S1'],[12,'S2'],[48,'S3']]){
        const px=x(a,61)
        if(a)body+=path('M'+px+' 46V164',muted,1,'none','4 4')
        body+=text(px+6,46,s,11,muted,600)
      }
      const series=id==='runOverlay'?[rows[(index+30)%32],rows[(index+31)%32],current]:[current]
      for(const row of series){
        const value=row.metrics[param],on=row===current
        const pts=seq(61,i=>{
          const level=i<12?.18+.12*i/12:i<48?1:.82-(i-48)*.06
          return [x(i,61),y(value*(level+.018*Math.sin(row.key+i*2)+.014*Math.sin(i*.55)))]
        })
        body+=poly(pts,on?blue:row===series[0]?alt:focus,on?2.6:1.8,on?'':'4 3')
      }
      footer=series.map(row=>row.run).join('  /  ')+'   ·   '+sensor+'   ·   경과 시간 (s)'
      stat=current.run+' · '+wf+' · '+sensor+' ('+unit+')'
    }else if(id==='thkProfile'){
      const y=yAxis(96,108)
      const pts=current.sites.filter(s=>axis?!s.x:!s.y).map((s,i)=>[x(i,9),y(s.thk)])
      body+=poly(pts,blue,2.5)
      pts.forEach(([px,py],i)=>{tick(px,(axis?'Y':'X')+(i-4));body+=dot(px,py,4,blue,bg,1.2)})
      footer=lot+'  /  '+wf+'    ·    '+(axis?'세로 Y':'가로 X')+'   ·   중심 통과 9점'
      stat=footer
    }else if(id==='lotThk'||id==='thkRange'){
      const range=id==='thkRange',y=range?yAxis(0,6):yAxis(96,108)
      if(range){
        const start=Math.floor(index/8)*8
        rows.slice(start,start+8).forEach((row,i)=>{
          const py=y(row.range),px=x(i)
          tick(px,row.wf)
          body+=`<g data-wf="${row.key}">${rect(px-11,py,22,bottom-py,row===current?focus:blue,4)}${text(px,py-6,row.range.toFixed(1),11,muted,550,'middle')}</g>`
        })
        footer=rows[start].lot+'  /  '+rows[start+4].lot+'    ·    최대 − 최소 (nm)'
        stat=lot+' · '+wf+' · 범위 '+current.range.toFixed(2)+' nm'
      }else{
        const pts=seq(8,i=>{
          const values=rows.slice(i*4,i*4+4).map(row=>row.avg),px=x(i)
          tick(px,rows[i*4].lot)
          body+=path('M'+px+' '+y(Math.min(...values))+'V'+y(Math.max(...values)),alt,3)
          if(i===current.day)stat=footer=lot+'   ·   WF 4장 평균   '+mean(values).toFixed(2)+' nm'
          return [px,y(mean(values))]
        })
        body+=poly(pts,blue,2.2)+pts.map(([px,py],i)=>`<g data-wf="${i*4}">${dot(px,py,5,i===current.day?focus:blue,bg,1.5)}</g>`).join('')
      }
    }else if(id==='chamberThk'){
      const y=yAxis(96,108)
      ;['A','B'].forEach((ch,i)=>{
        const data=rows.filter(row=>row.chamber===ch),px=146+170*i
        tick(px,'CH-'+ch+'   ·   n='+data.length)
        const avg=mean(data.map(row=>row.avg))
        body+=path('M'+(px-59)+' '+y(avg)+'h118',muted,1.5,'none','4 3')
        data.forEach((row,j)=>point(row,px+(j%8-3.5)*13,y(row.avg),i?alt:blue))
      })
      footer='CH-'+current.chamber+'   ·   '+footer
    }else if(id==='siteTrend'){
      const y=yAxis(96,108)
      for(let i=0;i<dayCount;i++)tick(x(i,dayCount),date(i))
      for(const i of [24,site===24?28:site]){
        const pts=seq(dayCount,d=>[x(d,dayCount),y(mean(rows.filter(row=>row[dates]===d).map(row=>row.sites[i].thk)))])
        const c=i===24?blue:alt
        body+=poly(pts,c,2.3,i===24?'':'5 3')+pts.map(([px,py])=>dot(px,py,3.8,c,bg)).join('')
      }
      stat=footer='일 평균   ·   실선 중심   /   점선 측정점 '+(site===24?29:site+1)
    }else{
      const corr=id==='fdcThk',sensorPlot=id==='fdcTrend'
      const y=sensorPlot?yAxis(lo,hi):yAxis(96,108)
      if(corr)for(let i=0;i<=3;i++)tick(x(i,4),lo+(hi-lo)*i/3)
      else for(let i=0;i<dayCount;i++)tick(x(i,dayCount),date(i))
      if(id==='wfThk'){
        const avgPts=seq(dayCount,d=>[x(d,dayCount),y(mean(rows.filter(row=>row[dates]===d).map(row=>row.avg)))])
        body+=poly(avgPts,muted,1.3,'4 4')
        body+=text(400,45,'점선  일 평균',11,muted,500,'end')
      }
      for(const row of [...rows.filter(r=>r!==current),current]){
        const px=corr?x((row.metrics[param]-lo)/(hi-lo),2):x(row[dates],dayCount)+(row.key%4-1.5)*4
        point(row,px,y(sensorPlot?row.metrics[param]:row.avg),row.chamber==='A'?blue:alt)
      }
      if(sensorPlot)footer=date(current.day)+'   ·   '+lot+' / '+wf+'   ·   '+reading
      if(corr)footer='Y   THK (nm)    /    X   '+sensor+' ('+unit+')'
      if(!corr)body+=dot(315,206,4,blue)+text(324,210,'CH-A',11,muted)+dot(371,206,4,alt)+text(380,210,'CH-B',11,muted)
      stat=lot+' · '+wf+' · '+(hasMetric(id)?reading+' · ':'')+(!sensorPlot?current.avg.toFixed(2)+' nm · ':'')+'공정 '+date(current.day)+' / 계측 '+date(current.measured)
    }
    body+=text(18,211,footer,12.4,ink,600)
  }
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title} · 합성 데이터" viewBox="0 0 432 224" width="100%" height="100%" font-family="Segoe UI, Malgun Gothic, sans-serif">${body}</svg>`
  return {svg,stat}
}
export function processFields(id,eq=0){
  if(!Object.hasOwn(processKinds,id))return []
  return [
    ['eq','공정 설비',['EQ-01','EQ-02'],0],
    hasMetric(id)&&['param','FDC 파라미터',params.map(([s,u])=>s+' ('+u+')'),0],
    hasDate(id)&&['byDate','날짜 기준',['공정일','계측일'],0],
    id==='thkProfile'&&['axis','방향',['가로 X','세로 Y'],0],
    id!=='siteTrend'&&['index','LOT / WF',fixtures[eq].map(row=>row.lot+' / '+row.wf),21],
    (isMap(id)||id==='siteTrend')&&['site','측정점',positions.map(({x,y},i)=>(i+1)+' · ('+x+', '+y+')'),id==='siteTrend'?28:24],
    isMap(id)&&['mode','표현 방식',['실측점 + 보간','실측점만'],0]
  ].filter(Boolean)
}
export function settingFields(id,eq){
  if(id==='linkedCursor')return linkedFields
  if(id==='zProjection')return projectionFields
  if(Object.hasOwn(inspectionFields,id))return inspectionFields[id]
  return processFields(id,eq)
}
export function validSettings(id,value){
  if(!value||typeof value!=='object'||Array.isArray(value))return false
  const fields=settingFields(id)
  if(!fields.length)return false
  const valid=Object.entries(value).every(([key,v])=>fields.some(([k,,choices])=>key===k&&Number.isInteger(v)&&v>=0&&v<choices.length))
  return valid&&!(id==='zProjection'&&value.first>value.last)
}
export function settingText(id,value={},skin){
  return settingFields(id,value.eq).map(([k,label,choices,initial])=>
    label+' '+choices[k==='mode'&&skin==='classic'?1:value[k]??initial]).join(' · ')
}
export function demoForm(id){
  const fields=processFields(id).map(([name,label,options])=>`<label>${label}<select data-setting="${name}">${options.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>`)
  return '<div class="pb-process">'+fields.join('')+
    '<output aria-live="polite"></output><small>합성 예시 · 실제 장비와 연결되지 않습니다.</small></div>'
}
export function mountProcess(el,id,changed){
  const state=Object.fromEntries(processFields(id).map(([key,,,initial])=>[key,initial]))
  const stage=el.closest('dialog').querySelector('.pb-big')
  function draw(){
    for(const sel of el.querySelectorAll('[data-setting]')){
      if(sel.dataset.setting==='index')fixtures[state.eq].forEach((row,i)=>sel.options[i].textContent=row.lot+' / '+row.wf)
      sel.value=state[sel.dataset.setting]
    }
    const skin=stage.closest('.part-browser').dataset.look
    const mode=el.querySelector('[data-setting=mode]')
    if(mode){mode.disabled=skin==='classic';if(mode.disabled)mode.value=1}
    const result=processArt(id,state,skin)
    changed({...state})
    stage.innerHTML=result.svg
    el.querySelector('output').value=result.stat
  }
  el.onchange=e=>{state[e.target.dataset.setting]=+e.target.value;draw()}
  stage.onclick=e=>{
    const mark=e.target.closest('[data-site],[data-wf]')
    if(!mark)return
    if(mark.dataset.site)state.site=+mark.dataset.site
    if(mark.dataset.wf)state.index=+mark.dataset.wf
    draw()
  }
  draw()
}
