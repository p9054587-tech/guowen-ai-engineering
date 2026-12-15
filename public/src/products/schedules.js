// Each edition has its own working manifest. Expand one source task into as many
// handover lines as it needs. Run only on records that pass both levels of review.
import {csvValue,esc} from '../common.js'
import {number as num} from '../solutions/schema.js'
const item=(n,name,cols,lines,help)=>({n,name,cols:cols.split('|'),lines,help})
const decimal=x=>Number(x.toPrecision(9))
const maps=[
item(1,'打样排单表','三边 mm|用纸|表面处理|首单数量|目标交期',({d})=>[[[d.l,d.w,d.h].join(' × '),d.paper,d.finish,d.qty,d.due]],'以成品尺寸排单，刀模与展开另核。'),
item(2,'装配用量明细','原表行|位号|统一阻值 Ω|装配处理|计入只数',({d,v})=>[[8,'R12',v.a,'装配',1],[17,v.ref,v.b,d.mount,v.active?1:0]],'每组视为独立原表。保留 DNP 行，数量填 0。'),
item(3,'逐件收样清册','委托件数|件次|标签编号|标签形式|申请表',({d,v})=>v.ids.map((tag,i)=>[d.count,i+1,tag,d.kind,d.form]),'每个编号单独一行，收样员逐件点收。'),
item(4,'Bag sample sheet','Width cm|Body cm|Flap cm|Total cm|Film|Qty',({d,v})=>[[d.w,v.body,d.lip,decimal(v.body+d.lip),d.gauge,d.qty]],'袋宽、袋身与翻边分别列出，可交给外贸跟单复核。'),
item(5,'支架加工要点','图号版次|材料|配合面 A|表面要求|件数',({d})=>[[d.rev,d.drawing,d.tol,d.coat,d.qty]],'按版次备齐资料，材料替代与加工费需另行确认。'),
item(6,'工况区间汇编','管段|温度 ℃|下限 kg/m³|上限 kg/m³|跨度 kg/m³|颗粒',({d})=>[[d.pipe,d.temp,decimal(d.lo*1000),decimal(d.hi*1000),decimal((d.hi-d.lo)*1000),d.solid]],'上、下限统一成同一单位后再比较工况。'),
item(7,'备案字段对照表','原页|项目名称|记录编号|对应页',({d})=>[['正文 P.06',d.title,d.id,'附件 P.01'],['附件 P.01',d.annex,d.other,'正文 P.06']],'每对文件分别列出正文和附件，交给原报告编制人核字。'),
item(8,'驱动工单分派表','设备型号|系统|架构|连接|查询目录',({d,r})=>[[d.model,d.os,d.arch,d.port,r.rows[2][1]]],'按设备和操作系统识别入口，具体驱动由售后核实。'),
item(9,'内衬开样尺寸卡','罐体外径 mm|单侧余量 mm|开孔草值 mm|重量|用途|附件',({d,v})=>[[d.dia,d.gap,v.cut,d.weight,d.use,d.access]],'每条对应一件样品，试装后再确定模具。'),
item(10,'送检分袋表','委托表|待送样品|件数|用途',({d,v})=>[[v.need,d.kind,d.count,d.purpose]],'按受理表类分袋，交收样员核对。'),
item(11,'零件三方签版表','零件号|二维 PDF|三维 STEP|签认版|转交文件',({d})=>[[d.sku,d.pdf,d.step,d.signed,d.sku+'_'+d.signed+'（PDF / STEP）']],'同一零件出现两种已签版本，所有冲突记录退出表格。文件名仅供整理参考。'),
item(12,'船期与到期日明细','柜型|12 月起日|12 月止日|开船日|剩余天数|复核提示',({d})=>[[d.box,d.s,d.e,d.sail,d.e-d.sail,d.e===d.sail?'当日到期，复查船期':d.e-d.sail<=3?'临近到期':'核对有效期']],'使用 12 月样本。船期有变，重新核对价表。'),
item(13,'十分钟试机备料表','单瓶 mL|速度 瓶/分钟|颗粒|样瓶数|净用料 L',({d})=>[[d.ml,d.speed,d.grain,d.speed*10,decimal(d.ml*d.speed/100)]],'按连续十分钟折算，不含清洗和损耗。'),
item(14,'区域耗材清单','设备|区域|颜色|候选货号|凭证',({d,v})=>[[d.model,d.region,d.ink,v.code,d.proof]],'按样本目录查到候选后，由售后复核铭牌。'),
item(15,'分段勘察表','水域|线路分段|长度 m|复尺|视频端',({d})=>[[d.water,'水下段',d.wet,d.route,d.port],[d.water,'岸上段',d.land,d.route,d.port]],'按分段复尺留档，接头、余量和现场安装另核。'),
item(16,'试样余量表','试样表面|宽度 mm|夹面 mm|余宽 mm|预计力 N|候选档 N',({d,v})=>[[d.texture,d.width,v.jaw,decimal(v.jaw-d.width),v.force,v.band]],'样表只列沟通参数，使用条件交专业人员确认。'),
item(17,'线束名义用量表','采用稿|端子版|单根 mm|根数|总长 m|两稿差 m',({d,v})=>[[d.source,d.end,v.chosen,d.qty,decimal(v.chosen*d.qty/1000),decimal(v.delta*d.qty/1000)]],'两稿差按邮件减图纸乘以根数。名义用量不含损耗。'),
item(18,'增项责任表','工序|范围|核对资料',({d,v})=>[['烧录',v.burn?'追加':'未追加',v.burn?d.file:'—'],['测试',v.test?'追加':'未追加',v.test?d.test:'—'],['物料','替代权限',d.part]],'每张工单拆出烧录、测试和替代权限，报价前逐项确认。'),
item(19,'双载体测试记录','型号|码制|纸面结果|屏幕结果|配置|分流建议',({d,v})=>[[d.model,d.code,d.paper,d.phone,d.config,v.route]],'两次试验沿用同一码值。返修由售后负责判断。'),
item(20,'装箱体积与重量表','箱数|长 mm|宽 mm|高 mm|体积 m³|毛重 kg',({d,v})=>{const k={mm:1,cm:10,inch:25.4}[d.unit];return [[d.count,...[d.l,d.w,d.h].map(x=>decimal(x*k)),decimal(d.count*d.l*d.w*d.h*k**3/1e9),v.kg]]},'统一成毫米和整行毛重，保留未按计费规则取整的体积。'),
item(21,'端面对插明细','配对端|触点数|定位键|照片|长度 m',({d})=>[[d.mate,d.pins,d.key,d.photo,d.len]],'照片只用于识别，配对需结合实物。'),
item(22,'逐位号变更清册','变更|位号|A 行|旧型号|B 行|新型号',({v})=>v.changes.length?v.changes.map(([op,id,a,b])=>[op,id,a?.line||'—',a?.part||'—',b?.line||'—',b?.part||'—']):[['无变更','—','—','—','—','—']],'逐个变更列出两版原始行号。仅调换行序的记录保留为无变更。'),
item(23,'线材筛选结果','候选|耐温要求 ℃|线规|绝缘|用途',({d,v})=>v.hits.map(hit=>[hit,d.temp,d.awg,d.ins,d.use]),'以样本目录的唯一命中记录为准，应用条件另核。'),
item(24,'分款改稿工单','款号|净含量 g|刀线|批准范围',({d,v})=>v.cards.map(x=>[x.k,x.g,x.cut,d.seal]),'同一请求下的两款分开交接，文字与刀线各自核对。'),
item(25,'卷标装机复核卡','出标边|卷绕|芯径|机芯|每卷枚数',({d})=>[[d.side,d.wrap,d.core,d.machine,d.qty]],'以出标边和卷绕方向核实装卷，开机前再看签样。'),
item(26,'器材逐件核销底表','路线|器材号|去程序位|回程序位|状态',({d,v})=>v.out.map((tag,i)=>[d.route,tag,i+1,v.back.indexOf(tag)+1,'双表均有']),'按编号列示两张表中的原始位置。全票号相符后才转给经办人核实实物。'),
item(27,'报警索引分派表','型号|资料版|报警|定位页|索引依据',({d,v})=>[[d.model,d.doc,d.alarm,v.page,d.source]],'样本页码供演示检索，具体操作需复核原厂资料。'),
item(28,'首末针距对照表','形式|针数|针距|首末中心距|锁扣|候选',({d,v})=>[[d.type,d.pins,d.pitch,v.span,d.latch,v.code]],'中心距按针数减一乘针距。外壳和端子另行核对。'),
item(29,'多语种页面签批单','授权语言|版次|页码|批注范围|其他语言',({d})=>[[d.lang,d.rev,d.page,d.proof,'保持原稿']],'只转交已获准的语言版本和页码。'),
item(30,'超长费逐件清单','最长边 cm|区域|A 费用 元|B 费用 元|A 减 B 元',({d,v})=>[[v.max,d.address,v.a,v.b,v.a-v.b]],'只比较演示价表中的超长费，基础运费未计入。'),
item(31,'到门责任明细','费用项目|承担或计费方式|条款',({d,v})=>v.items.map(([k,value])=>[k,value,d.term]),'每票逐项列出海运、清关、税费与派送，交外贸人员复核。'),
item(32,'资料版本索引','设备|批次|手册版本|检索项|页码',({d,v})=>[[d.model,d.batch,v.index,d.topic,v.page]],'随设备批次回查资料，样本索引不能用于现场操作。'),
item(33,'读码联调任务单','码制|载体|接口|协议|资料分支',({d,r})=>[[d.code,d.surface,d.port,d.protocol,r.rows[3][1]]],'读码环境和主机通信两项分别交接。'),
item(34,'单域通道清册','灯具模式|台档|起始地址|末地址|占用数|修订号',({d,v})=>[[d.light,d.desk,d.start,v.end,v.a,d.rev]],'同域按区间含首尾比对，边界越限和交叠记录均暂停列入。'),
item(35,'Beam angle comparison','Fixture|Beam type|Min °|Max °|Zoom C coverage',({d})=>[['A','Fixed',d.a,d.a,d.lo<=d.a&&d.a<=d.hi?'Yes':'No'],['B','Fixed',d.b,d.b,d.lo<=d.b&&d.b<=d.hi?'Yes':'No'],['C','Zoom',d.lo,d.hi,'Reference']],'单列固定角与变焦范围，不将光束角与场角混用。'),
item(36,'礼盒印前物料清册','物料|当前版次|处理意见|旧稿',({d,v})=>v.parts.map((s,i)=>[['蓝色彩卡','红色彩卡','说明书'][i],s,i?'保持签样':'采用新稿',d.old]),'每套拆为三项，核查关联物料是否完整。'),
item(37,'Reseller response sheet','Printer|Region|Width mm|Reference|Draft',({d,r})=>[[d.model,d.region,d.width,d.code,r.draft]],'英文答复附样本检索条件，发出前由渠道负责人确认。'),
item(38,'委托与标签清册','材料|受理表|标签批次|附件批次|差异数',({d,v})=>[[d.material,v.expected,d.label,d.file,v.diff.length]],'对照委托和实物标签，另核样品是否符合收样条件。'),
item(39,'渠道训练复核表','已知条件|学员选择|建议路径|依据|后续',({d,v})=>[[d.site,d.answer,v.right,d.source,v.askFirst?'补问条件':'工程复核']],'仅记录本次练习的题设、选择与依据。'),
item(40,'主机与手簿定位表','主机|手簿|软件版|适用手册|定位页',({d,v})=>[[d.host,d.pad,d.version,...v.hit]],'交接设备组合与样本资料位置，现场依据原厂资料。')
]
export const schedule=c=>maps[c.n-1]
export function manifest(c,run,checkedOnly=false){
 const def=schedule(c)
 const selected=run.ready.filter(x=>!checkedOnly||x.stage==='已核对')
 const ids=new Set(selected.map(x=>x.id))
 const excluded=run.all.filter(x=>!ids.has(x.id))
 const rows=selected.flatMap(x=>def.lines(x).map(cols=>[x.id,...cols,x.stage]))
 const head=['原单',...def.cols,'记录状态']
 return {head,rows,selected,excluded,name:def.name,help:def.help}
}
export const tableCSV=doc=>[doc.head,...doc.rows].map(row=>row.map(csvValue).join(',')).join('\r\n')
export const sheetHTML=doc=>`<table><thead><tr>${doc.head.map(s=>'<th scope="col">'+esc(s)+'</th>').join('')}</tr></thead><tbody>${doc.rows.map(line=>'<tr>'+line.map((v,i)=>'<td data-key="'+esc(doc.head[i])+'">'+esc(v)+'</td>').join('')+'</tr>').join('')}</tbody></table>`
export const toFile=(c,doc,source,mark)=>`<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none';img-src data:;style-src 'unsafe-inline';base-uri 'none'">
<title>${esc(doc.name)} · 国文信息科技</title>
<style>
@page{size:A4;margin:17mm 12mm}*{box-sizing:border-box}body{max-width:980px;margin:30px auto;padding:0 24px;font:16px/1.58 'PingFang SC','Microsoft Yahei',sans-serif;color:#0d1b32;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
header{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#0b1019;padding:20px;color:#92e7fa;print-color-adjust:exact;-webkit-print-color-adjust:exact}img{width:145px;height:auto}h1{font-size:1.8rem;letter-spacing:-.03em;line-height:1.26;margin:26px 0 12px}h2{font-size:1.12rem;margin-top:32px}p{color:#40526a}strong{color:#154fc3}table{width:100%;border-collapse:collapse;font-size:.94rem;text-align:left}th,td{padding:10px 8px;border-bottom:1px solid #c6d0dd;max-width:22em;vertical-align:top}th{border-top:2px solid #1557dc}tr{break-inside:avoid}ol{padding-left:1.5em}li{margin:6px 0}footer{border-top:1px solid #abb9ce;margin-top:28px;color:#536075;font-size:.9rem}
@media screen and (max-width:650px){body{padding:0 16px;margin-top:15px}header{padding:15px 12px}img{width:120px}thead{display:none}tbody,table,tr,td{display:block}tr{margin-bottom:19px;border-top:2px solid #1557dc}td{display:grid;grid-template-columns:34% 1fr;gap:10px;max-width:100%;padding:9px 0}td:before{content:attr(data-key);color:#536075}}
@media print{body{padding:0;margin:0;font-size:10pt}p,td,th{font-size:9.5pt}h1{font-size:19pt}td,th{padding:5pt 4pt}footer{font-size:9pt;break-inside:avoid}header{padding:14px}h2{break-after:avoid}}
</style></head><body>
<header><img src="${esc(mark)}" alt="国文信息科技"><span>${c.id.toUpperCase()}</span></header>
<h1>${esc(doc.name)}</h1>
<p>${esc(c.m.title)}　/　${esc(source)}　/　${esc(c.owner)}</p>
<p><strong>列入 ${doc.selected.length} 条记录，生成 ${doc.rows.length} 行明细。</strong>${esc(doc.help)}</p>
${sheetHTML(doc)}
${doc.selected.some(x=>x.note)?'<h2>复核备注</h2><ul>'+doc.selected.filter(x=>x.note).map(x=>'<li>第 '+x.id+' 条　'+esc(x.note)+'</li>').join('')+'</ul>':''}
${doc.excluded.length?'<h2>未列入 '+doc.excluded.length+' 条</h2><ul>'+doc.excluded.map(x=>'<li>第 '+x.id+' 条　'+x.stage+'　'+esc(x.problems.join('。')||(x.action==='return'?x.note:'等待人工核对'))+'</li>').join('')+'</ul>':''}
<footer><p>${esc(c.review)}</p><p>国文信息科技自主开发　/　本机生成　/　${esc(source)}<br>核对状态由操作人本地标记，不构成签收或执行指令。此文件可用浏览器打印。</p></footer></body></html>`
