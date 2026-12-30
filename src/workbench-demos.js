import {partArt} from './part-art.js'
import {analysisRows,exampleLoop,insideLoop,renameRows} from './workbench.js'

export const workbenchDemos={
  renamePreview:`<div class="pb-workbench pb-rename">
    <div class="pb-replace">
      <label>찾을 글자<input type="text" maxlength="32" value="RAW" autocomplete="off"></label>
      <label>바꿀 글자<input type="text" maxlength="32" value="THK" autocomplete="off"></label>
    </div>
    <table aria-label="예시 파일명 비교"><thead><tr><th>원래 이름</th><th>바뀔 이름</th><th>상태</th></tr></thead><tbody></tbody></table>
    <div class="pb-tools"><output aria-live="polite"></output><button data-conflict>중복 예시</button><button data-original>초기화</button></div>
    <small>확장자를 제외한 문자열만 바꿔 봅니다. 실제 파일에는 접근하지 않아요.</small>
  </div>`,
  pinColumn:`<div class="pb-workbench pb-pinning">
    <div class="pb-tools"><label>LOT / WF<select aria-label="LOT와 WF 열 위치">
      <option value="left">왼쪽 고정</option><option value="right">오른쪽 고정</option><option value="none">고정 해제</option>
    </select></label><button data-scroll="-1" aria-label="표 왼쪽으로">←</button><button data-scroll="1" aria-label="표 오른쪽으로">→</button></div>
    <div class="pb-sheet" tabindex="0" role="region" aria-label="합성 계측 기록 가로 스크롤"><table aria-label="웨이퍼 계측 예시"></table></div>
    <small>화살표 버튼으로 옆 열을 보세요. 표에 초점을 두고 방향키를 눌러도 돼요.</small>
  </div>`,
  lasso:`<div class="pb-workbench pb-lasso">
    <span>아래 그래프에서 점을 둘러 보세요. 선을 놓으면 양 끝이 이어집니다.</span>
    <div data-lasso aria-hidden="true"></div>
    <div class="pb-tools"><output aria-live="polite"></output><button data-loop>예시 선택</button><button data-unselect>선택 해제</button></div>
    <div data-selection></div>
    <details><summary>목록에서 직접 선택</summary>
      <div class="pb-wafers">${analysisRows.map(p=>`<label><input type="checkbox" value="${p.key}">${p.label}<span>${p.pressure.toFixed(2)} mTorr</span><span>${p.thk.toFixed(2)} nm</span></label>`).join('')}</div>
    </details>
    <small>합성 예시 · 가로축은 압력, 세로축은 평균 막 두께입니다.</small>
  </div>`
}

function renameDemo(root){
  const [search,replacement]=root.querySelectorAll('input')
  const body=root.querySelector('tbody')
  function render(){
    const rows=renameRows(search.value,replacement.value)
    body.replaceChildren()
    let errors=0,changes=0
    for(const {before,after,issue} of rows){
      const row=body.insertRow()
      const changed=before!==after
      if(issue)errors++
      else if(changed)changes++
      row.dataset.status=issue?'error':changed?'changed':'same'
      for(const text of [before,after,issue||(changed?'변경':'유지')])row.insertCell().textContent=text
    }
    root.querySelector('output').value=errors?'확인 필요 '+errors+'건':'변경 예정 '+changes+'건'
  }
  function preset(value){
    search.value='RAW'
    replacement.value=value
    render()
  }
  root.oninput=render
  root.querySelector('[data-conflict]').onclick=()=>preset('REF')
  root.querySelector('[data-original]').onclick=()=>preset('THK')
  render()
}

function pinDemo(root){
  const position=root.querySelector('select'),sheet=root.querySelector('.pb-sheet')
  const table=sheet.querySelector('table')
  const [left,right]=root.querySelectorAll('[data-scroll]')
  const header=table.createTHead().insertRow(),body=table.createTBody()
  for(const label of ['LOT / WF','RUN','챔버','압력 (mTorr)','유량 (sccm)','RF (W)','THK (nm)']){
    const cell=document.createElement('th')
    cell.scope='col'
    cell.textContent=label
    header.append(cell)
  }
  for(const p of analysisRows.slice(0,4)){
    const row=body.insertRow()
    for(const text of [p.label,p.run,p.chamber,p.pressure.toFixed(2),p.flow.toFixed(1),p.power.toFixed(1),p.thk.toFixed(2)])row.insertCell().textContent=text
  }
  const labels=Array.from(table.rows,r=>r.cells[0])
  function update(){
    left.disabled=sheet.scrollLeft<=1
    right.disabled=sheet.scrollLeft+sheet.clientWidth>=sheet.scrollWidth-1
  }
  function pin(){
    table.dataset.pin=position.value
    for(const cell of labels){
      cell.className=position.value==='none'?'':'pb-pinned'
      if(position.value==='right')cell.parentNode.append(cell)
      else cell.parentNode.prepend(cell)
    }
    update()
  }
  for(const b of [left,right])b.onclick=()=>{sheet.scrollLeft+=Number(b.dataset.scroll)*Math.max(64,sheet.clientWidth-120)}
  sheet.onscroll=update
  position.onchange=pin
  pin()
}

function lassoDemo(root){
  const chart=root.querySelector('[data-lasso]'),boxes=root.querySelectorAll('input')
  const selection=root.querySelector('[data-selection]')
  let loop,ids,drag
  function render(){
    chart.innerHTML=partArt('lasso','',true,{loop,ids},root.closest('.part-browser').dataset.look)
    root.querySelector('output').value='선택 '+ids.size+' / '+analysisRows.length+'개'
    selection.replaceChildren(...analysisRows.filter(p=>ids.has(p.key)).map(p=>{
      const name=document.createElement('span')
      name.textContent=p.label
      return name
    }))
    if(!ids.size)selection.textContent='선택한 웨이퍼가 없어요.'
    for(const box of boxes)box.checked=ids.has(Number(box.value))
  }
  function choose(points){
    loop=points
    ids=new Set(analysisRows.filter(p=>insideLoop(p,loop)).map(p=>p.key))
    render()
  }
  root.querySelector('[data-unselect]').onclick=()=>choose([])
  root.querySelector('[data-loop]').onclick=()=>choose(exampleLoop)
  root.onchange=()=>{
    loop=[]
    ids=new Set([...boxes].filter(b=>b.checked).map(b=>Number(b.value)))
    render()
  }
  root.closest('.pb-demo').addEventListener('stylechange',render)
  function extend(e){
    const {x,y}=new DOMPoint(e.clientX,e.clientY).matrixTransform(drag.inverse)
    const last=drag.points.at(-1)
    if(!last||Math.hypot(x-last[0],y-last[1])>=.8)drag.points.push([x,y])
  }
  chart.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||drag)return
    chart.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,inverse:chart.firstElementChild.getScreenCTM().inverse(),points:[]}
    extend(e)
  }
  chart.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return
    extend(e)
    let trace=chart.querySelector('polyline')
    if(!trace){
      trace=document.createElementNS('http://www.w3.org/2000/svg','polyline')
      trace.setAttribute('fill','none')
      trace.setAttribute('stroke','#e67917')
      trace.setAttribute('stroke-width','1.4')
      chart.firstElementChild.append(trace)
      chart.querySelector('polygon')?.remove()
    }
    trace.setAttribute('points',drag.points.join(' '))
  }
  chart.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return
    extend(e)
    const points=drag.points
    drag=undefined
    if(points.length>=3)choose(points)
    else render()
  }
  chart.onlostpointercapture=e=>{
    if(drag?.id===e.pointerId){drag=undefined;render()}
  }
  choose(exampleLoop)
}
export const mountWorkbench={renamePreview:renameDemo,pinColumn:pinDemo,lasso:lassoDemo}
