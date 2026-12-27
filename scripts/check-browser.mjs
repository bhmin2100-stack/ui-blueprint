import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {additions,recentIds} from '../src/updates.js'
import {byPart,parts} from '../src/parts.js'

export async function checkBrowser(dir){
  const file=name=>pathToFileURL(resolve(dir,name+'.html')).href
  const browser=await chromium.launch({channel:'chrome',headless:true,ignoreDefaultArgs:['--hide-scrollbars']})
  try{
    const ctx=await browser.newContext({offline:true,locale:'ko-KR'})
    const errors=[]
    ctx.on('request',r=>{if(!r.url().startsWith('file:'))errors.push(r.url())})
    const p=await ctx.newPage()
    p.on('pageerror',err=>errors.push(err.message))
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    p.setDefaultTimeout(4000)
    const q=s=>p.locator(s)
    const frame=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    const paper=q('.editor-paper')
    async function load(width,height,name='블루프린트'){
      await p.setViewportSize({width,height})
      await p.goto(file(name))
      await q(name==='블루프린트'?'.editor-paper':'.pb-grid').waitFor()
      await p.evaluate(()=>document.fonts.ready)
      await frame()
    }
    // Measure several consecutive frames with real scrollbars. A pixel of overflow
    // used to toggle the automatic zoom between two values forever.
    const geometry=()=>p.evaluate(()=>{
      const vp=document.querySelector('.viewport')
      const sheet=document.querySelector('.editor-paper').getBoundingClientRect()
      const box=sheet.width/1200
      const first=document.querySelector('.box').getBoundingClientRect()
      return [sheet.width,first.x,first.y,vp.scrollLeft,vp.scrollTop,Math.round(sheet.height/box)]
    })
    for(const width of [1080,1083,1086,1090,390,1440]){
      await load(width,width===390?844:900)
      const extend=q('.extend')
      for(let i=0;i<2;i++){
        await extend.scrollIntoViewIfNeeded()
        const before=await geometry()
        await extend.click()
        const expected=before.slice()
        expected[5]+=600
        for(let j=0;j<9;j++){
          await frame()
          assert.deepEqual(await geometry(),expected,'unstable canvas at '+width)
        }
        if(i===0){
          await p.keyboard.press('Control+z')
          await frame()
          assert.deepEqual(await geometry(),before)
          await p.keyboard.press('Control+y')
          await frame()
          assert.deepEqual(await geometry(),expected)
        }
      }
    }
    console.log('PASS stable width, position, 600px growth, undo and redo at six screen sizes')
    const date=Object.keys(additions).sort().at(-1)
    const now=Date.parse(date+'T09:00:00+09:00')
    await p.clock.setFixedTime(now)
    const fresh=recentIds(now)
    await load(1440,900)
    await q('.extend').click()
    await q('.viewport').evaluate(el=>{el.scrollTop=el.scrollHeight})
    const start=await q('.box').count()
    for(const id of additions[date]){
      await q('.fresh-launch').click()
      const cards=q('.pb-grid [data-show]')
      assert.deepEqual(await cards.evaluateAll(ns=>ns.map(n=>n.dataset.show)),fresh)
      assert.equal(await q('.pb-grid .pb-new').count(),fresh.length)
      const card=q('.pb-grid [data-show="'+id+'"]')
      await card.scrollIntoViewIfNeeded()
      const r=await card.boundingBox(),s=await paper.boundingBox()
      await p.mouse.move(r.x+r.width/2,r.y+42)
      await p.mouse.down()
      await p.mouse.move(s.x+s.width/2,s.y+s.height-s.width/4,{steps:12})
      await q('.drop-preview').waitFor()
      await p.mouse.up()
      await q('.box.selected').waitFor()
      assert.equal(await q('.box').count(),start+1)
      assert.equal(await q('#item-name').inputValue(),byPart[id].ko)
      assert.ok(Number(await q('.geometry input').nth(1).inputValue())>=824)
      await p.keyboard.press('Control+z')
      await frame()
      assert.equal(await q('.box').count(),start)
    }
    console.log('PASS new items dragged into expanded page',date,additions[date].join(', '))
    for(const width of [1440,390]){
      await load(width,880,'디자인 객체 백과사전')
      if(width>1000)await q('.pb-nav button:has(.pb-new)').click()
      else await q('.pb-filters select').selectOption({label:'NEW · 새로 추가'})
      assert.equal(await q('.pb-grid .pb-new').count(),fresh.length)
      for(const id of additions[date]){
        await q('.pb-grid [data-show="'+id+'"]').click()
        assert.ok((await q('#pb-title').innerText()).includes(byPart[id].ko))
        assert.ok((await q('.pb-detail-head').innerText()).includes(date))
        assert.ok(await q('.pb-details').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
        await q('[data-back]').click()
      }
      if(width>1000)await q('[data-group="0"]').click()
      else await q('.pb-filters select').selectOption({index:0})
      assert.equal(await q('.pb-grid .pb-tile').count(),parts.length)
      const show=async id=>q('.pb-grid [data-show="'+id+'"]').click()
      await show('keyTips')
      await q('[data-keytips]').press('f')
      assert.match(await q('.pb-demo output').innerText(),/파일/)
      await q('[data-back]').click()
      await show('transfer')
      await q('[data-move="1"]').click()
      assert.equal(await q('.pb-demo output').innerText(),'선택됨 3개')
      await q('[data-move="0"]').click()
      assert.equal(await q('.pb-demo output').innerText(),'선택됨 2개')
      await q('[data-back]').click()
      await show('brush')
      const el=q('.pb-brush')
      await el.scrollIntoViewIfNeeded()
      const r=await el.boundingBox()
      await p.mouse.move(r.x+r.width*.8,r.y+40)
      await p.mouse.down()
      await p.mouse.move(r.x+r.width*.2,r.y+40,{steps:8})
      await p.mouse.up()
      const values=()=>q('.pb-demo input').evaluateAll(list=>list.map(i=>Number(i.value)))
      const [a,b]=await values()
      assert.ok(a>=13&&a<=15&&b>=85&&b<=87)
      await q('[data-clear]').click()
      assert.deepEqual(await values(),[0,100])
      await q('[data-back]').click()
    }
    await p.clock.setFixedTime(now+7*86400000)
    await load(1440,900)
    assert.equal(await q('.fresh-launch').count(),0)
    await p.keyboard.press('p')
    await q('.pb-grid').waitFor()
    assert.equal(await q('.pb-grid .pb-new').count(),0)
    assert.equal(await q('.pb-grid .pb-tile').count(),parts.length)
    assert.deepEqual(errors,[])
    console.log('PASS desktop/mobile demos, NEW expiry, all objects retained, no external requests or errors')
  }finally{await browser.close()}
}
