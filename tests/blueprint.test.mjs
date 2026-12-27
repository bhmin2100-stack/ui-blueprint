import {test} from 'node:test'
import {parts} from '../src/parts.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {catalog,groups,templates,readFile,makeBox,place,move,resize,pageHeight,kinds,WIDTH} from '../src/model.js'
import {exportHTML,promptFor,outName} from '../src/drawing.js'

const guide=readFileSync('DESIGN.md','utf8')
const css=readFileSync('src/drawing.css','utf8')
const serialize=doc=>exportHTML(doc,css,guide)
const sample=templates[0]
test('all templates preserve their original data and short agent instructions',()=>{
  for(const doc of templates){
    assert.deepEqual(readFile(serialize(doc)),doc)
    assert.ok(promptFor(doc).includes(outName(doc)))
    assert.match(serialize(doc),/객체 명세/)
    assert.match(serialize(doc),/일반 글자 대비 4.5:1/)
    for(const b of doc.items)assert.ok([b.x,b.y,b.w,b.h].every(n=>n%8===0))
  }
})
test('every object sample survives export and re-open',()=>{
  const items=[]
  for(const [type,spec] of Object.entries(kinds))for(const variant of Object.keys(spec.variants)){
    items.push(makeBox(items,{type,variant},43,123,true))
  }
  const doc={...sample,items}
  assert.deepEqual(readFile(serialize(doc)),doc)
  assert.equal(items.filter(b=>b.type!=='control').length,21)
  assert.equal(items.filter(b=>b.type==='control').length,parts.length)
})
test('catalog has unique documents, stable links and non-overlapping objects',()=>{
  assert.equal(new Set(catalog.map(t=>t.key)).size,15)
  assert.equal(new Set(templates.map(outName)).size,catalog.length)
  assert.equal(groups.length,5)
  for(const group of groups)assert.equal(catalog.filter(t=>t.group===group).length,3)
  for(const {doc} of catalog){
    assert.ok(promptFor(doc).includes('직접 정해'))
    assert.ok(!serialize(doc).includes('https://'))
    for(const [i,a] of doc.items.entries()){
      assert.ok(a.y+a.h<=doc.height,doc.name)
      for(const b of doc.items.slice(i+1)){
        assert.ok(a.x+a.w<=b.x||b.x+b.w<=a.x||a.y+a.h<=b.y||b.y+b.h<=a.y,doc.name+' '+a.name+' '+b.name)
      }
    }
  }
})
test('drawing in reverse snaps both edges to 8px',()=>{
  const b=place(sample.items[2],{x:641,y:325},{x:57,y:42},true)
  assert.deepEqual([b.x,b.y,b.w,b.h],[56,40,584,288])
  assert.equal(move(b,1,-1,false).x,57)
  assert.equal(move(b,2000,0,true).x+b.w,WIDTH)
})
test('resize by all eight handles keeps opposite edges and minimum dimensions',()=>{
  const b=sample.items[2]
  for(const dir of ['n','ne','e','se','s','sw','w','nw']){
    const r=resize(b,dir,28,34,true)
    assert.ok(r.x+r.w<=WIDTH&&r.x>=0&&r.y>=0)
    assert.ok([r.x,r.y,r.w,r.h].every(n=>n%8===0))
    assert.equal(dir.includes('w')?r.x+r.w:r.x,dir.includes('w')?b.x+b.w:b.x)
    assert.equal(dir.includes('n')?r.y+r.h:r.y,dir.includes('n')?b.y+b.h:b.y)
    const small=resize(b,dir,dir.includes('e')?-9999:9999,dir.includes('s')?-9999:9999,true)
    assert.ok(small.w>=40&&small.h>=24)
  }
})
test('long reports extend below the original page',()=>{
  const item=move(sample.items[0],0,2752,true)
  const doc={...sample,items:[item]}
  assert.ok(pageHeight(doc)>item.y+item.h)
  assert.equal(pageHeight(readFile(serialize(doc))),pageHeight(doc))
})
test('notes, line breaks and file names are escaped and restored as text',()=>{
  const text='월간 <표> & "보고"\\n</script><img src="nope">'
  const doc={...sample,name:'테스트/자료?',items:[{...sample.items[0],name:text,note:text}]}
  const html=serialize(doc)
  assert.ok(!html.includes('<img src='))
  assert.ok(!outName(doc).includes('/'))
  assert.deepEqual(readFile(html),doc)
})
test('malformed and unrelated HTML cannot replace a design',()=>{
  assert.throws(()=>readFile('<html></html>'))
  for(const bad of [{type:'bad'},{variant:'__proto__'},{x:-1},{w:2001},{note:'a'.repeat(201)}]){
    const doc={...sample,items:[{...sample.items[0],...bad}]}
    assert.throws(()=>readFile('<script type="application/json" id="blueprint-data">'+JSON.stringify({...doc,format:'report-blueprint-1'})+'</script>'))
  }
})
