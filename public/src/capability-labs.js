import {esc,$,$$,icon} from './common.js'
const fields={
 data:[['qty','订单 A01 · 订货数量',100,1,5000],['first','仓单 R01 · 首批实收',60,0,5000],['second','仓单 R02 · 第二批实收',32,0,5000],['join','第二批关联的订单',['A01','A02','缺订单号']]],
 agents:[['sku','客户提供的型号',['M-20','未注明']],['qty','询问数量',80,1,5000],['price','产品价表',['有效','已过期','未提供']],['area','交货地点',['广州','待确认']]],
 rag:[['role','当前使用人',['售后人员','经销商']],['ask','要查的问题',['标签尺寸','内部补发流程','保修年限']],['which','资料范围',['现行和旧版','只有旧版']]],
 rpa:[['code','本批记录',['A、B、B、C','A、B、C','A、A、A']],['interrupt','异常场景',['无异常','B 写入前中断','B 已回执后中断']],['retry','执行阶段',['首轮','带原编号重试']]]
}
const scenarios={
 data:['数据对齐','这单货收齐了吗？','试着把第二张仓单挂到另一张订单，检查总量不同的原因能否追到原单。'],
 agents:['售前跟进','这封询价能直接回吗？','保留一处人工审核。让价表过期，查看回复草稿会留下哪几个问题。'],
 rag:['资料问答','这个答案是从哪一页来的？','切换经销商与售后权限，再试一次只有过期资料的情况。'],
 rpa:['单据自动化','任务中断，再跑会不会重复？','用一批带重号的订单模拟中断和重试，已回执的编号不应再写一次。']
}
const selectField=([k,t,opts,min,max])=>`<label>${t}${Array.isArray(opts)?`<select name="${k}">${opts.map(t=>`<option>${esc(t)}</option>`).join('')}</select>`:`<input type="number" name="${k}" min="${min}" max="${max}" step="1" required value="${opts}">`}</label>`
export function tryCapability(o){
 const [short,task,message]=scenarios[o.id]
 return `<section class="mini-practice" aria-label="${short}演练"><div class="mini-purpose"><span>${short} · 现场练习</span><h2>${task}</h2><p>${message}</p>
 <form data-offer-run="${o.id}">${fields[o.id].map(selectField).join('')}<button type="reset" class="inline">${icon('reset',16)}重置样本</button></form></div><div><output aria-live="polite" data-offer-response></output>
 <small>浏览器内置演练，采用模拟单据和固定规则。未连接模型、企业数据库或自动化账号。</small></div></section>`
}
export function labOutput(id,s){
 if(id==='data'){
  const received=+s.first+(s.join==='A01'?+s.second:0),diff=+s.qty-received
  return [diff===0?'A01 数量相符':diff>0?'还差 '+diff+' 件':'多收 '+(-diff)+' 件',`本单已收 ${received} / ${s.qty} 件。只合并能追到本单的记录。`,[['R01 → A01',s.first+' 件'],['R02 → '+s.join,s.join==='A01'?s.second+' 件':s.second+' 件单列'],['未关联到 A01',s.join==='A01'?'0 件':s.second+' 件']]]
 }
 if(id==='agents'){
  const missing=s.sku==='未注明',late=s.price!=='有效',where=s.area==='待确认'
  const intro='您好，已收到贵司对 '+s.qty+' 件产品的询价。'
  return [missing||late||where?'先把信息问全':'草稿交销售确认',intro+(missing?'烦请补充具体型号。':'我们已记录型号 M-20。')+(where?'请确认交货城市。':'送达地为广州。')+(late||missing?'价格核实后再回复您。':'按本次示例价每件 25 元，货款小计 '+(+s.qty*25)+' 元，运费和交期另行确认。'),[['价格依据',late?s.price+' · 不引用':missing?'型号待核':'演示价表 A · 第 2 行'],['下一步',late?'业务主管更新价目':missing||where?'补充资料':'复核数量、运费与交期'],['发送状态','未发送']]]
 }
 if(id==='rag'){
  const docs=[['标签尺寸','商品手册 B / 第 12 页','销售与售后','示例标签为 45 × 15 毫米。'],['内部补发流程','售后规程 C / 第 8 页','仅售后','补发草稿先记原单号，再交主管核对。']]
  const d=docs.find(v=>v[0]===s.ask)
  if(!d||s.which==='只有旧版'||d===docs[1]&&s.role!=='售后人员')return ['当前资料不足','没有找到可引用、在权限内且有效的段落。暂停生成答案，转资料负责人确认。',[['检索身份',s.role],['可用引文','0 条'],['已排除','失效和未授权资料']]]
  return ['找到一处现行依据',d[3],[['来源',d[1]],['可见范围',d[2]],['排除','旧版第 6 页']]]
 }
 const ids=s.code.split('、'),seen=new Set(),done=[],again=[],failed=[]
 let stopped=false
 for(const v of ids){
  if(stopped)continue
  if(seen.has(v)){again.push(v);continue}
  if(v==='B'&&s.interrupt==='B 写入前中断'){stopped=true;continue}
  done.push(v);seen.add(v)
  if(v==='B'&&s.interrupt==='B 已回执后中断')stopped=true
 }
 const first=[...done]
 if(s.retry==='带原编号重试'&&stopped){
  for(const v of ids)if(!seen.has(v)){done.push(v);seen.add(v)}
 }
 const left=[...new Set(ids.filter(v=>!seen.has(v)))]
 return [left.length?'有 '+left.length+' 笔待恢复':'有效编号全部有回执',`本批 ${ids.length} 行，${new Set(ids).size} 个不同编号。${stopped?'模拟任务曾中断。':'首轮无中断。'}当前回执共 ${done.length} 张。`,[['首轮回执',first.join('、')||'无'],['重试新增',done.slice(first.length).join('、')||'无'],['待处理',left.join('、')||'无'],['全部回执',done.map(t=>'R-'+t).join('、')]]]
}
export function bindLab(){
 const f=$('[data-offer-run]')
 if(!f)return
 const update=()=>{
  const out=$('[data-offer-response]')
  if(!f.checkValidity()){out.textContent='请填写范围内的整数，输入完整后重新核对。';return}
  const [title,body,pairs]=labOutput(f.dataset.offerRun,Object.fromEntries(new FormData(f)))
  out.innerHTML=`<b>${esc(title)}</b><p>${esc(body)}</p><dl>${pairs.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`
 }
 f.onsubmit=e=>e.preventDefault()
 f.onreset=()=>setTimeout(update,0)
 f.oninput=update;update()
}
