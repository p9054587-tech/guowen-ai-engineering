import {simple,capabilityLead,bindCraft,departmentsIndex} from './capabilities.js'
import {tryCapability,bindLab} from './capability-labs.js'
import {piece} from './studio/selection.js'
import {icon,$,$$,esc,caseUrl} from './common.js'
import {byOffer,offers,rangeText,duration} from '../data/offers.js'
import {projects,findCase} from './models.js'
import {estimateWork} from './studio/estimate.js'
export const sectionTag=(en)=>`<p class="field-kicker" lang="en">${en}</p>`
export const consultUrl=(id='',offer='',channel='')=>'#diagnosis?'+new URLSearchParams(Object.fromEntries(Object.entries({case:id,solution:offer,reply:channel}).filter(([,v])=>v)))
export const phone='18925589564'
export const contactRow=(id='',offer='')=>`<div class="channel-links"><a href="tel:+86${phone}"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 3h4l2 5-3 2q3 5 7 7l2-3 5 2v4c-1 4-10-1-13-4S0 4 4 3Z"/></svg>189 2558 9564</a><a href="${consultUrl(id,offer,'wechat')}">${icon('book',17)}微信回联</a><a href="${consultUrl(id,offer,'form')}">${icon('appointment',17)}表单预约</a></div>`
const glyph=[
'M3 5c0-4 18-4 18 0s-18 4-18 0v14c0 4 18 4 18 0V5M3 12c0 4 18 4 18 0',
'M2 12l5-5 5 5-5 5zM12 12l5-5 5 5-5 5zM12 2v5m0 10v5',
'M3 3h8l3 3h7v15H3zM7 11h10m-10 5h6',
'M4 9a8 8 0 0 1 15-1l1 2m0-6v6h-6m6 5a8 8 0 0 1-15 1l-1-2m0 6v-6h6',
'M12 2 3 6v5q0 6 9 11 9-5 9-11V6zM8 12l3 3 5-6']
const mark=i=>`<svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round"><path d="${glyph[i]}"/></svg>`
export const menu=()=>`<div class="offer-menu">${offers.map((o,i)=>`<a href="#solutions?solution=${o.id}" class="offer-tile">${mark(i)}<div><small>${o.name}</small><h3>${simple[o.id][0]}</h3><p>${simple[o.id][1]}。</p></div><div class="tile-cost"><span>${rangeText(o.range)}　·　${duration(o.weeks)}</span><span>查看范围与估价</span></div></a>`).join('')}</div>`
export const designFlow=(nodes,label='方案架构图')=>`<ol class="map-flow" aria-label="${esc(label)}">${nodes.map((s,i)=>`<li>${icon(['sheet','layers','scan','check','save'][i%5],24)}<span>${esc(s)}</span></li>`).join('')}</ol>`
function gateway(){
 return `<section class="gateway"><div><h2>这次调用能通过吗？</h2><p>调整一次请求，查看模型网关如何拦截越权或超额调用。演示在本机执行规则，不会连接模型。</p></div>
 <form id="gate-test"><label>访问身份<select name="access"><option value="staff">已授权员工</option><option value="visitor">访客</option></select></label>
 <label>资料级别<select name="data"><option value="inside">内部资料</option><option value="public">公开样例</option></select></label>
 <label>目标服务<select name="model"><option value="local">内网模型</option><option value="cloud">云端模型</option></select></label>
 <label>本次用量 · 剩余 2,000 Token<input type="number" step="1" name="count" min="1" max="999999" required value="800"></label><output role="status"></output></form></section>`
}
export function bindGate(){
 const f=$('#gate-test')
 if(!f)return
 f.onsubmit=e=>e.preventDefault()
 const update=()=>{
  const {access,data,model,count}=Object.fromEntries(new FormData(f))
  const stop=access!=='staff'?'此身份没有调用权限':data==='inside'&&model!=='local'?'内部资料只能发往内网模型':!f.elements.count.validity.valid?'请输入正整数用量':+count>2000?'余额不足，请降低请求长度或申请额度':''
  const target=$('output',f)
  target.dataset.rejected=String(!!stop)
  target.textContent=stop?'已拦截 · '+stop:'可放行 · '+(model==='local'?'内网':'云端')+'模型，本次模拟后余 '+(2000-Number(count))+' Token'
 }
 f.oninput=update;update()
}
export function solutions(p){
 const w=findCase(p.get('work'))
 if(w)return {...estimateWork(w),scrollTarget:p.get('part')==='contact'?'#piece-contact':''}
 const o=byOffer(p.get('solution'))
 const content=o?`<section class="wrap detail-offer">
 <div class="trail"><a class="inline" href="#solutions">全部核心能力</a><span>${o.short}</span><a class="inline" href="#show?scene=${o.id}">看这一项的动画</a></div>
 <header>${sectionTag(o.en)}<h1>${simple[o.id][0]}</h1><strong class="o-tech">${o.name}　·　${simple[o.id][1]}</strong><p class="lead">${o.problem}</p></header>
 <div class="cost-head"><div><span>首期参考预算</span><b>${rangeText(o.range)}</b></div><div><span>预计实施周期</span><b>${duration(o.weeks)}</b></div><div><p>${o.scope}</p><small>按单项试点估算，正式报价取决于样本和接口。</small></div></div>
 <div class="link-group"><a class="btn accent" href="#diagnosis?solution=${o.id}">测算我的方案</a><a class="btn ghost" href="${consultUrl('',o.id,'form')}">预约演示与报价</a><a class="inline" href="#delivery?part=assure&solution=${o.id}">查看这项工程的验收表</a></div>
 ${o.id==='gateway'?gateway():tryCapability(o)}
 <section class="offer-steps"><h2>系统如何工作</h2>${designFlow(o.nodes)}</section>
 <div class="scope-list">${[['准备材料',o.input],['项目交付',o.items.join('、')+'。'],['验收方式',o.accept],['费用边界',o.limit]].map(([k,v])=>`<div><h3>${k}</h3><p>${v}</p></div>`).join('')}</div>
 ${o.id==='gateway'?'':`<h2>可以从这些场景开始</h2><div class="trial-list">${o.examples.map(n=>projects[n-1]).map(c=>`<a href="${caseUrl(c.id)}"><small>${c.industry} · 可交互 Demo</small><b>${piece(c).title}</b><p>${piece(c).context}</p></a>`).join('')}</div>`}
 <div class="learn-more"><a class="inline" href="#benchmarks?module=${o.id}">阅读 ${o.bench.join('、')} 等技术路线研究</a>${contactRow('',o.id)}</div>
 </section>`:`${capabilityLead(['0','1','2','3'].includes(p.get('craft'))?Number(p.get('craft')):0)}
 <section class="offer-zone" id="engineering"><div class="wrap solutions-top">${sectionTag('Enterprise AI')}<h2>五类 AI 工程</h2><p class="lead">需要和现有系统一起工作时，从下面选一条流程。点击每一项，都能先试一个例子。</p>
 ${menu()}<p class="price-note">预算只含单项试点工程。模型用量、机器人许可、服务器与持续维护另计。</p>
 <div class="learn-more"><a class="inline" href="#services">浏览 7 类 26 项专项服务</a><a class="btn accent" href="#diagnosis">免费测算企业 AI 改造方案</a></div></div></section>${departmentsIndex()}`
 return {html:content,title:o?.name||'核心能力',scrollTarget:!o&&p.get('part')==='engineering'?'#engineering':'',bind(){bindGate();bindLab();bindCraft()}}
}
