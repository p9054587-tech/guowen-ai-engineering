import {sources} from '../public/src/studio/sources.js'
import {works,loaders} from '../public/src/studio/catalog.js'
import {initial} from '../public/src/studio/runtime.js'
import {projects} from '../public/src/models.js'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
let hits=0,files=0
const unique=new Set()
assert.equal(Object.keys(works).length,40)
for(const c of projects){
 const {id}=c,p=(await loaders[id]()).default,w=works[id],base=initial(p)
 assert(!unique.has(w.title));unique.add(w.title)
 const ctx={camera:{a:0,e:0},photo:'./study.webp',source:sources[id],brand:c.brand,id}
 const test=(state)=>{
  hits++
  const out=p.compute({...base,...state},ctx)
  assert(out.visual&&out.title&&out.detail&&out.rows.length>=2&&out.files.length>=1,id)
  assert(!/NaN|Infinity|undefined|<script|onerror=alert\(1\)><img/.test(out.visual),id+' markup '+JSON.stringify(state))
  assert(!out.visual.includes('<img src=x'),id+' unsafe markup')
  for(const f of out.files){
   assert(!/NaN|Infinity|undefined/.test(f.body),id+' '+f.filename+' '+JSON.stringify(state))
   assert(!/[/\\]|^\./.test(f.filename)&&f.body.length>12,id+' '+f.filename)
  }
  return out
 }
 const file=await readFile(new URL('../public/showroom/'+id+'.html',import.meta.url),'utf8')
 assert(file.includes("connect-src 'none'")&&file.includes('st-inner')&&file.includes(p.title))
 assert((await readFile(new URL('../public/assets/showroom/'+id+'.webp',import.meta.url))).length>2000)
 const changes=p.presets.map(([name,x],i)=>{
  const out=test(x)
  assert.equal(Boolean(out.bad),i===1,id+' fixture '+i)
  assert.deepEqual(w.results[i],[name,out.title,out.detail])
  if(i===0)files+=out.files.length
  return out.visual
 })
 assert(new Set(changes).size>=2,id+' visual does not change')
 for(const f of p.fields){
  let values=f.opts||[f.min,f.max]
  if(f.type==='text'||f.type==='textarea')values=['','A'.repeat(f.max),'<img src=x onerror=alert(1)>','=7+7']
  for(const v of values)test({[f.k]:v})
 }
 for(const side of ['min','max'])test(Object.fromEntries(p.fields.filter(f=>f.min!==undefined).map(f=>[f.k,f[side]])))
 if(w.kind==='三维模型'){
  for(const a of [-175,-90,20,85,145]){ctx.camera={a,e:a/7};assert(test().visual.includes('<polygon'))}
 }
 if(c.n===5)assert.equal(test().files[0].body.match(/CIRCLE/g).length,4)
 if(c.n===28)assert(test({basis:'中心',b:2.04}).title.includes('0.22'))
 if(c.n===34)assert(test({start:508}).bad)
}
console.log('40 works, '+hits+' tests, '+files+' files at default values')

