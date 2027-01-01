import {partArt,maskCount,windowLayouts,profileRow} from './part-art.js'
import {workbenchDemos,mountWorkbench} from './workbench-demos.js'
import {sampleTasks} from './workbench.js'
import {inspectionDemos,mountInspectionDemo} from './inspection-demos.js'
const look=el=>el.closest('.part-browser')?.dataset.look

const zoneStyle=([,x,y,w,h])=>`grid-area:${y+1}/${x+1}/span ${h}/span ${w}`

export const extraDemos={
  ...inspectionDemos,
  ...workbenchDemos,
  snapLayouts:`<div class="pb-snap-layouts">
    <span>작업 창을 놓을 칸을 고르세요.</span>
    <div class="pb-layout-options">${windowLayouts.map(({name,zones},i)=>
      `<div class="pb-zones" role="group" aria-label="${name}">${zones.map((zone,j)=>
        `<button data-layout="${i}" data-zone="${j}" style="${zoneStyle(zone)}" aria-pressed="false" aria-label="${name} · ${zone[0]}" title="${name} · ${zone[0]}"></button>`
      ).join('')}</div>`).join('')}</div>
    <div class="pb-zones pb-desktop" aria-hidden="true"></div>
    <div><output aria-live="polite"></output><button data-restore>원래 크기</button></div>
  </div>`,
  ruleBuilder:`<div class="pb-builder">
    <div class="pb-builder-tools"><select aria-label="조건 연결 방식"><option value="and">모두 일치</option><option value="or">하나라도 일치</option></select>
      <button data-add-rule>＋ 조건 추가</button></div>
    <div class="pb-rules"></div>
    <output aria-live="polite"></output>
    <table aria-label="조건에 맞는 예시 작업"><thead><tr><th>작업</th><th>상태</th><th>우선순위</th><th>담당팀</th></tr></thead><tbody></tbody></table>
  </div>`,
  lineProfile:`<div class="pb-profile">
    <span>사진을 끌어 가로선을 옮기거나 그래프를 짚어 보세요.</span>
    <div data-profile aria-hidden="true"></div>
    <label>가로선 Y<input type="range" min="0" max="14" value="5"><span></span></label>
    <label>거리 X<input type="range" min="0" max="17" value="5"><span></span></label>
    <output aria-live="polite"></output>
  </div>`,
  jumpList:`<div class="pb-jump">
    <div id="pb-destinations" hidden></div>
    <button data-taskbar aria-expanded="false" aria-controls="pb-destinations">작업 표시줄 · 예시 앱</button>
    <output aria-live="polite">버튼을 우클릭하거나 눌러 보세요.</output>
  </div>`,
  errorSummary:`<div class="pb-validation">
    <div data-summary tabindex="-1"></div>
    <label>이름<input type="text" maxlength="30" aria-describedby="pb-name-note" required></label>
    <small id="pb-name-note">이름을 입력하세요</small>
    <label>수량<input type="number" min="1" step="1" value="0" aria-describedby="pb-count-note" required></label>
    <small id="pb-count-note">수량은 1 이상의 정수로 써 주세요</small>
    <div><button data-validate class="pb-action">다시 검사</button> <button data-restart>초기화</button></div>
  </div>`,
  threshold:`<div class="pb-mask">
    <div data-image aria-hidden="true"></div>
    <label>최소<input type="range" min="0" max="255" value="128" aria-label="최소 밝기"><span></span></label>
    <label>최대<input type="range" min="0" max="255" value="255" aria-label="최대 밝기"><span></span></label>
    <label><input type="checkbox" checked>선택 영역 덧칠</label>
    <output aria-live="polite"></output>
  </div>`,
  keyTips:'<button data-keytips aria-pressed="true">키 안내 숨기기</button><output aria-live="polite">F · E · V · H 중 하나를 누르세요.</output>',
  transfer:`<div class="pb-transfer">
    <label>사용 가능<select multiple size="4"><option selected>담당자</option><option>우선순위</option><option>수정일</option></select></label>
    <div><button data-move="1" aria-label="선택한 항목 추가">→</button><button data-move="0" aria-label="선택한 항목 빼기">←</button></div>
    <label>선택됨<select multiple size="4"><option>작업명</option><option>상태</option></select></label>
    </div><output aria-live="polite"></output>`,
  brush:`<div class="pb-brush-row"><div class="pb-brush"></div></div>
    <label>시작(초)<input type="number" min="0" max="99" value="25"></label>
    <label>끝(초)<input type="number" min="1" max="100" value="65"></label>
    <button data-clear>전체 구간</button>`
}

function layoutDemo(root){
  const desktop=root.querySelector('.pb-desktop'),restore=root.querySelector('[data-restore]')
  const buttons=root.querySelectorAll('[data-zone]')
  function choose(target){
    const layout=target&&Number(target.dataset.layout),zone=target?Number(target.dataset.zone):0
    const item=windowLayouts[layout]
    const areas=item?.zones??[['전체',0,0,6,2]]
    desktop.innerHTML=areas.map((area,i)=>`<div style="${zoneStyle(area)}">${i===zone?'작업 창':''}</div>`).join('')
    root.querySelector('output').value=item?item.name+' · '+areas[zone][0]:'전체 화면'
    for(const b of buttons)b.setAttribute('aria-pressed',b===target)
    root.closest('dialog').querySelector('.pb-big').innerHTML=partArt('snapLayouts','',true,{layout,zone},look(root))
    restore.disabled=!target
  }
  for(const b of buttons)b.onclick=()=>choose(b)
  restore.onclick=()=>{
    const previous=root.querySelector('[aria-pressed=true]')
    choose(null)
    previous?.focus()
  }
  choose(root.querySelector('[data-layout="2"][data-zone="1"]'))
}

const fields=['상태','우선순위','담당팀']
const choices=fields.map((_,i)=>[...new Set(sampleTasks.map(row=>row[i+1]))])
function builderDemo(root){
  const rules=root.querySelector('.pb-rules'),join=root.querySelector('select'),add=root.querySelector('[data-add-rule]')
  const setOptions=(select,values)=>select.replaceChildren(...values.map(value=>new Option(value,value)))
  function refresh(){
    const conditions=Array.from(rules.children,(el,i)=>{
      const [field,op,value]=el.querySelectorAll('select')
      el.setAttribute('aria-label','조건 '+(i+1))
      el.querySelector('button').setAttribute('aria-label','조건 '+(i+1)+' 삭제')
      return row=>(row[field.selectedIndex+1]===value.value)===(op.value==='같음')
    })
    const matches=sampleTasks.filter(row=>!conditions.length||(join.value==='and'?
      conditions.every(test=>test(row)):conditions.some(test=>test(row))))
    join.disabled=conditions.length<2
    add.disabled=conditions.length>=fields.length
    root.querySelector('output').value=(conditions.length?'검색 결과 ':'전체 ')+matches.length+'건'
    root.querySelector('tbody').innerHTML=matches.map(row=>'<tr>'+row.map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('')||
      '<tr><td colspan="4">조건을 바꾸거나 삭제해 보세요.</td></tr>'
  }
  function addRule(index){
    const el=document.createElement('div')
    el.setAttribute('role','group')
    el.innerHTML='<select aria-label="항목"></select><select aria-label="비교"></select><select aria-label="값"></select><button>×</button>'
    const [field,op,value]=el.querySelectorAll('select')
    setOptions(field,fields)
    field.selectedIndex=index
    setOptions(op,['같음','다름'])
    const changeField=()=>setOptions(value,choices[field.selectedIndex])
    changeField()
    field.onchange=changeField
    el.querySelector('button').onclick=()=>{
      const next=el.nextElementSibling||el.previousElementSibling
      el.remove()
      refresh()
      const focusTarget=next?.querySelector('select')||add
      focusTarget.focus()
    }
    rules.append(el)
    return field
  }
  add.onclick=()=>{
    const used=Array.from(rules.children,el=>el.querySelector('select').selectedIndex)
    const field=addRule(fields.findIndex((_,i)=>!used.includes(i)))
    refresh()
    field.focus()
  }
  addRule(0)
  addRule(1)
  root.onchange=refresh
  refresh()
}

function profileDemo(root){
  const [row,column]=root.querySelectorAll('input'),chart=root.querySelector('[data-profile]')
  function paint(){
    const x=column.valueAsNumber,y=row.valueAsNumber
    const image=partArt('lineProfile','',true,{x,y},look(root))
    chart.innerHTML=image
    root.closest('dialog').querySelector('.pb-big').innerHTML=image
    for(const input of [row,column])input.nextElementSibling.textContent=input.value+' px'
    root.querySelector('output').value='밝기 '+profileRow(y)[x]+' / 255'
  }
  let onImage
  function point(e){
    const r=chart.getBoundingClientRect()
    const x=(e.clientX-r.left)*216/r.width,y=(e.clientY-r.top)*112/r.height
    if(e.type==='pointerdown')onImage=x<109
    if(onImage)row.value=Math.floor((y-18)/5)
    column.value=onImage?Math.floor((x-5)/5):Math.round((x-123)/5)
    paint()
  }
  chart.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return
    chart.setPointerCapture(e.pointerId)
    point(e)
  }
  chart.onpointermove=e=>{if(chart.hasPointerCapture(e.pointerId))point(e)}
  root.oninput=paint
  paint()
}

function jumpDemo(root){
  const trigger=root.querySelector('[data-taskbar]'),list=root.querySelector('#pb-destinations')
  const names=['월간 점검','측정 결과','검사 일지']
  const pinned=new Set([0])
  let recent=[1,2,0]
  const status=root.querySelector('output')
  function render(){
    const group=(label,ids)=>ids.length?'<strong>'+label+'</strong>'+ids.map(i=>{
      const action=pinned.has(i)?'고정 해제':'고정'
      return `<div><button data-doc="${i}">${names[i]}</button><button data-pin="${i}" aria-label="${names[i]} ${action}">${action}</button></div>`
    }).join(''):''
    list.innerHTML=group('고정됨',[...pinned])+group('최근 사용',recent.filter(i=>!pinned.has(i)))
  }
  function toggle(open){
    list.hidden=!open
    trigger.setAttribute('aria-expanded',open)
    if(open){
      render()
      status.value='파일을 열거나 목록에 고정해 보세요.'
      list.querySelector('button').focus()
    }else trigger.focus()
  }
  trigger.onclick=()=>toggle(list.hidden)
  trigger.oncontextmenu=e=>{e.preventDefault();toggle(true)}
  list.onclick=e=>{
    const d=e.target.dataset
    if('pin' in d){
      const i=Number(d.pin)
      if(pinned.has(i))pinned.delete(i)
      else pinned.add(i)
      render()
      list.querySelector('[data-pin="'+i+'"]').focus()
      status.value=names[i]+(pinned.has(i)?' 고정됨':' 고정 해제됨')
    }
    if('doc' in d){
      const i=Number(d.doc)
      recent=[i,...recent.filter(j=>j!==i)]
      status.value=names[i]+' 열림 · 예시'
      toggle(false)
    }
  }
  root.onkeydown=e=>{
    if(e.key==='Escape'&&!list.hidden){
      e.preventDefault()
      e.stopPropagation()
      toggle(false)
    }
  }
}

function summaryDemo(root){
  const summary=root.querySelector('[data-summary]')
  const inputs=[...root.querySelectorAll('input')],hints=root.querySelectorAll('small')
  function check(focus){
    const errors=[]
    inputs.forEach((field,i)=>{
      const ok=field.value.trim()!==''&&field.validity.valid
      field.setAttribute('aria-invalid',!ok)
      hints[i].hidden=ok
      if(!ok)errors.push(i)
    })
    summary.classList.toggle('pb-valid',!errors.length)
    summary.textContent=errors.length?'수정할 항목 '+errors.length+'개':'모두 올바르게 입력했어요.'
    for(const i of errors){
      const link=document.createElement('button')
      link.textContent=hints[i].textContent
      link.onclick=()=>inputs[i].focus()
      summary.append(link)
    }
    if(focus)summary.focus()
  }
  root.querySelector('[data-validate]').onclick=()=>check(true)
  root.querySelector('[data-restart]').onclick=()=>{
    for(const input of inputs)input.value=input.defaultValue
    check(true)
  }
  root.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing&&inputs.includes(e.target)){e.preventDefault();check(true)}
  }
  check(false)
}

function maskDemo(root){
  const [lower,upper,show]=root.querySelectorAll('input')
  function update(event){
    if(lower.valueAsNumber>upper.valueAsNumber){
      if(event.target===lower)lower.value=upper.value
      else upper.value=lower.value
    }
    const min=lower.valueAsNumber,max=upper.valueAsNumber
    lower.nextElementSibling.textContent=min
    upper.nextElementSibling.textContent=max
    const image=partArt('threshold','',true,{min,max,overlay:show.checked},look(root))
    root.querySelector('[data-image]').innerHTML=image
    root.closest('dialog').querySelector('.pb-big').innerHTML=image
    root.querySelector('output').value='선택 '+maskCount(min,max)+' / '+maskCount(0,255)+' px'
  }
  root.oninput=update
  update()
}

export function mountExtra(el,id,updateSettings){
  if(Object.hasOwn(inspectionDemos,id))return mountInspectionDemo(el.querySelector('.pb-inspect'),id,updateSettings)
  if(Object.hasOwn(mountWorkbench,id))return mountWorkbench[id](el.querySelector('.pb-workbench'),updateSettings)
  if(id==='snapLayouts')return layoutDemo(el.querySelector('.pb-snap-layouts'))
  if(id==='ruleBuilder')return builderDemo(el.querySelector('.pb-builder'))
  if(id==='lineProfile')return profileDemo(el.querySelector('.pb-profile'))
  if(id==='jumpList')return jumpDemo(el.querySelector('.pb-jump'))
  if(id==='errorSummary')return summaryDemo(el.querySelector('.pb-validation'))
  if(id==='threshold')return maskDemo(el.querySelector('.pb-mask'))
  const out=el.querySelector('output')
  if(id==='keyTips'){
    const toggle=el.querySelector('button')
    const draw=(show,message)=>{
      toggle.setAttribute('aria-pressed',show)
      toggle.textContent=show?'키 안내 숨기기':'키 안내 보기'
      el.closest('dialog').querySelector('.pb-big').innerHTML=partArt(id,'',true,show,look(el))
      out.value=message||(show?'F · E · V · H 중 하나를 누르세요.':'키 안내를 다시 켜 보세요.')
    }
    toggle.onclick=()=>draw(toggle.getAttribute('aria-pressed')!=='true')
    toggle.onkeydown=e=>{
      if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return
      const label={f:'파일',e:'편집',v:'보기',h:'도움말'}[e.key.toLowerCase()]
      if(label&&toggle.getAttribute('aria-pressed')==='true'){
        e.preventDefault()
        draw(false,label+' 메뉴를 선택했어요.')
      }
    }
    toggle.focus({preventScroll:true})
  }
  if(id==='transfer'){
    const lists=el.querySelectorAll('select')
    const buttons=el.querySelectorAll('button')
    function update(){
      out.value='선택됨 '+lists[1].length+'개'
      for(const b of buttons)b.disabled=!lists[1-b.dataset.move].selectedOptions.length
    }
    for(const b of buttons)b.onclick=()=>{
      const to=lists[b.dataset.move],from=lists[1-b.dataset.move]
      to.selectedIndex=-1
      for(const option of [...from.selectedOptions]){to.add(option);option.selected=true}
      update()
      to.focus({preventScroll:true})
    }
    el.onchange=update
    update()
  }
  if(id==='brush'){
    const chart=el.querySelector('.pb-brush')
    const [start,end]=el.querySelectorAll('input')
    const draw=(a,b)=>{
      start.value=a;end.value=b
      start.max=b-1;end.min=a+1
      chart.innerHTML=partArt(id,'',true,[a,b])
    }
    const seconds=e=>Math.max(0,Math.min(100,Math.round(((e.clientX-chart.getBoundingClientRect().left)/chart.getBoundingClientRect().width*216-18)/1.8)))
    let anchor
    chart.onpointerdown=e=>{
      if(e.button!==0||!e.isPrimary)return
      chart.setPointerCapture(e.pointerId)
      anchor=seconds(e)
    }
    chart.onpointermove=e=>{
      if(!chart.hasPointerCapture(e.pointerId))return
      const point=seconds(e)
      if(point!==anchor)draw(Math.min(anchor,point),Math.max(anchor,point))
    }
    el.onchange=e=>{
      const a=Math.round(Number(start.value)),b=Math.round(Number(end.value))
      if(e.target===start)draw(Math.min(b-1,Math.max(0,a)),b)
      else draw(a,Math.max(a+1,Math.min(100,b)))
    }
    el.querySelector('[data-clear]').onclick=()=>draw(0,100)
    draw(25,65)
  }
}
