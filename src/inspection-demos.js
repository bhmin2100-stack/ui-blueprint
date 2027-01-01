import {partArt} from './part-art.js'
import {inspectionFields,paretoData,rangeSummary,siteLabels,wafers,readings,cellLabels} from './inspection.js'

const fields=inspectionFields.pareto.map(([key,label,choices])=>
  `<label>${label}<select data-setting="${key}">${choices.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>`).join('')
const cellButton=i=>`<td><button data-cell="${i}" aria-label="${cellLabels[i]} ${readings[i]===null?'빈칸':readings[i].toFixed(1)+' nm'}">${readings[i]?.toFixed(1)??'—'}</button></td>`
export const inspectionDemos={
  pareto:`<div class="pb-workbench pb-inspect pb-pareto">
    <div class="pb-fields">${fields}</div>
    <output aria-live="polite"></output>
    <table aria-label="유형별 집계와 누적 비율">
      <thead><tr><th>불량 유형</th><th data-unit></th><th>누적 비율</th></tr></thead><tbody></tbody>
    </table>
    <small>합성 예시입니다. 기준에 처음 도달한 행에 표시가 붙어요. 발생 빈도만으로 원인을 판단할 수는 없어요.</small>
  </div>`,
  rangeStats:`<div class="pb-workbench pb-inspect pb-stats">
    <div class="pb-tools"><strong>THK 측정값 (nm)</strong><button data-all-cells>전체 선택</button></div>
    <table aria-label="측정 위치별 웨이퍼 두께 예시">
      <thead><tr><th>WF</th>${siteLabels.map(s=>`<th>${s}</th>`).join('')}</tr></thead>
      <tbody>${wafers.map((wf,r)=>`<tr><th scope="row">${wf}</th>${siteLabels.map((_,c)=>cellButton(r*siteLabels.length+c)).join('')}</tr>`).join('')}</tbody>
    </table>
    <output aria-live="polite"></output>
    <small>숫자를 드래그하거나 Shift를 누른 채 방향키로 범위를 늘리세요. ‘—’는 측정값이 없는 칸이에요.</small>
  </div>`,
  tearOff:`<div class="pb-workbench pb-inspect pb-tear">
    <span>‘메모’ 탭을 다른 창으로 끌거나 아래 버튼을 누르세요.</span>
    <div class="pb-desktops">
      <div class="pb-window" data-home>
        <div class="pb-tab-strip"><button data-measurements>측정값</button></div>
        <div data-readings>${wafers.map((wf,i)=>`<div>${wf} <b>${readings[i*3].toFixed(1)} nm</b></div>`).join('')}</div>
      </div>
      <div class="pb-window" data-away>
        <div class="pb-tab-strip"><button data-notetab><span aria-hidden="true">⠿</span>메모</button></div>
        <textarea aria-label="예시 메모" maxlength="80">W02 다시 확인</textarea>
        <span data-drop-note>새 창 위치</span>
      </div>
    </div>
    <div class="pb-tools"><output aria-live="polite"></output><button data-move-tab></button></div>
    <small>이 예시 안에서만 창이 나뉩니다. 메모는 옮겨도 유지되고 예시를 닫으면 사라져요.</small>
  </div>`
}

function mountPareto(root,state,draw){
  const controls=root.querySelectorAll('select')
  for(const el of controls)el.value=state[el.dataset.setting]
  function refresh(){
    const {rows,unit,count,total,covered}=paretoData(state)
    root.querySelector('output').value=`상위 ${count}개 · ${covered.running} / ${total}${unit} · 누적 ${covered.percent.toFixed(1)}%`
    root.querySelector('[data-unit]').textContent=state.metric?'정지 시간 (분)':'발생 (건)'
    root.querySelector('tbody').innerHTML=rows.map(row=>
      `<tr${row===covered?' class="pb-cutoff"':''}><th scope="row">${row.label}${row===covered?' <span>도달</span>':''}</th><td>${row.amount}</td><td>${row.percent.toFixed(1)}%</td></tr>`).join('')
    draw()
  }
  root.onchange=e=>{
    state[e.target.dataset.setting]=+e.target.value
    refresh()
  }
  refresh()
}

function mountStats(root,state,draw){
  const cells=Array.from(root.querySelectorAll('[data-cell]'))
  const width=siteLabels.length
  function select(i,extend,focus=true){
    if(!extend)state.anchor=i
    state.end=i
    const {indices,count,missing,avg,min,max}=rangeSummary(state)
    cells.forEach((b,index)=>{
      b.tabIndex=index===i?0:-1
      b.setAttribute('aria-pressed',indices.includes(index))
    })
    if(focus)cells[i].focus({preventScroll:true})
    root.querySelector('output').value=`유효 ${count}개 · 빈칸 ${missing}개 · ${count?`평균 ${avg} · 최소 ${min} · 최대 ${max} nm`:'측정값 없음'}`
    draw()
  }
  for(const [i,b] of cells.entries()){
    b.onkeydown=e=>{
      const dx=({ArrowRight:1,ArrowLeft:-1})[e.key]||0
      const dy=({ArrowDown:1,ArrowUp:-1})[e.key]||0
      if(!dx&&!dy)return
      e.preventDefault()
      const next=i+dx+dy*width
      if(next<0||next>=cells.length||i%width+dx<0||i%width+dx>=width)return
      select(next,e.shiftKey)
    }
    b.onclick=e=>{if(e.detail===0)select(i,e.shiftKey)}
    b.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      b.setPointerCapture(e.pointerId)
      select(i,e.shiftKey)
    }
    b.onpointermove=b.onpointerup=e=>{
      if(!b.hasPointerCapture(e.pointerId))return
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]')
      if(target&&root.contains(target)&&+target.dataset.cell!==state.end)select(+target.dataset.cell,true)
    }
  }
  root.querySelector('[data-all-cells]').onclick=()=>{state.anchor=0;select(cells.length-1,true,false)}
  select(state.end,true,false)
}

function mountTearOff(root,state,draw){
  const home=root.querySelector('[data-home]'),away=root.querySelector('[data-away]')
  const tab=root.querySelector('[data-notetab]'),measure=root.querySelector('[data-measurements]')
  const note=root.querySelector('textarea'),action=root.querySelector('[data-move-tab]')
  const destination=()=>state.detached?home:away
  function activate(memo){
    measure.setAttribute('aria-pressed',!!state.detached||!memo)
    tab.setAttribute('aria-pressed',memo)
    root.querySelector('[data-readings]').hidden=!state.detached&&memo
    note.hidden=!memo
  }
  function arrange(){
    const host=state.detached?away:home
    host.querySelector('.pb-tab-strip').append(tab)
    host.append(note)
    away.classList.toggle('pb-vacant',!state.detached)
    root.querySelector('[data-drop-note]').hidden=!!state.detached
    action.textContent=state.detached?'다시 합치기':'탭 분리'
    root.querySelector('output').value=state.detached?'별도 창에서 보는 중':'원래 창에 합쳐짐'
    activate(true)
    draw()
  }
  function move(){
    state.detached=1-state.detached
    arrange()
  }
  measure.onclick=()=>activate(!!state.detached)
  tab.onclick=()=>activate(true)
  action.onclick=move
  let drag
  const overTarget=e=>{
    const r=destination().getBoundingClientRect()
    return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom
  }
  function clear(){
    drag=undefined
    tab.style.transform=''
    tab.classList.remove('pb-moving')
    for(const win of [home,away])win.classList.remove('pb-over')
  }
  tab.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary)return
    tab.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  }
  tab.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    tab.classList.add('pb-moving')
    tab.style.transform=`translate(${e.clientX-drag.x}px,${e.clientY-drag.y}px)`
    destination().classList.toggle('pb-over',overTarget(e))
  }
  tab.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    const drop=overTarget(e)
    clear()
    if(drop){move();tab.focus({preventScroll:true})}
  }
  tab.onlostpointercapture=tab.onpointercancel=clear
  tab.onkeydown=e=>{if(drag&&e.key==='Escape'){e.preventDefault();clear()}}
  arrange()
}

const mountInspection={pareto:mountPareto,rangeStats:mountStats,tearOff:mountTearOff}
export function mountInspectionDemo(root,id,updateSettings){
  const state=Object.fromEntries(inspectionFields[id].map(([key,,,initial])=>[key,initial]))
  const diagram=root.closest('dialog').querySelector('.pb-big')
  function draw(){
    diagram.innerHTML=partArt(id,'',true,state,root.closest('.part-browser').dataset.look)
    updateSettings({...state})
  }
  root.closest('.pb-demo').addEventListener('stylechange',draw)
  mountInspection[id](root,state,draw)
}
