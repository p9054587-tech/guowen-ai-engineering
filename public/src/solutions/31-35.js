import {model as M,amount as N,choice as C,entry as T,report as R,words,unique,ask,number as fmt,round,mismatch} from './schema.js'
export default [
M(31,'到门费用边界表','报价写着“到门”，哪些费用仍得问清？','登记服务终点|拆分运输段|核清关与另计项目|航线商务确认|拟定费用说明',
'海运、目的地清关、税费和末端派送分别写明是否包含。到门只表示服务终点，不推断税费承担。此处演示沟通范围，不计算税额。','把客户确认的报价分项作为标准，统计包含和另计分类准确率。任一项未知时不得生成全包承诺。',
[C('sea','海运','已含|另计|待核'),C('customs','清关服务','待核|已含|另计'),C('tax','税费承担','待核|收货方|发货方'),C('door','末端派送','已含|另计|未覆盖'),C('term','时效与有效期','未核对|已核对')],
{customs:'另计',tax:'收货方',term:'已核对'},{door:'未覆盖'},d=>{
 const items=[['海运',d.sea],['清关服务',d.customs],['税费承担',d.tax],['末端派送',d.door]]
 return R([...items.filter(([,v])=>v==='待核').map(([k])=>k+'尚未约定'),d.door==='未覆盖'&&'末端派送未覆盖，到门范围不完整',d.term==='未核对'&&'需确认时效与报价有效期'],items,
 x=>items.map(([k,v])=>k+' '+v).join('，')+'。'+ask(x,'请确认分项范围和书面有效期，另计项目须单列。'),{items})
}),
M(32,'试验箱手册索引','两本手册都写着同一系列，该翻哪一页？','读取设备批次|检索模拟修订记录|隔离不适用版本|维护负责人复查|签出资料定位单',
'新版本未必适用于旧机。按模拟批次和资料修订记录先筛系列，再查目录位置，不能从其他批次借用维护周期。','把新旧批次交叉搭配，按售后给出的标准资料核验版本和页码。缺批次时查看是否正确转人工。',
[C('model','演示设备','LAB-T|LAB-H'),C('batch','铭牌批次','未提供|A 批|B 批'),C('rev','手头资料','纸本 R1|电子 R2|来源不明'),C('topic','查阅内容','清洁条目|保养记录表')],
{batch:'B 批',rev:'电子 R2'},{batch:'A 批'},d=>{
 const index={'A 批':'纸本 R1','B 批':'电子 R2'}[d.batch],hit=index===d.rev&&d.model==='LAB-T'
 const page=hit?'模拟 P.'+((index==='纸本 R1'?22:28)+(d.topic==='清洁条目'?0:4)):'待查'
 return R([d.model!=='LAB-T'&&'此系列未编入模拟库',!index?'请补铭牌批次':index!==d.rev&&'当前批次与手册版本不符'],
 [['批次',d.batch],['适用资料',d.model==='LAB-T'&&index||'待查'],['检索条目',d.topic],['定位',page]],
 x=>ask(x,`请复核 ${d.model} ${d.batch} 对应的 ${d.rev}，${d.topic} 位于 ${page}。实际周期由售后确认。`),{index:index||'待查',hit,page})
}),
M(33,'读码接入对照台','扫描头是 USB，应用为什么仍在等串口数据？','记录载体和码制|核连接接口|对照应用接收方式|集成人员查适配|形成联调准备表',
'接口形式和程序期望分开记录。本模拟仅接受 USB 键盘输入或 RS232 串口两组已登记路径，其他组合需要进一步查证。','用接口同名但协议不同的工单做反例。核对文档分支和冲突命中率，不把转接可能性记成已适配。',
[C('code','目标码制','QR Code|DataMatrix|待确认'),C('surface','载体','屏幕|纸质|未说明'),C('port','设备接口','USB|RS232'),C('protocol','主机接收','串口协议|键盘输入|未确认'),C('doc','接口说明','待补|已核版')],
{port:'RS232',doc:'已核版'},{port:'USB',protocol:'串口协议'},d=>{
 const valid=(d.port==='USB'?'键盘输入':'串口协议')===d.protocol
 return R([d.code==='待确认'&&'请标明码制',d.surface==='未说明'&&'请确认载体',!valid&&'物理接口与接收方式不在同一演示路径',d.doc==='待补'&&'还需有效接口说明'],
 [['目标',d.surface+' · '+d.code],['物理接口',d.port],['应用期望',d.protocol],['文档分支',valid&&d.doc==='已核版'?d.port+' 联调表':'人工复核']],
 x=>ask(x,`${d.surface} ${d.code}，计划用 ${d.port} 对接${d.protocol}。请集成人员核对设备配置与主机环境。`),{valid})
}),
M(34,'DMX 通道对照台','台档比灯具少四个通道，差异在哪里？','登记演示灯具模式|读取控制台台档|计算通道区间|灯光师核版本|交付模式对照表',
'灯具 SIM-L 使用虚构的 12 或 16 通道，区别于官网 YLMH206。通道区间含首尾，结束地址为起始地址加占用数减一。示意只比较资料，不写入控制台。',
'将同模式、错模式、跨 512 边界的台档混入留样，核对差异通道数量和地址范围。任何越界或未核版本均退回。',
[C('light','SIM-L 灯具','16 通道|12 通道'),C('desk','控制台台档','12 通道|16 通道'),N('start','起始地址',101,'',512),C('rev','台档修订号','未核对|已核对')],
{desk:'16 通道',rev:'已核对'},{start:498},d=>{
 const a=parseInt(d.light),b=parseInt(d.desk),end=d.start+a-1,edge=d.start+Math.max(a,b)-1,delta=Math.abs(a-b)
 return R([delta&&'台档与灯具相差 '+delta+' 个通道',edge>512&&'超出模拟单域的 512 个地址',d.rev==='未核对'&&'尚未核对台档版本'],
 [['灯具占用',d.start+'–'+end],['台档占用',d.start+'–'+(d.start+b-1)],['差异',delta+' 个通道'],['模拟域',edge>512?'超出边界':'范围内']],
 x=>ask(x,`SIM-L 两边均为 ${a} 通道，占用 ${d.start}–${end}。请灯光师复核台档及现场分配。`),{a,b,end,delta})
}),
M(35,'光束角比较器','固定 25° 和 10°–40° 变焦，英文该怎么报？','录入三款灯具|分离定焦与变焦|核对角度口径|外贸专员审英文|生成参数比较表',
'以三款虚构灯具演示固定角和变焦上下限。只有同为光束角且来源版本核对后，才放入英文比较稿。图形为示意，不评估照度。','请产品专员逐项对照原参数表、单位与页码。统计上下界颠倒、漏掉变焦范围或混用场角的错误数。',
[N('a','A 定焦',25,'°',80),N('b','B 定焦',45,'°',80),N('lo','C 最小角',10,'°',80),N('hi','C 最大角',40,'°',80),C('basis','参数口径','待确认|均为光束角|含场角'),C('docs','版本核对','未核对|已核对')],
{basis:'均为光束角',docs:'已核对'},{lo:50},d=>{
 const range=d.hi>d.lo,ok=d.basis==='均为光束角'&&d.docs==='已核对'&&range
 return R([!range&&'变焦上限须大于下限',d.basis!=='均为光束角'&&'请统一光束角口径，不能混用场角',d.docs!=='已核对'&&'请核原文件版本'],
 [['A · P.02',d.a+'° 固定'],['B · P.04',d.b+'° 固定'],['C · P.07',range?d.lo+'°–'+d.hi+'° 变焦':'范围错误']],
 ok?`Beam angles: A is fixed at ${d.a}°, B at ${d.b}°, while C zooms from ${d.lo}° to ${d.hi}°. Please verify the final configuration.`:'Please confirm the current data sheets, zoom limits and angle definitions before comparing the three fixtures.',{range})
})]
