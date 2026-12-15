import {evaluate,number as fmt} from '../solutions/schema.js'
import {csvValue} from '../common.js'
export const define=(n,title,story,board,note,photo,examples,line,totals,group=null)=>({n,title,story,board,note,photo,examples,line,totals,group})
export const sum=(items,fn)=>items.reduce((t,x)=>t+Number(fn(x)),0)
export const tally=(items,fn)=>items.filter(fn).length
export const distinct=(items,fn)=>new Set(items.map(fn)).size
export const fmtNum=fmt
export const groupCount=(items,fn,unit=' 项')=>{
 const labels=new Map()
 for(const x of items){
  const k=String(fn(x))
  labels.set(k,(labels.get(k)||0)+1)
 }
 return [...labels].map(([name,count])=>[name,fmt(count)+unit])
}
export const maxValue=(items,fn)=>items.length?fmt(Math.max(...items.map(fn))):'—'
export function repeated(items,keys,note){
 const index=new Map(),hits=new Map()
 for(const row of items){
  for(const key of new Set(keys(row))){
   if(!key)continue
   const peers=index.get(key)||[]
   peers.push(row.id)
   index.set(key,peers)
  }
 }
 for(const [key,ids] of index)if(ids.length>1)for(const id of ids){
  const other=ids.find(j=>j!==id)
  if(!hits.has(id))hits.set(id,note+'「'+key+'」与第 '+other+' 条重复，请分别核对。')
 }
 return hits
}
export const freshRow=(values)=>({values:{...values},note:'',action:'',changes:0})
export const exampleRows=(m,spec)=>[...m.samples,...spec.examples.map(fields=>({...m.samples[1],...fields}))].map(freshRow)
export function runBatch(m,spec,rows){
 const all=rows.map((row,i)=>{
  const r=evaluate(m,row.values)
  return {...row,id:i+1,r,d:r.parsed,v:r.viz,problems:[...r.issues],good:r.ok}
 })
 const valid=all.filter(x=>!x.r.invalid&&x.action!=='return')
 const checks=spec.group?.(valid)||new Map()
 for(const x of all){
   if(checks.has(x.id)){x.problems.push(checks.get(x.id));x.good=false}
   x.focus=x.r.invalid?'字段待修正':spec.line(x)
   if(x.action==='review'&&!x.good)x.action=''
   x.stage=x.action==='return'?'已退回':!x.good?'待修正':x.action==='review'?'已核对':'待复核'
 }
 const ready=all.filter(x=>x.good&&x.action!=='return')
 const totals=ready.length?spec.totals(ready,all):[]
 return {all,ready,totals,checked:all.filter(x=>x.stage==='已核对').length,blocked:all.length-ready.length}
}
export const headings=m=>m.fields.map(f=>f.label+(f.unit?'（'+f.unit+'）':''))
const quote=v=>'"'+String(v).replaceAll('"','""')+'"'
export const exampleCSV=(m,spec)=>[headings(m),...exampleRows(m,spec).map(x=>m.fields.map(f=>x.values[f.key]))].map(v=>v.map(quote).join(',')).join('\r\n')
export function resultsCSV(c,spec,run){
 const {m}=c
 const top=['序号','复核状态',spec.board,'需核对项','输出内容',...headings(m),'核对明细','人工备注','修订次数','接手岗位','人工确认要求','来源说明']
 return [top,...run.all.map(x=>[x.id,x.stage,x.focus,x.problems.join('。'),x.r.invalid?'暂停生成':x.action==='return'?'已退回，暂停交接':!x.good&&x.r.ok?x.problems.join('。'):x.r.draft,...m.fields.map(f=>x.values[f.key]),x.r.rows.map(a=>a.join(' ')).join(' / '),x.note,x.changes,c.owner,c.review,'国文信息科技自主开发 · 本地处理，未连接企业系统'])].map(r=>r.map(csvValue).join(',')).join('\r\n')
}
export function parseCSV(raw,limit=201){
 const txt=String(raw).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n')
 const rows=[]
 let row=[],s='',quoted=false,after=false
 function commit(){
  row.push(s);s='';after=false
  if(row.length>40)throw Error('列数过多，请使用本应用提供的模板。')
 }
 function addRow(){
  commit()
  if(row.some(x=>x.trim()))rows.push(row)
  if(rows.length>limit)throw Error('每批最多处理 200 条，请分批导入。')
  row=[]
 }
 for(let i=0;i<txt.length;i++){
  const ch=txt[i]
  if(quoted){
   if(ch==='"'&&txt[i+1]==='"'){s+='"';i++}
   else if(ch==='"'){quoted=false;after=true}
   else s+=ch
  }else if(ch===',')commit()
  else if(ch==='\n')addRow()
  else if(after)throw Error('第 '+(rows.length+1)+' 行引号后缺少分隔符。')
  else if(ch==='"'&&!s.length)quoted=true
  else if(ch==='"')throw Error('第 '+(rows.length+1)+' 行引号格式不符。')
  else s+=ch
 }
 if(quoted)throw Error('有引号没有闭合，请核对后重试。')
 addRow()
 return rows
}
export function readRows(c,raw){
 if(raw.length>2000000)throw Error('文件过大。请按 200 条以内分批导入。')
 const text=raw.replace(/^\uFEFF/,'').trimStart()
 const fields=c.m.fields
 let rows,project=false
 if(text[0]==='{'){
  let doc
  try{doc=JSON.parse(text)}catch{throw Error('项目文件内容不完整，请使用本应用导出的 JSON。')}
  if(doc.kind!=='guowen.task.v1'||doc.id!==c.id||!Array.isArray(doc.rows))throw Error('这个项目文件与当前应用不匹配。')
  rows=doc.rows;project=true
 }else{
  const sheet=text.includes('\n')?text.split('\n'):[]
  const header=sheet.findIndex(line=>headings(c.m).every(h=>line.includes(h.replaceAll(' · ',' '))||line.includes(h)))
  const csv=header>0?sheet.slice(header).map(line=>line.replace(/^(?:x)?,/,'')).join('\n'):text
  const [head,...body]=parseCSV(csv)
  const expected=headings(c.m),keys=fields.map(f=>f.key)
  const names=head?.map(x=>x.trim())||[]
  const simple=headings(c.m).map(v=>v.replaceAll(' · ',' '))
  if(names.length===simple.length&&simple.every(k=>names.includes(k)))names.forEach((k,i)=>names[i]=expected[simple.indexOf(k)])
  const byName=expected.every(f=>names.includes(f)),byKey=keys.every(f=>names.includes(f))
  if((!byName&&!byKey)||names.length!==fields.length)throw Error('表头未匹配。请下载此应用的 CSV 样表，保留列名和单位。')
  const idx=(byName?expected:keys).map(k=>names.indexOf(k))
  rows=body.map((line,i)=>{
   if(line.length!==fields.length)throw Error('数据第 '+(i+1)+' 条有 '+line.length+' 列，应有 '+fields.length+' 列。')
   return freshRow(Object.fromEntries(fields.map((f,j)=>[f.key,line[idx[j]]])))
  })
 }
 if(!rows.length||rows.length>200)throw Error('每次应导入 1 至 200 条。')
 return rows.map((row,i)=>{
   if(!row?.values||typeof row.values!=='object')throw Error('第 '+(i+1)+' 条项目数据无效。')
   const v={}
   for(const f of fields){
     const val=row.values[f.key]
     if(typeof val!=='number'&&typeof val!=='string')throw Error('第 '+(i+1)+' 条缺少「'+f.label+'」。')
     if(String(val).length>(f.type==='text'||f.type==='textarea'?f.max:80)||/[\u0000-\u0008\u000B-\u001f\u007f<>]/.test(String(val)))throw Error('第 '+(i+1)+' 条「'+f.label+'」过长或含特殊字符。')
     v[f.key]=String(val).trim().normalize('NFC')
     if((f.type==='text'||f.type==='select')&&/[\r\n]/.test(v[f.key]))throw Error('第 '+(i+1)+' 条「'+f.label+'」只支持单行内容。')
     if(f.type==='number'&&v[f.key]&&(!/^-?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(v[f.key])||!Number.isFinite(Number(v[f.key]))))throw Error('第 '+(i+1)+' 条「'+f.label+'」须为数字，不附单位。')
     if(f.type==='number'&&v[f.key])v[f.key]=String(Number(v[f.key]))
     if(f.type==='select'&&v[f.key]&&!f.options.includes(v[f.key]))throw Error('第 '+(i+1)+' 条「'+f.label+'」请使用 '+f.options.join('、')+'。')
   }
   const action=project&&['return','review'].includes(row.action)?row.action:''
   const note=project&&typeof row.note==='string'?row.note.slice(0,200):''
   const out={values:v,action,note,changes:project&&Number.isSafeInteger(row.changes)&&row.changes>=0?row.changes:0}
   if(project&&row.was!=null){
    if(typeof row.was!=='object'||Array.isArray(row.was))throw Error('第 '+(i+1)+' 条改动记录无效。')
    for(const f of fields)if(Object.hasOwn(row.was,f.key)){
     const old=row.was[f.key]
     const bound=f.type==='text'||f.type==='textarea'?f.max:80
     if(typeof old!=='string'||old.length>bound||/[\u0000-\u0008\u000B-\u001f\u007f]/.test(old))throw Error('第 '+(i+1)+' 条起始值不完整。')
     if(old!==v[f.key])(out.was??={})[f.key]=old
    }
   }
   if(project&&typeof row.reason==='string'&&row.reason)out.reason=row.reason.slice(0,1200)
   return out
 })
}
export const packRows=(c,run)=>JSON.stringify({kind:'guowen.task.v1',id:c.id,app:c.m.title,output:c.output,rows:run.all.map(({values,note,action,changes,was,reason})=>({values,note,action,changes,was,reason}))},null,1)

