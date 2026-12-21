// Only controlled, published business data belongs in an inquiry. A visitor's
// contacts, own free text, and the research subject's name are never interpolated.
import {fieldCases} from './field-cases.js'
import {caseNeeds,technologies,systems} from './offers.js'
export function refinePlan(plan,x){
 const {first,product}=plan
 const ref=fieldCases.find(c=>c.id===x.caseId)
 const c=ref&&caseNeeds[ref.n-1]===first.id?ref:undefined
 const isGate=product.id==='gateway'
 const names=x.systems.map(k=>systems[k])
 const source=isGate?'隔离测试环境与脱敏调用样本':technologies[x.systems[0]]
 const focus=c?.trial||first.task
 const sample=c?.sample||product.input
 const metric=c?.metric||first.metric
 const review=c?.review||({
  agents:'核对来源与承诺边界，确认后再回复。',
  rag:'核对原件、版本与访问权限，由业务负责人确认。',
  data:'由经办人核对差异，未匹配记录保留原单。',
  rpa:'异常转人工队列，复核通过后再执行。',
  gateway:'由系统负责人复核权限、限额与降级规则。'
 })[product.id]
 const deliverables=c?[c.output,'异常与人工签核清单','试点对照报告']:product.items
 const limit=isGate?'首轮只验证一个模型和一个入口，新增系统接入需单独评估。':
  names.length>1?'首轮只取'+names.slice(0,2).join('、')+'的受控副本'+(names.length>2?'，其余系统另行评估':'')+'。':
  x.systems[0]==='none'?'使用新建采集表。':'使用'+names[0]+'的受控副本，先不回写。'
 const scope=c?'一条流程，'+c.owner+'参与，先验证「'+c.output+'」。':product.scope
 const diagram=[source,c?c.title:product.nodes[1],c?focus:product.nodes[2],review,c?c.output:product.nodes[3],'复盘'+metric]
 return {c,focus,sample,metric,source,deliverables,review,limit,scope,diagram}
}
