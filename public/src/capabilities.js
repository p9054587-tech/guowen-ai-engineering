import {esc,icon,caseUrl,$,$$,saveText} from './common.js'
import {projects} from './models.js'
import {piece} from './studio/selection.js'
import {workPlan} from './studio/estimate.js'
import {departments,serviceBy} from '../data/services.js'
export const simple={
 data:['把几套账对到一起','交付一张能追到原单的经营看板','先把同一笔业务在不同系统里的编号认出来。'],
 agents:['让客服把该问的问全','交付能找依据、交给人复核的回复助手','缺一个型号时，先追问。信息齐了，才把草稿交给经办人。'],
 rag:['查到现行版本的原文','交付有出处、分权限的资料库','同一份手册改过三版，回答里要留得下页码和版本号。'],
 rpa:['批量录单，异常交给人','交付可以暂停和重试的自动化程序','同一张单再跑一次，得认得出来，不能重复写入。'],
 gateway:['让内部资料留在内网','交付模型入口、权限和用量记录','谁能用哪一个模型，什么能发出去，超限时怎么停。']
}
const choices=[
 [36,'三维产品与结构设计','看装配、核尺寸、拆开查错版。','结构设计、参数联动、三维文件'],
 [8,'客户网站与自助服务','把选型、寄样和报修做成客户能用的网页。','内容整理、交互设计、桌面与手机页面'],
 [24,'图纸与包装校样','核图纸、看光路，逐版检查印刷稿。','矢量图、批注、尺寸或场景参数'],
 [22,'岗位工具与数据核对','贴进两版清单，交给采购一份变更表。','字段规则、异常清单、可编辑数据表']
]
function chosen(i){
 const [n,name,why,items]=choices[i],c=projects[n-1],w=piece(c),m=workPlan(c)
 return `<div class="art-demo"><a href="${caseUrl(c.id)}"><img src="./assets/showroom/${c.id}.webp" alt="动手操作${w.title}" width="900" height="540"></a>
 <div class="art-info"><div><span>独立样例　/　${c.brand}业务研究</span><h2>${w.title}</h2></div>
 <div class="art-cost"><span>${m.days.join('–')} 人日 × ¥1,500</span><strong>${m.amount.map(a=>'¥'+a.toLocaleString('zh-CN')).join(' – ')}</strong></div></div>
 <p>${why} 交付内容包括${items}。</p>
 <div class="link-group"><a class="btn accent thin" href="${caseUrl(c.id)}">试用作品</a><a class="inline" href="#solutions?work=${c.id}">调整试算</a><a class="inline" href="#cases?format=${encodeURIComponent(w.kind)}">同类案例</a></div></div>`
}
export const capabilityLead=(start=0)=>`<section class="wrap capability-lead">
 <div class="cap-left"><span class="field-kicker">核心能力</span><h1>想先做什么？</h1><p>一款产品，可以从配置模型做起。一个部门，可以先解决每天重复的一件事。</p>
 <div class="cap-choices" role="group" aria-label="选择要交付的成果">${choices.map(([n,k],i)=>`<button type="button" aria-controls="service-art" data-craft="${i}" aria-pressed="${i===start}"><span>0${i+1}</span>${k}</button>`).join('')}</div>
 <div class="jump-list"><a class="inline" href="#solutions?part=engineering">五类 AI 工程与预算</a><a class="inline" href="#about?part=people">看团队手艺</a></div></div>
 <div id="service-art" aria-live="polite">${chosen(start)}</div>
 </section>`
export function bindCraft(){
 $$('[data-craft]').forEach(b=>b.onclick=()=>{
  const i=Number(b.dataset.craft)
  $$('[data-craft]').forEach(t=>t.setAttribute('aria-pressed',String(t===b)))
  const art=$('#service-art');art.innerHTML=chosen(i)
  if(innerWidth<800&&art.getBoundingClientRect().top>innerHeight*.72)art.scrollIntoView({block:'nearest'})
 })
}
export function workLinks(){
 return `<div class="actual-links">${choices.map(([n,name],i)=>`<a href="#solutions?craft=${i}">${name}</a>`).join('')}<a href="#services">26 项专项服务</a></div>`
}
export function departmentsIndex(){
 return `<section class="wrap department-guide"><div><h2>按部门找服务</h2><p>七类工作，26 份服务清单。点开可看要准备的材料、交付样本和需要人工把关的地方。</p><a href="#services" class="inline">浏览全部专项服务</a></div><div>${departments.map(([key,title,prompt,pic,ids])=>`<details name="department"><summary>${title}<span>${ids.length} 项 ${icon('plus',18)}</span></summary><div>${ids.map(id=>`<a href="#services?job=${id}">${serviceBy(id).name}</a>`).join('')}</div></details>`).join('')}</div></section>`
}
export const people=[
 ['现场工程','把岗位操作拆清楚','同一家公司今天又拜访一次。档案怎么合并，前一次谈了什么，交接后能否追到原记录？','跟经办人看一笔，记清主键、例外和谁有最终决定权。','流程图、字段清单、回退办法','#project?name=field','试一遍走访去重',26],
 ['产品设计','让客户自己选对入口','报修人不知道蓝牙是不是加装件。网页要先问铭牌，还是先让客户下载驱动？','画出从入口到交接的两条路径，缺资料时明确让用户补哪一项。','手机和桌面界面、缺项提示、可操作页面',caseUrl('gw-08'),'试用打印机向导',8],
 ['结构建模','把尺寸放进模型里算','抽拉盒外宽写 160 毫米，里面真能放 154 毫米的样品吗？','把板厚、滑动间隙和内盒分成独立参数。改尺寸，几何模型与展开图一起重算。','分件模型、展开示意图、试装记录项',caseUrl('gw-01'),'转动抽拉盒',1],
 ['图形与印前','看清改的是哪一版','改一行金字，底图和刀线也要重发吗？','为每款包装单独编版号，拆出图形、烫金和刀线。改一版时另外两版可独立核对。','校样 SVG、分层图、批注和版本清单',caseUrl('gw-24'),'查看三张分版图',24],
 ['数据开发','解释每一条差异','采购单写了四箱，仓库只收到三箱。补收之后，财务为什么还有一张票要复核？','按订单行归并收货记录，再逐行查数量和币种。补收一箱，只消掉这一行的差异。','匹配规则、逐行差异表、复核队列','#project?name=gfd','试用三单核对',22],
 ['外语与技术写作','让海外客户确认同一件事','客户写的 35 厘米，是指袋身，还是连封口一起量的总长？','把宽、袋身、翻边和展开总长放到一张图，英文和法文回信共用同一组数字。','尺寸对照图、外语回信草稿、待确认项',caseUrl('gw-04'),'切换确认信语言',4],
 ['软件集成','在接口接入前复现错误','扫码枪显示货号正确，软件却不换行。两端原始字符差在哪里？','保留输入原串，逐字节核对编码与尾符。模拟通过后再接客户提供的测试环境。','样码、测试记录、失败样例与接口约定',caseUrl('gw-33'),'查一个缺失字节',33],
 ['测试与培训','把验收交给下一位使用者','六件器材全数运回，怎样证明每一件都是原来那一件？','把正常、同数换件、纠正三组输入交给经办人独立复做。遇到卡点，回到操作页修正。','练习样本、核对表、操作说明和复测记录',caseUrl('gw-26'),'逐件核对回箱清单',26]
]
function roleSheet(i){
 const [role,title,question,action,output,href,cta,n]=people[i],c=projects[n-1]
 const pic=i===0?'field':i===4?'gfd':c.id,caption=i===0?'企业走访管理系统':i===4?'GFD 采购三单核对':piece(c).title
 return `<div class="skill-copy"><span>${role}</span><h3>${title}</h3><p>${question}</p><p>${action}</p><dl><dt>能交给你的文件</dt><dd>${output}</dd></dl><div class="link-group"><a class="btn accent thin" href="${href}">${cta}</a><button class="inline" data-save-role="${i}">保存分工说明</button></div></div>
 <figure><a href="${href}"><img class="${pic===c.id?'':'own-record'}" loading="lazy" src="./assets/showroom/${pic}.webp" alt="${caption} · 国文样例" width="900" height="540"></a><figcaption>相关作品　/　<a class="inline" href="${href}">${caption}</a></figcaption></figure>`
}
export function personnel(){
 return `<section class="wrap skill-gallery" id="people"><div class="block-heading"><h2>项目里，谁负责哪件事？</h2><p>选一项分工，看负责的人会问什么、怎样做、交给你什么。试点前，双方再确定经办人和复核人。</p></div>
 <div class="skill-list" role="group" aria-label="查看岗位工作样本">${people.map(([t],i)=>`<button data-skill="${i}" type="button" aria-pressed="${!i}">${t}</button>`).join('')}</div><div class="skill-pane" aria-live="polite">${roleSheet(0)}</div></section>`
}
export function bindPeople(){
 const el=$('.skill-gallery')
 if(!el)return
 el.onclick=e=>{
  const b=e.target.closest('[data-skill]'),save=e.target.closest('[data-save-role]')
  if(b){
   $$('[data-skill]',el).forEach(x=>x.setAttribute('aria-pressed',String(b===x)))
   $('.skill-pane',el).innerHTML=roleSheet(+b.dataset.skill)
  }
  if(save){
   const [role,title,question,action,output]=people[+save.dataset.saveRole]
   saveText('国文-'+role+'-分工讨论.txt',['国文信息科技 / '+role,title,question,action,'预期交接　'+output,'','国文经办　＿＿','甲方负责人　＿＿','复核人　＿＿','复测样本　＿＿','不允许自动执行　＿＿','未通过时　＿＿','交付件版本　＿＿','以上为分工讨论稿，服务范围以双方确认为准。'].join('\n'))
  }
 }
}
