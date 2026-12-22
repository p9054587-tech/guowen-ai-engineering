// Planning bands for a small, single-process implementation. Units: RMB 10k and weeks.
// Used by the public pages and the Worker. Sales staffing stays on the Worker.
export const offers=[
 {id:'data',name:'企业级数据中台与本体接入',short:'数据中台',en:'Data & ontology',pain:'ledger',
 line:'让 ERP、CRM 和 Excel 按同一个订单号说话。',range:[3,7],weeks:[3,6],
 problem:'销售看客户订单，仓库看出库单，财务按到账日期核销。三个数字对不上时，管理者要能从看板追到原始单据。',
 scope:'一条业务线、两份只读数据源、一张经营看板。',input:'分别导出同一天的订单与出库明细，标出冲销、分单和退货。',
 nodes:['ERP 订单与出库单','统一物料和订单编号','识别拆单与异常','经营看板与差异清单'],
 items:['业务对象与字段字典','只读同步任务、异常队列','可追溯至原单的经营看板'],accept:'抽取一批跨期与拆单记录，逐笔追到来源。未匹配金额必须单列，不能被汇总抵消。',
 limit:'不含历史主数据大规模清洗、ERP 改造和数据仓库扩容。',examples:[22,17,26],bench:['Palantir','Databricks','金蝶']},
 {id:'agents',name:'垂直业务 AI 智能体',short:'AI 智能体',en:'Business agents',pain:'quote',
 line:'把客户来信变成可复核的回复、报价草稿和跟进任务。',range:[2,5],weeks:[2,4],
 problem:'业务员在邮箱、产品册和客户档案间来回查找。少问一个参数，工程部门就得再退回一轮。',
 scope:'一个岗位、一种来件渠道、一个人工确认点。',input:'准备已脱敏的来件、产品资料、可对照的历史回复和禁止承诺的条款。',
 nodes:['邮件或客服来件','识别意图与缺失条件','查询产品和业务规则','人工审稿与后续任务'],
 items:['岗位智能体与工具权限表','带依据的回复草稿','转人工队列及回放样本'],accept:'盲测材料不全、价格过期、型号冲突三类问题。缺证据要追问，未经确认不对外发送。',
 limit:'不含模型调用费、全渠道客服切换和无人值守的交易执行。',examples:[1,12,37],bench:['OpenAI','Distyl','Sierra']},
 {id:'rag',name:'企业知识大脑与文档智能',short:'知识库与文档',en:'Knowledge & RAG',pain:'knowledge',
 line:'从合同、标书和手册里找到可核对的原文。',range:[2,5],weeks:[2,4],
 problem:'同一产品有多版说明书。员工需要知道答案来自哪一页、是否有效、是否有权限查看。',
 scope:'一个资料库、一种文档类型、两类访问角色。',input:'提供一批现行和作废的资料，附已知答案、访问权限与待核条款。',
 nodes:['受控文件夹','切分、索引和版本校验','权限过滤与检索','附页码的回答或审阅表'],
 items:['可维护的资料与版本索引','带出处的问答或审阅工作台','无答案与越权测试记录'],accept:'同一问题由不同权限的账号测试。对照原文核对页码，失效文件与越权资料不得进入答案。',
 limit:'不含大批量扫描修复、法律意见和专业签章。',examples:[27,29,40],bench:['Glean','Harvey','飞书']},
 {id:'rpa',name:'端到端流程自动化',short:'AI + RPA',en:'AI + RPA',pain:'workflow',
 line:'接管日常录入、对账和同步，把例外交回经办人。',range:[1.5,4],weeks:[2,4],
 problem:'同事反复抄写单据、下载多平台报表。网页变化或一次重试，都可能让一笔数据重复入账。',
 scope:'一条固定流程、一个机器人、一个异常接管队列。',input:'准备操作录屏、脱敏样表、测试账号和重复运行时的判断规则。',
 nodes:['表格或定时触发','解析、核对与去重','API 或受控桌面任务','回执记录与异常接管'],
 items:['自动化流程与调度配置','异常截图与人工接管清单','重试、停机和回退手册'],accept:'重放同一张单、模拟中途断开和页面变化，检查重复记录、任务恢复与人工接管。',
 limit:'不含机器人许可证、平台接口费与绕过第三方访问限制。',examples:[3,24,38],bench:['UiPath','影刀','Workato']},
 {id:'gateway',name:'私有化模型部署与 API 网关',short:'私有部署',en:'Private AI & API gateway',pain:'knowledge',
 line:'为内部模型统一入口，管理可见范围、调用成本和故障回退。',range:[5,12],weeks:[4,8],
 problem:'各部门各自申请模型，权限、账单和运行记录分散。涉密数据需先划清边界才能选择部署方式。',
 scope:'已有合适算力、一个内网环境、一个模型和一条授权路径。',input:'先明确硬件清单、并发目标、可用的模型许可及不能出域的数据类别。',
 nodes:['企业身份与应用','网关鉴权与配额','本地模型或准入端点','用量审计与熔断回退'],
 items:['推理服务与部署清单','角色、限额及路由配置','容量报告和恢复演练记录'],accept:'用脱敏请求回放允许、拒绝和超额三种情形。内网限定模式断开外部网络后仍需按约定运行。',
 limit:'不含硬件、模型许可、机房改造与长期运维。离线边界按实际网络验收。',examples:[],bench:['Anthropic','Scale AI','火山引擎']}
]
export const byOffer=k=>offers.find(o=>o.id===k)
export const systems={excel:'Excel',feishu:'飞书',wechat:'企业微信',ding:'钉钉',kingdee:'金蝶',yonyou:'用友',erp:'其他 ERP',crm:'CRM',internal:'自建系统',paper:'纸质单据',none:'暂未使用'}
export const needs=[
 ['entry','单据录入慢','rpa','docs','从样单提取字段并核对编号','错填与漏填字段数',[3,4,38]],
 ['quote','询盘跟进慢','agents','quote','按产品规格生成追问与跟进单','首轮回复含复核耗时',[1,5,12]],
 ['support','重复客服问题多','agents','support','识别机型，分流工单并准备答复','转人工比例与答复准确率',[8,19,37]],
 ['ledger','跨平台对账难','rpa','ledger','匹配订单与结算，单列差异','未解释差额与重复记录数',[26,30,31]],
 ['knowledge','手册和资料难找','rag','knowledge','按版本检索并引用原文','引文命中率及越权次数',[27,32,40]],
 ['review','合同标书审校慢','rag','docs','对齐条款、版本和待复核字段','漏检数和人工复核耗时',[7,29,36]],
 ['islands','系统数据割裂','data','ledger','统一订单、物料和客户编号','未匹配记录与追溯时间',[2,17,22]],
 ['workflow','跨部门交接易漏','rpa','workflow','把审批、退回和补正串成工单','逾期、丢单和重复执行次数',[24,25,34]],
 ['privacy','数据需留在内网','gateway','knowledge','内网部署与调用权限验证','越权请求、外发次数与响应时延',[]]
].map(([id,name,offer,pain,task,metric,examples])=>({id,name,offer,pain,task,metric,examples}))
export const byNeed=k=>needs.find(n=>n.id===k)
export const offerNeeds={agents:'quote',data:'islands',rag:'knowledge',rpa:'workflow',gateway:'privacy'}
export const caseNeeds='quote islands entry entry quote quote review support quote knowledge review quote quote support quote quote islands workflow support islands quote islands knowledge workflow workflow ledger knowledge islands review ledger quote knowledge support workflow quote review support entry knowledge knowledge'.split(' ')
export const rangeText=(r,u=' 万元')=>r.join('–')+u
export const duration=r=>rangeText(r,' 周')
export const technologies={excel:'从 Excel 样表导入',feishu:'从飞书多维表格只读取数',wechat:'从企微工单导出文件取数',ding:'从钉钉审批导出文件取数',kingdee:'从金蝶只读报表取数',yonyou:'从用友只读报表取数',erp:'从 ERP 只读副本取数',crm:'从 CRM 线索副本取数',internal:'从自建系统沙箱取数',paper:'扫描纸单并人工核对识别结果',none:'先设计一份最小采集表'}
// Estimate only the first scenario. No implied platform, hardware or deployment guarantees.
export function planFor({issues,systems:stack,scale,compact=false}){
 const list=issues.map(byNeed)
 if(!list.length||list.some(n=>!n))return null
 const first=list[0],product=byOffer(first.offer)
 const privateOnly=issues.includes('privacy')&&first.id!=='privacy'
 const join=stack.length>1&&product.id!=='data'&&product.id!=='gateway'
 const access=['medium','large'].includes(scale)
 const possible=[...(join?[['第二个系统的数据映射',.5,1,1]]:[]),...(access?[['跨岗位权限和复测',.5,1.5,1]]:[])]
 const narrow=compact===true&&possible.length>0
 const increments=narrow?[]:possible
 const amount=product.range.map((v,i)=>increments.reduce((n,row)=>n+Number(row[i+1]),v))
 const weeks=product.weeks.map((v,i)=>v+(i?increments.reduce((n,row)=>n+Number(row[3]),0):0))
 return {first,product,amount,weeks,increments,possible,narrow,join,access,privateOnly,second:list[1],later:list[2]}
}

