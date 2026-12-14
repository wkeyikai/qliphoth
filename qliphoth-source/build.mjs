import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=f=>fs.readFileSync(f,'utf8')
const json=x=>JSON.stringify(x).replaceAll('<','\\u003c')
const data=json(JSON.parse(read('data.json'))),icons=json(JSON.parse(read('icons.json')))
fs.mkdirSync('site/art',{recursive:true})
function build(offline){
 const art=n=>{
   const bytes=fs.readFileSync(n+'.jpg')
   if(offline)return 'data:image/jpeg;base64,'+bytes.toString('base64')
   const name='art/'+n.split('/').pop()+'-'+createHash('sha256').update(bytes).digest('hex').slice(0,10)+'.jpg'
   fs.writeFileSync('site/'+name,bytes)
   return name
 }
 const views=[6,7,1,2,3,4,5].map(n=>art('scenes/'+n))
 const crest=read('crest.svg').trim()
 const titleIcon='data:image/svg+xml,'+encodeURIComponent(crest.replaceAll('currentColor','#eac488'))
 const html=read('page.html').replace('<!--CREST-->',()=>crest)
 .replace('</head>',()=>`<link rel="icon" href="${titleIcon}">${offline?'':`<link rel="preload" as="image" href="${views[0]}">`}</head>`)
 .replace('/*CSS*/',()=>read('ui.css'))
 .replace('/*APP*/',()=>`const DB=${data},ART="${art('hero')}",SCENES=${json(views)},icons=${icons};\n`+read('app.js'))
 .replace('LICENSE',()=>read('LUCIDE-LICENSE.txt').replaceAll('--','—'))
 fs.writeFileSync(offline?'index.html':'site/index.html',html)
}
build(true)
build(false)

