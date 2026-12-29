import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parts,partTool} from '../src/parts.js'
import {basicKinds,WIDTH,MAX_HEIGHT} from '../src/model.js'
import {paletteItem,planPlacement,transferredItem} from '../src/placement.js'

test('all controls and basic samples center on the cursor and stay on the sheet',()=>{
  const tools=parts.map(p=>partTool(p.id))
  for(const [type,meta] of Object.entries(basicKinds)){
    for(const variant of Object.keys(meta.variants))tools.push({type,variant})
  }
  for(const {type,variant} of tools){
    const item=paletteItem(type,variant)
    const {box}=planPlacement([],item,600,635,false)
    assert.equal(box.x+box.w/2,600)
    assert.equal(box.y+box.h/2,635)
    const atOrigin=planPlacement([],item,0,0,true).box
    assert.deepEqual([atOrigin.x,atOrigin.y],[0,0])
    const edge=planPlacement([],item,1199,MAX_HEIGHT-1,true).box
    assert.deepEqual([edge.x+edge.w,edge.y+edge.h],[WIDTH,MAX_HEIGHT])
    const snap=planPlacement([],item,525,631,true).box
    assert.equal(snap.x%8,0)
    assert.equal(snap.y%8,0)
  }
})
test('drop effects on the frontmost eligible layer, skip duplicates and support separate placement',()=>{
  const table=planPlacement([],partTool('grid'),460,400,true).box
  const btn=planPlacement([table],partTool('button'),460,400,true).box
  const items=[{...btn,effects:['busyBtn']},table]
  const before=structuredClone(items)
  const effect=partTool('busyBtn')
  const result=planPlacement(items,effect,460,400,true)
  assert.equal(result.kind,'attach')
  assert.equal(result.box.id,btn.id)
  assert.equal(result.already,true)
  const visibleOnly=planPlacement(items,effect,460,400,true,false,new Set([btn.id]))
  assert.equal(visibleOnly.box.id,table.id)
  const emptySpace=planPlacement(items,effect,460,400,true,false,new Set([btn.id,table.id]))
  assert.equal(emptySpace.kind,'insert')
  assert.equal(emptySpace.box.id,3)
  const tableResult=planPlacement(items,partTool('tableSk'),200,400,true)
  assert.equal(tableResult.kind,'attach')
  assert.equal(tableResult.box.id,table.id)
  assert.equal(tableResult.already,false)
  for(const plan of [planPlacement(items,effect,460,400,true,true),planPlacement(items,effect,80,90,true),planPlacement(items,partTool('input'),460,400,true)]){
    assert.equal(plan.kind,'insert')
    assert.equal(plan.box.id,3)
  }
  assert.deepEqual(items,before)
})
test('external transfer accepts only registered identifiers and preserves mixed-case IDs',()=>{
  for(const p of parts){
    const data={types:['application/x-blueprint','application/x-blueprint-'+p.id.toLowerCase()],getData:()=>JSON.stringify({type:'control',variant:p.id,name:'ignored',note:'ignored',x:-100})}
    assert.deepEqual(transferredItem(data),partTool(p.id))
    assert.deepEqual(transferredItem(data,true),partTool(p.id))
  }
  for(const raw of ['','null','bad','{"type":"control","variant":"__proto__"}','{"type":"control","variant":"button"}','{"type":"chart","variant":"plain"}']){
    assert.equal(transferredItem({types:['application/x-blueprint-switch'],getData:()=>raw},true),null)
  }
  assert.equal(paletteItem('constructor','label'),null)
})
