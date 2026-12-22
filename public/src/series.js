import {topics,filename} from '../data/series.js'
import {stories} from '../data/field-stories.js'
import {handoffs} from '../data/handoffs.js'
import {findCase} from './models.js'
import {piece} from './studio/selection.js'
import {esc,caseUrl,opt,icon,rememberPage,$,$$} from './common.js'
import {caseHeading,storyLine} from './type.js'
import {openReel} from './films.js'

const padded=n=>String(n).padStart(2,'0')
const url=(t,n=0)=>'#cases?view=sets&set='+t.key+(n?'&step='+(n+1):'')
const groups=[
 ['包装与印刷','s01 s07 s11'],['生产与选型','s02 s05 s06 s13'],['检验与记录','s03 s15'],['运输与现场','s04 s09 s10 s14'],['售后与资料','s08 s12']
]
const groupOf=t=>groups.find(g=>g[1].split(' ').includes(t.key))[0]
const library='#cases?view=sets'
const intro=`<div class="sets-bar"><a href="#cases">← 逐个看 40 个案例</a><small>公开资料研究 · 国文原型 · 模拟数据</small></div>`
const switcher=t=>`<label class="sets-switch"><span>切换专题</span><select aria-label="切换专题">${topics.map(s=>opt(s.key,s.key.slice(1)+'　'+s.name,t.key)).join('')}</select></label>`
const file=(t,ext,name)=>`<a class="sets-file" href="./series/${t.key}.${ext}" download="${esc(filename(t))}.${ext}">${icon(ext==='html'?'save':'book',17)}${name}</a>`
const steps=(t,idx)=>`<div class="sets-steps" role="group" aria-label="选择业务环节">${t.tabs.map((k,i)=>`<button type="button" data-seq="${i}" aria-controls="sets-story" aria-pressed="${idx===i}"><span>${padded(i+1)}</span>${esc(k)}</button>`).join('')}</div>`
const scene=(c,n)=>{
 const w=piece(c),[label,value,line]=w.results[n]
 return `<img class="sets-image" src="./assets/scenes/${c.id}-${n}.webp" width="1130" height="678" alt="${esc(w.title+' · '+label+'运行截图')}"><div class="sets-output" aria-live="polite"><b>${esc(value)}</b><p>${storyLine(line)}</p></div>`
}
const links=c=>caseUrl(c.id)+'&part=work&sample=issue'
function story(t,i,n){
 const c=findCase(t.seq[i]),m=stories[c.id],w=piece(c)
 return `<section class="sets-reader" data-item="${c.id}">
   <div class="sets-copy">
    <div class="sets-lead">
     <small>${esc(w.role)}　/　${esc(w.title)}</small>
     <h2>${caseHeading(m.title)}</h2>
     <p>${storyLine(m.found)}</p>
    </div>
    <div class="sets-effect"><h3>做了什么调整</h3><p>${storyLine(m.design)}</p></div>
    <div class="sets-work">
     <div><a class="btn accent" data-visit="${c.id}" href="${links(c)}">试用这件作品 ↗</a>
     <button type="button" data-seq-reel aria-haspopup="dialog">${icon('play',14)}看 66 秒演示</button></div>
     <p>可带走${esc(w.output)}。</p>
    </div>
   </div>
   <div class="sets-frame">
    <div class="sets-picture">${scene(c,n)}</div>
    <div class="sets-compare" role="group" aria-label="对比两次运行"><button data-shot="1" aria-pressed="${n===1}">原问题</button><button data-shot="2" aria-pressed="${n===2}">调整后</button></div>
   </div>
  </section>
  <div class="sets-path"><span>${esc(c.brand)}业务研究　·　配套程序「${esc(c.m.title)}」</span><div><a data-visit="${c.id}" href="${caseUrl(c.id)}">完整案例与依据 ↗</a><a href="#solutions?work=${c.id}">这件作品怎么计费 ↗</a></div></div>`
}
function catalog(){
 const cards=topics.map(t=>{
   const c=findCase(t.seq[t.key==='s09'?2:0])
   const terms=t.seq.flatMap(id=>{const item=findCase(id),w=piece(item);return [id,t.lead,t.next,stories[id].title,stories[id].found,stories[id].design,item.brand,item.name,w.title,w.role,w.output,item.m.title,handoffs[id].trade]})
   return `<a class="sets-item" data-section="${groupOf(t)}" data-terms="${esc(terms.join(' ').toLowerCase())}" href="${url(t)}">
     <img loading="lazy" src="./assets/scenes/${c.id}-1.webp" alt="" width="1130" height="678">
     <div><small>${t.key.slice(1)}　/　${esc(t.name)}</small><h2>${caseHeading(t.title)}</h2><p>${t.tabs.map(x=>'<span>'+esc(x)+'</span>').join('')}</p></div><strong aria-hidden="true">↗</strong>
    </a>`
 }).join('')
 return `<section class="wrap sets sets-grid-page">${intro}
 <div class="sets-name"><h1>行业选读</h1><p>15 个专题，按工作中的问题来选。每个专题含两到三个案例，可以在线试用，也可以下载发给同事。</p></div>
 <div class="sets-controls">
  <label><span class="sr-only">搜索专题与案例</span>${icon('search',19)}<input type="search" maxlength="72" placeholder="搜业务、产品或企业" autocomplete="off"></label>
  <select aria-label="筛选业务类别"><option value="">全部业务</option>${groups.map(([v])=>opt(v,v,'')).join('')}</select>
  <button type="button" data-all>清空条件</button><span role="status">15 个专题</span>
 </div>
 <div class="sets-grid">${cards}</div><p class="sets-empty" hidden>没有匹配的专题。可以换个关键词，或清空条件再选一次。</p></section>`
}
// Keep the user's filter only in memory. Booking links receive the case identifier alone.
let currentSearch='',currentGroup=''
function bindCatalog(){
 const q=$('.sets-controls input'),type=$('.sets-controls select'),status=$('.sets-controls [role=status]')
 const cards=$$('.sets-item').map(el=>({el,key:(el.textContent+' '+el.dataset.section+' '+el.dataset.terms).toLowerCase()}))
 function filter(){
  currentSearch=q.value
  currentGroup=type.value
  const terms=q.value.toLowerCase().trim().split(/\s+/)
  let shown=0
  for(const {el,key} of cards){
    el.hidden=!!(type.value&&type.value!==el.dataset.section)||terms.some(term=>!key.includes(term))
    if(!el.hidden)shown++
  }
  status.textContent=shown+' 个专题'
  $('.sets-empty').hidden=!!shown
 }
 q.value=currentSearch;type.value=currentGroup;filter()
 q.oninput=filter;type.onchange=filter
 $('[data-all]').onclick=()=>{q.value=type.value='';filter();q.focus()}
}
export function series(p){
 const t=topics.find(t=>p.get('set')===t.key)
 if(!t)return {html:catalog(),title:'行业选读 · 15 个业务专题',bind:bindCatalog}
 let idx=Math.max(0,t.seq.findIndex((_,i)=>String(i+1)===p.get('step')))
 const n=p.get('state')==='fixed'?2:1
 const html=`<section class="wrap sets">
 <div class="sets-bar"><a href="${library}">← 15 个行业专题</a>${switcher(t)}</div>
 <div class="sets-top">
  <div class="sets-heading"><small>${esc(t.name)}　/　国文自研　·　模拟样本</small><h1>${caseHeading(t.title)}</h1><p>${esc(t.lead)}</p></div>
  <section class="sets-send"><h2>给同事看</h2><div>${file(t,'html','互动版 · '+(t.seq.length*2)+' 件作品')+file(t,'pdf',t.seq.length+' 页 PDF')}</div>
  <p>电脑浏览器可离线试用。手机阅读建议先看 PDF。</p></section>
 </div>
 ${steps(t,idx)}<div class="sr-only" role="status" data-read-status></div>
 <div id="sets-story">${story(t,idx,n)}</div>
 <section class="sets-visit"><div><h2>下一次拿什么来试？</h2><p>${esc(t.next)}</p></div><a class="btn ghost" href="${library}">看其他专题 ↗</a></section>
 <p class="sets-credit">每例取材自独立的公开业务资料。公司、订单与岗位之间的衔接是情境推演。原型结果来自模拟样本，实际收益需要另行验证。</p></section>`
 return {html,title:t.name+' · 行业选读',bind(){
  const shell=$('#sets-story'),steps=$$('.sets-steps [data-seq]')
  $('.sets-switch select').onchange=e=>{const next=topics.find(a=>e.target.value===a.key);if(next)location.hash=url(next)}
  function mark(state){rememberPage(url(t,idx)+(state===2?'&state=fixed':''))}
  for(const b of steps)b.onclick=()=>{
   const pos=Number(b.dataset.seq)
   if(idx===pos)return
   idx=pos
   for(const button of steps)button.setAttribute('aria-pressed',String(button===b))
   shell.innerHTML=story(t,idx,1)
   $('[data-read-status]').textContent=t.tabs[idx]+'，'+stories[t.seq[idx]].title
   mark(1)
  }
  shell.onclick=e=>{
   const c=findCase(t.seq[idx])
   const compare=e.target.closest('[data-shot]')
   if(compare){
    const s=Number(compare.dataset.shot)
    if(compare.getAttribute('aria-pressed')==='true')return
    for(const b of $$('[data-shot]',shell))b.setAttribute('aria-pressed',String(b===compare))
    $('.sets-picture',shell).innerHTML=scene(c,s)
    mark(s)
   }
   if(e.target.closest('[data-seq-reel]'))openReel(c)
   const target=e.target.closest('[data-visit]')
   if(target&&!e.ctrlKey&&!e.metaKey)try{sessionStorage.setItem('gw:last',JSON.stringify({hash:url(t,idx)+($('[data-shot="2"]',shell).getAttribute('aria-pressed')==='true'?'&state=fixed':''),scroll:window.scrollY,id:c.id}))}catch{}
  }
 }}
}

