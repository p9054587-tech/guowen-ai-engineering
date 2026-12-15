import {esc,icon,saveText,$,$$,opt} from '../common.js'
import {plate} from '../figures.js'
import {exampleCSV,readRows,exampleRows,runBatch,packRows,resultsCSV,freshRow,headings} from './logic.js'
import {updateField,fieldChanges,compareNotes,comparisonCSV,exercise} from './compare.js'
import {readExcel} from './excel.js'
import {manifest,tableCSV,toFile,sheetHTML} from './schedules.js'

const htmlButtons=(list)=>list.map(([key,text,graphic,cls])=>`<button data-do="${key}" class="${cls||''}">${graphic?icon(graphic,17):''}${text}</button>`).join('')
const number=n=>String(n).padStart(2,'0')
const pairs=rows=>`<dl>${rows.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`
const flag=r=>`<span class="status st${r.stage}">${r.stage}</span>`
const step=(n)=>'<span class="step">'+number(n)+'</span>'
const formField=(f,v)=>{
 const key='data-field="'+esc(f.key)+'"',value=esc(v)
 const field=f.type==='select'?`<select ${key}>${opt('','请选择',v)}${f.options.map(x=>opt(x,x,v)).join('')}</select>`:
  f.type==='textarea'?`<textarea rows="4" spellcheck="false" ${key} maxlength="${f.max}">${value}</textarea>`:
  f.type==='number'?`<input type="number" ${key} min="${f.min}" max="${f.max}" step="${f.step}" inputmode="${f.min<0?'text':f.step<1?'decimal':'numeric'}" value="${value}">`:
  `<input type="text" spellcheck="false" ${key} value="${value}" maxlength="${f.max}">`
 return `<label class="${f.type==='textarea'||f.label.length>10||f.options?.some(x=>x.length>12)?'long':''}"><span>${esc(f.label)}${f.unit?' <small>('+esc(f.unit)+')</small>':''}</span>${field}</label>`
}
export function start(c,spec,book){
 const m=c.m,root=$('#app')
 let rows=exampleRows(m,spec),chosen=0,scope='all',tab='records',run,importRows=null,history=null,source='虚构示例',edited=false,toast,attempt=0,checkedOnly=false
 const tools=[['sample','下载样表','sheet'],['import','导入','plus'],['save','保存进度','save'],['export','导出结果','book','primary']]
 const dataName=c.id+'-'+m.title
 root.innerHTML=`<header class="stripe"><div class="limit">
   <img class="wordmark" src="${document.getElementById('identity').content}" alt="国文信息科技">
   <div><span>${c.id.toUpperCase()}</span><b>${c.industry}</b></div>
   <button data-do="help">${icon('book',16)}操作说明</button>
  </div></header>
  <main class="limit">
   <div class="top"><div><h1>${m.title}</h1><p class="sub">国文自主开发<span> / </span>${c.brand}业务研究<span> / </span><b data-source></b></p></div>
    <div class="actions">${htmlButtons(tools)}</div>
   </div>
   <div class="switch-row">
     <nav>${[['records','逐条复核'],['summary','批量汇总'],['handover','交接明细']].map(([k,v])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${v}</button>`).join('')}</nav>
     <div class="counts" aria-live="polite"></div>
   </div>
   <div class="work" id="records">
    <aside class="queue"><div class="queue-top"><h2>任务列表</h2><button data-do="add" class="text">${icon('plus',15)}新增</button></div>
     <div class="pick"><select id="scope" aria-label="按状态筛选">${[['all','全部记录'],['fix','待修正与退回'],['wait','待复核'],['done','已核对']].map(([k,v])=>opt(k,v,'all')).join('')}</select>
     <input id="search" type="search" placeholder="查编号、字段或备注" aria-label="在任务中查找" maxlength="50"></div>
     <div class="queue-list"></div><div class="phone-pick"><select aria-label="当前记录" id="selector"></select></div>
     <button class="text recovery" data-do="examples">${icon('reset',15)}恢复示例</button>
    </aside>
    <section class="stage" tabindex="-1"><div class="line-title"><h2 data-line></h2>
     <div class="actions small-actions">${htmlButtons([['duplicate','复制本条','copy'],['remove','移除','','text']])}</div></div>
     <div class="data-form"></div><div class="row-edits"></div>
     <div class="instruments"><div class="instrument-heading"><h3>${spec.board}</h3><button class="text" data-do="enlarge">${icon('zoom',16)}放大</button></div>
      <div class="drawing"></div></div>
    </section>
    <section class="inspector" tabindex="-1"><div class="line-title"><h2>${c.output}</h2><div data-stage></div></div>
     <div class="results" aria-live="polite"></div>
     <label class="note">复核备注<textarea rows="2" maxlength="200" placeholder="记录核对依据或退回原因" id="note"></textarea></label>
     <div class="decisions">${htmlButtons([['return','退回补充'],['review','标记已核对','check','primary']])}</div>
     <div class="next-line">${htmlButtons([['slip','下载本单','save','text'],['next','下一条','','text']])}</div>
    </section>
   </div>
   <section id="summary" hidden tabindex="-1"></section>
   <section id="handover" hidden tabindex="-1"></section>
   <div class="local"><p>${icon('scan',17)}<span>数据只在此页处理。离开前请保存进度，稍后可重新导入继续。<br>${esc(c.review)}</span></p>
   <div class="actions">${htmlButtons([['undo','撤回上一步','reset','text'],['guide','查看核对规则','','text']])}</div></div>
   <div class="phone-trail">${htmlButtons([['go-list','任务'],['go-input','输入'],['go-out','结果'],['next','下一条','','primary']])}</div>
  </main>
  <div role="status" id="toast" hidden></div>
  <dialog id="tools" aria-labelledby="dialog-title"><article>
   <div class="line-title"><h2 id="dialog-title"></h2><button aria-label="关闭" data-do="close">${icon('close',21)}</button></div>
   <div class="body"></div><div class="alerts" role="status"></div></article></dialog>`
 const dlg=$('#tools')
 // An embedded practice preview is a regular page. Its parent owns the active dialog.
 let previewPage=location.hash==='#practice'&&window.parent!==window
 dlg.addEventListener('close',()=>{
   if(previewPage){previewPage=false;document.body.classList.remove('preview-page')}
 })
 document.addEventListener('keydown',e=>{if(previewPage&&e.key==='Escape'){dlg.close();e.preventDefault()}})
 const notify=(message)=>{
   clearTimeout(toast)
   const t=$('#toast');t.textContent=message;t.hidden=false
   toast=setTimeout(()=>t.hidden=true,3700)
 }
 const text=(sel,val)=>{$(sel).textContent=val}
 const flash=(title,content)=>{
   text('#dialog-title',title);text('.alerts','')
   $('.body',dlg).innerHTML=content
   if(!dlg.open){
    if(previewPage){document.body.classList.add('preview-page');dlg.setAttribute('open','')}
    else dlg.showModal()
   }
   dlg.scrollTop=0
 }
 const setScope=(v='all')=>{scope=v;$('#scope').value=v;$('#search').value=''}
 const rowsInScope=()=>{
  const query=$('#search').value.trim().toLowerCase()
  return run.all.filter(r=>(scope==='all'||(scope==='wait'&&r.stage==='待复核')||(scope==='done'&&r.stage==='已核对')||(scope==='fix'&&(!r.good||r.action==='return')))&&(!query||[number(r.id),r.focus,r.note,...Object.values(r.values),...r.problems].join(' ').toLowerCase().includes(query)))
 }
 function drawList(){
  const visible=rowsInScope(),box=$('.queue-list'),y=box.scrollTop
  box.innerHTML=visible.map(x=>`<button data-row="${x.id-1}" aria-pressed="${x.id===chosen+1}"><span>${step(x.id)}${flag(x)}</span><b>${esc(x.focus)}</b></button>`).join('')||'<p class="quiet">没有符合条件的任务。</p>'
  box.scrollTop=y
  $('#selector').innerHTML=(visible.some(x=>x.id===chosen+1)?'':opt('','无匹配任务',''))+visible.map(x=>opt(x.id-1,'#'+number(x.id)+'　'+x.stage+'　'+x.focus,chosen)).join('')
  $('#selector').disabled=!visible.length
 }
 const jump=el=>{el.focus({preventScroll:true});el.scrollIntoView({block:'start'})}
 function render(rebuild=true){
  run=runBatch(m,spec,rows)
  run.all.forEach((x,i)=>{if(rows[i].action!==x.action)rows[i].action=x.action})
  const x=run.all[chosen]
  if(!x)throw Error('条目不存在')
  const e=$('.queue-list')
  text('[data-source]',source+(edited?'，已编辑':''))
  $('.counts').innerHTML=`<span>共 <b>${rows.length}</b> 条</span><span>待处理 <b>${run.blocked}</b></span><span>已核对 <b>${run.checked}</b></span>`
  drawList()
  if(rebuild){
   $('.data-form').innerHTML=m.fields.map(f=>formField(f,x.values[f.key])).join('')
   $('#note').value=x.note
   const current=$('[data-row][aria-pressed=true]')
   if(current){if(current.offsetTop+current.offsetHeight>e.scrollTop+e.clientHeight||current.offsetTop<e.scrollTop)e.scrollTop=current.offsetTop}
  }
  $('[data-line]').innerHTML=step(x.id)+'原始记录'
  $('[data-stage]').innerHTML=flag(x)
  $('.drawing').innerHTML=plate(c,x.r)
  const amendments=fieldChanges(m,x)
  $('.row-edits').innerHTML=amendments.length||x.reason?`<button data-do="changes" class="text">${icon('sheet',16)}${amendments.length?'查看 '+amendments.length+' 项改动':'查看退回说明'}</button>`:''
  const msg=x.problems.length?x.problems:x.action==='return'?['此条已退回。核实资料后，点击“重新列入”再复核。']:[x.action==='review'?'已在本页标记核对，未发出任何指令。':'已通过规则检查，请核对原件。']
  $('.results').innerHTML=`<div class="verdict ${x.good&&x.action!=='return'?'ready':''}">${msg.map(t=>`<p>${esc(t)}</p>`).join('')}</div>
   ${pairs(x.r.rows)}
   <div class="copy"><h3>${x.good&&x.action!=='return'?'交接内容':'补充说明'}</h3><p>${esc(x.action==='return'?'已移出汇总。补充资料并再次核对后可加入。':!x.good&&x.r.ok?x.problems.join(' '):x.r.draft)}</p></div>`
  $('[data-do=review]').disabled=!x.good||!!x.action
  text('[data-do=return]',x.action==='return'?'重新列入':'退回补充')
  $('[data-do=undo]').disabled=!history
  $('[data-do=remove]').disabled=rows.length===1
  for(const b of $$('[data-do=next]'))b.disabled=rows.length===1
  if(tab==='summary')drawSummary()
  if(tab==='handover')showHandover()
 }
 const drawSummary=()=>{
  $('#summary').innerHTML=`<div class="rollup"><div><h2>${spec.board}</h2><p>${spec.note}</p>
   <p>共 ${rows.length} 条。汇总包含 ${run.ready.length} 条通过规则且未退回的记录，其中 ${run.checked} 条已核对。${run.blocked} 条未计入。</p></div>
   <div>${run.ready.length?pairs(run.totals):'<p>暂无可汇总的数据，请先处理待修正项。</p>'}</div></div>
  <div class="roll-head"><h3>逐条查看</h3><button class="text" data-do="export">${icon('save',17)}导出复核结果</button></div>
  <div class="matrix">${run.all.map(x=>`<button data-row="${x.id-1}">${step(x.id)}${flag(x)}<span>${esc(x.focus)}</span><small>${esc(x.problems.join('。')||x.note||x.r.draft)}</small><b>查看</b></button>`).join('')}</div>`
 }
 function showHandover(){
   const doc=manifest(c,run,checkedOnly)
   $('#handover').innerHTML=`<div class="hd-row"><div><h2>${esc(doc.name)}</h2><p>${esc(doc.help)}</p></div>
    <div class="actions"><button data-do="detail-csv" ${!doc.rows.length?'disabled':''}>${icon('sheet',17)}明细 CSV</button>
    <button class="primary" data-do="document" ${!doc.rows.length?'disabled':''}>${icon('save',17)}下载打印版</button></div></div>
    <div class="hd-row hd-filter"><label><input type="checkbox" id="confirmed" ${checkedOnly?'checked':''}>只列已核对</label>
    <p role="status">列入 ${doc.selected.length} / ${rows.length} 条，生成 ${doc.rows.length} 行明细</p></div>
    ${doc.rows.length?sheetHTML(doc):'<p class="quiet">暂无符合条件的记录。可在逐条复核中核对原件，补正或标记记录。</p>'}
    ${doc.excluded.length?'<details><summary>查看 '+doc.excluded.length+' 条未列入的记录</summary><div class="matrix">'+doc.excluded.map(x=>`<button data-row="${x.id-1}">${step(x.id)}${flag(x)}<span>${esc(x.focus)}</span><small>${esc(x.problems.join('。')||x.note||'等待人工核对')}</small><b>查看</b></button>`).join('')+'</div></details>':''}
    <p class="filehint">明细 CSV 只含列入的记录。打印版另附人工备注和未列入原因，可用浏览器打开、打印或存为 PDF。</p>`
   $('#confirmed').onchange=e=>{checkedOnly=e.target.checked;showHandover();$('#confirmed').focus({preventScroll:true})}
 }
 function changeTab(v){
  tab=v
  $('#summary').hidden=v!=='summary'
  $('#records').hidden=v!=='records'
  $('#handover').hidden=v!=='handover'
  $('.phone-trail').hidden=v!=='records'
  for(const b of $$('[data-tab]'))b.setAttribute('aria-pressed',b.dataset.tab===v)
  if(tab==='summary')drawSummary()
  if(tab==='handover')showHandover()
 }
 const checkpoint=()=>{history={rows:JSON.parse(JSON.stringify(rows)),chosen,source,edited};edited=true}
 const activate=(n,move=true)=>{
  if(!Number.isInteger(n)||!rows[n])return
  chosen=n;changeTab('records');render()
  if(move){
   if(matchMedia('(max-width: 860px)').matches)jump($('.stage'))
   else if($('.stage').getBoundingClientRect().top<0)jump($('.stage'))
  }
 }
 const clearHistory=()=>{checkpoint();chosen=0;setScope();changeTab('records')}
 function review(action){
   if(action==='review'&&(!run.all[chosen].good||rows[chosen].action))return
   checkpoint()
   if(action==='return'){
    const item=run.all[chosen]
    rows[chosen].reason=[...item.problems,item.note.trim()].filter(Boolean).join('。').slice(0,1200)||'人工退回，未附说明'
   }
   rows[chosen].action=action
   render(false);notify(action==='review'?'已标记核对，可从批量汇总导出。':action==='return'?'已退回，暂不计入汇总。':'已重新列入，需再次核对。')
 }
 const downloadExcel=()=>{
   const a=document.createElement('a')
   a.href='data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,'+book
   a.download=dataName+'-导入样表.xlsx';document.body.append(a);a.click();a.remove()
 }
 const blank=()=>freshRow(Object.fromEntries(m.fields.map(x=>[x.key,''])))
 async function prepare(file){
  const ticket=++attempt
  importRows=null
  const here=$('[data-preview]')
  here.replaceChildren()
  if(!file){text('.alerts','');return}
  text('.alerts','正在检查文件…')
  try{
   if(file.size>2000000)throw Error('请把文件拆到 2 MB 以内。')
   if(!/\.(xlsx|csv|json)$/i.test(file.name))throw Error('请选择 .xlsx、UTF-8 CSV 或保存的 JSON。')
   const s=/\.xlsx$/i.test(file.name)?await readExcel(c,file):readRows(c,await file.text())
   if(ticket!==attempt||!here.isConnected||!dlg.open)return
   const test=runBatch(m,spec,s)
   importRows=s
   here.innerHTML=`<div class="preview"><b>读取 ${s.length} 条，待处理 ${test.blocked} 条</b><p>首条　${esc(test.all[0].focus)}</p>
    <p>替换后可撤回一步。追加会和当前列表一起复核，请注意分开示例与自有数据。</p>
    <div class="actions">${htmlButtons([['replace','替换当前记录','','primary'],['append','追加到末尾']])}</div></div>`
   text('.alerts','')
  }catch(e){if(ticket===attempt&&here.isConnected&&dlg.open)text('.alerts',e.message)}
 }
 const ingest=()=>{
  importRows=null
  flash('导入本地文件',`<p>请选择本应用的 Excel 样表、UTF-8 CSV 或保存的进度文件。每批 1–200 条，最多 2 MB。请先脱敏。</p>
    <div class="actions">${htmlButtons([['xlsx','下载 Excel 样表','sheet','text'],['csv','下载 CSV 样表','','text']])}</div>
    <label class="upload">选择文件<input type="file" accept=".csv,.xlsx,.json" id="file"></label><div data-preview></div>`)
  $('#file').onchange=e=>prepare(e.target.files[0])
 }
 function outputSlip(){
  const r=run.all[chosen],a=rows[chosen]
  const content=['国文信息科技　/　'+c.output,'第 '+r.id+' 条　'+r.stage,'数据　'+source+(edited?'（含本地编辑）':''),'建议复核　'+c.owner,'',
   ...headings(m).map((key,i)=>key+'　'+a.values[m.fields[i].key]),'','复核结果',...r.r.rows.map(xs=>xs.join('　')),'',...r.problems,
   r.good&&r.action!=='return'?r.r.draft:'待处理，未核准。','复核备注　'+(a.note||'未填写'),a.reason?'最近一次退回说明　'+a.reason:'',...fieldChanges(m,a).map(([k,old,v])=>'字段改动　'+k+'　'+(old||'空白')+' → '+(v||'空白')),c.review,'本地文件，无对外提交或生产写入。']
  saveText(dataName+'-'+number(r.id)+'-'+c.output+'.txt',content.join('\n'))
 }
 function difference(list){
  return list.length?`<dl class="compare-fields">${list.map(([name,was,now])=>`<div><dt>${esc(name)}</dt><dd><span>${esc(was||'空白')}</span><em>→</em><strong>${esc(now||'空白')}</strong></dd></div>`).join('')}</dl>`:''
 }
 function changes(){
  const x=run.all[chosen]
  flash('第 '+number(x.id)+' 条复核记录',`<p>对照本条记录的起始值与现值。重新改回原值的字段不再列出。</p>${difference(fieldChanges(m,x))}
   ${pairs([['当前状态',x.stage],['当前问题',x.problems.join('。')||'无'],['最近退回',x.reason||'无'],['当前备注',x.note||'未填写']])}
   <div class="actions">${htmlButtons([['changes-csv','导出整批改动','save','primary'],['close','返回复核']])}</div>`)
 }
 function walk(corrected){
  const z=exercise(c,spec),n=z.end.rows.length,before=z.before.all[0],after=z.after.all[0]
  flash('试一笔 · '+m.title,`<div class="practice">
   <p>${esc(m.question)}</p>
   <div class="verdict ${corrected?'ready':''}" role="status"><b>${corrected?'补正后，待人工复核':'原记录，暂停交接'}</b><p>${esc(corrected?after.r.draft:before.problems.join('。'))}</p></div>
   <h3>${corrected?'已替换的样本字段':'假设已核对原件，按以下样本补正'}</h3>
   ${difference(z.fields)}
   <div class="actions">${corrected?htmlButtons([['exercise','还原条件'],['exercise-csv','下载对照表','save','primary']]):htmlButtons([['exercise-correct','试填并重算','','primary']])}</div>
   <h3>${esc(z.end.name)}　/　${corrected?n:0} 行</h3>
   ${corrected?pairs(z.end.head.slice(1,-1).map((k,i)=>[k,[...new Set(z.end.rows.map(r=>r[i+1]))].join('、')])):'<p>请先补足条件，当前样本没有生成交接明细。</p>'}
   <p class="quiet">相同内容合并显示。分别用第 1、2 条内置虚构样本单独计算。结果用于练习，不改动当前工作批次。${esc(c.review)}</p>
   <div class="actions"><button data-do="close">返回当前批次</button></div></div>`)
  if(!previewPage)$('button.primary',dlg)?.focus({preventScroll:true})
  else window.scrollTo(0,0)
 }
 function dispatch(key){
  switch(key){
   case 'close':dlg.close();break
   case 'changes':changes();break
   case 'changes-csv':saveText(dataName+'-字段改动.csv',comparisonCSV(c,run),'text/csv');break
   case 'exercise':walk(false);break
   case 'exercise-correct':walk(true);break
   case 'exercise-csv':saveText(dataName+'-单条练习对照.csv',comparisonCSV(c,exercise(c,spec).after),'text/csv');break
   case 'help':flash('使用 '+m.title,`<p>${spec.story}</p><div class="actions"><button data-do="exercise" class="primary">试一笔，查看补正前后</button></div>${pairs([['先试一条','选择任务，改动字段。图示、核对结果和批量汇总一起更新。'],['用自己的数据','下载样表并替换虚构样本。导入后逐条核对，可以退回补充，也可以标记已核对。'],['带走结果','导出 CSV 在表格软件中复查，或用进度文件保存输入、状态和备注。关闭或刷新网页后可重新导入。'],['使用范围',c.name+' 为公开业务研究对象。应用由国文独立开发，未接入该企业系统。请在本机妥善保管下载文件。']])}<div class="actions"><button data-do="guide" class="text">查看核对规则</button><button data-do="examples" class="text">恢复示例</button></div>`);break
   case 'guide':flash('核对规则',pairs([['单条判断',m.method],['批量处理',spec.note],['人工复核',c.review],['复测建议',m.test]]));break
   case 'sample':flash('下载导入样表',`<p>${m.title}使用 ${m.fields.length} 列。内置 5 条虚构样本，先替换内容，再导入本页。保留表头和单位。</p>
     <div class="actions">${htmlButtons([['xlsx','Excel 样表','sheet','primary'],['csv','CSV 样表']])}</div>${pairs(m.fields.map(f=>[f.label,f.type==='number'?f.min+' – '+f.max+' '+(f.unit||''):f.options?.join(' / ')||'文本，保留编号原貌']))}`);break
   case 'xlsx':downloadExcel();break
   case 'csv':saveText(dataName+'-导入样表.csv',exampleCSV(m,spec),'text/csv');break
   case 'save':saveText(dataName+'-本地进度.json',packRows(c,run),'application/json');notify('请保留 JSON 文件，下次点“导入”即可继续。');break
   case 'import':ingest();break
   case 'append':case 'replace':{
    if(!importRows)return
    if(key==='append'&&rows.length+importRows.length>200){text('.alerts','追加后将超过 200 条。请另存原进度后分批处理。');return}
    clearHistory()
    chosen=key==='append'?rows.length:0
    rows=key==='append'?[...rows,...importRows]:importRows
    source=key==='append'?'混合批次':'本机导入'
    edited=false;importRows=null;dlg.close();render();notify('导入完成，共 '+rows.length+' 条。');break
   }
   case 'export':{
    flash('导出复核结果',`<p>全部 ${rows.length} 条，已核对 ${run.checked} 条。复核表包含原始字段、错误原因和人工备注。另可保存当前批次汇总。</p>
      <div class="actions">${htmlButtons([['result-csv','复核表 CSV','sheet','primary'],['stats','批次汇总 TXT','save']])}</div>
      ${compareNotes(c,run).length?`<div class="actions">${htmlButtons([['changes-csv','字段改动 CSV','save']])}</div>`:''}
      <p class="quiet">改动表保留当前记录的原值、现值和最近退回说明。删除或替换批次前请先保存，改动表供核对使用。</p><p class="quiet">UTF-8 编码。包含以零开头的编号时，请用表格软件的“从文本导入”并指定编号列为文本。</p>`);break
   }
   case 'stats':saveText(dataName+'-汇总.txt',['国文信息科技　/　'+spec.board,source,spec.note,'全批 '+rows.length+' 条，汇总 '+run.ready.length+' 条，已核对 '+run.checked+' 条，待处理 '+run.blocked+' 条。','',...run.totals.map(x=>x.join('　')),'',...run.all.filter(x=>!x.good||x.action==='return').map(x=>'#'+x.id+'　'+[...x.problems,x.note||x.stage].join('。')),c.review].join('\n'));break
   case 'result-csv':saveText(dataName+'-复核表.csv',resultsCSV(c,spec,run),'text/csv');break
   case 'slip':outputSlip();break
   case 'detail-csv':case 'document':{
    const doc=manifest(c,run,checkedOnly)
    if(!doc.rows.length)return
    const name=dataName+'-'+doc.name
    if(key==='document')saveText(name+'.html',toFile(c,doc,source+(edited?'（含本地编辑）':''),$('#identity').content),'text/html')
    else saveText(name+'.csv',tableCSV(doc),'text/csv')
    break
   }
   case 'add':case 'duplicate':
    if(rows.length>=200){notify('已到 200 条，请保存当前批次后另开一批。');return}
    checkpoint();setScope()
    rows.push(key==='add'?blank():freshRow(rows[chosen].values))
    activate(rows.length-1);$('.data-form input,.data-form textarea,.data-form select')?.focus({preventScroll:true});break
   case 'remove':
    if(rows.length>1){checkpoint();setScope();rows.splice(chosen,1);activate(Math.min(chosen,rows.length-1),false);notify('已移除，可撤回上一步。')}
    break
   case 'undo':
    if(history){({rows,chosen,source,edited}=history);history=null;setScope();render();notify('已恢复到上一步。')}
    break
   case 'examples':flash('重新载入示例',`<p>载入 5 条初始数据将替换当前批次。如果需要保留，先保存进度。</p><div class="actions">${htmlButtons([['save','保存进度'],['reset','载入示例','','primary']])}</div>`);break
   case 'reset':clearHistory();rows=exampleRows(m,spec);source='虚构示例';edited=false;dlg.close();render();break
   case 'review':case 'return':review(key==='return'&&rows[chosen].action==='return'?'':key);break
   case 'enlarge':flash(spec.board,plate(c,run.all[chosen].r)+'<p>'+esc(m.method)+'</p>');break
   case 'go-input':jump($('.stage'));break
   case 'go-list':window.scrollTo({top:0});break
   case 'go-out':jump($('.inspector'));break
   case 'next':{
     const visible=rowsInScope(),after=visible.find(x=>x.id>chosen+1)||visible[0]
     if(!after||after.id===chosen+1){notify('当前筛选下没有其他任务。');return}
     activate(after.id-1);break
   }
  }
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b||b.disabled)return
  if(b.dataset.tab)changeTab(b.dataset.tab)
  if('row' in b.dataset){if(tab!=='records')setScope();activate(+b.dataset.row)}
  if(b.dataset.do)dispatch(b.dataset.do)
 })
 $('#scope').onchange=e=>{scope=e.target.value;drawList();const next=rowsInScope()[0];if(next)activate(next.id-1,false)}
 $('#search').oninput=drawList
 $('#selector').onchange=e=>{if(e.target.value!=='')activate(+e.target.value)}
 let touched
 root.addEventListener('focusin',()=>touched=null)
 root.addEventListener('input',e=>{
  const el=e.target,key=el.dataset.field
  if(!key&&el.id!=='note')return
  if(touched!==el||el.tagName==='SELECT'){checkpoint();touched=el}
  const row=rows[chosen]
  if(key)updateField(row,key,el.value)
  else row.note=el.value
  render(false)
 })
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})
 render()
 if(location.hash==='#practice')walk(false)
}

