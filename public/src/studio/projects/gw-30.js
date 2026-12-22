import {fmt,number,pick,rect,line,path,label,mid,right,group,sheet,svgFile,csv} from '../kit.js'
const confirmation=['地址已核','待核偏远','偏远地区']
export default {
 kind:'业务工具',title:'快递箱规与附加费比较',role:'快递报价',craft:'规则计价',
 lead:'两箱同重同体积，换成长条形就可能换一套费用。把外箱三边拆开填，逐笔看两条示例渠道怎么计价。',
 action:'把 60 × 40 × 30 改成 120 × 20 × 30。比较重量相同的两票货为什么费用不同。',output:'渠道比价明细和箱规图',
 story:[
 ['询价补充','在货名、总重、件数和体积以外加上最长边。每个演练包裹尺寸相同，实重按单件填，减少总重误当单重的情况。'],
 ['渠道对照','两个练习渠道分别设定体积重除数、每公斤单价、超长起点与偏远附加费。进位和按件次数写入导出底表。'],
 ['报价复查','地址没有确认前，保留两行已知费用并显示缺项。客户能看见需要补什么，业务不能把缺项当零元承诺。']
 ],
 boundary:'A、B 均为虚构渠道，人民币示例运价。按单件实重和体积重取较大值，向上进位到 0.5 kg。不对应任何承运商的真实价格或收货限制。',
 fields:[number('l','长 / cm',60,10,200),number('w','宽 / cm',40,10,150),number('h','高 / cm',30,10,150),number('kg','单件实重 / kg',12,1,80,.5),number('n','件数',2,1,50),pick('dest','地址状态',confirmation)],
 presets:[['普通外箱',{}],['地址待核',{l:120,w:20,dest:confirmation[1]}],['同体积长箱',{l:120,w:20}]],
 compute({l,w,h,kg,n,dest}){
  const vol=l*w*h,max=Math.max(l,w,h),bad=dest===confirmation[1]
  const items=[[5000,22,100,95,88],[6000,28,125,130,65]].map(([div,rate,limit,sf,zone])=>{
   const amount=Math.ceil(Math.max(kg,vol/div)*2)/2,bill=amount*rate*n,over=max>limit?sf*n:0,remote=dest===confirmation[2]?zone:0
   return {div,rate,limit,sf,zone,amount,bill,over,remote,total:bill+over+remote}
  })
  const [a,b]=items,peak=Math.max(a.total,b.total),scale=Math.min(235/(l+w*.57),196/(h+.38*w)),x=l*scale,y=h*scale,z=w*scale
  const box=group(64,301+y/2,path(`M0 0V${-y}L${z*.57} ${-y-z*.38}H${x+z*.57}V${-z*.38}L${x} 0Z`,'#c39058')+rect(0,-y,x,y,'#e2b583')+path(`M0 ${-y}l${z*.57} ${-z*.38} h${x} l${-z*.57} ${z*.38}Z`,'#f6d5a3')+rect(x*.42,-y,x*.14,y,'#ab774445')+rect(.13*x,-.66*y,.25*x,.35*y,'#f7f5e9'))
  const art=items.map((r,i)=>group(379,151+i*162,label(0,0,'渠道 '+(i?'B':'A'),23,'#103449',650)+right(466,0,'¥ '+fmt(r.total),27,'#103449',650)+
   rect(0,23,466*r.bill/peak,33,'#1e6688',2)+rect(466*r.bill/peak,23,466*r.over/peak,33,'#c66239')+rect(466*(r.bill+r.over)/peak,23,466*r.remote/peak,33,'#5ca585')+
   label(0,98,`${r.amount} kg/件    超长 ¥${r.over}   偏远 ${bad?'待核':'¥'+r.remote}`,19,'#345667'))).join('')
  const v=sheet('快递比价',label(44,58,'箱规试算   /   '+n+' 件',24,'#173a54',650)+right(850,58,bad?'地址待核 · 已知费用':'演练运价  /  CNY',19,'#34576d')+line(45,87,850,87,'#aec6d0',1)+box+mid(175,481,l+' × '+w+' × '+h+' cm',22,'#2c5067',600)+art,'#edf4f3')
  return {visual:v,bad,title:bad?'偏远费待核':a.total===b.total?'两条渠道同价':`${a.total<b.total?'A':'B'} 少 ¥${fmt(Math.abs(a.total-b.total))}`,
   detail:`最长边 ${max} cm。A 超过 100 cm 每件加 95 元，B 超过 125 cm 每件加 130 元。${bad?'地址确认后再比较总价。':'体积重除数分别为 5000 和 6000。'}`,
   rows:[['单件体积',fmt(vol/1e6,5)+' m³'],['A 已知费用','¥'+fmt(a.total)],['B 已知费用','¥'+fmt(b.total)]],
   files:[csv('parcel-compare',[['模拟箱规 cm',l,w,h,kg+' kg',n+' 件',dest],['渠道','体积重除数','单价','单件计费重','基本费','超长起点','超长费','偏远','已知合计'],...items.map((r,i)=>[i?'B':'A',r.div,r.rate,r.amount,r.bill,r.limit,r.over,bad?'待核':r.remote,r.total])]),svgFile('parcel-fees',v)]}
 }
}
