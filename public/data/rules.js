import { industries } from './cases.js';

export const scales = {
 micro:{label:'1–19 人',owner:'由老板或岗位负责人兼任验收人',scope:'一个岗位、一份主数据表',rollout:'确认每天有人复核异常后，继续观察一周'},
 small:{label:'20–99 人',owner:'指定部门主管和一名一线员工共同验收',scope:'一个小组、一个完整流程',rollout:'在同组第二位员工上复测，再推广到同岗位'},
 medium:{label:'100–499 人',owner:'业务主管与 IT 共同确认数据权限和验收口径',scope:'一个部门、只读导出、按岗位授权',rollout:'先在第二个班组复测，再评估系统接口'},
 large:{label:'500 人及以上',owner:'由业务、IT 和数据负责人共同确认权限与审计要求',scope:'一个分支机构、沙箱环境、最小权限',rollout:'通过权限和异常回归测试后分批扩展'}
};
export const sectors = {
 trade:{sample:'脱敏询盘、产品目录及当前报价条件',guard:'重点核对币种、单位和贸易条款',preferred:['quotation','reviews','manuals']},
 manufacturing:{sample:'脱敏采购或售后记录、物料编码与现行产品手册',guard:'重点核对物料编码、版本和计量单位',preferred:['delivery-note','manuals','quotation']},
 retail:{sample:'单店导出的订单、结算明细及产品问答',guard:'重点核对订单归属、平台费用和跨期退款',preferred:['settlement','reviews','invoice']},
 service:{sample:'一类服务的历史工单、交付清单和标准答复',guard:'逐条确认客户归属和项目资料的可见范围',preferred:['handoff','manuals','settlement']},
 chain:{sample:'一家门店的申请、订单明细和总部处理规则',guard:'分别标注门店权限、总部复核人及重复申请',preferred:['invoice','handoff']},
 other:{sample:'一个岗位的历史记录、现行表单与参考结果',guard:'与流程负责人定义异常和人工接管条件',preferred:['handoff']}
};
export const pains = {
 quote:{name:'获客与报价',icon:'quote',title:'从询盘中提取需求，生成待审报价',sample:'一周脱敏询盘、有效价表、3 份已确认报价',steps:['整理产品、币种和阶梯价字段','提取需求并查价，缺项自动追问','用留出询盘核对报价，再由业务员确认'],metric:'记录每封含复核的制单时间、错价数和缺项漏报数',cases:['quotation']},
 docs:{name:'单据处理',icon:'doc',title:'识别单据并把差异交给经办人',sample:'同一版式的单据原图、对照台账、已知错单',steps:['对齐单号、物料、数量等字段','识别并匹配台账，标记模糊或异常行','与人工台账逐行比对，导出待审结果'],metric:'记录每张复核耗时、关键字段正确率及异常漏检数',cases:['delivery-note','invoice']},
 knowledge:{name:'知识库检索',icon:'layers',title:'建立能引用原文的岗位知识助手',sample:'一组现行手册、版本清单和常见问题',steps:['梳理资料版本与访问范围','按资料检索并附原文位置，冲突转人工','用有答案及无答案的问题分别验收'],metric:'核对回答与引用是否同时正确，统计缺资料时的转人工率',cases:['manuals']},
 support:{name:'客服与售后',icon:'chat',title:'生成有依据的答复草稿并分流工单',sample:'脱敏客服问答、产品资料和升级处理规则',steps:['归类高频问题并核准标准答案','生成带依据的答复草稿，复杂问题转人工','抽测兼容性、退款和缺资料等问题'],metric:'记录首次响应耗时、人工改写比例与错误承诺数',cases:['reviews','manuals','handoff']},
 workflow:{name:'跨岗流程自动化',icon:'flow',title:'让任务分派、确认与退回可追溯',sample:'一条流程的表单、负责人和最近的交接记录',steps:['画出输入、交接人、截止时间','建立状态和待办，异常进入人工队列','回放改派和超时样例，检查是否遗漏'],metric:'比较交接用时、逾期率及无人认领的任务数',cases:['handoff','invoice']},
 ledger:{name:'财务与对账',icon:'bars',title:'自动匹配账目，输出可追溯差异表',sample:'同周期订单、结算或收款明细及费用规则',steps:['确定匹配键、结算周期和费用口径','按规则比对金额，保留差异对应的原始行','财务检查退款、跨期和重复记录'],metric:'记录每批含复核耗时、未解释差额及误匹配数',cases:['settlement','invoice']}
};
export function diagnose(input) {
 const {industry,scale,pain}=input;
 if(!Object.hasOwn(sectors,industry)||!Object.hasOwn(scales,scale)||!Object.hasOwn(pains,pain))return null;
 const s=sectors[industry], team=scales[scale], rule=pains[pain];
 const ref=rule.cases.find(id=>s.preferred.includes(id)) || rule.cases[0];
 return {profile:[industries[industry],team.label,rule.name].join(' / '),title:rule.title,scope:team.scope,owner:team.owner,
  materials:[rule.sample,s.sample],guard:s.guard,steps:rule.steps,metric:rule.metric,rollout:team.rollout,caseId:ref};
}
