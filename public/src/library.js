import {topics as collections} from '../data/series.js'
import {pilotLog,bindPilotLog} from './field-story.js'
import {stories} from '../data/field-stories.js'
import {piece,formats} from './studio/selection.js'
import {bindWork} from './studio/page.js'
import {workPlan} from './studio/estimate.js'
import {bindReading,fit} from './fieldnotes.js'
import {measure,splitTime} from './metrics.js'
import {headline} from '../data/editorial.js'
import {outcome} from '../data/outcomes.js'
import {profiles} from '../data/discovery.js'
import {offers} from '../data/offers.js'
import {$,$$,icon,label,esc,ext,caseUrl,demoUrl,diagUrl,art,shot,saveText,opt,formRows,overlay,money,rememberPage} from './common.js'
import {projects,matches,findCase} from './models.js'
import {groups} from '../data/field-guide.js'
import {carryEstimate} from './budget.js'
import {fieldCard,showcase,buildTrial,material} from './casework.js'
import {evaluate} from './solutions/schema.js'
import {workbench,bindBench,showReplay} from './workbench.js'
import {cta} from './home.js'
import {openMovie,openReel} from './films.js'
import {pilots} from '../data/pilots.js'
import {reviewPanel,bindPilot,reviewText} from './pilot.js'
export function tabs(type){
 return `<nav aria-label="按来源浏览" class="tabs">${[
 ['field','#cases','行业应用','40'],['own','#cases?type=own','自研项目'],['sample','#cases?type=sample','轻量样板'],['transfer','#cases?type=transfer','标杆架构复刻'],['demo','#cases?type=demo','概念演示'],['refs','#cases?view=refs','作品与来源']
 ].map(([k,href,title,n])=>`<a href="${href}"${type===k?' aria-current="page"':''}>${title}${n?'<span> '+n+'</span>':''}</a>`).join('')}</nav>`
}
export const selector=(name,text,items,cur,all=true)=>`<label class="filter"><span>${text}</span><select name="${name}" aria-label="${text}">${all?opt('','全部'+text,cur):''}${items.map(([k,n])=>opt(k,n,cur)).join('')}</select></label>`
export const finder=(p,placeholder)=>`<label class="filter search"><span>关键词</span><div>${icon('search',20)}<input type="search" name="q" aria-label="关键词" maxlength="80" value="${esc(p.get('q')||'')}" placeholder="${esc(placeholder)}"></div></label>`
export function updateParams(q){
 rememberPage('#cases'+(q.size?'?'+q:''))
}
const tasks=[['','全部任务'],['quote','缩短售前准备'],['docs','找出单据差异'],['knowledge','查资料与选型'],['support','分流售后'],['workflow','协调跨岗任务']]
function results(p){
 const terms=(p.get('q')||'').trim().toLowerCase().split(/\s+/)
 const aliases={'报价':'报价 询盘 售前','询价':'报价 询盘','bom':'bom 物料','物料':'bom 物料','物流':'物流 货运 箱单','售后':'售后 工单 答疑','手册':'手册 资料','核对':'核对 比对 差异 校验 核销','图纸':'图纸 版次','rpa':'自动化 rpa','模型':'模型 建模','3d':'三维 模型 建模','设计':'设计 建模 校样','报价单':'报价 询价','网页':'网站 网页'}
 const basic=new URLSearchParams(p);basic.delete('q')
 const cap=p.get('cap'),byWork=cap?.startsWith('single')||(!cap&&p.get('order')==='work')
 const order=p.get('order')
 const showPrice=cap||['price','work'].includes(order)
 const pricing=c=>{
  if(!showPrice)return ''
  const single='单件人工费试算　'+workPlan(c).amount.map(n=>'¥'+n.toLocaleString('zh-CN')).join(' – ')
  const flow='配套试点估算　'+measure(c).offer.range.join('–')+' 万元'
  if(byWork&&order==='price')return single+'\n'+flow
  if(!byWork&&order==='work')return flow+'\n'+single
  return byWork?single:flow
 }
 const list=matches(basic).filter(c=>{
  const {offer,need,unit,before,after}=measure(c),d=profiles[c.id]
  const result=outcome(c),w=piece(c)
  if(p.get('format')&&w.kind!==p.get('format'))return false
  if(cap?.startsWith('single')?workPlan(c).amount[1]>Number(cap.slice(6)):cap&&+cap<offer.range[0])return false
  const words=[...Object.values(stories[c.id]).flat(2),w.title,w.craft,w.role,w.lead,w.context,w.output,w.kind,w.format,...headline(c),result.result,result.body,c.name,c.brand,c.title,c.id,c.city,c.groupName,c.industry,c.m.title,c.m.question,c.m.method,c.output,c.input,c.trial,c.owner,c.fact,unit,offer.name,offer.short,offer.en,need.name,d.profile,d.staff,d.pilot,...d.talks.flatMap(t=>[t.role,t.decision]),...c.m.path].join(' ').toLowerCase()
  return (!p.get('capability')||offer.id===p.get('capability'))&&terms.every(t=>(Object.hasOwn(aliases,t)?aliases[t]:t).split(' ').some(k=>words.includes(k)))
 })
 if(p.get('order')==='time')list.sort((a,b)=>{const x=measure(a),y=measure(b);return (y.before-y.after)-(x.before-x.after)})
 if(p.get('order')==='work')list.sort((a,b)=>workPlan(a).amount[1]-workPlan(b).amount[1])
 if(p.get('order')==='price')list.sort((a,b)=>measure(a).offer.range[0]-measure(b).offer.range[0])
 const rows=p.get('layout')==='list',perPage=6
 const pages=Math.max(1,Math.ceil(list.length/perPage))
 const page=Math.max(1,Math.min(pages,Math.trunc(Number(p.get('page')))||1))
 const slice=rows?list:list.slice((page-1)*perPage,page*perPage)
 const jump=`<nav class="catalog-pager" aria-label="应用翻页"><button data-pg="${page-1}"${page===1?' disabled':''}>上一页</button><label>第 <select name="page" aria-label="选择应用页码">${Array.from({length:pages},(_,i)=>opt(i+1,String(i+1),page)).join('')}</select> / ${pages} 页</label><button data-pg="${page+1}"${page===pages?' disabled':''}>下一页</button></nav>`
 return `<div tabindex="-1" class="toolbar found"><div role="status">共 <b>${list.length}</b> 个案例${rows||pages===1?'':`<span class="range-note">　${(page-1)*perPage+1}–${(page-1)*perPage+slice.length}</span>`}</div><div class="layout-switch"><button aria-label="图示视图" data-layout="grid" aria-pressed="${!rows}">${icon('grid')}</button><button aria-label="列表视图" data-layout="list" aria-pressed="${rows}">${icon('list',20)}</button></div></div>
 ${showPrice&&list.length?`<p class="case-budget-note">${byWork?'按单件基础工作量 × ¥1,500 / 人日试算，预算筛选看区间上限。可在作品页调整日费和增项。':'配套业务流程按首期工程预算试算，预算筛选看区间起点。单件作品另估。'}</p>`:''}
 ${list.length?`<div class="case-grid${rows?' list-mode':''}">${slice.map((c,i)=>fieldCard(c,i,pricing(c))).join('')}</div>${!rows&&pages>1?jump:''}`:`<div class="empty"><h2>没找到符合这些条件的案例</h2><p>可以减少一个筛选条件，或用企业简称查找。</p><button class="btn" data-clear>清空条件</button></div>`}`
}
export function library(p){
 const open=['city','sector','pain','capability','order','cap'].some(k=>p.get(k))
 return `<section class="works-catalog industry-library"><div class="wrap catalog">
 <div class="collection-head show-intro">
   <div class="collection-name"><h1>行业案例</h1><button type="button" data-brief-film aria-haspopup="dialog">${icon('play',15)}65 秒看四个案例</button><a class="inline" href="#show?part=works">连续播放 40 件作品</a></div>
   <div><p>40 个行业场景，80 件可运行的作品。</p>
   <small>企业背景来自公开资料，岗位和订单为模拟。</small><a class="sets-gate" href="#cases?view=sets">按业务看 15 个专题 ↗</a></div>
 </div>
 <div class="case-sources"><nav class="kind-bar" aria-label="项目来源"><a href="#cases" aria-current="page">交互案例 40</a><a href="#cases?type=own">自研项目</a><a href="#cases?type=transfer">标杆架构复刻 9</a><button type="button" data-real aria-expanded="false">资料说明</button></nav>
 </div>
 <div class="notice-real" hidden>可交互 Demo 是国文用公开资料做的行业原型，访谈和业务样本均为模拟。自研项目展示内部使用场景。标杆架构复刻以第三方已公开的做法为参考。只有取得客户验收材料和披露授权的项目才会标为实战交付。<div class="collection-paths">${tabs('field')}<a class="book-pdf" href="./field-guide.pdf" target="_blank" rel="noopener noreferrer">${icon('book',18)}走访手册</a></div></div>
 <form class="filters field-filters" data-open="${open}"><input type="hidden" name="format" value="${esc(p.get('format')||'')}"> <div class="format-menu" role="group" aria-label="按作品类型选择">${formats.map(([k,t])=>`<button data-kind="${k}" type="button" aria-pressed="${(p.get('format')||'')===k}">${t==='图纸与场景'?'图纸场景':t}<small>${projects.filter(c=>!k||piece(c).kind===k).length}</small></button>`).join('')}</div>
${finder(p,'搜企业、工序或作品')}<button type="button" class="filter-toggle" aria-expanded="${open}">筛选 ${icon(open?'minus':'plus',17)}</button>
 ${selector('city','城市',['东莞','广州','深圳','珠海'].map(x=>[x,x]),p.get('city'))}
 ${selector('sector','行业',Object.entries(groups).map(([k,v])=>[k,v.name]),p.get('sector'))}
 ${selector('pain','任务',tasks.slice(1),p.get('pain'))}
 ${selector('capability','能力',offers.slice(0,4).map(o=>[o.id,o.short]),p.get('capability'))}
 ${selector('cap','预算',[['','全部预算'],['single15000','单件上限 1.5 万内'],['single16500','单件上限 1.65 万内'],['single18000','单件上限 1.8 万内'],['1.5','试点 1.5 万内起步'],['2','试点 2 万内起步'],['3','试点 3 万内起步']],p.get('cap'),false)}
 ${selector('order','排序',[['','推荐顺序'],['time','假设节时最多'],['price','试点起步价最低'],['work','单件上限最低']],p.get('order'),false)}
 <button type="button" class="clear" data-clear>${icon('reset',16)}清空</button></form>
 <div class="results">${results(p)}</div></div></section>${cta()}`
}
export function bindLibrary(p){
 const form=$('.filters'),list=$('.results')
 let layout=p.get('layout')
 const real=$('[data-real]');real.onclick=()=>{const note=$('.notice-real');note.hidden=!note.hidden;real.setAttribute('aria-expanded',String(!note.hidden))}
 const showFilters=(on)=>{
   form.dataset.open=String(on)
   const t=$('.filter-toggle',form)
   t.setAttribute('aria-expanded',String(on));t.innerHTML='筛选 '+icon(on?'minus':'plus',17)
 }
 $('.filter-toggle',form).onclick=()=>showFilters(form.dataset.open!=='true')
 const refresh=(page=1)=>{
  const q=new URLSearchParams()
  for(const [k,v] of new FormData(form).entries())if(v.trim())q.set(k,v.trim())
  if(layout==='list')q.set('layout','list')
  if(layout!=='list'&&Number.isInteger(page)&&page>1)q.set('page',page)

  $$('[data-kind]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.kind===(q.get('format')||''))))
  updateParams(q);list.innerHTML=results(q)
 }
 form.onsubmit=e=>{e.preventDefault();refresh()}
 form.oninput=e=>{if(!e.isComposing)refresh()}
 form.oncompositionend=()=>refresh()
 const jump=page=>{
   refresh(+page)
   $('.found').focus({preventScroll:true})
   $('.found').scrollIntoView({block:'start'})
 }
 list.onchange=e=>{if(e.target.name==='page')jump(e.target.value)}
 $('.catalog').onclick=e=>{
  if(e.target.closest('[data-clear]')){for(const n of $$('input,select',form))n.value='';showFilters(false);refresh();$('input[type=search]',form).focus({preventScroll:true});form.scrollIntoView({block:'nearest'})}

  const kind=e.target.closest('[data-kind]');if(kind){form.elements.namedItem('format').value=kind.dataset.kind;refresh();return}
  const pg=e.target.closest('[data-pg]');if(pg){jump(pg.dataset.pg);return}
  const play=e.target.closest('[data-play]')
  if(play)openReel(findCase(play.dataset.play))
  const choice=e.target.closest('[data-layout]')
  if(choice){layout=choice.dataset.layout;refresh();$('[data-layout="'+layout+'"]').focus({preventScroll:true})}
  const card=e.target.closest('[data-case],[data-case-link]')
  if(card)try{sessionStorage.setItem('gw:last',JSON.stringify({hash:location.hash,scroll:window.scrollY,id:card.dataset.case||card.dataset.caseLink}))}catch{}
 }
}
function back(c){
 try{
   const ref=JSON.parse(sessionStorage.getItem('gw:last'))
   if(ref.id===c.id&&/^#cases($|\?)/.test(ref.hash)&&!ref.hash.includes('case='))return ref.hash
 }catch{}
 return '#cases'
}
function panel(c){
 const m=c.m,first=evaluate(m,m.samples[0]),changed=m.fields.filter(f=>m.samples[0][f.key]!==m.samples[1][f.key]).map(f=>f.label).join('、')
 const stepInfo=[c.input,`先整理${m.fields.map(f=>f.label).join('、')}。`,first.issues.join('。')+'。这些问题未解决前，工单保持待补充。',`补齐示例调整了${changed}。${c.review}`,`${c.owner}复查${c.output}、处置依据和备注。演示仅生成本地副本。`]
 return `<div class="procedure">
 <div class="flow-steps" role="group" aria-label="五个流程节点">${m.path.map((s,i)=>`<button data-flow="${i}" aria-pressed="${i===2}"><small>${['业务输入','结构化整理','异常判断','人工复核','交付结果'][i]}</small><b>${s}</b></button>`).join('')}</div>
 <div class="flow-caption" aria-live="polite">${stepInfo.map((s,i)=>`<p data-caption="${i}"${i===2?'':' hidden'}>${esc(s)}</p>`).join('')}</div></div>`
}
export function estimate(c){
 const {before,after,count}=measure(c)
 return `<div class="calc" data-calc><h3>这个环节值得做吗？</h3>
 <p>输入自己的工作量，估算每月工时差。初值为演示假设，包含复核时间，不代表企业实测。</p>
 <div class="calc-grid">${[['volume','每月笔数',count],['before','原流程分钟 / 笔',before],['after','试点分钟 / 笔',after]].map(([k,n,v])=>`<label>${n}<input name="${k}" type="number" inputmode="numeric" min="0" max="100000" step="1" value="${v}"></label>`).join('')}</div>
 <div class="calc-out" role="status"></div><a class="inline cost-forward" href="#delivery?case=${c.id}&part=budget">带入成本测算</a></div>`
}
export function bindCalc(){
 const root=$('[data-calc]');if(!root)return
 function update(){
  const inputs=$$('input',root),[count,from,to]=inputs.map(e=>e.valueAsNumber)
  const out=$('.calc-out',root)
  if(inputs.some(el=>!el.value||!el.validity.valid)){out.textContent='请填写 0 到 100,000 之间的整数。';return}
  const pair=$('.fit-calc .time-pair')
  if(pair)pair.outerHTML=splitTime(from,to)
  const delta=(from-to)*count/60
  out.innerHTML=`<div class="measure"><span>原流程</span><div><i style="width:${from/Math.max(from,to,1)*100}%"></i></div><b>${money(from*count/60)} h</b></div>
  <div class="measure future"><span>试点假设</span><div><i style="width:${to/Math.max(from,to,1)*100}%"></i></div><b>${money(to*count/60)} h</b></div>
  <p>${count} ×（${from} − ${to}）÷ 60</p><strong>${delta===0?'工时相同':(delta>0?'预计每月少用 ':'预计每月多用 ')+money(Math.abs(delta),2)+' 小时'}</strong>`
 }
 root.oninput=update;update()
}
function gallery(c){
 return `<div class="asset-pair">${[['screen','webp','工作台截图'],['workflow','svg','完整流程图']].map(([type,ext,name])=>{
   const src=`./assets/${type}/${c.id}.${ext}`
   return `<figure><button data-zoom="${src}" aria-label="查看${c.brand}${name}"><img alt="${c.brand} · 模拟${name}" loading="lazy" width="1280" height="750" src="${src}"></button><figcaption><span>${name}</span><a class="inline" download="${c.brand}-独立模拟-${name}.${ext}" href="${src}">下载${name}</a></figcaption></figure>`
 }).join('')}</div>`
}
export function detail(c,solo=false){
 const m=c.m,prev=projects[(c.n+38)%40],next=projects[c.n%40],route=solo?demoUrl:caseUrl
 const {read,revert}=pilots[c.id]
 const common=buildTrial(c,back(c),solo)+`${workbench(c)}
 <div class="case-continue"><a class="inline" href="#delivery?part=assure&case=${c.id}&kind=flow">填写流程验收表</a><a class="inline" href="${diagUrl(c.id)}">以${c.output}为试点</a><a class="inline" href="#delivery?case=${c.id}&part=budget">测算投入与工时</a></div></div>`
 const inSet=collections.find(t=>t.seq.includes(c.id))
 const nearby=!solo&&inSet?`<p class="wrap sets-nearby"><a class="sets-gate" href="#cases?view=sets&set=${inSet.key}&step=${inSet.seq.indexOf(c.id)+1}">继续看「${esc(inSet.name)}」专题 · 共 ${inSet.seq.length} 例 ↗</a></p>`:''
 const nav=nearby+`<div class="wrap nav-split case-next"><a href="${route(prev.id)}"><small>上一个案例</small><b>${prev.brand}</b></a><a class="inline" href="${esc(back(c))}" data-back>返回应用案例</a><a href="${route(next.id)}"><small>下一个案例</small><b>${next.brand}</b></a></div>`
 if(solo)return common+nav
 return showcase(c,back(c))+pilotLog(c)+fit(c,estimate(c))+`<details class="wrap pilot-fold try-fold"><summary><span>亲手试一笔业务</span><span>逐步核对、修改和导出 ${icon('plus',22)}</span></summary><div class="wrap method-panel">${panel(c)}</div>`+common+`</details><div class="wrap">
  <details class="pilot-fold"><summary><span>在自己的企业试用</span><span>试点步骤、工时与验收 ${icon('plus',22)}</span></summary>
  <section class="section"><div class="heading"><div>${label('PILOT','试点与验收')}<h2>用同一批旧单做对照。</h2></div><a class="inline" href="${diagUrl(c.id)}">按此场景生成诊断简报</a></div>
   <div class="case-plan"><div class="case-sop">
   <div><span>0–24 h</span><h3>跟岗，记录基线</h3><p>${c.question} 请${c.owner}共同选出${c.sample}，留出未参与配置的样本。</p></div>
   <div><span>24–48 h</span><h3>在副本上跑通业务</h3><p>${c.trial}。先用${read}，所有处理都在副本上进行。</p></div>
   <div><span>48–72 h</span><h3>共同验收，再决定是否接入</h3><p>${m.test}</p><p>回退办法　${revert}</p></div>
   </div></div>
   ${reviewPanel(c)}
   <div class="handoff"><span>建议交接</span><b>${c.output}、${m.path[2]}的规则表、异常处理说明与复测记录</b><p>由${c.owner}核准。${groups[c.group].method}可在试点验证后接入，当前演示采用本地确定性规则。</p></div>
  </section></details>
  <details class="pilot-fold media-fold"><summary><span>查看演示资料</span><span>截图、流程图与行业摄影 ${icon('plus',22)}</span></summary><section class="section"><div class="heading"><div>${label('ARTIFACTS','演示资料')}<h2>带去现场的两张图</h2></div><button class="btn ghost thin" data-plan>${icon('save')}下载试点说明</button></div>${gallery(c)}<div class="film-access"><a class="inline" href="#films?case=${c.id}">在短片库查看横竖版</a><button class="btn ghost thin" data-watch-movie>${icon('play',15)}播放操作短片</button></div>${material(c)}</section></details></div>`+nav+cta(c.id)
}
export function bindDetail(c){
 bindReading(c);bindBench(c);bindCalc();bindPilot(c);bindWork(c);bindPilotLog(c)
 const take=$('[data-sendable]')
 if(take)take.onclick=async()=>{
   const note=$('[data-saved]')
   take.disabled=true;note.textContent='正在准备离线文件…'
   try{
    const {savePacket}=await import('./dossier.js')
    await savePacket(c)
    note.textContent='已生成，请查看浏览器下载。'
   }catch{note.textContent='读取资料失败，请重试或直接下载应用。'}
   finally{take.disabled=false}
 }
 const forward=$('.cost-forward')
 if(forward)forward.addEventListener('click',e=>{
   const inputs=$$('[data-calc] input'),bad=inputs.find(f=>!f.value||!f.validity.valid)
   if(bad){e.preventDefault();bad.focus();return}
   carryEstimate(c.id,{...Object.fromEntries(inputs.map(f=>[f.name,f.valueAsNumber])),setup:measure(c).offer.range[0]*10000})
 })
 const go=$('[data-to-work]')
 if(go)go.onclick=()=>{const area=$('#received');$('.try-fold').open=true;area.tabIndex=-1;area.focus({preventScroll:true});area.scrollIntoView({block:'start'})}
 $('[data-movie]').onclick=()=>openMovie(c)
 $$('[data-flow]').forEach(el=>el.onclick=()=>{
   $$('[data-flow]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)))
   $$('[data-caption]').forEach(p=>p.hidden=p.dataset.caption!==el.dataset.flow)
 })
 $$('[data-zoom]').forEach(el=>el.onclick=()=>overlay(`<section><header><h2>${esc($('img',el).alt)}</h2><button data-close aria-label="关闭">${icon('close',24)}</button></header><div class="zoomed"><img src="${el.dataset.zoom}" alt="${esc($('img',el).alt)}"></div></section>`))
 $$('[data-back]').forEach(link=>link.addEventListener('click',e=>{
  try{const ref=JSON.parse(sessionStorage.getItem('gw:last'))
   if(ref?.hash===link.hash&&!e.ctrlKey&&!e.metaKey){window.addEventListener('hashchange',()=>requestAnimationFrame(()=>window.scrollTo(0,ref.scroll)),{once:true})}
  }catch{}
 }))
 const film=$('[data-watch-movie]');if(film)film.onclick=()=>openMovie(c)
 const plan=$('[data-plan]')
 if(plan)plan.onclick=()=>{
  const cset=$$('[data-calc] input'),[n,a,b]=cset.map(s=>s.valueAsNumber)
  saveText(c.id+'-'+c.brand+'-模拟试点说明.txt',[c.name+'  /  '+c.m.title,'国文信息科技独立模拟研究，非该企业合作或实施记录。','',c.fact,c.sourceLabel+' '+c.source,'','首访问法',c.question,'业务假设',c.input,c.m.method,'',...c.m.path.map((s,i)=>(i+1)+'  '+s),'',c.owner+'  /  '+c.sample,$('.case-sop').textContent,'',c.output,c.review,c.metric,'',reviewText(c),'',cset.every(f=>f.value&&f.validity.valid)?`示例测算（含复核）　每月 ${n} 笔 ×（${a} − ${b}）分钟 ÷ 60 = ${money((a-b)*n/60,2)} 小时。并非客户成绩。`:'工时参数未确认。'].join('\n'))
 }
}
export const caseTitle=c=>stories[c.id].title
