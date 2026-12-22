
import {photos} from '../data/photography.js'
import {$,$$,esc,ext,label,icon,saveText,overlay,opt,shot} from './common.js'
import {tabs,selector,finder,updateParams} from './library.js'
import {studies,ownProjects} from '../data/studies.js'
import {industries} from '../data/cases.js'
import {cta} from './home.js'
import {referenceMaterials} from '../data/field-guide.js'
import {photoCredits} from '../data/photo-credits.js'
import {toolCredits} from '../data/tool-credits.js'
import {awards,engineeringLinks,repositories} from '../data/inspiration.js'
import {findCase} from './models.js'
import {plate} from './figures.js'
import {adaptations,studiesOrder} from '../data/adaptations.js'
import {transferStory,bindTransfer} from './adaptation.js'
import {portfolioCard} from './portfolio.js'
import {showReplay} from './workbench.js'
const types={sample:'轻量样板',transfer:'标杆架构复刻',demo:'概念演示',own:'自研项目',refs:'作品与来源'}
const copy={
 sample:['SMALL BUSINESS','中小企业轻量样板','用旧单验证一项工作。用时和业务量均为示例假设，效果待实测。'],
 transfer:['CASE RESEARCH','标杆架构复刻','9 个第三方项目的指标归原披露方。国文独立制作轻量版，复现关键流程，使用模拟数据。'],
 demo:['CONCEPT','概念演示','用一张模拟工单尝试分派、接收与退回。修改只在当前页面有效。'],
 own:['IN-HOUSE','国文的自研项目','从初诊单、走访记录到采购复核，三件工作都来自国文自己。这里用模拟数据重跑，原件和操作过程都可以查。'],
 refs:['REFERENCE LIBRARY','作品与来源','从真实产品、创意作品和工程实践中学到的做法。下列外部作品归原作者或所属团队所有。'],
 all:['CASE LIBRARY','案例与方法','按行业找出样板、第三方标杆或概念演示。每条资料分别说明出处、适用对象和验证办法。']
}
function head(key){
 const [en,title,desc]=copy[key]
 return `<div class="page-head"><div>${label(en)}<h1>${title}</h1></div><p>${desc}</p></div>${tabs(key)}`
}
function own(){
 return `<div class="wrap research-index own-evidence">${head('own')}
 <article class="gh-entry">
 <div>${label('FIELD TEST','国文初诊 · 文件交接')}<h2>换了联系人，工程师收到的文件会变吗？</h2><p>同一笔外贸询盘，换两组预约资料，再变更一次接入范围。打开四份初诊单，看看哪些内容留下了，哪两项工作让预算发生变化。</p><a class="btn accent" href="#project?name=intake">核对四份原件 ↗</a></div>
 <a class="gh-visual" href="#project?name=intake"><img src="./assets/brand/intake-check.webp" width="1386" height="932" alt="初诊交接实测，打开两份初诊单对照工作范围"></a>
 </article>
 ${['field','gfd'].map(k=>`<article class="in-house project-entry">${portfolioCard(k)}</article>`).join('')}
 <div class="own-trust"><div><h2>哪些内容可以亲手验证？</h2><p>可以对照四份初诊单，录入一条虚构走访记录，或在业务工具箱的 11 个模块中检查异常、导出结果。三个演示均未使用客户业务数据。</p></div><a href="#demo" class="btn ghost">查看工具目录</a></div>
 </div>${cta()}`
}
const metric=c=>`<div class="story-number${c.id==='inventory'?' long-numeric':''}"><b>${c.metric}</b><span>${c.unit}</span></div>`
const byline=c=>c.source?.name||c.evidence
const hubLink=(key)=>key==='all'?'#cases?view=methods':'#cases?type='+key
function hubList(p,key){
 const q=(p.get('q')||'').trim().toLowerCase().split(/\s+/),ind=p.get('industry')
 const result=studies.filter(c=>(key==='all'||key===c.type)&&(!ind||c.industries.includes(ind))&&q.every(s=>[c.title,c.summary,byline(c),c.audience,c.pain,c.migration,...c.stack].join(' ').toLowerCase().includes(s)))
 const order=studiesOrder
 if(key==='transfer')result.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id))
 return `<p class="found" role="status">匹配 <b>${result.length}</b> 个条目</p>
 ${result.length?`<div class="studies">${result.map(c=>`<a class="study-row" href="#cases?focus=${c.id}"><div class="study-art"><div class="study-crop"><img loading="lazy" src="./assets/${photos[adaptations[c.id]?.photo||c.image].file}" alt="${esc(photos[adaptations[c.id]?.photo||c.image].caption)}，行业参考"></div>${metric(c)}
 <small>${c.evidence}　·　场景示意</small></div><div><div class="case-meta"><span>${byline(c)}</span><small>${types[c.type]}</small></div><h2>${c.title}</h2><p>${c.summary}</p></div>
 <div class="case-tail"><span>${c.industries.map(k=>industries[k]).join(' / ')}</span><span>查看详情</span></div></a>`).join('')}</div>`:`<div class="empty"><h2>暂时没有匹配的条目</h2><p>可更换行业、清空关键词或浏览其他来源。</p><button class="btn" data-clear>清空条件</button></div>`}`
}
function hub(p,key){
 return `<div class="wrap research-index">${head(key)}
  <form class="filters study-filters">${finder(p,'项目、公司或工序')}${selector('industry','行业',Object.entries(industries),p.get('industry'))}
  ${selector('type','案例类型',[['all','全部类型'],...Object.entries(types).slice(0,3)],key,false)}
  <button type="button" class="clear" data-clear>${icon('reset',17)}清空</button></form>
  <div id="study-list">${hubList(p,key)}</div></div>${cta()}`
}
function bindHub(key){
 const form=$('.study-filters'),list=$('#study-list')
 const run=()=>{
  const data=new FormData(form),s=data.get('type')
  const q=new URLSearchParams(s==='all'?'view=methods':'type='+s)
  for(const k of ['q','industry'])if(data.get(k).trim())q.set(k,data.get(k).trim())
  if(s!==key)location.hash='cases?'+q
  else{updateParams(q);list.innerHTML=hubList(q,key)}
 }
 form.onsubmit=e=>{e.preventDefault();run()}
 form.oninput=e=>{if(!e.isComposing)run()}
 form.oncompositionend=run
 $('.research-index').addEventListener('click',e=>{
   if(e.target.closest('[data-clear]')){form.elements.q.value='';form.elements.industry.value='';run();form.elements.q.focus();form.scrollIntoView({block:'nearest'})}
 })
}
function story(c){
 const transfer=c.type==='transfer',others=studies.filter(x=>x.type===c.type)
 const next=others[(others.indexOf(c)+1)%others.length]
 return `<div class="wrap research-index">
 <div class="trail"><a href="${hubLink(c.type)}">${types[c.type]}</a><span>${c.industries.map(x=>industries[x]).join(' / ')}</span></div>
 <section class="story-lead"><div>${label(transfer?'RESEARCH':c.type==='demo'?'CONCEPT':'PILOT',types[c.type])}<h1>${c.title}</h1><p class="lead">${c.summary}</p><p class="mini">${transfer?'来源　'+byline(c):c.status}</p></div>
 <figure class="story-art"><img src="./assets/${photos[c.image].file}" alt="${esc(photos[c.image].caption)}"><span>行业摄影 · 参考图</span></figure></section>
 <section class="story-body"><div class="story-proof">${metric(c)}<b>${c.evidence}</b><p>${c.basis}</p>
 ${c.source?ext(c.source.url,'阅读原文 · '+c.source.name):''}
 ${c.comparison?`<div class="compare-lines">${['原用时','试点假设'].map((a,i)=>`<div><span>${a}</span><i style="width:${[100,100*c.comparison.after/c.comparison.before][i]}%"></i></div>`).join('')}</div>`:''}
 <p class="mini">${transfer?'数字仅描述第三方原项目。以下迁移设想和演示由国文独立设计。':c.type==='sample'?'仅作计算示例。用企业实测数据替换假设后再评估。':'虚构工单，用于检验流程设计。'}</p></div>
 <div class="article-copy">${label('GUOWEN','建议方案')}
 ${[['适合谁',c.audience],['先解决什么问题',c.pain],['工程实现',c.solution],['小团队怎么试',c.migration],['什么情况要人工接管',c.guard]].map(([t,s])=>`<h2>${t}</h2><p>${s}</p>`).join('')}
 <div class="stack-list">${c.stack.map(t=>`<span>${t}</span>`).join('')}</div>
 <a class="btn accent" href="${c.demo}">${icon('play',16)}${c.action}</a>
 <p class="mini">${transfer?'打开国文的相关功能演示，示例与原项目相互独立。':'演示采用虚构样本，试算和修改只在本地进行。'}</p></div></section>
 ${c.type==='demo'?handoff():''}
 <div class="toolbar story-next"><a href="${hubLink(c.type)}" class="inline">返回${types[c.type]}</a>${next!==c?`<a href="#cases?focus=${next.id}" class="inline">下一篇 · ${next.title}</a>`:`<a href="#cases" class="inline">浏览企业模拟</a>`}</div></div>${cta()}`
}
function handoff(){
 return `<section class="concept-desk"><div>${label('TASK  /  042','概念工单')}<h2>一份待确认的彩样</h2><p>订单 A-042　/　今日 16 时前确认</p><p>请将样稿交给负责岗位。接收人可以签收，或说明退回原因后重新分派。</p></div>
 <div><form id="handoff"><label>接收岗位<select name="owner">${['印前设计','跟单专员','生产主管'].map(v=>opt(v,v)).join('')}</select></label>
 <label>复核意见<input name="note" maxlength="100" placeholder="退回时填写原因，例如缺少刀模线"></label>
 <div class="link-group"><button class="btn accent" data-task="派发">派发</button><button class="btn" data-task="签收">签收</button><button class="btn ghost" data-task="退回">退回</button><button class="btn ghost" type="reset">重置</button></div></form>
 <div id="task-result" role="status"></div><ol id="history"></ol></div></section>`
}
function bindTask(){
 const f=$('#handoff'),out=$('#task-result'),history=$('#history')
 let status='待分派'
 const sync=()=>{
  const ready=['待分派','已退回'].includes(status)
  f.elements.owner.disabled=!ready
  $('[data-task="派发"]').disabled=!ready
  for(const b of ['签收','退回'])$('[data-task="'+b+'"]').disabled=status!=='待签收'
  out.textContent='工单状态　'+status
 }
 f.onsubmit=e=>{
  e.preventDefault()
  const a=e.submitter?.dataset.task,v=f.elements.note.value.trim()
  if(a==='退回'&&!v){out.textContent='退回前请说明原因。';return}
  if(!a||e.submitter.disabled)return
  status=({派发:'待签收',签收:'已签收',退回:'已退回'})[a]
  const el=document.createElement('li')
  el.textContent=[f.elements.owner.value,a,v].filter(Boolean).join('　')
  history.append(el);f.elements.note.value='';sync()
 }
 f.onreset=()=>{status='待分派';history.replaceChildren();sync()}
 sync()
}


function sourceRows(rows){
 return `<div class="source-rows">${rows.map(([name,url,role])=>`<div>${ext(url,name)}<p>${esc(role)}</p></div>`).join('')}</div>`
}
const folder=(title,rows)=>`<details class="folder"><summary>${title}<span>${rows.length}</span></summary>${sourceRows(rows)}</details>`
function credits(photo){
 const {source,title,file,caption,author,license,license_url,modification}=photo
 return `<figure><button data-photo aria-label="查看${esc(caption)}"><img loading="lazy" src="./assets/${file.includes('/')?file:'industry/'+file}" alt="${esc(caption)}"></button><figcaption><b>${esc(caption)}</b><p>${esc(author)}　/　${ext(license_url.replace('http:','https:'),license)}</p><p>${esc(modification)} · ${ext(source,'原作及授权')}</p></figcaption></figure>`
}
function refs(){
 const c=findCase('gw-34')
 return `<div class="wrap research-index">${head('refs')}
 <section class="presentation">
  <div>${label('ORIGINAL','国文流程演示')}<h2>灯是 16 通道，<br>控台为什么只认 12 个？</h2>
   <p>核对两种通道模式，找出缺少的四个地址，再交给灯光师复查。可暂停，也可以用左右方向键逐步查看。</p>
   <button class="btn accent" data-feature>${icon('play',15)}播放演示</button></div>
   <button data-feature><span class="sr-only">播放 DMX 通道对照台流程</span>${plate(c)}</button>
 </section>
 <div class="featured-source"><b>创作参考　/　The Last Boring Slide</b><p>@fluxxrider 使用 Claude 制作的交互演示。可查看原作和报道。原作可能需要登录，国文演示使用独立设计的业务样例。</p>
 <div class="link-group">${ext('https://claude.ai/artifact/Cy2d8Vn63CnzCtonA1LSah','打开 Claude 原作')}${ext('https://www.ifanr.com/1695831','爱范儿报道')}</div></div>
 <section class="source-part section"><div class="heading"><div>${label('FIELD ENGINEERING','工程参考')}<h2>从工作现场到产品界面</h2></div><p>企业如何界定工程师的工作、让用户核准一个动作、在原始资料旁边保留人工复核入口。</p></div>
 ${sourceRows(referenceMaterials.map(r=>[r.by+' · '+r.title,r.page,r.body]))}
 <div class="credits tools-credits">${toolCredits.map(credits).join('')}</div></section>
 <section class="source-part section"><div class="heading"><div>${label('INDEX','研究索引')}<h2>设计、工程与品牌</h2></div><p>打开分类，查看作品或项目原址。每条旁边附有国文的设计笔记。引用仅用于研究和说明。</p></div>
 ${folder('设计奖项与制作分享',awards)}${folder('工程项目 · GitHub',repositories)}
 ${[...new Set(engineeringLinks.map(a=>a[0]))].map(key=>folder(key,engineeringLinks.filter(a=>a[0]===key).map(a=>a.slice(1)))).join('')}</section>
 <section class="source-part section"><div class="heading"><div>${label('CREDITS','图像来源')}<h2>行业现场与授权记录</h2></div><p>行业实拍只用于说明相关工序、设备与产品，均可追溯到原作品与许可。企业业务资料请看各案例原文。应用界面来自国文实际运行的软件，演示数据为虚构样本。</p></div>
 <div class="credits">${Object.values(photos).filter(x=>x.file.startsWith('scenes/')).concat(Object.values(photoCredits)).map(credits).join('')}</div><details class="photo-index folder"><summary>40 项应用对应的行业实拍<span>40</span></summary><div class="credits">${Object.values(photos).filter(x=>x.file.startsWith('editorial/')).map(credits).join('')}</div></details></section>
 </div>${cta()}`
}
function bindRefs(){
 $$('[data-feature]').forEach(el=>el.onclick=()=>showReplay(findCase('gw-34')))
 $$('[data-photo]').forEach(b=>b.onclick=()=>overlay(`<section><header><h2>${esc($('img',b).alt)}</h2><button data-close aria-label="关闭">${icon('close',24)}</button></header><div class="zoomed ref-zoom">${$('img',b).outerHTML.replace('lazy','eager')}</div></section>`))
}
export function research(p){
 let type=p.get('type')
 if(p.get('view')==='refs')return {html:refs(),title:'作品与来源',active:'cases',bind:bindRefs}
 if(['own','joint'].includes(type))return {html:own(),title:'自研项目',active:'cases?type=own'}
 if(p.has('focus')){
  const target=studies.find(c=>c.id===p.get('focus'))
  if(target?.type==='transfer')return {title:adaptations[target.id].name+' · '+target.title,html:transferStory(target),bind:()=>bindTransfer(target),active:'cases?type=transfer',scrollTarget:p.get('part')==='trial'?'#case-test':''}
  if(!target)return {title:'未找到条目',active:'cases'}
  return {title:target.title,html:story(target),bind:target.id==='handoff'?bindTask:null,active:target.type==='transfer'?'cases?type=transfer':'cases'}
 }
 const key=['transfer','sample','demo'].includes(type)?type:'all'
 return {html:hub(p,key),title:copy[key][1],bind:()=>bindHub(key),active:key==='transfer'?'cases?type=transfer':'cases'}
}
