import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {build} from 'esbuild'
import {templates} from '../src/model.js'
import {programs} from '../src/programs.js'
import {exportHTML,outName} from '../src/drawing.js'
import {gallery} from './gallery.mjs'
import {partList} from '../src/part-browser.js'
import {reference,referenceCss} from './part-reference.mjs'

const read=p=>readFileSync(p,'utf8')
const {outputFiles}=await build({
  entryPoints:['src/main.jsx'], outfile:'editor.js', bundle:true, write:false,
  loader:{'.webp':'dataurl'},
  format:'iife', jsx:'automatic', minify:true, target:'es2022', charset:'utf8',
  plugins:[{name:'raw-text',setup(api){
    api.onResolve({filter:/\?raw$/},args=>({path:resolve(args.resolveDir,args.path.slice(0,-4)),namespace:'raw'}))
    api.onLoad({filter:/.*/,namespace:'raw'},args=>({contents:read(args.path),loader:'text'}))
  }}]
})
const js=outputFiles.find(f=>f.path.endsWith('.js')).text.replace(/<\/script/gi,'<\\/script')
const css=outputFiles.find(f=>f.path.endsWith('.css')).text
const licenses=['react','react-dom','scheduler','lucide-react'].map(n=>n+'\n'+read('node_modules/'+n+'/LICENSE')).join('\n')
const csp="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'"
const html=read('index.html').replace('</head>',()=>`<meta http-equiv="Content-Security-Policy" content="${csp}"><style>${css}</style></head>`)
  .replace('<script type="module" src="/src/main.jsx"></script>',()=>`<script>/*\n${licenses}\n*/\n${js}</script>`)
if(!html.includes(csp)||html.includes('src="/src/main.jsx"'))throw Error('Unexpected entry HTML')
mkdirSync('examples',{recursive:true})
writeFileSync('블루프린트.html',html)
const cssArt=read('src/drawing.css')
const guide=read('DESIGN.md')
const programGuide=read('PROGRAM.md')
const withEffects={...programs[1],name:'표 로딩과 갱신',items:programs[1].items.map(b=>
  b.variant==='grid'?{...b,effects:['tableSk','keepData','cellFlash']}:b)}
for(const example of [...templates,...programs,withEffects]){
  writeFileSync('examples/'+outName(example),exportHTML(example,cssArt+(example.target?read('src/control-skins.css'):''),example.target?programGuide:guide))
}
writeFileSync('보고서 샘플 모음.html',gallery(cssArt,read('scripts/gallery.css')))
console.log('블루프린트.html',Buffer.byteLength(html),'bytes')

// The separate illustrated dictionary only contains this project's own modules.
const standalone=await build({
  stdin:{contents:"import {mountParts} from './src/part-browser.js';mountParts(document.querySelector('main'),{startEffects:location.hash!=='#all'})",resolveDir:process.cwd()},
  bundle:true,write:false,metafile:true,format:'iife',target:'es2022',charset:'utf8'
})
if(Object.keys(standalone.metafile.inputs).some(file=>file.includes('node_modules')))throw Error('Unexpected dependency in part browser')
const dictionary=standalone.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const dictionaryHtml=`<!doctype html><html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<title>디자인 객체 백과사전 · 블루프린트</title>
<style>body{margin:0}main.part-browser{height:100vh;height:100dvh}${read('src/theme.css')}${read('src/part-browser.css')}${referenceCss}</style>
</head><body><main class="part-browser"></main>${reference()}<script>${dictionary}</script></body></html>`
writeFileSync('디자인 객체 백과사전.html',dictionaryHtml)
writeFileSync('UI 부품 도감.html',dictionaryHtml)
writeFileSync('UI 부품 목록.txt','\ufeff'+partList())
