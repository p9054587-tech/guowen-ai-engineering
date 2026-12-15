import {model as M,amount as N,choice as C,entry as T,report as R,words,unique,ask,number as fmt,round,mismatch} from './schema.js'
export default [
M(11,'图纸版次锁','B 版图纸和 C 版模型，哪个可以发给车间？','登记附件版本|比对图纸与模型|查客户签认|工程负责人复核|输出放行候选清单',
'文件修改时间不能代替客户签认。二维、三维和获准版本三项吻合后才生成待审记录，过期件只进入隔离清单。','混入后发旧版、同名文件与缺签认的样本，以人工认定不可用的文件为分母，统计错误放行数和核版耗时。',
[T('sku','零件号','WC-208'),C('pdf','二维 PDF','B|C|D'),C('step','三维 STEP','B|C|D',1),C('signed','客户签认','仅称最新版|B|C|D')],
{pdf:'C',signed:'C'},{signed:'B'},d=>{
 const signed=d.signed!=='仅称最新版',hold=[d.pdf!==d.signed&&'PDF '+d.pdf,d.step!==d.signed&&'STEP '+d.step].filter(Boolean)
 return R([d.pdf!==d.step&&'二维和三维版次不一致',!signed?'请指定获准版本':hold.length&&'隔离与签认不符的 '+hold.join('、')],
 [['零件号',d.sku],['二维 / 三维',d.pdf+' / '+d.step],['签认',d.signed],['暂缓文件',hold.length+' 份']],
 x=>ask(x,`${d.sku} 的二维与三维同步为 ${d.signed} 版，客户确认记录相符。请工程师复核尺寸和工艺。`),{hold})
}),
M(12,'海运报价日历','船期晚了三天，旧运价还能用吗？','锁定盐田至鹿特丹|检查箱型口径|对照有效日历|航线商务核价舱|交接运价复核单',
'本模拟价表按开船日判断，起止日均包含。真实业务必须先核合同约定的计价日期与航线，不因日历落在区间内就承诺舱位。','按人工确认的有效性，对起止当日、前日与次日分别验算。只统计错用失效运价的笔数及每单核对时间。',
[N('s','12 月起始日',1,'日',31),N('e','12 月截止日',15,'日',31),N('sail','预计 12 月开船',18,'日',31),C('box','申请箱型','40HQ|20GP|40GP'),C('basis','有效期口径','开船日|进港日|未说明')],
{e:20},{s:21},d=>{
 const bad=d.s>d.e,delta=d.sail-d.e,early=d.s-d.sail
 const label=bad?'日期倒置':d.basis!=='开船日'?'口径待核':delta>0?'晚 '+delta+' 天':early>0?'早 '+early+' 天':'在有效期内'
 return R([bad?'价表起止日倒置':d.basis==='开船日'&&(delta>0||early>0)&&'船期不在价表有效期内',d.box!=='40HQ'&&'模拟价表只有 40HQ',d.basis!=='开船日'&&'需提供相同口径的日期'],
 [['航线','盐田 / 鹿特丹'],['价表','12 月 '+d.s+'–'+d.e+' 日'],['预计离港','12 月 '+d.sail+' 日'],['日期判断',label]],
 x=>ask(x,`1 × ${d.box}，12 月 ${d.sail} 日开船，匹配当前演示有效期。请商务重新核舱位与附加费。`),{label,bad})
}),
M(13,'灌装试机工单','小瓶的公开速度，能直接套到大瓶吗？','录入瓶型和物料|换算每小时目标|核对颗粒与样瓶|工程师安排试机|交接试机参数表',
'每分钟瓶数乘 60 得到每小时目标，再乘单瓶容量并转为升。不同灌装量、黏度、颗粒和瓶口均需独立试机。','以工程师标出的试机资料为准核对漏项，复算每小时目标。任何未经实测就把目标填成设备能力的单据均退回。',
[N('ml','单瓶容量',500,'mL',5000),N('speed','目标速度',30,'瓶/分',300),C('grain','最大颗粒','未提供|2 mm|5 mm|无颗粒'),C('bottle','样瓶','仅有照片|已备实物'),C('paste','样料','待准备|已备实物')],
{grain:'5 mm',bottle:'已备实物',paste:'已备实物'},{grain:'未提供',speed:60},d=>{
 const hourly=d.speed*60,litres=hourly*d.ml/1000
 return R([d.grain==='未提供'&&'补充最大颗粒尺寸',d.bottle!=='已备实物'&&'请准备实物样瓶',d.paste!=='已备实物'&&'请准备实际样料'],
 [['目标速度',fmt(hourly)+' 瓶/小时'],['目标料量',fmt(litres)+' L/小时'],['最大颗粒',d.grain],['设备实测','待试机']],
 x=>ask(x,`以 ${d.ml} mL 样瓶和实际酱料试机，观察 ${d.speed} 瓶/分钟的目标能否达到。记录实测速度与损耗。`),{hourly,litres})
}),
M(14,'耗材地区匹配','同一系列，地区后缀不一样会怎样？','保留英文型号后缀|核区域版本|检索样例耗材表|产品专员签核|生成英文兼容回信',
'模拟机型 P-200 与耗材表独立于官网产品。只有完整型号、销售区和色别全部一致才列候选。系列名相同不足以确认兼容。','让专员先标注可匹配组合与无答案组合，分别计算正确候选率和错误兼容承诺数。回信须保留地区后缀。',
[C('model','打印机型号','P-200 系列|P-200-EU|P-200-US|P-210-EU'),C('region','销售区域','EU|US|待确认'),C('ink','颜色','Black|Cyan|Magenta'),C('proof','铭牌来源','外包装|完整铭牌')],
{model:'P-200-EU',proof:'完整铭牌'},{region:'US'},d=>{
 const row={'P-200-EU':'EU','P-200-US':'US'}[d.model],found=row===d.region&&d.proof==='完整铭牌'&&d.ink!=='Magenta'
 const code=found?'D-'+row+'-'+(d.ink==='Black'?'K':'C'):'暂停推荐'
 return R([!row&&'完整型号未命中模拟表',row&&row!==d.region&&'地区后缀不符',d.proof!=='完整铭牌'&&'请补拍设备铭牌',d.ink==='Magenta'&&'模拟目录没有此颜色记录'],
 [['设备',d.model],['地区',d.region],['色别',d.ink],['候选耗材',code]],
 found?`The sample catalog lists ${code} for ${d.model} (${d.ink}). Our product team will verify the regional version before confirming compatibility.`:`Please confirm the full model suffix, sales region and cartridge code for ${d.ink}. A photo of the printer rating label will help us check the match.`,{found,code})
}),
M(15,'水下摄像勘察单','一条 50 米走线，需要补问哪些现场条件？','记录水域与观察点|拆解走线路径|核岸端条件|工程师评估兼容|导出勘察问题单',
'区分水域、实际走线、岸端接口与电源。长度为用户填写的路线合计，不根据线长推断供电能力、可用水深或设备等级。','对照现场工程师签字的勘察表，检查必问项覆盖率，未核接头、供电或环境条件时不得承诺型号。',
[C('water','水域','海水养殖|淡水池|污水处理'),N('wet','水下段',20,'m',200),N('land','岸上段',30,'m',500),C('power','岸端电源资料','待提供|已有现场记录'),C('port','显示接口','未确认|HDMI|网络视频'),C('route','路线','估算|已复尺')],
{power:'已有现场记录',port:'网络视频',route:'已复尺'},{water:'污水处理',power:'待提供'},d=>{
 const len=d.land+d.wet,series={'海水养殖':'海水观察','淡水池':'淡水观察','污水处理':'带清洁需求'}[d.water]
 return R([d.power==='待提供'&&'请补岸端供电记录',d.port==='未确认'&&'还需显示端接口',d.route==='估算'&&'请复核实际走线长度'],
 [['水域方向',series],['走线合计',len+' m · '+d.route],['显示端',d.port],['供电资料',d.power]],
 x=>ask(x,`${d.water}观察，走线共 ${len} m，显示端为 ${d.port}。请核实岸端资料与水下使用条件。`),{len})
})]
