import {handoffs} from '../data/handoffs.js'
import {piece} from './studio/selection.js'
import {sources} from './studio/sources.js'
import {profiles} from '../data/discovery.js'
import {measure,splitTime} from './metrics.js'
import {esc,ext,$,$$,icon,saveText} from './common.js'
import {sectionTag,consultUrl} from './offer-ui.js'
import {duration,rangeText} from '../data/offers.js'
import {photos} from '../data/photography.js'
import {edition,sampleBatch} from './products/index.js'
import {manifest} from './products/schedules.js'
const anchor=(key,text)=>`<button data-chapter="${key}">${text}</button>`
const slot=(k,t)=>`<div><dt>${k}</dt><dd>${esc(t)}</dd></div>`
const weak=url=>/^(www\.)?(asealogistics\.com|dgjzjc\.com\.cn)$/.test(new URL(url).hostname)
const src=s=>`<li>${weak(s.url)?`<span>${esc(s.title)} · 直连受限，参考原站索引</span>`:ext(s.url,s.title)}<p>${esc(s.detail)}</p></li>`
export function reading(c){
 const d=profiles[c.id],m=measure(c)
 return `<nav aria-label="案例目录" class="chapter-nav">${anchor('profile','企业背景')+anchor('case-transfer','交接场景')+anchor('solution-flow','方案架构')+anchor('results','样本实测')+anchor('suitable','收益与预算')+anchor('try-one','单条试用')}</nav>
 <details class="source-fold"><summary>企业背景与岗位访谈 <span>查看来源和模拟问答 ${icon('plus',18)}</span></summary>
 <section class="fieldnotes" id="profile">
  <div class="field-context"><div>${sectionTag('Business context')}<h2>${esc(c.name)}</h2><p>${esc(d.profile)}</p>
   <div class="org-visit">${icon('book',19)}${ext(d.gallery.url,d.gallery.title)}</div>
   <details class="citation-panel"><summary>核对公开资料 · ${d.sources.length} 条</summary>${c.access?'<p>'+esc(c.access)+'</p>':''}<ul>${d.sources.map(src).join('')}</ul></details>
  </div><dl>${slot('公开规模',d.scale)+slot('组织与业务线索',d.staff)}<div><dt>研究边界</dt><dd>企业背景来自公开资料。访谈由国文模拟，原型使用虚构样本，未接入该企业系统。</dd></div></dl></div>
  <div class="sim-panel" id="conversation"><div class="sim-intro">
    ${sectionTag('Simulated interviews')}<h2>如果去现场，先问什么</h2><p>${esc(d.entry)}</p><small>岗位情境推演，非员工原话。</small>
   </div><div class="talk-track">
    <div class="talk-tabs" role="group" aria-label="选择访谈岗位">${d.talks.map((t,i)=>`<button type="button" data-role="${i}" aria-pressed="${!i}">${esc(t.role)}</button>`).join('')}</div>
    <div class="talk-live" aria-live="polite">${d.talks.map((t,i)=>`<section data-dialogue="${i}" ${i?'hidden':''}>
     <span>国文工程师</span><h3>${esc(t.ask)}</h3>
     <span>${esc(t.role)} · 模拟回答</span><p>${esc(t.answer)}</p>
     <div class="decision"><span>对应设计</span><p>${esc(t.decision)}</p></div>
     <button class="inline" data-next-role="${(i+1)%d.talks.length}">${i+1<d.talks.length?'下一岗 · '+esc(d.talks[i+1].role):'回到首访'}</button>
    </section>`).join('')}</div>
   </div>
  </div>
 </section>
 </details>
 <section id="solution-flow" class="field-arch">
  <div class="block-heading"><div>${sectionTag('Solution architecture')}<h2>${esc(c.title)}</h2></div><p>${esc(c.m.method)}</p></div>
  <div class="arch-track">${[['业务输入',c.m.path[0]],['整理与校验',c.m.path[1]],['规则引擎',c.m.path[2]],['人工决策',c.m.path[3]],['交付文件',c.output]].map(([k,v],i)=>`<div>${icon(['sheet','layers','scan','check','save'][i],24)}<small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div>
  <div class="flow-boundary"><span>当前原型 · 本机规则运行</span><span>试点可接入 · <a class="inline" href="#solutions?solution=${m.offer.id}">${m.offer.name}</a></span></div>
  <p class="arch-owner">${esc(c.review)}</p>
 </section>`
}
export function fit(c,calculator){
 const {unit,before,after,offer:o}=measure(c),d=profiles[c.id]
 return `<section class="wrap fit-project" id="suitable">
 <div class="block-heading"><div>${sectionTag('Pilot & budget')}<h2>适合您的企业吗？</h2></div><p>这里估算“${unit}”这条业务流程的实施费用。仅定制互动作品可单独<a class="inline" href="#solutions?work=${c.id}">测算作品预算</a>。</p></div>
 <div class="fit-content">
  <div class="fit-method"><p class="budget-module">${o.name}</p>
   <div class="fit-number"><div><small>配套流程参考预算</small><b>${rangeText(o.range)}</b></div><div><small>实施周期</small><b>${duration(o.weeks)}</b></div></div>
   <p>${o.scope}${o.limit}</p><a href="#solutions?solution=${o.id}" class="inline">查看估价范围与交付清单</a>
   <dl>${slot('试点与推广',d.pilot)+slot('暂停与回退',d.risk)+slot('验收指标',c.m.test)}</dl>
   <a class="btn accent" data-book-case href="${consultUrl(c.id,'','form')}">预约同款方案演示与报价</a>
  </div>
  <div class="fit-calc"><div class="before-after"><span>单次工时假设 · 含复核</span>${splitTime(before,after)}</div>${calculator}</div>
 </div>
 </section>`
}
export function bindReading(c){
 const choose=k=>{
  $$('[data-role]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.role===k)))
  $$('[data-dialogue]').forEach(d=>d.hidden=d.dataset.dialogue!==k)
 }
 $$('[data-role]').forEach(b=>b.onclick=()=>choose(b.dataset.role))
 $$('[data-next-role]').forEach(b=>b.onclick=()=>{
  choose(b.dataset.nextRole)
  const t=$('[data-role][aria-pressed=true]')
  t.focus({preventScroll:true});if(t.getBoundingClientRect().top<96)t.scrollIntoView({block:'start'})
 })
 $$('[data-chapter]').forEach(b=>b.onclick=()=>{
  const el=document.getElementById(b.dataset.chapter)
  if(el){const group=el.closest('details');if(group)group.open=true;el.tabIndex=-1;el.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}
 })
 const download=$('[data-field-dossier]')
 if(download)download.onclick=()=>{
  const d=profiles[c.id],{unit,before,after,offer:o}=measure(c),batch=sampleBatch(c),r=manifest(c,batch)
  const h=handoffs[c.id],w=piece(c),material=sources[c.id]
  const info=['国文信息科技　|　'+c.m.title,c.name+' · 公开业务研究','企业未参与此演示。以下为模拟访谈、虚构样本和实施建议。',d.profile,d.scale,d.staff,'演练来件　'+h.title,h.order,h.move,h.pass,'第一件作品　'+w.title,w.output,...w.results.map(([t,r,d])=>t+'　'+r+'\n'+d),'资料线索　'+material.fact+'　'+material.url,'配套程序　'+c.m.title,'模拟访谈',d.entry,...d.talks.flatMap(t=>[t.role+'　'+t.ask,t.answer,'设计建议　'+t.decision]),'原型架构',c.m.path.join(' → '),edition(c).story,'内置演示 '+batch.all.length+' 条，其中 '+batch.blocked+' 条待处理，输出'+r.name+' '+r.rows.length+' 行。','试点范围与预算',d.pilot,d.risk,c.m.test,'假设'+unit+'由 '+before+' 分钟降至 '+after+' 分钟。非客户实测。',o.name+'　'+rangeText(o.range)+'　'+duration(o.weeks),o.scope+o.limit,'公开来源',...d.sources.map(s=>s.title+'　'+s.url),d.gallery.title+'　'+d.gallery.url,'行业实拍　'+photos[c.id].source]
  saveText(c.brand+'业务研究与模拟走访.txt',info.join('\n\n'))
 }
}

