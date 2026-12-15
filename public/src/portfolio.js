import {$,$$,label,icon,esc,saveText,csvValue} from './common.js'
import {ownProjects} from '../data/studies.js'
import {lab} from './gfd-tools.js'
import {mergeRecord,seen} from './visit-core.js'
import {changedSample} from './experiments.js'

const features={
 field:{name:'企业走访管理系统',subtitle:'从第一次接洽，到下一位同事接手。',problem:'销售跑了三家企业，又回访了其中一家。经理关心接触了几家，接班的同事需要看到每一次沟通。把两件事混在一列，就会丢掉记录或重复计数。',logic:'国文走访 CRM 按企业归档，另存每一次到访和联络。合并时用日志编号去重，企业当前状态取自更新较晚的记录。',impact:'负责人看企业覆盖，经办人看每次沟通。人员交接时可以沿时间线读到下一步。',test:'选择货代 B，记录两次到访，再重复导入一次。观察企业数和日志数的区别。',main:'继续试用完整记录表',link:'#demo?tool=field',service:'crm',deliver:'一份企业档案、多条走访记录、后续待办和去重后的导出文件。'},
 gfd:{name:'GFD 业务工具箱',subtitle:'让业务员看清每一行单据的差异。',problem:'一张采购单分两次到货，财务收到的发票却按整单开具。采购查数量，仓库看收货行，财务看金额，三方需要对照同一个订单行。',logic:'GFD 的三单匹配模块先汇总分批入库，再对照采购和发票的单位、币种、数量和金额。异常按行标出，保留原始业务编号。',impact:'采购可以区分少收一箱和发票币种不符，分别向仓库和供应商核实。即使全部相符，也要交给财务确认。',test:'切换到补收和换票后的单据。检查三行结果，看看哪些差异被解决。',main:'修改明细并核对',link:'#demo?tool=threeway',service:'purchase',deliver:'逐行核对结果、差异原因和可导出的复核表。工具箱还包含缺料、排班等十项工具。'}
}
const dataOf=id=>ownProjects.find(c=>c.id===id)
const idBrand=(id)=>`<div class="mock-appbar"><span><img src="./assets/brand/symbol.svg" alt="">${id==='field'?'国文走访':'国文 GFD'}</span><span>${id==='field'?'客户档案':'采购协同'}<i></i>虚构样本</span></div>`
const dummy=['工厂 A','货代 B','门店 C']
function freshVisits(){return dummy.map((name,i)=>({name,updatedAt:0,status:i===1?'待拜访':i===2?'已拜访':'待跟进',logs:i===1?[]:[{id:'X'+i,at:0,visited:true,note:i?'确认门店排班时段':'确认物料表版本'}]}))}
function ledgerView(){
 return `<div class="inside ledger-app" data-product-ui="field">${idBrand('field')}
  <div class="ledger-main">
   <div class="account-pane"><header><b>企业名录</b><span data-org-count></span></header><div data-org-tabs></div></div>
   <div class="visit-pane"><div data-visit-output aria-live="polite"></div>
    <div class="sim-controls"><button type="button" data-visit-add>首次拜访 B</button><button type="button" data-visit-repeat disabled>重复导入</button><button type="button" data-visit-clean>重置</button></div>
   </div>
  </div>
 </div>`
}
function bindLedger(){
 let rows,active,last
 const root=$('.ledger-app'),add=$('[data-visit-add]'),repeat=$('[data-visit-repeat]')
 function show(msg=''){
  const r=rows[active],n=r.logs.length,total=rows.filter(seen).length
  $('[data-org-count]').textContent=total+' 家到访'
  $('[data-org-tabs]').innerHTML=rows.map(({name,status,logs},i)=>`<button data-org="${i}" aria-pressed="${active===i}"><span class="acct-char">${'ABC'[i]}</span><span><b>${name}</b><small>${status}</small></span></button>`).join('')
  $('[data-visit-output]').innerHTML=`<div class="log-title"><div><span>客户档案</span><h3>${r.name}</h3></div><div><strong>${n}</strong> 次到访</div></div>
  <div class="ledger-line">沟通记录<span>按新到旧</span></div>
  <ol class="ledger-list">${n?r.logs.slice(0,2).map(l=>`<li><b>${esc(l.note)}</b><small>记录 ${l.id}　·　${l.visited?'到访':'联络'}</small></li>`).join(''):'<li><b>尚未到访</b><small>预约后记录第一次拜访</small></li>'}</ol>
  <p class="log-message">${msg||['下一步　约工程师复核替代料','下一步　确认联络安排','下一步　发送排班样本'][active]}</p>`
  add.textContent=(n?'再次拜访 ':'首次拜访 ')+'ABC'[active]
  repeat.disabled=!last[active]
  $$('[data-org]',root).forEach(b=>b.onclick=()=>{active=+b.dataset.org;show();$('[data-org="'+active+'"]').focus({preventScroll:true})})
 }
 function reset(){rows=freshVisits();active=1;last=[];show()}
 add.onclick=()=>{
  const r=rows[active],n=r.logs.length+1
  const l={id:'ABC'[active]+'-'+n,at:n,visited:true,note:n===1?'首次接洽，确认箱单格式':n===2?'回访，确认样本范围':'第 '+(n-1)+' 次回访，核对进度'}
  const next={...r,updatedAt:n,status:'待跟进',logs:[l]}
  last[active]=next;rows[active]=mergeRecord(r,next)||r
  show(n===1?'新增一家到访企业，等待跟进。':'新增一条日志，到访企业数不变。')
 }
 repeat.onclick=()=>{if(!last[active])return;rows[active]=mergeRecord(rows[active],last[active])||rows[active];show('相同编号已记录，无需重复添加。')}
 $('[data-visit-clean]').onclick=reset
 $('[data-visit-sheet]').onclick=()=>saveText('国文信息科技-走访去重样本.json',JSON.stringify({demo:true,records:rows},null,2),'application/json')
 reset()
}
function auditView(){
 return `<div class="inside audit-app" data-product-ui="gfd">${idBrand('gfd')}
  <div class="audit-area">
   <header><h3>采购三单核对</h3><span data-await></span></header>
   <div class="order-steps">${['原始单据','补收 1 箱','再换新发票'].map((n,i)=>`<button type="button" data-order-step="${i}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
   <div data-order-output aria-live="polite"></div>
  </div>
 </div>`
}
function bindAudit(){
 let report
 function change(i){
  const model=lab.threeway,values=i?changedSample('threeway',i-1):model.inputs.map(([,s])=>s)
  report=model.run(values)
  const count=report.rows.filter(row=>row[5]!=='相符').length
  $('[data-await]').textContent=count+' 行待核'
  $$('[data-order-step]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.orderStep===i)))
  $('[data-order-output]').innerHTML=`<div class="audit-legend"><span>订单行</span><span>订购</span><span>实收</span><span>票面</span><span>核对结果</span></div>
  ${report.rows.map(([id,line,q,r,inv,a],j)=>`<div class="audit-row"><b>${id} · ${line}</b><span>${q}</span><span>${r}</span><span>${inv}</span><em class="${a==='相符'?'passed':''}">${a}</em></div>`).join('')}
  <p class="audit-explain">${icon(i===2?'check':'scan',20)}${['P100 第二行少收 1 箱。P101 以人民币采购，发票为美元。','已补收第 4 箱。P101 仍需要核准发票币种。','假设供应商已开具正确发票。转财务复核，未执行付款。'][i]}</p>`
 }
 $$('[data-order-step]').forEach(b=>b.onclick=()=>change(+b.dataset.orderStep))
 $('[data-order-sheet]').onclick=()=>saveText('国文信息科技-三单核对样本.csv',[report.cols,...report.rows].map(a=>a.map(csvValue).join(',')).join('\r\n'),'text/csv')
 change(0)
}
export function portfolioCard(id){
 const x=features[id]
 return `<a class="feature-image" href="#project?name=${id}"><img src="./assets/brand/${id}.webp" alt="${x.name} · 虚构数据演示"></a>
 <div>${label(id==='field'?'GUOWEN FIELD':'GUOWEN GFD','国文自研')}
 <h2>${x.name}</h2><p>${x.subtitle}${x.impact}</p>
 <div class="link-group"><a class="btn accent" href="#project?name=${id}">查看项目</a><a class="inline" href="${x.link}">操作原型</a></div></div>`
}
export function product(p){
 const id=p.get('name')==='gfd'?'gfd':'field',x=features[id],source=dataOf(id),field=id==='field'
 return {title:x.name,html:`<article class="project-story">
 <div class="wrap trail"><a href="#cases?type=own">国文自研项目</a><span>${x.name}</span></div>
 <div class="wrap feature-lead">${label(field?'GUOWEN FIELD':'GUOWEN GFD','内部自研')}<h1>${x.name}</h1><p class="lead">${x.subtitle}</p></div>
 <div class="product-scene"><div class="wrap"><div class="feature-use"><div><h2>${field?'两次回访，算几家企业？':'分批到货，怎么核对整张发票？'}</h2><p>${x.test}</p></div><span>演示数据均为虚构，仅在本页处理</span></div>
 ${field?ledgerView():auditView()}
 <div class="toolbar"><a class="btn dark" href="${x.link}">${x.main}</a><button type="button" class="inline save-sample" ${field?'data-visit-sheet':'data-order-sheet'}>${icon('save',17)}保存${field?'合并记录':'核对表'}</button></div>
 </div></div>
 <div class="wrap section project-depth"><div>${label('PROJECT NOTES','项目说明')}<h2>${field?'企业只计一次，<br>过程完整保留。':'把发现差异和<br>确认付款分开。'}</h2>
 <a class="inline" href="#services?job=${x.service}">了解对应的服务范围</a></div>
 <dl>${[['业务问题',x.problem],['工作原理',x.logic],['谁会用到',x.impact],['可交付内容',x.deliver],['如何验证',source.check],['使用边界',source.limits]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>
 <div class="wrap section paired-next"><a class="btn accent" href="#diagnosis?job=${x.service}">讨论类似需求</a><a class="inline" href="#project?name=${field?'gfd':'field'}">另一个自研项目 · ${features[field?'gfd':'field'].name}</a></div>
 </article>`,bind:field?bindLedger:bindAudit}
}
