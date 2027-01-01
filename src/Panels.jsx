import React,{useState} from 'react'
import {Type,AlignLeft,Table,ChartNoAxesColumn,Image,Minus,SquareDashed,Copy,Trash2,ArrowUp,ArrowDown,ChevronsUp,ChevronsDown,X,MousePointer2,BookOpen,LayoutGrid,ToggleRight,SquareMousePointer,TextCursorInput,ListTree,SlidersHorizontal,PanelsTopLeft,Search,Maximize,
  AlignStartVertical,AlignCenterVertical,AlignEndVertical,AlignStartHorizontal,AlignCenterHorizontal,AlignEndHorizontal,Keyboard,ChevronRight,ChevronDown,Sparkles,Eye,EyeOff,Folder,Terminal,PanelRight,Menu,PanelBottom} from 'lucide-react'
import {basicKinds as kinds,blockName,catalog,groups,WIDTH,MAX_HEIGHT,BOTTOM_MARGIN,pageHeight,minW,minH,fit,kindOf,isProgram} from './model'
import {parts,byPart,partTool,partGroups,findParts} from './parts'
import {partArt} from './part-art'
import {preview} from './drawing'
import {newIds,newGroup} from './updates'
import {arrange} from './editing'
import {settingFields} from './process-art.js'
import {updateProjection} from './projection.js'
import {inspectionFields} from './inspection.js'

const icons={title:Type,text:AlignLeft,table:Table,chart:ChartNoAxesColumn,image:Image,divider:Minus,area:SquareDashed,
  button:SquareMousePointer,switch:ToggleRight,input:TextCursorInput,tree:ListTree,grid:Table,slider:SlidersHorizontal,viewer:Image,bars:ChartNoAxesColumn,find:Search,tabs:PanelsTopLeft,roi:Maximize,property:PanelRight,menubar:Menu,log:Terminal,status:PanelBottom}
function Glyph({type,variant}){
  const Icon=type==='control'?icons[variant]||LayoutGrid:icons[type]
  return Icon?<Icon/>:<span className="num-icon">123</span>
}
function draggable(type,variant='plain'){
  return {'data-bp-type':type,'data-bp-variant':variant}
}
const quick=['button','switch','input','tree','grid','bars','viewer','slider']
function Mini({id}){
  return <span className={'mini mini-'+id} aria-hidden>
    {id==='button'?<i>확인</i>:id==='tree'?<i><ChevronDown/><Folder/><ChevronRight/><Folder/><Folder/></i>:
      id==='bars'?[26,45,63,80,100].map(h=><i key={h} style={{height:h+'%'}}/>):<i/>}
  </span>
}
function ObjectShelf({doc,tool,choose,openParts}){
  const [query,setQuery]=useState('')
  const [group,setGroup]=useState('quick')
  const expanded=group!=='quick'||query.trim()!==''
  const matches=expanded?findParts({query,group:group==='quick'?'':group}):[]
  return <>
    <div className="shelf-controls">
      <label><Search aria-hidden/><input type="search" aria-label="객체 빠른 검색" placeholder={parts.length+'종에서 검색'}
        value={query} onChange={e=>{setQuery(e.target.value);setGroup('quick')}}/></label>
      <div className="library-links">
        <button className="library-all" onClick={openParts}><LayoutGrid/>객체 백과사전 <span>{parts.length}</span><ChevronRight/></button>
        <button className="effect-launch" onClick={()=>openParts('effects')}><Sparkles/>상황별 효과 보기<ChevronRight/></button>
      </div>
      <select aria-label="객체 모음" value={query.trim()?'search':group} onChange={e=>{setGroup(e.target.value);setQuery('')}}>
        {query.trim()&&<option value="search" disabled>검색 결과 {matches.length}개</option>}
        <option value="quick">자주 쓰는 객체</option>
        {newIds.size>0&&<option value={newGroup}>NEW · {newGroup} {newIds.size}</option>}<option value="">전체 객체 {parts.length}</option>
        {partGroups.map(g=><option key={g}>{g}</option>)}
      </select>
    </div>
    {expanded?<div className="shelf-results" key={query+group}>
      {matches.map(p=><button key={p.id} {...draggable('control',p.id)} aria-pressed={tool?.variant===p.id}
        title={p.en+' · '+p.use} onClick={()=>choose(partTool(p.id))}>
        <span className="shelf-art" aria-hidden dangerouslySetInnerHTML={{__html:partArt(p.id,'',true)}}/>
        <span>{p.ko} {newIds.has(p.id)&&<b className="pb-new">NEW</b>}</span>
      </button>)}
      {!matches.length&&<p className="hint">검색 결과가 없어요. 다른 단어를 입력해 보세요.</p>}
    </div>:<div className="palette">
      {isProgram(doc)?quick.map(id=><button key={id} {...draggable('control',id)} aria-pressed={tool?.variant===id}
        title={byPart[id].use+' · 캔버스로 끌어 놓으세요'} onClick={()=>choose(partTool(id))}><Mini id={id}/>{byPart[id].ko}</button>):
      Object.entries(kinds).map(([type,k])=><button key={type} {...draggable(type)} aria-pressed={tool?.type===type}
        onClick={()=>choose({type,variant:'plain'})}><Glyph type={type}/>{k.label}</button>)}
    </div>}
  </>
}
export function Library({doc,selectedSet,tool,choose,showLayer,hidden,toggleLayer,close,openParts}){
  return <aside className="library">
    <div className="flex"><h2>객체 추가</h2>
      {newIds.size>0&&<button className="fresh-launch" title="최근 7일 동안 추가한 객체 보기" onClick={()=>openParts('new')}>NEW {newIds.size}</button>}<button className="icon mobile" aria-label="객체 목록 닫기" onClick={close}><X/></button></div>
    <ObjectShelf {...{doc,tool,choose,openParts}}/>
    <div className="layer-header"><h2>레이어</h2><span>{doc.items.length}</span></div>
    {hidden.size>0&&<p className="layer-note">숨긴 객체도 내보내기에 포함됩니다.</p>}
    {!doc.items.length&&<p className="hint">추가한 객체가 여기에 표시됩니다.</p>}
    <div className="layers">{doc.items.map(b=>
      <div key={b.id} className={'layer'+(selectedSet.has(b.id)?' current':'')+(hidden.has(b.id)?' muted':'')}>
        <button title={blockName(b)} aria-pressed={selectedSet.has(b.id)} onClick={e=>showLayer(b.id,e.ctrlKey||e.shiftKey||e.metaKey)}>
          <Glyph type={b.type} variant={b.variant}/><span>{b.group?'▣ ':''}{blockName(b)}</span>
        </button>
        <button className="icon eye" title={blockName(b)+(hidden.has(b.id)?' 다시 표시':' 편집 화면에서만 숨기기')} onClick={()=>toggleLayer(b.id)}>
          {hidden.has(b.id)?<EyeOff/>:<Eye/>}
        </button>
      </div>)}</div>
  </aside>
}
function NumberField({field,b,edit,finish}){
  const [text,setText]=useState(null)
  const min={x:0,y:0,w:minW,h:minH}[field]
  const max={x:WIDTH-b.w,y:MAX_HEIGHT-b.h,w:WIDTH-b.x,h:MAX_HEIGHT-b.y}[field]
  function finishNumber(){
    if(text!==null&&text!==''&&Number.isFinite(Number(text))){
      const value=Math.min(max,Math.max(min,Math.round(Number(text))))
      if(value!==b[field])edit({[field]:value})
    }
    setText(null)
    finish()
  }
  return <label className="numeric"><span>{field.toUpperCase()}</span>
    <input aria-label={{x:'X 위치',y:'Y 위치',w:'너비',h:'높이'}[field]} type="number" min={min} max={max} step="1"
      value={text??b[field]} onChange={e=>setText(e.target.value)} onBlur={finishNumber}
      onKeyDown={e=>{if(e.key==='Enter')e.target.blur();if(e.key==='Escape')setText(null)}}/></label>
}
function Section({title,children}){
  return <details className="field" open>
    <summary>{title}<ChevronDown/></summary>
    {children}
  </details>
}
function Styles({items,updateMany}){
  const controls=items.filter(b=>b.type==='control')
  if(!controls.length)return null
  return <div className="style-picker" aria-label="객체 스타일">
    {[['studio','스튜디오'],['night','미드나이트'],['classic','기본']].map(([skin,label])=>
      <button key={skin} data-skin={skin} aria-pressed={controls.every(b=>(b.skin||'studio')===skin)}
        onClick={()=>updateMany(controls.map(b=>({...b,skin})))}><i/>{label}</button>)}
  </div>
}
function Multi({items,updateMany,groupSelection,duplicate,remove,reorder}){
  const grouped=items[0].group&&items.every(b=>b.group===items[0].group)
  return <>
    <div className="property-title flex">
      <div className="type-icon"><LayoutGrid/></div>
      <h2 className="space">{items.length}개 {grouped?'그룹':'선택'}</h2>
      <button className="icon" title="복제 (Ctrl+D)" onClick={duplicate}><Copy/></button>
      <button className="icon danger" title="삭제 (Delete)" onClick={remove}><Trash2/></button>
    </div>
    <Styles {...{items,updateMany}}/>
    <div className="batch-tools">
      <button disabled={!!grouped} onClick={()=>groupSelection(false)}>그룹으로 묶기</button>
      <button disabled={!items.some(b=>b.group)} onClick={()=>groupSelection(true)}>그룹 해제</button>
    </div>
    <Section title="선택한 객체 정렬">
      <div className="align-buttons">
        {[[AlignStartVertical,'왼쪽','x0'],[AlignCenterVertical,'가운데','x0.5'],[AlignEndVertical,'오른쪽','x1'],
          [AlignStartHorizontal,'위','y0'],[AlignCenterHorizontal,'세로 중앙','y0.5'],[AlignEndHorizontal,'아래','y1']].map(([Icon,title,mode])=>
          <button key={title} title={title+' 정렬'} onClick={()=>updateMany(arrange(items,mode))}><Icon/></button>)}
      </div>
      <div className="batch-tools">
        <button disabled={items.length<3} onClick={()=>updateMany(arrange(items,'xgap'))}>가로 간격 맞춤</button>
        <button disabled={items.length<3} onClick={()=>updateMany(arrange(items,'ygap'))}>세로 간격 맞춤</button>
      </div>
    </Section>
    <Section title="레이어 순서">
      <div className="order-buttons">{['맨 앞으로','앞으로','뒤로','맨 뒤로'].map((label,i)=>
        <button key={i} onClick={()=>reorder(['front','up','down','back'][i])}>{label}</button>)}</div>
    </Section>
    <p className="hint">모서리를 끌어 함께 크기를 바꿔요. Ctrl을 누른 채 끌면 복사됩니다.</p>
  </>
}
function Properties({doc,b,items,updateMany,edit,finish,duplicate,remove,reorder,openParts}){
  const index=doc.items.indexOf(b), kind=kindOf(b)
  const fields=settingFields(b.variant,b.settings?.eq)
  const projection=b.variant==='zProjection'
  const last=doc.items.length-1
  const height=pageHeight(doc)
  const bottom=height-BOTTOM_MARGIN-b.h
  return <>
    <div className="property-title flex">
      <div className="type-icon"><Glyph type={b.type} variant={b.variant}/></div>
      <div className="space"><h2>{kind.label}</h2>{kind.en&&<span>{kind.en}</span>}</div>
      <button className="icon" title="복제 (Ctrl+D)" onClick={duplicate}><Copy/></button>
      <button className="icon danger" title="삭제 (Delete)" onClick={remove}><Trash2/></button>
    </div>
    {kind.en&&<p className="part-usage">{kind.use}</p>}
    <Styles {...{items,updateMany}}/>
    <div className="field name-field">
      <label htmlFor="item-name">이름</label>
      <input id="item-name" maxLength={80} placeholder={kind.label} value={b.name} onChange={e=>edit({name:e.target.value},'name')} onBlur={finish}/>
    </div>
    {!!fields.length&&<Section title={projection?'이미지 투영 예시':Object.hasOwn(inspectionFields,b.variant)?'예시 설정':'공정 데이터 예시'}>
      <div className="process-options">{fields.map(([key,label,choices,initial])=>{
        const fixed=key==='mode'&&b.skin==='classic'
        return <label key={key}>{label}<select disabled={fixed} value={fixed?1:b.settings?.[key]??initial}
          onChange={e=>{
            const value=Number(e.target.value)
            edit({settings:projection?updateProjection(b.settings,key,value):{...b.settings,[key]:value}})
            e.target.blur()
          }}>
          {choices.map((s,i)=><option value={i} key={i}>{s}</option>)}
        </select></label>
      })}</div>
    </Section>}
    <Section title="위치 및 크기">
      <div className="geometry">{['x','y','w','h'].map(key=>
        <NumberField key={key} field={key} b={b} edit={edit} finish={finish}/>)}</div>
    </Section>
    <Section title="AI에게 전달할 설명">
      <textarea id="item-note" aria-label="AI에게 전달할 설명" rows="3" maxLength={200} placeholder={kind.en?"어떤 동작을 해야 하는지 적어 주세요.":"이 자리에 어떤 내용을 넣을지 적어 주세요."} value={b.note} onChange={e=>edit({note:e.target.value},'note')} onBlur={finish}/>
      <span className="counter">{b.note.length} / 200</span>
    </Section>
    <section className="field effect-field">
      <div className="flex"><h3>디자인 효과</h3><button onClick={()=>openParts('effects')}>＋ 효과 찾기</button></div>
      {b.effects?.map(id=><div key={id} className="effect-chip">
        <button className="replay-effect" title="효과 다시 보기" onClick={()=>openParts('effects',id)}>▶ {byPart[id].ko}</button>
        <button className="icon" aria-label={byPart[id].ko+' 효과 제거'} onClick={()=>edit({effects:b.effects.filter(f=>f!==id)})}><X/></button>
      </div>)}
    </section>
    <Section title="정렬">
      <div className="align-buttons">
        {[[AlignStartVertical,'왼쪽 정렬',{x:0}],[AlignCenterVertical,'가운데 정렬',{x:(WIDTH-b.w)/2}],[AlignEndVertical,'오른쪽 정렬',{x:WIDTH-b.w}],
          [AlignStartHorizontal,'위쪽 정렬',{y:0}],[AlignCenterHorizontal,'세로 가운데 정렬',{y:(height-b.h)/2}],[AlignEndHorizontal,'아래쪽 정렬',{y:bottom}]].map(([Icon,title,pos])=>
          <button key={title} title={title} onClick={()=>edit(fit({...b,...pos}))}><Icon/></button>)}
      </div>
    </Section>
    <Section title="레이어 순서">
      <div className="order-buttons">
        <button disabled={!index} onClick={()=>reorder('front')}><ChevronsUp/>맨 앞으로</button>
        <button title="위로 올리기" disabled={!index} onClick={()=>reorder('up')}><ArrowUp/>앞으로</button>
        <button title="아래로 내리기" disabled={index===last} onClick={()=>reorder('down')}><ArrowDown/>뒤로</button>
        <button disabled={index===last} onClick={()=>reorder('back')}><ChevronsDown/>맨 뒤로</button>
      </div>
    </Section>
  </>
}
function SamplePanel({doc,loadTemplate,choose,openGuide,openParts}){
  const [category,setCategory]=useState('all')
  const [mode,setMode]=useState(isProgram(doc)?'parts':'objects')
  const [section,setSection]=useState(partGroups[0])
  const [group,setGroup]=useState('전체')
  const entries=catalog.filter(entry=>group==='전체'||entry.group===group)
  return <div className="samples">
    <button className="library-all" onClick={openParts}><LayoutGrid/>객체 백과사전 <span>{parts.length}</span></button>
    <div className="sample-switch">
      <button aria-pressed={mode==='parts'} onClick={()=>setMode('parts')}>UI 부품</button>
      <button aria-pressed={mode==='objects'} onClick={()=>setMode('objects')}>기본 객체</button>
      <button aria-pressed={mode==='reports'} onClick={()=>setMode('reports')}>보고서 샘플</button>
    </div>
    {mode==='parts'?<>
      <div className="flex">
        <span className="hint">그림을 끌어 놓으세요.</span>
        <select aria-label="부품 분류" value={section} onChange={e=>setSection(e.target.value)}>
          {newIds.size>0&&<option value={newGroup}>NEW · {newGroup}</option>}
          {partGroups.map(g=><option key={g}>{g}</option>)}
        </select>
      </div>
      <div className="sample-grid">
      {findParts({group:section}).map(p=><button key={p.id} {...draggable('control',p.id)}
        onClick={()=>choose(partTool(p.id))} title={p.en+' · '+p.use}>
        <div className="sample-view mini-part" aria-hidden dangerouslySetInnerHTML={{__html:partArt(p.id,'',true)}}/><span>{p.ko} {newIds.has(p.id)&&<b className="pb-new">NEW</b>}</span>
      </button>)}
      </div>
    </>:mode==='objects'?<><div className="flex">
      <span className="hint">그림을 끌어 놓으세요.</span>
      <select aria-label="객체 샘플 종류" value={category} onChange={e=>setCategory(e.target.value)}>
        <option value="all">전체</option>
        {Object.entries(kinds).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
      </select>
    </div>
    <div className="sample-grid">
    {Object.entries(kinds).filter(([type])=>category==='all'||type===category)
      .flatMap(([type,k])=>Object.entries(k.variants).map(([variant,name])=>{
        const b={type,variant,id:1,name:type==='metric'?'주요 지표':k.label,x:40,y:40,w:1120,h:560}
        const html=preview({height:656,items:[b]})
        return <button key={type+variant} {...draggable(type,variant)} onClick={()=>choose({type,variant,name})}>
          <div className="sample-view" aria-hidden dangerouslySetInnerHTML={{__html:html}}/>{name}
        </button>
      }))}
    </div>
    </>:<>
    <div className="flex">
      <span className="hint" aria-live="polite">보고서 {entries.length}개</span>
      <select aria-label="보고서 분류" value={group} onChange={e=>setGroup(e.target.value)}>
        {['전체',...groups].map(name=><option key={name}>{name}</option>)}
      </select>
    </div>
    <div className="sample-grid templates">
      {entries.map(entry=><button key={entry.key} aria-label={entry.doc.name} onClick={()=>loadTemplate(entry)}>
        <div className="sample-view" aria-hidden dangerouslySetInnerHTML={{__html:preview(entry.doc)}}/>
        <strong>{entry.doc.name}</strong>
        <span className="summary">{entry.summary}</span>
      </button>)}
    </div>
    </>}
    <button className="guide-button" onClick={openGuide}><BookOpen/>AI용 디자인 가이드 읽기</button>
  </div>
}
export function Inspector(props) {
  const {b,tab,setTab,close,help}=props
  return <aside className="inspector">
    <div className="tabs">
      <button aria-pressed={tab==='properties'} onClick={()=>setTab('properties')}>객체 속성</button>
      <button aria-pressed={tab==='samples'} onClick={()=>setTab('samples')}>디자인 가이드</button>
      <button className="icon mobile" onClick={close} aria-label="속성 닫기"><X/></button>
    </div>
    <div key={tab} className="panel-body">
      {tab==='samples'?<SamplePanel {...props}/>:props.items.length>1?<Multi {...props}/>:b?<Properties key={b.id} {...props}/>:<div className="no-selection">
        <MousePointer2/><p>객체를 선택해 위치와 크기를 바꾸고<br/>AI에게 전달할 설명을 적으세요.</p>
        <button onClick={()=>setTab('samples')}>샘플 둘러보기</button>
      </div>}
      <div className="shortcut">
        <button onClick={help} aria-label="단축키"><Keyboard/>단축키 도움말<ChevronRight/></button>
        {[['Ctrl + D','객체 복제'],['Ctrl + ↑ / ↓','레이어 순서 변경'],['P','객체 백과사전'],['Delete','선택한 객체 삭제']].map(([keys,label])=>
          <div key={keys}><span>{keys.split(' + ').map(k=><kbd key={k}>{k}</kbd>)}</span>{label}</div>)}
      </div>
    </div>
  </aside>
}
