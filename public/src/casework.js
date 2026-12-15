import {esc,icon,caseUrl,demoUrl,diagUrl,label,ext} from './common.js'
import {outcome} from '../data/outcomes.js'
import {headline,framingStyle} from '../data/editorial.js'
import {photos} from '../data/photography.js'
import {sampleBatch,edition,productFile} from './products/index.js'
import {manifest} from './products/schedules.js'
const newTab='target="_blank" rel="noopener noreferrer"'
export const aboutPhoto=id=>{
 const a=photos[id]
 return `<span class="image-credit">${ext(a.source,a.author)}<span>　/　</span>${ext(a.license_url,a.license)}</span>`
}
const tryLink=(c,style,text,fragment='')=>`<a href="${productFile(c)+fragment}" ${newTab} data-open-app="${c.id}" class="${style}" aria-label="${esc(text+' · '+c.m.title+'，新窗口')}">${text}</a>`
export function fieldCard(c,i){
 const x=outcome(c),photo=photos[c.id]
 return `<article class="field-card">
  <a href="${caseUrl(c.id)}" data-case="${c.id}" class="card-body">
   <div class="card-art"><img ${i<3?'':'loading="lazy"'} alt="${esc(photo.caption)}，行业实拍" src="./assets/${photo.file}" style="${framingStyle(c)}" width="820" height="485"></div>
   <div class="card-content"><div class="case-meta"><span>${c.industry}</span><small>${c.brand} · 业务研究</small></div>
    <h2>${x.title}</h2><p>${c.m.title}</p>
   </div>
  </a>
  <div class="card-actions">${tryLink(c,'launch-link','打开应用')}<a data-case-link="${c.id}" href="${caseUrl(c.id)}" aria-label="案例详情 · ${c.brand}">案例详情</a>
   <button data-play="${c.id}" aria-label="播放${c.brand}的流程演示">${icon('play',14)}流程</button></div></article>`
}
function research(c){
 const photo=photos[c.id]
 return `<div class="fact-rail">
  <section class="evidence">
   <h3>研究资料</h3><p>${esc(c.fact)}</p>
   <div class="source-links">${ext(c.source,c.sourceLabel)}${c.gallery?ext(c.gallery.href,c.gallery.text):''}</div>
   ${c.access?'<p class="mini">'+esc(c.access)+'</p>':''}
  </section>
  <section class="image-origin">
   <h3>行业摄影</h3><p>${photo.caption}。照片用于说明相关工序或产品，非该企业项目现场。</p>
   ${aboutPhoto(c.id)}<p class="mini">${esc(photo.modification)}</p>
  </section></div>`
}
export function showcase(c,back){
 const {m,id}=c,s=edition(c),x=outcome(c),run=sampleBatch(c),document=manifest(c,run),photo=photos[id]
 const contact=diagUrl(id)
 return `<section class="wrap">
  <div class="trail"><a href="${esc(back)}" data-back>返回应用案例</a><span>${c.city} · ${c.industry}</span><span>行业应用 · 虚构样本</span></div>
  <header class="case-top feature">
   <div class="feature-copy">
    ${label('GUOWEN TECH','自主开发')}
    <h1 class="edition-title">${headline(c).map(t=>`<span>${esc(t)}</span>`).join('')}</h1>
    <p>${s.story}</p>
    <div class="link-group">${tryLink(c,'btn accent','打开应用')}<button class="btn ghost" data-movie>${icon('play',15)}24 秒演示</button></div>
    <div class="feature-desc"><b>${m.title}</b><p>研究对象　${c.name}<br>公开业务研究，虚构样本。未接入该企业系统。</p></div>
   </div>
   <figure><button data-zoom="./assets/${photo.file}" class="see-photo" aria-label="放大行业照片 · ${esc(photo.caption)}"><img fetchpriority="high" src="./assets/${photo.file}" style="${framingStyle(c)}" alt="${esc(photo.caption)} · 行业实拍" width="960" height="860"></button><figcaption>行业实拍　/　${esc(photo.caption)} ${icon('zoom',17)}</figcaption></figure>
  </header>
 </section>
 <section class="deliverable">
  <div class="wrap delivery-proof">
   <div class="proof-copy">
    ${label('IN USE','样本运行结果')}
    <h2>${x.result}</h2><p>${x.body}</p>
    <div class="run-stats" aria-label="内置批次结果">${[['输入',run.all.length+' 条'],['待处理',run.blocked+' 条'],['交接明细',document.rows.length+' 行']].map(([k,v])=>`<div><b>${v}</b><small>${k}</small></div>`).join('')}</div>
    <a class="report-link" href="./examples/${id}.html" ${newTab} data-report="${id}">${icon('sheet',21)}查看${document.name}</a>
   </div>
   <div class="featured-shot">
    <button data-zoom="./assets/app/${id}.webp" aria-label="放大应用运行截图"><img src="./assets/app/${id}.webp" width="1728" height="1250" alt="${m.title} · 应用运行截图"><span>${icon('zoom',17)}放大</span></button>
    <div class="download-row"><span>应用实机截图　/　示例数据</span><a class="inline" href="${productFile(c)}" download="国文信息科技-${id}-${m.title}.html" data-download-app>下载离线应用</a></div>
   </div>
  </div>
  <div class="wrap take-copy">
    <div><b>发给同事一起看</b><p>手机上先看五页案例。想动手试，用浏览器打开互动版，里面有完整程序、五条虚构样本和交接明细。</p></div>
    <div><div class="share-options"><a class="btn dark" href="./briefs/${id}.pdf" download="国文信息科技-${c.brand}业务研究-${m.title}.pdf" data-case-pdf>${icon('save',18)}手机阅读版 PDF</a><button type="button" class="inline" data-sendable>下载互动版</button></div><p data-saved role="status"></p></div>
  </div>
  <div class="wrap proof-use">
    <div><b>换一个条件验证</b><p>${x.tryIt}</p></div>
    <div class="link-group">${tryLink(c,'btn dark','看补正前后','#practice')}<button class="inline" data-to-work>在本页试一条</button></div>
  </div>
 </section>
 <section class="wrap working-method">
   <div class="heading"><div>${label('WORKFLOW','处理流程')}<h2>${c.title}</h2></div><p>${m.method}</p></div>
   <div class="proof-roles"><div><span>使用岗位</span><b>${c.owner}</b></div><div><span>交接文件</span><b>${c.output}</b></div><div><span>由谁确认</span><b>${c.review}</b></div></div>
 </section>`
}
export function buildTrial(c,back,solo){
 const t=c.m.title
 return `<div class="wrap">${solo?`<div class="trail"><a href="${esc(back)}" data-back>返回应用案例</a><span>${c.city} · ${c.industry}</span><span>行业应用 · 虚构样本</span></div>
 <div class="case-top"><div>${label('GUOWEN TECH',c.brand)}<h1>${t}</h1><p class="mini">研究对象　${c.name}　·　虚构样本，未在该企业实施</p></div><div class="link-group"><button class="btn ghost thin" data-movie>${icon('play',15)}24 秒演示</button><a class="btn thin" href="${caseUrl(c.id)}">查看完整案例</a></div></div>`:
 `<div class="trial-head" id="try-one"><div>${label('TRY IT','单条模拟')}<h2>${c.m.question}</h2></div><a class="inline" href="${demoUrl(c.id)}">专注操作</a></div>`}
 <div class="received" id="received"><b>模拟来件</b><p>${esc(c.input)}</p></div>`
}
export const material=research
