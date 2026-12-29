const key='blueprint-theme'
export function initTheme(){
  let theme='dark'
  try{if(localStorage.getItem(key)==='light')theme='light'}catch{}
  document.documentElement.dataset.theme=theme
  return theme
}
export function switchTheme(){
  const next=document.documentElement.dataset.theme==='light'?'dark':'light'
  document.documentElement.dataset.theme=next
  try{localStorage.setItem(key,next)}catch{}
  return next
}
