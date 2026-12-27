import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {VectorSquare,ArrowUpRight,ArrowRight,ExternalLink} from 'lucide-react'
import {catalog,groups} from '../src/model.js'
import {outName,preview,escapeText} from '../src/drawing.js'

// Keep remote references only in this browsing page, never in the agent's input.
const sources={
  'weekly': ['Atlassian · Weekly Report','https://www.atlassian.com/software/confluence/templates/end-of-week-status-report/'],
  'minutes': ['Atlassian · Meeting Minutes','https://www.atlassian.com/software/confluence/templates/meeting-notes/'],
  'before-after': ['Atlassian · Design Review','https://www.atlassian.com/software/confluence/templates/design-review/'],
  'a3': ['Lean Enterprise Institute · A3 Thinking Format, p. 9','https://www.lean.org/wp-content/uploads/2024/03/Barton-Malow-learning-session-.pdf#page=9'],
  'quality': ['Microsoft · Supplier Quality','https://learn.microsoft.com/en-us/power-bi/create-reports/sample-supplier-quality'],
  'incident': ['Google SRE · Example Postmortem','https://sre.google/sre-book/example-postmortem/'],
  'spend': ['Microsoft · Procurement Analysis','https://learn.microsoft.com/en-us/power-bi/create-reports/sample-procurement'],
  'sales': ['Microsoft · Opportunity Analysis','https://learn.microsoft.com/en-us/power-bi/create-reports/sample-opportunity-analysis'],
  'margin': ['Microsoft · Customer Profitability','https://learn.microsoft.com/en-us/power-bi/create-reports/sample-customer-profitability'],
  'decision': ['Atlassian · DACI','https://www.atlassian.com/software/confluence/templates/decision/'],
  'experiment': ['Atlassian · Experiment Plan and Results','https://www.atlassian.com/software/confluence/templates/experiment-plan-and-results'],
  'risk': ['Atlassian · Risk Register','https://www.atlassian.com/software/confluence/templates/risk-register']
}
const icon=(Icon,size=16)=>renderToStaticMarkup(createElement(Icon,{size,'aria-hidden':true,strokeWidth:2}))
const first=['before-after','quality','weekly','sales','a3','experiment','spend','minutes','decision','margin','incident','risk']
const sorted=[...catalog].sort((a,b)=>(first.includes(a.key)?first.indexOf(a.key):99)-(first.includes(b.key)?first.indexOf(b.key):99))
function card({key,doc,group,summary}){
  const source=sources[key]
  const name=escapeText(doc.name)
  const sample='examples/'+encodeURIComponent(outName(doc))
  const editor='블루프린트.html#sample='+key
  const ref=source?`<a class="source" href="${source[1]}" target="_blank" rel="noopener noreferrer" title="${escapeText(source[0])} 원문 열기">${source[0].split(' · ')[0]} ${icon(ExternalLink,13)}</a>`:'<span class="source">기본 샘플</span>'
  return `<article data-group="${group}" data-key="${key}">
    <a class="thumbnail" target="_blank" rel="noopener" href="${sample}" aria-label="${name} 설계도 보기">
      <div aria-hidden="true">${preview(doc)}</div>
    </a>
    <div class="caption">
      <div class="details"><span>${group}</span>${ref}</div>
      <h2>${name}</h2><p>${summary}</p>
      <div class="actions">
        <a href="${sample}" target="_blank" rel="noopener">설계도 보기 ${icon(ArrowUpRight)}</a>
        <a href="${editor}" target="_blank" rel="noopener">편집하기 ${icon(ArrowRight)}</a>
      </div>
    </div>
  </article>`
}
export function gallery(drawingCss,galleryCss){
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>보고서 샘플 모음 · 블루프린트</title>
<style>${drawingCss}
${galleryCss}</style></head>
<body>
<header><div class="bound"><b>${icon(VectorSquare,27)}블루프린트</b>
<a href="블루프린트.html" target="_blank" rel="noopener">편집기 열기 ${icon(ArrowUpRight,17)}</a></div></header>
<main class="bound">
  <h1>보고서 샘플 <span aria-live="polite">${catalog.length}개</span></h1>
  <p>원하는 배치를 골라 제목과 설명을 바꿔 보세요. 색상과 글꼴은 사내 AI가 보고서에 맞춰 정합니다.</p>
  <nav aria-label="보고서 분류">${['전체',...groups].map((g,i)=>`<button type="button" aria-pressed="${i===0}">${g}</button>`).join('')}</nav>
  <div class="reports">${sorted.map(card).join('\n')}</div>
  <footer>공개 사례의 정보 구성을 참고해 새로 만든 배치입니다. 기관명을 누르면 외부 원문이 열립니다. 사내에서는 블루프린트.html 한 파일에서도 모든 샘플을 사용할 수 있습니다.</footer>
</main>
<script>
const buttons=document.querySelectorAll('nav button')
const cards=document.querySelectorAll('article')
for(const button of buttons)button.addEventListener('click',()=>{
  const name=button.textContent
  let count=0
  for(const option of buttons)option.setAttribute('aria-pressed',option===button)
  for(const card of cards){
    card.hidden=name!=='전체' && card.dataset.group!==name
    if(!card.hidden)count++
  }
  document.querySelector('h1 span').textContent=count+'개'
})
</script>
</body></html>`
}
