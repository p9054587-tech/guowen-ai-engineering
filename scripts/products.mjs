// Compile one portable, offline application per researched business scenario.
import {rolldown} from 'rolldown'
import fs from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {projects} from '../public/src/models.js'
import {esc} from '../public/src/common.js'
import {sampleBatch} from '../public/src/products/index.js'
import {manifest,toFile} from '../public/src/products/schedules.js'
const root=fileURLToPath(new URL('../',import.meta.url))
const read=(s,as='utf8')=>fs.readFile(join(root,s),as)
const logo='data:image/svg+xml;base64,'+await read('public/assets/brand/guowen-light.svg','base64')
const mark='data:image/png;base64,'+await read('public/assets/brand/G-32.png','base64')
const css=await read('public/styles/operations.css')
const pad=n=>String(n).padStart(2,'0')
async function collect(dir,count,letter){
 const arr=[]
 for(let i=1;i<=40;i+=count){
  const name=pad(i)+'-'+pad(i+count-1)
  const source=await read('public/src/'+dir+'/'+name+'.js')
  const line='export default ['
  assert(source.includes(line))
  const items=source.slice(source.indexOf(line)+line.length,source.lastIndexOf(']')).trim().split(/,\s*\n(?=[MP]\(\d+,)/)
  assert.equal(items.length,count,name)
  items.forEach((it,j)=>{
   assert(it.startsWith(letter+'('+(i+j)+','),it.slice(0,25))
   arr.push(it.replace(/,\s*$/,''))
  })
 }
 return arr
}
const schedules=(await read('public/src/products/schedules.js')).split('\n').filter(line=>line.startsWith('item('))
assert.equal(schedules.length,40)
const models=await collect('solutions',5,'M'),editions=await collect('products',10,'P')
const tmp=await fs.mkdtemp(join(root,'.product-'))
const out=join(root,'public/products'),example=join(root,'public/examples')
await fs.mkdir(example,{recursive:true})
await fs.mkdir(out,{recursive:true})
async function create(c){
 const {id,n,brand,name,industry,owner,review,output}=c
 const book=await read('materials/input/'+id+'.xlsx','base64')
 assert(book.startsWith('UEsDB'))
 const source=`import {model as M,amount as N,choice as C,entry as T,report as R,words,unique,ask,number as fmt,round,mismatch} from '../public/src/solutions/schema.js'
import {define as P,tally as count,distinct as kinds,groupCount as group,fmtNum as f,maxValue as max,repeated,sum} from '../public/src/products/logic.js'
import {start} from '../public/src/products/run.js'
const m=${models[n-1]}
const spec=${editions[n-1]}
start({...${JSON.stringify({id,n,brand,name,industry,owner,review,output})},m},spec,'${book}')`
 const input=join(tmp,id+'.js')
 await fs.writeFile(input,source)
 const bundle=await rolldown({input,platform:'browser',plugins:[{name:'one-manifest',transform(code,path){
  if(!path.endsWith('/products/schedules.js'))return null
  assert(schedules[n-1].startsWith('item('+n+','))
  return code.replace(/const maps=\[[\s\S]+?\n\]/,()=> 'const maps=['+schedules[n-1]+']').replace('maps[c.n-1]','maps[0]')
 }}]})
 let js
 try{
  const r=await bundle.generate({format:'iife',minify:true,codeSplitting:false,comments:false})
  assert.equal(r.output.length,1)
  js=r.output[0].code
 } finally {await bundle.close()}
 assert(!/<\/script/i.test(js))
 const page=`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline';img-src data:;style-src 'unsafe-inline';base-uri 'none';form-action 'none';connect-src 'none'">
<meta name="robots" content="noindex,nofollow"><meta name="theme-color" content="#0b1019">
<link rel="icon" href="${mark}"><meta id="identity" content="${logo}">
<title>${esc(c.m.title)} · 国文信息科技</title>
<style>${css}</style></head><body>
<div id="app"></div><noscript>本应用需要 JavaScript。请保存文件，再使用新版浏览器打开。</noscript>
<script>${js}</script></body></html>`
 await fs.writeFile(join(out,id+'.html'),page)
 await fs.writeFile(join(example,id+'.html'),'\uFEFF'+toFile(c,manifest(c,sampleBatch(c)),'虚构示例',logo))
 return Buffer.byteLength(page)
}
let size=0
try{
 const work=projects.filter(c=>!process.env.ONLY||process.env.ONLY.split(',').map(Number).includes(c.n))
 for(const c of work)size+=await create(c)
 console.log(work.length,'portable applications compiled,',size,'bytes')
}finally{await fs.rm(tmp,{recursive:true,force:true})}

