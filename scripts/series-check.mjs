import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {topics,filename} from '../public/data/series.js'
import {series} from '../public/src/series.js'
import {topic} from '../public/src/topics.js'
import {piece} from '../public/src/studio/selection.js'
import {projects,findCase} from '../public/src/models.js'

const folder=new URL('../public/series/',import.meta.url)
const digest=new Set()
const parse=part=>new URLSearchParams('view=sets&'+part)
const strip=html=>html.replace(/<[^>]+>/g,'')
assert.equal(topics.length,15)
assert.deepEqual(topics.flatMap(t=>t.seq).sort(),projects.map(c=>c.id).sort())
assert.deepEqual((await readdir(folder)).filter(x=>!x.startsWith('.')).sort(),topics.flatMap(t=>[t.key+'.html',t.key+'.pdf']))
const directory=series(parse('')).html
assert.equal((directory.match(/class="sets-item"/g)||[]).length,15)
assert.equal(series(parse('set=missing')).html,directory)
assert.equal(topic('cases',parse('set=missing&term=invalid')),'')
for(const [j,t] of topics.entries()){
 assert.equal('s'+String(j+1).padStart(2,'0'),t.key)
 assert.ok([2,3].includes(t.seq.length)&&t.tabs.length===t.seq.length)
 assert.ok(directory.includes('#cases?view=sets&set='+t.key))
 const [html,pdf]=await Promise.all(['html','pdf'].map(ext=>readFile(new URL(t.key+'.'+ext,folder))))
 const h=html.toString('utf8')
 assert.equal(pdf.toString('ascii',0,5),'%PDF-')
 assert.ok(pdf.length>50000 && html.length>100000)
 assert.ok(h.includes("connect-src 'none'")&&!/\/Users\/|chatgpt\.site|仅供内部|内部询价工作台/.test(h))
 assert.ok(strip(h.slice(h.indexOf('<h1'),h.indexOf('</h1>'))).includes(t.title),t.key)
 assert.deepEqual(Array.from(h.matchAll(/data-pick="(gw-\d\d)"/g),m=>m[1]),t.seq)
 for(const b of [html,pdf])digest.add(createHash('sha256').update(b).digest('hex'))
 const query='set='+t.key+'&step='
 assert.equal(topic('cases',parse(query+'-1')), 'case='+t.seq[0])
 for(const [i,id] of t.seq.entries()){
  const work=piece(findCase(id))
  assert.ok(h.includes(work.title),id)
  for(const n of [1,2]){
   const p=parse(query+(i+1)+(n===2?'&state=fixed':'')+'&search=privateQuery')
   const out=series(p).html
   assert.equal(topic('cases',p),'case='+id)
   assert.ok(out.includes('data-item="'+id+'"')&&out.includes('scenes/'+id+'-'+n+'.webp')&&out.includes(work.results[n][1]),id)
   assert.ok(out.includes('#cases?case='+id+'&part=work&sample=issue')&&out.includes('#solutions?work='+id))
   assert.ok(!out.includes('privateQuery')&&!out.includes('undefined'),id)
   for(const ext of ['html','pdf'])assert.ok(out.includes('download="'+filename(t)+'.'+ext+'"'))
  }
 }
}
assert.equal(digest.size,30)
console.log('15 guided collections cover 40 unique cases, 80 states, 30 independent downloads and scoped booking links')

