import {csvValue} from '../common.js'
import {freshRow,runBatch,headings} from './logic.js'
import {manifest} from './schedules.js'

// Keep the first value for a changed field, not every keystroke. Returning to
// the initial value clears its difference. A rejected record stays on hold.
export function updateField(row,key,next){
 const was=row.was??={}
 if(!Object.hasOwn(was,key))was[key]=String(row.values[key])
 row.values[key]=next
 if(String(next)===was[key])delete was[key]
 if(!Object.keys(was).length)delete row.was
 if(row.action==='review')row.action=''
 row.changes++
}
export function fieldChanges(m,row){
 const names=headings(m)
 return m.fields.flatMap((f,i)=>Object.hasOwn(row.was||{},f.key)&&String(row.values[f.key])!==String(row.was[f.key])?
  [[names[i],String(row.was[f.key]),String(row.values[f.key])]]:[])
}
export function compareNotes(c,run){
 const lines=[]
 for(const x of run.all){
  const updated=fieldChanges(c.m,x)
  if(!updated.length&&(x.reason||x.action==='return'))updated.push(['无字段差异','',''])
  for(const [name,was,now]of updated)lines.push([x.id,name,was,now,x.stage,x.problems.join('。'),x.reason||'',x.note])
 }
 return lines
}
export const comparisonCSV=(c,run)=>[['原单','核对项','起始值','当前值','状态','当前问题','最近一次退回说明','复核备注'],...compareNotes(c,run)]
 .map(r=>r.map(csvValue).join(',')).join('\r\n')

// Two isolated runs prevent deliberate cross-record collisions between fixtures.
export function exercise(c,spec){
 const {m}=c,first=freshRow(m.samples[0])
 const before=runBatch(m,spec,[first]),start=manifest(c,before)
 const right=freshRow(m.samples[0])
 for(const f of m.fields){
  const value=m.samples[1][f.key]
  if(String(first.values[f.key])!==String(value))updateField(right,f.key,value)
 }
 const after=runBatch(m,spec,[right]),end=manifest(c,after)
 return {before,after,start,end,fields:fieldChanges(m,right)}
}
