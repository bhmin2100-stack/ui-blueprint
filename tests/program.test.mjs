import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {readFile,makeBox,emptyDoc,targets} from '../src/model.js'
import {exportHTML,plainSpec,promptFor,outName,drawing} from '../src/drawing.js'
import {parts,partGroups,findParts,partTool,byPart} from '../src/parts.js'
import {partArt} from '../src/part-art.js'
import {partList,demoCount} from '../src/part-browser.js'
import {programs} from '../src/programs.js'

const guide=readFileSync('PROGRAM.md','utf8')
const css=readFileSync('src/drawing.css','utf8')
const html=doc=>exportHTML(doc,css,guide)
test('every control has a unique illustration, a category and a readable text entry',()=>{
  const txt=partList(),images=new Set()
  assert.equal(Object.keys(byPart).length,parts.length)
  assert.equal(new Set(parts.map(p=>p.ko)).size,parts.length)
  assert.ok(partGroups.length>=12)
  for(const group of partGroups)assert.ok(findParts({group}).length>=10)
  for(const part of parts){
    assert.ok(txt.includes(part.ko+' ('+part.en+')'))
    assert.ok(part.use&&part.aliases&&part.scope)
    const svg=partArt(part.id,'',true)
    assert.doesNotMatch(svg,/undefined|NaN|<image|<script|href=/)
    images.add(svg.slice(svg.indexOf('>')+1))
  }
  assert.equal(images.size,parts.length)
  assert.ok(demoCount>=65 && demoCount<=parts.length)
})
test('search by action, location, alias, spaced name and platform',()=>{
  for(const [query,id] of [['켜고 끄기','switch'],['껐다 켰다','switch'],['왼쪽 메뉴','sidebar'],['각도기','angle'],['tree VIEW','tree'],['밝기 막대','slider'],['그래프 분포','hist'],['구간 조절기','range']]){
    assert.ok(findParts({query}).some(p=>p.id===id),query)
  }
  for(const scope of ['D','W','A']){
    const filtered=findParts({scope})
    assert.ok(filtered.length>=60&&filtered.every(p=>p.scope.includes(scope)))
  }
})
test('program and text exports carry the correct prompt, guide, names and geometry',()=>{
  assert.deepEqual(programs.map(p=>p.target),['windows','web','analysis'])
  for(const doc of [...programs,emptyDoc()]){
    const h=html(doc),txt=plainSpec(doc,guide)
    assert.deepEqual(readFile(h),doc)
    assert.match(h,/program-blueprint-1/)
    assert.match(h,/프로그램 화면 구현 가이드/)
    assert.doesNotMatch(h,/https:|<script src=/)
    assert.ok(promptFor(doc).includes(outName(doc)))
    assert.ok(promptFor(doc,'txt').includes(doc.name+'-설계도.txt'))
    assert.ok(promptFor(doc).includes(targets[doc.target]))
    assert.ok(txt.includes(guide))
    for(const [i,a] of doc.items.entries()){
      assert.ok(txt.includes(byPart[a.variant].en)&&txt.includes(a.note))
      assert.ok(txt.includes([a.x,a.y,a.w,a.h].join(', ')))
      assert.ok([a.x,a.y,a.w,a.h].every(n=>n%8===0))
      assert.ok(a.y+a.h<=doc.height)
      for(const b of doc.items.slice(i+1))assert.ok(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y,doc.name+' '+a.name+' '+b.name)
    }
  }
})
test('all program objects round-trip with notes and markup treated as text',()=>{
  const items=[],name='<img src=x> & </script>'
  for(const p of parts){
    const b=makeBox(items,{...partTool(p.id),name,note:name},13,18,true)
    assert.deepEqual([b.x,b.y,b.w,b.h],[16,16,p.w,p.h])
    assert.doesNotMatch(drawing(b),/<img|<script|NaN|undefined/)
    items.push(b)
  }
  const doc={...emptyDoc(),items}
  assert.doesNotMatch(html(doc),/<img src=/)
  assert.deepEqual(readFile(html(doc)),doc)
})
test('invalid program targets and foreign file formats are rejected',()=>{
  const original=html(programs[0])
  for(const bad of ['report','nope','__proto__',''])assert.throws(()=>readFile(original.replace('"target":"windows"','"target":"'+bad+'"')))
  assert.throws(()=>readFile(original.replace('program-blueprint-1','unknown-format')))
})

import {notes} from '../src/field-notes.js'
import {effects,effectIds,questions} from '../src/effects.js'
test('all encyclopedia entries include three navigable examples, a use case and a caution',()=>{
  assert.equal(Object.keys(notes).length,parts.length)
  for(const p of parts){
    const n=notes[p.id]
    assert.ok(n.when&&n.caution&&n.related.every(id=>byPart[id]&&id!==p.id))
    assert.equal(new Set(n.related).size,3)
  }
})
test('visual effects have animated scenes and searchable descriptions',()=>{
  assert.ok(effectIds.length>=21)
  assert.equal(new Set(effectIds).size,effectIds.length)
  for(const id of effectIds){
    assert.ok(findParts({query:questions[id]}).includes(byPart[id]))
    const frames=Array.from({length:21},(_,i)=>partArt(id,'',true,i/10))
    for(const frame of frames)assert.doesNotMatch(frame,/undefined|NaN|Infinity|<script/)
    assert.notEqual(frames[0],frames[10],id)
    assert.notEqual(frames[10],frames[20],id)
    assert.ok(effects[id].rule)
  }
})
test('effect attachments round trip and cannot inject markup or override user notes',()=>{
  const doc=structuredClone(programs[0])
  const grid=doc.items.find(i=>i.variant==='grid')
  grid.effects=['tableSk','cellFlash']
  assert.deepEqual(readFile(html(doc)),doc)
  for(const output of [html(doc),plainSpec(doc,guide)]){
    assert.ok(output.includes(grid.note))
    for(const id of grid.effects)assert.ok(output.includes(effects[id].rule))
  }
  for(const invalid of [['button'],['__proto__'],['cellFlash','cellFlash'],['<script>'],null,42]){
    const broken=html(doc).replace('"effects":["tableSk","cellFlash"]','"effects":'+JSON.stringify(invalid))
    assert.throws(()=>readFile(broken))
  }
  const alone={...emptyDoc(),items:[makeBox([],partTool('tableSk'),0,0,true)]}
  assert.ok(html(alone).includes(effects.tableSk.rule))
})
