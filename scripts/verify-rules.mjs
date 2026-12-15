import assert from 'node:assert/strict'
import {readdir} from 'node:fs/promises'
import {fieldCases} from '../public/data/field-cases.js'
import {evidence} from '../public/data/evidence.js'
import {evaluate} from '../public/src/solutions/schema.js'
const dir=new URL('../public/src/solutions/',import.meta.url)
export const modules=[]
for(const file of (await readdir(dir)).filter(x=>/^\d\d-\d\d\.js$/.test(x)).sort()) modules.push(...(await import(new URL(file,dir))).default)
let cases=0, rejected=0, exercised=0
const signatures=new Set()
for(const [i,m] of modules.entries()){
 const c=fieldCases[i], id=c.id
 assert.equal(m.id,id);assert.ok(evidence[id].source.startsWith('http'))
 assert.equal(new Set(m.fields.map(x=>x.key)).size,m.fields.length,id)
 assert.equal(m.path.length,5,id)
 assert.equal(m.samples.length,3,id)
 assert.ok(m.method&&m.test&&m.question&&m.fields.length>=3,id)
 for(const [j,s] of m.samples.entries()){
   const r=evaluate(m,s)
   assert.equal(!!r.invalid,false,id+' invalid sample '+j+JSON.stringify(r.issues))
   assert.equal(r.ok,j===1,id+' sample '+j+' '+JSON.stringify(r))
   assert.ok(r.rows.length>=2&&r.draft.length>4)
   assert.ok(!/NaN|undefined|\\[object Object\\]|Infinity/.test(JSON.stringify(r)),id)
   cases++
 }
 const changes=m.fields.map(f=> {
   const old=m.samples[1], invalid=evaluate(m,{...old,[f.key]:''})
   assert.ok(invalid.invalid,id+' '+f.key);rejected++
   if(f.type==='number')for(const v of [f.min-1,f.max+1,'Infinity','NaN']){assert.ok(evaluate(m,{...old,[f.key]:v}).invalid,id);rejected++}
   const alt=f.options??(f.type==='number'?[f.min,f.max]:['X','很长的内容','0,0,0'])
   for(const value of alt){const r=evaluate(m,{...old,[f.key]:value});assert.doesNotMatch(JSON.stringify(r.rows),/NaN|undefined|Infinity/,id);exercised++}
   return f.key
 })
 signatures.add(m.title)
}
assert.equal(signatures.size,modules.length)
if(!process.argv.includes('--partial'))assert.equal(modules.length,40)
console.log(`${modules.length} company models · ${cases} fixture decisions · ${rejected} malformed fields blocked · ${exercised} boundary and option cases`)
