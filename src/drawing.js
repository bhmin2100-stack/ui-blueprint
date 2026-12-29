import {blockName, variantName, kindOf, WIDTH, pageHeight, tidyName, safeFile, isProgram,targetName} from './model.js'
import {controlArt} from './control-art.js'
import {effectSpec} from './parts.js'
import {isEffect} from './effects.js'
import {skinNote} from './skins.js'
import {settingText,processKinds} from './process-art.js'
import {notes} from './field-notes.js'
export const escapeText = value => String(value).replace(/[&<>"']/g, ch => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[ch])
const rows = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('')
const line = '<svg viewBox="0 0 320 120" preserveAspectRatio="none"><path d="M0 111L46 78 92 91 138 42 184 60 230 38 276 49 320 8" fill="none" stroke="#315ff0" stroke-width="4"/></svg>'
const image = '<svg viewBox="0 0 48 48" stroke="currentColor" fill="none" stroke-width="2.5"><rect x="4" y="6" width="40" height="36" rx="5"/><circle cx="16" cy="18" r="4"/><path d="M5 36 17 26 23 31 34 21 44 31"/></svg>'
export function drawing(b,target) {
  if(b.type==='control')return controlArt(b,target,escapeText(blockName(b)))
  const label=escapeText(blockName(b)), v=b.variant
  const header=`<b class="region-name">${label}</b>`
  const body = () => {
    switch(b.type){
      case 'title': return `<b>${label}</b>`
      case 'metric': {
        const labels = v==='triple' ? (label==='주요 지표' ? ['전체 업무','완료','진행 중'] : [label,'지표 2','지표 3']) : [label]
        return labels.map(l=>`<div><span>${l}</span><strong>—</strong></div>`).join('')
      }
      case 'divider': return '<i></i>'
      case 'area': return `<span>${label}</span>`
      case 'image': return image+`<span>${label}</span>`
      case 'text': return header + `<div class="lines">${rows(v==='bullets'?4:5,i=>`<i style="width:${[100,65,100,90,62][i]}%"></i>`)}</div>`
      case 'table': return header + `<div class="ghost-table">${rows(6,r=>`<div>${rows(4,c=>`<i><span style="width:${r===0?43:[66,75,57,69][c]}%"></span></i>`)}</div>`)}</div>`
      case 'chart':
        if(v==='horizontal'||v==='funnel'){
          const widths=v==='funnel'?[100,83,66,52,38]:[97,83,71,56,48,27]
          return header+'<div class="h-bars">'+widths.map(n=>'<i style="width:'+n+'%"></i>').join('')+'</div>'
        }
        if(v==='paired'){
          const pairs=[[53,72],[73,62],[44,57],[64,87],[41,54]]
          return header+'<div class="plot">'+pairs.map(([a,b])=>'<div><i style="height:'+a+'%"></i><i style="height:'+b+'%"></i></div>').join('')+'</div>'
        }
        return header + (v==='ring' ? '<div class="donut"></div>' :
        `<div class="plot">${v==='line'?line:[19,35,29,45,57,51,70,82].map((n,i)=>`<i style="height:${n}%;opacity:${i===7?1:0.29+i*0.065}"></i>`).join('')}</div>`)
    }
  }
  const tiny=b.h<88 || b.w<140
  const compact=tiny && !['title','divider','area'].includes(b.type)
  return `<div class="art art-${b.type} style-${v} ${compact?'compact':''}">${compact?header:body()}</div>`
}
const ordered = doc => [...doc.items].sort((a,b)=>a.y-b.y || a.x-b.x || a.id-b.id)
export function preview(doc) {
  const h=pageHeight(doc)
  return `<div class="report" style="aspect-ratio:${WIDTH}/${h}">${doc.items.map((b,i)=>
    `<div class="report-block" style="z-index:${doc.items.length-i};left:${b.x/WIDTH*100}%;top:${b.y/h*100}%;width:${b.w/WIDTH*100}%;height:${b.h/h*100}%">${drawing(b,doc.target)}</div>`
  ).join('')}</div>`
}
export const outName = (doc,extension='html') => safeFile(doc.name)+'-설계도.'+(extension==='txt'?'txt':'html')
export const promptFor = (doc,extension) => isProgram(doc)?
  `작업 폴더의 「${outName(doc,extension)}」을 읽고, 객체 명세와 가이드에 맞춰 ${targetName(doc)} 화면을 구현해 줘. 기존 프로젝트의 기술과 공용 부품을 사용해. 부품의 종류·위치·크기·요청한 동작을 유지하고 색상과 글꼴은 화면에 맞게 정해 줘. 그림 속 숫자와 문구는 예시야. 미지정 동작은 먼저 확인하고 실제 실행 결과와 미검증 항목을 구분해 줘.`:
  `작업 폴더의 「${outName(doc,extension)}」을 읽고, 객체의 종류·배치·설명을 지켜 HTML 보고서를 만들어 줘. 색상·글꼴·장식은 가이드와 내용에 맞게 직접 정해 줘. 설계도를 유지하고 report.html로 저장해 줘. 기존 파일은 덮어쓰기 전에 확인해 줘. 없는 자료는 만들지 말고 알려 줘. 1440px와 390px에서 확인한 결과와 미검증을 구분해 줘.`
function instructions(b){
  const ids=new Set(b.effects||[])
  if(b.type==='control'&&isEffect(b.variant))ids.add(b.variant)
  const process=Object.hasOwn(processKinds,b.variant)?'합성 예시 설정 · '+settingText(b.variant,b.settings,b.skin)+'\n'+notes[b.variant].caution:''
  return [b.note,process,b.type==='control'&&'객체 스타일 · '+skinNote(b.skin||'studio'),b.group&&'편집 그룹 '+b.group,...Array.from(ids,id=>'디자인 효과 · '+effectSpec(id))].filter(Boolean).join('\n')
}
export function plainSpec(doc,guide){
  const head=[tidyName(doc.name),targetName(doc)+' · '+WIDTH+' × '+pageHeight(doc)+' px','왼쪽 위 원점 기준 · X, Y, 너비, 높이 순서 · 레이어 1이 가장 앞']
  const rows=ordered(doc).map(b=>`레이어 ${doc.items.indexOf(b)+1} | ${kindOf(b).label} (${variantName(b)}) | ${blockName(b)} | ${b.x}, ${b.y}, ${b.w}, ${b.h} | ${instructions(b)||'동작 미지정'}`)
  return [...head,'',...rows,'',guide].join('\n')
}
export function exportHTML(doc,css,guide) {
  const h=pageHeight(doc)
  const list=ordered(doc).map(b=>{
    const cells=[doc.items.indexOf(b)+1,kindOf(b).label,blockName(b),variantName(b),b.x,b.y,b.w,b.h,instructions(b)||'—']
    return `<tr>${cells.map(c=>`<td>${escapeText(c)}</td>`).join('')}</tr>`
  }).join('\n')
  const name=escapeText(tidyName(doc.name))
  const data=JSON.stringify({format:isProgram(doc)?'program-blueprint-1':'report-blueprint-1',...doc}).replaceAll('<','\\u003c')
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>${name} · ${targetName(doc)} 설계도</title>
<style>
${css}
*{box-sizing:border-box} body{font:16px/1.65 "Noto Sans KR","Malgun Gothic",sans-serif;background:#f4f6fa;color:#172033;margin:0 auto;max-width:1264px;padding:clamp(12px,3vw,32px)}
h1{font-size:24px;margin:0;overflow-wrap:anywhere} h2{font-size:20px;margin:32px 0 12px} p{color:#525f73} .report{box-shadow:0 0 0 1px #d3dae5} section{overflow:auto} table{border-collapse:collapse;background:#fff;font-size:14px;width:100%} th,td{padding:10px 12px;border:1px solid #d5dbe4;text-align:left;min-width:60px;white-space:pre-wrap;overflow-wrap:anywhere} th{background:#e7edf7;white-space:nowrap} td:nth-child(3),td:nth-child(4){min-width:120px} td:last-child{min-width:240px} pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;margin:0;background:white;padding:24px}
</style></head>
<body>
<h1>${name} · 설계도</h1>
<p>${targetName(doc)} · 기준 폭 ${WIDTH}px · 설계 높이 ${h}px · 객체 ${doc.items.length}개<br>그림과 수치는 배치 예시입니다. 실제 내용과 동작은 아래 명세에 따르세요.</p>
${preview(doc)}
<h2>객체 명세</h2>
<p>왼쪽 위 원점 기준 CSS px입니다. 레이어 1이 맨 앞입니다. 배치 그림과 아래 표가 다르면 표를 따르세요.</p>
<section tabindex="0" aria-label="객체 명세"><table>
<thead><tr><th>레이어</th><th>종류</th><th>이름</th><th>영문명 / 유형</th><th>X</th><th>Y</th><th>W</th><th>H</th><th>AI에게 전달할 설명</th></tr></thead>
<tbody>
${list}
</tbody></table></section>
<h2>디자인 가이드</h2>
<pre>${escapeText(guide)}</pre>
<script type="application/json" id="blueprint-data">${data}</script>
</body></html>`
}
