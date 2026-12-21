// Editorial research, 2026-12-20. The short "signal" is either an attributed
// public headline or a named page. "apply" is Guowen's independent assessment.
export const groupsGlobal=['FDE 交付','模型与基础设施','自动化与应用','国际咨询','国内标杆']
export const libraryGlobal=[
['Palantir',0,'data','From 0 to use case in 5 days.','Bootcamp 价值主张、目标、工作方式、预约','训练营入口需要联系团队，不能由开发者试用推断企业采购价格。','用真实业务对象构建用例，业务人员在训练营中一起操作和学习。','从一张发货单开始，订单、物料和仓库分别建档，再核对分批出库。','www.palantir.com/platforms/aip/bootcamp','www.palantir.com/docs/foundry/ontology/overview/'],
['Distyl',0,'agents','Architecting the AI-Native Enterprise','工程团队、产品组件、生产案例、研究','所查官网未列统一工程价。应分别核对范围、系统依赖和持续运营成本。','工程师与研究人员进入业务，定制产品组件，围绕一条完整流程承担结果责任。','让跟单、工程和销售共同标注同一封询盘里各自需要补充的条件。','www.distyl.ai/','www.distyl.ai/case-studies'],
['Tribe AI',0,'agents','AI that ships, scales, and compounds.','驻场承诺、实施阶段、专家网络和一线文章','需沟通团队和项目范围，官网未给出标准项目总价。','Map、Build、Activate 三阶段覆盖问题筛选、研发和一线采用。','把人工复核方法和培训材料一起交出去，换一个人独立重做才算通过。','www.tribe.ai/','www.tribe.ai/articles/how-tribe-scales-with-claude'],
['Turing',0,'agents','Accelerate superintelligence','分流前沿实验室与企业，企业页再拆工程团队与控制平台','企业页面引导沟通。开发者岗位费率不能代替项目费用。','驻场开发智能体，由控制平台管理部署、观测和扩展。','把售后分流的正确率与接口故障恢复拆成两组验收用例。','www.turing.com/','www.turing.com/enterprise-ai'],
['Accenture',3,'rpa','Together We Reinvented','按行业和职能组织服务，以客户故事和洞察补充证据','年报列工时材料、固定价、按交易和混合合同。具体费率按项目确定。','以业务变革组织跨职能协作，将技术实施和持续运营结合。','把流程梳理、接口开发和上线支持分列，逐项确认责任与变更费用。','www.accenture.com/us-en','www.investor.accenture.com/~/media/Files/A/accenture-v4/investors/home/accenture-annual-report-2026.pdf#page=80'],
['OpenAI',1,'agents','Choose the workflow. We’ll build the path.','FDE 合作、成功定义、部署流程、企业案例与洽谈','API 随模型、输入输出和工具用量计费。驻场工程服务需另行洽谈。','观察流程、定义成功、在实际环境验证，再扩展已验证的工作。','先留出工程师未见过的测试单，逐项比较应追问和实际追问。','openai.com/business/forward-deployed-engineering/','developers.openai.com/api/docs/pricing/'],
['飞书',4,'rag','体验先进未来的工作方式','协同产品、业务搭建、企业知识、版本与服务','按年付费页面列商业标准、专业、旗舰为每人每月 50、80、120 元。企业版另询。','把表格、知识和工作流放回成员日常协作入口。','把待确认的版本发给资料负责人，签收后更新可检索目录。','www.feishu.cn/hc/zh-CN/articles/257240089464-快速了解飞书-ai','www.feishu.cn/service?tab=enterprise'],
['影刀',4,'rpa','影刀 AI WorkOS & RPA','产品、场景、客户案例、学习与咨询','官方 2026 年 8 月说明列标准企业包 59,800 元 / 5 账号 / 年，开发及私有化另议。','将界面操作变成可调度任务，由企业统一管理机器人。','先用可撤销的报表下载试点，核对后才扩大到业务写入。','www.yingdao.com/','www.yingdao.com/encyclopedia/detail?uuid=987893237067911168'],
['Scale AI',1,'gateway','Reliable AI systems for critical decisions','应用、数据、研究、项目洽谈','价格入口转至团队沟通，数据与评测项目需单询。','将领域数据质量和评估纳入模型交付。','把困难单、拒答与误判独立标注，避免均值掩盖风险。','scale.com/','scale.com/pricing'],
['Databricks',1,'data','The Databricks Data + AI Platform','数据底座、应用与智能体、产品定价','按工作负载和用量核算，承诺使用量有单独优惠。','用统一的数据和业务语义支撑分析、应用与智能体。','先对齐订单和物料编码，再发布经营看板。','www.databricks.com/','www.databricks.com/product/pricing'],
['Anthropic',1,'gateway','AI research and products that put safety at the frontier.','模型、应用、安全研究、订阅','个人和团队有订阅方案，企业咨询与 API 用量分别估价。','按用途选择模型和产品，明确访问与评估条件。','将受限资料和通用问答分流，逐项记录调用去向。','www.anthropic.com/','www.anthropic.com/pricing'],
['Snowflake',1,'data','Your data. Your agents. Your rules.','数据云、治理、应用、版本','按存储、计算等维度核算，版本与区域决定具体价目。','保留数据访问边界，再让应用使用一致的业务上下文。','把区域经理和总部的指标权限按组织分层。','www.snowflake.com/','www.snowflake.com/en/pricing-options/'],
['Amazon Bedrock',1,'gateway','Build generative AI applications and agents at production scale','模型选择、工具编排、生产部署和定价','按模型与推理方式查价，区分按需和预置吞吐。','把服务选型和容量规划拆开验证。','用高峰工单的实际长度测算时延与预算。','aws.amazon.com/bedrock/','aws.amazon.com/bedrock/pricing/'],
['Google Cloud',1,'gateway','Gemini platform and APIs for enterprise builders','模型、开发入口、案例、计费文档','按模型和输入输出模态核算，长上下文等条件会改变费用。','先在特定任务上检验模型，再接入应用。','把图纸、图片和短文本分批估算，避免套用同一单价。','cloud.google.com/vertex-ai','cloud.google.com/vertex-ai/generative-ai/pricing'],
['Microsoft Foundry',1,'gateway','The AI app and agent factory','多模型、应用开发、治理、价格','底层服务与部署形态分项计费，费用还受区域及协议影响。','把模型选型、上线与运行治理放进同一生命周期。','每次模型升级先回放留样，失败时切回上一版本。','azure.microsoft.com/en-us/products/ai-foundry','azure.microsoft.com/en-us/pricing/details/ai-foundry/'],
['Cohere',1,'rag','Enterprise AI: Private, Secure, Customizable','企业检索、私有部署、行业方案','公共调用与专用部署有不同计费选项，专用资源按配置询价。','围绕企业知识提供可控的检索和生成。','把检索命中率与最终答复的引用正确率分开评测。','cohere.com/','cohere.com/pricing'],
['UiPath',2,'rpa','Your clear path to AI results','业务入口、平台层次、行业故事、套餐','按平台计划和资源范围区分，企业方案联系销售。','将文档理解、流程执行和人工干预编排到同一任务中。','发票预审只通过字段齐全的记录，其余交给财务。','www.uipath.com/','www.uipath.com/pricing'],
['Salesforce',2,'agents','Get started with the #1 AI CRM','按业务职能选产品、客户故事、试用和定价','Agentforce 同时提供积分、对话和按用户等许可选项。','把客户上下文和服务动作连接到 CRM 记录。','区分跟进建议、草稿与已发送消息三种状态。','www.salesforce.com/','www.salesforce.com/agentforce/pricing/'],
['Workato',2,'rpa','The Platform to Govern & Scale Enterprise AI','应用连接、执行与治理、版本','按执行平台或治理版本选型，结合实际用量核算。','为跨应用动作提供统一的控制与运行记录。','用订单号做跨系统去重，重试前检查上次状态。','www.workato.com/','www.workato.com/pricing'],
['Sierra',2,'agents','Better outcomes. Built on Sierra.','客户结果、沟通渠道、平台与品牌案例','公开文章解释按约定业务结果计费，单价与有效结果定义按合同确认。','完成从识别需求到执行动作的客服任务。','先约定解决问题与转人工的边界，再比较服务成本。','sierra.ai/','sierra.ai/blog/outcome-based-pricing-for-ai-agents'],
['Glean',2,'rag','Complete context that makes AI work at enterprise scale.','搜索、助手、智能体和演示入口','报价页引导沟通，未见统一实施价。','聚合多种企业资料来源，让回答保留业务上下文。','检索说明书前限定岗位与文件有效期。','www.glean.com/','www.glean.com/pricing'],
['Harvey',2,'rag','Build a Frontier Legal Organization','专业场景、业务团队、知识产品、演示','面向机构洽谈，所查页面未披露固定项目费用。','按法律工作任务组织资料查询和文档审阅。','标记差异条款及原文页码，最终意见保留给专业人员。','www.harvey.ai/'],
['ServiceNow',2,'rpa','Put AI to Work','按部门找产品、工作流、IT 服务套餐','ITSM 版本与具体报价需向厂商确认。','把服务请求、处理和升级统一为可跟踪工单。','设备报修与备件审批分设负责人，超时自动升级。','www.servicenow.com/','www.servicenow.com/products/itsm/pricing.html'],
['Celonis',2,'data','Industrialize Enterprise AI. Reinvent operations.','流程洞察、行业问题、演示','演示入口可申请，正式费用依项目沟通。','按业务事件还原流程，定位返工和等待。','将退单、补件和再次提交按时间轴重排，先找最长等待。','www.celonis.com/','www.celonis.com/demo'],
['Automation Anywhere',2,'rpa','Powering AI-driven automation for global leaders.','自动化产品、行业方案、定制演示','通过演示表单沟通工作范围，许可和开发分项核对。','把跨系统重复操作交给受控自动化任务。','录屏还原每日下载流程，先验证失败通知与补跑。','www.automationanywhere.com/','www.automationanywhere.com/request-live-demo'],
['Dataiku',2,'data','The Platform for AI Success','从分析到智能体、治理、平台演示','平台页面提供咨询入口，公开资料不足以核定项目总价。','围绕业务流程共同构建、控制和观察模型与数据任务。','让业务负责人看到数据准备步骤和版本变化。','www.dataiku.com/','www.dataiku.com/product/plans-and-features/'],
['C3 AI',2,'data','Just Build It','企业应用、行业方案、联系销售','按应用场景沟通，所查主页无通用项目费。','以明确行业任务作为开发起点。','先看缺料影响清单，再决定需不需要预测模型。','c3.ai/','c3.ai/get-started/'],
['WRITER',2,'agents','Reach the frontier of enterprise growth','营销场景、任务编排、方案对比','计划按能力对比，企业规模采购通过销售确认。','将内容生产编排为可复用的审核和发布步骤。','商品文案先查禁用词和型号，再交品牌人员审稿。','writer.com/','writer.com/plans/'],
['BCG X',3,'data','The Tech Build and Design Division of BCG','团队定位、产品构建、客户成果、技术合作','项目制洽谈，所查页面未列统一开发价格。','以跨职能团队共建、运营和扩大产品使用。','设备数据看板上线前，先让班组长独立重跑异常流程。','www.bcg.com/x','www.bcg.com/capabilities/digital-technology-data/build-operate-transfer'],
['QuantumBlack',3,'agents','Hybrid intelligence','能力组合、实验室、合作生态、行业应用','咨询入口按问题洽谈，未见统一价表。','结合业务人员判断与模型能力设计决策流程。','先明确哪些决策由人签字，再设计日常助手。','www.mckinsey.com/capabilities/quantumblack/how-we-help-clients'],
['Deloitte',3,'data','Enterprise AI Navigator','管理层价值主张、应用组合和价值评估','新闻稿未公布平台报价，实施按需沟通。','把 AI 项目按潜在价值、投入和进展放在一起评估。','同时比较两个候选流程的收益、人员投入和数据准备度。','www.deloitte.com/us/en/about/press-room/deloitte-announces-launch-of-enterprise-ai-navigator.html'],
['IBM Consulting',3,'gateway','Unlock the full potential of AI','服务能力、专家、按职能划分的用例','咨询按范围评估，平台与工程费用分别核对。','在供应链等职能中设计 AI 方案并推动工程实施。','评估内网可用资源和应用负责人后再选部署方式。','www.ibm.com/consulting/artificial-intelligence'],
['火山引擎',4,'gateway','火山方舟','模型、定价、体验、安全与接入','模型按规格、输入输出与使用方式分别计费。','统一模型接入，兼顾部署、用量和应用评估。','估算月度峰值和并发，设置模型降级策略。','www.volcengine.com/product/ark','www.volcengine.com/docs/82379/1544106'],
['钉钉',4,'rpa','AI 时代工作方式','组织协同、功能场景、专属版与服务','按企业版型和服务范围向厂商询价。','将组织身份、考勤审批和专属服务放在协作环境中。','按部门角色发送待办，变更审批人后验证旧权限失效。','www.dingtalk.com/','www.dingtalk.com/qidian/page-4TYfoLhX.html'],
['金蝶',4,'data','AI + Management','管理软件、企业规模、案例与生态','具体 ERP 版本、模块和实施费用需确认。','用财务、供应链和生产管理记录贯通业务数据。','看板中保留财务单号，能从差额点回原单。','www.kingdee.com/'],
['用友',4,'data','从流程执行到智能决策、自主执行','企业 AI 产品矩阵、行业案例与伙伴','产品发布和案例页无标准实施费，按模块与接口确认。','让业务系统内的智能应用使用统一数据和业务语义。','将物料、工单和设备按主键关联，避免靠名称模糊匹配。','www.yonyou.com/news/4796','www.yonyou.com/news/1212'],
['简道云',4,'rpa','AI 驱动的业务系统搭建平台','表单、业务搭建、应用模板和试用','以所选版本、使用规模与服务内容核价，单独确认定制费。','先搭表单与审批，再扩展到多岗位的业务系统。','把原先散落在群里的补件记录变成可追踪状态。','www.jiandaoyun.com/'],
['阿里云百炼',4,'gateway','大模型服务平台百炼','模型产品、应用构建、规格与价格对比','模型和部署区域影响费率，输入、输出及部分缓存分别计量。','组合模型服务与应用编排，按任务挑选调用路径。','按月拆出检索、长文生成和异常重试的用量。','www.aliyun.com/product/bailian','help.aliyun.com/zh/model-studio/model-pricing'],
['腾讯云',4,'agents','腾讯云智能体开发平台','智能体搭建、分发、治理及行业入口','套餐和资源消耗口径随版本变化，需确认当前计费版本。','按业务场景配置智能体并接入企业系统。','门店助手和总部助手分开授权，分别核算消耗。','cloud.tencent.com/product/lke','cloud.tencent.com/document/product/1759/127343'],
['DeepSeek',4,'gateway','探索未至之境','体验、开发平台、模型和接口文档','按输入缓存命中、未命中和输出 Token 分别计价。','通过统一接口调用模型，按任务设置上下文和输出上限。','复用稳定的产品说明，比较短问答与长文档的单位成本。','www.deepseek.com/','api-docs.deepseek.com/quick_start/pricing/']
].map(([name,group,offer,signal,nav,price,method,apply,link,ref],i)=>({id:i+1,name,group,offer,signal,nav,price,method,apply,link:'https://'+link,ref:ref?'https://'+ref:''}))
// Deeper buyer questions for the eight priority vendors. These rows are internal interpretations.
export const deep=[
 ['先让业务负责人拿一张单来','把工作坊的时间、输入和活动放在同一页，降低对一次大项目的顾虑。','在 ERP 导出副本上关联物料、位号和版次。挑出一次换料，让采购核对受影响的订单。','能否由另一位采购员复算？72 小时只验证一条流程，正式上线另排期。','gw-22'],
 ['把判断依据留在流程里','先展示工程师如何进入业务，再用产品组件解释哪些内容可以复用。','选一封包装询盘，分别请跟单核尺寸、工程核工艺、销售确认答复。用同一组规则回放下一封。','更换纸种或交期后，草稿能否指出需重新确认的条目？','gw-01'],
 ['交付要覆盖第二位使用者','将问题地图、工程构建和一线采用连在一起，便于采购方追问每一步的负责人。','跟着售后人员走一遍资料定位。训练结束换一位同事，仅凭交接包复现同类工单。','脱离开发者后，能否独立找到有效版本并识别缺失条件？','gw-27'],
 ['把开发与运行分成两张清单','企业页分开呈现做出智能体的团队与运行智能体的管理工具。','用打印设备工单测试识别与分流，再断开一个目录，观察任务能否保留输入并交回人工。','能否分别解释业务误判、数据缺失与系统故障？','gw-08'],
 ['先定责任，再分期采购','案例以业务职能和行业组织，年报中的不同合同类型说明工作范围需要不同计费逻辑。','先固定核销样本和核对规则，再按接口的实际工作量评估集成。运行支持另列服务周期。','谁能批准新接口和新增字段？展品未回时由谁查证？','gw-26'],
 ['让验收定义先于模型选型','FDE 页把观察过程、定义成功、生产验证和扩大使用写成一条清晰路径。','选择一组设备手册并留出带版本矛盾的盲测题。检索要给出处，不确定时返回补问。','命中型号但版本不符的回答，能否在到达用户前被拦下？','gw-40'],
 ['在员工原来的地方交接','产品能力与版本权益分开说明，便于企业先看能否接入，再决定订阅档次。','以标签改稿为例，先把改字、改刀线和签样分列，再将各项待办推给对应角色。','退回修改后，原来的批准状态会不会被错误沿用？','gw-24'],
 ['先评估软件许可，再算自动化回报','产品页让试用和方案咨询并列。价格说明将企业账号、开发和私有化分开讨论。','从跨平台费用单的下载与整理开始，模拟一次重复下载和一次字段变化。正式写入前由财务确认。','任务重复运行时，能否避免重复统计或覆盖原表？','gw-30']
]

// Reported by the publisher. Keep the denominator and qualification next to each figure.
export const evidenceGlobal=[
 ['AARP · 首个原型','45 天内','Palantir 的 2024 年二季度材料引用 AARP 的项目负责人，记录首个原型发布所用时间。','训练营的五天、客户首个原型的周期和正式接入时间应分开看。','https://investors.palantir.com/files/Palantir%20Q2%202024%20Business%20Update.pdf#page=5'],
 ['硬件制造商 · 供应链追因','1,500+ 起 / 天','Distyl 披露其工具每日为逾 1,500 起供应链中断追查原因，覆盖 30 多种情境。','缩短 80% 分析时间是增强后的目标，原文没有将它列为实测节省。','https://www.distyl.ai/case-studies/f50-hardware-manufacturer'],
 ['Galley · 单份食谱录入','最长 10 分钟 → 不足 1 分钟','Tribe AI 把散落在文件里的食谱整理为 Galley 可用的结构化字段。','原值是单份录入时间的上限。若要迁移到单据场景，还应计入确认和退回工时。','https://www.tribe.ai/case-studies/galley'],
 ['电动车制造商 · 线束资料','装配时间下降 45%','Turing 将分散的线束资料整合为设计门户，让装配和服务团队直接访问所需信息。','这里衡量装配准备和执行时间，无法直接推导全厂产能或人工成本。','https://www.turing.com/case-study/unified-wiring-design-portal'],
 ['Accenture 采购团队 · 请购审批','60 小时 → 15 小时','团队用 Celonis 查找流程差异，再调整当地的审批与自动化步骤。','这是一个国家团队的平均审批周期，包含等待时间。不能当成人均节约 45 个工时。','https://www.accenture.com/en/case-studies/about/turning-process-friction-into-flow'],
 ['Kuken · 查找替换件图纸','近 1 小时 → 4.5 分钟','Kuken 与 Recursive 基于 OpenAI API 开发检索工具，工程师由零件信息定位候选图纸。','所计时间只覆盖查图。设备上的版本适用性、签核和安装仍需分别确认。','https://openai.com/index/kuken/'],
 ['翰博高新 · 生产工序通知','信息流转效率提升 80%','飞书案例介绍，每道工序结束后，表格工作流会提醒下一岗推进。','原文口径是信息流转效率。国文试点应单独记录从发出到签收的时间和漏接数。','https://www.feishu.cn/customers/hibr2'],
 ['林清轩 · 线上渠道对账','15.33 人天 → 3 小时','影刀披露原有多渠道对账的人力投入，并给出 RPA 执行任务所需时间。','两端量纲不同。复测时要补记人工复核和异常处理，再估算实际节省。','https://www.yingdao.com/case/detail/ECommerce/lqx/']
].map(([name,number,what,limit,url])=>({name,number,what,limit,url}))
export const researchTable=()=>[
 ['研究对象','研究领域','定位语或标题','官网结构','定价或询价方式','交付方法','国文可采用的做法','关联能力','来源','补充资料','原文案例','披露指标','具体环节','口径边界','案例出处'],
 ...libraryGlobal.map((r,i)=>{const e=evidenceGlobal[i];return [r.name,groupsGlobal[r.group],r.signal,r.nav,r.price,r.method,r.apply,byOffer(r.offer).name,r.link,r.ref,e?.name||'',e?.number||'',e?.what||'',e?.limit||'',e?.url||'']})
]
import {byOffer} from './offers.js'

