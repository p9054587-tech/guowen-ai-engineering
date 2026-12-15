import {model as M,amount as N,choice as C,entry as T,report as R,words,unique,ask,number as fmt,round} from './schema.js'
export default [
M(1,'彩盒打样台','一张参考图，离打样还差什么？','接收彩盒询盘|折算成品三边|查纸材与印后工艺|跟单核样与费用|签出打样需求单',
'把成品尺寸、纸种和表面效果分列。参考图只作视觉依据，不能据此推断纸张克重或直接报出打样费。',
'将跟单标出的缺项作为答案，用正确命中的缺项数除以实际缺项数。另计每单整理时间，误把参考图当工艺要求的样本须退回。',
[N('l','成品长',180,'mm',600),N('w','宽',120,'mm',500),N('h','高',60,'mm',400),N('qty','首单',2000,'个'),C('paper','纸张克重','待确认|300 g/m² 白卡|350 g/m² 白卡|400 g/m² 白卡'),C('finish','印后工艺','按图，未说明|哑膜|亮膜＋烫金|无特殊工艺'),C('due','样品交期','7 天|12 天|未确认',2)],
{paper:'350 g/m² 白卡',finish:'哑膜',due:'7 天'},{finish:'按图，未说明'},
d=>{
 const dim=`${d.l} × ${d.w} × ${d.h} mm`,qty=fmt(d.qty)+' 个'
 return R([d.paper==='待确认'&&'纸种和克重尚未给出',d.finish.startsWith('按图')&&'请指明覆膜或烫金要求',d.due==='未确认'&&'还需确认样品交期'],
 [['折叠盒',dim],['首单数量',qty],['纸材',d.paper],['印后',d.finish],['交期',d.due]],
 a=>`折叠彩盒 ${qty}，成品 ${dim}。`+ask(a,`拟按${d.paper}、${d.finish}准备样品，期望${d.due}。请跟单核实费用及排期。`))
}),
M(2,'BOM 位号检查器','同一个 R12，为什么报出了两种价格？','读取两条 BOM 行|统一 Ω 与 kΩ|按装配位号查重|工程师核原理图|移交报价复核表',
'先看两条记录是否装配，再将 kΩ 换成 Ω。相同位号同值也不能累加数量。DNP 是本版本不装配的行，保留记录但不计入用量。',
'将错误阻值、同值重复、跳装和不同位号混排。以工程师标出的冲突位号为分母核对漏检率，另查跳装行是否被错误计价。',
[N('a','第 8 行 · R12',10,'kΩ',1000,0,0.001),T('ref','第 17 行位号','R12'),N('b','第 17 行阻值',1,'',1000000,0,0.001),C('unit','电阻单位','kΩ|Ω'),C('mount','第 17 行装配','装配|DNP 跳装')],
{ref:'R13'},{ref:'R12',unit:'Ω',b:10000},
d=>{
 const ref=d.ref.toUpperCase(),a=Math.round(d.a*1000000)/1000,b=+(d.b*(d.unit==='kΩ'?1000:1)).toFixed(3),active=d.mount==='装配',same=ref==='R12'&&active,valid=/^R[1-9]\d{0,4}$/.test(ref)
 const verdict=!valid?'位号格式待核':!active?'第 17 行不计用量':same?(a===b?'同值重复':'阻值冲突'):'两个独立位号'
 return R([!valid&&'请输入 R 加正整数的电阻位号',same&&(a===b?'R12 同值重复，须核对导出行':'R12 第 8 行和第 17 行阻值不一致')],
 [['第 8 行','R12 · '+fmt(a)+' Ω'],['第 17 行',ref+' · '+fmt(b)+' Ω'],['判断',verdict],['待核用量',!valid||same?'暂不汇总':active?'2 只':'1 只']],
 x=>x.length?`${x.join('。')}。请核对原理图与装配版，暂缓报价。`:`R12 按 ${fmt(a)} Ω 记录，${ref} ${active?'按 '+fmt(b)+' Ω 记录':'列为 DNP'}。请工程师签认后转报价。`,{ref,a,b,same,active,verdict})
}),
M(3,'送样登记簿','申报三件，为什么只能登记两件？','读取委托数量|拆分标签清单|校验唯一编号|收样员核实实物|生成收样核对记录',
'编号保持原样。样品件数与独立编号数交叉核对，遇到手写 O/0、Z/2 先对原件。通过不代表样品满足具体检测项目的数量要求。',
'将短件、重复标签和易混编号分别混入留样，按管理员实点结果查错收件数，再记录每单补件轮次。',
[N('count','委托件数',3,'件',60),T('ids','标签编号，用逗号隔开','S-01, S-02',true),C('kind','标签形式','打印标签|手写，尚未核字|已对照原件'),C('form','申请表','已附|缺附件')],
{ids:'S-01, S-02, S-03'},{ids:'S-01, S-02, S-02',kind:'手写，尚未核字'},
d=>{
 const ids=words(d.ids),n=new Set(ids).size,amb=ids.filter(s=>/[0OZ2]/.test(s))
 return R([!ids.length&&'未找到样品编号',!unique(ids)&&'标签含重复编号',n!==d.count&&`申报 ${d.count} 件，独立编号 ${n} 个`,d.kind.startsWith('手写')&&amb.length&&'请核对手写的 0/O 和 2/Z',d.form==='缺附件'&&'补交检测申请表'],
 [['申报',d.count+' 件'],['独立编号',n+' 个'],['数量差',Math.abs(d.count-n)+' 件'],['申请表',d.form]],x=>ask(x,'委托数量与标签数相符，请收样员按编号逐件验物，并核实检测项目。'),{ids,n})
}),
M(4,'双语制袋工单','38 厘米，含不含封口翻边？','读取英文询盘|拆分袋身与翻边|比对中英尺寸|外贸跟单复核|交出双语打样单',
'英文来件的长度保留原值。只在客户确认长度口径后换算袋身和总长，两个语言版本共用同一组数值。',
'由跟单逐项核准尺寸、封口、膜厚、色数和数量。以中英都正确的字段数除以可核对字段数，任何未经确认的规格不得进入打样。',
[N('w','Width · 袋宽',28,'cm',150,1,0.1),N('l','Length · 标称长',38,'cm',200,1,0.1),C('mode','长度口径','未说明|总长含翻边|仅袋身'),N('lip','Flap · 翻边',5,'cm',25,1,0.1),C('gauge','膜厚','待确认|50 μm|60 μm|75 μm'),N('qty','数量',5000,'只')],
{mode:'总长含翻边',gauge:'60 μm'},{l:4,lip:5},
d=>{
 const unknown=d.mode==='未说明',body=unknown?null:+round(d.mode==='仅袋身'?d.l:d.l-d.lip),valid=body>0,thin=d.gauge==='待确认'
 const detail=valid?`${d.w} × ${body} + ${d.lip} cm`:'待确认',q=fmt(d.qty)
 return R([unknown&&'需明确是否含翻边',!unknown&&!valid&&'含翻边的总长须大于翻边',thin&&'需确认单层膜厚'],
 [['袋宽 × 袋身＋翻边',detail],['总长',valid?round(body+d.lip)+' cm':'待确认'],['膜厚',d.gauge],['印刷与数量','双色 · '+q+' 只']],
 x=>`${q} two-colour mailers. `+(x.length?[unknown?'Does the '+d.l+' cm length include the flap?':!valid?'Please recheck the length and flap dimensions.':'',thin?'Please confirm the film thickness.':''].filter(Boolean).join(' '):`Please check the sample specification: ${detail} (width × body + flap), film ${d.gauge}. Sampling charges pending review.`),{body,valid})
}),
M(5,'机加报价准备台','邮件改了材料，图纸还能直接用吗？','归档图纸和邮件|核材料与版次|标记配合面公差|工艺工程师签认|生成报价准备单',
'材料、表面处理、配合面与版次分别追溯到附件。公差仅记录客户要求。工时、加工能力和价格必须由负责工程师核准。',
'把未标公差、旧图和材料冲突单独留样，用误交给报价的异常单数除以异常单总数。记录每单从打开附件到完成复核的用时。',
[C('drawing','PDF 材料','6061|7075|未注明'),C('mail','邮件材料','6061|7075|仅写铝合金',2),N('qty','数量',50,'件'),C('tol','配合面公差','未标注|±0.05 mm|±0.02 mm'),C('rev','签认版次','待指定|B 版|C 版'),C('coat','表面处理','黑色阳极氧化|本色阳极氧化|待确认')],
{tol:'±0.02 mm',rev:'C 版',mail:'6061'},{mail:'7075'},
d=>{
 const bad=d.mail!=='仅写铝合金'&&d.drawing!==d.mail
 return R([d.drawing==='未注明'&&'图纸未写明牌号',bad&&'邮件和图纸牌号不符',d.tol==='未标注'&&'请在配合面标注公差',d.rev==='待指定'&&'请指定审批版次',d.coat==='待确认'&&'还需表面处理说明'],
 [['支架',d.qty+' 件 · '+d.rev],['铝材',bad?'牌号冲突':d.drawing],['配合面 A',d.tol],['表面',d.coat]],x=>ask(x,`${d.rev} · ${d.drawing} 铝支架 ${d.qty} 件，A 面 ${d.tol}，${d.coat}。请工艺工程师核算工时。`),{bad})
})]
