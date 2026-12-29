import React,{useRef,useEffect,useState} from 'react'
import {X,Download,Copy,Check,SquareDashed,BookOpen} from 'lucide-react'
import {outName,promptFor,exportHTML,preview,plainSpec} from './drawing'
import reportGuide from '../DESIGN.md?raw'
import appGuide from '../PROGRAM.md?raw'
import {isProgram,targets} from './model'
import {programs} from './programs'
import {mountParts} from './part-browser'
import artCss from './drawing.css?raw'
import styles from './control-skins.css?raw'

function download(name,content,type) {
  const uri=URL.createObjectURL(new Blob([content],{type:type+';charset=utf-8'}))
  const link=document.createElement('a')
  link.href=uri
  link.download=name
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(()=>URL.revokeObjectURL(uri),30000)
}
function Export({doc,openGuide,onSave,guide,format}){
  const [saved,setSaved]=useState(format||'')
  const [copied,setCopied]=useState(false)
  const [manual,setManual]=useState(false)
  const field=useRef(null)
  const txtName=outName(doc,'txt')
  const prompt=promptFor(doc,saved==='txt'?'txt':'html')
  async function copy(){
    try{await navigator.clipboard.writeText(prompt)}
    catch{
      field.current.select()
      try{if(!document.execCommand('copy'))throw Error()}catch{setManual(true);return}
    }
    setCopied(true)
    setTimeout(()=>setCopied(false),2400)
  }
  return <>
    <h3>1. 사내 AI의 작업 폴더에 저장하세요.</h3>
    <p className="help">배치 그림, 객체 {doc.items.length}개의 위치·크기·설명, 디자인 가이드가 한 파일에 담깁니다. 이 파일은 편집기의 ‘열기’로 다시 수정할 수 있습니다.</p>
    <div className="savebox"><strong>{saved==='txt'?txtName:outName(doc)}</strong>
      <button onClick={()=>{download(txtName,'\ufeff'+plainSpec(doc,guide),'text/plain');setSaved('txt');setCopied(false)}}>TXT 저장</button>
      <button className="primary" onClick={()=>{download(outName(doc),exportHTML(doc,artCss+(doc.items.some(b=>b.type==='control')?styles:''),guide),'text/html');setSaved('html');setCopied(false);onSave()}}><Download/>HTML 저장</button>
    </div>
    {saved&&<p role="status" className="help">다운로드를 요청했습니다. 파일이 다운로드 폴더에 있으면 작업 폴더로 옮겨 주세요.</p>}
    <h3>2. 사내 AI에 요청문을 붙여 넣으세요.</h3>
    <p className="help">TXT에는 객체 명세와 가이드만 담깁니다. 다시 편집하려면 HTML도 저장해 주세요. 요청문은 마지막으로 선택한 파일 형식에 맞춰집니다.</p>
    <textarea ref={field} aria-label="AI 요청문" rows="5" readOnly onFocus={e=>e.target.select()} value={prompt}/>
    {manual&&<p role="status">선택한 요청문을 Ctrl+C로 복사하세요.</p>}
    <div className="dialog-actions">
      <button onClick={()=>openGuide(saved)}><BookOpen/>가이드 읽기</button>
      <button onClick={copy}>{copied?<Check/>:<Copy/>}{copied?'복사했습니다':'요청문 복사'}</button>
    </div>
  </>
}
const titles={new:'새 설계도',replace:'설계도 열기',template:'보고서 샘플 적용',export:'설계도 내보내기',guide:'AI용 디자인 가이드',help:'단축키와 사용법',error:'파일을 열 수 없습니다'}
export function Dialog({state,doc,close,setModal,replace,onSave,onPart,effectProps}) {
  const ref=useRef(null)
  const host=useRef(null)
  const guide=isProgram(doc)?appGuide:reportGuide
  useEffect(()=>{
    const dialog=ref.current
    dialog.showModal()
    const unmount=host.current&&mountParts(host.current,{choose:onPart,close,startEffects:state.startEffects,startNew:state.startNew,openId:state.openId,...effectProps})
    if(host.current&&!state.openId)host.current.querySelector('.pb-search input').focus()
    return ()=>{dialog.close();unmount?.()}
  },[])
  function openGuide(format){setModal({type:'guide',back:{...state,format}})}
  const type=state.type
  if(type==='parts')return <dialog ref={ref} className="pb-shell" aria-label="디자인 객체 백과사전" onCancel={e=>{if(e.target===ref.current)close()}} onClick={e=>{if(e.target===ref.current)close()}}><div ref={host} className="part-browser"/></dialog>
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
    <div className="dialog-wrap">
      <header className="flex"><h2 id="dialog-title">{type==='template'&&isProgram(state.next)?'프로그램 샘플 적용':titles[type]}</h2><button className="icon" aria-label="닫기" onClick={close}><X/></button></header>
      {type==='export'&&<Export doc={doc} openGuide={openGuide} onSave={onSave} guide={guide} format={state.format}/>}
      {type==='guide'&&<>
        <pre className="guide-text">{guide}</pre>
        <div className="dialog-actions">
          <button onClick={()=>state.back?setModal(state.back):close()}>{state.back?'돌아가기':'닫기'}</button>
          <button className="primary" onClick={()=>download(isProgram(doc)?'PROGRAM.md':'DESIGN.md',guide,'text/markdown')}><Download/>{isProgram(doc)?'PROGRAM.md':'DESIGN.md'} 저장</button>
        </div></>}
      {type==='help'&&<>
        <p className="help">빈 곳에서 드래그해 여러 객체를 감싸거나 Shift 또는 Ctrl을 누르고 하나씩 선택하세요. Ctrl을 누르고 끌면 복제됩니다. 객체 클립보드는 현재 편집기 탭에서만 유지됩니다.</p>
        <p className="help">선택한 객체를 우클릭하면 편집 메뉴가 열립니다. 더블클릭으로 이름을 바꾸고 Enter로 확정하거나 Esc로 취소하세요. 글자를 입력하는 동안에는 문자 편집 단축키를 사용합니다.</p>
        <p className="help">왼쪽에서 검색하거나 P로 백과사전을 열고 원하는 그림을 캔버스로 끌어 놓으세요. 끄는 동안 백과사전이 사라지고 배치할 위치가 표시됩니다. Esc 또는 캔버스 밖에 놓으면 취소됩니다.</p>
        <p className="help">디자인 효과를 기존 객체 위에 놓으면 그 객체에 적용됩니다. 빈 곳에 놓거나 Shift를 누른 채 놓으면 별도 객체로 추가됩니다.</p>
        <p className="help">왼쪽에서 객체를 고른 뒤 종이 위에 드래그해 그리세요. 한 번 클릭하면 기본 크기로 놓입니다. 키보드는 객체를 고른 뒤 Enter를 한 번 더 누르면 보이는 영역 중앙에 놓입니다.</p>
        <dl>{[['선택 도구 / 화면 이동','V / H'],['선택 도구로 돌아가기','Esc'],['8px 격자 맞춤 전환','G'],['선택한 객체 8px 이동','방향키'],['선택한 객체 1px 이동','Alt + 방향키'],['레이어 순서 변경','Ctrl + ↑ / ↓'],['복사 / 붙여넣기 / 잘라내기','Ctrl + C / V / X'],['전체 선택','Ctrl + A'],['그룹 묶기 / 해제','Ctrl + G / Ctrl + Shift + G'],['이름 수정','더블클릭 / F2'],['복제 / 삭제','Ctrl + D / Delete'],['실행 취소 / 다시 실행','Ctrl + Z / Ctrl + Y'],['설계도 내보내기','Ctrl + S']].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <p className="help">레이어에서 눈 아이콘으로 숨긴 객체도 내보내기에 포함됩니다. 아래쪽 가장자리로 끌거나 ‘아래로 늘리기’를 누르면 종이가 길어집니다. 자동 저장되지 않으니 닫기 전에 HTML을 저장하세요.</p>
      </>}
      {type==='error'&&<p role="alert">{state.message}</p>}
      {type==='new'&&<>
        <h3>프로그램 샘플로 시작</h3>
        <div className="program-choices">{programs.map(d=><button key={d.target} onClick={()=>setModal({type:'template',next:d,summary:d.name})}>
          <div aria-hidden dangerouslySetInnerHTML={{__html:preview(d)}}/>{targets[d.target]}
        </button>)}</div>
      </>}
      {state.next&&<>
        {type==='template'&&<>
          <p className="help">{state.summary}</p>
          <div className="large-preview" aria-hidden dangerouslySetInnerHTML={{__html:preview(state.next)}}/>
        </>}
        <p>현재 설계도를 <b>‘{state.next.name}’</b> 설계도로 교체합니다. 실행 취소로 되돌릴 수 있습니다.</p>
        <div className="dialog-actions">
          <button onClick={close}>취소</button>
          <button className="primary" onClick={()=>replace(state.next)}><SquareDashed/>{type==='new'?'빈 설계도 만들기':type==='template'?'샘플 적용':'열기'}</button>
        </div>
      </>}
    </div>
  </dialog>
}
