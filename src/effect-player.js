import {effects} from './effects.js'
import {partArt} from './part-art.js'

export function playerControls(id){
  return `<div class="pb-player"><div role="group" aria-label="단계별 보기">${effects[id].steps.map((s,i)=>`<button data-frame="${i}" aria-pressed="${i===1}">${s}</button>`).join('')}</div>
    <button data-play>▶ 재생</button></div>`
}
export function startPlayer(el,id){
  const screen=el.querySelector('.pb-big'),play=el.querySelector('[data-play]')
  const buttons=[...el.querySelectorAll('[data-frame]')]
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)')
  let frame=0,position=1,last=-1
  function stop(){
    cancelAnimationFrame(frame)
    frame=0
    play.textContent=position===2?'↻ 다시 재생':'▶ 재생'
  }
  function show(v){
    position=v
    const index=v<.4?0:v<1.55?1:2
    if(index!==last){
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
      last=index
    }
    screen.innerHTML=partArt(id,'',true,v,screen.closest('.part-browser')?.dataset.look)
  }
  function run(){
    if(frame){stop();return}
    const start=performance.now()
    const from=position===2?0:position
    let prev=-100
    play.textContent='Ⅱ 멈추기'
    function tick(now){
      if(!el.open||!el.isConnected){stop();return}
      const next=Math.max(0,Math.min(2,from+(now-start)/1800))
      if(next===2){show(2);stop();return}
      if(now-prev>=33){
        if(!reduce.matches||position!==Math.floor(next+.5))show(reduce.matches?Math.floor(next+.5):next)
        prev=now
      }
      frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
  }
  buttons.forEach((b,i)=>b.onclick=()=>{show(i);stop()})
  play.onclick=run
  if(!reduce.matches){position=0;run()}
  else show(1)
  return stop
}
