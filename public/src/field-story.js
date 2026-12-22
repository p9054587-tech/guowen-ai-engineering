import {storyLine as line,caseHeading as headline} from './type.js'
import {stories} from '../data/field-stories.js'
import {batchKeys,batchMarkup,batchStats,batchLog} from './test-batch.js'
import {handoffs} from '../data/handoffs.js'
import {profiles} from '../data/discovery.js'
import {piece,modelLink} from './studio/selection.js'
import {sources} from './studio/sources.js'
import {esc,ext,icon,saveText,$,$$} from './common.js'

export const frame=(c,i)=>i?'./assets/scenes/'+c.id+'-'+i+'.webp':'./assets/showroom/'+c.id+'.webp'
const readout=(c,i)=>esc(piece(c).results[i][1])
const figures=s=>s.fig.map(([v,k])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')
const row=(list,kind)=>`<div class="lane"><b>${kind}</b><ol>${list.map(step=>`<li>${esc(step)}</li>`).join('')}</ol></div>`
const anchor=(to,text)=>`<button type="button" data-chapter="${to}">${text}</button>`
export function opener(c,back){
 const s=stories[c.id],w=piece(c),h=handoffs[c.id],d=profiles[c.id],ref=sources[c.id]
 return `<div class="work-lead" id="work-top">
  <div class="work-trail"><a href="${esc(back)}" data-back>返回案例库</a><span>${esc(c.city)} · ${esc(c.brand)}业务研究</span><span>国文独立制作 · 业务推演，非客户项目</span></div>
  <header class="scene-head">
   <div class="scene-left"><span class="field-kicker">${esc(h.trade)}　/　${esc(w.format)}</span>
    <h1>${headline(s.title)}</h1><p>${line(h.order)}</p>
    <div class="link-group"><button type="button" class="btn accent" data-reel>${icon('play',15)}看 66 秒案例</button><button type="button" class="inline" data-start-live>亲手试一遍</button></div>
   </div>
   <div class="scene-frame">
    <button type="button" class="scene-image" data-zoom="${frame(c,1)}" aria-label="放大当前界面"><img src="${frame(c,1)}" alt="${esc(w.title)} · ${esc(w.results[1][0])}" width="1130" height="678" fetchpriority="high"><span>${icon('zoom',16)}</span></button>
    <div class="scene-tabs" role="group" aria-label="对照三次原型运行">${w.results.map(([t],i)=>`<button type="button" data-scene="${i}" aria-pressed="${i===1}">${esc(t)}</button>`).join('')}</div>
    <p aria-live="polite" class="scene-out"><span>运行截图</span><b>${readout(c,1)}</b></p>
   </div>
  </header>
  <div class="scene-strip"><p>本次演练<small>模拟样本</small></p><dl>${figures(s)}</dl></div>
  <nav class="work-route" aria-label="快速浏览案例">${anchor('case-transfer','需求与取舍')+anchor('work-model','操作作品')+anchor('conversation','模拟访谈')+anchor('business-app','配套程序')+anchor('new-check','怎么验收')+anchor('suitable','试点预算')}</nav>
  <section class="job-story" id="case-transfer">
   <div class="case-request"><span>起初的需求　/　情境推演</span><h2>${line(s.request)}</h2>
    <div class="scene-source"><strong>${esc(c.name)} · 公开资料</strong><p>${esc(ref.fact)}</p>
    <details><summary>业务背景与资料出处</summary><p>${esc(d.profile)}</p><p>${esc(d.scale)}</p><p>${esc(d.staff)}</p>
     <div>${ref.evidence==='正文'?ext(ref.url,ref.title):esc(ref.title)+'（据检索收录内容，原页访问受限）'}${ext(d.gallery.url,d.gallery.title)}</div>
     <button class="inline" data-chapter="profile">核对其余资料与岗位推演</button>
    </details></div>
   </div>
   <div><div><h3>从哪里发现问题</h3><p>${esc(s.found)}</p><button class="inline" data-run-issue>复现「${esc(w.results[1][0])}」</button></div>
   <div><h3>我们改了哪一步</h3><p>${esc(s.design)}</p><button class="inline" data-run-fix>试一遍「${esc(w.results[2][0])}」</button></div></div>
  </section>
  <section class="job-lanes" aria-label="流程对照"><p>同一笔业务，换个做法 <small>流程推演</small></p>
   ${row(s.before,'原做法')+row(s.after,'用原型')}
  </section>
  <section id="work-model" aria-label="${esc(w.title)}">
  <header class="show-header"><div><span class="field-kicker">01　/　动手试用</span><h2>${esc(w.title)}</h2><p>${esc(w.lead)}</p></div>
  <div class="show-cta"><a class="btn accent" href="#solutions?work=${c.id}" data-work-estimate>估算同类作品</a>
  <a class="inline" download="国文-${c.id}-${esc(w.title)}.html" href="${modelLink(c.id)}" data-work-file>${icon('save',17)}保存离线版</a></div></header>`
}
export function afterWork(c){
 const w=piece(c),h=handoffs[c.id]
 return `<div class="work-finish"><p><span>可导出</span><b>${esc(w.output)}</b></p><div class="link-group"><a class="inline" href="#delivery?part=assure&case=${c.id}&kind=work">用三组样本验收</a><a href="${modelLink(c.id)}" rel="noopener noreferrer" target="_blank" class="inline">在新窗口操作</a></div></div>
  <details class="source-fold"><summary>分工与制作笔记 <span>看资料和各岗位操作 ${icon('plus',18)}</span></summary><div data-work-note></div></details>
  <div class="handover-line"><b>下一位同事接手时</b><p>${esc(h.pass)}</p><button class="inline" data-chapter="business-app">看配套程序</button></div>
  </section></div>`
}
export function bindOpener(c){
 const root=$('#work-top')
 if(!root)return
 const w=piece(c),image=$('.scene-image img',root)
 let pick=1
 for(const b of $$('[data-scene]',root))b.onclick=()=>{
  pick=Number(b.dataset.scene)
  $$('[data-scene]',root).forEach(t=>t.setAttribute('aria-pressed',String(b===t)))
  image.parentElement.dataset.zoom=image.src=frame(c,pick)
  image.alt=w.title+' · '+w.results[pick][0]
  $('.scene-out b',root).textContent=w.results[pick][1]
 }
 const go=i=>{
  const stage=$('[data-mount-work]',root),preset=$('[data-preset="'+i+'"]',stage)
  if(preset){
   preset.click()
   preset.focus({preventScroll:true})
  }else if(stage.getAttribute('aria-busy')==='true')stage.dataset.wanted=String(i)
  stage.scrollIntoView({block:'start',behavior:'instant'})
 }
 $('[data-start-live]',root).onclick=()=>go(pick)
 $('[data-run-issue]',root).onclick=()=>go(1)
 $('[data-run-fix]',root).onclick=()=>go(2)
 $('[data-reel]',root).onclick=async()=>{const {openReel}=await import('./films.js');if(root.isConnected)openReel(c)}
}


// One denominator: compare two methods only on the identical set of labelled items.
const percentage=n=>n>0&&n<.01?'不足 0.01%':n<100&&n>99.99?'超过 99.99%':Number(n.toFixed(2))+'%'
export function comparePilot(n,b,a){
 const args=[n,b,a].map(v=>String(v??'').trim())
 if(args.every(x=>!x))return {message:'还没有实测记录。可以先保存空表。',blank:true}
 if(args.some(x=>!x))return {message:'请把同一批次的三个计数填全。'}
 if(args.some(x=>!/^\d{1,7}$/.test(x))||Number(n)===0)return {message:'总量须大于零。三个计数都要填七位以内的非负整数。'}
 const [total,base,trial]=args.map(Number)
 if(Math.max(base,trial)>total)return {message:'两次计数都不能超过同批样本总数。'}
 const diff=(trial-base)*100/total
 const change=diff===0?'两次占比相同':(diff>0?'增加 ':'减少 ')+(Math.abs(diff)<.01?'不足 0.01':Number(Math.abs(diff).toFixed(2)))+' 个百分点'
 const old=percentage(base*100/total),now=percentage(trial*100/total)
 return {ok:true,old,now,change,message:'原流程 '+old+'　→　试用 '+now+'，'+change+'。仅反映这批输入。'}
}
export function pilotLog(c){
 const s=stories[c.id],[hit,total]=s.kpi.split('／')
 return `<section class="wrap study-test" id="new-check">
 <div class="study-ask"><span class="field-kicker">03　/　试点验收</span><h2>拿到真实样本，<br>再看这项变化。</h2>
 <p>${esc(s.next)}</p><div class="link-group">
 <a class="inline" href="#delivery?part=assure&case=${c.id}&kind=work">作品验收表</a>
 <a class="inline" href="#delivery?part=assure&case=${c.id}&kind=flow">配套流程验收表</a></div>
 </div>
 <div class="run-log">
 <h3>${esc(hit)}</h3><p class="count-total">除以${esc(total)}。由同一批样本分别跑两遍，同一个对象每轮只计一次。</p>
 <details><summary>填写对照记录 ${icon('plus',17)}</summary>
 <form data-log-form autocomplete="off">
 <div class="line-count">${['样本总数','原流程计数','试用计数'].map((k,i)=>`<label>${k}<input type="text" inputmode="numeric" maxlength="7" name="count${i}" placeholder="待测"></label>`).join('')}</div>
 <output aria-live="polite"></output>
 ${batchMarkup()}
 <label>经办人复测意见<input name="notes" maxlength="200" placeholder="问题出在哪一笔，复测时要看什么"></label>
 <div class="link-group"><button class="btn ghost thin" type="submit">保存对照表 CSV</button><button class="inline" type="reset">清空</button></div>
 <small>只在本页计算，离开后清空。请勿输入姓名或客户资料。记录不作客户评价或签收证明。</small></form></details>
 </div></section>`
}
export function bindPilotLog(c){
 const form=$('[data-log-form]')
 if(!form)return
 const values=()=>[0,1,2].map(i=>form.elements.namedItem('count'+i).value)
 const update=()=>{
  const r=comparePilot(...values())
  $('output',form).textContent=r.blank?'以上占比待测，可单独记录用时或保存空表。':r.message
  const entry=batchKeys.map(k=>form.elements.namedItem(k).value)
  const t=batchStats(entry)
  $('[data-batch-result]',form).textContent=t.error||[t.minutes==='待测'?'':'每笔用时'+t.minutes+'。',t.hands==='待测'?'':'接手'+t.hands+'。',t.monthText].join('')
  form.querySelector('[type="submit"]').disabled=(!r.ok&&!r.blank)||!t.ok
  return {r,t,entry}
 }
 update()
 form.oninput=update
 form.onreset=e=>{e.preventDefault();for(const el of $$('input',form))el.value='';update()}
 form.onsubmit=e=>{
  e.preventDefault()
  const {r,t,entry}=update()
  if((!r.ok&&!r.blank)||!t.ok)return
  const data=batchLog(c,values(),r,entry,form.elements.notes.value)
  if(data)saveText('国文-'+c.id+'-同批试用对照.csv',data,'text/csv')
 }
}
