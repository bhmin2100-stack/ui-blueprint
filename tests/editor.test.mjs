import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cloneItems,translate,arrange,bounds,scaleSelection,stackOrder,selectIds} from '../src/editing.js'
import {sampleWafers,processArt,processKinds,validSettings} from '../src/process-art.js'
import {looks} from '../src/skins.js'
import {partArt} from '../src/part-art.js'
import {parts,findParts,byPart} from '../src/parts.js'
import {readFile,makeBox,emptyDoc} from '../src/model.js'
import {exportHTML,plainSpec} from '../src/drawing.js'
import {paletteItem,transferredItem} from '../src/placement.js'

const items=[{id:1,x:10,y:14,w:55,h:43,group:1},{id:2,x:120,y:25,w:104,h:67,group:1},{id:3,x:255,y:80,w:120,h:65}]
test('group transforms preserve spacing at the sheet edge and allocate independent groups',()=>{
  const a=items.slice(0,2),copies=cloneItems(items,a,24)
  assert.deepEqual(copies.map(b=>[b.id,b.group,b.x]),[[4,2,34],[5,2,144]])
  assert.deepEqual(selectIds(items,new Set(),[],1,false),[1,2])
  assert.deepEqual(selectIds(items,new Set([2]),[3],1,true),[3,1])
  assert.deepEqual(selectIds(items,new Set(),[1,2,3],2,true),[3])
  const right=translate(items,1800,-400)
  assert.equal(right[1].x-right[0].x,110)
  assert.equal(right[2].x+right[2].w,1200)
  assert.equal(bounds(right).y,0)
  const r={x:60,y:200,w:730,h:262}
  assert.deepEqual(bounds(scaleSelection(items,r)),r)
  const spread=arrange(items,'xgap')
  const gap=i=>spread[i+1].x-spread[i].x-spread[i].w
  assert.ok(Math.abs(gap(0)-gap(1))<=1)
  assert.deepEqual(stackOrder(items,[1,2],'down').map(b=>b.id),[3,1,2])
  assert.deepEqual(arrange(items,'y1').map(b=>b.y+b.h),[145,145,145])
})
test('process settings and styles survive save, reopen, drag and agent handoff',()=>{
  const settings={eq:1,index:3,param:1}
  const control=paletteItem('control','fdcTrend','night',settings)
  const box={...makeBox([],control,5,7,true),group:1}
  const doc={...emptyDoc(),items:[box]}
  const html=exportHTML(doc,'','')
  assert.deepEqual(readFile(html),doc)
  for(const output of [html,plainSpec(doc,'')]){
    for(const value of ['미드나이트','RF Power','EQ-02','L111 / W04','편집 그룹 1'])assert.ok(output.includes(value),value)
  }
  const data={types:['application/x-blueprint-fdctrend','application/x-blueprint-look-night'],getData:()=>JSON.stringify(control)}
  assert.deepEqual(transferredItem(data,true),control)
  for(const bad of [{param:3},{eq:-1},{index:1.2},{invalid:0},{eq:'0'},{param:'<script>'},[],null]){
    assert.ok(!validSettings('fdcTrend',bad))
    assert.equal(paletteItem('control','fdcTrend','night',bad),null)
    assert.throws(()=>readFile(html.replace(JSON.stringify(settings),JSON.stringify(bad))))
  }
  assert.throws(()=>readFile(html.replace('"skin":"night"','"skin":"__proto__"')))
  assert.throws(()=>readFile(html.replace('"group":1','"group":-1')))
})
test('inspection examples keep selected settings but reject free text and invalid choices',()=>{
  for(const [id,settings,token,bad] of [
    ['linkedCursor',{eq:1,param:2,slot:3,day:7},'공정 설비 EQ-02 · FDC 파라미터 Flow (sccm) · LOT 내 WF W04 · 공정일 04/08',{day:8}],
    ['columnMapping',{lot_id:1,slot:2,film_nm:3},'lot_id → LOT · slot → WF · film_nm → 두께 (nm)',{film_nm:4}],
    ['semanticZoom',{month:5,detail:1},'선택한 달 6월 · 보기 파일 목록',{month:6}],
    ['pareto',{metric:1,target:3},'집계 기준 정지 시간 · 누적 기준 90%',{metric:2}],
    ['rangeStats',{anchor:8,end:2},'선택 시작 W03 가장자리 · 선택 끝 W01 가장자리',{anchor:9}],
    ['tearOff',{detached:0},'메모 위치 원래 창',{detached:0,memo:'draft'}]
  ]){
    const tool=paletteItem('control',id,'night',settings)
    const doc={...emptyDoc(),items:[makeBox([],tool,8,8,true)]}
    const html=exportHTML(doc,'','')
    assert.deepEqual(readFile(html),doc)
    for(const text of [html,plainSpec(doc,'')])assert.ok(text.includes(token))
    assert.equal(paletteItem('control',id,'night',bad),null)
    assert.throws(()=>readFile(html.replace(JSON.stringify(settings),JSON.stringify(bad))))
  }
})
test('image projection settings survive placement, HTML round trip and text handoff',()=>{
  const settings={first:1,last:3,method:1}
  const tool=paletteItem('control','zProjection','night',settings)
  const doc={...emptyDoc(),items:[makeBox([],tool,8,8,true)]}
  const html=exportHTML(doc,'','')
  assert.deepEqual(readFile(html),doc)
  for(const text of [html,plainSpec(doc,'')])assert.ok(text.includes('시작 단면 Z2 · 끝 단면 Z4 · 밝기 기준 평균'))
  for(const bad of [{first:3,last:2},{first:-1},{last:5},{method:3},{method:'max'},{eq:0},{last:1.5}]){
    assert.equal(paletteItem('control','zProjection','night',bad),null)
    assert.throws(()=>readFile(html.replace(JSON.stringify(settings),JSON.stringify(bad))))
  }
  assert.equal(paletteItem('control','savedFilters','night',settings),null)
})
test('independent process parts render synthetic data with consistent values, settings and axes',()=>{
  for(const eq of [0,1]){
    const data=sampleWafers(eq)
    assert.equal(data.length,32)
    for(const row of data){
      assert.equal(row.sites.length,49)
      assert.equal(row.sites[24].x,0)
      assert.equal(row.sites[24].y,0)
      assert.equal(row.sites[24].delta,row.sites[24].thk-row.sites[24].before)
      assert.ok(row.sites.every(s=>s.thk>=96&&s.thk<=108&&Math.abs(s.delta)<8))
    }
    assert.match(processArt('fdcTrend',{eq,param:2}).svg,/Flow · sccm/)
    assert.match(processArt('wfThk',{eq,byDate:1}).svg,/04\/09/)
    assert.doesNotMatch(processArt('wfThk',{eq,byDate:0}).svg,/04\/09/)
    assert.ok(processArt('thkMap',{eq,index:0,site:2}).stat.includes(data[0].sites[2].thk.toFixed(2)))
    assert.ok(processArt('thkDelta',{eq,index:8,site:5}).stat.includes(data[8].sites[5].delta.toFixed(2)))
  }
  assert.equal(Object.keys(processKinds).length,12)
  for(const [q,id] of [['THK map','thkMap'],['FDC 날짜별 점','fdcTrend'],['설비 WF 계측','wfThk'],['랏 THK 트랜드','lotThk']])assert.ok(findParts({query:q}).includes(byPart[id]))
})
test('all catalog objects render in all three styles without external content',()=>{
  for(const p of parts){
    const versions=new Set()
    for(const skin of Object.keys(looks)){
      const svg=partArt(p.id,'',true,undefined,skin)
      assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|href=|<image/)
      assert.ok(svg.startsWith('<svg')&&svg.endsWith('</svg>'))
      versions.add(svg)
    }
    assert.equal(versions.size,3,p.id)
  }
})
