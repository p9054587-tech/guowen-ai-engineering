import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
const base=process.argv[2]||'http://127.0.0.1:8746'
assert.ok(['localhost','127.0.0.1'].includes(new URL(base).hostname),'Local test only')
const form={org:'演示企业',contact:'测试',channel:'record@example.invalid',industry:'trade',scale:'micro',pain:'quote',caseId:'gw-04',window:'工作日上午',consent:true,key:randomUUID()}
const url=base+'/api/requests'
const post=async (f={},origin=base)=>{const r=await fetch(url,{method:'POST',body:JSON.stringify({...form,...f}),headers:{Origin:origin,'Content-Type':'application/json'}});const payload=await r.json();return {status:r.status,...payload}}
assert.equal((await fetch(base)).status,200)
assert.equal((await fetch(url)).status,405)
for(const k of [{org:''},{contact:'<b>'},{channel:'x'},{consent:false},{industry:'toString'},{scale:'big'},{key:'1'},{caseId:'gw-41'},{pain:'other'},{window:1},{website:'robot'}])assert.equal((await post(k)).status,400)
assert.equal((await post({},'https://example.invalid')).status,403)
const ok=await post(),replay=await post()
assert.equal(ok.status,201,JSON.stringify(ok))
assert.match(ok.receipt,/^GW-[0-9A-F]{16}$/)
assert.equal(replay.status,200)
assert.equal(ok.receipt,replay.receipt)
assert.equal((await post({contact:'第二次修改'})).status,409)
console.log('Local Requests API PASS / submission + receipt / rejection of 11 invalid forms, cross-origin and GET / idempotent retry and stale-key rejection')
const {services}=await import('../public/data/services.js')
const {studies}=await import('../public/data/studies.js')
const {createState,currentRef}=await import('../public/src/lead.js')
const refs=[...Array.from({length:40},(_,i)=>'case=gw-'+String(i+1).padStart(2,'0')),...services.map(s=>'job='+s.id),...studies.map(s=>'focus='+s.id)]
for(const ref of refs){
 const state=createState(new URLSearchParams(ref))
 const x=currentRef(state)
 assert(x&&state.industry&&state.pain,ref)
 const r=await post({key:randomUUID(),caseId:x.code,industry:state.industry,pain:state.pain})
 assert.equal(r.status,201,ref+' '+r.status)
}
for(const caseId of ['gw-00','job:__proto__','job:nosuchrole','study:crm','case:gw-01','job:voice\\r',null,[],true])assert.equal((await post({caseId,key:randomUUID()})).status,400)
console.log('Only catalog identifiers accepted. Valid topics checked:',refs.length)
for(const caseId of ['work:gw-00:011','work:gw-41:000','work:gw-16:020','work:gw-12:0000','work:gw-18:011\n'])assert.equal((await post({caseId,key:randomUUID()})).status,400)
for(const caseId of ['work:gw-01:001','work:gw-40:110','work:gw-28:100'])assert.equal((await post({caseId,key:randomUUID()})).status,201)
console.log('Structured work references verified')
