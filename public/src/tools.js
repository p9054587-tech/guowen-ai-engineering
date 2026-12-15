import {$,$$,esc,label,icon,opt,saveText,csvValue} from './common.js'
import {presets,bindPresets} from './experiments.js'
import {lab} from './gfd-tools.js'
import {mergeRecord,seen} from './visit-core.js'
import {cta} from './home.js'
const workflowNames={inquiry:'外贸询盘报价',change:'装修增减项',short:'工单缺料',recon:'双表金额核对',docs:'外贸三单核对',buy:'整包采购比价',card:'林业小班制卡',due:'到期提醒',booking:'排班冲突',sizes:'鞋厂款色码拆行',threeway:'采购三单匹配'}
const useCases={inquiry:[4,'英文询盘转制袋工单'],short:[22,'物料差异'],docs:[26,'货运清单核销'],recon:[31,'到门费用核算'],sizes:[2,'清单拆分与查重'],threeway:[18,'PCBA 增项复核'],due:[12,'海运报价有效期'],buy:[30,'附加费比较'],change:[11,'图纸版本变更'],booking:[34,'通道占用冲突'],card:[7,'环境报告联校']}
const fallback='inquiry'
export const toolNames=workflowNames
export {csvValue}
const toCsv=r=>[r.cols,...r.rows].map(row=>row.map(csvValue).join(',')).join('\r\n')
function resultTable(r){
 return `<div class="table-scroll" tabindex="0" role="region" aria-label="试算结果，可横向滚动"><table role="table" class="tbl ${r.cols.length<=2?'compact':''}"><thead role="rowgroup"><tr role="row">${r.cols.map(c=>'<th role="columnheader" scope="col">'+esc(c)+'</th>').join('')}</tr></thead><tbody role="rowgroup">${r.rows.map(row=>'<tr role="row">'+row.map((s,j)=>'<td role="cell" data-title="'+esc(r.cols[j])+'">'+esc(s)+'</td>').join('')+'</tr>').join('')}</tbody></table></div>`
}
function tools(id){
 const model=lab[id],names=Object.keys(lab)
 return `<section class="wrap product-page">
 <div class="page-head"><div>${label('GUOWEN LABS','自研工具')}<h1>自研工具演示</h1></div><p>国文 GFD 工具箱提供 11 个计算模块。试着换个样本，或自行改数核对。这里使用浏览器内的计算规则，未连接客户系统。</p></div>
 <div class="product-nav"><a aria-current="page" href="#demo">业务工具</a><a href="#cases?type=own">自研项目与验证</a><a href="#cases">企业原型</a><a href="#demo?tool=field">走访工作台</a><a href="#films">短片库</a></div>
 <div class="tools-layout"><nav aria-label="选择业务工具" class="tool-index">${names.map(k=>`<a href="#demo?tool=${k}"${k===id?' aria-current="page"':''}>${workflowNames[k]}</a>`).join('')}</nav>
 <div class="tools-main">
 <label class="mobile-tool">选择工具<select id="switch-tool">${names.map(k=>opt(k,workflowNames[k],id)).join('')}</select></label>
 <h2>${model.name}</h2><p>${esc(model.desc)}</p>
 ${presets(id)}<form class="tool-form">
  ${model.inputs.map(([name,t],i)=>`<label>${esc(name)}${String(t).includes('\n')||String(t).length>40?`<textarea name="i${i}" rows="${Math.max(3,Math.min(7,String(t).split('\n').length+1))}" spellcheck="false" maxlength="12000" required>${esc(t)}</textarea>`:`<input name="i${i}" value="${esc(t)}" maxlength="120" required>`}</label>`).join('')}
  <div class="link-group"><button class="btn accent" type="submit">运行试算</button><button class="btn ghost" type="reset">${icon('reset',16)}重置样本</button></div>
 </form>
 <div class="tool-response" aria-live="polite"></div><p class="mini">仅使用脱敏或虚构数据。表格首行为字段名，列之间用英文逗号分隔。结果保留人工复核。</p>
 <a class="inline" href="#cases?case=gw-${String(useCases[id][0]).padStart(2,'0')}">相关模拟 · ${useCases[id][1]}</a>
 </div></div></section>${cta()}`
}
function bindTools(id){
 const form=$('.tool-form'),out=$('.tool-response'),model=lab[id]
 $('#switch-tool').onchange=e=>location.hash='demo?tool='+e.target.value
 function run(){
  try{
   const args=Array.from(new FormData(form).values(),v=>v.trim())
   if(args.some(s=>!s))throw Error('不能缺少输入内容。')
   if(args.some(s=>s.split(/\r?\n/).length>150))throw Error('演示支持每份材料最多 150 行，请先截取样本。')
   const r=model.run(args)
   if(/NaN|Infinity/.test(r.summary)||r.rows.some(row=>row.some(n=>typeof n==='number'&&!Number.isFinite(n))))throw Error('数据超出范围，请核对原始资料。')
   out.innerHTML=`<div class="toolbar"><h3>${esc(r.summary)}</h3><button class="btn thin ghost" data-csv>${icon('save',16)}导出结果</button></div>${r.rows.length?resultTable(r):'<p>未发现冲突，无待处理记录。</p>'}`
   $('[data-csv]',out).onclick=()=>saveText(model.name+'-演示结果.csv',toCsv(r),'text/csv')
  }catch(err){out.innerHTML=`<p class="form-error" role="alert">${esc(err.message)}</p>`}
 }
 bindPresets(id,form,run)
 form.oninput=()=>{out.innerHTML='<p class="stale">资料已修改，请重新运行试算。</p>'}
 form.onsubmit=e=>{e.preventDefault();run();out.scrollIntoView({block:'nearest'})}
 form.onreset=()=>requestAnimationFrame(run)
 run()
}
const sampleData=()=>[
 {id:'demo-01',name:'样例工厂 A',status:'待跟进',priority:'S',logs:[{id:'v1',visited:true,note:'已取得一份脱敏模板，待复核字段。',at:1}],updatedAt:1},
 {id:'demo-02',name:'样例货代 B',status:'待拜访',priority:'A',logs:[],updatedAt:0},
 {id:'demo-03',name:'样例门店 C',status:'已拜访',priority:'B',logs:[{id:'v3',visited:true,note:'讨论排班与跨店服务。',at:2}],updatedAt:2}
]
function field(){
 return `<div class="wrap product-page">
 <div class="trail"><a href="#cases?type=own">自研项目</a><span>企业走访</span></div>
 <div class="page-head"><div>${label('GUOWEN FIELD','自研项目')}<h1>企业走访工作台</h1></div><p>原走访 CRM 的记录合并与到访去重演示。三家机构均为虚构，记录只留在当前页面。</p></div>
 <div class="visit"><div class="visit-list"><h2>走访名录</h2><div id="records"></div><p class="visit-count" role="status"></p></div>
 <div class="visit-editor"><h2 id="client-name"></h2><form id="visit-form"><label>当前状态<select name="status">${['待拜访','已拜访','待跟进','洽谈中','已成交','暂缓'].map(t=>opt(t,t)).join('')}</select></label>
 <label class="check-row"><input type="checkbox" name="visited">本次有到访记录</label><label>走访摘要<textarea name="note" rows="3" required maxlength="180" placeholder="填写模拟记录，勿录入真实联系方式"></textarea></label>
 <div class="link-group"><button class="btn accent" type="submit">保存演示记录</button><button class="btn ghost" type="button" data-vreset>恢复样本</button></div></form>
 <div id="visit-note" role="status"></div><div id="visit-log"></div></div></div>
 <div class="toolbar post-visit"><a href="#demo" class="inline">浏览国文 GFD 工具箱</a><button class="btn ghost thin" data-savevisit>${icon('save',17)}下载演示记录</button></div></div>${cta()}`
}
function bindField(){
 let records=sampleData(),active=0
 const form=$('#visit-form')
 function render(){
  const r=records[active]
  $('#records').innerHTML=records.map((c,i)=>`<button data-id="${i}" aria-pressed="${active===i}"><span>${c.name}</span><small>${c.status}</small></button>`).join('')
  $('.visit-count').textContent=`已到访 ${records.filter(seen).length} 家　/　待跟进 ${records.filter(x=>x.status==='待跟进').length} 家`
  $('#client-name').textContent=r.name
  form.reset();form.elements.status.value=r.status
  $('#visit-log').innerHTML=r.logs.length?r.logs.map(l=>`<div><b>${l.visited?'到访':'联络'}</b><p>${esc(l.note)}</p></div>`).join(''):'<p>尚无走访记录</p>'
 }
 $('#records').onclick=e=>{const el=e.target.closest('button');if(el){active=+el.dataset.id;render();$('#visit-note').textContent=''}}
 form.onsubmit=e=>{
  e.preventDefault()
  const fd=new FormData(form),s=fd.get('status'),yes=fd.has('visited'),text=fd.get('note').trim(),old=records[active],t=Date.now()
  if(!text||(s==='已拜访'&&!yes&&!seen(old))){$('#visit-note').textContent=!text?'请填写走访摘要。':'标记为已拜访前，请确认到访记录。';return}
  const next={...old,updatedAt:t,status:yes&&s==='待拜访'?'已拜访':s,logs:[{id:crypto.randomUUID(),at:t,note:text,visited:yes}]}
  records[active]=mergeRecord(old,next)||old
  render();$('#visit-note').textContent='本次记录已合并，在当前页面有效。'
 }
 $('[data-vreset]').onclick=()=>{records=sampleData();active=0;render();$('#visit-note').textContent='演示记录已重置。'}
 $('[data-savevisit]').onclick=()=>saveText('走访CRM-虚构样本.json',JSON.stringify({demo:true,records},null,2),'application/json')
 render()
}
export function toolPage(p){
 const key=p.get('tool')
 if(!key)return {title:'自研工具目录',html:`<div class="wrap section tool-catalog"><div class="page-head"><div>${label('GUOWEN LABS','国文自研')}<h1>业务工具目录</h1></div><p>挑选与你有关的工作，打开对应工具。所有演示均使用虚构样本，数据在当前浏览器处理。</p></div>
 <div class="tool-links"><a href="#demo?tool=field"><h2>走访工作台</h2><p>企业归档、拜访合并与回访记录。</p></a>
 ${Object.entries(lab).map(([k,t])=>`<a href="#demo?tool=${k}"><h2>${workflowNames[k]}</h2><p>${esc(t.desc.split('。')[0])}。</p></a>`).join('')}</div></div>${cta()}`}
 if(key==='field')return {title:'企业走访工作台',html:field(),bind:bindField}
 const id=Object.hasOwn(lab,key)?key:fallback
 return {title:lab[id].name+' · 产品演示',html:tools(id),bind:()=>bindTools(id)}
}
