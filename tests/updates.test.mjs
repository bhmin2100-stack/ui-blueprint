import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parts,findParts,byPart} from '../src/parts.js'
import {recentIds,newIds,newGroup,additions,addedOn} from '../src/updates.js'
import {maskCount,partArt,windowLayouts,profileRow} from '../src/part-art.js'
import {analysisRows,exampleLoop,insideLoop,renameRows,readShortcut,defaultFilters,taskMatches} from '../src/workbench.js'
import {slices,projectSlices,updateProjection} from '../src/projection.js'

test('every addition is dated once and references a real part',()=>{
  const ids=Object.values(additions).flat()
  assert.equal(new Set(ids).size,ids.length)
  assert.equal(parts.length,120+ids.length)
  for(const id of ids){
    assert.ok(byPart[id],id)
    assert.match(addedOn[id],/^\d{4}-\d\d-\d\d$/)
    assert.equal(new Date(addedOn[id]).toISOString().slice(0,10),addedOn[id])
  }
  assert.deepEqual(findParts({group:newGroup}).map(p=>p.id),[...newIds])
  assert.deepEqual(new Set(findParts({query:'NEW'}).map(p=>p.id)),newIds)
})
test('NEW includes seven Korean calendar days, excluding future and expired additions',()=>{
  for(const [day,ids] of Object.entries(additions)){
    const start=Date.parse(day+'T00:00:00+09:00')
    for(const [offset,expected] of [[-1,false],[0,true],[604800000-1,true],[604800000,false]]){
      const fresh=recentIds(start+offset)
      for(const id of ids)assert.equal(fresh.includes(id),expected,day+' '+id)
    }
  }
})
test('new examples can be found without knowing their names',()=>{
  for(const [query,id] of [['마우스 없이','keyTips'],['양쪽 리스트','transfer'],['그래프 구간','brush'],
    ['최근 파일 고정','jumpList'],['빠진 항목','errorSummary'],['밝은 부분만','threshold'],
    ['두 창 나란히','snapLayouts'],['조건 하나라도','ruleBuilder'],['한 줄 밝기','lineProfile'],
    ['점 동그라미','lasso'],['엑셀 틀 고정','pinColumn'],['파일명 한번에','renamePreview'],
    ['단축키 바꾸기','shortcutEditor'],['검색 조건 기억','savedFilters'],['사진 여러 장 합치기','zProjection']]){
    assert.ok(findParts({query}).includes(byPart[id]))
  }
})
test('shortcut options and saved filter results match their previews',()=>{
  assert.equal(readShortcut({ctrlKey:true,shiftKey:true,code:'KeyM'}),'Ctrl+Shift+M')
  assert.equal(readShortcut({ctrlKey:true,code:'KeyF'}),'Ctrl+F')
  for(const e of [{code:'KeyS'},{ctrlKey:true,code:'Tab'},{ctrlKey:true,code:'KeyP',isComposing:true}])assert.equal(readShortcut(e),'')
  assert.deepEqual(defaultFilters.map(f=>taskMatches(f).length),[4,2,1])
  assert.deepEqual(taskMatches({team:'개발',status:'완료'}),[])
})
test('Z projections use the requested inclusive slices without changing the original pixels',()=>{
  const originals=slices.map(layer=>layer.slice())
  const max=projectSlices(2,4,'max'),min=projectSlices(2,4,'min'),mean=projectSlices(2,4,'mean')
  for(let i=0;i<originals[0].length;i++){
    const values=originals.slice(1,4).map(layer=>layer[i])
    assert.equal(max[i],Math.max(...values))
    assert.equal(min[i],Math.min(...values))
    assert.equal(mean[i],Math.round((values[0]+values[1]+values[2])/3))
  }
  assert.deepEqual(slices,originals)
  for(const mode of ['min','mean','max'])assert.deepEqual(projectSlices(5,5,mode),slices[4])
  for(const args of [[0,1,'max'],[3,2,'mean'],[2,6,'min'],[1,2,'bad']])assert.throws(()=>projectSlices(...args))
  assert.deepEqual(updateProjection({first:2,last:3},'last',1),{first:1,last:1})
})
test('freehand selection closes concave loops, includes boundaries and preserves wafer IDs',()=>{
  const poly=[[0,0],[6,0],[6,6],[3,3],[0,6]]
  for(const loop of [poly,[...poly].reverse(),[...poly,poly[0]]]){
    for(const [x,y,result] of [[3,5,false],[1,4,true],[4,4,true],[3,0,true],[6,6,true],[0,3,true],[7,3,false]]){
      assert.equal(insideLoop({x,y},loop),result)
    }
  }
  assert.equal(insideLoop({x:1,y:0},[[0,0],[2,0]]),false)
  const selected=analysisRows.filter(p=>insideLoop(p,exampleLoop))
  assert.equal(selected.length,9)
  assert.equal(selected[0].label,'L101 / W03')
  assert.match(partArt('lasso'),/9 \/ 32 WF/)
  assert.match(partArt('lasso','',true,{loop:[]}),/0 \/ 32 WF/)
})
test('filename preview keeps extensions, treats input literally and flags collisions with unchanged files',()=>{
  const preview=renameRows('RAW','ref')
  assert.deepEqual(preview.map(p=>p.issue),['중복','','중복'])
  assert.equal(preview[2].before,preview[2].after)
  assert.equal(renameRows('RAW','$&')[0].after,'$&_01.csv')
  for(const search of ['','csv','.*'])assert.ok(renameRows(search,'x').every(p=>p.before===p.after&&!p.issue))
  for(const replacement of ['','NUL','file?','a/b'])assert.equal(renameRows('RAW_01',replacement)[0].issue,'이름 확인')
})
test('snap zones cover the full desktop exactly once in every layout',()=>{
  for(const {zones} of windowLayouts){
    const coverage=Array(12).fill(0)
    for(const [,x,y,w,h] of zones){
      assert.ok(w>0&&h>0&&x>=0&&y>=0&&x+w<=6&&y+h<=2)
      for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)coverage[j*6+i]++
    }
    assert.deepEqual(coverage,Array(12).fill(1))
  }
})
test('the profile reads the original grayscale image including both edges',()=>{
  const rows=Array.from({length:15},(_,y)=>profileRow(y))
  assert.ok(rows.every(values=>values.length===18))
  assert.deepEqual([rows[0][0],rows[5][5],rows[14][17]],[26,255,35])
  assert.equal(rows.flat().filter(v=>v>=128).length,maskCount(128,255))
  assert.notEqual(partArt('lineProfile'),partArt('lineProfile','',true,{x:17,y:14}))
})
test('threshold bounds are inclusive and showing the original preserves the selection',()=>{
  const count=maskCount(128,255)
  assert.equal(count,53)
  assert.equal(maskCount(0,127)+count,270)
  assert.equal(maskCount(0,0),0)
  assert.equal(maskCount(255,255),1)
  const original=partArt('threshold','',true,{overlay:false})
  assert.match(original,/53 px/)
  assert.doesNotMatch(original,/#ff545b/)
  assert.match(partArt('threshold'),/#ff545b/)
})
