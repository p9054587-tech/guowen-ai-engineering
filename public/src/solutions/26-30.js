import {model as M,amount as N,choice as C,entry as T,report as R,words,unique,ask,number as fmt,round,mismatch} from './schema.js'
export default [
M(26,'往返器材核销台','数量对得上，回来的是同一台设备吗？','导入出程装箱表|对齐回程序列号|标记缺回与多回|操作员核铭牌|形成展演差异单',
'按去除多余空格并统一大小写的序列号逐一核对，保留前导零。两表总数相同不能替代身份核验。任何更换设备都需人工另行登记。',
'给两张数量相同的装箱表调换两个尾号，再加一条重复号。以人为核对出的差异序列号为分母统计命中率，确认不会相互抵消。',
[T('out','去程序列号','DEMO-C07\nDEMO-L12\nDEMO-M19',true),T('back','回程序列号','DEMO-C70\nDEMO-M19\nDEMO-L12',true),C('route','场次','珠海 / 澳门|珠海 / 香港')],
{back:'DEMO-C07\nDEMO-M19\nDEMO-L12'},{back:'DEMO-C07\nDEMO-M19\nDEMO-L12\nDEMO-L12'},d=>{
 const out=words(d.out),back=words(d.back),lost=out.filter(s=>!back.includes(s)),extra=back.filter(s=>!out.includes(s))
 return R([(!out.length||!back.length)&&'两份清单都要有有效序列号',!unique(out)&&'去程有重复号',!unique(back)&&'回程有重复号',lost.length&&'未匹配回程 '+lost.join('、'),extra.length&&'未匹配去程 '+extra.join('、')],
 [['去程 / 回程',out.length+' 件 / '+back.length+' 件'],['缺回',lost.join('、')||'无'],['多回',extra.join('、')||'无']],
 x=>ask(x,`${d.route}，${out.length} 件器材序列号双向匹配。请逐件核对铭牌并保留签收记录。`),{out,back,lost,extra})
}),
M(27,'冷水机资料分流','报警截图来自另一系列，还能按图回复吗？','登记铭牌系列|提取截图版本|核手册和报警编号|售后复核资料|交接报警资料卡',
'仅用虚构机型和示意页码定位资料，不输出维修步骤。机型、资料版和报警记录缺一项均进入人工队列，实机以厂家提供的资料为准。',
'为错误系列、缺铭牌和旧版截图分别保留工单。统计正确引用的页数，并检查错误版本是否拦在人工复核前。',
[C('model','机身铭牌','未拍全|SIM-A|SIM-B'),C('doc','截图手册','SIM-B / R2|SIM-A / R3|SIM-A / R1'),C('alarm','示例告警','DEMO-7|DEMO-9|未读清'),C('source','资料出处','转发截图|已核标签入口')],
{model:'SIM-A',doc:'SIM-A / R3',source:'已核标签入口'},{doc:'SIM-B / R2'},d=>{
 const row={'SIM-A':'SIM-A / R3','SIM-B':'SIM-B / R2'}[d.model],match=row===d.doc
 const page=match&&d.source==='已核标签入口'&&d.alarm!=='未读清'?d.alarm==='DEMO-7'?'示例 P.18':'示例 P.21':'未定位'
 return R([!row?'请补完整铭牌':!match&&'手册系列或版本不匹配',d.alarm==='未读清'&&'重新记录报警编号',d.source==='转发截图'&&'需核实标签对应的资料入口'],
 [['机型',d.model],['当前资料',d.doc],['报警编号',d.alarm],['索引',page]],x=>ask(x,`演示索引 ${d.doc}，${d.alarm} 见 ${page}。交厂家售后核实，未提供处理步骤。`),{match,page})
}),
M(28,'连接器针距台','同为六针，1.25 和 1.50 mm 能互换吗？','读针数和结构|核中心距的定义|比对目录与锁扣|工程师核实样品|生成交叉对照卡',
'相邻中心距乘针数减一，得到首末针中心跨度。只看针数无法认定可替代。实物配合、电气参数和锁扣位置仍需工程复核。',
'拿两款针数相同、针距不同的样件交换输入，逐一核对候选和跨度。记录误判为可替换的笔数。',
[N('pins','单排针数',6,'针',12,2),C('pitch','相邻中心距','未测量|1.25 mm|1.50 mm|2.00 mm'),C('latch','锁扣朝向','未确认|上锁|侧锁'),C('type','结构','线对板|线对线')],
{pitch:'1.25 mm',latch:'上锁'},{latch:'侧锁'},d=>{
 const p=parseFloat(d.pitch)||0,span=p?round(p*(d.pins-1),2)+' mm':'待测',code=d.type==='线对板'&&d.pins===6?(p===1.25&&d.latch==='上锁'?'EX-625':p===1.5&&d.latch==='侧锁'?'EX-650':null):null
 return R([!p&&'需实测相邻针中心距',d.latch==='未确认'&&'需确认锁扣方向',p&&d.latch!=='未确认'&&!code&&'模拟表无完全相同的结构'],
 [['结构',d.type+' · '+d.pins+' 针'],['首末中心距',span],['锁扣',d.latch],['候选',code||'未锁定']],x=>ask(x,`模拟候选 ${code}，首末跨度 ${span}。需核验配合端与实物图纸，不作替代承诺。`),{p,span,code})
}),
M(29,'多语手册校稿台','同名中文稿在旁边，怎样只改英文第 8 页？','读取语言与页码|查工作稿修订号|隔离同名旧版|印前确认拼版|输出改稿签核记录',
'以语言、版次和页码锁定一页。客户本次批注的目标是英文 R3 第 8 页。文件同名或修改时间更新均不足以替换获准版本。',
'用中英同名稿、过期英文稿和页码偏移稿测试，统计正确锁定的目标页数。对失配稿检查是否仍保持只读。',
[C('lang','打开的语言','中文 CN|英文 EN'),C('rev','工作文件','R2 旧稿|R3 审核稿'),N('page','所选页',8,'页',12),C('proof','批注位置','英文第 8 页|批注未附')],
{lang:'英文 EN',rev:'R3 审核稿'},{page:9},d=>{
 const en=d.lang==='英文 EN',rev=d.rev.startsWith('R3'),valid=en&&rev&&d.page===8&&d.proof!=='批注未附'
 return R([!en&&'该批注仅限英文稿',!rev&&'工作稿仍是旧版',d.page!==8&&'目标是第 8 页',d.proof==='批注未附'&&'请附原始批注'],
 [['目标','EN / R3 / P.08'],['当前',d.lang.slice(-2)+' / '+d.rev.slice(0,2)+' / P.'+d.page],['中文稿','保持锁定'],['改动',valid?'仅英文第 8 页':'暂不修改']],x=>ask(x,'英文 R3 第 8 页可以进入校对。中文稿及其他页保持原版，请印前核对最终拼版。'),{en,valid})
}),
M(30,'快递附加费比较','一件 112 厘米的包裹，哪条渠道会加收？','提取三边|取最长边|比较两套模拟费则|商务核地址与有效期|出具附加费对照单',
'样例 A 超过 100 cm 加 60 元，B 超过 120 cm 加 90 元，恰好等于阈值不加。这里只算一件的模拟超长费，未含基础运价、偏远费和其他费用。',
'用最长边等于阈值、超出 1 cm 以及调换三边顺序的包裹逐一回算。核对逐件触发条件和附加金额，另记录地址待查项。',
[N('x','边 A',112,'cm',300),N('y','边 B',46,'cm',300),N('z','边 C',28,'cm',300),C('address','地址分区','未核对|常规区域|特殊区域，另核'),C('valid','模拟价表','有效|已过期')],
{address:'常规区域'},{x:120,valid:'已过期'},d=>{
 const max=Math.max(d.x,d.y,d.z),a=max>100?60:0,b=max>120?90:0,valid=d.valid==='有效'
 return R([d.address!=='常规区域'&&'需另核地址附加项',!valid&&'价表已过期，暂不报价'],
 [['最长边',max+' cm'],['A · 超长费',valid?'¥ '+a:'已失效'],['B · 超长费',valid?'¥ '+b:'已失效'],['地址',d.address]],
 x=>ask(x,`最长边 ${max} cm，模拟超长附加费 A 为 ${a} 元、B 为 ${b} 元。基础运价另核。`),{max,a,b,valid})
})]
