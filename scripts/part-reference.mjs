import {parts,partGroups} from '../src/parts.js'
import {partArt} from '../src/part-art.js'

// Always present for print and for browsers with scripting disabled.
export function reference(){
  const pages=partGroups.flatMap(g=>{
    const items=parts.filter(p=>p.group===g)
    const n=Math.ceil(items.length/10),size=2*Math.ceil(items.length/(2*n))
    return Array.from({length:n},(_,i)=>({g,items:items.slice(i*size,(i+1)*size)}))
  })
  return '<div class="ref">'+pages.map(({g,items},i)=>`<section>
    <header><small>블루프린트　/　디자인 객체 백과사전</small><small>${String(i+1).padStart(2,'0')}　/　${pages.length}</small></header>
    <h2>${g}</h2>
    <div class="ref-list">${items.map(p=>`<article>
      <div>${partArt(p.id,'',true)}</div>
      <h3>${p.ko} <small lang="en">${p.en}</small></h3>
      <p>${p.use}</p>
    </article>`).join('')}</div>
  </section>`).join('')+'</div>'
}
export const referenceCss=`
main.part-browser:empty{display:none}
body:has(main.part-browser:empty){color-scheme:light;background:white}
@media print{:root{color-scheme:light}}
@media screen{main.part-browser:not(:empty)+.ref{display:none}}
.ref,.ref *{box-sizing:border-box}
.ref{margin:0 auto;font:14px/1.48 "Noto Sans KR","Malgun Gothic",sans-serif;color:#20314b;max-width:940px;padding:0 22px 24px}
.ref header{display:flex;justify-content:space-between;border-bottom:1px solid #cad4e9;padding:32px 0 12px}
.ref header small{color:#2654bc;font-weight:650;font-size:14px}
.ref h2{font-size:24px;margin:18px 0}
.ref-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
.ref article{padding:12px 16px;border:1px solid #d8e1ef;border-radius:8px;break-inside:avoid}
.ref article div{height:120px;text-align:center}
.ref h3{margin:6px 0 3px;font-size:17px}
.ref h3 small{font-size:13px;color:#50627d;font-weight:500;margin-left:6px}
.ref p{margin:0;word-break:keep-all}
@media screen and (max-width:640px){.ref-list{grid-template-columns:1fr}}
@page{size:A4;margin:12mm}
@media print{
 main.part-browser{display:none}
 .ref{max-width:none;margin:0;padding:0;font-size:9pt}
 .ref section{break-after:page}
 .ref section:last-child{break-after:auto}
 .ref header{padding:0 0 2mm}
 .ref header small{font-size:10pt}
 .ref h2{font-size:16pt;margin:2.5mm 0}
 .ref h3{font-size:11pt;margin:1mm 0}
 .ref h3 small{font-size:9pt}
 .ref article{height:45mm;padding:2mm 3mm}
 .ref article div{height:25mm}
 .ref-list{gap:3mm}
}
`
