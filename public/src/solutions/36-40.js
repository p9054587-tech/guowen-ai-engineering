import {model as M,amount as N,choice as C,entry as T,report as R,words,unique,ask,number as fmt,round,mismatch} from './schema.js'
export default [
M(36,'礼盒版本树','只改蓝卡，怎样让红卡和说明书保持原版？','盘点旧版文件|定位蓝卡指令|隔离同名旧稿|印前复核三项|生成拼版文件清单',
'本次客户只批准用蓝卡 B3 替换 B2。将订单拆成独立版次，先比对批注的适用物料，再检查未获授权的联动改动。',
'在同名目录中混入旧蓝卡和未经确认的说明书新版，按物料逐项核对签样版。要求未授权变更无误放行。',
[C('blue','蓝色彩卡','B2 旧版|B3 新版'),C('red','红色彩卡','R1 签样|R2 未签样'),C('book','说明书','M4 签样|M5 未签样'),C('old','同名蓝卡 B2','仍在拼版目录|已转历史目录')],
{blue:'B3 新版',old:'已转历史目录'},{book:'M5 未签样'},d=>{
 const parts=[d.blue,d.red,d.book],checks=['B3','R1','M4'].map((v,i)=>parts[i].startsWith(v))
 return R([!checks[0]&&'蓝卡应选 B3',!checks[1]&&'红卡没有新授权',!checks[2]&&'说明书未获变更授权',d.old.startsWith('仍')&&'请将同名 B2 转入历史目录'],
 [['蓝卡',d.blue],['红卡',d.red],['说明书',d.book],['旧稿',d.old]],
 x=>ask(x,'拟拼版文件为蓝卡 B3、红卡 R1、说明书 M4。只替换蓝卡，历史 B2 隔离保留，请主管核签样。'),{parts,checks})
}),
M(37,'海外耗材答疑台','15 毫米标签带，包装宽度能证明适配吗？','提取经销商问题|核标签机地区版|交叉比对耗材编码|渠道支持查手册|交接英文答复',
'模拟 L-1 有两个地区版。相同宽度只能用于初筛，地区、耗材编码、宽度和标签机必须同时匹配。演示型号与品牌真实目录无关。',
'给相同宽度的不同编码和不同地区版本分别出题。按正确保留后缀的英文回复数除以总回复数，记录错配断言。',
[C('model','机身型号','仅 L 系列|L-1|L-2'),C('region','区域版','待核实|EU|US'),N('width','标签宽度',15,'mm',50,5),C('code','耗材编码','只见包装|E15|U15|E12')],
{model:'L-1',region:'EU',code:'E15'},{code:'U15'},d=>{
 const db=[['L-1','EU',15,'E15'],['L-1','US',15,'U15'],['L-2','EU',12,'E12']]
 const hit=db.find(x=>x[0]===d.model&&x[1]===d.region&&x[2]===d.width&&x[3]===d.code)
 return R([d.model==='仅 L 系列'&&'请补拍机身完整型号',d.region==='待核实'&&'请确认地区版',d.code==='只见包装'?'请提供耗材编码':!hit&&'型号、区域、带宽与耗材未同时命中'],
 [['设备',d.model],['区域',d.region],['带宽',d.width+' mm'],['目录',hit?hit[3]+' · 候选':'等候核对']],
 hit?`The demo list pairs ${d.model} (${d.region}) with ${d.code}, ${d.width} mm. Our channel team will check the manual before confirming.`:`Please send a photo of the device label, region and roll code. A width of ${d.width} mm alone cannot confirm compatibility.`,{db,hit:!!hit})
}),
M(38,'建材受理预检','标签写 M-12，附件写 M-21，哪一份要退回？','识别砂浆类别|核下载表单|逐字符比较批次|受理员重查实物|输出受理核对单',
'区分普通砂浆与保温砂浆表单，分别保留样品标签和附件中的批次，不推断正确一方。材料类别不明先交受理人员判断。',
'按真实受理意见分别计算选表正确率和批次差异检出率。用尾号互换、材料同名及重复批号测试，错批样本不得直接入账。',
[C('material','材料','普通砂浆|建筑保温砂浆|混凝土'),C('form','申请表','砂浆委托单|建筑保温砂浆|混凝土委托单'),T('label','样品标签批次','M-12'),T('file','附件批次','M-21')],
{file:'M-12'},{material:'建筑保温砂浆'},d=>{
 const expected={'普通砂浆':'砂浆委托单','建筑保温砂浆':'建筑保温砂浆','混凝土':'混凝土委托单'}[d.material],same=d.label===d.file
 const diff=Array.from({length:Math.max(d.label.length,d.file.length)},(_,i)=>d.label[i]!==d.file[i]?i+1:0).filter(Boolean)
 return R([d.form!==expected&&'应复查 '+expected+' 表单',!same&&'样品标签与附件的批次不一致'],
 [['建议表单',expected],['标签',d.label],['附件',d.file],['差异字符',diff.length+' 个']],x=>ask(x,`${d.material}样品批次 ${d.label}，标签和附件相符，待受理员对照实物与检测范围。`),{expected,diff})
}),
M(39,'渠道选型练习室','现场未说明供电方式，下一步该怎么选？','发放总线情境题|识别已知条件|判断能否选型|培训师核答案|保存练习反馈',
'模拟培训题中，A 仅表示总线取电候选，B 表示需辅助供电的候选。这是信息完整性练习，不提供设备设计、接线或安装结论。',
'分别用缺条件和条件齐备的题目检测渠道理解，记录首次作答正确率和补问命中率。实际选型需由工程师复核资料。',
[C('site','题设 · 供电条件','未提供|仅总线条件|已确认辅助供电需求'),C('answer','学员作答','直接选 A|直接选 B|先补问|A 交工程复核|B 交工程复核'),C('source','引用依据','凭经验|培训资料 P.06|培训资料 P.09')],
{site:'仅总线条件',answer:'A 交工程复核',source:'培训资料 P.06'},{site:'已确认辅助供电需求'},d=>{
 const askFirst=d.site==='未提供',aux=d.site==='已确认辅助供电需求',right=askFirst?'先补问':aux?'B 交工程复核':'A 交工程复核',source=aux?'培训资料 P.09':'培训资料 P.06'
 const correct=d.answer===right
 return R([!correct&&(askFirst?'先确认电源条件，不能直接指定系列':'学员选择与题设或审核要求不符'),d.source!==source&&'请回看'+source],
 [['学员选择',d.answer],['应走路径',right],['依据',source],['练习反馈',correct&&d.source===source?'本题通过':'请重试']],
 x=>ask(x,askFirst?'已识别信息缺口。先询问现场负责人，补充条件后再选候选。':`本题路径正确，${right}。培训结果不可直接用于工程选型。`),{askFirst,aux,right,correct})
}),
M(40,'RTK 版本定位台','现场只发一张旧截图，客服该翻哪版手册？','登记主机与手簿|提取软件版本|过滤手册修订号|技术支持核对适配|交出版本追溯单',
'虚构索引中按主机、手簿、控制软件三项找文档，再比对截图版本。旧截图只作线索，不能单独支撑操作答复。','混入跨手簿、遗漏版本和旧截图的问答。按人工核准的文档版本与页码共同匹配数计准确率，另看无匹配时的人工升级率。',
[C('host','演示主机','R-A|R-B'),C('pad','手簿型号','未记录|H1|H2'),C('version','控制软件','未提供|V2.3|V3.0'),C('shot','引用资料','截图 R1|手册 R2|手册 R3')],
{pad:'H2',version:'V3.0',shot:'手册 R3'},{pad:'H1'},d=>{
 const hit=({'R-A/H1/V2.3':['手册 R2','P.24'],'R-A/H2/V3.0':['手册 R3','P.31'],'R-B/H2/V3.0':['手册 R3','P.45']})[[d.host,d.pad,d.version].join('/')],match=hit&&hit[0]===d.shot
 const unknown=d.pad==='未记录'||d.version==='未提供'
 return R([d.pad==='未记录'&&'请补手簿铭牌',d.version==='未提供'&&'请补控制软件版本',!unknown&&!hit&&'样例索引无此组合',hit&&!match&&'引用资料与命中版本不一致'],
 [['组合',d.host+' / '+d.pad],['控制软件',d.version],['候选',hit?.[0]||'未定位'],['可复核页',match?hit[1]:'暂不引用']],
 x=>x.length?'请补主机与手簿铭牌、软件版本页及对应资料。旧截图不能单独作为依据。':`模拟资料 ${hit[0]} ${hit[1]} 对应 ${d.host}、${d.pad}、${d.version}。请技术支持复核适配后再答复。`,{hit:hit||[],match:!!match})
})]
