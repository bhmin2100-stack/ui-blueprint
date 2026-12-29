import {partArt} from './part-art.js'
import {byPart} from './parts.js'

// These sketches fill the selected rectangle in the editor and in the exported plan.
const paths={
  folder:'M2 5h8l2 3h10v12H2Z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  view:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list:'M4 5h16M4 12h16M4 19h16',
  image:'M2 4h20v16H2zM2 17l7-7 6 6 3-2 4 4M16 9h1',
  refresh:'M20 11a8 8 0 1 0-2 7M20 4v7h-7',
  move:'M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3',
  select:'M3 8V3h5m8 0h5v5m0 8v5h-5m-8 0H3v-5',
  ruler:'M2 16 16 2l6 6L8 22ZM6 12l3 3m0-6 2 2m1-5 3 3',
  angle:'M15 3 3 20h19M9 12a10 10 0 0 1 4 8',
  date:'M3 5h18v16H3zM8 3v5m8-5v5M3 11h18',
  file:'M5 2h9l5 5v15H5zM14 2v6h5M9 13h6m-6 4h6',
  check:'m4 12 5 5 11-11'
}
const icon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`
const spans=arr=>arr.map(s=>`<span>${s}</span>`).join('')
const windowsRows=[
  ['이름 ↑','크기','수정 날짜'],
  ['검사 01.png','1.2 MB','04.16  09:12'],['검사 02.png','986 KB','04.16  09:10'],
  ['검사 03.png','1.8 MB','04.16  09:08'],['검사 04.png','1.4 MB','04.16  09:04'],
  ['검사 05.png','1.6 MB','04.16  09:02'],['검사 06.png','852 KB','04.16  09:01'],
  ['검사 07.png','1.1 MB','04.16  09:00']
]
const webRows=[
  ['업무명 ↑','담당','마감일','상태'],
  ['검사 기준 갱신','개발팀','04.16','진행 중'],['테스트 환경 점검','품질팀','04.17','완료'],
  ['이미지 데이터 분류','개발팀','04.18','대기'],['변경 이력 정리','기획팀','04.18','완료'],
  ['신규 기능 검토','개발팀','04.19','진행 중'],['설정 화면 수정','개발팀','04.22','대기'],
  ['배포 일정 확인','기획팀','04.24','대기']
]
const analysisRows=[['항목','결과'],['각도','55.3°'],['거리','170.2 px'],['배율','100%']]
const genericRows=[['항목','수량','상태','담당'],['검사 A','12','완료','A팀'],['검사 B','8','대기','B팀'],['검사 C','4','진행 중','A팀'],['검사 D','6','완료','C팀'],['검사 E','15','대기','A팀']]
function grid(target,h){
  const rows=target==='analysis'?analysisRows:target==='windows'?windowsRows:target==='web'?webRows:genericRows
  return rows.slice(0,Math.max(2,Math.round(h/46))).map((row,i)=>`<div class="ui-row">${row.map((s,j)=>{
    const thumb=target==='windows'&&i&&j===0?icon('image'):''
    const status=target==='web'&&i&&j===3
    return `<span>${thumb}${status?`<em class="${s==='진행 중'?'active':s==='완료'?'done':''}">${s}</em>`:s}</span>`
  }).join('')}</div>`).join('')
}

export function controlArt(b,target,label){
  const id=b.variant, custom=b.name.trim()&&b.name.trim()!==byPart[id].ko?label:''
  const skin=b.skin||'studio'
  const wrap=(cls,content)=>`<div class="art ui-mock ${cls} skin-${skin}">${content}</div>`
  const bar=(cls,content)=>wrap('ui-bar '+cls,content)
  const analysis=target==='analysis'
  switch(id){
    case 'button':return bar('ui-primary',`<b>${label}</b>`)
    case 'switch':return bar('ui-switch',`<i></i><span>${label}</span>`)
    case 'slider':return bar('ui-slider','<i></i><span>65</span>')
    case 'input':return bar('ui-field',`<span>${custom||'값 입력'}</span>`)
    case 'find':return bar('ui-field',icon('search')+`<span>${custom||(target==='web'?'업무명 검색':target==='windows'?'파일 이름 검색':'검색어 입력')}</span>`)
    case 'path':return bar('ui-field',icon('folder')+'<span>검사 01.png</span><b>찾아보기</b>')
    case 'dateRange':return bar('ui-field',icon('date')+'<span>2026.04.01　–　2026.04.30</span>')
    case 'zoom':return bar('ui-field ui-even',spans(['−','100%','+']))
    case 'menubar':return bar('ui-soft ui-even',spans(['파일','편집','보기','도구','도움말']))
    case 'toolbar':return bar('ui-soft ui-even',(analysis?['move','select','ruler','angle']:['folder','view','list','image','refresh']).map(icon).join(''))
    case 'window':return bar('ui-soft',icon('view')+'<b>'+label+'</b><span style="margin-left:auto">−　　 □　　 ×</span>')
    case 'status':return bar('ui-soft ui-status','<i></i><span>준비</span><span>1개 선택됨</span><span style="margin-left:auto">100%</span>')
    case 'crumb':return bar('',spans(['홈','›','업무 관리','›'])+'<b>업무 목록</b>')
    case 'tabs':return bar('ui-tabs ui-even',spans(target==='web'?['전체','진행 중','완료']:['일반','표시','고급']))
    case 'pages':return bar('ui-pages ui-even',spans(['‹','1','2','3','4','5','›']))
    case 'sidebar':
    case 'tree':{
      const tree=id==='tree'
      const entries=tree?['프로젝트','원본','측정 결과','참고 자료','내보내기','보관함']:['대시보드','업무 목록','일정','파일 관리','완료 항목','설정']
      return wrap('ui-nav '+(tree?'ui-tree':''),'<b>'+(custom||(tree?'폴더':'업무 관리'))+'</b>'+entries.map((s,i)=>
        `<div class="ui-bar">${tree?icon('folder'):icon(['view','list','date','folder','check','select'][i])}<span>${s}</span></div>`).join(''))
    }
    case 'grid':return wrap('ui-grid '+(target==='windows'?'ui-files':''),grid(target,b.h))
    case 'property':{
      const pairs=analysis?[['X 좌표','84 px'],['Y 좌표','56 px'],['배율','100%']]:
        [['이름','검사 01.png'],['형식','PNG'],['크기','1.2 MB'],['너비','1920 px'],['높이','1080 px'],['수정일','04.16']]
      return wrap('ui-props','<b>'+(custom||'속성')+'</b>'+pairs.map(([k,v])=>`<div class="ui-bar"><span>${k}</span><span>${v}</span></div>`).join(''))
    }
    case 'log':return wrap('ui-log','<b>'+(custom||'실행 로그')+'</b>'+spans(['09:12:01　 원본 폴더 열기','09:12:02　 파일 7개 불러오기 완료','09:12:03　 검사 01.png 선택']))
  }
  return '<div class="art ui-part skin-'+skin+' '+(['viewer','angle','hist','thumbs'].includes(id)?'ui-frame':'')+'">'+partArt(id,b.name.trim(),false,b.settings,skin)+'</div>'
}
