import {model as M,amount as N,choice as C,entry as T,report as R,words,unique,ask,number as fmt,round,mismatch} from './schema.js'
export default [
M(16,'试样夹持评估台','只有薄膜宽度，能确定力值档吗？','登记薄膜试条|拆分试宽与力值|筛选演示档位|试验工程师核夹面|交接试样评估单',
'试条宽度用于核对夹面。演示表按 50、100、200、500 N 筛选不低于预计力的档位，不能把宽度换算成载荷。适用精度和夹具由工程师另核。',
'用夹具不合、载荷未知及超出样表的旧询问单测试。记录误给出档位的笔数，以及工程师复核每单耗时。',
[N('width','试条宽',20,'mm',100),C('load','预计最大力','未提供|35 N|90 N|180 N|600 N'),C('jaw','夹面有效宽','未核实|15 mm|25 mm|50 mm'),C('texture','试样表面','光滑薄膜|带涂层，待测')],
{load:'90 N',jaw:'25 mm'},{load:'600 N',jaw:'15 mm'},d=>{
 const force=parseInt(d.load)||0,jaw=parseInt(d.jaw)||0,band=force?[50,100,200,500].find(v=>v>=force):null
 return R([!force?'请提供预计最大力':!band&&'力值超出这份演示目录',!jaw?'需夹面尺寸':jaw<d.width&&'夹面窄于试条',d.texture!=='光滑薄膜'&&'需补做夹持试验'],
 [['试条宽',d.width+' mm'],['夹面余宽',jaw?jaw-d.width+' mm':'待核'],['预计力',d.load],['样表候选',band?band+' N':'暂不列档']],
 x=>ask(x,`宽 ${d.width} mm，预计最大力 ${force} N。请复核演示候选 ${band} N 的力值精度和夹持表现。`),{force,jaw,band:band||0})
}),
M(17,'线束双稿尺','邮件多了 10 毫米，应该按哪个长度打样？','提取邮件和图纸|对齐长度基准|比较两份尺寸|工程与客户签认|交接线束样单',
'两版先统一到毫米，按同一测量基准相减。只有客户指定依据且端子版本确定，才计算样单的名义总长度，不含裁切损耗。','按客户签认单逐项核对线长、端子版和样件数，统计冲突误合并率。未签认的冲突不得生成裁线总量。',
[N('mail','邮件长度',260,'mm',3000),N('drawing','图纸长度',250,'mm',3000),C('source','客户采信','待确认|按邮件|按图纸'),C('end','端子版本','待核对|A 版|B 版'),N('qty','样件',10,'根',10000)],
{source:'按图纸',end:'B 版'},{source:'待确认',mail:280},d=>{
 const delta=d.mail-d.drawing,chosen=d.source==='按邮件'?d.mail:d.source==='按图纸'?d.drawing:0
 return R([!chosen&&(delta?'两份长度相差 '+Math.abs(delta)+' mm，需指定依据':'尚未签认长度依据'),d.end==='待核对'&&'端子版次需核准'],
 [['邮件减图纸',(delta>0?'+':'')+delta+' mm'],['样件线规','22 AWG'],['采用尺寸',chosen?chosen+' mm':'待定'],['总长草值',chosen&&d.end!=='待核对'?round(chosen*d.qty/1000)+' m':'暂不汇总']],
 x=>ask(x,`${d.source}记录 ${chosen} mm，22 AWG，端子 ${d.end}，共 ${d.qty} 根。请核样后再排产。`),{delta,chosen})
}),
M(18,'PCBA 增项清单','客户临时加了烧录，原报价还缺哪些项？','读取原始询价|登记追加条款|拆分烧录与替代料|工艺和商务核时|生成增项核对单',
'把客户邮件中的变更追加到原始范围，原报价保留。版本、接口、验收资料和替代料审批各自校验，不能用一项书面同意覆盖其余条件。','按原始邮件中的追加条款作分母，统计正确归入增项的条款数。核对未获书面同意的替代料是否保持冻结。',
[C('service','追加工序','烧录＋测试|仅测试|不追加'),C('file','程序与接口','待明确|V2 / 接口 A|V3 / 接口 B'),C('test','测试要求','未附|限值及报告齐备'),C('part','物料调整','拟替代，未签字|原料号不变|替代已书面批准')],
{file:'V2 / 接口 A',test:'限值及报告齐备',part:'原料号不变'},{part:'拟替代，未签字'},d=>{
 const burn=d.service==='烧录＋测试',test=d.service!=='不追加',lock=d.part.startsWith('拟替代')
 return R([burn&&d.file==='待明确'&&'补程序版本和接口',test&&d.test==='未附'&&'补测试限值及报告要求',lock&&'替代料须取得书面批准'],
 [['新增工序',d.service],['烧录依据',burn?d.file:'不适用'],['报告',test?d.test:'不适用'],['替代状态',d.part]],
 x=>ask(x,`工序变更记录为“${d.service}”，${burn?d.file+'。':''}物料处理为“${d.part}”。请工程核工时、商务重审价格。`),{burn,test,lock})
}),
M(19,'扫码工单分流台','纸面能读，手机屏幕读不出，就要返修吗？','对照两个载体|补机型和码制|检查读码范围|客服核验测试|输出分流记录',
'同一测试码分别在纸面和屏幕上试读。机型范围不明时先补资料，已知仅支持一维码时不推断硬件故障。返修评估始终保留人工判断。','让售后给测试问题预先标注分类，对照建议去向。记录错误返修数，缺机型的样本不得直接判定故障。',
[C('model','演示机型','未提供|D1 一维|D2 影像二维'),C('code','同一测试码','QR 码|Code 128'),C('paper','纸面','读出|失败|未试'),C('phone','屏幕','失败|读出|未试'),C('config','配置记录','待补|已附')],
{model:'D2 影像二维',config:'已附'},{model:'D1 一维',code:'QR 码'},d=>{
 const conflict=d.model==='D1 一维'&&d.code==='QR 码',missing=d.model==='未提供'||d.config==='待补'||[d.paper,d.phone].includes('未试')
 const route=missing?'资料补齐':conflict?'复核码制范围':d.phone==='读出'&&d.paper==='读出'?'记录复现条件':d.paper===d.phone?'转人工检测评估':'核查不同载体'
 return R([d.model==='未提供'&&'请补机型铭牌',d.config==='待补'&&'请提供配置记录',[d.paper,d.phone].includes('未试')&&'未完成同码测试',conflict&&'模拟一维配置与 QR 码不符'],
 [['测试码',d.code],['纸面 / 屏幕',d.paper+' / '+d.phone],['建议去向',route],['返修','人工决定']],
 x=>ask(x,`${d.model} 使用同一 ${d.code}，纸面${d.paper}、屏幕${d.phone}。请售后${route}，暂不作故障结论。`),{route})
}),
M(20,'国际货运箱规台','8 箱货，尺寸单位差一个字会差多少？','读取邮件箱规|确认单位及总重口径|换算立方米|操作员核包装|生成标准询价字段',
'把每一边换成米，再乘箱数。总毛重和单箱重分列处理。若未提供尺寸单位，不计算体积。体积不等于计费重量。','对 cm、mm、inch 和未说明单位四种样本分别复算。逐单核对立方米与千克，缺单位直接给数值的样本一律退回。',
[N('count','箱数',8,'箱',999),N('l','箱长',45,'',5000,0.1,0.1),N('w','箱宽',30,'',5000,0.1,0.1),N('h','箱高',25,'',5000,0.1,0.1),C('unit','尺寸单位','未说明|cm|mm|inch'),N('kg','毛重',96,'kg',50000,0.1,0.1),C('mass','重量口径','整票|每箱|未说明')],
{unit:'cm'},{mass:'未说明',unit:'mm'},d=>{
 const ratio=({cm:0.01,mm:0.001,inch:0.0254})[d.unit],v=ratio?d.count*d.l*d.w*d.h*ratio**3:null,kg=d.mass==='未说明'?null:d.kg*(d.mass==='每箱'?d.count:1)
 const total=v===null?'待提供单位':v<0.000001?'< 0.000001 m³':round(v,6)+' m³'
 return R([!ratio&&'请说明长宽高单位',kg===null&&'毛重是整票还是单箱'],
 [['外箱',`${d.l} × ${d.w} × ${d.h} ${d.unit}`],['合计体积',total],['总毛重',kg===null?'待确认':fmt(kg)+' kg'],['箱数',d.count+' 箱']],
 x=>ask(x,`共 ${d.count} 箱，外包装体积合计 ${total}，总毛重 ${fmt(kg)} kg。请操作员核对包装及航线后询价。`),{total,kg})
})]
