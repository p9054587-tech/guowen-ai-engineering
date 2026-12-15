import {$,esc,icon,saveText,caseUrl} from './common.js'
import {findCase} from './models.js'
import {studyJobs,topic,specialize} from './topics.js'
import {studies} from '../data/studies.js'
import {adaptations} from '../data/adaptations.js'
import {serviceBy} from '../data/services.js'
import {industries} from '../data/cases.js'
import {pains,scales} from '../data/rules.js'

// All text and identifiers come from the published catalog, never from an input field.
export function reference(ref){
 if(!ref)return null
 const p=new URLSearchParams(ref),c=findCase(p.get('case'))
 if(c)return {
  ref:'case='+c.id,code:c.id,industry:c.sector,pain:c.pain,title:c.m.title,
  kind:'行业应用',name:c.brand+' · '+c.m.title,href:caseUrl(c.id),action:'返回应用案例',
  materials:[c.sample,c.input+'（虚构示例）'],guard:c.review,owner:c.owner,output:c.output,
  steps:[c.m.path[0]+'，'+c.m.path[1],c.m.path[2]+'，'+c.m.path[3],c.m.path[4]+'，由'+c.owner+'核准'],metric:c.m.test
 }
 const a=studies.find(s=>s.id===p.get('focus'))
 const s=serviceBy(a?studyJobs[a.id]:p.get('job'))
 if(!s)return null
 if(a){
  const t=adaptations[a.id]
  return {
   ref:'focus='+a.id,code:'study:'+a.id,industry:a.industries[0],pain:s.pain,
   title:t?.artifact||a.title,name:t?t.category+' · '+t.artifact:a.title,
   kind:({transfer:'标杆迁移建议',sample:'轻量样板',demo:'概念演示'})[a.type],href:'#cases?focus='+a.id,action:'回看参考方案',
   materials:[t?'按「'+t.fields.map(f=>f.title).join('、')+'」准备两份有差异的脱敏样本':'准备脱敏样本和人工核对结果',a.migration],
   guard:a.guard,output:t?.artifact||a.title,
   steps:['由经办人演示现有做法，记录处理和复核时间',a.solution,'请另一位同事独立复核并签记差异，保留原处理路径'],
   metric:'记录每次复核耗时和判断依据。'+a.guard
  }
 }
 return {ref:'job='+s.id,code:'job:'+s.id,industry:s.sector,pain:s.pain,
  title:s.name,name:s.name,kind:'服务方向',href:'#services?job='+s.id,action:'回看服务范围',
  materials:[s.sample,'另留一组未参与配置的样本和人工答案，供验收使用'],guard:s.stop,output:s.output,
  steps:['选一项日常任务，记录原操作、负责人和耗时',s.scope,'用留出的样本检查「'+s.output+'」'],metric:s.check
 }
}
export function createState(p){
 const source=topic('diagnosis',p),x=reference(source)
 return {industry:x?.industry||'',scale:'',pain:x?.pain||'',source,caseId:x?.code||''}
}
export function currentRef(state){
 const c=reference(state.source||(state.caseId?'case='+state.caseId:''))
 return c&&c.industry===state.industry&&c.pain===state.pain?c:null
}
export function contextText(x){return x?x.kind+'　'+x.name:''}
export function profile(state){
 const {industry,scale,pain}=state,x=currentRef(state)
 return [industries[industry],scales[scale]?.label,x?x.title:pains[pain]?.name].filter(Boolean).join(' / ')
}
export function outlineText(state={}){
 const x=currentRef(state),scope=profile(state)
 return ['你好，想请国文信息科技一起看一条业务流程。',scope?'想讨论的方向是「'+scope+'」。':'我们是＿＿行业的＿＿团队。',
  '现在由＿＿岗位处理＿＿，每月约＿＿笔，每笔含复核约＿＿分钟。',
  '最费时或容易出错的一步是＿＿。',x?'希望先看一份「'+x.output+'」的示例。':'希望最后能拿到＿＿。',
  '有一步必须交给人确认，即＿＿。','想约＿＿时间聊 20 分钟，先确定样本、试点范围、成本和验收办法。',x?'\n参考方向　'+contextText(x):''].filter(Boolean).join('\n')
}
export function outlineHTML(state){
 return `<div class="contact-copy">
   <div class="link-group"><button type="button" class="btn ghost thin" data-copy-outline>${icon('copy',16)}复制咨询提纲</button>
   <button type="button" class="inline" data-save-outline>下载文本</button></div>
   <p class="copy-feedback" role="status"></p>
   <details data-show-outline><summary>查看可转发的文字</summary><textarea rows="8" aria-label="咨询提纲" readonly>${esc(outlineText(state))}</textarea>
    <p class="mini">补上空白后，发给与你对接的国文同事。提纲仅含业务方向，未包含预约表中的联系方式。</p></details></div>`
}
export function bindOutline(getState){
 const box=$('.contact-copy'),area=$('textarea',box),notice=$('.copy-feedback',box),details=$('details',box)
 const update=()=>{
  const state=getState(),x=currentRef(state)
  area.value=outlineText(state)
  notice.textContent=''
  const code=$('.booking-summary')
  code.textContent=x?contextText(x)+'　·　拟交付 '+x.output:profile(state)
  const to=$('[data-diag]')
  if(to){
   const params=new URLSearchParams(x?.ref||'')
   for(const key of ['industry','scale','pain'])if(state[key])params.set(key,state[key])
   to.href='#diagnosis'+(params.size?'?'+params:'')
  }
 }
 $('[data-copy-outline]',box).onclick=async()=>{
   try{
    await navigator.clipboard.writeText(area.value)
    notice.textContent='已复制。粘贴后填好空白，发给国文联系人即可。'
   }catch{
    details.open=true;area.focus();area.select();area.setSelectionRange(0,area.value.length)
    notice.textContent='浏览器没有开放剪贴板。下方文字已选中，请长按或按复制快捷键。'
   }
 }
 $('[data-save-outline]',box).onclick=()=>saveText('国文信息科技-咨询提纲.txt',area.value)
 update()
 return update
}

