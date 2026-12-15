import {$,$$} from './common.js'
import {lab} from './gfd-tools.js'

// Apply one named edit to the demonstration fixture, then run the same tool as a manual edit.
export const experiments={
 inquiry:[['改订 80 卷','起订量以上，按表重新核价。',[0,'120 rolls','80 rolls']],['改订 20 卷','低于起订量，停在业务复核。',[0,'120 rolls','20 rolls']]],
 change:[['换成不同单位','单位变了，这一行移出可比金额。',[1,'㎡,48','箱,48']]],
 short:[['把交期推后 7 天','连接线来料可以计入，屏幕仍需补货。',[1,'2026-12-20','2026-12-27']]],
 recon:[['补齐差额和遗漏','保留分笔收款，核对同一业务号汇总后的金额。',[1,'CNY,760','CNY,800'],[1,'SO-104,CNY,120','SO-103,USD,100']]],
 docs:[['补上 2 件','同一货号在三张表上数量一致。',[2,'FISH-45,98','FISH-45,100']]],
 buy:[['只要 11 件','看看整包进位和运费会怎样改变排序。',[0,'97','11']]],
 card:[['补正两条记录','修正负面积和缺失林种，再检查有效卡数。',[0,'XB-03,-1','XB-03,1'],[0,'1.50,,','1.50,防护林,']]],
 due:[['仅看接下来 7 天','保留已逾期事项，缩短未来提醒窗口。',[1,'14','7']]],
 booking:[['第二单推迟半小时','上一单结束时接下一单，时段可以相接。',[0,'技师A,09:30','技师A,10:00']]],
 sizes:[['补齐黑色 40 码','填入缺少的 10 双，复核客户合计。',[0,'12,20,,8','12,20,10,8']]],
 threeway:[['补录第 4 箱','收货数量已对上，另一单的币种还需要确认。',[1,'R3,P100,2,箱,3','R3,P100,2,箱,4']],['再核准发票币种','假设供应方另开了正确发票，三行均可交财务复核。',[1,'R3,P100,2,箱,3','R3,P100,2,箱,4'],[2,'个,USD,3','个,CNY,3']]]
}
export function changedSample(id,index){
 const vals=lab[id].inputs.map(([,t])=>t)
 for(const [i,a,b] of experiments[id][index].slice(2)){
   if(!vals[i].includes(a))throw new Error('样本发生变化，请手动填写')
   vals[i]=vals[i].replace(a,b)
 }
 return vals
}
export function presets(id){
 return `<div class="presets"><div><span>换个样本</span>${experiments[id].map(([n],i)=>`<button type="button" data-preset="${i}" aria-pressed="false">${n}</button>`).join('')}</div><p role="status">将替换下方输入并重新计算，仅使用虚构数据。</p></div>`
}
export function bindPresets(id,form,run){
 const reset=()=>{
   $('.presets p').textContent='将替换下方输入并重新计算，仅使用虚构数据。'
   $$('[data-preset]').forEach(el=>el.setAttribute('aria-pressed','false'))
 }
 form.addEventListener('input',reset)
 form.addEventListener('reset',reset)
 $$('[data-preset]').forEach(el=>el.onclick=()=>{
   reset()
   const index=+el.dataset.preset
   changedSample(id,index).forEach((value,i)=>{form.elements['i'+i].value=value})
   el.setAttribute('aria-pressed','true')
   run()
   const response=$('.tool-response h3')
   $('.presets p').textContent=experiments[id][index][1]+(response?' '+response.textContent:'')
 })
}
