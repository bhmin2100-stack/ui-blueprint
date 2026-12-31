import {parts,partGroups,byPart,partPrompt,findParts} from './parts.js'
import {partArt} from './part-art.js'
import {isEffect,effectIds,situations,questions} from './effects.js'
import {startPlayer,playerControls} from './effect-player.js'
import {notes} from './field-notes.js'
import {newIds,newGroup,addedOn} from './updates.js'
import {extraDemos,mountExtra} from './new-demos.js'
import {initTheme,switchTheme} from './theme.js'
import {processKinds,demoForm,mountProcess,settingText} from './process-art.js'
import {looks,skinNote} from './skins.js'

const featured=['button','switch','slider','bars','tree','grid','property','angle','tabs','find','calendar','lineplot','splitter','toast','toolbar','compare']
const ordered=[...new Set([...newIds,...featured,...parts.map(p=>p.id)])].map(id=>byPart[id])
const badge='<b class="pb-new">NEW</b>'
const icon=(d)=>`<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`
const glyphs=[
'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
'M5 3l14 9-6 1 4 7-3 1-4-7-5 4Z',
'M3 6h18v12H3zM8 9v6m-1-6h2m-2 6h2',
'M3 6h18M3 12h18M3 18h18',
'M3 4h18v16H3zM10 4v16M10 10h11',
'M3 4h18v16H3zM3 9h18M3 14h18M10 9v11',
'M4 17h16l-2-4V9a6 6 0 0 0-12 0v4zM10 20h4',
'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
'M3 20h18M6 16v-5m6 5V4m6 12V8',
'M3 19V4m0 15h18M5 15l5-7 4 4 6-8',
'M3 6h18v14H3zM3 17l7-6 4 4 3-2 4 4M16 9h1',
'M7 2v4m5-4v4m5-4v4M7 18v4m5-4v4m5-4v4M2 7h4m-4 5h4m-4 5h4M18 7h4m-4 5h4m-4 5h4M6 6h12v12H6zM10 10h4v4h-4z',
'M4 5h16v14H4zM8 10h8M8 14h5',
'M4 3l15 9-7 1-3 7zM17 7l3-3M13 2v3'
]
const search=icon('M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6')
const xicon=icon('M6 6l12 12M18 6 6 18')
const plus=icon('M12 5v14M5 12h14')
const copyIcon=icon('M8 8h12v13H8zM5 16H3V3h12v2')
const scopes=[['','전체 환경'],['D','Windows'],['W','업무 웹앱'],['A','분석·이미지']]
const options=(values)=>values.map(s=>`<option>${s}</option>`).join('')
const live={
 ...Object.fromEntries(Object.keys(processKinds).map(id=>[id,demoForm(id)])),
 ...extraDemos,
 button:'<button class="pb-action" data-press>저장하기</button><output></output>',
 icon:'<button class="pb-action" aria-label="즐겨찾기" data-star aria-pressed="false">☆</button>',
 switch:'<label class="pb-switch"><input type="checkbox" role="switch" checked>자동 저장</label>',
 check:'<label><input type="checkbox" checked>원본</label><label><input type="checkbox">결과</label>',
 radio:'<label><input type="radio" name="pb-option" checked>자동</label><label><input type="radio" name="pb-option">수동</label>',
 slider:'<input type="range" min="0" max="100" value="65" aria-label="밝기"><output>65</output>',
 segments:['일간','주간','월간'].map((s,i)=>`<button data-radio aria-pressed="${i===0}">${s}</button>`).join(''),
 tabs:['일반','표시','고급'].map((s,i)=>`<button data-radio aria-pressed="${i===0}">${s}</button>`).join(''),
 rating:[1,2,3,4,5].map(i=>`<button data-rate="${i}" aria-label="${i}점" aria-pressed="${i<=4}">★</button>`).join(''),
 number:'<input type="number" step="0.5" value="12.5" aria-label="값">',
 input:'<input type="text" placeholder="이름을 입력하세요" aria-label="이름">',
 select:`<select aria-label="상태">${options(['모든 항목','진행 중','완료'])}</select>`,
 combo:`<input type="text" aria-label="도구" list="pb-items" placeholder="목록에서 선택하거나 입력"><datalist id="pb-items">${options(['각도 측정','거리 측정','확대'])}</datalist>`,
 find:'<div><input type="search" aria-label="검색" placeholder="검색어 입력"><div data-matches>원본 · 측정 결과 · 보관함</div></div>',
 memo:'<textarea aria-label="메모" placeholder="메모를 입력하세요"></textarea>',
 color:'<input type="color" value="#295be7" aria-label="색상"><output>#295be7</output>',
 date:'<input type="date" aria-label="날짜" value="2026-04-16">',
 time:'<input type="time" aria-label="시간" value="14:30">',
 dateRange:'<input type="date" aria-label="시작일" value="2026-04-01"> ~ <input type="date" aria-label="종료일" value="2026-04-30">',
 accordion:'<details><summary>기본 설정</summary><label><input type="checkbox">눈금 표시</label></details><details><summary>고급 설정</summary><label><input type="checkbox">자동 보정</label></details>',
 tree:'<details open><summary>프로젝트</summary><details><summary>원본</summary>그림 01</details><details><summary>측정 결과</summary>결과 01</details></details>',
 list:`<select size="4" aria-label="목록">${options(['원본 파일','분석 결과','내보내기','보관함'])}</select>`,
 checks:'<label><input type="checkbox" data-all>전체 선택</label><label><input type="checkbox" checked>항목 1</label><label><input type="checkbox">항목 2</label>',
 zoom:'<button data-step="-10">−</button><output>100%</output><button data-step="10">+</button>',
 progress:'<progress value="45" max="100"></progress><button data-progress>10% 진행</button>',
 chips:['진행 중','4월','선택됨'].map(s=>`<button data-chip>${s} ×</button>`).join(''),
 tip:'<button data-tip="마우스나 키보드로 표시하는 설명입니다.">도움말</button>',
 toast:'<button data-toast>알림 띄우기</button><output role="status"></output>',
 error:'<input type="number" aria-label="값" placeholder="1부터 100까지"><output></output>'
}
const adjust={
  bars:['마지막 값',1,84,81],stack:['마지막 합계',1,84,81],hist:['마지막 구간 빈도',1,84,8],
  lineplot:['마지막 값',1,84,77],areaPlot:['마지막 값',1,84,77],spark:['마지막 값',1,84,77],
  pie:['비율',1,99,64,'%'],donut:['비율',1,99,64,'%'],gauge:['현재 값',1,100,75,'%'],
  angle:['각도',10,145,55.3,'°',0.1],ruler:['가로 거리',10,164,160,'px'],compare:['비교선 위치',4,96,50,'%']
}
for(const [id,[label,min,max,value,unit='',step=1]] of Object.entries(adjust)){
  live[id]='<label>'+label+'<input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"></label><output>'+value+unit+'</output>'
}
export const demoCount=Object.keys(live).length+effectIds.length
function demo(el,id){
  const input=el.querySelector('input'), out=el.querySelector('output')
  const sync=e=>{
    if(adjust[id]){
      el.closest('dialog').querySelector('.pb-big').innerHTML=partArt(id,'',true,input.valueAsNumber,el.closest('.part-browser').dataset.look)
      out.value=input.value+(adjust[id][4]||'')
    }
    if(id==='slider'||id==='color')out.value=input.value
    if(id==='error')out.value=input.value&&+input.value>=1&&+input.value<=100?'사용 가능':'1 ~ 100 사이로 입력하세요.'
    if(id==='find')el.querySelector('[data-matches]').textContent=['원본','측정 결과','보관함'].filter(s=>s.includes(input.value)).join(' · ')||'결과 없음'
    if(id==='checks'){
      const children=[...el.querySelectorAll('input:not([data-all])')]
      if(e?.target===input)children.forEach(ch=>ch.checked=input.checked)
      input.checked=children.every(c=>c.checked)
      input.indeterminate=!input.checked&&children.some(c=>c.checked)
    }
  }
  if(id==='checks')sync()
  el.oninput=sync
  let timer
  el.onclick=e=>{
    const b=e.target.closest('button')
    if(!b)return
    const d=b.dataset
    if('press'in d)out.value='저장 버튼을 눌렀어요.'
    if('star'in d){const active=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',active);b.textContent=active?'★':'☆'}
    if('radio'in d||'rate'in d)el.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',d.rate?Number(o.dataset.rate)<=Number(d.rate):o===b))
    if('step'in d)out.value=Math.max(10,Math.min(300,parseInt(out.value)+Number(d.step)))+'%'
    if('progress'in d){const p=el.querySelector('progress');p.value=p.value>=100?0:Math.min(100,p.value+10)}
    if('chip'in d){b.remove();if(!el.querySelector('button'))el.textContent='선택한 조건 없음'}
    if('toast'in d){out.value='저장했습니다.';clearTimeout(timer);timer=setTimeout(()=>out.value='',1600)}
  }
}
export function mountParts(host,{choose,close,startEffects=false,startNew=false,attach,subject,applied=[],openId}={}){
  const embedded=!!choose
  const themeButton=theme=>theme==='dark'
    ?icon('M12 7a5 5 0 1 1 0 10 5 5 0 1 1 0-10M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4')
    :icon('M20.5 14A9 9 0 1 1 10 3a8 8 0 0 0 10.5 11Z')
  let look='studio'
  const lookPicker=()=>`<div class="pb-looks" role="group" aria-label="객체 스타일">${Object.entries(looks).map(([key,[label]])=>`<button data-look-choice="${key}" aria-pressed="${look===key}"><i></i>${label}</button>`).join('')}</div>`
  let settings
  const request=p=>partPrompt(p)+'\n스타일 · '+skinNote(look)+(settings&&selected===p?'\n합성 예시 설정 · '+settingText(p.id,settings,look):'')
  const dragAttrs=id=>`data-bp-type="control" data-bp-variant="${id}" data-bp-skin="${look}" draggable="${!embedded}"`
  const dragHint=embedded?'그림을 캔버스로 끌어 놓으세요':'그림을 블루프린트 창으로 끌어 놓으세요'
  const state={group:startNew&&newIds.size?newGroup:'',scope:'',query:'',interactive:false,fx:startEffects,topic:-1}
  const groups=['전체 객체',...partGroups,...(newIds.size?[newGroup]:[])]
  host.innerHTML=`<div class="pb-top"><h2>${icon(glyphs[0])} 디자인 객체 백과사전</h2>
    <div class="pb-search">${search}<input type="search" placeholder="이름이나 용도로 검색  ·  켜고 끄기, 왼쪽 메뉴, 각도기" aria-label="부품 검색"></div>
    <span class="pb-drag-tip">${icon('M9 5v14m6-14v14M3 12h18M18 9l3 3-3 3M6 9l-3 3 3 3')}${dragHint}</span>
    ${embedded?`<button class="pb-close" data-close aria-label="백과사전 닫기">${xicon}</button>`:`<div class="pb-utilities"><button data-theme-toggle title="테마 전환" aria-label="테마 전환">${themeButton(initTheme())}</button><button data-txt>목록 TXT 저장</button></div>`}
    </div><div class="pb-layout">
      <aside class="pb-nav" aria-label="부품 분류">
        ${newIds.size?'<button data-group="'+(groups.length-1)+'">'+badge+newGroup+'<span>'+newIds.size+'</span></button>':''}
        <button data-fx>${icon('M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z')}상황별 효과<span>${effectIds.length}</span></button>
        ${groups.slice(0,partGroups.length+1).map((s,i)=>`<button data-group="${i}" aria-pressed="${i===0}">${icon(glyphs[i]||glyphs[0])}${s}<span>${findParts({group:i?s:""}).length}</span></button>`).join('')}
      <p>그림을 누르면 설명이 열려요. ${embedded?'그림을 끌면 캔버스가 나타나요. 효과는 기존 객체에 놓아도 돼요.':'블루프린트를 옆에 열어 두면 그림을 직접 끌어 넣을 수 있어요. Ctrl+P로 전체를 인쇄할 수 있어요.'}</p></aside>
      <div class="pb-main">
        <div class="pb-filters"><select aria-label="분류 선택">${options([...groups.map(s=>s===newGroup?'NEW · '+s:s),'상황별 효과'])}</select><strong aria-live="polite"></strong>
          <label><input type="checkbox" data-demo>직접 해 보기</label>
          <div>${scopes.map(([v,l])=>`<button data-scope="${v}" aria-pressed="${v===''}">${l}</button>`).join('')}</div>
        </div>
        <div class="pb-style-bar">${lookPicker()}<button data-process>반도체 공정 분석</button></div>
        <div class="pb-topics" aria-label="어떤 상황인가요?">${['모든 상황',...situations.map(s=>s[0])].map((s,i)=>`<button data-topic="${i-1}">${s}</button>`).join('')}</div>
        <section class="pb-scroll"><div class="pb-grid"></div></section>
      </div>
    </div>
    <dialog class="pb-details" aria-labelledby="pb-title"></dialog>`
  const q=s=>host.querySelector(s)
  const grid=q('.pb-grid'),query=q('input'),category=q('select'),dialog=q('dialog')
  let selected,stopPlayer,current=[]
  const history=[]
  dialog.addEventListener('close',()=>{if(!dialog.open)stopPlayer?.()})
  function render(){
    host.dataset.look=look
    q('[data-process]').setAttribute('aria-pressed',state.group==='반도체 공정 분석'&&!state.fx)
    for(const node of host.querySelectorAll('[data-look-choice]'))node.setAttribute('aria-pressed',node.dataset.lookChoice===look)
    const results=findParts(state)
    const source=state.fx?(situations[state.topic]?.[1]||effectIds).map(id=>byPart[id]):ordered
    const list=source.filter(p=>results.includes(p)&&(!state.interactive||live[p.id]||isEffect(p.id)))
    current=list
    host.classList.toggle('pb-fx',state.fx)
    query.placeholder=state.fx?'어떤 모습인가요?  ·  표가 뜨기 전, 빛, 바뀐 숫자, 유리':'이름이나 용도로 검색  ·  켜고 끄기, 왼쪽 메뉴, 각도기'
    q('.pb-filters strong').textContent=(state.fx?'상황별 디자인 효과':state.group||'전체 객체')+' '+list.length
    q('[data-fx]').setAttribute('aria-pressed',state.fx)
    category.selectedIndex=state.fx?groups.length:state.group?groups.indexOf(state.group):0
    host.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.topic)===state.topic))
    host.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',category.selectedIndex===Number(b.dataset.group)))
    host.querySelectorAll('[data-scope]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.scope===state.scope))
    grid.innerHTML=list.map(p=>`<article class="pb-tile${Object.hasOwn(processKinds,p.id)?' process-tile':''}">
      <button class="pb-show" data-show="${p.id}" ${dragAttrs(p.id)} title="${dragHint} · 클릭하면 상세 보기" aria-label="${p.ko} 자세히 보기">
        <span class="pb-surface" aria-hidden="true">${partArt(p.id,'',true,undefined,look)}</span>
        <span class="pb-label"><strong>${state.fx?questions[p.id]:p.ko}</strong><small>${state.fx?p.ko+' · ':''}${p.en}</small></span>
        ${newIds.has(p.id)?badge:""}${isEffect(p.id)?'<span class="pb-playmark">▶ 재생</span>':''}
      </button>
      <button class="pb-quick" data-quick="${p.id}" data-label="${embedded?(subject&&isEffect(p.id)?'적용 보기':'배치'):'요청문 복사'}" aria-label="${p.ko} ${embedded?(subject&&isEffect(p.id)?'적용 보기':'배치'):'요청문 복사'}" title="${embedded?(subject&&isEffect(p.id)?'효과를 보고 적용하기':'선택 후 캔버스에 그리기'):'AI 요청문 복사'}">${embedded?plus:copyIcon}</button>
      ${state.fx?'':'<p>'+p.use+'</p>'}
    </article>`).join('')||'<div class="pb-nothing">이 분류에는 맞는 항목이 없어요.'+(state.query&&findParts({query:state.query}).length?'<button data-global>전체 백과사전에서 찾기</button>':'')+'<button data-reset>검색 조건 초기화</button></div>'
    q('.pb-scroll').scrollTop=0
  }
  function detail(id){
    const p=byPart[id]
    stopPlayer?.()
    const fx=isEffect(id)
    const note=notes[id]
    const index=current.indexOf(p)
    const prev=index>0?current[index-1]:current.at(-1)
    const next=current[(index+1)%current.length]
    selected=p
    settings=undefined
    dialog.classList.toggle('pb-fx-detail',fx)
    dialog.innerHTML=`<div class="pb-detail-inner"><div class="pb-detail-head">
      <div><small>${p.group}${addedOn[id]?'　·　'+addedOn[id]+' 추가':''}</small> ${newIds.has(id)?badge:''}<h2 id="pb-title">${p.ko} <span>${p.en}</span></h2></div>
      <div class="pb-page">${history.length?'<button data-retrace>← 이전</button>':''}${index>=0&&current.length>1?`<button aria-label="이전 항목" data-show="${prev.id}">‹</button><small>${index+1} / ${current.length}</small><button aria-label="다음 항목" data-show="${next.id}">›</button>`:''}
      <button class="pb-close" aria-label="상세 닫기" data-back>${xicon}</button></div>
      </div>
      ${fx?'<div class="pb-question">'+questions[id]+'</div>':''}
      ${lookPicker()}
      <div class="pb-big" ${dragAttrs(id)} title="${dragHint}">${partArt(id,'',true,undefined,look)}</div>
      ${fx?playerControls(id):''}
      <p>${p.use}</p>
      <div class="pb-notes"><b>어울릴 때</b><span>${note.when}</span><b>주의할 점</b><span>${note.caution}</span></div>
      ${live[id]?`<h3>직접 해 보기</h3><div class="pb-demo">${live[id]}</div>`:''}
      <div class="pb-related"><b>함께 보기</b>${note.related.map(other=>`<button data-show="${other}">${byPart[other].ko}</button>`).join('')}</div>
      <details class="pb-prompt-wrap"><summary>AI 요청문 보기</summary>
      <textarea class="pb-prompt" aria-label="부품 AI 요청문" readonly rows="5"></textarea></details>
      ${fx&&subject?'<button data-attach class="pb-action"></button>':''}
      <div class="pb-actions"><button data-name>이름 복사</button><button data-copy>${copyIcon}요청문 복사</button>
      ${embedded?`<button class="${fx&&subject?'':'pb-action'}" data-pick ${dragAttrs(id)}>${plus}${fx?'따로 그리기':'선택 후 그리기'}</button>`:''}</div></div>`
    if(fx&&subject){
      const action=q('[data-attach]')
      action.textContent='‘'+subject+'’에 '+(applied.includes(id)?'적용됨':'효과 적용')
      action.disabled=applied.includes(id)
    }
    dialog.querySelector('.pb-prompt').value=request(p)
    function updateSettings(value){
      settings=value
      for(const node of dialog.querySelectorAll('[data-bp-type]'))node.dataset.bpProcess=JSON.stringify(value)
      dialog.querySelector('.pb-prompt').value=request(p)
    }
    if(Object.hasOwn(processKinds,id))mountProcess(dialog.querySelector('.pb-demo'),id,updateSettings)
    else if(live[id])demo(dialog.querySelector('.pb-demo'),id)
    if(!dialog.open)dialog.showModal()
    else dialog.querySelector('[data-back]').focus({preventScroll:true})
    dialog.scrollTop=0
    if(extraDemos[id])mountExtra(dialog.querySelector('.pb-demo'),id,updateSettings)
    if(fx)stopPlayer=startPlayer(dialog,id)
  }
  async function copy(text,btn){
    const old=btn.innerHTML
    try{
      await navigator.clipboard.writeText(text)
    }catch{
      const a=document.createElement('textarea')
      a.value=text
      ;(dialog.open?dialog:host).appendChild(a)
      a.select()
      let ok=false
      try{ok=document.execCommand('copy')}catch{}
      a.remove()
      if(!ok){window.prompt('Ctrl+C로 복사하세요.',text);return}
    }
    if(!btn.isConnected)return
    btn.disabled=true
    btn.textContent='복사됨'
    setTimeout(()=>{btn.innerHTML=old;btn.disabled=false},1100)
  }
  function pick(id){const value=dialog.open?settings:undefined;if(dialog.open)dialog.close();choose(id,look,value)}
  function act(e){
    if(e.target===dialog){dialog.close();return}
    const b=e.target.closest('button')
    if(!b)return
    const d=b.dataset
    if('process'in d){
      category.selectedIndex=groups.indexOf('반도체 공정 분석')
      state.scope=''
      changeCategory()
    }
    if('lookChoice'in d){
      const y=q('.pb-scroll').scrollTop
      look=d.lookChoice
      render()
      q('.pb-scroll').scrollTop=y
      if(dialog.open){
        for(const node of dialog.querySelectorAll('[data-bp-skin]'))node.dataset.bpSkin=look
        dialog.querySelector('.pb-prompt').value=request(selected)
        const field=dialog.querySelector('.pb-process select')
        if(field)field.dispatchEvent(new Event('change',{bubbles:true}))
        else dialog.querySelector('.pb-big').innerHTML=partArt(selected.id,'',true,undefined,look)
        dialog.querySelector('.pb-demo')?.dispatchEvent(new Event('stylechange'))
      }
    }
    if('themeToggle'in d)b.innerHTML=themeButton(switchTheme())
    if('close'in d)close()
    if('back'in d)dialog.close()
    if('retrace'in d&&history.length)detail(history.pop())
    if('show'in d){
      if(!dialog.open)history.length=0
      if(b.closest('.pb-related'))history.push(selected.id)
      detail(d.show)
    }
    if('quick'in d){
      history.length=0
      if(!embedded)copy(request(byPart[d.quick]),b)
      else if(subject&&isEffect(d.quick))detail(d.quick)
      else pick(d.quick)
    }
    if('attach'in d){dialog.close();attach(selected.id)}
    if('copy'in d)copy(request(selected),b)
    if('name'in d)copy(selected.ko+' ('+selected.en+')',b)
    if('pick'in d)pick(selected.id)
    if('group'in d){category.selectedIndex=Number(d.group);changeCategory()}
    if('fx'in d){category.selectedIndex=groups.length;changeCategory()}
    if('topic'in d){state.topic=Number(d.topic);query.value=state.query='';render()}
    if('scope'in d){state.scope=d.scope;render()}
    if('global'in d){Object.assign(state,{group:'',scope:'',interactive:false,topic:-1,fx:false});q('[data-demo]').checked=false;render()}
    if('reset'in d){query.value='';q('[data-demo]').checked=false;Object.assign(state,{query:'',scope:'',group:'',interactive:false,topic:-1});render()}
    if('txt'in d){
      const href=URL.createObjectURL(new Blob(['\ufeff',partList()],{type:'text/plain;charset=utf-8'}))
      const a=document.createElement('a');a.href=href;a.download='UI 부품 목록.txt';a.click()
      setTimeout(()=>URL.revokeObjectURL(href),10000)
    }
  }
  function changeCategory(){
    state.fx=category.selectedIndex===groups.length
    state.group=category.selectedIndex&&!state.fx?groups[category.selectedIndex]:''
    state.topic=-1
    if(state.fx||state.group===newGroup){state.scope='';q('[data-demo]').checked=state.interactive=false}
    query.value=state.query=''
    render()
  }
  query.oninput=()=>{state.query=query.value;render()}
  q('[data-demo]').onchange=e=>{state.interactive=e.target.checked;render()}
  category.onchange=changeCategory
  function nativeDrag(e){
    const id=e.target.closest('[data-bp-variant]')?.dataset.bpVariant
    if(!id||!Object.hasOwn(byPart,id))return
    // Keep the drag payload independent of the local file path and project state.
    e.dataTransfer.setData('application/x-blueprint',JSON.stringify({type:'control',variant:id,skin:look,settings:dialog.open?settings:undefined}))
    e.dataTransfer.setData('application/x-blueprint-look-'+look,look)
    e.dataTransfer.setData('application/x-blueprint-'+id.toLowerCase(),id)
    e.dataTransfer.effectAllowed='copy'
  }
  if(!embedded)host.addEventListener('dragstart',nativeDrag)
  host.addEventListener('click',act)
  render()
  if(openId&&isEffect(openId))detail(openId)
  return ()=>{stopPlayer?.();host.removeEventListener('click',act);host.removeEventListener('dragstart',nativeDrag);host.replaceChildren()}
}
export function partList(){
  return ['디자인 객체 백과사전 · '+parts.length+'종','이름과 예시 설명을 참고해 실제로 필요한 동작을 지정하세요.',...partGroups.map(g=>
    '['+g+']\n'+parts.filter(p=>p.group===g).map(p=>[
      p.ko+' ('+p.en+')',p.use,'어울릴 때 · '+notes[p.id].when,'주의할 점 · '+notes[p.id].caution,
      '함께 보기 · '+notes[p.id].related.map(id=>byPart[id].ko).join(', '),partPrompt(p)
    ].join('\n')).join('\n\n')
  )].join('\n\n').replaceAll('\n','\r\n')
}
