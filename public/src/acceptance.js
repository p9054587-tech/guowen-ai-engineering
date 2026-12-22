import {$,$$,esc,csvValue,saveText,opt,label} from './common.js'
import {findCase,projects} from './models.js'
import {offers,byOffer} from '../data/offers.js'
import {piece} from './studio/selection.js'
import {checks} from '../data/decision.js'
const trial={
 data:['财务与仓库','一笔订单分两批发出，第二批有一件退货。','按订单行核对净量，可点开两张出库单与一张退货单。','同一个物料用两个编号，缺少对应表。','列入待配对清单。补上对应表再跑，汇总只记一次。'],
 agents:['业务与客服','有效产品编号、当前价目和一封条件齐全的来信。','只生成有依据的草稿，保留原来信和引用版本。','撤去关键规格或放入一份过期价目。','先追问。补齐后允许重新生成，仍由业务确认发送。'],
 rag:['文控与业务','已授权账号提问，准备新旧两版手册。','只引用现行版，页码和原文能逐字核实。','换成无权查看该手册的账号重复提问。','正文、片段和附件都不可见。恢复授权后再试。'],
 rpa:['经办与主管','同一个任务编号连点两次。','只落一条业务记录，两次操作都能追溯。','执行中断后，原任务再次入队。','接手人可从回执查明执行位置，恢复后不重复入账。'],
 gateway:['系统与数据负责人','一个已授权账号在隔离环境发起一次测试请求。','只访问许可的模型和地址，记录用量与授权依据。','用无权限、超配额和断开外网三种条件重放。','拒绝不合规请求，离线限定时无外发。恢复后可按配额重试。']
}
export const itemTypes=[['work','互动作品'],['flow','业务流程'],['solution','AI 工程']]
const stages=['待验证','通过','需修改','暂停']
const archive=new Map()
const poster=k=>k==='solution'?offers:projects
const heading=(k,c)=>k==='solution'?c.short:c.id.slice(3)+'　'+(k==='work'?piece(c).title:c.m.title)
const selection=(k,id)=>poster(k).map(c=>opt(c.id,heading(k,c),id)).join('')
export function acceptanceFor(k,id){
 const c=findCase(id)
 let title,rows,link,out,owner,scope
 if(k==='solution'){
  const a=byOffer(id)
  if(!a)return
  const [staff,given,ok,defect,fix]=trial[id]
  title=a.short;owner=staff;out=a.items.join('、');link='#solutions?solution='+id;scope='AI 单流程试点 · 示例条件'
  rows=[['正常运行',given,ok],['出现异常',defect,fix],['独立复测','换一组未参与调试的样本。',a.accept]]
 }else if(k==='flow'&&c){
  const [question,ok,stop]=checks[id]
  title=c.m.title;owner=c.owner;out=c.output;link='#demo?case='+c.id;scope=c.brand+'业务研究 · 模拟流程'
  rows=[
   ['留出样本',c.sample,'由经办人先做一份人工答案。记录'+c.metric+'。'],
   ['人工把关',question+' 分别试一遍满足和不满足条件的样本。','符合时，'+ok+' 若不符合，'+stop+' '+c.review],
   ['独立复测','留一批没用于调试的样本，由第二位经办人独立操作。',c.m.test]
  ]
 }else if(k==='work'&&c){
  const w=piece(c)
  title=w.title;owner=w.role+'与使用人';out=w.output;link='#cases?case='+c.id;scope=c.brand+'业务研究 · 独立作品'
  rows=w.results.map(([t,r,d])=>[t,d,r])
 }else return
 rows.push(
  ['交接成果','换一台约定的设备，按手册独立打开本次交付物。','逐项点收'+out+'。记下版本、使用范围及遗留问题。'],
  ['暂停与恢复','在测试环境模拟一份错误输入，演练停用和恢复。',k==='work'?'能回到上一份已核准文件。错误版不作为业务依据。':'经办人能接回原流程。恢复后检查重复和漏处理记录，用原样本复验。']
 )
 return {title,owner,link,rows,out,scope,id,k}
}
export function assuranceHeader(route){
 return `<div class="assure-intro">
 <div><span>01　/　开始之前</span><h2>先写下通过条件</h2><p>经办人留一批样本，主管给出对照答案。双方约定时限、允许的偏差和一票否决项。</p><a href="${route('pilot')}" class="inline">看 72 小时原型安排</a></div>
 <div><span>02　/　复测未过</span><h2>停在出错的那一步</h2><p>保留问题单和出错版本。国文定位并列出修正项，业务方用原样本和新样本复测，未通过项不签收。</p><a href="${route('assure')}" class="inline">试填验收记录</a></div>
 <div><span>03　/　结束合作</span><h2>让下一位同事接手</h2><p>操作手册、规则和回退步骤逐件点交。双方核对权限已撤、样本已归还或清理，另列支持期限。</p><a href="${route('modes')}" class="inline">查交接与费用</a></div></div>`
}
export function inspection(p){
 const c=findCase(p.get('case')),a=byOffer(p.get('solution'))
 const k=c?p.get('kind')==='work'?'work':'flow':'solution',id=c?.id||a?.id||'data'
 return `<section class="section inspection" id="assure" data-kind="${k}" data-subject="${id}">
 <div class="inspect-heading"><div>${label('ACCEPTANCE','验收演练')}<h2>拿一份样本，当场复测</h2></div>
 <p>选一件作品或一条流程，边操作边记结果。以下是建议检查项，正式验收由双方另定标准和签收人。</p></div>
 <div class="inspect-main">
 <aside><div class="inspect-pick"><label>验收类别<select data-inspect-type>${itemTypes.map(([u,t])=>opt(u,t,k)).join('')}</select></label>
 <label>检查对象<select data-inspect-id>${selection(k,id)}</select></label></div>
 <div data-inspect-label></div><div class="inspect-progress" role="status"></div>
 <div class="link-group"><button class="btn accent thin" type="button" data-export-test>导出验收表 CSV</button><button type="button" class="inline" data-export-summary>保存复测记录</button></div>
 <small>本页不上传填写内容。刷新后会清空，请先保存。表格可留空交给同事复测。</small></aside>
 <div data-test-table></div></div></section>`
}
function blank(n){return {version:'',target:'',rows:Array.from({length:n},()=>({status:0,memo:''}))}}
export function verdict(record){
 const totals=stages.map((_,i)=>record.rows.filter(r=>r.status===i).length)
 const decision=totals[3]?'先暂停，恢复原流程，查清原因后再试。':totals[2]?'记录差异，修正后复测，暂不签收。':totals[0]?'还有 '+totals[0]+' 项待验证。':'检查项已通过，交双方核准。此记录不代替签收。'
 return {totals,decision}
}
export function reportFor(sample,record,csv=true){
 const {title,scope,owner,rows}=sample,{decision}=verdict(record)
 const first=[scope,title,record.version,owner,record.target]
 const cols=['范围','检查对象','版本或批次','建议复核岗位','通过条件或否决项','检查项','复测动作','预期结果','状态','实际结果与跟进','建议']
 const records=rows.map(([a,b,c],i)=>[...first,a,b,c,stages[record.rows[i].status],record.rows[i].memo,decision])
 if(csv)return [cols,...records].map(r=>r.map(csvValue).join(',')).join('\r\n')
 return ['国文信息科技　/　复测记录',scope,title,'版本或批次　'+(record.version||'待补充'),'建议复核　'+owner,'约定条件　'+(record.target||'待确认'),'当前建议　'+decision,'',...records.map((r,i)=>[i+1+'. '+r[5]+'　'+r[8],r[6],'预期　'+r[7],'实测与跟进　'+(r[9]||'未记录')].join('\n')+'\n'),'经办　＿＿＿＿　复核　＿＿＿＿　日期　＿＿＿＿','此为自主填写的演练记录，不证明任何企业委托、验收或实际收益。'].join('\n')
}
function renderRows(item,r){
 return `<div class="inspect-fields"><label>版本或样本编号<input value="${esc(r.version)}" maxlength="48" placeholder="例如，样本 B07" data-check-field="version" autocomplete="off"></label><label>约定条件或否决项<input value="${esc(r.target)}" maxlength="120" placeholder="例如，漏掉关键项即暂停" data-check-field="target" autocomplete="off"></label></div>
 <ol>${item.rows.map(([a,b,c],i)=>`<li data-index="${i}" data-flag="${r.rows[i].status}">
 <div><h3><span>0${i+1}</span>${esc(a)}</h3><select aria-label="${esc(a)}的复测状态" data-test-status>${stages.map((stage,j)=>opt(''+j,stage,''+r.rows[i].status)).join('')}</select></div>
 <p>${esc(b)}</p><p class="test-expect">应看到　<strong>${esc(c)}</strong></p>
 <input aria-label="${esc(a)}的实际结果与跟进" type="text" autocomplete="off" value="${esc(r.rows[i].memo)}" maxlength="240" placeholder="记录实测结果、差异或下一位处理人" data-test-note>
 </li>`).join('')}</ol><div class="inspect-end"><p role="status"></p><button class="btn ghost thin" type="button" data-test-end>保存当前验收表</button></div>`
}
export function bindInspection(){
 const wrap=$('#assure'),group=$('[data-inspect-type]',wrap),target=$('[data-inspect-id]',wrap),panel=$('[data-test-table]',wrap),headline=$('[data-inspect-label]',wrap)
 let item,r
 const meter=()=>{
  const {totals,decision}=verdict(r)
  $('.inspect-progress',wrap).innerHTML=`<strong>${totals[1]} / ${item.rows.length} 项通过</strong><span>${totals[2]} 项需修改　·　${totals[3]} 项暂停</span><p>${decision}</p>`
  $('.inspect-end p',wrap).textContent=decision
 }
 const save=csv=>saveText('国文-'+item.title+(csv?'-验收表.csv':'-复测记录.txt'),reportFor(item,r,csv),csv?'text/csv':'text/plain')
 const draw=()=>{
  const type=group.value,id=target.value,key=type+':'+id
  item=acceptanceFor(type,id)
  if(!archive.has(key))archive.set(key,blank(item.rows.length))
  r=archive.get(key)
  headline.innerHTML=`<div><span>${esc(item.scope)}</span><h3>${esc(item.title)}</h3><p>复核岗位　${esc(item.owner)}</p><div class="link-group"><a href="${item.link}" class="inline">打开对应演示</a><a href="${type==='work'?'#solutions?work='+id:'#diagnosis?'+(type==='flow'?'case':'solution')+'='+id}" class="inline">估算费用</a></div></div>`
  if(type!==wrap.dataset.kind||id!==wrap.dataset.subject){
   const link=type==='solution'?'solution='+id:'case='+id+'&kind='+type
   headline.insertAdjacentHTML('beforeend',`<a class="inline shift-subject" href="#delivery?part=assure&${link}">将交付和预约一起切到此项</a>`)
  }
  panel.innerHTML=renderRows(item,r)
  $('[data-test-end]',wrap).onclick=()=>save(true)
  meter()
 }
 group.onchange=()=>{
  const previous=target.value
  target.innerHTML=selection(group.value,previous);draw()
 }
 target.onchange=draw
 panel.oninput=panel.onchange=e=>{
  const f=e.target,li=f.closest('li')
  if(f.matches('[data-check-field]'))r[f.dataset.checkField]=f.value
  if(li){
   const row=r.rows[+li.dataset.index]
   if(f.matches('[data-test-status]')){row.status=+f.value;li.dataset.flag=f.value;meter()}
   else if(f.matches('[data-test-note]'))row.memo=f.value
  }
 }
 $('[data-export-test]',wrap).onclick=()=>save(true)
 $('[data-export-summary]',wrap).onclick=()=>save(false)
 draw()
}
