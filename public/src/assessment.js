import {$,$$,opt,esc,icon,saveText} from './common.js'
import {industries} from '../data/cases.js'
import {scales} from '../data/rules.js'
import {systems,needs,byNeed,byOffer,caseNeeds,offerNeeds,rangeText,duration,planFor,technologies} from '../data/offers.js'
import {sectionTag,phone,designFlow} from './offer-ui.js'
import {findCase,projects} from './models.js'
import {reference} from './lead.js'
import {topic} from './topics.js'
import {illustration,depends,priceRows,priceNote,pricingStyles,decisionPath} from './price-guide.js'
const select=(k,label,options,value='')=>`<label>${label}<select required name="${k}">${opt('','请选择',value)}${Object.entries(options).map(([key,row])=>opt(key,row.label||row,value)).join('')}</select></label>`
const choice=(name,id,title,checked=false)=>`<label class="option-chip"><input name="${name}" type="checkbox" value="${id}" ${checked?'checked':''}><span>${title}</span></label>`
const first=(d={})=>`<div class="assessment-input"><div class="input-pair">${select('industry','行业',industries,d.industry)}${select('scale','企业规模',scales,d.scale)}</div><fieldset><legend>现有系统 <small>可多选，先选常用的</small></legend><div class="chip-list">${Object.entries(systems).map(([id,v])=>choice('systems',id,v,d.systems?.includes(id))).join('')}</div><p class="system-order" role="status"></p></fieldset>
 <div class="diag-error" role="alert"></div><button type="submit" class="btn accent">下一步，选择业务卡点</button></div>`
const selectedStack=new WeakMap()
function exclusive(f,initial=[]){
 const order=()=>{
  const keys=new FormData(f).getAll('systems')
  const sorted=[...new Set([...(selectedStack.get(f)||initial).filter(k=>keys.includes(k)),...keys])]
  selectedStack.set(f,sorted)
  $('.system-order',f).textContent=sorted.length>1?'主要来源　'+systems[sorted[0]]+'　/　第二来源　'+systems[sorted[1]]+(sorted.length>2?'。其余系统另议。':''):''
 }
 order()
 f.onchange=e=>{
  const t=e.target
  if(t.name==='systems'&&t.checked)for(const x of $$('[name=systems]',f))if(t.value==='none'?x!==t:x.value==='none')x.checked=false
  order()
  $('.diag-error',f).textContent=''
 }
}
const profileInput=f=>{
 const data=new FormData(f),systems=selectedStack.get(f)||data.getAll('systems')
 if(!systems.length){$('.diag-error',f).textContent='请选择现有系统，也可以选择暂未使用。';$('[name=systems]',f).focus();return null}
 return {industry:data.get('industry'),scale:data.get('scale'),systems}
}
export function embed(box){
 box.innerHTML=`<form class="diag-box" id="mini-form">${first()}</form>`
 const f=$('form',box);exclusive(f)
 f.onsubmit=e=>{e.preventDefault();const profile=profileInput(f);if(profile)location.hash='diagnosis?'+new URLSearchParams({...profile,systems:profile.systems.join(','),step:'2'})}
}
import {predict,recommend} from './recommend.js'
import {topicsForStudy} from './bench-offers.js'
const issueFrom={quote:'quote',knowledge:'knowledge',docs:'entry',support:'support',workflow:'workflow',ledger:'ledger'}
const allowed=(o,k)=>Object.hasOwn(o,k)?k:''
const makeKey=()=>crypto.randomUUID()
const edit=(n,name)=>`<button type="button" class="edit-step inline" data-step="${n}">${name}</button>`
const submit=(title)=>`<button type="submit" class="btn accent">${title}</button>`
const offline=()=>globalThis.location?.protocol==='file:'
const isLocal=()=>['localhost','127.0.0.1'].includes(globalThis.location?.hostname)
const chipList=(s)=>needs.map(n=>choice('issues',n.id,n.name,s.issues.includes(n.id))).join('')
const labelsToString=(ids)=>ids.map(k=>byNeed(k).name).join('、')
function initial(p){
 const ref=reference(topic('diagnosis',p)),from=byOffer(p.get('solution'))
 const c=findCase(p.get('case'))
 const hint=(allowed(topicsForStudy,p.get('focus'))?topicsForStudy[p.get('focus')]:null)||offerNeeds[from?.id]||caseNeeds[c?.n-1]||issueFrom[ref?.pain]||(allowed(issueFrom,p.get('pain'))?issueFrom[p.get('pain')]:null)
 const stack=[...new Set((p.get('systems')||'').split(',').filter(k=>allowed(systems,k)))]
 const data={caseId:ref?.code||(from?'solution:'+from.id:''),industry:allowed(industries,p.get('industry'))||ref?.industry||'',scale:allowed(scales,p.get('scale')),systems:stack.includes('none')?['none']:stack,issues:hint?[hint]:[]}
 return {data,context:ref?.name||from?.name||'',hint}
}
const intro=`<p>选行业、人数和常用工具，再挑一件最想改的事。约 30 秒看预算、工期和验收方法。无需留电话。</p>`
const assets=()=>`<div class="assessment-brand"><img src="./assets/brand/guowen-ink.svg" alt="国文信息科技 GUOWEN TECH" width="160" height="40"><span>企业 AI 初诊</span></div>`
function leadSummary(data,context){
 const industry=industries[data.industry],size=scales[data.scale]?.label
 return [industry,size,data.systems.map(k=>systems[k]).join('、'),labelsToString(data.issues),context].filter(Boolean).join('　/　')
}
function notes(data,context){
 const plan=data.issues.length&&data.systems.length&&data.scale&&data.industry?recommend(data):null
 return ['您好，想和国文信息科技预约一次企业 AI 方案评估。',context?'参考方向　'+context:'',
  '企业情况　'+[industries[data.industry]||'＿＿行业',scales[data.scale]?.label||'＿＿人',data.systems.map(k=>systems[k]).join('、')||'现用系统＿＿'].join(' / '),
  '希望改善　'+(labelsToString(data.issues)||'＿＿'),plan?'首项建议　'+plan.pilot.focus:'',plan?priceNote(plan):'',
  '目前每月处理＿＿笔，每笔含复核约＿＿分钟。最常返工的原因是＿＿。',
  '需要保留的人工确认步骤是＿＿。可以提供的脱敏样本有＿＿。',
  plan?'希望确认　'+plan.pilot.deliverables.join('、')+'。':'希望拿到的结果是＿＿。',
  '请帮我们确认试点可行性、接口条件、实施周期和正式报价。方便沟通的时间是＿＿。'].filter(Boolean).join('\n')
}
const outline=()=>`<div class="agenda-copy">
 <div class="link-group"><button class="inline" type="button" data-copy-outline>${icon('copy',17)} 复制咨询提纲</button><button type="button" class="inline" data-save-outline>下载提纲</button></div>
 <div role="status" class="outline-msg"></div><textarea aria-label="可复制的咨询提纲" rows="9" readonly hidden></textarea>
</div>`
function attachOutline(box,fn){
 const msg=$('.outline-msg',box),out=$('textarea',box)
 $('[data-copy-outline]',box).onclick=async()=>{
  out.value=fn()
  try{await navigator.clipboard.writeText(out.value);msg.textContent='提纲已复制，可补充业务量和时间后转发。'}
  catch{out.hidden=false;out.focus();out.select();msg.textContent='已选中提纲，可长按或使用复制快捷键。'}
 }
 $('[data-save-outline]',box).onclick=()=>saveText('国文信息科技-咨询提纲.txt',fn())
}
const points=(d)=>`<form class="assessment-input" id="problem-form">
 <div class="answer-head"><p>${industries[d.industry]}　·　${scales[d.scale].label}　·　${d.systems.map(k=>systems[k]).join('、')}</p>${edit(1,'修改')}</div>
 <fieldset><legend>最头疼的工作 <small>选 1–3 项，先选的优先</small></legend><div class="chip-list pain-chips">${chipList(d)}</div></fieldset>
 <div class="intent-input"><label for="problem">也可以用一句话描述 <small>可选，仅在本机匹配</small></label>
 <div><input id="problem" type="text" maxlength="150" autocomplete="off" placeholder="例如，外贸邮件经常漏回"><button type="button" class="btn ghost thin" data-predict>匹配卡点</button></div>
 <p class="predict-message" role="status"></p></div>
 <div class="diag-error" role="alert"></div>
 <div class="answer-order" aria-live="polite" aria-atomic="true"></div>
 ${offline()?'':`<label class="approve"><input name="share" type="checkbox" checked><span>允许国文保存勾选项和估价，供需求分析。取消勾选也能生成方案。文字描述留在本机。</span></label>`}
 <div class="link-group">${submit('生成初诊方案与预算')}${edit(1,'上一步')}</div>
 </form>`
function booking(d,direct,context,method){
 if(offline())return `<section class="callback"><h2>预约 1 对 1 评估</h2><p>当前为离线版。复制咨询提纲发给国文，或拨打 <a href="tel:+86${phone}" class="inline">189 2558 9564</a> 确认演示和报价。离线版不会提交预约。</p>${outline()}</section>`
 return `<section class="callback" id="book-now">
 <div class="callback-top">${sectionTag('Consultation')}<h2>${direct?'预约方案演示与报价':'免费解锁完整架构图'}</h2>
 <p>${direct?'选择回联方式，预约 1 对 1 评估。':'留下联系方式，预约 1 对 1 评估。提交成功后，即可查看并保存完整的建议架构图。'}也可以拨打 <a class="inline" href="tel:+86${phone}">189 2558 9564</a>。</p>
 ${isLocal()?'<p class="local-label">本机预览，预约只写入本机测试库。</p>':''}
 <p class="call-profile">${esc(leadSummary(d,context))}</p>${outline()}</div>
 <div class="call-ui"><form id="lead-form" method="post" action="/api/assessments"><fieldset>
  ${direct?`<div class="input-pair">${select('industry','行业',industries,d.industry)}${select('scale','企业规模',scales,d.scale)}</div>
  <div class="input-pair">${select('issue','首要需求',Object.fromEntries(needs.map(n=>[n.id,n.name])),d.issues[0])}${select('system','主要系统',systems,d.systems[0])}</div>`:''}
  <div class="input-pair"><label>企业名称<input name="org" required autocomplete="organization" maxlength="64" placeholder="公司或品牌"></label><label>您的称呼<input name="contact" required autocomplete="name" maxlength="24" placeholder="姓名或称呼"></label></div>
  <div class="input-pair"><label>回联方式<select name="method">${opt('regular','电话或邮箱',method)}${opt('wechat','微信回联',method)}</select></label>
  <label>方便联系的时间<select name="window"><option>均可</option><option>工作日上午</option><option>工作日下午</option></select></label></div>
  <label><span data-contact-label>手机号或邮箱</span><input name="channel" required maxlength="100" spellcheck="false" autocomplete="off"></label>
  <input name="website" autocomplete="off" tabindex="-1" hidden>
  <label class="approve"><input type="checkbox" name="consent" required><span>同意国文把预约资料和本次需求按回执关联，用于方案评估与回联。请勿填写客户隐私、密码或经营机密。</span></label>
  <div class="diag-error" role="alert"></div>${submit('提交预约，获取架构图')}
  </fieldset></form><div class="call-result" tabindex="-1" role="status" hidden></div></div>
 </section>`
}
async function send(body){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000)
 try{
  const r=await fetch('/api/assessments',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal})
  const data=await r.json().catch(()=>null)
  if(!r.ok||!data)throw new Error(data?.error||'此预览暂时无法登记，请保存提纲或电话预约。')
  return data
 }finally{clearTimeout(timer)}
}
function receiptBox(reply,model){
 const r=reply.receipt
 return `<div class="call-receipt">${icon('check',24)}<h3>${isLocal()?'已写入本机测试库':'已登记，等候回联'}</h3><p>回执编号　<b>${esc(r)}</b></p><p>具体时间由双方确认。样本建议　${esc(model.pilot.sample)}</p></div>`
}
const unfolded=(model,diagram)=>`<section class="unlocked"><h2>建议架构图</h2><p>${esc(model.header)}　·　${model.product.name}</p>
 ${designFlow(diagram)}${decisionPath(model)}<div class="guard-rail"><b>怎么验收</b><p>${esc(model.pilot.c?model.example.m.test:model.product.accept)}</p><b>人工接管</b><p>${esc(model.pilot.review)}</p></div></section>`
function sheet(profile,model,context){
 const {amount,weeks,first,product,second,next,example,strategy,why,boundary,nextLine,later,increments}=model
 const {industry,scale}=profile
 const featured=example&&example.id===profile.caseId
 const detail=featured?example.m.title+' · '+example.output:first.task
 return `<div class="report-sheet" id="proposal">
 ${assets()}
 <h2>企业 AI 落地初诊方案与参考预算区间</h2>
 <p class="profile-tag">${esc(model.header)}</p>
 <p class="profile-tag">业务卡点　${esc(labelsToString(profile.issues))}</p>
 ${context?`<p class="profile-tag">咨询方向　${esc(context)}</p>`:''}
 <div class="estimate-cells"><div><span>${model.narrow?'精简验证预算':'首期工程预算'}</span><strong>${rangeText(amount)}</strong></div><div><span>预计实施周期</span><strong>${duration(weeks)}</strong></div></div>
 <div class="plan-line"><small>优先场景　·　${product.short}</small><h3>${esc(detail)}</h3><p>${esc(strategy)}</p></div>
 ${priceRows(model)}
 <div class="plan-line"><small>${nextLine}　·　分开估价</small><h3>${esc(next.task)}</h3><p>确认首期效果后，再考察${next.metric}。${later?'另将「'+later.name+'」保留在后续清单。':''}</p></div>
 <div class="issue-table"><div><b>首期范围</b><p>${esc(model.pilot.scope)}${esc(why)}</p></div>
 <div><b>样本与验收</b><p>${esc(featured?example.sample.replace(/[。；，]+$/,'')+'。':product.input)}${esc(featured?example.m.test:product.accept)}</p></div>
 <div><b>人员与边界</b><p>${esc(model.context)}</p></div>
 <div><b>试点输出</b><p>${esc(model.pilot.deliverables.join('、'))}。</p></div></div>
 <p class="mini">国文信息科技 · 本地案例匹配与规则估算，供首次讨论。正式报价和工期需核对接口、样本及验收范围。</p>
 </div>`
}
import {embeddedMark} from '../data/wordmark.js'
import {selectionTag} from '../data/selection.js'
export function saveProposal(data,model,context,diagram,print=false){
 const content=sheet(data,model,context).replace('./assets/brand/guowen-ink.svg',embeddedMark)+(diagram?unfolded(model,diagram):'')
 const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">${selectionTag(data)}<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><title>国文信息科技 · 企业 AI 落地初诊方案与参考预算区间</title><style>
 *{box-sizing:border-box}body{color:#101e33;background:#f1f5fa;font:16px/1.7 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;margin:0}main{width:min(100%,900px);margin:auto;background:white;padding:clamp(20px,5vw,68px);overflow-wrap:anywhere}p,h2,h3{margin:0}p{color:#3e5369}.assessment-brand,.estimate-cells,.issue-table>div{display:flex;align-items:center;gap:20px}.assessment-brand{justify-content:space-between;margin-bottom:30px;font-size:.88rem}.assessment-brand img{height:auto;width:155px}h2{font-size:1.77rem;line-height:1.4;margin-bottom:10px}.estimate-cells{padding:18px 0;border-block:2px solid #1a56b5;margin:22px 0;justify-content:space-around}.estimate-cells strong{display:block;font-size:1.7rem;color:#124eb6}.plan-line{margin:20px 0}.plan-line small{color:#175ab8;font-weight:600}.issue-table>div{border-top:1px solid #c8d6e9;padding:13px 0;align-items:flex-start}.issue-table b{flex:none}.mini,footer{font-size:.86rem;color:#45607c;margin-top:20px}footer{border-top:1px solid #ced9e6;padding:16px 0}.unlocked{margin-top:40px}.map-flow{padding:0;list-style:none}.map-flow li{display:flex;gap:11px;align-items:center;border-left:2px solid #2567c3;padding:12px 14px;background:#edf5ff;margin:4px 0}.map-flow svg{color:#1c60ae;flex:none}.guard-rail b{display:block;margin-top:18px}
 @media(max-width:540px){.issue-table>div{display:block}h2{font-size:1.35rem}.estimate-cells strong{font-size:1.3rem}.estimate-cells{gap:10px}.estimate-cells span{font-size:.86rem}}
 @page{size:A4;margin:15mm 16mm}@media print{main{padding:0;width:100%}body{background:white;font-size:10.5pt;line-height:1.54}.unlocked{break-before:page;margin:0}.plan-line{margin:13px 0}.issue-table>div{padding:8px 0;break-inside:avoid}.estimate-cells{margin:12px 0;padding:13px 0}h2{font-size:19pt}.assessment-brand{margin-bottom:18px}}
 ${pricingStyles}</style></head><body><main>${content}<footer>东莞市国文信息科技有限公司　·　<a href="tel:+8618925589564" style="color:inherit">189 2558 9564</a><br>将这份初诊单发给国文，沟通时无需重复填表。文件不含您的联系方式，保存后不会自动预约。</footer></main></body></html>`
 if(print){
  const popup=window.open('','_blank')
  if(popup){
   popup.opener=null;popup.document.write(html);popup.document.close()
   const run=()=>{popup.focus();popup.print()}
   Promise.all([...popup.document.images].map(i=>i.decode().catch(()=>{}))).then(run)
   return
  }
 }
 saveText('国文信息科技-企业AI初诊方案'+(diagram?'与架构图':'')+'.html',html,'text/html')
}
const downloads=()=>`<div class="link-group exports"><button type="button" class="btn accent" data-export-plan>${icon('save',17)} 保存方案</button><button type="button" class="btn ghost" data-print-plan>${icon('print',18)} 打印 / PDF</button></div>`
function unlockControls(el,d,m,context,diagram){
 $('[data-export-plan]',el).onclick=()=>saveProposal(d,m,context,diagram)
 $('[data-print-plan]',el).onclick=()=>saveProposal(d,m,context,diagram,true)
}
function mountBooking(container,as,method,direct,intake,question){
 const {data}=as
 let context=as.context
 const call=$('.callback',container),f=$('#lead-form',container)
 const value=()=>direct&&f?{...data,industry:f.elements.industry.value,scale:f.elements.scale.value,systems:[f.elements.system.value].filter(Boolean),issues:[f.elements.issue.value].filter(Boolean)}:data
 attachOutline(call,()=>notes(f?.hidden?data:value(),context))
 if(!f)return
 const msg=$('.diag-error',f),channel=f.elements.channel
 const adjust=()=>{
  const wc=f.elements.namedItem("method").value==='wechat'
  $('[data-contact-label]',f).textContent=wc?'微信号或可加微信的手机号':'手机号或邮箱'
  channel.placeholder=wc?'请确认允许通过微信号或手机号添加':'方便回电的号码或邮箱'
  channel.autocomplete=wc?'off':'on'
  msg.textContent=''
 }
 f.elements.namedItem('method').addEventListener('change',()=>{channel.value='';adjust()});adjust()
 const notify=()=>{msg.textContent='';const v=value();context=direct&&as.hint&&v.issues[0]!==as.hint?'':as.context;$('.call-profile',call).textContent=leadSummary(v,context)}
 f.oninput=notify
 let busy=false,signature='',key=makeKey()
 const result=$('.call-result',call)
 f.onsubmit=async e=>{
  e.preventDefault()
  if(busy||!f.reportValidity())return
  const v=new FormData(f),selection=value(),wc=v.get('method')==='wechat'
  const ch=channel.value.trim()
  if(wc?!/^(?:[a-zA-Z][a-zA-Z0-9_-]{5,19}|1\d{10})$/.test(ch):(!/^(\+?[\d -]{7,22}|[^\s@]+@[^\s@]+\.[^\s@]+)$/.test(ch)||(!ch.includes('@')&&ch.replace(/\D/g,'').length<7))){
   msg.textContent=wc?'请填写 6–20 位微信号，或可加微信的 11 位手机号。':'请核对电话号码或邮箱。';channel.focus();return
  }
  if(!String(v.get('org')).trim()||!String(v.get('contact')).trim()){msg.textContent='请补齐企业名称和称呼。';return}
  if(direct&&as.hint&&selection.issues[0]!==as.hint){selection.caseId='';context=''}
  const body={kind:'lead',selection,org:v.get('org'),contact:v.get('contact'),channel:ch,method:v.get('method'),website:v.get('website'),window:v.get('window'),consent:v.has('consent')}
  const signed=JSON.stringify(body)
  if(signed!==signature){if(signature)intake=makeKey();signature=signed;key=makeKey()}
  const buttons=$$('[data-step]',container)
  busy=true;$('fieldset',f).disabled=true;buttons.forEach(b=>b.disabled=true)
  msg.textContent='正在登记…'
  try{
   const res=await send({...body,key,intake})
   if(!/^GW-[A-F0-9]{16}$/.test(res.receipt)||!Array.isArray(res.diagram))throw Error('未能确认回执，请保持原信息重试。')
   if(!container.isConnected||!f.isConnected)return
   const model=recommend(selection,question)
   Object.assign(data,selection)
   const record=$('.record-status',container)
   if(record){
    record.dataset.booked='true'
    record.textContent='预约已登记，需求和联系方式可按回执查询。下载的方案不含您的联系方式。'
   }
   f.reset();f.hidden=true;result.hidden=false;result.innerHTML=receiptBox(res,model)
   const more=document.createElement('div');more.className='arch-reveal';more.innerHTML=unfolded(model,res.diagram)+downloads()
   call.after(more);unlockControls(more,selection,model,context,res.diagram)
   if(!direct)unlockControls(container,selection,model,context,res.diagram)
   $('.call-profile',call).textContent=leadSummary(data,context)
   result.focus({preventScroll:true})
   result.scrollIntoView({block:'start'})
  }catch(err){
   msg.textContent=err.name==='AbortError'?'暂未收到回执，请保留原信息重试。':err instanceof TypeError?'网络未连接，请保留提纲后重试。':err.message
   if(msg.textContent.includes('选项已经更新'))intake=makeKey()
  }finally{busy=false;$('fieldset',f).disabled=false;buttons.forEach(b=>b.disabled=false)}
 }
}
const archive=new Map()
export function assessment(p,restore=false){
 const as=initial(p),d=as.data,method=p.get('reply')==='wechat'?'wechat':'regular'
 let direct=['form','wechat'].includes(p.get('reply')),step=p.get('step')==='2'&&d.industry&&d.scale&&d.systems.length?2:1
 const stateKey=p.toString()
 let intake=makeKey(),question='',share=true
 const old=restore&&archive.get(stateKey)
 if(!direct&&old){Object.assign(d,old.data);step=old.step;share=old.share;as.context=old.context}
 const heading=()=>`<div class="diagnosis-heading"><div>${sectionTag('AI assessment')}<h1>${direct?(method==='wechat'?'预约微信回联':'预约咨询'):'企业 AI 诊断与估价'}</h1></div>
  ${direct?'':`<ol class="stepper" aria-label="初诊步骤">${['企业情况','业务卡点','初诊方案'].map((label,i)=>`<li ${i===step-1?'aria-current="step"':''} class="${i<step?'on':''}">${label}</li>`).join('')}</ol>`}</div>`
 const introSide=()=>`<div class="intake-aside"><h2>${step===1?'先估一条流程要花多少':'哪件事值得先做？'}</h2>
  ${step===1?intro:'<p>可选一到三项。点选后就能看费用，首期只算排在最前的那一项。后面的需求会随方案保存。</p>'}
  ${step===1?illustration(as.hint):''}
  ${as.context?`<p class="intake-context">咨询方向<br><strong>${esc(as.context)}</strong><br><a class="inline" href="#diagnosis">改为通用初诊</a></p>`:''}
  <a class="inline" href="${esc('#diagnosis?'+new URLSearchParams([...p.entries()].filter(([k])=>['solution','case','focus','job'].includes(k)).concat([['reply','form']])))}">已有需求，直接预约</a>
  ${step===1?'<a class="inline single-item" href="#solutions">只做一个网站、模型或工具？看单件费用</a>':''}
 </div>`
 const render=(box,n,scroll=true)=>{
  step=n
  if(!direct){archive.set(stateKey,{data:structuredClone(d),step:Math.min(n,2),share,context:as.context});if(archive.size>20)archive.delete(archive.keys().next().value)}
  let inner=''
  if(direct){inner=booking(d,true,as.context,method)+`<div class="link-group direct-alt">${edit(1,'先免费测算方案')}</div>`}
  else if(n<3){inner=`<section class="intake-stage">${introSide()}<div class="diag-box">${n===1?`<form id="firm-form">${first(d)}</form>`:points(d)}</div></section>`}
  else{
   const m=recommend(d,question),c=m.example
   inner=`<div class="report-print"><div class="plan-grid">
    ${sheet(d,m,as.context)}
    <aside class="report-next"><h2>下一步准备什么</h2><p>${esc(m.pilot.sample)}</p><p>${esc(m.pilot.review)}</p>
    ${c?`<a class="inline" href="#demo?case=${c.id}">参考演示 · ${c.m.title}</a>`:`<a class="inline" href="#solutions?solution=${m.product.id}">查看推荐方案</a>`}
    <a class="inline acceptance-link" href="#delivery?part=assure&solution=${m.product.id}${m.pilot.c?'&case='+m.pilot.c.id+'&kind=flow':''}">查看并填写验收表</a>
    ${downloads()}<div class="link-group">${edit(1,'修改企业情况')+edit(2,'调整业务卡点')}</div>
    <p class="record-status" role="status"></p>
    <a href="./intake.html" target="_blank" rel="noopener noreferrer" class="inline gh-scope-help" title="新窗口打开国文初诊单交接实测">转发初诊单，会带走哪些信息？ ↗</a>
    <button type="button" data-scroll-lead class="btn ghost">预约并查看架构图</button></aside></div>
   ${booking(d,false,as.context,method)}</div>`
  }
  box.innerHTML=heading()+inner
  const go=n=>render(box,n)
  $$('[data-step]',box).forEach(b=>b.onclick=()=>{direct=false;go(Number(b.dataset.step))})
  if(direct||n===3){
   if(!direct){
    const m=recommend(d,question)
    unlockControls(box,d,m,as.context)
    $('[data-scroll-lead]',box).onclick=()=>$('.callback',box).scrollIntoView({block:'start'})
    const saved=$('.record-status',box)
    if(share&&!offline()){
     saved.textContent='正在保存初诊选项…'
     send({kind:'assessment',intake,selection:d,consent:true}).then(()=>{if(!saved.dataset.booked)saved.textContent=isLocal()?'初诊选项已保存到本机测试库。':'已保存初诊选项与估价。另行提交预约后，可按回执关联联系方式。'}).catch(()=>{if(!saved.dataset.booked)saved.textContent='初诊选项未能保存。初诊方案仍可在本机使用。'})
    }else saved.textContent='已在本机生成方案，未上传本次选项。'
   }
   mountBooking(box,as,method,direct,intake,question)
  }else if(n===1){
   const f=$('#firm-form',box);exclusive(f,d.systems)
   f.onsubmit=e=>{e.preventDefault();const out=profileInput(f);if(out){Object.assign(d,out);go(2)}}
  }else{
   const f=$('#problem-form',box),error=$('.diag-error',f),src=$('#problem',f),shareBox=f.elements.share
   if(shareBox)shareBox.checked=share
   src.value=question
   const refresh=()=>{
    $$('input[name=issues]',f).forEach(x=>{x.checked=d.issues.includes(x.value)})
    if(!planFor(d)?.narrow)delete d.compact
    $('.answer-order',f).innerHTML=depends(d)
    const tag=$('.intake-context',box)
    if(tag)tag.hidden=Boolean(as.hint&&as.hint!==d.issues[0])
    const directLink=$('.intake-aside> a',box)
    if(directLink){
     directLink.dataset.withOrigin ||= directLink.getAttribute('href')
     directLink.setAttribute('href',as.hint&&as.hint!==d.issues[0]?'#diagnosis?reply=form':directLink.dataset.withOrigin)
    }
   }
   refresh()
   $('.answer-order',f).onclick=e=>{
    const choice=e.target.closest('[data-priority],[data-band]')
    if(!choice)return
    const {priority,band}=choice.dataset
    if(priority){d.issues=[priority,...d.issues.filter(k=>k!==priority)];delete d.compact}
    if(band)d.compact=band==='compact'
    refresh()
    $(priority?'[data-priority="'+priority+'"]':'[data-band="'+band+'"]',f)?.focus({preventScroll:true})
   }
   f.onchange=e=>{
    const t=e.target
    if(t.name==='share'){share=t.checked;return}
    if(t.name!=='issues')return
    error.textContent=''
    if(t.checked&&d.issues.length===3){t.checked=false;error.textContent='最多选择三项，请先取消一项。';return}
    d.issues=d.issues.filter(k=>k!==t.value)
    if(t.checked)d.issues.push(t.value);refresh()
   }
   const match=()=>{
    const ids=predict(src.value),message=$('.predict-message',f)
    if(!ids.length){message.textContent='暂时匹配不到，请直接勾选上方的卡点。';return}
    d.issues=[...new Set([...d.issues,...ids])].slice(0,3)
    error.textContent=''
    message.textContent='本机匹配到「'+labelsToString(ids)+'」，请核对已选顺序。'
    refresh()
   }
   src.oninput=()=>{question=src.value;$('.predict-message',f).textContent=''}
   src.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();match()}}
   $('[data-predict]',f).onclick=match
   f.onsubmit=e=>{e.preventDefault();if(!d.issues.length){error.textContent='请至少选择一个卡点。';return}
    if(as.hint&&d.issues[0]!==as.hint){as.context='';d.caseId=''}
    else if(as.hint){const origin=initial(p);as.context=origin.context;d.caseId=origin.data.caseId}
    intake=makeKey();share=Boolean(shareBox?.checked);go(3)}
  }
  if(scroll){window.scrollTo(0,0);box.focus({preventScroll:true})}
 }
 return {html:'<section class="wrap diagnose" tabindex="-1"></section>',title:direct?'预约咨询':'企业 AI 诊断与估价',bind:()=>render($('.diagnose'),step,false)}
}

// Reuse the same consent, offline fallback, database and receipt flow everywhere.
export function deliveryContact(p){
 const as=initial(p)
 const html=`<section class="delivery-contact" id="booking">${booking(as.data,true,as.context,'regular')}<div class="link-group direct-alt"><a class="inline" href="#diagnosis" data-diag>先免费测算方案</a></div></section>`
 return {html,bind(){
  const area=$('#booking')
  const ref=topic('delivery',p)
  $('[data-diag]',area).href='#diagnosis'+(ref?'?'+ref:'')
  mountBooking(area,as,'regular',true,makeKey(),'')
 }}
}
