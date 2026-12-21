// A small case-based recommender. Learn TF-IDF weights from this catalogue and
// labelled intent phrases; no remote inference and no free text persistence.
import {byOffer,caseNeeds,needs,byNeed,planFor,systems,technologies} from '../data/offers.js'
import {refinePlan} from '../data/pilot-scope.js'
import {industries} from '../data/cases.js'
import {scales,sectors} from '../data/rules.js'
import {projects,findCase} from './models.js'
const labels={
 entry:['纸质单据要抄很多遍 手动登记送货单 录入表单','识别发票照片 扫描件自动填表 OCR 录单 报销单','快递面单识别 把合同转成数据 发票录入耗时间'],
 quote:['报价跟进慢 客户询价 回复邮件 销售询盘','外贸回信 询盘转订单 产品报价单 销售跟单 外贸报价忘记跟进','客户留资 CRM 商机 丢单 报价反复询问规格'],
 support:['客服成本高 售后工单 积压 客服回复','客服答疑 客诉退换 靠人处理咨询 相同问题反复回答','客户服务 分流派单 重复问题 响应客服'],
 ledger:['财务对账慢 电商平台结算 支付差额 费用核销','银行流水核对 发货单收款比对 月底对账','核对订单金额 对账退货 电商多平台账单核查 收支对不上'],
 knowledge:['知识库找资料 手册搜索 图纸检索 制度问答','说明书查找慢 维修技术文档 售后资料 难以查到出处','知识问答 培训新人 检索图纸 文档难找'],
 review:['合同审查 法务审核 投标 标书生成 标书排查文字错误','文档校对 合同风险条款 文件版本对照审校','比对报告格式 附件缺失 招投标 批量校对'],
 islands:['打通 ERP 与 CRM 经营驾驶舱 数据孤岛 订单看板','仓储入库出库系统看板 销售生产数据散落 经营指标','物料信息整合 数据中台 管理层报表 大屏 统一口径'],
 workflow:['审批卡住 部门协作交接 自动上架 发货提醒 订单自动同步','重复操作 RPA 流程机器人 自动填报 库存同步','任务排班 任务催办 漏掉审批 多系统搬运 抄数据 通知'],
 privacy:['数据不出本地 内网 私有部署 模型网关 调用限额','不能联网 隐私 涉密 安全权限 权限隔离 离线运行','本地模型 多模型调度 API 用量控制 内部大模型 脱网']
}
const features=value=>{
 const xs=String(value).toLowerCase().match(/[a-z0-9]+|[\u3400-\u9fff]+/g)||[]
 const out=new Set()
 for(const x of xs){
  if(/^[a-z0-9]/.test(x)){out.add(x);continue}
  for(let j=2;j<=3;j++)for(let i=0;i+j<=x.length;i++)out.add(x.slice(i,i+j))
 }
 return [...out]
}
const rows=projects.map(c=>({label:caseNeeds[c.n-1],item:c,tokens:features([c.brand,c.industry,c.title,c.m.title,c.m.question,c.input,c.output,...c.m.path].join(' '))}))
const train=[...Object.entries(labels).flatMap(([label,texts])=>texts.map(s=>({label,tokens:features(s)}))),...rows]
const df=new Map()
for(const r of train)for(const f of r.tokens)df.set(f,(df.get(f)||0)+1)
function vector(tokens){
 const v=new Map();let norm=0
 for(const f of tokens)if(df.has(f)){const w=1+Math.log((train.length+1)/(df.get(f)+1));norm+=w*w;v.set(f,w)}
 return {v,norm:Math.sqrt(norm)||1}
}
const examples=train.map(r=>({...r,vec:vector(r.tokens)}))
function similarity(a,b){
 let dot=0;for(const [f,x] of a.v)dot+=x*(b.v.get(f)||0)
 return dot/(a.norm*b.norm)
}
export function predict(question){
 const q=vector(features(question)),scores=new Map()
 const best=examples.map(r=>({...r,score:similarity(q,r.vec)})).sort((a,b)=>b.score-a.score).slice(0,5)
 for(const r of best)if(r.score>.07)scores.set(r.label,(scores.get(r.label)||0)+r.score*r.score)
 const order=[...scores].sort((a,b)=>b[1]-a[1])
 return order.filter(([,s])=>s>=order[0][1]*.35).slice(0,2).map(([id])=>id)
}
const paired={entry:'workflow',quote:'knowledge',support:'knowledge',ledger:'islands',knowledge:'support',review:'knowledge',islands:'ledger',workflow:'entry',privacy:'knowledge'}
const targetFor={trade:{quote:12,entry:4,support:37,knowledge:14},manufacturing:{quote:5,entry:3,islands:22,knowledge:27},service:{entry:38,review:7},retail:{support:19,ledger:30},chain:{support:8,entry:3}}
export function recommend(data,question=''){
 const plan=planFor(data)
 if(!plan)return null
 const {first,product,second}=plan,selected=findCase(data.caseId),pilot=refinePlan(plan,data)
 const q=vector(features(question))
 const ranked=examples.filter(r=>r.item&&r.label===first.id).map(r=>{
  const c=r.item
  return {c,score:4*similarity(q,r.vec)+Number(c.sector===data.industry)*.4+Number(targetFor[data.industry]?.[first.id]===c.n)*.65+Number(first.examples.includes(c.n))*.12}
 }).sort((a,b)=>b.score-a.score)
 const example=selected&&caseNeeds[selected.n-1]===first.id?selected:ranked[0]?.c
 const next=second||byNeed(paired[first.id])
 const team=scales[data.scale]
 const refs=data.systems.map(k=>systems[k])
 const primary=example?example.m.title:first.task
 const main=first.id==='privacy'?'准备一组脱敏的模型请求':pilot.source
 const nextLine=second?'第二阶段':'延伸建议'
 return {...plan,pilot,next,nextLine,example,primary,main,refs,
  header:[industries[data.industry],team.label,refs.join('、')].join('　/　'),
  context:[team.scope,team.owner].join('，')+'。'+sectors[data.industry].guard+'。',
  strategy:main+'，'+pilot.focus+'。先比较'+pilot.metric+'，再决定是否扩展到其他团队。',
  boundary:product.limit+(plan.privateOnly?' 仅用脱敏副本试验，内网部署需单列预算。':''),
  why:pilot.limit
 }
}
