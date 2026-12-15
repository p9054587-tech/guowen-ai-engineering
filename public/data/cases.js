export const industries = {
  trade: '外贸出口', manufacturing: '生产制造', retail: '电商零售',
  service: '专业服务', chain: '连锁经营', other: '其他行业'
};
export const types = { sample: '中小企业实战样板', transfer: '外部大工程迁移', demo: '方案演示' };

// 每个数字都与它的来源、分母和实施状态一起展示。
export const cases = [
  {
    id:'quotation', code:'GW / 01', type:'sample', industries:['trade','manufacturing'], art:'quote',
    title:'外贸询盘转报价草稿', audience:'2–15 名业务员，有产品目录和有效价格表的工厂',
    summary:'从英文询盘提取规格与数量，按有效价表生成报价，由业务员确认后发出。',
    pain:'规格藏在邮件正文里。新人反复查价，也容易漏问币种、贸易条款或目的港。',
    solution:'提取型号、数量和贸易条款，按批准价表匹配阶梯价。缺运费或规格时列出追问，保留人工发送。',
    comparison:{before:12,after:5}, metric:'12 → 5', unit:'分钟 / 封', evidence:'示例测算', status:'样板方案 · 待验证',
    basis:'假设每月 300 封，单封由 12 分钟降至含复核 5 分钟，约释放 35 工时/月。',
    migration:'从一个产品系列、一份 Excel 价表和一种语言开始，先检验错价和缺项。',
    stack:['字段提取','Excel 查价','邮件模板']
  },
  {
    id:'delivery-note', code:'GW / 02', type:'sample', industries:['manufacturing'], art:'doc',
    title:'送货单识别与差异复核', audience:'1–5 名仓管，有固定供应商和物料编码的加工厂',
    summary:'拍照读取送货单，逐行核对采购记录，将超量、重单和单位差异交给仓管。',
    pain:'仓管重复录入物料号。箱和件混用、分批交货或重复拍照容易引起错单。',
    solution:'识别单据行，匹配采购单和物料字典，原图与字段并排。对模糊数值和单位差异标记复核。',
    comparison:{before:6,after:3}, metric:'6 → 3', unit:'分钟 / 张', evidence:'示例测算', status:'样板方案 · 待验证',
    basis:'以每月 600 张、含人工复核为假设，预计释放 30 工时/月。另计差异漏检。',
    migration:'先处理一家供应商的一种版式，导出待入库表，仓管签认后再入库。',
    stack:['OCR','物料字典','Excel 导出']
  },
  {
    id:'settlement', code:'GW / 03', type:'sample', industries:['retail','service'], art:'ledger',
    title:'平台结算与订单对账', audience:'1–3 名财务，每月处理数百至数千笔订单的卖家',
    summary:'把订单、退款和平台费用合并核对，让财务从差异金额追溯到原始行。',
    pain:'订单表与结算表口径不同，退款跨期后，单靠肉眼很难解释每笔差额。',
    solution:'按订单号、结算批次归集明细，规则计算预期金额。差异附原始行和待查原因供财务复核。',
    comparison:{before:5,after:2}, metric:'5 → 2', unit:'小时 / 批', evidence:'示例测算', status:'样板方案 · 待验证',
    basis:'假设每月 4 批，人工每批 5 小时，使用工具后含复核 2 小时，约释放 12 工时/月。',
    migration:'先跑一家店一个周期，用平台导出文件和现行费用规则验收。',
    stack:['规则匹配','Power Query','差异报表']
  },
  {
    id:'manuals', code:'GW / 04', type:'transfer', industries:['manufacturing','trade','service'], art:'knowledge',
    title:'从顾问知识助手到售后手册查询', audience:'有多个产品型号、3–20 名售后或客服人员的企业',
    summary:'借鉴摩根士丹利的专家评测方法，让售后回答带上型号、版本和手册页码。',
    pain:'客服在多版手册里寻找答案，配件兼容或保修口径容易混淆。',
    solution:'原项目由顾问和工程人员评估回答。迁移版按型号、版本检索核准资料，输出引用，版本冲突转技术员。',
    metric:'>98%', unit:'原项目顾问团队采用率', evidence:'第三方披露', status:'迁移方案 · 待验证',
    basis:'OpenAI 披露超过 98% 的摩根士丹利财富管理顾问团队活跃使用助手。此数字仅描述原项目采用情况。',
    migration:'先整理 20 份有效资料，留出 20 道可回答题和 10 道缺资料题，分别测试答案、出处和转人工。',
    stack:['RAG','版本过滤','引用回溯'], source:{name:'OpenAI · Morgan Stanley',url:'https://openai.com/index/morgan-stanley/'}
  },
  {
    id:'reviews', code:'GW / 05', type:'transfer', industries:['retail','trade'], art:'faq',
    title:'从车型评论摘要到出海产品 FAQ', audience:'有独立站、历史问答和多款产品的出海品牌',
    summary:'借鉴 CarMax 的编辑审核机制，用买家问题确定 FAQ，用规格表审核参数。',
    pain:'用户重复追问兼容性和参数，运营写详情页时又很难找到真正高频的问题。',
    solution:'原项目汇总车主评论并由编辑审核。迁移版归类授权使用的买家问题，生成中英文 FAQ，负责人逐条审稿。',
    metric:'80%', unit:'原项目编辑审核通过率', evidence:'第三方披露', status:'迁移方案 · 待验证',
    basis:'微软案例记录 CarMax 为 5,000 个车型页面制作评论摘要，编辑审核通过率为 80%。',
    migration:'先取 3 个型号、100 条获准使用的评价或问答，验收 15 条有来源的 FAQ，参数指向现行规格表。',
    stack:['文本聚类','规格表校验','人工审稿'], source:{name:'Microsoft · CarMax',url:'https://www.microsoft.com/en/customers/story/1501304071775762777-carmax-retailer-azure-openai-service'}
  },
  {
    id:'invoice', code:'GW / 06', type:'transfer', industries:['chain','service','retail'], art:'doc',
    title:'从多门店开票到开票资料预审', audience:'3–20 家门店、由总部财务集中处理开票的企业',
    summary:'借鉴茶颜悦色的多门店自动化，把申请收集、资料查重和补件先做好。',
    pain:'各门店以不同格式报送申请，总部财务反复追问抬头、订单号和金额。',
    solution:'影刀披露茶颜悦色的门店开票自动化项目。迁移版在统一表单内查重、查订单并退回补件，财务在原系统开票。',
    metric:'600+', unit:'原项目覆盖门店', evidence:'第三方披露', status:'迁移方案 · 待验证',
    basis:'影刀公开案例列出原工程覆盖 4 省、600 多家门店，指标描述实施范围。',
    migration:'从 3 家门店开始，回放 30 笔历史申请，检查 5 笔已知异常，同时记录正常申请误拦数。',
    stack:['统一表单','规则查重','财务待办'], source:{name:'影刀 · 茶颜悦色',url:'https://www.yingdao.com/case/list'}
  },
  {
    id:'handoff', code:'GW / 07', type:'demo', industries:['service','chain','other'], art:'ledger',
    title:'跨岗位任务交接与逾期提醒', audience:'使用表格分派任务的项目组、服务商和连锁门店',
    summary:'用模拟工单展示受理、分派、确认与退回，让交接责任清晰可追溯。',
    pain:'任务分散在群聊中，遇到补件或改派时难以确认由谁处理。',
    solution:'模拟工单记录负责人、截止时间和状态。未确认的任务留在待办队列，更改可追溯。',
    metric:'4',unit:'个示意处理环节',evidence:'演示设定',status:'概念演示 · 模拟流程',
    basis:'受理、分派、确认、退回共 4 个环节，使用模拟流程说明设计。',
    migration:'选一类高频工单，先在现有共享表验证交接规则，跑通后再接入提醒工具。',
    stack:['共享表单','状态规则','提醒']
  }
];
