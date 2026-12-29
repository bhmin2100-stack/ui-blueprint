import React,{useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {File,Pencil,Undo2,Redo2,Plus,FolderOpen,Download,LayoutGrid,SlidersHorizontal,BookOpen,Sun,Moon} from 'lucide-react'
import {initTheme,switchTheme} from './theme'
import {catalog,emptyDoc,nextId,move,readFile,tidyName,blockName} from './model'
import {programs} from './programs'
import {partTool,byPart} from './parts'
import {Library,Inspector} from './Panels'
import {Dialog} from './Dialogs'
import Canvas from './Canvas'
import './drawing.css'
import './theme.css'
import './editor.css'
import './preview.css'
import './part-browser.css'

const startKey=new URLSearchParams(location.hash.slice(1)).get('sample')
const startDoc=catalog.find(entry=>entry.key===startKey)?.doc??programs.find(d=>d.target===startKey)??programs[0]
function useProject(){
  const [present,setPresent]=useState(()=>({doc:startDoc,hidden:new Set(),selected:startDoc.target?startDoc.items.find(b=>b.variant==='grid')?.id:startDoc.items.at(-1).id}))
  const past=useRef([]),future=useRef([]),merge=useRef(null)
  function finish(){merge.current=null}
  function select(selected,hidden=present.hidden){finish();setPresent(current=>({...current,selected,hidden}))}
  function commit(doc,selected=present.selected,group=null,hidden=present.hidden){
    if(doc===present.doc)return
    if(!group||group!==merge.current){
      past.current.push(present)
      if(past.current.length>100)past.current.shift()
    }
    future.current=[]
    merge.current=group
    setPresent({doc,selected,hidden})
  }
  function travel(redo){
    const [from,to]=redo?[future.current,past.current]:[past.current,future.current]
    if(!from.length)return
    finish()
    to.push(present)
    setPresent(from.pop())
  }
  return {...present,commit,select,finish,travel,canUndo:past.current.length>0,canRedo:future.current.length>0}
}
const arrows={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}
function App(){
  const {doc,selected,hidden,select,commit,finish,travel,canUndo,canRedo}=useProject()
  const [tool,setTool]=useState(null),[snapOn,setSnap]=useState(true)
  const [tab,setTab]=useState('properties'),[modal,setModal]=useState(startKey==='parts'?{type:'parts'}:null)
  const [mobile,setMobile]=useState(''),[notice,notify]=useState('')
  const [scrollToId,scroll]=useState(null)
  const [pageKey,setPageKey]=useState(0)
  const [theme,setTheme]=useState(initTheme)
  const upload=useRef(null),title=useRef(null),timer=useRef(0)
  const saved=useRef(startDoc)
  const b=doc.items.find(i=>i.id===selected)
  function announce(msg){
    clearTimeout(timer.current)
    notify(msg)
    timer.current=setTimeout(()=>notify(''),2200)
  }
  function pick(id){
    select(id)
    if(id)setTab('properties')
  }
  function choose(t){
    setTool(t)
    setMobile('')
    setTab('properties')
    select(null)
  }
  function openParts(mode,openId){setModal({type:'parts',startEffects:mode==='effects',startNew:mode==='new',openId})}
  function attach(effect){if(b)onPlacement({kind:'attach',box:b,effect})}
  function usePart(id){setModal(null);choose(partTool(id))}
  function onPlacement(plan){
    setTool(null)
    setMobile('')
    setModal(null)
    if(plan.kind!=='attach')return
    const {box,effect,already}=plan
    setTab('properties')
    if(already||box.effects?.includes(effect)){
      select(box.id)
      announce('이미 적용한 효과입니다.')
      return
    }
    const updated={...box,effects:[...(box.effects||[]),effect]}
    commit({...doc,items:doc.items.map(i=>i.id===box.id?updated:i)},box.id)
    announce(blockName(box)+' · '+byPart[effect].ko+' 적용됨')
  }
  function apply(next,id,merge){
    commit(next,id,merge)
    if(next.items.length>doc.items.length)setTab('properties')
  }
  function edit(patch,field){
    if(!b)return
    commit({...doc,items:doc.items.map(i=>i.id===b.id?{...i,...patch}:i)},selected,field&&selected+'-'+field)
  }
  function duplicate(){
    if(!b||doc.items.length>=2000)return
    const copy={...move(b,24,24,false),id:nextId(doc.items),name:(b.name+' 복사').slice(0,80)}
    commit({...doc,items:[copy,...doc.items]},copy.id)
    scroll({id:copy.id})
    announce('객체를 복제했습니다.')
  }
  function remove(){
    if(!b)return
    commit({...doc,items:doc.items.filter(i=>i.id!==selected)},null)
    announce('삭제했습니다. Ctrl+Z로 되돌릴 수 있습니다.')
  }
  function reorder(delta){
    const items=doc.items.slice(),index=items.indexOf(b)
    if(index<0||!delta||index+delta<0||index+delta>=items.length)return
    items.splice(index,1)
    items.splice(index+delta,0,b)
    commit({...doc,items})
  }
  function undo(redo){
    setTool(null)
    travel(redo)
  }
  function replace(next){
    commit(next,next.items.find(i=>i.variant==='grid')?.id??next.items.at(-1)?.id??null,null,new Set())
    if(modal.type==='replace')saved.current=next
    setPageKey(n=>n+1)
    setTab('properties')
    setMobile('')
    setTool(null)
    setModal(null)
  }
  function toggleLayer(id,activate=false){
    const next=new Set(hidden)
    if(next.has(id))next.delete(id)
    else next.add(id)
    select(activate?id:next.has(selected)?null:selected,next)
  }
  function showLayer(id){
    setTool(null)
    if(hidden.has(id))toggleLayer(id,true)
    else select(id)
    setTab('properties')
    setMobile('')
    scroll({id})
  }
  async function openFile(e){
    const file=e.target.files[0]
    e.target.value=''
    if(!file)return
    try{
      if(file.size>12000000)throw Error('12MB 이하의 설계도 HTML을 열어 주세요.')
      const next=readFile(await file.text())
      setModal({type:'replace',next})
    }catch(err){setModal({type:'error',message:err.message})}
  }
  function showExport(){
    if(!doc.items.length){announce('객체를 하나 이상 그려 주세요.');return}
    setModal({type:'export'})
  }
  useEffect(()=>{
    function warn(e){if(saved.current!==doc){e.preventDefault();e.returnValue=''}}
    window.addEventListener('beforeunload',warn)
    return ()=>window.removeEventListener('beforeunload',warn)
  },[doc])
  useEffect(()=>{
    function keys(e){
      if(modal||e.isComposing)return
      const ctrl=e.ctrlKey||e.metaKey, key=e.key.toLowerCase()
      if(ctrl&&key==='s'){e.preventDefault();e.target.blur();showExport();return}
      if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)){
        if(e.key==='Escape')e.target.blur()
        return
      }
      if(e.key==='Escape'){setTool(null);setMobile('');return}
      if(document.querySelector('.viewport.dragging'))return
      if(!ctrl&&key==='p'){e.preventDefault();openParts();return}
      if(ctrl){
        if(key==='z'||key==='y'){e.preventDefault();undo(key==='y'||e.shiftKey)}
        if(key==='d'&&b){e.preventDefault();duplicate()}
        if(b&&(key==='arrowup'||key==='arrowdown')){e.preventDefault();reorder(key==='arrowup'?-1:1)}
        return
      }
      if(key==='h')setTool('hand')
      if(key==='v')setTool(null)
      if(key==='g')setSnap(!snapOn)
      if(!b||tool)return
      if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove()}
      if(Object.hasOwn(arrows,e.key)){
        e.preventDefault()
        const [x,y]=arrows[e.key],step=e.altKey?1:8
        edit(move(b,x*step,y*step,false))
        scroll({id:b.id})
      }
    }
    window.addEventListener('keydown',keys)
    return ()=>window.removeEventListener('keydown',keys)
  })
  const close=()=>setMobile('')
  return <>
    <header className="topbar">
      <div className="brand"><i className="brand-mark" aria-hidden/><span>블루프린트</span></div>
      <span className="separator"/>
      <div className="project">
        <File aria-hidden/>
        <input ref={title} aria-label="설계도 이름" maxLength={80} value={doc.name} style={{width:Math.max(5,Math.min(23,doc.name.length+0.7))+'em'}}
          onChange={e=>commit({...doc,name:e.target.value},selected,'doc-name')} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}}
          onBlur={()=>{if(doc.name!==tidyName(doc.name))commit({...doc,name:tidyName(doc.name)},selected,'doc-name');finish()}}/>
        <button className="icon pencil" title="설계도 이름 수정" onClick={()=>{title.current.focus();title.current.select()}}><Pencil/></button>
      </div>
      <span className="separator"/>
      <div className="history">
        <button className="icon" title="실행 취소 (Ctrl+Z)" disabled={!canUndo} onClick={()=>undo(false)}><Undo2/></button>
        <button className="icon" title="다시 실행 (Ctrl+Y)" disabled={!canRedo} onClick={()=>undo(true)}><Redo2/></button>
      </div>
      <div className="actions">
        <button className="icon theme-toggle" title={theme==='dark'?'밝은 테마로 전환':'어두운 테마로 전환'} onClick={()=>setTheme(switchTheme())}>{theme==='dark'?<Sun/>:<Moon/>}</button>
        <button aria-label="새로 만들기" title="새로 만들기" onClick={()=>setModal({type:'new',next:emptyDoc()})}><Plus/><span>새로 만들기</span></button>
        <button aria-label="열기" title="설계도 열기" onClick={()=>upload.current.click()}><FolderOpen/><span>열기</span></button>
        <input type="file" hidden accept=".html,.htm" ref={upload} onChange={openFile}/>
        <button className="primary" aria-label="설계도 내보내기" title="설계도 내보내기" onClick={showExport}><Download/><span>설계도 내보내기</span></button>
      </div>
    </header>
    <div className={'workspace '+mobile}>
      {mobile&&<button className="mobile veil" aria-label="패널 닫기" onClick={close}/>}
      <Library {...{doc,selected,showLayer,hidden,toggleLayer,tool,choose,close,openParts}}/>
      <Canvas key={pageKey} {...{doc,selected,hidden,pick,tool,setTool,snapOn,setSnap,scrollToId,announce,onPlacement}} commit={apply}/>
      <Inspector {...{doc,b,tab,setTab,edit,finish,duplicate,remove,reorder,choose,close,openParts}}
        help={()=>setModal({type:'help'})} openGuide={()=>setModal({type:'guide'})}
        loadTemplate={entry=>setModal({type:'template',next:entry.doc,summary:entry.summary})}/>
    </div>
    <nav className="mobile bottom">
      <button onClick={()=>setMobile('left-open')}><LayoutGrid/>객체</button>
      <button onClick={()=>{setTab('properties');setMobile('right-open')}}><SlidersHorizontal/>속성</button>
      <button onClick={()=>{setTab('samples');setMobile('right-open')}}><BookOpen/>디자인 가이드</button>
    </nav>
    {notice&&<div className="toast" role="status">{notice}</div>}
    {modal&&<Dialog key={modal.type} state={modal} doc={doc} setModal={setModal} close={()=>setModal(null)} replace={replace} onSave={()=>{saved.current=doc}} onPart={usePart}
      effectProps={{subject:b&&blockName(b),applied:b?.effects,attach}}/>}
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
