import {personnel,bindPeople} from './capabilities.js'
import {photos} from '../data/photography.js'
import {$,$$,label,icon,esc,saveText,rememberPage} from './common.js'
import {departments,services,serviceBy,familyOf} from '../data/services.js'
import {cta} from './home.js'

function serviceSheet(s){
 return [
 '国文信息科技　/　试点讨论提纲',s.name,s.question,'',s.scope,'',
 '准备材料　'+s.sample,'拟交付　'+s.output,'复核方法　'+s.check,'停止条件　'+s.stop,'',
 '首轮只走一个岗位的一项任务。请准备脱敏样本及人工判断，把一部分正常和异常样本留到验收。',
 '请先确定业务负责人、复核人和禁止自动执行的动作。接口、部署、模型用量与维护按实际范围分别确认。',
 '东莞市国文信息科技有限公司　·　供范围讨论，非正式报价或实施承诺'
 ].join('\n')
}
function serviceItem(id,current){
 const s=serviceBy(id)
 return `<details name="jobs" class="job-detail" data-job="${id}"${id===current?' open':''}>
  <summary><span>${s.name}</span>${icon('plus',22)}</summary>
  <div class="job-inner"><h3>${s.question}</h3><p>${s.scope}</p>
   <dl>${[['你准备',s.sample],['拟交付',s.output],['怎么验',s.check],['边界',s.stop]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
   <div class="job-actions">${s.href?`<a class="btn dark thin" href="${s.href.startsWith('#delivery?')?s.href+'&job='+s.id:s.href}">${s.action}</a>`:'<small>需先评估样本可行性</small>'}
    <a class="inline" href="#diagnosis?job=${id}">讨论这项需求</a><button class="inline" data-save-job="${id}">保存提纲</button></div>
  </div>
 </details>`
}
function index(job){
 const dept=familyOf(job),[id,name,question,photo,items]=dept
 return `<div class="wrap scope-top">
  ${label('SERVICES','服务能力')}
  <div class="heading"><h1>从手上最费事的<br>那一步开始。</h1>
   <div><p>选一个部门常遇到的问题，先看样本、交付件和验收办法。以下是国文可以承接评估的 26 个方向。</p>
   <p class="mini">演示用虚构数据。实际范围、费用和工期在查看样本后商定。</p></div>
  </div></div>
 <div class="paper" id="service-catalog">
  <div class="wrap">
   <nav class="job-nav" aria-label="按工作找服务">
    ${departments.map(([key,text,,,ids])=>`<a href="#services?job=${ids[0]}"${id===key?' aria-current="true"':''}>${text}</a>`).join('')}
   </nav>
   <div class="service-spread">
    <div class="service-lead"><figure><img src="./assets/${photos[photo].file}" alt="${esc(photos[photo].caption)}，行业参考" width="1240" height="800"></figure>
     <small>${name}　/　${items.length} 个方向</small><h2>${question}</h2>
     <p>方向还没定？先把月单量和复核时间填进测算表，看看这个环节值不值得改。</p>
     <a class="inline" href="#delivery?part=budget">试算投入</a></div>
    <div class="service-detail">${items.map(t=>serviceItem(t,job)).join('')}</div>
   </div>
   <details class="all-jobs"><summary>浏览全部 26 个服务方向${icon('plus',22)}</summary>
    <div>${departments.map(([,n,,,ids])=>`<div><h3>${n}</h3>${ids.map(x=>`<a href="#services?job=${x}">${serviceBy(x).name}</a>`).join('')}</div>`).join('')}</div>
   </details>
  </div>
 </div>
 <div class="wrap section compare-steps">
  <div>${label('CHOOSING A PILOT','选试点')}<h2>先看做过的，<br>再看可以设计的。</h2></div>
  <div><a href="#cases?type=own"><b>国文自研</b><span>两项内部项目，可改样本并导出结果</span></a>
   <a href="#cases"><b>行业应用</b><span>40 件交互作品和 40 套配套程序，可修改样本和导出结果</span></a>
   <a href="#cases?type=transfer"><b>第三方标杆</b><span>9 项公开实践，查出处并验证迁移思路</span></a>
  </div>
 </div>${cta()}`
}
function bindIndex(){
 for(const b of $$('[data-save-job]'))b.onclick=()=>{
   const s=serviceBy(b.dataset.saveJob)
   saveText('国文信息科技-'+s.name+'-讨论提纲.txt',serviceSheet(s))
 }
 for(const d of $$('[data-job]'))d.ontoggle=e=>{
   if(!d.open||!d.isConnected)return
   const id=d.dataset.job
   if(!d.dataset.userToggle)return
   document.title=serviceBy(id).name+' · 国文信息科技'
   rememberPage('#services?job='+id)
   requestAnimationFrame(()=>{if(d.getBoundingClientRect().top<$('.head').offsetHeight)d.scrollIntoView({block:'start'})})
 }
 for(const summary of $$('[data-job]>summary'))summary.addEventListener('click',()=>summary.parentElement.dataset.userToggle='yes')
}
const responsibilities=[
 ['业务负责人','告诉我们哪一步最慢，哪些错误一次都不能漏。批准规则、安排试用，最后决定继续或停止。'],
 ['国文工程师','观察原操作，写清输入和权限，交付可试的原型、错误记录和回退办法，陪岗位负责人改一次规则。'],
 ['岗位经办人','先按原方法处理，再用同一组留样试工具。分开记录操作、等待与人工复核，指出工具弄错了什么。'],
 ['信息化负责人','确认资料能去哪、谁有读写权。检查接口和账号，在接入前演练停用、撤权与数据交还。']
]
function about(){
 return `<article class="about-us">
  <header class="wrap team-head">${label('GUOWEN TECH','认识国文')}<h1>在东莞，做企业用的<br>网站、工具和 AI 系统<span class="hot">。</span></h1>
   <p>东莞市国文信息科技有限公司，服务制造、外贸和企业服务团队。你可以带一张图、一份清单或一个做起来费劲的流程来，我们一起做出可试的第一版。<br><a class="inline intro-jump" href="#about?part=people">看岗位作品</a>　　 <a class="inline intro-jump" href="#about?part=intro">下载公司介绍</a></p>
  </header>
  ${personnel()}
  <figure class="floor-photo"><img src="./assets/scenes/factory.webp" alt="工业生产线全景" width="1836" height="856"><figcaption>行业实拍　/　生产线全景　·　<a class="inline" href="#cases?view=refs">摄影来源</a></figcaption></figure>
  <div class="paper"><div class="wrap section compare-steps">
   <div>${label('DONGGUAN','我们的起点')}<h2>把技术带到<br>有问题的那张单旁。</h2></div>
   <div class="long-read"><p>国文起步于多所高校学生的合作。技术、设计、商业研究和语言背景的同事，最先要解决的是自己每天碰到的问题。</p>
    <p>比如跑企业时，两位同事先后拜访同一家公司。怎样让两次记录都保留，统计时只算一家，接手的人又能看见上次谈过什么？我们把这些问题做进了走访工作台。</p>
    <p>我们把这种做法称为现场工程（FDE）。工程师跟着岗位看一次，动手做一版，再看另一位同事能否独立接手。</p>
    <a class="inline" href="#project?name=field">看走访系统如何处理回访</a>
   </div>
  </div></div>
  <div class="wrap section compare-steps">
   <div>${label('RESPONSIBILITIES','试点分工')}<h2>谁来做，谁来签收？</h2><p>小团队的同事可兼任多项职责。开始前先把每一项写到人。</p><a class="inline" href="#delivery?part=data">看权限与交还安排</a></div>
   <dl class="role-defs">${responsibilities.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
  </div>
  <div class="wrap section compare-steps">
   <div>${label('WORKING SOFTWARE','自研项目')}<h2>试用国文自己做的工具。</h2><p>把需求交给工程师，回查走访记录，或核对采购、到货和发票。下列操作使用模拟数据。</p></div>
   <div><a href="#project?name=intake"><b>初诊单交接</b><span>更换预约资料，再改实施范围，逐份核对原件</span></a>
    <a href="#project?name=gfd"><b>国文 GFD 工具箱</b><span>核对采购、到货和发票，导出差异表</span></a>
    <a href="#project?name=field"><b>企业走访工作台</b><span>拜访同一家两次，检查跟进记录会不会丢</span></a>
    <a class="inline" href="#cases?type=own">查看项目来源与演示范围</a>
   </div>
  </div>
  <div class="brief-strip"><div id="intro" class="section wrap introduction">
   <div class="intro-page"><img class="intro-top" src="./assets/brand/guowen-light.svg" alt="国文信息科技 · GUOWEN TECH"><img class="intro-g" src="./assets/brand/symbol.svg" alt=""><span>重新构建<br>企业的工作方式</span></div>
   <div>${label('COMPANY PROFILE','公司介绍')}<h2>把公司介绍转给同事。</h2>
    <p>九页 PDF 讲清作品、分工和费用。独立网页收录 40 件互动作品、40 个配套程序和估价器，下载后用浏览器打开即可离线试用。</p>
    <div class="intro-take"><a href="./company.pdf" download="国文信息科技-企业介绍.pdf"><b>下载介绍 PDF</b><span>九页 · 作品、分工、预算与验收</span>${icon('save',18)}</a>
     <a href="./company.html" download="国文信息科技-企业介绍.html"><b>下载独立网页</b><span>40 组作品与程序 · 离线估价</span>${icon('save',18)}</a></div>
    <div class="link-group"><a class="inline" href="./company.html" target="_blank" rel="noopener noreferrer">预览独立网页</a><a class="inline" href="#delivery?part=booking">复制咨询提纲</a></div>
   </div></div></div>
 </article>${cta()}`
}
export function company(route,p){
 if(route==='about')return {title:'认识国文',html:about(),bind:bindPeople,scrollTarget:p.get('part')==='intro'?'#intro':p.get('part')==='people'?'#people':''}
 const job=serviceBy(p.get('job'))
 return {title:job?job.name:'服务能力',html:index(job?.id||'knowledge'),bind:bindIndex,scrollTarget:job?(matchMedia('(max-width:760px)').matches?'[data-job="'+job.id+'"]':'#service-catalog'):''}
}
