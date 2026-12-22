import {fmt,number,pick,hit,rect,circle,line,label,mid,right,group,grid,sheet,csv,letter} from '../kit.js'
const segments=['到港','到门'],responsible=['本票计入','收货人另付','尚未确认']
export default {
 kind:'业务工具',title:'到门费用分段说明书',role:'国际货运',craft:'多币种报价说明',
 lead:'到港价和到门价到底差在哪里？沿着货物的路走一遍，看每一段谁付款、用什么币种、还有什么没问清。',
 action:'点目的港或派送段，切换本票计入、另付和待核。调整汇率，查看同一张说明书如何变化。',output:'中英费用边界邮件与明细表',
 story:[
 ['客户问价','先选委托终点。历史活动只支持到港和到门这两种问法，演练的金额、汇率和责任分配全部另设。'],
 ['海外代理','目的港服务和末端派送各问一次付款方。到港委托不带入派送费用，金额未知和收货人另付分开表示。'],
 ['商务确认','用原币保留每段报价，再按录入汇率汇总本票范围。英文草稿单独写出未决费用、税费和未包含的服务。']
 ],
 boundary:'路线以历史活动索引为研究背景。所有金额和汇率均为假设。此工具只列费用归属，未处理贸易术语、税率、清关要求和时效。',
 fields:[pick('end','委托终点',segments,'到门'),pick('port','目的港服务',responsible),pick('drop','本地派送',responsible),number('usd','1 USD 折人民币',7,5,10,.01),number('aud','1 AUD 折人民币',4.6,3,8,.01),number('haul','派送费用 / AUD',240,0,4200)],
 presets:[['到门四段',{}],['派送待定',{drop:responsible[2]}],['确认另付',{drop:responsible[1]}]],
 compute({end,port,drop,usd,aud,haul}){
  const names=['集货','海运','目的港服务','本地派送'],english=['Origin','Ocean','Destination handling','Last mile']
  const states=[...responsible,'不在范围'],flags=[0,0,responsible.indexOf(port),end==='到港'?3:responsible.indexOf(drop)]
  const costs=[['CNY',680,1],['USD',410,usd],['AUD',125,aud],['AUD',haul,aud]],tot=k=>costs.reduce((a,[c,n,t],i)=>a+(flags[i]===k?n*t:0),0)
  const bad=flags.includes(2),ink='#173743',tones=['#136a72','#1f5da0','#ae421a','#637381']
  const items=names.map((t,i)=>{
   const f=flags[i],c=tones[f],x=125+i*217
   const view=group(x,0,rect(-96,133,192,251,'transparent')+mid(0,178,t,22,ink,650)+circle(0,238,32,c)+mid(0,246,'0'+(i+1),20,'white',600)+
    mid(0,319,f===3?'—':costs[i][0]+' '+costs[i][1],23,ink,600)+mid(0,362,states[f],20,c,600))
   return i>1&&f!==3?hit(i===2?'port':'drop',states[(f+1)%3],'切换'+t+'承担人',view):view
  }).join('')
  const v=sheet('委托费用分段图',grid(36,'#587d8f',.18)+label(42,63,'华南   /   悉尼     ·     '+end,25,ink,600)+right(855,62,'样例  031',19,ink)+line(125,238,773,238,'#91a6a9',4)+items+line(42,425,855,425,'#90acab',1)+label(44,487,bad?'本票已知部分':'本票演练金额',21,ink,600)+right(852,490,'CNY '+fmt(tot(0)),33,ink,650),'#f2f4ef')
  const email=english.map((s,i)=>s+' / '+['included','paid separately by consignee','pending confirmation','out of scope'][flags[i]]+(flags[i]===3?'':' / '+costs[i].slice(0,2).join(' '))).join('\n')
  return {visual:v,bad,title:bad?'费用归属待确认':'本票折合 ¥'+fmt(tot(0)),
   detail:`${end}演练中，本票计入 ${flags.filter(x=>x===0).length} 段。${bad?'待核费用不加入小计。':'收货人另付折合 ¥'+fmt(tot(1))+'。'}税费另核。`,
   rows:[['本票已列','¥'+fmt(tot(0))],['另付','¥'+fmt(tot(1))],['未决',names.filter((_,i)=>flags[i]===2).join('、')||'无']],
   files:[letter('scope','Freight scope for review','Illustrative breakdown for discussion only.\n'+email+'\nDuties and taxes are excluded. Please confirm all pending costs.'),csv('shipping-scope',[['分段','状态','币种','示例金额','汇率','本票人民币'],...names.map((n,i)=>[n,states[flags[i]],...costs[i],flags[i]===0?fmt(costs[i][1]*costs[i][2]):'—'])])]}
 }
}
