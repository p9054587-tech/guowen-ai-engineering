import {$,$$,brand,icon,esc,caseUrl,diagUrl} from './common.js'
import {projects} from './models.js'
import {mountCurrent} from './current.js'
import {sectionTag,contactRow} from './offer-ui.js'
import {piece} from './studio/selection.js'
import {teaser,clip,bindClips} from './show/page.js'
import {mountTour} from './show/tour.js'
export const navFooter=()=>`<div class="wrap">
 <div class="foot-top"><div><a href="#home" class="brand">${brand}</a>
 <p>从东莞出发，为制造、外贸与服务团队开发企业 AI 应用。</p></div>
 <nav class="foot-nav" aria-label="页尾导航">
 <div><b>产品与服务</b><a href="#solutions">核心能力</a><a href="#services">专项服务</a><a href="#cases">行业案例</a><a href="#cases?view=sets">行业选读</a><a href="#cases?type=own">自研项目</a><a href="#demo">工具演示</a><a href="#films">演示短片</a></div>
 <div><b>方法与研究</b><a href="#about">认识国文</a><a href="#about?part=intro">下载公司介绍</a><a href="#benchmarks">全球对标研究</a><a href="#cases?type=transfer">标杆架构复刻</a><a href="#cases?view=refs">作品与来源</a><a href="#delivery?part=data">数据与权限</a></div>
 <div><b>开始合作</b><a href="#delivery">FDE 驻场交付</a><a href="#delivery?part=budget">投入测算</a><a href="#diagnosis">企业 AI 初诊</a><a href="#diagnosis?reply=wechat">微信回联</a><a href="#diagnosis?reply=form">预约沟通</a><a href="#home">回到首页</a></div>
 </nav></div><div class="foot-last nav-split"><span>东莞市国文信息科技有限公司</span><span>© 2026 GUOWEN TECH</span></div></div>`
export const cta=(id='')=>`<section class="cta-band"><div class="wrap cta-strip"><div><h2>哪一步最值得先做？</h2><p>选出业务卡点，获取带有实施周期和参考预算的初诊方案。</p></div><a class="btn dark" href="${diagUrl(id)}">免费测算方案</a></div></section>`
const logos=[['openai','OpenAI'],['deepseek','DeepSeek'],['qwen','通义千问'],['claude','Claude'],['erp','ERP 系统'],['lark','飞书'],['ding','钉钉'],['n8n','n8n'],['rpa','RPA'],['volcengine','火山引擎'],['ollama','Ollama'],['private','私有化部署']]
const systemIcons={erp:'layers',lark:'sheet',ding:'appointment',private:'module',rpa:'stack'}
const list=()=>logos.map(([file,name])=>`<span>${systemIcons[file]?icon(systemIcons[file],27):`<img src="./assets/partners/${file}.svg" width="32" height="32" alt="">`}${name}</span>`).join('')
export const featured=[1,34,8,24,26,39]
// A card needs its picture and one finding. The work itself takes its turn to move.
const liveCard=c=>{const w=piece(c);return `<article class="impact"><a class="impact-link" href="${caseUrl(c.id)}"><div class="work-art" data-live="${c.n}"><img loading="lazy" src="./assets/scenes/${c.id}-1.webp" alt="" width="900" height="540"><i></i></div><div class="live-caption"><h3>${esc(w.title)}</h3><p>${esc(w.value)}</p></div></a></article>`}
export function home(){
 return `<section class="flow-hero" aria-labelledby="claim">
 <div class="flow-scape" aria-hidden="true"><canvas></canvas><canvas></canvas></div>
 <div class="wrap flow-copy">
   <p lang="en">Engineering the AI-Native Enterprise</p>
   <h1 id="claim">重新构建<br>企业的工作方式</h1>
   <p class="flow-desc">将全球前沿 AI 工程与 FDE 驻场交付模式，<br class="wide-break">直接部署到您的核心业务流中。</p>
   <div class="flow-cta"><a class="btn accent" href="#diagnosis">免费测算企业 AI 改造方案</a><a class="btn ghost" href="#show?part=works">浏览 40+ 行业落地案例</a></div>
 </div>
 <div class="hero-tools wrap"><button type="button" data-scroll><span></span>探索核心能力</button><div class="hero-controls"><button type="button" data-brief-film aria-haspopup="dialog">${icon('play',15)}65 秒看四个案例</button><button data-motion aria-label="暂停动效">${icon('pause',16)}${icon('play',14)}</button></div></div>
 </section>
 <section class="partners" aria-label="可选集成技术"><div class="wrap"><h2>可对接的技术与系统</h2><div class="logo-window" tabindex="0" role="group" aria-label="可对接的技术与系统，使用左右方向键浏览"><div class="logo-ribbon"><div>${list()}</div><div aria-hidden="true">${list()}</div></div></div></div></section>
 ${teaser()}
 <section class="work-samples"><div class="wrap home-block">
 <div class="block-heading"><h2>这些作品，自己会动</h2><div class="tour-side"><p><span>取材于公开业务，</span><span>国文自研，数据为模拟。</span></p><button type="button" class="btn ghost thin" data-tour></button></div></div>
 <div class="impact-grid showcase-grid">${featured.map(n=>projects[n-1]).map(liveCard).join('')}</div>
 <div class="more-work sets-home"><a class="btn accent" href="#show?part=works">连续播放 40 件作品</a><a class="btn ghost" href="#cases">查看全部 40+ 案例</a></div></div></section>
 <section class="fde-spot wrap home-block"><div><h2>FDE 驻场交付</h2><p class="fde-intro">工程师跟着经办人走一遍流程，<br>用 72 小时验证一个原型。</p>
 <div class="link-group"><a class="btn accent" href="#delivery?part=pilot">查看试点与交付标准</a><a class="inline" href="#show?part=delivery">放大看完整过程</a></div></div>
 ${clip()}</section>
 <section class="diag-home"><div class="wrap home-block" id="quick-assess"><div>${sectionTag('AI Assessment')}<h2>先做一次企业 AI 初诊</h2>
 <p>约 30 秒，选出最头疼的工作，带走一份有预算、有周期的试点建议。</p>${contactRow()}</div>
 <div id="quick-form"></div></div></section>`
}
export function bindHome(){
 const hero=mountCurrent($('.flow-scape')),clips=bindClips(),cards=mountTour($('.showcase-grid'),$('[data-tour]'))
 $('[data-scroll]').onclick=()=>$('#work').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 const ribbon=$('.logo-window')
 ribbon.onkeydown=e=>{
  if(!['Home','End','ArrowLeft','ArrowRight'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return
  e.preventDefault()
  const jump=Math.max(100,Math.round(ribbon.clientWidth*.73))
  ribbon.scrollLeft=e.key==='End'?ribbon.scrollWidth:e.key==='Home'?0:ribbon.scrollLeft+(e.key==='ArrowLeft'?-jump:jump)
 }
 const target=$('#quick-form')
 import('./assessment.js').then(m=>{if(target.isConnected)m.embed(target)})
 return ()=>{hero();clips();cards()}
}
