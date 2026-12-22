import {fmt,number,range,pick,rect,line,label,right,group,sheet,svgFile,csv} from '../kit.js'
const who=['双方已指定','尚未指定']
export default {
 kind:'业务工具',title:'PCBA 试产成本拆单',role:'商务报价',craft:'分项计价',
 lead:'同是 500 块板，一批做完和分五批做，哪几笔钱会变？用两档订单把准备费、批费、单件费摊开。',
 action:'拖动批次，比较单批与分批的单件成本。更换烧录程序时先指定确认人。',output:'逐项测算表与变更待办',
 story:[
 ['销售收单','把首批量、后续是否分批和烧录版本问清。软件保留整批作为参照，分批以后能说清多出来的金额。'],
 ['成本核算','工程准备只列一次，批次测试按批数，单件作业按总件数。另列程序变更，未指定批准人时不把这笔钱算成已确认。'],
 ['采购确认','交接清单分别列出不变和新增的费用。样品转量产时，哪些准备费可免、哪些每批重收，再按合同逐项讨论。']
 ],
 boundary:'演示采用人民币假设单价，不对应企业价目表，不含物料、税费和物流。“双方已指定”是测试选项，不产生真实审批。',
 fields:[number('qty','总片数',500,10,20000),range('batches','批次',3,1,10),number('nre','一次性准备 / 元',900,0,9000),number('batch','每批测试 / 元',260,0,3000),number('rate','单件 / 元',3.6,0,150,.1),pick('version','程序',['沿用','改版']),pick('sign','变更确认人',who)],
 presets:[['三批试产',{}],['改程序无人签',{version:'改版',sign:who[1]}],['确认后合批',{version:'改版',batches:2}]],
 compute({qty,batches,nre,batch,rate,version,sign}){
  const rev=version==='改版'?600:0,bad=rev&&sign===who[1],parts=['准备费','批次费','单件费','程序改版'],costs=[nre,batches*batch,qty*rate,rev],t=costs.reduce((a,b)=>a+b,0),gap=(batches-1)*batch
  const colors=['#315a9b','#12908c','#8fbce6','#d98547'],ink='#123048'
  const bars=[1,batches].map((b,i)=>{
   let pos=0
   return group(55,171+i*116,label(0,-28,i?b+' 批交货':'整批交货',22,ink,600)+right(784,-28,'¥ '+fmt(t-(i?0:gap)),24,ink,650)+rect(0,-9,785,47,'#dbe4e6',4)+[nre,batch*b,qty*rate,rev].map((v,j)=>{
    const dx=785*v/(t||1),x=pos;pos+=dx
    return dx?rect(x,-9,dx,47,colors[j],2):''
   }).join(''))
  }).join('')
  const v=sheet('按批次比较成本',label(54,62,'分批成本对照',29,ink,650)+right(839,61,qty+' PCS    /    CNY',19,ink,600)+bars+
   parts.map((p,i)=>group(55+200*i,382,rect(0,0,13,13,colors[i],2)+label(22,13,p,18,ink)+label(0,55,'¥ '+fmt(costs[i]),23,ink,600))).join('')+
   line(54,467,844,467,'#b4cbd1',1)+label(54,507,bad?'程序费用待指定确认人':'模拟成本，不含材料',20,ink)+right(838,507,'增量  ¥ '+fmt(gap),22,ink,600),'#f1f4ef')
  return {visual:v,bad:!!bad,title:bad?'改版费用待确认':'每片分摊 ¥'+fmt(t/qty),detail:`比整批多 ${batches-1} 次测试，增加 ¥${fmt(gap)}。${bad?'图表包含假设的 600 元改版费，先补确认人。':'只改变批数时，准备费和总件费不变。'}`,
   rows:[['整批合计','¥'+fmt(t-gap)],['本次试算','¥'+fmt(t)],['单件增加','¥'+fmt(gap/qty)]],
   files:[csv('cost-sheet',[['假设项目','次数','单价 CNY','小计'],...costs.map((v,i)=>[parts[i],[1,batches,qty,+!!rev][i],[nre,batch,rate,600][i],fmt(v)]),['合计',fmt(t),bad?'待确认':'试算'],['程序',version,sign]]),svgFile('batch-cost',v)]}
 }
}
