// Original vector sketches. No font, image or icon downloads.
import {byPart} from './parts.js'
import {effectScene} from './effect-art.js'
import {isEffect} from './effects.js'
import {processArt,processKinds,linkedData,linkedPlot} from './process-art.js'
import {analysisRows,exampleLoop,insideLoop,renameRows,defaultFilters,taskMatches} from './workbench.js'
import {slices,methods,projectionValues,projectSlices,planeArt} from './projection.js'
import {tintArt,detailedArt} from './skins.js'
import {paretoData,rangeSummary,readings,siteLabels,wafers,months,mappingData} from './inspection.js'
const ink='#25344c', gray='#60718b', edge='#cad5e5', soft='#eef3fa', cloud='#e3ecff',blue='#295be7',violet='#8769df',teal='#18887c',white='#fff'
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const rect=(x,y,w,h,fill=white,r=5,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`
const path=(d,stroke=ink,width=1.6,fill='none')=>`<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round"/>`
const line=(x,y,x2,y2,c=edge,w=1)=>path(`M${x} ${y}L${x2} ${y2}`,c,w)
const dot=(x,y,r,c=blue,s='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}"/>`
const t=(x,y,s,size=11,c=ink,weight=550,anchor='start')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" font-weight="${weight}" text-anchor="${anchor}">${s}</text>`
const mid=(x,y,s,size=11,c=ink,weight=550)=>t(x,y,s,size,c,weight,'middle')
const group=(x,y,art)=>`<g transform="translate(${x} ${y})">${art}</g>`
const tick=(x,y,c=white)=>group(x,y,path('M-4 0l3 3 5-6',c,1.8))
const down=(x,y)=>group(x,y,path('M-4 -2l4 4 4-4',gray))
const cross=(x,y)=>group(x,y,path('M-3 -3l6 6m0-6l-6 6',gray))
const search=(x,y)=>dot(x,y,5,'none',gray)+line(x+4,y+4,x+8,y+8,gray,1.6)
const row=(x,y,w,c=edge,h=5)=>rect(x,y,w,h,c,2)
const panel=(x=14,y=6,w=188,h=100)=>rect(x,y,w,h,white,7,edge)
const btn=(x,y,w,s,primary=true,h=26)=>rect(x,y,w,h,primary?blue:white,5,primary?blue:edge)+mid(x+w/2,y+h/2+4,s,11,primary?white:ink,630)
const input=(s,tail='',head='')=>panel(17,37,182,38)+head+t(head?53:30,60,s,12,gray)+tail
const box=(x,y,on=true)=>rect(x,y,16,16,on?blue:white,4,on?blue:edge)+(on?tick(x+8,y+8):'')
const chip=(x,y,s,w=53)=>rect(x,y,w,22,cloud,6)+t(x+7,y+15,s,10,blue)+cross(x+w-10,y+11)
const folder=(x,y,c='#91b2ff')=>group(x,y,path('M0 0h6l2 2h8v10H0Z','none',0,c))
const picture=(x,y,w,h,c='#9ab6fa')=>group(x,y,`<svg width="${w}" height="${h}" viewBox="0 0 180 96" preserveAspectRatio="none">${rect(0,0,180,96,'#e6eeff',3)}${dot(132,24,11,'#ffc461')}${path('M0 80L54 20L95 57L128 37L180 86V96H0Z','none',0,c)}${path('M0 67L31 45L84 82L113 62L180 91V96H0Z','none',0,'#4967af')}</svg>`)
const listRows=(x,y,n,step,labels,marked=0)=>repeat(n,i=>rect(x,y+i*step,164,step-2,i===marked?cloud:white,4)+t(x+12,y+step-7+i*step,labels[i],10,i===marked?blue:ink))
function paretoArt(state){
  const {rows,total,count,threshold,unit,covered}=paretoData(state)
  const x=i=>40+33*i,y=n=>87-60*n/total
  const curve=rows.map((r,i)=>[x(i),y(r.running)])
  const cutoff=y(total*threshold/100)
  return panel(2,2,212,108)+t(11,16,unit==='건'?'발생 (건)':'정지 (분)',9,ink,700)+
    rect(60,6,92,14,cloud,6)+mid(106,16,`상위 ${count}개 · ${covered.percent.toFixed(1)}%`,8.5,blue,700)+
    line(160,13,172,13,teal,1.7)+dot(166,13,2.4,white,teal)+t(204,16,'누적 %',9,teal,700,'end')+
    [0,.5,1].map(f=>line(25,y(f*total),187,y(f*total),edge,.6)+
      t(21,y(f*total)+2.6,f*total,7.5,gray,500,'end')+
      t(191,y(f*total)+2.6+(threshold===90&&f===1?-2:threshold===60&&f===.5?2:0),100*f,7.5,gray)).join('')+
    `<path d="M25 ${cutoff}H187" stroke="${gray}" stroke-dasharray="2 2" stroke-width=".7"/>`+
    (threshold===100?'':t(191,cutoff+2.5+(threshold===90?2:threshold===60?-2:0),threshold,7.5,blue,700))+
    rows.map(({label,amount},i)=>rect(x(i)-10,y(amount),20,87-y(amount),i<count?blue:edge,2)+
      mid(x(i),101,label,8.2,i<count?ink:gray,i<count?700:500)).join('')+
    path('M'+curve.join('L'),white,3.4)+path('M'+curve.join('L'),teal,1.6)+
    curve.map(([cx,cy],i)=>dot(cx,cy,i===count-1?3.8:2.3,white,teal)+(i===count-1?dot(cx,cy,2,teal):'')).join('')
}
function statsArt(state){
  const {indices,count,missing,avg,min,max}=rangeSummary(state)
  const start=indices[0],end=indices.at(-1)
  const x=i=>52+51*(i%3),y=i=>26+17*Math.floor(i/3)
  return panel(2,2,212,108)+rect(7,7,202,17,soft,4)+t(11,19,'THK (nm)',8,gray,650)+
    siteLabels.map((s,i)=>mid(x(i)+25,19,s,8.4,ink)).join('')+
    wafers.map((wf,i)=>t(13,38+17*i,wf,9,gray,600)).join('')+
    repeat(2,i=>line(9,43+17*i,207,43+17*i,edge,.6))+
    rect(x(start),y(start),x(end)-x(start)+51,y(end)-y(start)+17,cloud,2,blue)+
    readings.map((v,i)=>t(x(i)+44,y(i)+12,v===null?'—':v.toFixed(1),9.3,indices.includes(i)?blue:ink,600,'end')).join('')+
    rect(x(end)+48,y(end)+14,5,5,blue,1,white)+rect(7,82,202,23,soft,4)+
    t(12,96,`${count}개 · 빈칸 ${missing}`,8.2,gray)+mid(108,96,'평균 '+avg,9,blue,700)+
    t(204,96,count?min+' – '+max:'값 없음',8.1,ink,600,'end')
}
function tearOffArt({detached=1}={}){
  const memo=(x,y)=>group(x,y,t(0,0,'W02',9,blue,700)+row(26,-5,50,edge,4)+
    row(0,8,70,edge,4)+row(0,20,48,edge,4))
  const windowBox=(x,y,w,h)=>rect(x,y+2,w,h,'#17256516',6)+panel(x,y,w,h)+rect(x+2,y+2,w-4,19,soft,4)
  if(!detached)return windowBox(20,10,176,92)+t(32,25,'측정값',9,gray)+
    rect(70,13,45,20,white,4)+mid(92,26,'메모',9,blue,700)+line(73,32,112,32,blue,1.5)+
    memo(36,54)+path('M160 62l14-14m-8 0h8v8M161 51h-5v16h16v-5',blue,1.4)
  return windowBox(5,7,121,81)+rect(10,10,40,19,white,4)+mid(30,23,'측정값',9,ink,650)+
    `<rect x="54" y="11" width="37" height="14" rx="3" fill="${cloud}" stroke="${blue}" stroke-dasharray="3 2"/>`+
    wafers.map((s,i)=>t(14,43+i*16,s,8,gray)+t(72,43+i*16,readings[i*3].toFixed(1),9,ink,600,'end')).join('')+
    windowBox(89,36,121,70)+rect(94,39,47,19,cloud,4)+mid(117,52,'메모',9,blue,700)+
    cross(198,47)+memo(101,73)+
    path('M96 18Q141 8 152 32m-7-3 7 3 2-8',blue,1.8)+
    path('M132 50l2 14 4-4 4 6 3-2-4-6 5-1z',ink,1,white)
}
function linkedArt(state){
  const {series,current,eq,day,processed,measured}=linkedData(state)
  const x=i=>linkedPlot.first+linkedPlot.step*i
  return panel(2,2,212,108)+
    t(10,15,eq+'  /  '+current.lot+' · '+current.wf,8.2,ink,700)+
    t(206,15,'공정 '+processed+' · 계측 '+measured,7.6,gray,600,'end')+
    line(10,21,206,21,edge,.6)+
    rect(x(day)-5,24,10,67,cloud,3)+
    `<path d="M${x(day)} 24V91" stroke="${ink}" stroke-dasharray="2 2" stroke-width=".8"/>`+
    series.map(({name,unit,values,domain:[low,high]},k)=>{
      const y=28+k*36,c=k?'#8566cc':blue
      const points=values.map((v,i)=>[x(i),y+25*(high-v)/(high-low)])
      const curve='M'+points.join('L')
      return t(11,y+4,name,8.5,ink,650)+t(11,y+17,values[day].toFixed(2),12.5,k?'#6544bb':blue,700)+
        t(11,y+26,unit,7.8,gray,550)+
        [high,low].map((v,i)=>t(79,y+2.5+i*25,v,7,gray,500,'end')+line(85,y+i*25,200,y+i*25,edge,.6)).join('')+
        `<path d="${curve}V${y+25}H${x(0)}Z" fill="${c}" opacity=".09"/>`+
        path(curve,c,1.25)+points.map(([cx,cy],i)=>i===day
          ?dot(cx,cy,4.5,white,c)+dot(cx,cy,2.6,c)
          :dot(cx,cy,1.6,white,c)).join('')
    }).join('')+
    t(11,103,'공정일 · 4월',7.6,gray)+rect(x(day)-7,94,14,12,blue,4)+
    repeat(linkedPlot.days,i=>mid(x(i),103,'0'+(i+1),7.5,i===day?white:ink,i===day?700:500))
}
function mappingArt(state){
  const {rows,status,ready}=mappingData(state)
  return panel(2,2,212,108)+t(11,15,'원본 열',8,gray)+t(58,15,'예시 값',8,gray)+
    t(117,15,'가져올 항목',8,gray)+line(10,20,206,20,edge,.6)+
    rows.map(({key,sample,label,error},i)=>{
      const y=33+i*21,c=!error?teal:error==='미연결'?gray:'#b52137'
      return t(11,y+3,key,9,ink,650)+t(58,y+3,sample,8.6,gray)+
        path(`M94 ${y}h11m-3-3 3 3-3 3`,c,1.2)+
        rect(113,y-8,72,16,error?soft:white,4,error?c:edge)+t(118,y+3,label,8.4,error?c:ink,600)+
        path(`M174 ${y-1}l3 3 3-3`,gray,1.25)+dot(199,y,6,c)+
        (error?mid(199,y+3,error==='미연결'?'–':'!',9,white,750):tick(199,y))
    }).join('')+
    rect(7,88,202,17,ready?'#d7f5e9':'#fff4d6',4)+t(12,99.5,status,8.2,ready?'#086149':'#774511',650)+
    t(203,99.5,rows.filter(r=>!r.error).length+' / 3',8,ready?'#086149':'#774511',700,'end')
}
function monthArt({month=2,detail=0}={}){
  const {label,files}=months[month]
  const header=panel(2,2,212,108)+
    (detail?path('M16 9l-5 5 5 5m-5-5h11',blue,1.4):repeat(4,i=>rect(11+i%2*7,8+Math.floor(i/2)*7,5,5,blue,1)))+
    t(29,17,detail?label+' 검사 파일':'월별 검사 파일',10,ink,700)+
    t(204,17,detail?'전체 묶음':months.reduce((n,m)=>n+m.files.length,0)+'개 파일',8.5,detail?blue:gray,600,'end')
  if(detail)return header+files.map(({name,day},i)=>{
    const y=26+20*i
    return (i%2?'':rect(8,y,200,18,soft,4))+
      group(15,y+3,path('M0 0h7l3 3v9H0Z',teal,.9,'#d7f5e9')+path('M7 0v3h3M2 6h6M2 9h6',teal,.8))+
      t(33,y+12,name,9,ink,600)+t(201,y+12,label+' '+day+'일',8,gray,500,'end')
  }).join('')
  return header+months.map((m,i)=>{
    const selected=i===month,c=selected?blue:ink
    return group(10+i%3*67,27+Math.floor(i/3)*40,
      rect(0,0,61,35,selected?cloud:soft,5,selected?blue:'none')+
      folder(6,10,selected?blue:'#91b2ff')+rect(8,13,12,6,white,1)+
      path('M5 15h18l-2 9H7Z','none',0,selected?blue:'#6598fe')+
      t(29,15,m.label,10,c,700)+t(29,27,m.files.length+'개',8,gray))
  }).join('')
}
function workbenchArt(id,state){
  if(id==='linkedCursor')return linkedArt(state)
  if(id==='columnMapping')return mappingArt(state)
  if(id==='semanticZoom')return monthArt(state)
  if(id==='pareto')return paretoArt(state)
  if(id==='rangeStats')return statsArt(state)
  if(id==='tearOff')return tearOffArt(state)
  if(id==='shortcutEditor'){
    const cap=(x,w,key)=>rect(x,40,w,31,edge,6)+rect(x,38,w,30,white,6,edge)+mid(x+w/2,57,key,12,ink,650)
    return panel(5,5,206,102)+t(16,24,'측정 시작',11,ink,700)+t(199,24,'단축키 변경',8,gray,550,'end')+
      rect(15,31,186,47,soft,7)+cap(27,46,'Ctrl')+mid(82,57,'+',12,gray)+cap(91,47,'Shift')+
      mid(147,57,'+',12,gray)+cap(156,32,'M')+
      dot(21,92,6,teal)+tick(21,92)+t(32,95,'사용 가능',9,ink)+
      rect(155,83,45,18,blue,5)+mid(177.5,95,'적용',9,white,650)
  }
  if(id==='savedFilters'){
    return panel(4,3,208,106)+path('M17 12h9v13l-4.5-3-4.5 3Z',blue,1.4,cloud)+
      t(33,22,'저장한 조건',11,ink,700)+t(200,22,'＋ 새로 저장',9,blue,650,'end')+
      line(14,31,202,31)+defaultFilters.map((filter,i)=>{
        const y=46+i*24,on=i===1
        return (on?rect(11,y-13,194,22,cloud,5)+tick(23,y-2,blue):'')+
          t(36,y+1,filter.name,10,on?blue:ink,on?700:500)+
          t(192,y+1,taskMatches(filter).length+'건',9,on?blue:gray,600,'end')
      }).join('')
  }
  if(id==='zProjection'){
    const {start,end,method}=projectionValues(state)
    const result=projectSlices(start,end,method)
    return panel(2,2,212,108)+t(12,18,'원본  ·  Z'+start,9,ink,650)+
      rect(124,7,81,15,cloud,5)+mid(164,18,methods[method]+'  ·  Z'+start+'–'+end,9,blue,700)+
      rect(10,24,84,80,ink,4)+rect(122,24,84,80,ink,4)+
      planeArt(slices[start-1],14,26,76)+planeArt(result,126,26,76)+
      path('M100 58l8-4 8 4-8 4Z M100 63l8 4 8-4 M100 68l8 4 8-4',blue,1.3,cloud)
  }
  if(id==='renamePreview'){
    const files=renameRows('RAW','THK')
    return panel(3,3,210,106)+rect(11,11,82,20,soft,4)+search(22,20)+t(36,24,'RAW',10)+
      path('M101 21h13m-4-4 4 4-4 4',gray,1.3)+rect(123,11,82,20,cloud,4)+
      t(133,24,'THK',10,blue,700)+tick(192,21,blue)+
      t(14,45,'원래 이름',8,gray)+t(124,45,'미리보기',8,gray)+
      files.map(({before,after},i)=>{
        const y=62+19*i,changed=before!==after
        return line(12,y-13,204,y-13,soft)+t(14,y,before,10,ink,500)+
          (changed?path(`M101 ${y-4}h10m-3-3 3 3-3 3`,gray,1.2):'')+
          (changed?rect(121,y-10,24,13,cloud,3):'')+t(124,y,after,10,changed?blue:gray,changed?700:500)
      }).join('')
  }
  if(id==='pinColumn'){
    const pin=path('M66 10h7l-1 2v4l2 2h-9l2-2v-4zM69.5 18v4',blue,1.2,cloud)
    return panel(3,3,210,106)+rect(5,5,206,20,soft,4)+rect(5,5,76,94,cloud,4)+
      t(12,18,'LOT / WF',9,blue,700)+pin+t(90,18,'RUN',9,gray)+
      t(161,18,'RF (W)',8,gray,600,'end')+t(203,18,'THK (nm)',8,gray,600,'end')+
      analysisRows.slice(0,4).map(({label,run,power,thk},i)=>{
        const y=38+18*i
        return line(6,y+5,210,y+5,edge,.5)+t(12,y,label,9,ink,650)+t(90,y,run,9,gray)+
          t(161,y,power.toFixed(1),9,ink,500,'end')+t(203,y,thk.toFixed(2),9,ink,600,'end')
      }).join('')+line(81,6,81,98,blue,1.3)+row(88,101,116,soft,3)+row(124,101,48,gray,3)
  }
  if(id==='lasso'){
    const loop=state?.loop??exampleLoop
    const ids=state?.ids??new Set(analysisRows.filter(p=>insideLoop(p,loop)).map(p=>p.key))
    return panel(2,2,212,108)+t(11,16,'THK (nm)',9,ink,700)+
      rect(148,6,58,14,cloud,7)+mid(177,16,ids.size+' / '+analysisRows.length+' WF',8,blue,700)+
      repeat(4,i=>line(30,34+18*i,201,34+18*i,edge,.55)+t(25,37+18*i,104-2*i,8,gray,500,'end'))+
      repeat(4,i=>mid(49+38*i,102,38+i*2,8,gray)+line(49+38*i,24,49+38*i,90,soft,.65))+
      t(204,102,'mTorr',8,gray,500,'end')+
      (loop.length?`<polygon points="${loop.join(' ')}" fill="${blue}" fill-opacity=".10" fill-rule="evenodd" stroke="${blue}" stroke-width="1.2" stroke-linejoin="round" stroke-dasharray="3 1.5"/>`:'')+
      analysisRows.map(({x,y,key})=>ids.has(key)
        ?dot(x,y,2.8,white,blue)+dot(x,y,1.6,blue)
        :dot(x,y,2.1,ids.size?gray:teal)).join('')
  }
}
function controls(k,name){
  switch(k){
    case 'button':return rect(50,34,116,44,blue,9)+mid(108,61,name||'저장하기',14,white,650)
    case 'switch':return rect(42,40,56,32,blue,16)+dot(82,56,12,white)+t(112,61,name||'자동 저장',13)
    case 'check':return box(44,48)+t(70,61,name||'선택한 항목만',13)
    case 'radio':return dot(39,56,9,white,blue)+dot(39,56,5)+t(58,61,'자동',13)+dot(123,56,9,white,edge)+t(142,61,'수동',13)
    case 'slider':case 'range':return row(21,53,174,'#dbe4f5',6)+row(k==='slider'?21:65,53,k==='slider'?113:69,blue,6)+dot(134,56,10,blue)+dot(134,56,4,white)+(k==='range'?dot(65,56,10,blue)+dot(65,56,4,white):'')
    case 'segments':return rect(14,36,188,40,'#e8edf6',9)+rect(18,40,60,32,white,7)+['일간','주간','월간'].map((s,i)=>mid(48+i*61,61,s,12,i?gray:blue,650)).join('')
    case 'icon':return rect(84,32,48,48,cloud,10)+path('M108 42l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z',blue,1.8)
    case 'split':return btn(35,35,146,name||'내보내기',true,42)+line(146,36,146,76,'#719bfb')+path('M159 54l5 5 5-5',white)
    case 'checks':return rect(46,19,16,16,blue,4)+line(50,27,58,27,white,2)+t(72,32,'전체 선택')+box(61,47)+t(87,60,'항목 1')+box(61,74,false)+t(87,87,'항목 2')
    case 'rating':return repeat(5,i=>group(40+i*34,56,path('M0 -14l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1Z','none',0,i<4?'#f2a11d':edge)))
    case 'input':return input(name||'이름을 입력하세요')+line(25,47,25,65,blue,1.5)
    case 'find':return input(name||'검색어 입력','',search(34,54))
    case 'number':return input('12.50',line(164,37,164,75)+line(164,56,199,56)+down(181,65)+path('M177 49l4-4 4 4',gray))
    case 'select':return input(name||'모든 항목',down(179,56))
    case 'combo':return input(name||'측정 도구',down(179,56))+line(83,46,83,65,blue)
    case 'multi':return input('',chip(25,45,'검사')+chip(84,45,'분석')+down(181,56))
    case 'memo':return panel(19,18,178,76)+t(32,41,name||'메모를 입력하세요',11,gray)+path('M182 89l9-9m-3 9l3-3',edge)
    case 'password':return input('••••••••',path('M163 56q11-14 22 0-11 14-22 0Z',gray)+dot(174,56,3,gray))
    case 'color':return input('#295BE7',down(181,56),rect(26,45,20,22,blue,4))
    case 'upload':return `<rect x="15" y="13" width="186" height="86" rx="7" fill="#f4f7ff" stroke="#7f9ceb" stroke-dasharray="4 3"/>`+path('M108 59V31m-10 10 10-10 10 10m-25 12v10h30V53',blue,2)+mid(108,83,name||'파일을 여기에 놓기',11,blue)
  }
}
// Zone coordinates use six columns and two rows in both the thumbnail and the demo.
export const windowLayouts=[
  {name:'반반',zones:[['왼쪽',0,0,3,2],['오른쪽',3,0,3,2]]},
  {name:'큰 창과 작은 창',zones:[['왼쪽',0,0,4,2],['오른쪽',4,0,2,2]]},
  {name:'세 칸',zones:[['왼쪽',0,0,3,2],['오른쪽 위',3,0,3,1],['오른쪽 아래',3,1,3,1]]}
]
function layoutArt({layout=2,zone=1}={}){
  const miniatures=windowLayouts.map(({zones},i)=>group(13+i*65,42,
    zones.map(([,x,y,w,h],j)=>{
      const active=i===layout&&j===zone
      return rect(x*10,y*23,w*10-3,h*23-3,active?blue:soft,3,active?blue:edge)+
        (active?tick(x*10+w*5-1,y*23+h*11.5-1):'')
    }).join('')
  )).join('')
  return panel(4,9,208,86)+t(15,29,'창 배치',12,ink,700)+
    rect(176,14,25,20,cloud,4)+rect(184,19,9,9,'none',1,blue)+miniatures
}
function menus(k,value){
  switch(k){
    case 'snapLayouts':return layoutArt(value)
    case 'jumpList':return panel(32,3,152,88)+t(45,18,'고정됨',10,gray)+folder(45,24)+t(69,34,'월간 점검')+
      path('M163 23l6 6-2 1-4 4v3l-8-8h3l4-4Z M159 33l-5 5',blue,1.3,cloud)+
      line(43,43,172,43)+t(45,58,'최근 사용',10,gray)+rect(39,62,138,22,cloud,4)+folder(45,67,blue)+t(69,78,'측정 결과',11,blue)+
      rect(14,94,188,16,soft,4)+repeat(3,i=>rect(80+i*22,96,12,12,[gray,blue,teal][i],3))+line(101,110,115,110,blue,2)
    case 'keyTips':return panel(7,29,202,47)+['파일','편집','보기','도움말'].map((s,i)=>{
      const x=34+i*49
      return mid(x,56,s,12)+(value===false?'':rect(x-11,63,22,20,ink,4)+mid(x,77,'FEVH'[i],12,white,650))
    }).join('')
    case 'menubar':return panel(4,39,208,34)+['파일','편집','보기','도구','도움말'].map((s,i)=>mid(24+i*41,60,s,11)).join('')
    case 'toolbar':return panel(4,35,208,42)+folder(19,50,blue)+path('M55 50h13v14H55zM58 50v5h7v-5M59 64v-5h5v5')+line(84,44,84,68)+path('M100 54q18-8 17 8M100 54l5-6m-5 6 7 3M151 54q-18-8-17 8M151 54l-5-6m5 6-7 3')+search(181,54)
    case 'sidebar':return panel(40,3,136,106)+repeat(4,i=>rect(47,10+i*23,122,22,i===1?cloud:white,4)+rect(55,16+i*23,10,10,i===1?blue:edge,2)+t(75,25+i*23,['홈','프로젝트','작업 내역','설정'][i],11,i===1?blue:ink))
    case 'tree':return panel(32,3,152,106)+down(46,20)+folder(58,14)+t(81,24,'프로젝트')+path('M48 32v60h12M48 46h12M48 69h12',edge,1.3)+rect(64,34,110,22,cloud,4)+repeat(3,i=>folder(70,40+i*23,i?edge:blue)+t(93,50+i*23,['원본','측정 결과','보관함'][i],10,i?ink:blue))
    case 'tabs':return line(9,70,207,70)+line(12,70,70,70,blue,3)+['일반','표시','고급'].map((s,i)=>mid(41+67*i,56,s,13,i?gray:blue,620)).join('')
    case 'crumb':return t(8,60,'홈',12,gray)+path('M36 51l5 5-5 5M118 51l5 5-5 5',gray)+t(54,60,'프로젝트',12,gray)+t(138,60,'검사 기록',12)
    case 'pages':return repeat(5,i=>btn(13+i*39,40,32,['‹','1','2','3','›'][i],i===2,32))
    case 'steps':return line(33,46,183,46,edge,3)+line(33,46,108,46,blue,3)+repeat(3,i=>dot(33+i*75,46,14,i===2?soft:blue)+mid(33+i*75,50,i+1,12,i===2?gray:white)+mid(33+i*75,81,['선택','검토','완료'][i]))
    case 'context':return panel(33,4,150,104)+repeat(4,i=>rect(39,10+i*23,138,22,i===0?cloud:white,4)+t(49,25+i*23,['복사','붙여넣기','이름 바꾸기','삭제'][i],10,i===3?'#b83b3b':ink)+t(134,25+i*23,['Ctrl C','Ctrl V','F2','Del'][i],9,gray))
    case 'command':return panel()+search(32,22)+t(49,26,'명령 찾기',11,gray)+line(15,39,201,39)+listRows(26,45,3,19,['새 창 열기','파일 저장','창 닫기'])
    case 'window':return panel(4,40,208,32)+rect(13,51,11,11,blue,3)+t(31,60,'작업 공간')+line(139,56,148,56,gray)+rect(165,52,8,8,white,0,gray)+cross(197,56)
    case 'status':return rect(4,42,208,28,soft)+dot(16,56,4,teal)+t(25,60,'준비',10)+t(88,60,'X 24  Y 80',10,gray)+t(175,60,'100%',10)
    case 'splitter':return panel()+rect(20,12,56,88,cloud,3)+rect(88,12,107,88,soft,3)+line(82,7,82,105)+repeat(3,i=>dot(82,49+i*7,1.5,gray))
    case 'dock':case 'drawer':return panel()+rect(18,10,178,92,soft,4)+rect(104,9,94,94,white,3,edge)+t(112,25,'세부 설정',10)+cross(188,21)+repeat(3,i=>row(112,38+i*17,64-i*9))+(k==='drawer'?btn(145,78,44,'확인',true,19):path('M166 17h8l-2 4 3 3h-10l3-3-2-4m4 7v4',blue,1))
    case 'property':return panel(30,4,156,104)+t(42,21,'속성',12)+line(108,30,108,107)+repeat(4,i=>line(30,29+i*19,186,29+i*19)+t(42,42+i*19,['너비','높이','배율','잠금'][i],10,gray)+t(119,42+i*19,['320 px','240 px','100%','해제'][i],10))
    case 'group':return panel(20,17,176,81)+rect(29,7,70,20,white,0)+t(34,21,'표시 옵션')+box(40,37)+t(67,50,'눈금 표시')+box(40,66,false)+t(67,79,'가이드 표시')
    case 'accordion':return panel()+t(26,25,'기본 설정')+down(180,21)+row(27,38,130)+row(27,51,84)+line(14,69,202,69)+t(26,92,'고급 설정')+path('M178 83l5 5-5 5',gray)
    case 'ribbon':return panel(5,19,206,74)+t(18,36,'홈',11,blue)+t(55,36,'삽입')+t(103,36,'보기')+line(6,42,210,42)+repeat(4,i=>rect(24+i*49,50,19,16,i===0?blue:edge,3)+mid(34+i*49,82,['붙여넣기','복사','편집','찾기'][i],10))
    case 'scroll':return row(103,6,10,soft,100)+row(103,26,10,'#8c9db7',39)
  }
}
function data(k,name){
  switch(k){
    case 'transfer':return panel(6,8,83,96)+panel(127,8,83,96)+t(16,27,'사용 가능',10,gray)+t(137,27,'선택됨 · 2',10,gray)+
      rect(11,34,73,20,cloud,3)+t(18,48,'담당자',11,blue)+t(18,69,'우선순위')+t(18,90,'수정일')+
      t(139,48,'작업명')+t(139,69,'상태')+btn(96,31,24,'→',true,22)+btn(96,60,24,'←',false,22)
    case 'grid':case 'pivot':case 'treegrid':{
      const cols=k==='pivot'?['분류','1월','2월','합계']:['항목','수량','상태','담당']
      const data=k==='pivot'?[['A','5','10','15'],['B','2','7','9'],['합계','7','17','24']]:[['검사 A','12','완료','A팀'],['검사 B','8','대기','B팀'],['검사 C','4','완료','A팀']]
      return panel(5,6,206,100)+rect(6,7,204,23,soft,4)+[cols,...data].map((cells,i)=>
        (i===2&&k==='grid'?rect(6,55,204,23,cloud,0):'')+
        cells.map((c,j)=>t(j?24+j*46:15+(k==='treegrid'&&i?i===1?14:21:0),23+i*24,c,10,i===0?gray:ink,i?500:680)).join('')+
        (i<3?line(6,30+i*24,210,30+i*24):'')).join('')+(k==='treegrid'?down(19,43)+path('M20 54v33h10M20 65h10',edge):'')
    }
    case 'list':return panel()+listRows(26,12,4,23,['원본 파일','분석 결과','내보내기','보관함'],1)
    case 'card':return panel()+rect(27,20,30,30,cloud,6)+folder(34,29,blue)+t(67,33,'분석 프로젝트',12)+t(67,48,'파일 12개',10,gray)+row(28,67,152)+row(28,81,102)
    case 'kanban':return repeat(3,i=>rect(3+i*71,6,66,100,soft,6)+mid(36+i*71,22,['대기','진행','완료'][i],10)+repeat([2,1,2][i],j=>rect(7+i*71,30+j*34,58,29,white,4,edge)+row(13+i*71,37+j*34,24,[blue,violet,teal][i],4)+row(13+i*71,47+j*34,42,edge,4)))
    case 'timeline':return line(43,23,43,87)+repeat(3,i=>dot(43,23+i*32,5,i===2?blue:edge)+t(60,27+i*32,['파일 등록','검토 요청','검토 완료'][i])+t(143,27+i*32,['09:10','10:20','10:45'][i],10,gray))
    case 'metricBox':return panel(25,11,166,90)+t(40,37,name||'완료 건수',12,gray)+t(38,78,'128',30,ink,710)+t(132,76,'+12%',13,teal)
    case 'badge':return rect(66,40,84,32,'#d7f5e9',16)+dot(85,56,4,teal)+t(97,61,name||'완료',13,'#086149',650)
    case 'progress':return row(11,51,151,soft,10)+row(11,51,101,blue,10)+t(174,60,'67%',12,blue)
    case 'dialog':return panel()+t(28,31,'변경 사항을 저장할까요?',12,ink,650)+t(28,51,'저장한 후 창을 닫습니다.',10,gray)+btn(81,70,48,'취소',false)+btn(136,70,52,'저장')
    case 'banner':return rect(10,33,196,46,'#fff4d6',7,'#eed59a')+dot(31,56,10,'#ffde85')+mid(31,60,'!',12,'#794c0d',700)+t(49,60,name||'필수 항목을 확인하세요',11,'#774511')
    case 'toast':return rect(16,34,184,44,ink,7)+dot(38,56,10,'#189e7f')+tick(38,56)+t(58,60,name||'저장했습니다',12,white)+cross(183,56)
    case 'tip':return rect(53,14,110,34,ink)+path('M100 47h16l-8 8Z',ink,1,ink)+mid(108,36,'확대  Ctrl +',12,white)+search(106,78)
    case 'popover':return panel(35,8,146,66)+t(50,31,'투명도',11)+row(50,49,112)+row(50,49,72,blue)+dot(122,51,6)+path('M100 74h16l-8 8Z',edge,1,white)+repeat(3,i=>dot(98+i*10,94,2.4,gray))
    case 'spinner':return dot(60,56,15,'none',edge)+path('M60 41a15 15 0 0115 15',blue,4)+t(87,61,'처리 중',13)
    case 'empty':return folder(93,23)+search(113,38)+mid(108,65,'검색 결과가 없습니다',12)+mid(108,87,'조건 초기화',10,blue)
    case 'error':return rect(22,23,172,35,white,6,'#d54750')+t(35,45,'123',12)+t(23,79,'1 ~ 100 사이로 입력하세요',11,'#b52137')
    case 'errorSummary':return rect(8,11,200,90,white,6,'#d74851')+rect(8,11,5,90,'#bf2542',2)+
      dot(31,31,8,'#b52137')+mid(31,35,'!',12,white,800)+t(45,35,'수정할 항목 2개',13,ink,700)+
      ['이름을 입력하세요','수량은 1 이상의 정수로 써 주세요'].map((s,i)=>{
        const y=59+23*i
        return dot(30,y-4,1.7,ink)+t(40,y,s,10,blue)+line(40,y+3,i?179:118,y+3,blue)+t(188,y,'↗',12,blue)
      }).join('')
    case 'log':return rect(6,10,204,92,'#19263c',7)+['09:10   파일 열기','09:11   분석 시작','09:12   결과 12건','09:12   처리 완료'].map((s,i)=>t(21,31+i*19,s,11,i===3?'#78e1c2':'#e0eaff')).join('')
  }
}

function business(k){
  const dateIcon=rect(174,49,14,14,white,2,gray)+line(174,53,188,53,gray)+path('M178 46v4m6-4v4',gray)
  switch(k){
    case 'ruleBuilder':return panel(6,4,204,104)+rect(15,12,74,21,cloud,5)+t(23,26,'모두 일치',10,blue,700)+down(78,22)+
      t(139,26,'＋ 조건 추가',10,blue,650)+path('M24 34V82H34M24 51H34',edge,1.4)+
      [['상태','같음','진행 중'],['우선순위','같음','높음']].map((fields,i)=>group(34,39+31*i,
        fields.map((s,j)=>rect(j*53,0,49,24,j===2?cloud:soft,4)+mid(j*53+24,16,s,10,j===2?blue:ink)).join('')+cross(164,12)
      )).join('')
    case 'calendar':return panel(44,2,128,108)+mid(108,18,'4월',11)+line(51,26,164,26)+repeat(30,i=>{
      const x=59+16*(i%7),y=38+15*Math.floor(i/7)
      return (i===15?dot(x,y-3,7):'')+mid(x,y,i+1,9,i===15?white:ink)
    })
    case 'date':return input('2026-04-16',dateIcon)
    case 'dateRange':return panel(4,37,208,38)+t(13,60,'2026.04.01   –   2026.04.30',11)+dateIcon
    case 'time':return input('오후 02:30',dot(178,56,9,white,gray)+path('M178 50v6l5 2',gray))
    case 'gantt':return panel(4,6,208,100)+repeat(4,i=>line(68+i*36,7,68+i*36,105)+mid(86+i*36,22,i+1+'주',9,gray)+t(14,43+i*18,['조사','설계','제작','검증'][i],10)+rect([71,91,125,164][i],34+i*18,[37,59,48,37][i],11,[blue,violet,teal,blue][i],3))
    case 'schedule':return panel(4,6,208,100)+repeat(5,i=>mid(27+i*40,21,['월','화','수','목','금'][i],10)+line(47+i*40,7,47+i*40,106)+line(5,29+i*15,211,29+i*15))+repeat(5,i=>rect(10+i*40,[31,61,46,32,77][i],34,[27,41,26,41,25][i],[cloud,'#b9e8e1','#d9cfff',cloud,'#c5d9fd'][i],3))
    case 'filters':return panel(3,39,70,34)+t(13,60,'상태',11)+down(59,56)+panel(78,39,71,34)+t(87,60,'기간',11)+down(135,56)+btn(154,39,59,'조회',true,34)
    case 'chips':return chip(13,45,'진행 중',62)+chip(80,45,'4월',50)+chip(135,45,'선택됨',65)
    case 'path':return panel(4,39,129,34)+t(14,60,'파일 선택…',11,gray)+btn(138,39,74,'찾아보기',false,34)
    case 'code':return rect(7,6,202,100,'#202d46',7)+['function draw() {','    const x = 24','    return x * 2','}'].map((s,i)=>t(19,28+i*19,i+1,10,'#9facc2')+t(43+(i===1||i===2?12:0),28+i*19,s,12,['#a6c6ff','#d8d9fc','#83e2d6',white][i])).join('')
  }
}
const axes=repeat(4,i=>line(18,16+i*26,199,16+i*26,'#dbe4ef'))
const defaultTrend='M18 81L42 58 67 69 92 39 119 50 145 34 170 42 199 17'
function graphs(k,value){
  if(k==='brush'){
    const [a,b]=value??[25,65],left=18+a*1.8,right=18+b*1.8
    return axes+path(defaultTrend,gray,2)+rect(left,10,right-left,84,'#3768ed30',0)+
      [left,right].map(x=>line(x,10,x,94,blue,1.5)+rect(x-3,43,6,18,white,2,blue)).join('')+
      mid(108,108,a+' – '+b+' s',11,blue,650)
  }
  const trend=value==null?defaultTrend:defaultTrend.replace('199 17','199 '+(94-value))
  switch(k){
    case 'bars':case 'stack':case 'hist':{
      const ns=k==='hist'?[11,16,27,44,67,81,61,48,35,20,12,8]:[29,50,38,72,47,60,81]
      if(value!=null)ns[ns.length-1]=value
      const dx=180/ns.length
      return axes+ns.map((h,i)=>{
        const x=20+i*dx,w=dx-(k==='hist'?1:7)
        return rect(x,94-h,w,h,k==='stack'?blue:i===ns.length-1?blue:'#89aafa',2)+(k==='stack'?rect(x,94-h,w,h*.42,'#7ad6c7',2):'')
      }).join('')
    }
    case 'spark':case 'lineplot':case 'areaPlot':return (k==='spark'?'':axes)+(k==='areaPlot'?path(trend+'V94H18Z','none',0,cloud):'')+path(trend,blue,3)+(k==='lineplot'?dot(92,39,4,white,blue)+dot(170,42,4,white,blue):'')
    case 'pie':case 'donut':{
      const pct=value??64, a=Math.PI*2*pct/100
      const ends=(r,theta)=>(108+r*Math.sin(theta))+' '+(56-r*Math.cos(theta))
      return dot(108,56,45,'#a9bfff')+path('M108 56V11A45 45 0 '+(pct>50?1:0)+' 1 '+ends(45,a)+'Z',white,1.5,blue)+(k==='donut'?dot(108,56,25,white)+mid(108,61,pct+'%',13):'')
    }
    case 'gauge':{
      const pct=value??75, a=Math.PI*pct/100
      return path('M42 88a66 66 0 0 1 132 0',soft,16)+path('M42 88A66 66 0 0 1 '+(108-66*Math.cos(a))+' '+(88-66*Math.sin(a)),blue,16)+mid(108,86,pct+'%',22,ink,700)
    }
    case 'radar':return [1,.7,.4].map(n=>`<g transform="translate(108 56) scale(${n})">${path('M0 -49L53 -15 30 44-30 44-53-15Z',edge,1)}</g>`).join('')+path('M108 14L146 45 130 88 91 79 57 41Z',blue,2,'#bed1ff99')+path('M108 31L160 41 121 75 83 93 87 50Z',teal,2,'#b0e7de77')
    case 'funnelPlot':return repeat(5,i=>{const x=16+i*14,y=10+19*i;return path(`M${x} ${y}H${216-x}l-12 16H${x+12}Z`,'none',0,[blue,'#507aea','#7097f3','#90b1fb','#b9ceff'][i])})
    case 'bubble':case 'scatter':return axes+repeat(k==='bubble'?10:37,i=>dot(34+i*47%149,84-(i*47%149)*.38+Math.sin(i*3.82)*16,k==='bubble'?5+i*7%13:3,i%3?'#376debaf':'#20aa91bc'))
    case 'heat':return repeat(60,i=>rect(20+i%10*18,8+Math.floor(i/10)*16,16,14,['#dae9ff','#b7d3ff','#8db7ff','#5e91ec','#396ee1','#2153bc'][Math.floor(5*Math.abs(Math.sin(i*.12+i%10*.34)))],2))
    case 'boxplot':return axes+repeat(5,i=>group(36+i*36,i*9%26,line(0,12,0,74,blue)+line(-6,12,6,12,blue)+line(-6,74,6,74,blue)+rect(-10,24,20,34,cloud,1,blue)+line(-10,36+i*3,10,36+i*3,blue,2)))
    case 'wave':return axes+repeat(8,i=>line(18+i*25,16,18+i*25,94,soft))+path('M18 55'+Array.from({length:180},(_,i)=>'L'+(19+i)+' '+(55+Math.sin(i*.31)*Math.sin(i*.043)*37).toFixed(1)).join(''),blue,1.9)
    case 'band':return axes+line(18,29,199,29,'#dc7850')+line(18,79,199,79,'#dc7850')+path('M18 50L46 40 72 61 106 21 127 37 151 65 174 49 197 56',blue,2.7)+dot(106,21,4,'#db552f')
    case 'colorbar':return repeat(12,i=>rect(12+i*16,42,16,16,`hsl(${222-i*18},78%,${55+i%3*4}%)`,0))+t(12,75,'0',10)+mid(108,75,'50',10)+t(185,75,'100',10)
    case 'legend':return repeat(3,i=>dot(25+i*65,56,6,[blue,teal,violet][i])+t(37+i*65,60,['기준','측정','결과'][i],11))
  }
}
// A small, deterministic grayscale test image. The mask and histogram share the same pixels.
const samplePixels=Array.from({length:18*15},(_,i)=>{
  const x=i%18,y=Math.floor(i/18)
  const light=(cx,cy,r)=>Math.max(0,1-Math.hypot(x-cx,y-cy)/r)
  return Math.min(255,26+(x*7+y*11)%22+Math.round(227*light(5,5,5)+159*light(13,4,3)+205*light(11,11,4)))
})
export function maskCount(min,max){
  return samplePixels.filter(v=>v>=min&&v<=max).length
}
function sampleImage(left,top,size,highlight){
  const groups=new Map()
  for(const [i,v] of samplePixels.entries()){
    const color=highlight?.(v)?'#ff545b':'rgb('+v+','+v+','+v+')'
    const tile=`M${left+size*(i%18)} ${top+size*Math.floor(i/18)}h${size}v${size}h-${size}Z`
    groups.set(color,(groups.get(color)||'')+tile)
  }
  const image=[...groups].map(([color,d])=>path(d,'none',0,color)).join('')
  return '<g shape-rendering="crispEdges">'+image+'</g>'
}
function thresholdArt({min=128,max=255,overlay=true}={}){
  const image=sampleImage(8,11,6,v=>overlay&&v>=min&&v<=max)
  const bins=Array(16).fill(0)
  for(const v of samplePixels)bins[Math.floor(v/16)]++
  const chart=bins.map((n,i)=>{
    const h=32*n/Math.max(...bins)
    return rect(128+i*5,68-h,4,h,overlay&&16*i<=max&&16*i+15>=min?'#d33649':'#8293a9',1)
  }).join('')
  return image+mid(168,21,overlay?'선택 밝기':'원본 보기',10,gray)+
    mid(168,35,min+' – '+max,12,ink,700)+chart+line(126,69,209,69)+
    rect(127,77,82,22,overlay?'#ffe8eb':soft,5)+mid(168,92,maskCount(min,max)+' px',12,overlay?'#af1936':ink,750)
}
export const profileRow=y=>samplePixels.slice(y*18,y*18+18)
const grayscaleSample=sampleImage(5,18,5)
function profileArt({x=5,y=5}={}){
  const values=profileRow(y),sy=20.5+y*5
  const height=v=>90-68*v/255
  const curve=values.map((v,i)=>(i?'L':'M')+(123+i*5)+' '+height(v).toFixed(2)).join('')
  return grayscaleSample+line(5,sy,95,sy,'#36f8ec',1.6)+dot(7.5+x*5,sy,3.5,'#23e9dc',ink)+
    t(5,12,'원본',9,gray)+t(123,12,'밝기',9,gray)+
    repeat(3,i=>line(123,22+i*34,208,22+i*34,edge))+
    t(119,25,'255',9,gray,500,'end')+t(119,93,'0',9,gray,500,'end')+
    line(123+x*5,22,123+x*5,90,'#148e92')+path(curve,blue,2)+dot(123+x*5,height(values[x]),3.5,blue,white)+
    t(123,104,'0',9,gray)+t(208,104,'17 px',9,gray,500,'end')+t(5,105,'Y = '+y+' px',9,ink)
}
function measure(k,value){
  const img=picture(14,5,188,102), nodes=[[62,26],[145,26],[62,82],[145,82]]
  switch(k){
    case 'lineProfile':return profileArt(value)
    case 'threshold':return thresholdArt(value)
    case 'viewer':return img+rect(160,82,37,20,ink,3)+mid(179,96,'100%',10,white)
    case 'thumbs':return repeat(4,i=>rect(2+i*54,30,50,52,white,3,i===1?blue:edge)+picture(5+i*54,33,44,46,['#71c6cd','#7d9cea','#9e87d7','#74a2cf'][i]))
    case 'zoom':return btn(26,39,34,'−',false,34)+panel(66,39,84,34)+mid(108,61,'100%',13)+btn(156,39,34,'+',false,34)
    case 'layers':return panel(26,4,164,104)+repeat(3,i=>group(32,10+32*i,rect(0,0,152,30,i===0?cloud:white)+dot(16,15,6,white,gray)+dot(16,15,2,ink)+rect(34,6,24,18,[blue,teal,edge][i],3)+t(72,19,['선택 영역','측정선','원본'][i])))
    case 'roi':return img+rect(62,26,83,56,'#1755f033',0,blue)+nodes.map(([x,y])=>rect(x-3,y-3,6,6,white,0,blue)).join('')
    case 'compare':{
      const w=1.88*(value??50)
      return img+'<svg x="14" y="5" width="'+w+'" height="102" overflow="hidden">'+picture(0,0,188,102,'#a7c5b8')+'</svg>'+group(14+w,0,line(0,5,0,107,white,3)+dot(0,56,13,white,edge)+path('M-4 52l-4 4 4 4m8-8 4 4-4 4',blue))
    }
    case 'ruler':{
      const dx=value??160
      return line(28,84,28+dx,26,blue,2.5)+dot(28,84,5)+dot(28+dx,26,5)+t(111,84,Math.hypot(dx,58).toFixed(1)+' px',12,blue)
    }
    case 'angle':{
      const deg=value??55.3, a=Math.PI*deg/180
      const x=r=>79+r*Math.cos(a),y=r=>95-r*Math.sin(a)
      return path('M'+x(82)+' '+y(82)+'L79 95H192',blue,2.4)+path('M'+x(30)+' '+y(30)+'A30 30 0 0 1 109 95',teal,2)+dot(x(82),y(82),4)+dot(79,95,4)+dot(192,95,4)+t(151,49,deg+'°',13,teal)
    }
    case 'crosshair':return img+line(14,61,202,61,white,1.5)+line(98,5,98,107,white,1.5)+dot(98,61,4,blue,white)+rect(107,33,69,22,ink,4)+t(116,48,'84, 56',11,white)
    case 'overview':return img+rect(14,5,188,102,'#19345755')+rect(94,19,77,53,'#ffffff50',0,white)+rect(96,21,73,49,'none',0,blue)
  }
}
const narrow=new Set(['button','switch','check','radio','slider','segments','icon','split','rating','input','find','number','select','combo','multi','password','color','menubar','toolbar','tabs','crumb','pages','window','status','badge','progress','banner','toast','spinner','date','dateRange','time','filters','chips','path','legend','range','zoom','thumbs'])
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function partArt(id,name='',sample=false,value,skin='studio'){
  const p=byPart[id]
  if(!p)return ''
  if(Object.hasOwn(processKinds,id))return processArt(id,value,skin).svg
  const label=name&&name!==p.ko?esc(name.length>10?name.slice(0,9)+'…':name):''
  const custom=detailedArt(id,skin,label,value,{rect,dot,t,mid,line,path,repeat})
  const art=custom??tintArt(isEffect(id)?effectScene(id,value,{rect,dot,t,mid,line,path,tick,picture}):
    workbenchArt(id,value)??controls(id,label)??menus(id,value)??data(id,label)??business(id)??graphs(id,value)??measure(id,value),skin)
  if(!art)throw Error('Missing example '+id)
  const view=sample?'0 0 216 112':id==='icon'?'80 28 56 56':id==='button'?'48 32 120 48':id==='scroll'?'98 4 20 104':narrow.has(id)?'0 28 216 56':'0 0 216 112'
  const bg=skin==='night'?rect(0,0,216,112,'#111b30',sample?8:0):''
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(name||p.ko)}" width="100%" height="100%" viewBox="${view}" font-family="Segoe UI, Malgun Gothic, sans-serif">${bg}${art}</svg>`
}
