import {byNeed,byOffer,rangeText,duration} from '../data/offers.js'
import {topicsForStudy} from './bench-offers.js'
import {designFlow} from './offer-ui.js'
import {photos} from '../data/photography.js'
import {$,$$,label,icon,opt,esc,ext,saveText} from './common.js'
import {adaptations,studiesOrder} from '../data/adaptations.js'
import {serviceBy} from '../data/services.js'

const metric=(c)=>`<div class="original-metric">${c.id==='kuken'?'<div class="metric-before"><b>接近 1 小时</b><span>原先查找</span></div>':''}<div><b>${esc(c.metric)}</b><span>${esc(c.unit)}</span></div></div>`
const drawing=()=>`<svg class="diagram-fh" viewBox="0 0 356 238" aria-hidden="true">
 <g fill="none" stroke="currentColor" stroke-width="1.4">
  <g transform="translate(122 115)"><circle r="88"/><circle r="83"/><circle r="68" stroke-dasharray="6 4"/><circle r="49"/><circle r="42"/>
  <path d="M-104 0h208M0-106v211" stroke-width=".75" stroke-dasharray="6 3"/>
  ${Array.from({length:6},(_,i)=>`<g transform="rotate(${i*60})"><circle cy="-68" r="8"/><path d="M0 -80v24M-13-68h26" stroke-width=".75"/></g>`).join('')}</g>
  <path d="M209 27h100M209 203h100M276 27v176M288 27v176M276 67h-9v96h9M256 115h55" stroke-dasharray="4 4" stroke-width=".85"/>
  <path d="M276 27h12v45h-21v-5h9ZM276 203h12v-45h-21v5h9ZM242 60l28-41M242 170l28 41" />
  <g stroke="#65e6ff"><circle cx="122" cy="47" r="12"/><path d="m130 38 27-23h65M310 27h14M310 203h14M317 27v176m-5-171 10-10m-10 186 10-10"/></g>
 </g>
 <g fill="currentColor" font-size="11" font-family="Arial"><text x="162" y="12">6 × Ø 16</text><text x="340" y="114" transform="rotate(90 340 114)" text-anchor="middle">Ø 176</text><text x="17" y="227">FH-21   /   CT-08</text></g>
</svg>`
function editor(c,x){
 return `<section class="trial-section" id="case-test"><div class="wrap section">
  <div class="trial-caption"><div>${label('GUOWEN LAB','国文独立模拟')}<h2>${x.headline}</h2></div><p>${x.fixture}</p></div>
  <div class="trial-ui">
   <div class="trial-source"><span>${x.artifact}</span>${c.id==='kuken'?drawing():`<img src="./assets/${photos[x.photo].file}" alt="${esc(photos[x.photo].caption)}，行业参考" loading="lazy">`}<small>${x.sample}</small></div>
   <div class="trial-data">
   <div class="trial-fields">${x.fields.map(({title,options},i)=>`<label>${title}<select name="sample-${i}" data-vary="${i}">${options.map((s,j)=>opt(j,s,0)).join('')}</select></label>`).join('')}</div>
   <div class="trial-out" aria-live="polite"></div>
   <div class="trial-buttons"><button class="inline" data-adapt-save>${icon('save',16)}保存本次判断</button><button class="inline" data-adapt-reset>恢复样本</button></div>
  </div></div>
  <p class="mini">虚构数据，仅演示判断规则。未接入 ${x.name} 的系统，未使用该企业的内部资料。</p>
 </div></section>`
}
export function transferStory(c){
 const o=byOffer(byNeed(topicsForStudy[c.id]).offer)
 const x=adaptations[c.id],next=studiesOrder[(studiesOrder.indexOf(c.id)+1)%studiesOrder.length]
 return `<article class="case-essay">
  <div class="wrap trail"><a href="#cases?type=transfer">第三方标杆</a><span>${x.category}</span></div>
  <div class="essay-lead wrap">
   <div>${label('CASE STUDY',x.name)}<h1>${c.title}</h1><p class="lead">${c.summary}</p><div class="link-group"><a href="#cases?focus=${c.id}&part=trial" class="btn accent">看国文的模拟设计</a>${ext(c.source.url,c.id==='invoice'?'查看案例目录':'阅读原始材料')}</div></div>
   <figure><img src="./assets/${photos[x.photo].file}" fetchpriority="high" width="1100" height="800" alt="${esc(photos[x.photo].caption)}"><figcaption>行业参考　/　${ext(photos[x.photo].source,photos[x.photo].author)}　${ext(photos[x.photo].license_url,photos[x.photo].license)}</figcaption></figure>
  </div>
  <section class="paper"><div class="wrap original-case section">
    <div>${label('ORIGINAL PROJECT','第三方项目')}<h2>${x.name} 的做法</h2><p>${x.original}</p></div>
    <div class="story-proof">${metric(c)}<b>${c.evidence}</b><p>${c.basis}</p><p>${x.scope}</p>${ext(c.source.url,x.sourceTitle)}</div>
  </div></section>
  <section class="wrap article-copy section">
   <div>${label('APPLICATION','国文迁移建议')}<h2>放到你的团队里，<br>从哪一步开始？</h2><p>${c.audience}</p>
   <div class="stack-list">${c.stack.map(t=>`<span>${t}</span>`).join('')}</div></div>
   <div><dl class="role-defs">${[['常见问题',c.pain],['设计思路',c.solution],['验证办法',c.migration],['人工接管',c.guard]].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
   <div class="link-group"><a class="btn ghost" href="${c.demo}">${c.action}</a><a class="inline" href="#services?job=${x.job}">${serviceBy(x.job).name}</a></div></div>
  </section>
  ${editor(c,x)}
  <section class="wrap section study-price"><div class="block-heading"><div>${label('LIGHTWEIGHT PILOT','标杆架构复刻')}<h2>适合您的企业吗？</h2></div><p>从「${x.category}」切入，复用原项目的工作方法。下方是国文的小范围试点建议。原案例的指标只适用于来源所述项目。</p></div>
 ${designFlow(['脱敏样本',...c.stack,'人工复核与验收'],'轻量化方案架构')}
 <div class="study-range"><div><h3>${o.name}</h3><p>${o.scope}${o.limit}</p></div>
 <div><small>单流程试点参考 · 待接口确认</small><h3>${rangeText(o.range)}　/　${duration(o.weeks)}</h3></div></div>
 <div class="link-group"><a class="btn accent" href="#diagnosis?focus=${c.id}&amp;reply=form">预约同款方案演示与报价</a><a class="inline" href="#diagnosis?focus=${c.id}">按此方向生成初诊方案</a></div>
 </section>
  <div class="wrap toolbar story-next"><a href="#cases?type=transfer" class="inline">返回第三方标杆</a><a class="inline" href="#cases?focus=${next}">下一篇 · ${adaptations[next].name}</a></div>
 </article>`
}
export function bindTransfer(c){
 const editor=$('#case-test'),inputs=$$('[data-vary]',editor),out=$('.trial-out',editor),x=adaptations[c.id]
 const result=()=>x.rule(inputs.map(i=>Number(i.value)))
 const render=()=>{
  const r=result()
  out.classList.toggle('good',r.ok)
  out.innerHTML=`<h3>${icon(r.ok?'check':'alert',21)}${esc(r.headline)}</h3><p>${esc(r.note)}</p>`
 }
 inputs.forEach(i=>i.onchange=render)
 $('[data-adapt-reset]',editor).onclick=()=>{inputs.forEach(i=>i.selectedIndex=0);render()}
 $('[data-adapt-save]',editor).onclick=()=>{
  const r=result()
  saveText('国文信息科技-'+x.artifact+'.txt',['国文信息科技 · '+x.artifact,'国文独立模拟，虚构样本，仅用于讨论。',x.fixture,...x.fields.map((f,i)=>f.title+'　'+f.options[+inputs[i].value]),'',r.headline,r.note,'','建议验证　'+c.migration,'人工接管　'+c.guard,'','第三方阅读参考　'+c.source.name,c.source.url,'本模拟与上列企业相互独立。'].join('\n'))
 }
 render()
}
