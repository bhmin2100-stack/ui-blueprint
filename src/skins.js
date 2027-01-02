export const looks={
  studio:['스튜디오','밝은 바탕과 인디고 강조색, 얇은 경계와 부드러운 모서리'],
  night:['미드나이트','짙은 남색 바탕에 민트 강조색과 밝은 글자'],
  classic:['기본','흰 바탕에 파란 강조색, 간결하고 선명한 윤곽']
}
export const skinNote=skin=>looks[skin].join(' · ')
const nightColors={
  '#6544bb':'#c8a0ff',
  '#25344c':'#eef6ff','#60718b':'#afc3dd','#cad5e5':'#44536c','#eef3fa':'#243553',
  '#e3ecff':'#253e5b','#295be7':'#42dec8','#8769df':'#ba9afd','#18887c':'#6eebd8',
  '#dbe4f5':'#42536d','#89aafa':'#6277de','#a9bfff':'#495f8d','#e8edf6':'#0e192d',
  '#91b2ff':'#6598fe','#f4f7ff':'#182941','#7ad6c7':'#9787fe',
  '#1c3051':'#e9f1ff','#596d89':'#b2c6e0','#e8eef8':'#2c405f','#cfdaea':'#3b5274',
  '#dbe4f0':'#496284','#f4f7fc':'#203451','#285ddd':'#53e1cf','#0f8276':'#67ebc7',
  '#8566cc':'#c8a0ff','#e3edff':'#243e67','#9cbafb':'#6b7de0','#202d46':'#182339',
  '#19263c':'#101b32','#e0eaff':'#dfeaff','#d8d9fc':'#d8d9fc','#376debaf':'#67b1ffcd',
  '#20aa91bc':'#58e8c9d3','#086149':'#77f3cc','#d7f5e9':'#153f43','#b52137':'#ff94a5',
  '#fff4d6':'#432f18','#eed59a':'#8e5f28','#774511':'#ffdfa2','#794c0d':'#4d2e05','#476cbb':'#8bbaee'
}
const studioColors={
  '#295be7':'#4956ef','#60718b':'#526582','#25344c':'#182544','#89aafa':'#98a8ff','#18887c':'#008678','#e3ecff':'#e9edff',
  '#1c3051':'#202a4b','#596d89':'#536181','#e8eef8':'#e7ebfc','#cfdaea':'#d8def1','#dbe4f0':'#c7d1eb',
  '#f4f7fc':'#f2f4fc','#285ddd':'#514dec','#0f8276':'#047e77','#8566cc':'#9467dd','#e3edff':'#e8eaff',
  '#75aad9':'#84a3eb','#4967af':'#4d53a3','#ffc461':'#ffb769','#9cbafb':'#b6bbff',
  '#f2a11d':'#ffa833','#8c9db7':'#6371d5','#fff4d6':'#fff2dd','#eed59a':'#f5c88e',
  '#19263c':'#181d2b','#202d46':'#1a2133','#376debaf':'#4956efbf','#20aa91bc':'#009e97c9','#476cbb':'#5e5acd'
}
export function tintArt(art,skin){
  if(skin==='classic')return art
  const night=skin==='night'
  return art.replace(/<(rect|circle|text|path|line|polygon|ellipse)\b[^>]*>/g,(tag,el)=>tag.replace(/(fill|stroke)="(#[a-f0-9]+)"/gi,(s,attr,color)=>{
    const hex=color.toLowerCase()
    let newColor=(night?nightColors:studioColors)[hex]
    if(night&&(hex==='#fff'||hex==='#ffffff'))newColor=el==='text'||el==='path'?'#0c2130':el==='circle'?'#ecffff':'#192844'
    if(night&&!newColor&&hex.length===7){
      const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
      if(Math.min(...rgb)>213)newColor='#263854'
      else if(Math.max(...rgb)<125)newColor='#c5d6ed'
    }
    return newColor?attr+'="'+newColor+'"':s
  }))
}
// Purpose-built small controls with matching silhouettes in the shelf and on the page.
export function detailedArt(k,skin,name,v,{rect,line,path,dot,t,mid,repeat}){
  if(skin==='classic')return
  const night=skin==='night',bg=night?'#172641':'#ffffff',light=night?'#243955':'#e9edfa'
  const a=night?'#46e0c3':'#4956ee',b=night?'#a698ff':'#8875f6',ink=night?'#e5edff':'#17213b'
  const muted=night?'#adc4da':'#536380',on=night?'#102032':'#fff',edge=night?'#486184':'#bdc9dd'
  const shadow=(x,y,w,h,r)=>rect(x,y+2,w,h,'#17256516',r)+rect(x,y+1,w,h,'#1725650e',r)
  switch(k){
    case 'grid':{
      const rows=[['측정 항목','결과','상태'],['검사 A','124','완료'],['검사 B','108','진행'],['검사 C','92','완료']]
      return rect(5,5,206,102,bg,8,edge)+rect(6,6,204,23,light,6)+rows.map(([label,n,status],i)=>{
        const y=21+25*i,c=i===2?a:night?'#5de2b2':'#008360'
        return t(17,y,label,10,i?ink:muted,i?550:650)+t(118,y,n,10,i?ink:muted,600,'end')+
          (i?rect(148,y-12,48,17,c+'1d',8)+dot(158,y-3,2.3,c)+t(165,y,status,9,c,600):mid(172,y,status,10,muted))+
          (i<3?line(13,y+8,202,y+8,light):'')
      }).join('')
    }
    case 'metricBox':return rect(14,9,188,94,bg,10,edge)+t(28,34,name||'완료 건수',12,muted)+t(26,81,'128',31,ink,710)+
      rect(138,19,48,21,a+'21',10)+mid(162,34,'+12%',11,a,620)+path('M109 82l13-13 11 6 16-15 14 8 20-17',a,2.4)+dot(183,51,3,a)
    case 'progress':return rect(15,51,146,10,light,5)+rect(15,51,98,10,a,5)+mid(185,61,'67%',13,ink,650)
    case 'heat':return repeat(60,i=>rect(18+i%10*18.2,9+Math.floor(i/10)*16,16,14,
      (night?['#233352','#3e527a','#4c7599','#3a95af','#1fb5b8','#46e0c3']:['#eef1ff','#c9d5ff','#98abfa','#617cec','#4c53cc','#3c358a'])[Math.floor(5*Math.abs(Math.sin(i*.12+i%10*.34)))],3))
    case 'button':return shadow(50,34,116,44,10)+rect(50,34,116,44,a,night?22:10)+line(63,35,153,35,'#ffffff3d')+
      (name?mid(108,61,name,13,on,650):path('M70 55l4 4 8-9',on,2)+mid(122,61,'저장하기',13,on,650))
    case 'switch':return shadow(33,41,53,30,15)+rect(33,41,53,30,a,15)+dot(70,57,12,'#0c21533d')+dot(70,56,12,'#fff')+path('M42 56l3 3 6-7',on,1.7)+t(99,61,name||'자동 저장',13,ink,600)
    case 'slider':case 'range':{
      const left=k==='slider'?22:65
      return rect(22,53,172,6,light,3)+rect(left,53,137-left,6,a,3)+[137,...(k==='slider'?[]:[65])].map(x=>dot(x,58,10,'#13234826')+dot(x,56,10,bg,a)+dot(x,56,4,a)).join('')+
        repeat(9,i=>dot(23+21.25*i,72,1.1,edge))
    }
    case 'find':case 'input':return shadow(12,36,192,40,9)+rect(12,36,192,40,bg,9,k==='input'?a:edge)+
      (k==='find'?dot(31,55,6,'none',muted)+line(35,59,40,64,muted,1.6):line(26,47,26,65,a,1.6))+
      t(k==='find'?49:31,60,name||(k==='find'?'이름으로 검색':'이름을 입력하세요'),12,muted)+
      (k==='find'?rect(174,45,21,22,light,5)+mid(184,60,'/',12,muted):'')
    case 'bars':case 'stack':case 'lineplot':case 'areaPlot':{
      const bars=k==='bars'||k==='stack',data=[21,36,29,48,36,54,v==null?59:Math.min(66,v*.76)]
      let result=rect(2,2,212,108,bg,9,light)+t(14,20,bars?'주간 처리량':'일별 추이',11,ink,650)+mid(179,20,'최근 7일',9,muted)+repeat(3,i=>line(14,32+i*28,202,32+i*28,light))
      result+=repeat(7,i=>mid(26+i*27,102,'월화수목금토일'[i],8,muted))
      if(bars)return result+data.map((h,i)=>rect(19+i*27,88-h,14,h,i===6?a:night?'#5573ac':'#b4c3fc',3)+(k==='stack'?rect(19+i*27,88-h,14,h*.4,b,3):'')).join('')
      const d='M'+data.map((h,i)=>(26+i*27)+' '+(88-h)).join('L')
      return result+path(d+'V88H26Z','none',0,a+(k==='areaPlot'?'38':'13'))+path(d,a,2.2)+data.map((h,i)=>dot(26+i*27,88-h,i===6?3.6:2.3,bg,a)).join('')
    }
    case 'donut':case 'gauge':{
      const pct=v??(k==='donut'?64:75),ring=k==='donut',angle=(ring?359.99:180)*pct/100
      const start=ring?-90:-180,end=(start+angle)*Math.PI/180,cy=ring?56:82
      const arc=(d,c)=>path(d,c,ring?12:14)
      return (ring?arc('M108 15a41 41 0 1 1-.01 0',light):arc('M67 82a41 41 0 0 1 82 0',light))+
        (pct?arc((ring?'M108 15':'M67 82')+'A41 41 0 '+(angle>180?1:0)+' 1 '+(108+41*Math.cos(end))+' '+(cy+41*Math.sin(end)),a):'')+
        mid(108,cy+(ring?6:0),pct+'%',17,ink,700)
    }
  }
}
