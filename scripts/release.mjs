// Build a portable ZIP. Verify its extracted contents offline before replacing the last good copy.
import {zipSync,unzipSync} from 'fflate'
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync,unlinkSync,rmdirSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {checkBrowser} from './check-browser.mjs'
import assert from 'node:assert/strict'
import {programs} from '../src/programs.js'
import {outName} from '../src/drawing.js'
import {additions} from '../src/updates.js'

const files=['블루프린트.html','디자인 객체 백과사전.html','UI 부품 목록.txt','PROGRAM.md',
  ...programs.map(doc=>'examples/'+outName(doc)),'examples/표 로딩과 갱신-설계도.html']
const contents=Object.fromEntries(files.map(path=>[path,readFileSync(path)]))
const readme=readFileSync('README.md','utf8').split('## 기존 보고서 설계도')[0]
  .replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replaceAll('**','').replace(/\r?\n/g,'\r\n')
contents['사용법.txt']=Buffer.from('\ufeff'+readme.trim()+'\r\n')
const releaseDay=Object.keys(additions).sort().at(-1)
const zip=zipSync(contents,{level:9,mtime:new Date(releaseDay+'T09:00:00')})
const extracted=unzipSync(zip)
assert.deepEqual(Object.keys(extracted).sort(),Object.keys(contents).sort())
mkdirSync('.build',{recursive:true})
const dir=mkdtempSync(join('.build','release-'))
const temporaryFiles=[],folders=new Set([dir])
try{
  for(const [name,data] of Object.entries(extracted)){
    assert.ok(contents[name].equals(data),name)
    if(name.endsWith('.html'))assert.doesNotMatch(contents[name].toString(),/<(?:img|script|iframe|link)\b[^>]*?\s(?:src|href)\s*=/i)
    const file=join(dir,name)
    mkdirSync(dirname(file),{recursive:true})
    folders.add(dirname(file))
    writeFileSync(file,data)
    temporaryFiles.push(file)
  }
  await checkBrowser(dir)
}finally{
  // Only remove what this run wrote. Recursive rmSync crashes on some Windows paths.
  for(const file of temporaryFiles)unlinkSync(file)
  for(const folder of [...folders].reverse())rmdirSync(folder)
}
writeFileSync('ui-blueprint.zip',zip)
console.log('PASS ui-blueprint.zip',files.length+1,'files',zip.length,'bytes')
