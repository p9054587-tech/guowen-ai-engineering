import {photos} from '../data/photography.js'
import {$,$$,brand,icon,caseUrl,diagUrl,label} from './common.js'
import {projects} from './models.js'
import {showReplay} from './workbench.js'
export const navFooter=()=>`<div class="wrap">
 <div class="foot-top"><div><a href="#home" class="brand">${brand}</a>
 <p>扎根东莞，和制造、外贸团队一起把日常工作做成好用的软件。</p></div>
 <nav class="foot-nav" aria-label="页尾导航">
 <div><b>解决方案</b><a href="#services">服务能力</a><a href="#cases">行业应用</a><a href="#cases?type=sample">轻量样板</a><a href="#cases?type=own">自研项目</a><a href="#demo">工具演示</a><a href="#films">演示短片</a></div>
 <div><b>方法与研究</b><a href="#about">认识国文</a><a href="#about?part=intro">下载公司介绍</a><a href="#cases?type=transfer">第三方标杆</a><a href="#cases?view=refs">作品与来源</a><a href="#delivery">交付过程</a><a href="#delivery?part=data">数据与权限</a></div>
 <div><b>开始合作</b><a href="#delivery">试点合作</a><a href="#delivery?part=budget">投入测算</a><a href="#diagnosis">试点提纲</a><a href="#delivery?part=pilot">72 小时试点</a><a href="#delivery?part=booking">申请沟通</a><a href="#home">回到首页</a></div>
 </nav></div><div class="foot-last nav-split"><span>东莞市国文信息科技有限公司</span><span>© 2026 GUOWEN TECH</span></div></div>`
export const cta=(id='')=>`<section class="cta-band"><div class="wrap cta-strip"><div><h2>聊聊你想改进的流程。</h2><p>确认你要解决的问题，带走一份包含样本、分工和验收方式的试点提纲。</p></div><a class="btn dark" href="${diagUrl(id)}">形成试点提纲</a></div></section>`
const scenes=[
 [22,'电子制造','把两版物料清单，<br>对到每一个位号。','工程师调整行序，采购需要知道究竟换了哪些料。应用标出新增、删除和替换的位号，保留每一项的原表行号。','chip'],
 [36,'包装印刷','让改稿有记录，<br>让印前有依据。','只换蓝色彩卡，红卡和说明书沿用签样版。工具逐项核对物料，提醒印前人员移走同名旧稿。','carton'],
 [26,'国际物流','让每一件展品，<br>都能查到往返记录。','同一批设备分箱出入境，件数相等也可能换了货。按序列号核对往返清单，列出漏回和多回的器材。','port']
]
const paths=Array.from({length:21},(_,i)=>{const gap=i*10.5;return `M-60 ${655+gap}l410 -236.7q46-26.5 92 0L766 ${606.7+gap}q52 30 104 0l660 -381.05`})
const signal=()=>`<svg class="ice-space" viewBox="0 0 1440 820" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs>
  <linearGradient id="ray"><stop offset="0" stop-color="#1d54ed" stop-opacity="0"/><stop offset=".55" stop-color="#396cff"/><stop offset=".8" stop-color="#22ccff"/><stop offset="1" stop-color="#53abff" stop-opacity=".18"/></linearGradient>
  <linearGradient id="beam"><stop stop-color="#499fff" stop-opacity=".01"/><stop offset=".8" stop-color="#4ddfff"/><stop offset="1" stop-color="#b5ffff"/></linearGradient>
  <radialGradient id="lamp"><stop stop-color="#198afa" stop-opacity=".52"/><stop offset="1" stop-color="#135dcc" stop-opacity="0"/></radialGradient>
 </defs>
 <ellipse cx="1024" cy="545" rx="475" ry="255" fill="url(#lamp)" opacity=".36"/>
 <g fill="none" stroke="url(#ray)" stroke-width="1">${paths.map((p,i)=>`<path d="${p}" opacity="${.16+i/170}"/>`).join('')}</g>
 <g fill="none" class="lines-sheen" stroke="url(#beam)" stroke-width="1.35">${[1,7,15,20].map((j,i)=>`<path pathLength="100" d="${paths[j]}" style="--i:${i}"/>`).join('')}</g>
</svg>`
const offers=[
 ['企业 AI 应用','把产品手册、技术图纸和服务记录整理成可查来源的知识库，按岗位设计助手和审核权限。','knowledge','drawing'],
 ['业务流程自动化','连接文件、表格和业务系统，自动整理重复信息，把异常交给有权限的同事处理。','workflow','machine'],
 ['软件定制与集成','开发客户门户、小程序和内部工作台，按现有 ERP、CRM 的接口和权限要求集成。','software','support'],
 ['现场工程与培训','工程师到业务现场观察操作，和一线员工一起做原型、验证错误样本，再交接给内部负责人。','fde','floor']
]
export function home(){
 return `<section class="gw-hero">
  <div class="ice-art" aria-hidden="true">${signal()}<div class="ice-logo"><img src="./assets/brand/symbol.svg" width="744" height="855" alt="" fetchpriority="high"></div></div>
  <div class="wrap hero-statement">
   <div>
    <p class="identity-line">驻场工程与定制开发 <span lang="en">DONGGUAN, CHINA</span></p>
    <h1>为企业定制<br><span class="ice-type">AI 应用与软件</span></h1>
    <p class="opening">从一线的图纸、订单和技术资料入手，为制造、外贸和专业服务团队开发知识库、自动化流程与业务系统。</p>
    <div class="link-group"><a class="btn accent" href="#cases">查看 40 个应用案例</a><a class="btn ghost" href="#services">了解服务能力</a></div>
   </div>
   <div class="base-line"><a href="#about">东莞市国文信息科技有限公司</a><span></span><a href="#delivery">从现场调研到系统交付</a></div>
  </div>
 </section>
 <section class="wrap section home-cap">
  <div class="heading"><div>${label('CAPABILITIES')}<h2>我们的服务</h2></div><a class="inline" href="#services">全部服务</a></div>
  <div class="cap-stage">
   <div class="cap-photo"><img loading="lazy" src="./assets/scenes/drawing.webp" alt="图纸档案示意"></div>
   <div class="cap-list">${offers.map(([name,p,key],i)=>`<details name="capabilities"${!i?' open':''}><summary>${name}${icon('plus',23)}</summary><div><p>${p}</p><a class="inline" href="#services?job=${key}">查看服务范围</a></div></details>`).join('')}</div>
  </div>
 </section>
 <section class="works-band" id="work">
  <div class="wrap section">
   <div class="heading"><div>${label('SELECTED WORK')}<h2>国文自研项目</h2></div><a class="inline" href="#cases?type=own">项目详情与验证</a></div>
   <div class="work-spread">
    <a href="#project?name=field"><div class="product-print print-crm"><img src="./assets/brand/field.webp" alt="国文走访工作台运行画面，使用虚构企业资料" loading="lazy" width="1280" height="854"></div>
     <h3>企业走访管理系统</h3><p>把多次走访、沟通记录和后续安排归入同一个企业档案，让同事接手时看得到上次谈了什么。</p><span class="inline">了解走访系统</span></a>
    <a href="#project?name=gfd"><div class="product-print print-gfd"><img src="./assets/brand/gfd.webp" alt="国文业务工具箱三单核对运行画面，使用虚构单据" loading="lazy" width="1280" height="854"></div>
     <h3>GFD 业务工具箱</h3><p>把采购核对、物料缺口和排班检查拆成可独立使用的工具。经办人可以追溯每一项差异，再导出复核表。</p><span class="inline">了解业务工具箱</span></a>
   </div>
   <p class="work-credit">两项均为国文内部自研项目。界面采用虚构样本演示。</p>
  </div>
 </section>
 <section class="case-stage">
  <div class="stage-scene" aria-hidden="true"><img src="./assets/scenes/chip.webp" loading="lazy" alt=""></div>
  <div class="wrap">
   ${label('INDUSTRIES','国文开发 · 行业应用')}
   <div class="rail-tabs" aria-label="选择行业">${scenes.map(([,name],i)=>`<button aria-pressed="${i===0}" data-hero="${i}">${name}</button>`).join('')}</div>
   <div class="hero-note" aria-live="polite"></div>
   <div class="link-group"><a class="btn accent" data-study href="#cases?case=gw-22">看项目成果</a><a class="btn ghost" href="#cases">全部 40 个应用</a></div>
  </div>
 </section>
 <section class="wrap section factory-story">
  <figure><img loading="lazy" src="./assets/scenes/floor.webp" alt="工人操作生产设备，行业参考照片"><figcaption>行业实拍　/　工位部件调整　·　<a href="#cases?view=refs" class="inline">摄影来源</a></figcaption></figure>
  <div>${label('IN THE FIELD')}<h2>从工位旁开始，<br>到团队能独立使用。</h2>
   <p>我们先和经办人一起看一遍原有流程，选一处反复返工的环节。用脱敏旧单做出原型，请另一位同事独立操作，验证有用后再谈系统接入。</p>
   <div class="link-group"><a href="#about" class="inline">认识国文</a><a href="#delivery?part=pilot" class="inline">了解试点与交付</a></div></div>
 </section>
 <section class="close-story"><div class="wrap"><div><h2>聊聊你想解决的业务问题。</h2><p>第一次沟通，说明现有做法、最费时的环节和希望得到的结果就够了。</p></div><div class="link-group"><a class="btn" href="#delivery?part=booking">预约沟通</a><a class="btn ghost" href="#about?part=intro">获取公司介绍</a></div></div></section>`
}
export function bindHome(){
 const offersUI=$$('.cap-list details')
 offersUI.forEach((d,i)=>d.ontoggle=()=>{
   if(d.open&&d.isConnected){
     const img=$('.cap-photo img')
     if(img.src.endsWith(offers[i][3]+'.webp'))return
     const pic=new Image();pic.alt=photos[offers[i][3]].caption+' · 行业参考';pic.src='./assets/'+photos[offers[i][3]].file
     pic.decode().then(()=>{if(d.open&&d.isConnected)img.replaceWith(pic)}).catch(()=>{})
   }
 })
 function select(i){
   const [n,,title,body,file]=scenes[i],c=projects[n-1]
   const img=$('.stage-scene img')
   if(!img.src.endsWith(photos[file].file)){
    const pic=new Image();pic.alt='';pic.src='./assets/'+photos[file].file;img.replaceWith(pic)
   }
   $$('[data-hero]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.hero===i)))
   $('.hero-note').innerHTML=`<div><h2>${title}</h2><p>${body}</p><small>${c.m.title}　/　${c.brand}公开业务研究 · 虚构样本</small></div>`
   $('[data-study]').href=caseUrl(c.id)
 }
 $$('[data-hero]').forEach(btn=>btn.onclick=()=>select(+btn.dataset.hero))
 select(0)
}
