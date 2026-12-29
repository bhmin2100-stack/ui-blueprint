import {reportCatalog} from './reports.js'
import {parts,byPart} from './parts.js'
import {isEffect} from './effects.js'
import {validSettings} from './process-art.js'

export const WIDTH = 1200
export const GRID = 8
export const MAX_HEIGHT = 100000
export const basicKinds = {
  title:  { label:'제목', w:640, h:80, variants:{plain:'기본 제목', rule:'강조선 제목'} },
  text:   { label:'본문', w:496, h:240, variants:{plain:'문단', bullets:'글머리 목록'} },
  table:  { label:'표', w:896, h:320, variants:{plain:'기본 표', stripe:'교차 음영 표', total:'합계 강조 표'} },
  chart:  { label:'차트', w:560, h:352, variants:{plain:'막대 차트', line:'꺾은선 차트', ring:'도넛 차트', horizontal:'가로 막대', paired:'묶은 막대', funnel:'깔때기 차트'} },
  image:  { label:'이미지', w:480, h:288, variants:{plain:'이미지 자리', caption:'설명 있는 이미지'} },
  metric: { label:'지표', w:720, h:152, variants:{plain:'단일 지표', triple:'지표 3개'} },
  divider:{ label:'구분선', w:896, h:24, variants:{plain:'실선', dash:'점선'} },
  area:   { label:'영역', w:512, h:320, variants:{plain:'그룹 영역', note:'강조 영역'} },
}
export const kinds={...basicKinds,control:{label:'UI 부품',variants:Object.fromEntries(parts.map(p=>[p.id,p.ko]))}}
export const kindOf=b=>b.type==='control'?{...byPart[b.variant],label:byPart[b.variant].ko}:kinds[b.type]
export const targets={program:'프로그램 UI',windows:'Windows 프로그램',web:'업무 웹앱',analysis:'분석·이미지 도구',report:'HTML 보고서'}
export const isProgram=doc=>!!doc.target&&doc.target!=='report'
export const targetName=doc=>targets[doc.target||'report']
export const clamp = (n,min,max) => Math.min(max,Math.max(min,n))
export const snap = (n,on) => on ? Math.round(n/GRID)*GRID : Math.round(n)
export const BOTTOM_MARGIN = 56
export const pageHeight = doc => Math.max(doc.height, ...doc.items.map(i=>i.y+i.h+BOTTOM_MARGIN))
export const blockName = b => b.name.trim() || kindOf(b).label
export const variantName = b => b.type==='control'?byPart[b.variant].en:kinds[b.type].variants[b.variant]
export const tidyName = s => s.trim() || '제목 없는 설계도'
export const safeFile = s => tidyName(s).replace(/[\\/:*?"<>|\u0000-\u001f]/g,'_').replace(/[ .]+$/g,'') || '보고서'
export const nextId = items => Math.max(0,...items.map(i=>i.id))+1
export const minW = 40, minH = 24
export function fit(box) {
  const w = clamp(Math.round(box.w),minW,WIDTH)
  const h = clamp(Math.round(box.h),minH,MAX_HEIGHT)
  return {...box, w,h, x:clamp(Math.round(box.x),0,WIDTH-w), y:clamp(Math.round(box.y),0,MAX_HEIGHT-h)}
}
function item(id,type,name,x,y,w,h,note='',variant='plain') {
  return {id,type,name,x,y,w,h,note,variant}
}
export function makeBox(items,tool,x,y,on) {
  const {type,variant='plain'} = tool
  const kind = kindOf(tool)
  const b=fit(item(nextId(items),type,tool.name || kind.label,snap(x,on),snap(y,on),kind.w,kind.h,tool.note || '',variant))
  if(tool.skin)b.skin=tool.skin
  if(tool.settings)b.settings=tool.settings
  return b
}
export function place(box,start,pos,on) {
  const x1=clamp(snap(start.x,on),0,WIDTH), y1=Math.max(0,snap(start.y,on))
  const x2=clamp(snap(pos.x,on),0,WIDTH), y2=Math.max(0,snap(pos.y,on))
  return fit({...box,x:Math.min(x1,x2),y:Math.min(y1,y2),w:Math.abs(x2-x1),h:Math.abs(y2-y1)})
}
export function move(box,dx,dy,on) {
  return fit({...box,x:snap(box.x+dx,on), y:snap(box.y+dy,on)})
}
export function resize(b,dir,dx,dy,on) {
  let {x,y,w,h}=b
  if(dir.includes('e')) w=clamp(snap(x+w+dx,on)-x,minW,WIDTH-x)
  if(dir.includes('s')) h=clamp(snap(y+h+dy,on)-y,minH,MAX_HEIGHT-y)
  if(dir.includes('w')) { x=clamp(snap(x+dx,on),0,b.x+w-minW); w=b.w+b.x-x }
  if(dir.includes('n')) { y=clamp(snap(y+dy,on),0,b.y+h-minH); h=b.h+b.y-y }
  return {...b,x,y,w,h}
}
const baseTemplates=[
  {name:'월간 업무 보고서',height:1200,items:[
    item(1,'title','월간 업무 보고서',40,48,1120,80,'보고서 제목을 가장 크게 표시해 줘.'),
    item(2,'metric','주요 지표',40,168,1120,152,'전체 업무, 완료, 진행 중 건수를 차례로 보여 줘.','triple'),
    item(3,'chart','월별 추이',40,360,600,352,'월별 완료 건수를 비교하고 최근 달을 강조해 줘.'),
    item(4,'text','핵심 요약',664,360,496,352,'이번 달의 주요 변화와 주의할 점을 짧게 정리해 줘.'),
    item(5,'table','상세 현황 표',40,776,1120,368,'담당자별 업무 현황을 표로 정리하고, 마감일이 가까운 순서로 보여 줘.')
  ]},
  {name:'항목별 비교 보고서',height:1200,items:[
    item(1,'title','항목별 비교 보고서',48,48,1104,88,'비교 대상과 기준 기간을 제목에 표시해 줘.','rule'),
    item(2,'chart','기간별 변화',48,176,536,336,'같은 기간의 변화 추이를 보여 줘.','line'),
    item(3,'chart','항목별 구성비',616,176,536,336,'전체 대비 비율과 범례를 함께 보여 줘.','ring'),
    item(4,'table','세부 항목 비교',48,552,1104,344,'차이가 큰 항목부터 정렬해 줘.','stripe'),
    item(5,'text','주요 발견',48,936,1104,216,'근거가 있는 차이만 세 줄로 요약해 줘.','bullets')
  ]},
  {name:'프로젝트 결과 보고서',height:1200,items:[
    item(1,'title','프로젝트 결과 보고서',56,56,1088,80),
    item(2,'divider','구분선',56,152,1088,24),
    item(3,'text','추진 배경',56,208,1088,200,'목표와 범위를 두 문장으로 요약해 줘.'),
    item(4,'image','결과 이미지',56,448,552,368,'제공된 결과 이미지와 설명을 넣어 줘.','caption'),
    item(5,'text','핵심 성과',640,448,504,368,'주요 결과를 세 항목으로 정리해 줘.','bullets'),
    item(6,'area','다음 단계',56,856,1088,272,'후속 조치를 강조해 줘.','note')
  ]}
]
export const catalog=reportCatalog(baseTemplates)
export const templates=catalog.map(entry=>entry.doc)
export const groups=[...new Set(catalog.map(entry=>entry.group))]
export const emptyDoc = () => ({name:'새 프로그램',target:'program',height:800,items:[]})
export function readFile(raw) {
  // Read inert data only. Never mount a document supplied by the user.
  const json=raw.match(/<script type="application\/json" id="blueprint-data">([^<]+)<\/script>/)?.[1]
  if(!json) throw Error('이 편집기에서 내보낸 설계도 HTML 파일을 선택해 주세요.')
  const parsed=JSON.parse(json)
  const {name,height,items}=parsed
  const str=(s,n)=>typeof s==='string' && s.length<=n
  const valid=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max
  const check=ok=>{if(!ok) throw Error('설계도 형식이나 객체의 범위를 확인해 주세요.')}
  const app=parsed.format==='program-blueprint-1'
  check(app||parsed.format==='report-blueprint-1')
  if(app)check(str(parsed.target,16)&&Object.hasOwn(targets,parsed.target)&&parsed.target!=='report')
  check(str(name,80) && valid(height,app?800:1200,MAX_HEIGHT) && Array.isArray(items) && items.length<=2000)
  const ids = new Set()
  return {name,height,...(app?{target:parsed.target}:{}),items:items.map(({id,type,name,x,y,w,h,note,variant,effects,group,skin,settings})=>{
    check(valid(id,1,1000000000)&&!ids.has(id))
    ids.add(id)
    check(str(type,16)&&Object.hasOwn(kinds,type)&&str(variant,20)&&Object.hasOwn(kinds[type].variants,variant))
    check(str(name,80)&&str(note,200)&&valid(x,0,WIDTH-minW)&&valid(y,0,MAX_HEIGHT-minH)&&valid(w,minW,WIDTH-x)&&valid(h,minH,MAX_HEIGHT-y))
    const b=item(id,type,name,x,y,w,h,note,variant)
    if(group!==undefined){check(valid(group,1,1e9));b.group=group}
    if(settings!==undefined){check(type==='control'&&validSettings(variant,settings));b.settings=settings}
    if(skin!==undefined){check(['studio','night','classic'].includes(skin));b.skin=skin}
    if(effects!==undefined){
      check(Array.isArray(effects)&&new Set(effects).size===effects.length&&effects.every(v=>str(v,20)&&isEffect(v)))
      b.effects=effects
    }
    return b
  })}
}
