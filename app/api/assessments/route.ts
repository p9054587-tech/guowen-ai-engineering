import {env} from 'cloudflare:workers'
import {inquirySummary} from '../inquiry-summary.js'
import {byNeed,planFor,systems} from '../../../public/data/offers.js'
import {industries} from '../../../public/data/cases.js'
import {scales} from '../../../public/data/rules.js'
import {refinePlan} from '../../../public/data/pilot-scope.js'
import {catalog} from '../catalog'
export const dynamic='force-dynamic'
type Input = {industry:keyof typeof industries,scale:keyof typeof scales,systems:(keyof typeof systems)[],issues:string[],caseId:string,compact?:boolean}
const roles:Record<string,string>={
 data:'数据工程师、全栈工程师',agents:'智能体工程师、业务系统集成工程师',rag:'文档检索与 RAG 工程师',rpa:'RPA 工程师',gateway:'模型部署工程师、运维工程师'
}
const text=(v:unknown,max:number)=>typeof v==='string'&&v.trim().length<=max&&!/[\u0000-\u001f\u007f<>]/.test(v)?v.trim():''
const uuid=(k:unknown)=>typeof k==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(k)
const reply=(status:number,body:object)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})
const failed=(msg:string)=>reply(400,{error:msg})
const arrayOf=(a:unknown,max:number,test:(v:string)=>boolean)=>Array.isArray(a)&&a.length>0&&a.length<=max&&new Set(a).size===a.length&&a.every(v=>typeof v==='string'&&test(v))
const own=(obj:object,k:unknown)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(obj,k)
function validProfile(x:Input){
 return x&&own(industries,x.industry)&&own(scales,x.scale)&&typeof x.caseId==='string'&&catalog.has(x.caseId)
  &&arrayOf(x.systems,Object.keys(systems).length,k=>own(systems,k))&&!(x.systems.includes('none')&&x.systems.length>1)
  &&(x.compact===undefined||typeof x.compact==='boolean')
  &&arrayOf(x.issues,3,k=>Boolean(byNeed(k)))
}
// Profiles are structured selections only. No arbitrary notes, browser ID, IP,
// contact details or free-form diagnostic prompts go into ai_assessments.
export async function POST(req:Request){
 if(req.headers.get('Origin')!==new URL(req.url).origin||req.headers.get('Sec-Fetch-Site')==='cross-site')return reply(403,{error:'请从国文官网提交。'})
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('Content-Type')||''))return reply(415,{error:'请使用网站表单。'})
 if(Number(req.headers.get('Content-Length'))>6144)return reply(413,{error:'请求过长。'})
 try{
  const raw=await req.text()
  if(raw.length>3072)return reply(413,{error:'请精简提交内容。'})
  const f=JSON.parse(raw)
  if(!f||!uuid(f.intake)||!validProfile(f.selection)||!['lead','assessment'].includes(f.kind)||f.website||f.consent!==true)return failed('请检查系统、卡点和授权选项。')
  const x:Input=f.selection
  const plan=planFor(x)
  if(!plan?.product)return failed('请重新选择业务卡点。')
  const {product,first,amount,weeks}=plan
  const pilot=refinePlan(plan,x)
  const db=env.DB,id=f.intake
  const profile=JSON.stringify([x.industry,x.scale,x.systems,x.issues,x.caseId,...(plan.narrow?['compact']:[])])
  const {names,priorities,specialties,memo}=inquirySummary(x,plan,pilot,roles)
  const upsert=db.prepare('INSERT INTO ai_assessments (intake_id,profile,segment,size_band,current_systems,priorities,origin,module,budget_min_rmb,budget_max_rmb,weeks_min,weeks_max,engineer_roles,vendor_brief) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(intake_id) DO NOTHING').bind(id,profile,industries[x.industry],scales[x.scale].label,names,priorities,x.caseId,product.name,amount[0]*10000,amount[1]*10000,weeks[0],weeks[1],specialties,memo)
  const conflict=()=>reply(409,{error:'选项已经更新，请重新生成或预约。'})
  if(f.kind==='assessment'){
   const [insert,read]=await db.batch([upsert,db.prepare('SELECT 1 FROM ai_assessments WHERE intake_id=? AND profile=?').bind(id,profile)])
   if(!read.results.length)return conflict()
   return reply(insert.meta.changes?201:200,{saved:true})
  }
  const org=text(f.org,64),contact=text(f.contact,24),channel=text(f.channel,100)
  const isWC=f.method==='wechat'
  const validChannel=isWC?/^(?:[a-zA-Z][a-zA-Z0-9_-]{5,19}|1\d{10})$/.test(channel):/^(?:\+?[0-9 -]{7,22}|[^\s@]+@[^\s@]+\.[^\s@]+)$/.test(channel)&&(channel.includes('@')||channel.replace(/\D/g,'').length>=7)
  if(!org||!contact||!validChannel||!['wechat','regular'].includes(f.method)||!uuid(f.key)||!['工作日上午','工作日下午','均可'].includes(f.window))return failed('请核对公司、称呼和回联方式。')
  const replyTo=(isWC?'微信 ':'')+channel
  const receipt='GW-'+crypto.randomUUID().replaceAll('-','').slice(0,16).toUpperCase()
  // Keep the initial diagnosis unidentifiable until an explicit contact request.
  // Match the full profile and replay key in the same transactional batch.
  const [_,insert,,found]=await db.batch([upsert,
   db.prepare('INSERT INTO consultations (receipt,request_key,org,contact,channel,industry,team,topic,case_id,window,consent) SELECT ?,?,?,?,?,?,?,?,?,?,1 FROM ai_assessments WHERE intake_id=? AND profile=? AND receipt IS NULL ON CONFLICT(request_key) DO NOTHING').bind(receipt,f.key,org,contact,replyTo,x.industry,x.scale,first.pain,x.caseId,f.window,id,profile),
   db.prepare('UPDATE ai_assessments SET receipt=? WHERE intake_id=? AND profile=? AND receipt IS NULL AND EXISTS (SELECT 1 FROM consultations WHERE receipt=? AND request_key=?)').bind(receipt,id,profile,receipt,f.key),
   db.prepare('SELECT c.receipt FROM consultations c JOIN ai_assessments a ON c.receipt=a.receipt WHERE a.intake_id=? AND a.profile=? AND c.request_key=? AND c.org=? AND c.contact=? AND c.channel=? AND c.window=?').bind(id,profile,f.key,org,contact,replyTo,f.window)])
  const ref=(found.results[0] as {receipt?:string}|undefined)?.receipt
  if(!ref)return conflict()
  const {diagram}=pilot
  return reply(insert.meta.changes?201:200,{receipt:ref,diagram})
 }catch(e){
  if(e instanceof SyntaxError)return failed('请核对提交格式。')
  return reply(503,{error:'暂时无法登记，请保留提纲后重试。'})
 }
}
export function GET(){return reply(405,{error:'仅接受提交。'})}
