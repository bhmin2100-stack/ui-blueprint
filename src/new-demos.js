import {partArt} from './part-art.js'

export const extraDemos={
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

export function mountExtra(el,id){
  const out=el.querySelector('output')
  if(id==='keyTips'){
    const toggle=el.querySelector('button')
    const draw=(show,message)=>{
      toggle.setAttribute('aria-pressed',show)
      toggle.textContent=show?'키 안내 숨기기':'키 안내 보기'
      el.closest('dialog').querySelector('.pb-big').innerHTML=partArt(id,'',true,show)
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
