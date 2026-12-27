import {test} from 'node:test'
import assert from 'node:assert/strict'
import {parts,findParts,byPart} from '../src/parts.js'
import {recentIds,newIds,newGroup,additions,addedOn} from '../src/updates.js'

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
  for(const [query,id] of [['마우스 없이','keyTips'],['양쪽 리스트','transfer'],['그래프 구간','brush']]){
    assert.ok(findParts({query}).includes(byPart[id]))
  }
})
