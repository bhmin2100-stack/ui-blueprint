import React,{useState,useRef,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
import {File,Pencil,Undo2,Redo2,Plus,FolderOpen,Download,LayoutGrid,SlidersHorizontal,BookOpen,Sun,Moon} from 'lucide-react'
import {initTheme,switchTheme} from './theme'
import {catalog,emptyDoc,readFile,tidyName,blockName} from './model'
import {programs} from './programs'
import {partTool,byPart} from './parts'
import {Library,Inspector} from './Panels'
import {Dialog} from './Dialogs'
import Canvas from './Canvas'
import {translate,replaceItems,selectIds,cloneItems,stackOrder} from './editing'
import './drawing.css'
import './theme.css'
import './editor.css'
import './preview.css'
import './control-skins.css'
import './part-browser.css'

const startKey=new URLSearchParams(location.hash.slice(1)).get('sample')
const asIds=value=>Array.isArray(value)?value:value?[value]:[]
const startDoc=catalog.find(entry=>entry.key===startKey)?.doc??programs.find(d=>d.target===startKey)??programs[0]
function useProject(){
  const [present,setPresent]=useState(()=>({doc:startDoc,hidden:new Set(),ids:[startDoc.target?startDoc.items.find(b=>b.variant==='grid')?.id:startDoc.items.at(-1).id].filter(Boolean)}))
  const past=useRef([]),future=useRef([]),merge=useRef(null)
  function finish(){merge.current=null}
  function select(ids,hidden=present.hidden){finish();setPresent(current=>({...current,ids:asIds(ids),hidden}))}
  function commit(doc,selected=present.ids,group=null,hidden=present.hidden){
    if(doc===present.doc)return
    if(!group||group!==merge.current){
      past.current.push(present)
      if(past.current.length>100)past.current.shift()
    }
    future.current=[]
    merge.current=group
    setPresent({doc,ids:asIds(selected),hidden})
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
  const {doc,ids,hidden,select,commit,finish,travel,canUndo,canRedo}=useProject()
  const [tool,setTool]=useState(null),[snapOn,setSnap]=useState(true)
  const [tab,setTab]=useState('properties'),[modal,setModal]=useState(startKey==='parts'?{type:'parts'}:null)
  const [mobile,setMobile]=useState(''),[notice,notify]=useState('')
  const [scrollToId,scroll]=useState(null)
  const [pageKey,setPageKey]=useState(0)
  const [theme,setTheme]=useState(initTheme)
  const upload=useRef(null),title=useRef(null),timer=useRef(0)
  const saved=useRef(startDoc)
  const selected=ids.at(-1),selectedSet=new Set(ids),items=doc.items.filter(i=>selectedSet.has(i.id)),b=items.length===1?items[0]:null
  function announce(msg){
    clearTimeout(timer.current)
    notify(msg)
    timer.current=setTimeout(()=>notify(''),2200)
  }
  const clipboard=useRef({source:[],offset:0})
  const [canPaste,setCanPaste]=useState(false)
  const [renaming,setRenaming]=useState(null)
  function pick(id,extend=false){
    const next=Array.isArray(id)?id:selectIds(doc.items,hidden,ids,id,extend)
    select(next)
    if(next.length)setTab('properties')
    return next
  }
  function choose(t){
    setTool(t)
    setMobile('')
    setTab('properties')
    select(null)
  }
  function openParts(mode,openId){setModal({type:'parts',startEffects:mode==='effects',startNew:mode==='new',openId})}
  function attach(effect){if(b)onPlacement({kind:'attach',box:b,effect})}
  function usePart(id,skin,settings){setModal(null);choose({...partTool(id),skin,settings})}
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
  function updateMany(changed){
    if(!changed.length)return
    commit({...doc,items:replaceItems(doc.items,changed)})
  }
  function copy(){
    if(!items.length)return
    clipboard.current={source:items,offset:24}
    setCanPaste(true)
    announce(items.length+'개 복사됨 · Ctrl+V로 붙여넣기')
  }
  function cloneSelection(source,offset=0){
    if(!source.length)return
    if(doc.items.length+source.length>2000)return announce('한 설계도에는 2,000개까지 넣을 수 있습니다.')
    const copies=cloneItems(doc.items,source,offset)
    commit({...doc,items:[...copies,...doc.items]},copies.map(b=>b.id))
    setTab('properties')
    setTool(null)
    setMobile('')
    scroll({id:copies[0].id})
    announce(copies.length+'개 추가됨')
  }
  function paste(){
    const clip=clipboard.current
    if(!clip.source.length)return announce('먼저 캔버스에서 객체를 복사해 주세요.')
    cloneSelection(clip.source,clip.offset)
    clip.offset+=24
  }
  function duplicate(){cloneSelection(items,24)}
  function remove(){
    if(!items.length)return
    commit({...doc,items:doc.items.filter(i=>!selectedSet.has(i.id))},null)
    announce(items.length+'개 삭제됨 · Ctrl+Z로 되돌리기')
  }
  function cut(){
    if(!items.length)return
    clipboard.current={source:items,offset:0}
    setCanPaste(true)
    remove()
    announce(items.length+'개 잘라냄 · Ctrl+V로 붙여넣기')
  }
  function groupSelection(ungroup){
    if(ungroup?!items.some(b=>b.group):items.length<2)return
    const group=Math.max(0,...doc.items.map(b=>b.group||0))+1
    updateMany(items.map(({group:old,...item})=>ungroup?item:{...item,group}))
    announce(ungroup?'그룹 해제됨':items.length+'개 그룹으로 묶음')
  }
  function reorder(mode){
    const list=stackOrder(doc.items,ids,mode)
    if(list.some((b,i)=>doc.items[i]!==b))commit({...doc,items:list})
  }
  function rename(){
    setTab('properties')
    setMobile('')
    setRenaming(selected)
  }
  function stopRename(name){
    setRenaming(null)
    if(b&&b.name!==name)edit({name})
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
  function toggleLayer(id){
    const next=new Set(hidden)
    if(next.has(id))next.delete(id)
    else next.add(id)
    select(ids.filter(k=>!next.has(k)),next)
  }
  function showLayer(id,extend=false){
    setTool(null)
    const visible=new Set(hidden)
    visible.delete(id)
    select(selectIds(doc.items,visible,ids,id,extend),visible)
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
      if(modal||e.isComposing||e.defaultPrevented)return
      const ctrl=e.ctrlKey||e.metaKey
      const key=(e.code?.startsWith('Key')?e.code.slice(3):e.key).toLowerCase()
      if(ctrl&&key==='s'){e.preventDefault();e.target.blur();showExport();return}
      if(e.target.closest('input,textarea,select,[contenteditable=true]')){
        if(e.key==='Escape')e.target.blur()
        return
      }
      if(document.querySelector('.viewport.dragging'))return
      if(e.key==='Escape'){setTool(null);setMobile('');select(null);return}
      if(!ctrl&&key==='p'){e.preventDefault();openParts();return}
      if(ctrl){
        const actions={
          z:()=>undo(e.shiftKey),y:()=>undo(true),d:duplicate,c:copy,x:cut,v:paste,
          a:()=>{setTool(null);pick(doc.items.filter(b=>!hidden.has(b.id)).map(b=>b.id))},
          g:()=>groupSelection(e.shiftKey),
          arrowup:()=>reorder(e.shiftKey?'front':'up'),arrowdown:()=>reorder(e.shiftKey?'back':'down')
        }
        if(Object.hasOwn(actions,key)){
          if((key==='c'||key==='x')&&!ids.length)return
          e.preventDefault()
          actions[key]()
        }
        return
      }
      if(key==='h')setTool('hand')
      if(key==='v')setTool(null)
      if(key==='g')setSnap(!snapOn)
      if(!ids.length||tool)return
      if(key==='f2'&&b){e.preventDefault();rename()}
      if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();remove()}
      if(Object.hasOwn(arrows,e.key)){
        e.preventDefault()
        const [x,y]=arrows[e.key],step=e.altKey?1:e.shiftKey?32:8
        updateMany(translate(items,x*step,y*step))
        scroll({id:selected})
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
          onChange={e=>commit({...doc,name:e.target.value},ids,'doc-name')} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}}
          onBlur={()=>{if(doc.name!==tidyName(doc.name))commit({...doc,name:tidyName(doc.name)},ids,'doc-name');finish()}}/>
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
      <Library {...{doc,selectedSet,showLayer,hidden,toggleLayer,tool,choose,close,openParts}}/>
      <Canvas key={pageKey} {...{doc,ids,hidden,pick,tool,copy,paste,canPaste,cut,duplicate,remove,rename,cloneSelection,renaming,stopRename,setTool,snapOn,setSnap,scrollToId,announce,onPlacement}} commit={apply}/>
      <Inspector {...{doc,b,items,updateMany,groupSelection,tab,setTab,edit,finish,duplicate,remove,reorder,choose,close,openParts}}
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
