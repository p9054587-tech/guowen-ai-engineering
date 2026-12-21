import {$,$$,opt,esc,ext,icon,saveText,csvValue,rememberPage} from './common.js'
import {libraryGlobal,deep,groupsGlobal,evidenceGlobal,researchTable} from '../data/global.js'
import {offers,byOffer} from '../data/offers.js'
import {sectionTag} from './offer-ui.js'
import {findCase} from './models.js'
export function benchmarks(p){
 const rows=libraryGlobal
 const selected=p.get('company')
 const choices=`<div class="priority-tabs">${rows.slice(0,8).map((r,i)=>`<button type="button" data-bench="${i}" aria-pressed="${!i}">${esc(r.name)}</button>`).join('')}</div>`
 const panel=i=>{
  const r=rows[i],d=deep[i],c=findCase(d[4]),e=evidenceGlobal[i]
  return `<div class="focus-signal">${sectionTag(groupsGlobal[r.group])}<h2>${esc(r.name)}</h2><p>${esc(r.signal)}</p>
  <div class="source-links">${ext(r.link,'查看原文')}${r.ref&&r.ref!==r.link?ext(r.ref,'补充资料'):''}</div>
  <div class="published-example"><small>第三方披露　/　${esc(e.name)}</small><strong>${esc(e.number)}</strong><p>${esc(e.what)}</p><p>${esc(e.limit)}</p>${ext(e.url,'核对案例原文')}</div></div>
  <div class="focus-method"><h3>${d[0]}</h3><p>${d[1]}</p>
  <dl>${[['交付方法',r.method],['定价方式',r.price],['国文试点设计',d[2]],['验收追问',d[3]]].map(([k,t])=>`<div><dt>${k}</dt><dd>${t}</dd></div>`).join('')}</dl>
  <a class="inline" href="#cases?case=${d[4]}">操作国文原型 · ${c.m.title}</a></div>`
 }
 const initial=Math.max(0,deep.findIndex((_,i)=>rows[i].name===selected))
 const search=`<form class="bench-form"><label>搜索<input type="search" name="search" placeholder="公司、产品或问题" maxlength="60" value="${esc(p.get('search'))}"></label><label>研究领域<select name="discipline"><option value="">全部领域</option>${groupsGlobal.map((g,i)=>opt(String(i),g,p.get('discipline'))).join('')}</select></label>
 <label>关联能力<select name="module"><option value="">全部能力</option>${offers.map(o=>opt(o.id,o.short,p.get('module'))).join('')}</select></label><button type="button" class="inline" data-clear>重置</button></form>`
 const results=q=>{
  const parts=(q.get('search')||'').trim().toLowerCase().split(/\s+/)
  const list=rows.filter(r=>(!q.get('discipline')||q.get('discipline')===String(r.group))&&(!byOffer(q.get('module'))||q.get('module')===r.offer)&&parts.every(x=>[r.name,r.nav,r.signal,r.method,r.apply,r.price,byOffer(r.offer).name].join(' ').toLowerCase().includes(x)))
  return `<p role="status">找到 ${list.length} 家</p>`+list.map(r=>`<details class="insight"><summary><b>${r.name}</b><span>${groupsGlobal[r.group]}</span><span>${byOffer(r.offer).short}</span>${icon('plus',20)}</summary>
  <dl>${[['定位语或页面标题',r.signal],['页面结构',r.nav],['定价方式',r.price],['交付方法',r.method],['国文可以怎样做',r.apply]].map(([key,text])=>`<div><dt>${key}</dt><dd>${esc(text)}</dd></div>`).join('')}</dl>
  <div class="source-links">${ext(r.link,'研究来源')+((r.ref&&r.ref!==r.link)?ext(r.ref,'更多依据'):'')}<a class="inline" href="#solutions?solution=${r.offer}">查看国文方案</a></div></details>`).join('')+(list.length?'':'<p class="empty">换一个关键词，或重置筛选条件。</p>')
 }
 return {title:'全球对标研究库',html:`<section class="wrap insights-main">${sectionTag('Research')}<h1>全球对标研究库</h1>
 <p class="lead">40 家公司的产品表达、定价方式与交付路径。八家重点研究从采购问题出发，配有国文独立开发的试验场景。</p>
 ${choices}<div class="bench-panel" aria-live="polite">${panel(initial)}</div>
 <div class="block-heading" id="index-global"><h2>全部研究</h2><button type="button" class="inline" data-export>下载 40 家对比表</button></div>
 <p>2026 年 12 月整理。厂商标价以对应页面和合同为准。所列机构为独立研究对象，不代表合作或背书。</p>
 ${search}<div id="global-list">${results(p)}</div></section>`,scrollTarget:p.get('module')||p.get('search')||p.get('discipline')?'#index-global':'',bind(){
  const f=$('.bench-form'),pick=(i,update)=>{
   $$('[data-bench]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.bench)===i)))
   $('.bench-panel').innerHTML=panel(i)
   if(update){p.set('company',rows[i].name);rememberPage('#benchmarks?'+p)}
  }
  pick(initial,false)
  $$('[data-bench]').forEach(b=>b.onclick=()=>pick(+b.dataset.bench,true))
  const rerun=()=>{
   for(const [k,v] of new FormData(f))if(v.trim())p.set(k,v.trim());else p.delete(k)
   $('#global-list').innerHTML=results(p)
   rememberPage('#benchmarks'+(p.size?'?'+p:''))
  }
  f.oninput=e=>{if(!e.isComposing)rerun()};f.oncompositionend=rerun
  f.onsubmit=e=>{e.preventDefault();rerun()}
  $('[data-clear]',f).onclick=()=>{$$('input,select',f).forEach(item=>item.value='');rerun();$('input',f).focus()}
  $('[data-export]').onclick=()=>saveText('国文信息科技-全球40家对标研究.csv',researchTable().map(row=>row.map(csvValue).join(',')).join('\r\n'),'text/csv')
 }}
}
