import {csvValue} from './common.js'
import {piece} from './studio/selection.js'
import {stories} from '../data/field-stories.js'
export const batchKeys=['minutesBefore','minutesAfter','handsBefore','handsAfter','perMonth']
const empty=()=>({minutes:'待测',hands:'待测',hours:'待核算',monthText:'',ok:true})
const tell=(delta,unit)=>{
 const n=Math.abs(delta)
 if(n<1e-9)return '相同'
 return (delta>0?'增加 ':'减少 ')+(n<.01?'不足 0.01':Number(n.toFixed(2)).toLocaleString('zh-CN'))+' '+unit
}
export function batchStats(vals){
 const [a,b,c,d,n]=vals.map(s=>String(s??'').trim())
 const item=empty()
 if([a,b].some(Boolean)){
  if(![a,b].every(s=>/^(?:0|[1-9]\d{0,5})(?:\.\d{1,2})?$/.test(s)))return {...empty(),ok:false,error:'请填写两次平均用时。分钟数最多保留两位小数。'}
  item.minutes=tell(Number(b)-Number(a),'分钟')
 }
 if([c,d].some(Boolean)){
  if(![c,d].every(s=>/^(?:0|[1-9]\d{0,5})$/.test(s)))return {...empty(),ok:false,error:'请把同一批的人工接手次数填全，使用非负整数。'}
  item.hands=tell(Number(d)-Number(c),'次')
 }
 if(n){
  if(!/^[1-9]\d{0,6}$/.test(n))return {...empty(),ok:false,error:'每月笔数请填写七位以内的正整数。'}
  if(!a||!b)return {...empty(),ok:false,error:'请先实测每笔人工用时，再按月换算。'}
  const hours=(Number(b)-Number(a))*Number(n)/60
  item.hours=tell(hours,'小时')
  item.monthText=`按每月 ${Number(n).toLocaleString('zh-CN')} 笔推算，人工用时${item.hours}。仅为样本外推。`
 }
 return item
}
const field=(k,t,i)=>`<input name="${k}" type="text" inputmode="${i<2?'decimal':'numeric'}" maxlength="${i<2?9:7}" aria-label="${t}" placeholder="待测">`
export function batchMarkup(){
 return `<fieldset class="pilot-time"><legend>用时与交接　<span>选填</span></legend>
 <p>用同一批业务。从接单到复核，计入返工和补录的人工时间，扣除等待。每交给另一位同事处理一次，记一次接手。</p>
 <table><thead><tr><th scope="col">核对项</th><th scope="col">原流程</th><th scope="col">试用后</th></tr></thead><tbody>
 <tr><th scope="row">每笔分钟</th><td>${field(batchKeys[0],'原流程每笔人工用时，分钟',0)}</td><td>${field(batchKeys[1],'试用后每笔人工用时，分钟',1)}</td></tr>
 <tr><th scope="row">接手总次</th><td>${field(batchKeys[2],'原流程人工接手总次数',2)}</td><td>${field(batchKeys[3],'试用后人工接手总次数',3)}</td></tr>
 </tbody></table>
 <label>每月处理笔数<input name="perMonth" type="text" inputmode="numeric" maxlength="7" placeholder="选填，按当月实际业务量"></label>
 <output aria-live="polite" data-batch-result></output></fieldset>`
}
export function batchLog(c,counts=['','',''],stats={},values=['','','','',''],notes=''){
 const s=stories[c.id],time=batchStats(values)
 if(!time.ok||(!stats.blank&&!stats.ok&&counts.some(Boolean)))return ''
 const rows=[['国文独立样例','项目','统计口径','同批样本总量','原流程计数','试用计数','原占比','试用占比','差异','原每笔人工分钟','试用每笔人工分钟','每笔用时差','原接手总次数','试用接手总次数','次数差','每月业务量','按月外推工时差','经办人复测意见','下次验证'],
 [c.id,piece(c).title,s.kpi,...counts,stats.old||'',stats.now||'',stats.change||'待实测',values[0],values[1],time.minutes,values[2],values[3],time.hands,values[4],time.hours,notes,s.next]]
 return rows.map(row=>row.map(csvValue).join(',')).join('\r\n')
}
