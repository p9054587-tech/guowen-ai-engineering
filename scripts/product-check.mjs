import fs from 'node:fs'
import assert from 'node:assert/strict'
import {projects,findCase} from '../public/src/models.js'
import {manifest,toFile,tableCSV,schedule} from '../public/src/products/schedules.js'
import {readRows,exampleCSV,exampleRows,resultsCSV,runBatch,parseCSV,packRows,freshRow,headings} from '../public/src/products/logic.js'
import {edition,sampleBatch,editions} from '../public/src/products/index.js'
import {exercise,comparisonCSV,fieldChanges,updateField} from '../public/src/products/compare.js'
import {plate} from '../public/src/figures.js'
const files=fs.readdirSync('public/products').filter(f=>f.endsWith('.html'))
assert.equal(40,files.length)
assert.equal(40,new Set(editions.map(s=>s.title)).size)
assert.equal(40,new Set(projects.map(c=>schedule(c).name)).size)
let runs=0,columns=0,lines=0,fieldUpdates=0,practiceRows=0
for(const c of projects){
 const {m,id,n}=c,spec=edition(c),run=sampleBatch(c),rows=exampleRows(m,spec),apply=rows=>runBatch(m,spec,rows)
 const report=manifest(c,run)
 const lab=exercise(c,spec)
 assert(lab.fields.length&&lab.before.blocked===1&&lab.after.blocked===0&&lab.end.rows.length>0)
 assert.equal(lab.start.rows.length,0)
 fieldUpdates+=lab.fields.length
 practiceRows+=lab.end.rows.length
 const restored=readRows(c,packRows(c,lab.after))
 assert.deepEqual(fieldChanges(m,restored[0]),lab.fields)
 assert.deepEqual(parseCSV(comparisonCSV(c,lab.after)).slice(1).map(row=>row.slice(1,4)),lab.fields)
 assert.equal(parseCSV(comparisonCSV(c,run)).length,1)
 const simulated={...freshRow(m.samples[1]),action:'return',reason:'等待复核',note:'=测试'}
 const f0=m.fields[0].key,orig=simulated.values[f0]
 updateField(simulated,f0,'')
 assert.equal(simulated.action,'return')
 assert.equal(fieldChanges(m,simulated).length,1)
 assert.ok(comparisonCSV(c,apply([simulated])).includes("'=测试"))
 updateField(simulated,f0,orig)
 assert.equal(fieldChanges(m,simulated).length,0)
 const waiting=apply([simulated])
 assert.equal(waiting.blocked,1)
 assert.equal(manifest(c,waiting).rows.length,0)
 assert.equal(readRows(c,packRows(c,waiting))[0].reason,'等待复核')
 const checkOnce={...freshRow(m.samples[1]),action:'review'}
 updateField(checkOnce,f0,'')
 assert.equal(checkOnce.action,'')
 const badTrace={...freshRow(m.samples[1]),was:{[f0]:['无效']}}
 assert.throws(()=>readRows(c,packRows(c,apply([badTrace]))))
 assert.equal(n,schedule(c).n)
 assert.equal(n,spec.n)
 const app=fs.readFileSync('public/products/'+id+'.html','utf8')
 assert(app.includes(m.title)&&app.includes(schedule(c).name)&&app.includes('connect-src \'none\'')&&!app.includes('<script src='))
 assert(!app.includes(schedule(projects[n%40]).name))
 assert(app.includes(fs.readFileSync('materials/input/'+id+'.xlsx').toString('base64')))
 assert.deepEqual(run.all.map(x=>x.good),[false,true,false,![29,36].includes(n),false],id)
 assert(!run.all.some(x=>x.r.invalid),id)
 assert(run.totals.length>=1)
 assert.equal(run.checked,0)
 assert.equal(manifest(c,run,true).rows.length,0)
 assert(report.rows.length>=run.ready.length)
 assert.equal(report.excluded.length,run.blocked)
 assert.equal(parseCSV(tableCSV(report),15000).length,report.rows.length+1)
 assert.equal(parseCSV(resultsCSV(c,spec,run)).length,6)
 assert(!/undefined|NaN|Infinity/.test(JSON.stringify(run)+toFile(c,report,'虚构样本','test')),id)
 for(const line of report.rows){
  assert.equal(line.length,report.head.length,id)
  assert(line.every(t=>['string','number'].includes(typeof t)&&(typeof t!=='number'||Number.isFinite(t))),id)
  lines++
 }
 for(const x of run.all)assert(!/undefined|NaN|Infinity/.test(plate(c,x.r)),id)
 const values=readRows(c,exampleCSV(m,spec))
 assert.deepEqual(apply(values).totals,run.totals,id)
 assert.deepEqual(apply(readRows(c,packRows(c,run))).all.map(x=>x.r),run.all.map(x=>x.r))
 assert.throws(()=>readRows(projects[n%40],packRows(c,run)))
 for(const bad of ['', 'a,b\n11,12','"年度','x'.repeat(2000002),JSON.stringify({kind:'guowen.task.v1',id,rows:Array(201).fill(rows[1])})])assert.throws(()=>readRows(c,bad))
 const blank=freshRow(Object.fromEntries(m.fields.map(f=>[f.key,''])))
 assert.equal(apply([blank]).blocked,1)
 const max=Array.from({length:200},()=>freshRow(rows[1].values))
 assert.equal(apply(readRows(c,packRows(c,apply(max)))).all.length,200)
 for(const f of m.fields){
   columns++
   const bad=f.type==='number'?['',f.min-1,f.max+1,0.5*f.step+f.min,'NaN']:f.type==='select'?['','错误值']:['','\n','<script>x</script>']
   for(const v of bad){
    const input=freshRow({...rows[1].values,[f.key]:v})
    const outcome=apply([...rows,input])
    assert(outcome.all[5].r.invalid, id+' '+f.key+' '+v)
    assert.deepEqual(outcome.ready.map(x=>x.id),run.ready.map(x=>x.id))
    assert(!plate(c,outcome.all[5].r).includes('<script>'))
    assert.equal(outcome.checked,0);runs++
   }
   const good=f.type==='number'?[f.min,f.max]:f.options||['0009','X1-ABC','Acme & Co.']
   for(const v of good){
    const input=freshRow({...rows[1].values,[f.key]:v})
    const result=apply([input])
    assert(!/NaN|undefined|Infinity/.test(JSON.stringify(result)+plate(c,result.all[0].r)+tableCSV(manifest(c,result))),[id,f.key,v].join(' '))
    runs++
   }
 }
 rows[1].note='=假设公式 & 检查 "引用"'
 rows[1].action='review'
 const tested=apply(rows)
 assert.equal(tested.checked,1)
 assert.equal(manifest(c,tested,true).selected.length,1)
 const csv=resultsCSV(c,spec,tested)
 assert(csv.includes("'=假设公式"))
 assert(toFile(c,manifest(c,tested),'测试','test').includes('&amp; 检查 &quot;'))
 assert.equal(apply(readRows(c,packRows(c,tested))).checked,1)
 rows[1].action='return'
 assert.equal(apply(rows).blocked,run.blocked+1)
 assert(!manifest(c,apply(rows)).rows.some(r=>r[0]===2))
 if(spec.group){
  const same=[{...freshRow(rows[1].values),action:'review'},freshRow(rows[1].values)]
  if(n===7){same[1].values.title='另一工程';same[1].values.annex='另一工程'}
  if(n===11)Object.assign(same[1].values,{pdf:'B',step:'B',signed:'B'})
  if(n===34)same[1].values.start+=15
  const conflict=apply(same)
  assert.equal(conflict.checked,0,id);assert.equal(conflict.blocked,2,id)
  for(const row of conflict.all)assert.equal(row.action,'')
  assert(conflict.all.every(x=>x.r.ok&&x.problems.length>0),id)
  same[1].action='return'
  assert.equal(apply(same).ready.length,1,id)
 }
}
const doc=n=>manifest(projects[n-1],sampleBatch(projects[n-1]))
assert.deepEqual(doc(3).rows.map(x=>x[3]).slice(0,3),['S-01','S-02','S-03'])
assert.equal(doc(4).rows[0][4],38)
assert.equal(doc(17).rows[0][5],2.5)
assert.equal(doc(20).rows.reduce((sum,x)=>sum+x[5],0),0.702)
assert.deepEqual(doc(22).rows.slice(0,3).map(r=>r.slice(1,3)),[['删除','C08'],['新增','C18'],['替换','U3']])
assert.deepEqual(doc(26).rows.slice(0,3).map(r=>r[4]),[1,3,2])
assert.deepEqual(doc(31).rows.slice(0,4).map(r=>r[1]),['海运','清关服务','税费承担','末端派送'])
assert.deepEqual(doc(36).rows.map(r=>r[1]),['蓝色彩卡','红色彩卡','说明书'])
assert.deepEqual(parseCSV('ab,"c,d","e""f"\r\n"g\nh",i,j'),[['ab','c,d','e"f'],['g\nh','i','j']])
assert.equal(fieldUpdates,85);assert.equal(practiceRows,59)
console.log({fieldUpdates,practiceRows,editions:editions.length,sampleRows:200,columns,fieldTests:runs,renderedManifestLines:lines,crossChecks:editions.filter(s=>s.group).length})
