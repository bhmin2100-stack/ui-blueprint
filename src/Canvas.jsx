import React, {useEffect, useLayoutEffect, useRef, useState, memo} from 'react'
import {Hand,MousePointer2,Minus,Plus,Maximize,Check,Grid3x3,Monitor,ChevronDown,Copy,ClipboardPaste,Scissors} from 'lucide-react'
import {bounds,replaceItems,translate,scaleSelection,selectIds} from './editing'
import {WIDTH,MAX_HEIGHT,BOTTOM_MARGIN,pageHeight,kinds,makeBox,resize,place,blockName,kindOf,targets} from './model'
import {drawing} from './drawing'
import {usePlacement} from './usePlacement'
import {isEffect} from './effects'

const handles=['nw','n','ne','e','se','s','sw','w']
const Artwork=memo(function Artwork({b,target}){
  if(b.type==='control'&&b.skin!=='classic'){
    if(b.variant==='viewer')return <div className={'photo-viewer skin-'+(b.skin||'studio')} aria-hidden><i className="landscape"/><span>100%</span></div>
    if(b.variant==='thumbs')return <div className={'filmstrip skin-'+(b.skin||'studio')} aria-hidden>
      {[2,1,3,4].map(n=><div key={n}><i className={'landscape scene-'+n}/></div>)}
    </div>
  }
  return <div className="sketch" data-photo={b.variant==='property'&&b.w>=168&&b.h>=300||undefined} dangerouslySetInnerHTML={{__html:drawing(b,target)}}/>
})
const Box=memo(function Box({b,selected,multi,index,onPick,target}) {
  return <div className={'box'+(selected?' selected':'')} role="button" tabIndex={0}
    aria-label={blockName(b)+' 객체'} aria-pressed={selected} data-id={b.id}
    style={{left:b.x/WIDTH*100+'%',top:b.y/WIDTH*100+'cqw',width:b.w/WIDTH*100+'%',height:b.h/WIDTH*100+'cqw'}}
    onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onPick(b.id)}}}>
    <div className="art-host" style={{zIndex:index}}><Artwork b={b} target={target}/></div>
    {selected&&!multi&&<>
      <span aria-hidden className={'flag'+(b.y<44?' inside':'')}>{kindOf(b).label}</span>
      {handles.map(dir=><i key={dir} className={'handle '+dir} data-dir={dir}/>)}
    </>}
  </div>
})

function DropPreview({plan,target}){
  const b=plan.box
  const attach=plan.kind==='attach'
  const text=attach?(plan.already?'이미 적용됨':'효과 적용')+' · '+blockName(b):
    kindOf(b).label+'　'+b.w+' × '+b.h
  return <div aria-hidden className={'drop-preview'+(attach?' drop-effect':'')}
    style={{left:b.x/WIDTH*100+'%',top:b.y/WIDTH*100+'cqw',width:b.w/WIDTH*100+'%',height:b.h/WIDTH*100+'cqw'}}>
    {!attach&&<div className="drop-art"><Artwork b={b} target={target}/></div>}
    <span className={'drop-label'+(b.y<48?' lower':'')+(b.x>WIDTH/2?' right':'')}>{text}</span>
  </div>
}
export default function Canvas({doc,ids,hidden,pick,tool,setTool,snapOn,setSnap,commit,scrollToId,announce,onPlacement,copy,paste,canPaste,cut,duplicate,remove,rename,cloneSelection,renaming,stopRename}) {
  const viewport=useRef(null), sheet=useRef(null), drag=useRef(null), frame=useRef(0)
  const [available,setAvailable]=useState(860)
  const [zoom,setZoom]=useState(0)
  const [draft,setDraft]=useState(null)
  const [dragging,setDragging]=useState(false)
  const preview=usePlacement(sheet,viewport,{doc,snapOn,hidden,complete:plan=>{
    if(plan.kind==='insert')add(plan.box)
    onPlacement(plan)
  }})
  const carried=preview?.kind==='attach'?{type:'control',variant:preview.effect}:preview?.box||preview?.tool
  const effect=carried?.type==='control'&&isEffect(carried.variant)
  const pan=tool==='hand',adding=tool && !pan
  const scale=zoom || Math.min(1,available/WIDTH)
  const height=pageHeight(doc)
  const inserted=b=>b.type==='area'?[...doc.items,b]:[b,...doc.items]
  const shown=draft?.add?inserted(draft.b):draft?.list?replaceItems(doc.items,draft.list):doc.items
  const active=new Set(preview?[]:draft?.add?[draft.b.id]:draft?.selected||ids)
  const group=active.size>1?bounds(shown.filter(b=>active.has(b.id))):null
  const actualHeight=Math.max(height,draft?.b?draft.b.y+draft.b.h+BOTTOM_MARGIN:0)
  const [menu,setMenu]=useState(null)
  const editing=ids.length===1&&ids[0]===renaming&&doc.items.find(b=>b.id===renaming)
  const styleBox=r=>({left:r.x/WIDTH*100+'%',top:r.y/WIDTH*100+'cqw',width:r.w/WIDTH*100+'%',height:r.h/WIDTH*100+'cqw'})
  useEffect(()=>{
    if(!menu)return
    const close=e=>{if(!e.target.closest?.('.canvas-menu'))setMenu(null)}
    const key=e=>{if(e.key==='Escape'){e.preventDefault();setMenu(null)}}
    document.addEventListener('pointerdown',close,true)
    document.addEventListener('keydown',key,true)
    return ()=>{document.removeEventListener('pointerdown',close,true);document.removeEventListener('keydown',key,true)}
  },[menu])
  useLayoutEffect(()=>{
    const el=viewport.current
    const watcher=new ResizeObserver(()=>{
      const inset=el.clientWidth<570?24:56
      setAvailable(Math.max(180,el.clientWidth-inset))
    })
    watcher.observe(el)
    return ()=>watcher.disconnect()
  },[])
  useLayoutEffect(()=>{
    if(!scrollToId)return
    const el=sheet.current.querySelector('[data-id="'+scrollToId.id+'"]')
    el?.scrollIntoView({block:'nearest',inline:'nearest'})
  },[scrollToId])
  useLayoutEffect(()=>{
    if(adding)viewport.current.focus({preventScroll:true})
  },[adding])
  function point(p){
    const r=sheet.current.getBoundingClientRect()
    return {x:(p.clientX-r.left)/scale,y:(p.clientY-r.top)/scale}
  }
  function begin(e){
    if(drag.current || (e.button!==0&&e.button!==1))return
    const el=viewport.current
    document.activeElement?.blur()
    const p=point(e)
    const hit=e.target.closest('[data-id]')
    const b=hit&&doc.items.find(b=>b.id===Number(hit.dataset.id))
    const base={start:p,cx:e.clientX,cy:e.clientY,pointer:e.pointerId}
    const ctrl=e.ctrlKey||e.metaKey,extend=ctrl||e.shiftKey
    if(pan || e.button===1){
      drag.current={...base,mode:'hand',left:el.scrollLeft,top:el.scrollTop}
    }else if(adding&&sheet.current.contains(e.target)){
      drag.current={...base,mode:'add',b:makeBox(doc.items,tool,p.x,p.y,snapOn)}
    }else if((b||e.target.closest('.group-frame'))&&!adding){
      const dir=e.target.dataset.dir
      const already=!b||ids.includes(b.id)
      const selected=already?ids:pick(b.id,e.shiftKey)
      const list=doc.items.filter(item=>selected.includes(item.id))
      drag.current={...base,mode:'edit',b:bounds(list),list,dir,clone:ctrl&&!dir,
        clickId:b?.id,extend,already,original:ids}
    }else if(!adding&&sheet.current.contains(e.target)){
      drag.current={...base,mode:'marquee',extend}
    }else{
      if(!adding)pick(null)
      return
    }
    e.preventDefault()
    el.focus({preventScroll:true})
    el.setPointerCapture(e.pointerId)
    setDragging(true)
  }
  function update(e){
    const d=drag.current
    if(!d || d.pointer!==e.pointerId)return
    const el=viewport.current
    if(d.mode==='hand'){
      el.scrollTo(d.left+d.cx-e.clientX,d.top+d.cy-e.clientY)
      return
    }
    const p=point(e), dx=p.x-d.start.x,dy=p.y-d.start.y
    if(!d.moved&&Math.hypot(e.clientX-d.cx,e.clientY-d.cy)<4)return
    d.moved=true
    if(d.mode==='marquee'){
      const x=Math.max(0,Math.min(WIDTH,p.x)),y=Math.max(0,Math.min(height,p.y))
      const rect={x:Math.min(x,d.start.x),y:Math.min(y,d.start.y),w:Math.abs(x-d.start.x),h:Math.abs(y-d.start.y)}
      const hit=doc.items.filter(b=>!hidden.has(b.id)&&b.x>=rect.x&&b.y>=rect.y&&b.x+b.w<=rect.x+rect.w&&b.y+b.h<=rect.y+rect.h)
      const groups=new Set(hit.map(b=>b.group).filter(Boolean))
      const selected=new Set(d.extend?ids:[])
      for(const b of hit)selected.add(b.id)
      for(const b of doc.items)if(groups.has(b.group)&&!hidden.has(b.id))selected.add(b.id)
      d.result=[...selected]
      setDraft({marquee:rect,selected:d.result})
    }else if(d.mode==='add'){
      d.result=place(d.b,d.start,p,snapOn)
      setDraft({add:true,b:d.result})
    }else{
      const lock=e.shiftKey&&!d.dir
      const x=lock&&Math.abs(dx)<Math.abs(dy)?0:dx,y=lock&&Math.abs(dx)>=Math.abs(dy)?0:dy
      d.result=d.dir?scaleSelection(d.list,resize(d.b,d.dir,x,y,snapOn)):translate(d.list,x,y,snapOn)
      setDraft({list:d.result,b:bounds(d.result),clone:d.clone?d.list:null})
    }
    cancelAnimationFrame(frame.current)
    const r=el.getBoundingClientRect()
    const sy=e.clientY>r.bottom-26?12:e.clientY<r.top+26?-12:0
    const sx=e.clientX>r.right-26?10:e.clientX<r.left+26?-10:0
    if(sy||sx){
      const pos={clientX:e.clientX,clientY:e.clientY,pointerId:e.pointerId,shiftKey:e.shiftKey}
      frame.current=requestAnimationFrame(()=>{
        if(!drag.current)return
        const top=el.scrollTop,left=el.scrollLeft
        el.scrollBy(sx,sy)
        if(top!==el.scrollTop||left!==el.scrollLeft)update(pos)
      })
    }
  }
  function cancel(){
    const d=drag.current
    drag.current=null
    cancelAnimationFrame(frame.current)
    if(d&&viewport.current?.hasPointerCapture(d.pointer))viewport.current.releasePointerCapture(d.pointer)
    setDraft(null)
    setDragging(false)
  }
  useEffect(()=>{
    const keys=e=>{if(e.key==='Escape'&&drag.current){e.preventDefault();cancel()}}
    window.addEventListener('keydown',keys,true)
    return ()=>{window.removeEventListener('keydown',keys,true);cancelAnimationFrame(frame.current)}
  },[])
  function add(b) {
    if(doc.items.length>=2000)return announce('한 설계도에는 2,000개까지 넣을 수 있습니다.')
    commit({...doc,items:inserted(b)},b.id)
    setTool(null)
    announce(kindOf(b).label+' 추가됨')
  }
  function end(e){
    const d=drag.current
    if(!d||d.pointer!==e.pointerId)return
    if(d.mode!=='hand')update(e)
    if(d.mode==='add')add(d.result||d.b)
    if(d.mode==='marquee')pick(d.result||(d.extend?ids:[]))
    if(d.mode==='edit'){
      if(d.result){
        if(d.clone)cloneSelection(d.result)
        else commit({...doc,items:replaceItems(doc.items,d.result)},d.result.map(b=>b.id))
      }else if(d.clickId&&!d.dir){
        if(d.extend)pick(selectIds(doc.items,hidden,d.original,d.clickId,true))
        else if(d.already)pick(d.clickId)
      }
    }
    cancel()
  }
  function grow(){
    const newHeight=Math.min(MAX_HEIGHT,height+600)
    viewport.current.focus({preventScroll:true})
    commit({...doc,height:newHeight},ids)
    announce('캔버스 아래에 '+(newHeight-height)+'px 추가됨 · 총 높이 '+newHeight+'px')
  }
  function canvasKey(e){
    if(e.key==='0')setZoom(0)
    if(adding&&e.key==='Enter'&&e.target===viewport.current){
      e.preventDefault()
      const sheetBounds=sheet.current.getBoundingClientRect()
      const r=viewport.current.getBoundingClientRect()
      const kind=kindOf(tool)
      const cx=(Math.max(sheetBounds.left,r.left)+Math.min(sheetBounds.right,r.right))/2
      const cy=(Math.max(sheetBounds.top,r.top)+Math.min(sheetBounds.bottom,r.bottom))/2
      const p=point({clientX:cx,clientY:cy})
      add(makeBox(doc.items,tool,p.x-kind.w/2,p.y-kind.h/2,snapOn))
    }
  }
  const pct=Math.round(scale*100)
  return <main className="middle">
    <div className="tools">
      <button className={'icon '+(!tool?'active':'')} title="선택 (V)" aria-pressed={!tool} onClick={()=>setTool(null)}><MousePointer2/></button>
      <button className={'icon '+(pan?'active':'')} title="화면 이동 (H)" aria-pressed={pan} onClick={()=>setTool('hand')}><Hand/></button>
      <span className="separator"/>
      <button className="snap" role="switch" aria-label="격자 맞춤" aria-checked={snapOn} title="8px 격자 맞춤 (G)" onClick={()=>setSnap(!snapOn)}>
        <Grid3x3/><span>격자 맞춤</span><i/></button>
      <div className="clip-tools">
        <span className="separator"/>
        <button className="icon" disabled={!ids.length} title="잘라내기 (Ctrl+X)" onClick={cut}><Scissors/></button>
        <button className="icon" disabled={!ids.length} title="복사 (Ctrl+C)" onClick={copy}><Copy/></button>
        <button className="icon" disabled={!canPaste} title="붙여넣기 (Ctrl+V)" onClick={paste}><ClipboardPaste/></button>
      </div>
      <div className="space"/>
      <div className="zoom-group">
      <button className="icon zoom" title="축소" onClick={()=>setZoom(Math.max(0.15,(pct-10)/100))} disabled={pct<=15}><Minus/></button>
      <span className="percent">{pct}%</span>
      <button className="icon zoom" title="확대" onClick={()=>setZoom(Math.min(2,(pct+10)/100))} disabled={pct>=200}><Plus/></button>
      </div>
      <button className="icon frame" title="너비에 맞추기 (0)" onClick={()=>{setZoom(0);viewport.current.scrollLeft=0}}><Maximize/></button>
    </div>
    <div ref={viewport} className={'viewport '+(pan?'pan':adding?'adding':'')+(dragging?' dragging':'')}
      tabIndex={0} aria-label="화면 편집 캔버스" onPointerDown={begin} onPointerMove={update} onPointerUp={end}
      onPointerCancel={cancel} onLostPointerCapture={e=>{if(drag.current?.pointer===e.pointerId)cancel()}}
      onDoubleClick={e=>{if(!tool&&ids.length===1&&document.elementFromPoint(e.clientX,e.clientY)?.closest('.box'))rename()}}
      onContextMenu={e=>{
        if(!sheet.current.contains(e.target))return
        e.preventDefault()
        const hit=e.target.closest('.box')
        if(hit&&!ids.includes(Number(hit.dataset.id)))pick(Number(hit.dataset.id))
        setMenu({left:Math.max(4,Math.min(e.clientX,innerWidth-212)),top:Math.max(4,Math.min(e.clientY,innerHeight-250))})
      }} onScroll={()=>setMenu(null)} onKeyDown={canvasKey}>
      <div className="sheet-wrap" style={{width:WIDTH*scale,'--fit-h':824*scale+'px'}}>
        <div className="sheet-caption" onPointerDown={e=>e.stopPropagation()}>
          <label><Monitor/>
          <select aria-label="구현 대상" value={doc.target||'report'} onChange={e=>{
            const {target,...rest}=doc
            const value=e.target.value
            commit(value==='report'?{...rest,height:Math.max(1200,doc.height)}:{...doc,target:value},ids)
          }}>{Object.entries(targets).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select>
          <ChevronDown/></label>
          <span>{WIDTH} × {actualHeight} px</span></div>
        <div className="report editor-paper" ref={sheet} data-target={doc.target} style={{height:actualHeight*scale,'--grid':8*scale+'px'}}>
          {!shown.length&&!adding&&!preview&&<div className="empty-paper">객체를 끌어 놓거나 선택한 뒤 원하는 크기로 그리세요.</div>}
          {draft?.clone?.map(b=><div key={'old'+b.id} className="copy-origin" style={styleBox(b)}><Artwork b={b} target={doc.target}/></div>)}
          {shown.map((b,i)=>!hidden.has(b.id)&&<Box key={b.id} b={b} target={doc.target} index={shown.length-i} selected={active.has(b.id)} multi={!!group} onPick={pick}/>)}
          {group&&<div className="group-frame" style={styleBox(group)}>
            <span className="flag">{active.size}개 선택</span>
            {handles.map(dir=><i key={dir} className={'handle '+dir} data-dir={dir}/>)}
          </div>}
          {draft?.marquee&&<div className="marquee" style={styleBox(draft.marquee)}/>}
          {editing&&<input key={editing.id} autoFocus className="inline-name" aria-label="캔버스 객체 이름" maxLength={80}
            defaultValue={editing.name} onFocus={e=>e.target.select()} onPointerDown={e=>e.stopPropagation()}
            style={{top:editing.y/WIDTH*100+'cqw',left:'min('+editing.x/WIDTH*100+'%, max(0%, 100% - 236px))'}}
            onKeyDown={e=>{
              if(e.nativeEvent.isComposing)return
              if(e.key==='Enter'||e.key==='Escape'){
                e.preventDefault()
                if(e.key==='Escape')e.target.value=editing.name
                e.target.blur()
                viewport.current.focus({preventScroll:true})
              }
            }}
            onBlur={e=>stopRename(e.target.value)}/>}
          {snapOn&&(adding||draft||preview?.kind==='insert')&&<div className="grid-overlay"/>}
          {preview?.box&&<DropPreview plan={preview} target={doc.target}/>}
        </div>
      </div>
      {height<MAX_HEIGHT&&<button className="extend" onPointerDown={e=>e.stopPropagation()} onClick={grow}><Plus/>아래로 늘리기</button>}
    </div>
    {menu&&<div className="canvas-menu" style={menu}>
      {[[cut,'잘라내기','Ctrl+X'],[copy,'복사','Ctrl+C'],[paste,'붙여넣기','Ctrl+V'],[duplicate,'복제','Ctrl+D'],[rename,'이름 수정','F2'],[remove,'삭제','Delete']].map(([run,label,key])=>
        <button key={key} disabled={run===paste?!canPaste:run===rename?ids.length!==1:!ids.length} onClick={()=>{run();setMenu(null)}}>{label}<kbd>{key}</kbd></button>)}
    </div>}
    {preview?<div className="mode drop-mode" role="status">
      <b>{kindOf(carried).label}</b>
      <span>{effect?'객체 위에 놓아 적용 · 따로 배치하려면 Shift':preview.box?'X '+preview.box.x+'　Y '+preview.box.y:'캔버스에 놓으세요'}</span>
      <kbd>Esc 취소</kbd>
    </div>:adding&&<div className="mode" role="status"><Check/>{kinds[tool.type].variants[tool.variant]} · 원하는 자리에 그리세요<button onClick={()=>setTool(null)}>취소</button></div>}
  </main>
}
