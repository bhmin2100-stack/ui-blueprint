import {partArt} from './part-art.js'
import {analysisRows,exampleLoop,insideLoop,renameRows,assignedKeys,readShortcut,defaultFilters,taskMatches,sampleTasks} from './workbench.js'
import {methods,projectionFields,projectionValues,updateProjection} from './projection.js'

const filterOptions=index=>'<option value="">전체</option>'+[...new Set(sampleTasks.map(row=>row[index]))].map(v=>`<option>${v}</option>`).join('')

export const workbenchDemos={
  zProjection:`<div class="pb-workbench pb-projection">
    <div class="pb-fields">
      ${projectionFields.map(([key,label,options])=>`<label>${label}<select data-setting="${key}">${options.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>`).join('')}
    </div>
    <div class="pb-tools"><output aria-live="polite"></output><button data-full-stack>전체 범위</button></div>
    <small>합성 검사 이미지입니다. 왼쪽은 시작 단면, 오른쪽은 같은 위치의 밝기를 합친 결과예요.</small>
  </div>`,
  shortcutEditor:`<div class="pb-workbench pb-shortcuts">
    <div class="pb-tools"><strong>측정 시작</strong><span data-assigned></span></div>
    <div class="pb-tools"><button data-listen aria-pressed="false">키 입력</button>
      <select aria-label="단축키 예시"><option>Ctrl+Shift+M</option><option>Ctrl+M</option><option>Ctrl+F</option><option>Ctrl+S</option></select>
    </div>
    <output aria-live="polite"></output>
    <div class="pb-tools"><button data-default-keys>기본값 복구</button><button data-apply-keys class="pb-action">예시 적용</button></div>
    <small>‘키 입력’을 누른 뒤 Ctrl과 영문자를 함께 누르세요. Shift도 쓸 수 있어요. Esc로 취소합니다. 실제 단축키는 바뀌지 않아요.</small>
  </div>`,
  savedFilters:`<div class="pb-workbench pb-favorites">
    <div class="pb-tools"><label>저장한 조건<select data-sets></select></label><button data-restore-set>다시 적용</button></div>
    <div class="pb-fields">
      <label>담당팀<select>${filterOptions(3)}</select></label>
      <label>상태<select>${filterOptions(1)}</select></label>
    </div>
    <output aria-live="polite"></output>
    <div data-matches></div>
    <div class="pb-save-row"><input type="text" aria-label="새 조건 이름" placeholder="새 조건 이름" maxlength="20" autocomplete="off"><button data-save-set>새로 저장</button></div>
    <small>저장한 조건은 이 예시를 닫을 때까지만 남아요.</small>
  </div>`,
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

function projectionDemo(root,updateSettings){
  const controls=root.querySelectorAll('select')
  const diagram=root.closest('dialog').querySelector('.pb-big')
  let state={method:0}
  function render(){
    for(const el of controls)el.value=state[el.dataset.setting]
    const {start,end,method}=projectionValues(state)
    diagram.innerHTML=partArt('zProjection','',true,state,root.closest('.part-browser').dataset.look)
    root.querySelector('output').value=`Z${start}–Z${end} · ${end-start+1}장 · ${methods[method]} 밝기`
    updateSettings(state)
  }
  function reset(){
    state={first:0,last:controls[1].options.length-1,method:state.method}
    render()
  }
  root.onchange=e=>{
    state=updateProjection(state,e.target.dataset.setting,Number(e.target.value))
    render()
  }
  root.querySelector('[data-full-stack]').onclick=reset
  root.closest('.pb-demo').addEventListener('stylechange',render)
  reset()
}

function shortcutDemo(root){
  const current=root.querySelector('[data-assigned]'),record=root.querySelector('[data-listen]')
  const choices=root.querySelector('select'),apply=root.querySelector('[data-apply-keys]')
  const output=root.querySelector('output'),original='Ctrl+M'
  let listening=false
  current.textContent=original
  function render(message){
    const conflict=assignedKeys[choices.value]
    const same=current.textContent===choices.value
    record.textContent=listening?'입력 취소':'키 입력'
    record.setAttribute('aria-pressed',listening)
    apply.disabled=listening||!!conflict||same
    output.classList.toggle('pb-invalid',!listening&&!!conflict)
    output.value=message||(listening?'키 조합을 눌러 주세요.':conflict?'‘'+conflict+'’ 명령이 사용 중이에요.':same?'현재 단축키입니다.':'사용 가능한 조합이에요.')
  }
  function cancel(){
    listening=false
    render()
  }
  record.onclick=()=>{
    listening=!listening
    render()
  }
  record.onblur=cancel
  record.onkeydown=e=>{
    if(!listening||e.key==='Tab'||e.isComposing)return
    e.preventDefault()
    if(e.repeat||['Shift','Control','Alt','Meta'].includes(e.key))return
    if(['Escape','Enter',' '].includes(e.key))return cancel()
    const shortcut=readShortcut(e)
    if(!shortcut)return render('Ctrl과 영문자를 함께 누르세요.')
    if(!Array.from(choices.options).some(o=>o.value===shortcut))choices.add(new Option(shortcut))
    choices.value=shortcut
    cancel()
  }
  choices.onchange=cancel
  apply.onclick=()=>{
    current.textContent=choices.value
    render('예시에 적용했어요.')
  }
  root.querySelector('[data-default-keys]').onclick=()=>{
    choices.value=current.textContent=original
    render('기본값으로 돌아갔어요.')
  }
  render()
}

function savedFiltersDemo(root){
  const [sets,team,status]=root.querySelectorAll('select')
  const output=root.querySelector('output'),name=root.querySelector('input')
  const filters=[...defaultFilters]
  for(const filter of filters)sets.add(new Option(filter.name))
  const draft=()=>({team:team.value,status:status.value})
  function render(message){
    const filter=filters[sets.selectedIndex]
    const changed=filter.team!==team.value||filter.status!==status.value
    const rows=taskMatches(draft())
    output.value=(message||(changed?'저장 안 됨 · ':''))+'검색 결과 '+rows.length+'건'
    root.querySelector('[data-matches]').textContent=rows.map(row=>row[0]).join(' · ')||'팀 또는 상태를 바꿔 보세요.'
    name.removeAttribute('aria-invalid')
    output.classList.remove('pb-invalid')
  }
  function load(){
    const filter=filters[sets.selectedIndex]
    team.value=filter.team
    status.value=filter.status
    render()
  }
  function save(){
    const value=name.value.trim().normalize()
    if(!value||filters.some(f=>f.name.toLowerCase()===value.toLowerCase())){
      output.value=value?'이미 쓰는 이름이에요. 다른 이름을 입력하세요.':'조건 이름을 입력하세요.'
      output.classList.add('pb-invalid')
      name.setAttribute('aria-invalid','true')
      name.focus()
      return
    }
    filters.push({name:value,...draft()})
    sets.add(new Option(value))
    sets.selectedIndex=filters.length-1
    name.value=''
    render('저장 완료 · ')
  }
  sets.onchange=load
  team.onchange=status.onchange=name.oninput=()=>render()
  name.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)save()}
  root.querySelector('[data-save-set]').onclick=save
  root.querySelector('[data-restore-set]').onclick=load
  sets.selectedIndex=1
  load()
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
export const mountWorkbench={
  renamePreview:renameDemo,pinColumn:pinDemo,lasso:lassoDemo,
  zProjection:projectionDemo,shortcutEditor:shortcutDemo,savedFilters:savedFiltersDemo
}
