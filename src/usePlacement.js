import {useLayoutEffect,useRef,useState} from 'react'
import {paletteItem,planPlacement,transferredItem} from './placement.js'
import {WIDTH} from './model.js'

const contains=(r,x,y)=>x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom

// Inside the editor pointer capture keeps the original dialog, search and scroll
// position intact on cancellation. A separate dictionary window uses native DnD.
export function usePlacement(sheet,viewport,{doc,snapOn,hidden,complete}){
  const [preview,setPreview]=useState(null)
  const latest=useRef()
  useLayoutEffect(()=>{latest.current={doc,snapOn,hidden,complete}})
  useLayoutEffect(()=>{
    let drag=null,frame=0,blockClick=false
    const controller=new AbortController()
    const listen=(name,fn)=>window.addEventListener(name,fn,{capture:true,signal:controller.signal})
    function reset(){
      const old=drag
      drag=null
      cancelAnimationFrame(frame)
      if(old?.source?.hasPointerCapture(old.pointer))old.source.releasePointerCapture(old.pointer)
      if(old?.active){
        document.body.classList.remove('bp-carrying')
        setPreview(null)
      }
    }
    function plan(){
      const {x,y,tool,shift}=drag
      const paper=sheet.current.getBoundingClientRect()
      const view=viewport.current.getBoundingClientRect()
      if(!contains(view,x,y)||!contains(paper,x,y))return {kind:'outside',tool}
      const scale=paper.width/WIDTH
      const {doc,snapOn}=latest.current
      return planPlacement(doc.items,tool,(x-paper.left)/scale,(y-paper.top)/scale,snapOn,shift,latest.current.hidden)
    }
    function show(){
      cancelAnimationFrame(frame)
      const next=plan()
      setPreview(next)
      if(next.kind==='outside'){drag.edge=null;return}
      const el=viewport.current, r=el.getBoundingClientRect()
      const sx=drag.x<r.left+24?-10:drag.x>r.right-24?10:0
      const sy=drag.y<r.top+28?-10:drag.y>r.bottom-28?10:0
      if(!sx&&!sy){drag.edge=null;return}
      // Crossing an edge on the way in must not shift the intended drop point.
      if(drag.edge?.sx!==sx||drag.edge?.sy!==sy)drag.edge={sx,sy,since:performance.now()}
      const edge=drag.edge
      function scroll(){
        if(!drag||drag.edge!==edge)return
        if(performance.now()-edge.since<240){frame=requestAnimationFrame(scroll);return}
        const {scrollLeft,scrollTop}=el
        el.scrollBy(sx,sy)
        if(scrollLeft!==el.scrollLeft||scrollTop!==el.scrollTop)show()
      }
      frame=requestAnimationFrame(scroll)
    }
    function track(e){
      drag.x=e.clientX
      drag.y=e.clientY
      drag.shift=e.shiftKey
      if(!drag.active){
        drag.active=true
        document.body.classList.add('bp-carrying')
      }
    }
    function finish(e){
      track(e)
      const result=plan()
      reset()
      if(result.kind!=='outside')latest.current.complete(result)
    }

    listen('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return
      blockClick=false
      if(drag)reset()
      const source=e.target.closest('[data-bp-type]')
      if(!source||e.target.closest('.pb-big [data-site],.pb-big [data-wf]'))return
      const {bpType,bpVariant,bpSkin,bpProcess}=source.dataset
      const tool=paletteItem(bpType,bpVariant,bpSkin,bpProcess?JSON.parse(bpProcess):undefined)
      if(!tool)return
      drag={source,tool,pointer:e.pointerId,x:e.clientX,y:e.clientY,active:false}
      source.setPointerCapture(e.pointerId)
    })
    listen('pointermove',e=>{
      if(!drag?.source||drag.pointer!==e.pointerId)return
      if(!(e.buttons&1)){reset();return}
      if(!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return
      blockClick=true
      track(e)
      show()
    })
    listen('pointerup',e=>{
      if(!drag?.source||drag.pointer!==e.pointerId)return
      if(!drag.active){reset();return}
      e.preventDefault()
      finish(e)
    })
    listen('click',e=>{
      // Browsers can dispatch a click on the original card after pointerup.
      if(blockClick&&e.detail!==0){
        e.preventDefault()
        e.stopImmediatePropagation()
        blockClick=false
      }
    })
    for(const name of ['pointercancel','lostpointercapture'])listen(name,e=>{
      if(drag?.source===e.target&&drag.pointer===e.pointerId)reset()
    })
    listen('blur',e=>{if(e.target===window)reset()})
    for(const name of ['keydown','keyup'])listen(name,e=>{
      if(!drag?.active)return
      if(e.key==='Escape'){
        e.preventDefault()
        e.stopImmediatePropagation()
        reset()
      }else if(e.key==='Shift'){
        drag.shift=e.shiftKey
        show()
      }else e.stopImmediatePropagation()
    })
    listen('dragover',e=>{
      if(drag?.source||document.querySelector('dialog[open]'))return
      const tool=transferredItem(e.dataTransfer)
      if(!tool)return
      e.preventDefault()
      if(!drag)drag={tool}
      track(e)
      show()
      e.dataTransfer.dropEffect=plan().kind==='outside'?'none':'copy'
    })
    listen('drop',e=>{
      if(drag?.source||document.querySelector('dialog[open]'))return
      const tool=transferredItem(e.dataTransfer,true)
      if(!tool){reset();return}
      e.preventDefault()
      drag={...drag,tool}
      finish(e)
    })
    listen('dragleave',e=>{if(!drag?.source&&!e.relatedTarget)reset()})
    listen('dragend',()=>{if(!drag?.source)reset()})
    return ()=>{controller.abort();reset()}
  },[sheet,viewport])
  return preview
}
