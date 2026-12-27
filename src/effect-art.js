// The same scenes work in the catalog, print, canvas and exported blueprints.
// A playhead of 0, 1 or 2 selects a named step. In-between values animate it.
const dark='#1c3051',gray='#596d89',pale='#e8eef8',edge='#cfdaea',ghost='#dbe4f0',light='#f4f7fc'
const blue='#285ddd',mint='#0f8276',lilac='#8566cc',white='#fff',inkBlue='#e3edff'
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=x=>{const n=clamp(x);return n*n*(3-2*n)}
const fade=(a,s)=>a<=0?'':a>=1?s:`<g opacity="${a.toFixed(3)}">${s}</g>`
const blur=(a,s)=>a<.05?s:`<g style="filter:blur(${a.toFixed(2)}px)">${s}</g>`
const transform=(v,s)=>`<g transform="${v}">${s}</g>`
const move=(x,y,s)=>transform('translate('+x+' '+y+')',s)
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
export function effectScene(k,time,{rect,dot,t,mid,line,path,tick,picture}){
  const v=time??1,start=ease((v-.08)/.54),end=ease((v-1.25)/.48),midway=start*(1-end)
  const travel=ease((v-.42)/1.13),mix=(a,b,n)=>fade(1-n,a)+fade(n,b)
  const label=(x,y,s,c=dark,w=600)=>t(x,y,s,10,c,w)
  const block=(x,y,w,h=9,c=ghost)=>rect(x,y,w,h,c,3)
  const frame=(x=9,y=5,w=198,h=102)=>rect(x,y,w,h,white,7,edge)
  const rows=(n,fn)=>repeat(n,i=>move(0,i*24,fn(i)))
  const badge=(x,y,w,s,bg=inkBlue,fg=blue)=>rect(x,y,w,17,bg,5)+mid(x+w/2,y+12,s,9,fg,650)
  const mark=(x,y)=>dot(x,y,7,mint)+tick(x,y)
  const pointer=(x,y)=>move(x,y,path('M0 0L15 10L8 11L5 17Z',white,1.2,dark))
  const bars=(c=blue)=>repeat(8,i=>{
    const h=[20,28,16,36,22,29,38,46][i]
    return rect(26+i*21,94-h,12,h,i===7?c:'#9cbafb',2)
  })
  const graph=(fresh=true)=>path(fresh?'M22 85L46 69 68 77 94 56 118 68 145 54 169 60 194 42':'M22 85L46 69 68 77 94 56 118 68 145 80 169 67 194 72',blue,2.6)+dot(194,fresh?42:72,3,blue)
  const plot=frame()+repeat(3,i=>line(22,45+i*24,195,45+i*24,pale))
  const check=(x,y,on)=>rect(x,y,12,12,on?blue:white,3,on?blue:edge)+(on?tick(x+6,y+6):'')
  const list=(current=false)=>frame()+label(22,23,'내 파일')+rows(3,i=>block(22,33,16,16,[inkBlue,'#d0f3ef','#ece5ff'][i])+label(46,45,['원본 이미지','측정 결과','참고 자료'][i],i===1&&current?blue:dark)+label(166,45,[24,12,8][i]+'개',gray))
  const pictureBand=(x,y,w,h)=>picture(x,y,w,h,'#75aad9')
  switch(k){
    case 'tableSk':case 'cellFlash':case 'inlineCell':{
      const loading=k==='tableSk',flash=k==='cellFlash'
      const cells=[['검사 A','24','완료'],['검사 B','16','확인 중'],['검사 C','12','완료']]
      return frame()+rect(12,8,192,22,light,4)+label(24,23,'검사명',gray)+label(97,23,'수량',gray)+label(149,23,'상태',gray)+
        rows(3,i=>{
          const changed=i===1&&!loading
          const vals=label(24,46,cells[i][0])+label(149,46,cells[i][2],i===1?gray:mint)
          let num=label(100,46,cells[i][1])
          if(changed&&flash)num=fade(midway,rect(89,31,50,21,'#c7f2e0',4)+label(113,46,'↑ 5',mint))+label(96,46,v<.4?'16':'21',v<.4?dark:mint,700)
          if(changed&&!flash)num=fade(midway,rect(89,31,43,21,white,4,blue)+line(114,35,114,48,blue,1.2))+label(98,46,v<.65?'16':'18')+fade(end,mark(127,42))
          const blank=block(24,37,47-i*5)+block(98,37,23)+block(149,37,33-i*3)
          return line(10,30,206,30,pale)+(loading?fade(midway,blank)+fade(end,vals+num):vals+num)
        })
    }
    case 'skeleton':case 'shimmer':{
      const basic=k==='skeleton'
      const people=repeat(basic?1:3,i=>{
        const x=basic?52:33,y=basic?55:24+i*32,tx=basic?84:56,r=basic?21:12
        const avatar=dot(x,y,r,[blue,mint,lilac][i])+mid(x,y+4,['김','이','윤'][i],11,white,700)
        const filled=avatar+label(tx,y-1,['김지수','이민영','윤도현'][i])+t(tx,y+11,['개발팀  ·  도구 설계','분석팀  ·  측정 검사','기획팀  ·  업무 관리'][i],9,gray,500)
        const empty=dot(x,y,r,ghost)+block(tx,y-10,57+i*7,8)+block(tx,y+4,95-i*10,6,pale)
        const dx=236*((v*.97+.47)%1)-32
        const glint=repeat(18,j=>{
          const px=dx+j*2
          const op=.65*Math.sin(j/18*Math.PI)
          const dy=Math.sqrt(Math.max(0,r*r-(px-x)**2))
          return fade(op,(dy>0?rect(px,y-dy,2,2*dy,white,0):'')+(px>=tx&&px<tx+57+i*7?rect(px,y-10,2,8,white,0):'')+(px>=tx&&px<tx+95-i*10?rect(px,y+4,2,6,white,0):''))
        })
        return fade(midway,empty+(basic?'':glint))+fade(end,filled)
      })
      return (basic?frame(12,19,192,74):frame())+people
    }
    case 'pulseSk':{
      const pulse=.35+.65*(.5+.5*Math.cos(v*Math.PI*4))
      return repeat(2,i=>move(i*101,0,frame(10,14,95,84)+label(22,34,i?'완료':'전체 검사',gray)+
        fade(midway*pulse,block(22,44,66,19,edge)+block(22,75,42,8))+
        fade(end,t(22,63,i?'94':'128',22,dark,700)+label(22,84,i?'73.4%':'건',mint))))
    }
    case 'staged':
      return frame()+repeat(3,i=>move(i*59,0,rect(21,14,54,29,light,4)+
        mix(block(26,21,25,5)+block(26,30,38,7),mid(48,32,['128건','94건','34건'][i],11,blue,700),start)))+
        mix(rect(21,50,172,45,pale,5)+block(31,60,48,7)+block(31,75,122,8),bars(),end)
    case 'blurUp':
      return frame()+rect(15,11,186,90,light,4)+fade(start,blur((1-end)*4,pictureBand(15,11,186,90)))
    case 'keepData':
      return plot+label(22,24,'처리량')+mix(label(73,24,'09:30',gray),label(73,24,'09:31',mint),end)+
        fade(midway,badge(143,11,53,'갱신 중'))+mix(graph(false),graph(),end)
    case 'busyBtn':{
      const spin=transform('rotate('+(v*550)+' 75 56)',path('M75 49a7 7 0 1 1-7 7',white,2))
      return rect(42,35,132,42,end>.5?mint:midway>.5?'#476cbb':blue,8)+fade(1-start,mid(108,61,'저장하기',13,white,650))+
        fade(midway,spin+mid(120,61,'저장 중',13,white,650))+fade(end,tick(76,56)+mid(118,61,'저장 완료',13,white,650))
    }
    case 'connected':
      return frame()+fade(1-travel,repeat(6,i=>picture(15+i%3*63,12+Math.floor(i/3)*46,58,40,i%2?'#c4aedb':'#68b3ab')))+
        pictureBand(78-63*travel,12,58+128*travel,40+48*travel)+fade(1-travel,pointer(114,35))
    case 'slideIn':{
      const d=ease((v-.33)/1.05)
      return list(true)+move((1-d)*119,0,rect(86,5,121,102,white,6,edge)+label(98,24,'측정 결과')+label(186,24,'×')+
        pictureBand(98,31,97,45)+label(98,93,'항목 12개',gray))
    }
    case 'crossFade':
      return plot+badge(22,14,45,'막대',travel>.5?light:blue,travel>.5?gray:white)+badge(70,14,45,'추세',travel>.5?blue:light,travel>.5?white:gray)+mix(bars(),graph(),travel)
    case 'rowExpand':{
      const d=ease((v-.35)/.9)
      return frame()+label(24,22,'검사 이력',gray)+line(18,29,198,29,pale)+
        path(d>.45?'M24 40l4 4 4-4':'M26 38l4 4-4 4',blue)+label(42,45,'검사 01',blue)+
        fade(d,rect(19,52,178,24,light,4)+label(42,68,'각도  55.3°',gray)+label(130,68,'정상',mint))+
        move(0,d*27,path('M26 61l4 4-4 4',gray)+label(42,68,'검사 02'))
    }
    case 'batchBar':
      return frame()+rows(3,i=>fade(i<2?start:0,rect(14,33,188,22,light,3))+check(23,38,i<2&&v>.39)+label(45,48,['원본 01','원본 02','원본 03'][i]))+
        mix(label(22,23,'파일 목록'),rect(13,9,190,23,blue,4)+label(22,24,'2개 선택',white)+label(119,24,'이동',white)+label(155,24,'내보내기',white),ease((v-.38)/.84))
    case 'undoToast':
      return frame()+label(22,23,'내 파일')+label(24,46,'원본 01.png')+fade(1-midway,label(24,66,'원본 02.png'))+
        move(0,-midway*20,label(24,86,'원본 03.png'))+
        fade(midway,rect(18,74,180,26,dark,5)+label(26,91,'1개 이동됨',white)+label(138,91,'되돌리기','#99cbff'))+fade(end,mark(182,63))
    case 'spotlight':
      return list()+badge(144,10,55,'내보내기',blue,white)+fade(midway,rect(9,5,198,102,'#172440aa',7)+rect(139,7,65,23,white,6)+badge(144,10,55,'내보내기',blue,white)+
        path('M162 40l7-8 7 8','none',0,white)+rect(55,39,140,53,white,6)+label(65,56,'결과를 파일로 저장해요')+badge(147,67,39,'확인',blue,white))
    case 'snapGuide':{
      const x=71-36*start
      return frame()+rect(35,19,95,27,inkBlue,4)+rect(x,63,137,27,'#ede7ff',4,lilac)+
        fade(midway,line(35,9,35,103,'#db4389',1.3)+dot(35,18,3,'#db4389')+dot(35,90,3,'#db4389'))+fade(1-end,pointer(x+97,81))
    }
    case 'dropLine':
      return frame()+repeat(3,i=>{
        const y=14+i*30+(i===2?-60:30)*end
        return fade(i===2?1-midway*.6:1,rect(24,y,168,22,light,4)+label(34,y+15,'⠿',gray)+label(56,y+15,['원본','요약','상세'][i]))
      })+fade(midway,line(21,11,196,11,blue,2)+dot(21,11,3,blue)+rect(80,38,106,25,inkBlue,5,blue)+label(95,54,'상세',blue)+pointer(152,54))
    case 'lens':{
      const x=85+end*54
      return pictureBand(15,7,186,98)+fade(start,move(x,49,dot(0,0,32,white,dark)+
        repeat(7,i=>repeat(7,j=>Math.hypot(i-3,j-3)<3.6?rect(-24.5+i*7,-24.5+j*7,6.8,6.8,j>i-2+Math.round(end*3)?'#598ad4':'#dbebff',0):''))+
        line(-12,0,12,0,dark)+line(0,-12,0,12,dark)+line(22,23,38,40,dark,5)))
    }
    case 'frosted':{
      const bg=pictureBand(11,6,194,100)
      return bg+fade(midway,`<svg x="91" y="14" width="103" height="83" overflow="hidden">${move(-91,-14,blur(4,bg))}</svg>`+
        rect(91,14,103,83,'#ffffffac',7,white)+label(105,34,'복사')+label(105,56,'이름 변경')+line(100,65,185,65,white)+label(105,84,'속성'))
    }
  }
}
