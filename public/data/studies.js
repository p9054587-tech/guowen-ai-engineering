
import {cases} from './cases.js'
// All third-party numbers belong to the linked publication. Local demonstrations and pilot designs are independent.
const additions=[
 {id:'kuken',title:'在 70 年的档案里，找到一张备件图',industries:['manufacturing','service'],audience:'留有历年图纸、维修单和部件号的加工厂或设备服务商',
  summary:'面对横跨 70 年的冷却塔档案，工程师先用零件号搜到候选，再结合历次检修记录核对实物。',
  pain:'同一零件换过名称和图号。图纸能搜到，是否仍可用于这台设备还要另查。',
  solution:'将机型、出厂批次和部件号关联到图纸目录。检索时先看版本与替代关系，再比对图纸原件。旧版和未签认版本只能作参考。',
  metric:'4.5',unit:'分钟找到一张图',basis:'OpenAI 记录，Kuken 的工程师查找一张替换零件图所需时间从接近一小时降至 4.5 分钟。原文中的全年预估值未计入。',
  migration:'只取一个设备系列的图纸目录和 20 张维修旧单。记录首选图号是否正确、冲突版次有没有被拦下，以及含工程师核对的用时。',
  stack:['图纸索引','别名映射','版本校验'],source:{name:'OpenAI · Kuken Industries',url:'https://openai.com/index/kuken/'}},
 {id:'inventory',title:'缺一块物料，哪些订单会受影响？',industries:['manufacturing','retail','chain'],audience:'采购、生产计划与仓库各用一份台账的制造企业',
  summary:'Beyond Meat 将分散的库存数据放在同一视图内。计划人员可以沿同一种物料查看库存情况。',
  pain:'采购看在途，仓库看实存，排产还要扣掉已预留的数量。三个人对可用库存给出三个答案。',
  solution:'先统一物料编码与计量单位。账上可用量扣除预留后与工单需求比较，在途另列，缺口随工单编号流转。',
  metric:'Inventory 360',unit:'已部署的库存视图',basis:'Palantir 的 AIPCon 材料将这项已部署的工作流称为 Inventory 360。会上探索的供应商邮件处理场景另计，未把它列为投产结果。',
  migration:'从一条产线选 10 张工单，导入物料表和同一天的库存快照。库管核实缺料项，采购单独补录到货承诺，次日核查误报。',
  stack:['表格导入','物料编码','缺口清单'],source:{name:'Palantir · Beyond Meat（PDF）',url:'https://www.palantir.com/assets/xrfr7uokpv1b/4rM2L8TANQGcPsLKOzdMJ0/6795f2b89327a87361743319836f0c42/AIPCon_Mar_-24_-_Bootcamp_One-Pager_-_Beyond_Meat.pdf#page=1'}},
 {id:'stadler',title:'外语来件，哪些词必须保留原文？',industries:['manufacturing','trade'],audience:'销售和工程师需要频繁核对外语参数的设备出口商',
  summary:'STADLER 让团队按岗位制作专门的助手，处理翻译、邮件和初稿等日常任务。',
  pain:'邮件里一个缩写或公差符号被改写，就可能使工程师按错误规格核价。',
  solution:'原文、建议译法、术语出处并排放置。单位和料号保留原样，新词进入术语待审核清单，业务员确认后再发送。',
  metric:'125+',unit:'个内部定制 GPT',basis:'OpenAI 案例披露的是 STADLER 内部创建的助手数量，未按这个数推算客户或项目数量。',
  migration:'先做一种语言和一个产品系列。用 20 封留出邮件评估数字丢失、术语误译和人工改写次数。由工程师维护术语表。',
  stack:['核准术语库','数字保真检查','双语工单'],source:{name:'OpenAI · STADLER',url:'https://openai.com/index/stadler/'}},
 {id:'fin',title:'客服答到哪一步，应该交给人？',industries:['retail','service','trade','chain'],audience:'产品版本多、常见问题集中、需要跨班组交接的客服团队',
  summary:'Intercom 在 Fin 的客户支持中使用 Claude。衡量能解决多少问题时，也要看哪些情况应该升级给客服。',
  pain:'“无法使用”可能对应连接、版本或权限问题。资料缺失时给出肯定答复容易造成第二次返工。',
  solution:'先按场景收集设备型号、错误提示和系统版本。只从已批准的帮助文档取答案，并显示出处。涉及退款、例外授权或缺失资料时生成转人工摘要。',
  metric:'51%',unit:'原案例披露的平均解决率',basis:'Anthropic 案例引用 Fin 在个性化调优前的平均解决率。不同业务的样本、问题难度与解决定义需要重新约定。',
  migration:'将常见问题、资料冲突和需授权三类各留出 10 条，由客服主管盲评。分别统计正确解决、错误承诺与应转未转。',
  stack:['帮助中心检索','意图分流','转人工摘要'],source:{name:'Anthropic · Intercom',url:'https://claude.com/customers/intercom'}},
 {id:'amns',title:'发票到了，收货记录却只到一半',industries:['manufacturing','service','retail'],audience:'有订单、收货、发票三套明细，常有分批交付的采购与财务团队',
  summary:'AM/NS India 使用 UiPath 的文档理解能力处理供应商发票。迁移时优先解决分批收货和差异核查。',
  pain:'一行采购可能分两次到货，发票却按整行开出。单看总金额容易漏掉少收或单位混用。',
  solution:'按订单号和行号关联已去重的收货明细，分别核数量、单位、币种和金额。无法唯一匹配时保留原始行，由财务复核。',
  metric:'30万+',unit:'张发票 / 年均处理量',basis:'UiPath 案例列出的原系统年均发票处理规模。它描述业务量，不能直接用来估计小企业节省的人工。',
  migration:'从一名供应商和一个月的记录起步。选择 20 行完整结算和 5 行已知异常，用人工结果核查匹配和漏报。保留付款人工授权。',
  stack:['OCR','采购行匹配','异常复核'],source:{name:'UiPath · AM/NS India',url:'https://www.uipath.com/resources/automation-case-studies/amns-streamlines-invoice-processing-with-document-understanding'}},
 {id:'skyworth',title:'大促订单和发票怎样一笔笔对上？',industries:['retail','chain','service'],audience:'大促期间要批量查询订单、退款和开票状态的品牌与网店',
  summary:'创维的客服自动化涵盖大促发票与订单关联等任务。小团队可以先把客服来回查单的动作减少一步。',
  pain:'客服按平台订单号查询，财务按开票明细追溯。发生拆单或部分退款时，同一笔业务在两张表里金额不同。',
  solution:'用原始订单号建立关联，拆开退款、折扣和开票状态。只将有差异或缺少凭据的记录分派给负责人。',
  metric:'97',unit:'个多场景新增应用',basis:'影刀案例披露，截至文中所述的 11 月，创维用户体验部在多个业务场景累计新增 97 个 RPA 应用。单一开票流程的数量未单列。',
  migration:'选一次活动的 50 笔订单，在表格副本中回放整单、拆单和退款。追到差异原始行后，再决定是否接平台接口。',
  stack:['平台导出','订单归集','差异工单'],source:{name:'影刀 · 创维',url:'https://www.yingdao.com/case/detail/Retail/cw/'}}
]
const links={
 quotation:['#demo?tool=inquiry','试算一封询盘','carton','用同一批询盘比对价格、数量、交期和缺项。未经确认的草稿留在待审栏。'],
 'delivery-note':['#demo?tool=threeway','核对分批收货','port','把重复拍照、拆分送货和计量单位不一致加入留样。漏掉关键差异时，保留原人工入库流程。'],
 settlement:['#demo?tool=recon','试算两张账单','support','跨期退款另列到未决表。逐笔复核人民币与外币差额，抽查标为相符的明细。'],
 manuals:['#demo?case=gw-32','试用手册索引','machine','缺型号或版本冲突时不引用旧版结论。答案和出处分开计分，由售后主管共同复查。'],
 reviews:['#demo?case=gw-37','核对耗材答复','support','原车型评价与本地产品答疑的口径不同。抽查原话和参数对应关系，拒绝无出处的兼容性承诺。'],
 invoice:['#demo?tool=threeway','查看关联单据复核示例','carton','把误拦正常申请、重复记录漏过和缺件数分别计数。示例工具演示三单复核，正式开票仍由财务处理。'],
 handoff:['#demo?tool=field','另看走访记录流转','stage','保留退回原因、改派记录和当前负责人。逾期未确认时只登记待办。'],
 kuken:['#demo?case=gw-11','打开图纸版次锁','drawing','留出同名不同版次的样本。任何旧版误当现行版的情况都需要暂停自动推荐并补查目录。'],
 inventory:['#demo?tool=short','计算工单缺料','port','账龄、预留与在途各自标注截点。库存快照过期时提醒库管复盘，不据此触发采购。'],
 stadler:['#demo?case=gw-04','打开双语制袋工单','carton','单独核对规格、单位和贸易条款。金额或尺度未确认时，回到原邮件继续追问。'],
 fin:['#demo?case=gw-19','试用扫码工单分流','support','将升级路径和处理权限写进工单模板。客户明确请求人工时保留直接转接入口。'],
 amns:['#demo?tool=threeway','模拟采购三单匹配','chip','收货行重复、计量单位冲突或发票币种不同时必须标出。审批与付款继续在原系统完成。'],
 skyworth:['#demo?tool=recon','试算订单金额差异','port','以活动结束日为界保存快照。跨期记录移交下期，不用其他订单的盈余冲抵。']
}
export const studies=[...cases,...additions.map(c=>({...c,type:'transfer',evidence:'第三方披露',status:'迁移建议 · 待验证'}))].map(c=>{
 const [demo,action,image,guard]=links[c.id]
 return {...c,demo,action,image,guard}
})
export const ownProjects=[
 {id:'gfd',name:'国文 GFD 工具箱',file:'real-gfd',title:'让一线同事当场核算一笔业务',demo:'#demo?tool=inquiry',action:'试用 11 个工具',what:'询盘、报价、订单和收货记录原本分散在不同表格中。把一项任务做成一个可以独立运行的小工具，输入样例就能看到计算过程和异常。',how:'展示内部工具箱的 11 个计算模块，涵盖报价、缺料、排班与对账。可改动输入、检查差异并导出 CSV。',check:'把第二行实收数量从 3 箱改为 4 箱，观察数量差异是否消失。再用更正后的发票比对币种。',limits:'演示运行本地规则，保留人工确认。未经授权不接入邮箱、库存或财务系统。'},
 {id:'field',name:'国文走访 CRM',file:'real-field',title:'多次到访同一家公司，名录只计一次',demo:'#demo?tool=field',action:'试用走访工作台',what:'项目负责人需要同时看到接触过多少家公司、每次沟通谈了什么、还要跟进谁。一次回访不应重复增加已走访企业数。',how:'复用内部走访系统的到访判定与记录合并逻辑，按唯一记录编号合并日志，按更新时间选择企业状态。',check:'选择样例货代 B，勾选到访并保存摘要。已到访应从两家变成三家。再录一次，企业仍为三家，货代下有两条记录。',limits:'只展示记录模块。企业名录和走访内容均为虚构，刷新即恢复，演示与内部数据库隔离。'}
]
