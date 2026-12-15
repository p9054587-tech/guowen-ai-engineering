export const groups = {
 pack: {name:'包装与印刷',method:'字段抽取、规格校验、双语模板',handoff:'打样单或校稿清单',measure:'将每份订单的必填项与跟单人员标注逐项对照，并计时到可交印前为止。'},
 parts: {name:'电子与物料',method:'表格解析、规格字典、差异比对',handoff:'工程复核表',measure:'以工程师逐行标记的位号、料号和图纸字段为基准，统计漏报、误报及复核时间。'},
 check: {name:'检测与专业服务',method:'版面读取、表单规则、跨文档比对',handoff:'带出处的受理或校对记录',measure:'把受理人员或项目经理确认的差异作为答案，按样本记录命中、漏检和补件次数。'},
 machine: {name:'机械与仪表',method:'规格提取、单位归一、必填条件检查',handoff:'技术确认单',measure:'请工程师标出可以直接开工的样本，比较两种做法的缺项数和首次整理用时。'},
 freight: {name:'国际物流',method:'单据解析、单位校验、费用规则比对',handoff:'业务核对单',measure:'以操作员签核的明细为基准，逐单记录差错、未决项及准备时间。'},
 support: {name:'设备与技术支持',method:'机型字典、文档版本筛选、出处检索',handoff:'带资料依据的回复草稿',measure:'用未参与原型配置的问题测试机型、版本和出处。答案不足时应转人工。'},
 stage: {name:'舞台与灯光',method:'参数表解析、版本校验、双语对照',handoff:'售前规格对照表',measure:'由产品专员逐项核对参数、单位和出处，记录查找时间及不同口径的误配数。'}
};
export const referenceMaterials = [
 {by:'OpenAI',title:'工程师如何进入业务现场',body:'从实际岗位观察流程，选择可评测的工作，再与一线团队共同验证。适合用于准备首次走查。',page:'https://openai.com/business/forward-deployed-engineering/'},
 {by:'Palantir DevCon',title:'工作流编辑器与业务操作台',body:'在工作流编辑器和客服界面之间对照规则、上下文与业务动作。可用于设计人工批准的位置。',page:'https://www.palantir.com/devcon/dc1/',image:'https://www.palantir.com/assets/xrfr7uokpv1b/7wOPBnkS9LnN9DYbzDGSZs/da7d8eee83186f7dd8144c57bb810b0b/WorkflowBuilder_DevCon1.png?quality=70&width=1200'},
 {by:'Palantir Foundry',title:'AI FDE 的任务模式',body:'这是 Palantir 在 Foundry 中的产品界面。图中可观察任务模式、工具选择和执行范围。',page:'https://www.palantir.com/docs/foundry/announcements/2026-03',image:'https://www.palantir.com/docs/resources/foundry/announcements/release-notes/2026-03-11-191918-ai-fde-ai-fde-mode-selector-pn.png'},
 {by:'UiPath',title:'文档字段的人工验证台',body:'左侧字段与右侧原件并排。适合借鉴到送检申请、物料清单和货运单据的复核界面。',page:'https://docs.uipath.com/de/document-understanding/standalone/2020.10/user-guide/validation-station',image:'https://docs.uipath.com/de/api/binary/document-understanding/2/125301/118145'}
];
