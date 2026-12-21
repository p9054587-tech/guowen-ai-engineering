// Private implementation for the Worker and the owner's local quoting utility.
// Inputs must pass the structured selection checks before they reach this function.
import {byNeed,byOffer,systems} from '../../public/data/offers.js'
import {industries} from '../../public/data/cases.js'
import {scales} from '../../public/data/rules.js'
export function inquirySummary(x,plan,pilot,roles){
  const product=plan.product
  const names=x.systems.map(k=>systems[k]).join('、')
  const tasks=x.issues.map(k=>byNeed(k))
  const specialties=[...new Set(tasks.map(t=>roles[String(t.offer)]))].join('、')
  const priorities=tasks.map(t=>t.name).join('、')
  const memo=[industries[x.industry]+' / '+scales[x.scale].label+' / '+names,
   pilot.c?'对应原型 '+pilot.c.id.toUpperCase()+' · '+pilot.c.title:'',
   '优先处理 '+pilot.focus,'实施范围 '+pilot.scope+pilot.limit,'样本 '+pilot.sample,
   '首期交付 '+pilot.deliverables.join('、'),'人工把关 '+pilot.review,
   '验收 '+pilot.metric+'。'+(pilot.c?'逐笔对照已签认的历史记录，保留所有差异。':product.accept),
   '范围说明 '+product.limit,
   plan.privateOnly?'敏感资料限内网，私有部署费用单列。':'',
   ...tasks.slice(1).map(t=>'后续备选 '+t.task+'，对应'+byOffer(t.offer)?.name+'，请单独报价。'),
   '请分列人日、接口、一次性费用、软件许可、月度用量与运维。'].filter(Boolean).join('\n')
  return {names,priorities,specialties,memo}
}
