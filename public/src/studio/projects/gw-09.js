import {number,range,pick,fmt,csv} from '../kit.js'
import {solid,render} from '../solid.js'
export default {
 kind:'三维模型',title:'内托开槽与装箱推演',role:'内衬打样',craft:'装配建模',
 lead:'产品和充电头都得装进来。拉开内托，看两个槽之间还剩多少材料，再比较横放和竖放。',
 action:'提起样品查看两个凹槽，再把充电头转 90°，观察中间隔墙的厚度。',output:'分层内托模型与空间核对单',
 story:[
 ['客户经理','报价时先问盒内长宽，外箱尺寸单列。把主体和充电头分开量，取最大突出位置，留出各自的取放空间。'],
 ['内托工程','主槽固定靠左，右槽从外缘回推。旋转充电头时只交换它的长宽，槽间距和前后余量当场重算。'],
 ['白样复查','取出实物检查隔墙和底垫，在槽口标记容易磕碰的部位。若预留不足，优先换方向，再讨论改盒型。']
 ],
 boundary:'示例按矩形轮廓估算，边墙 10 mm、单侧配合余量 2 mm、隔墙目标 8 mm。未验证材料回弹、承重、跌落或运输性能。',
 fields:[number('w','盒内长 / mm',244,190,330),number('d','盒内宽 / mm',146,125,210),number('a','主件长度 / mm',126,90,145),pick('dir','配件朝向',['竖放','横放']),range('lift','提出高度 / mm',45,0,105)],
 presets:[['双槽内托',{}],['改小纸盒',{w:218,dir:'横放'}],['转动充电头',{w:218,lift:68}]],
 compute({w,d,a,dir,lift},ctx){
  const h=42,m=solid(),A=a+4,B=96,X=dir==='横放'?74:46,Y=dir==='横放'?46:74,left=10,right=w-10-X,gap=right-A-left,side=(d-B)/2,bad=gap<8
  const c='#96cabc',paper='#c0e1cd',r='#ff9a69'
  m.box('pad',0,0,0,w,d,10,'#6e9c93')
  m.box('edge_L',0,0,10,10,d,h-10,c)
  m.box('edge_R',w-10,0,10,10,d,h-10,c)
  if(gap>0)m.box('divider',10+A,0,10,gap,d,h-10,bad?r:c)
  for(const [x,b,l,t] of [[left,A,B,'body'],[right,X,Y,'adapter']]){
   const lmt=(d-l)/2
   const w2=gap<0?b+gap/2:b
   m.box(t+'_front',x+(gap<0&&x===right?-gap/2:0),0,10,w2,lmt,h-10,paper)
   m.box(t+'_rear',x+(gap<0&&x===right?-gap/2:0),d-lmt,10,w2,lmt,h-10,paper)
  }
  const off1=10+lift,off2=10+lift*.6+(bad?50:0)
  m.box('device',12,side+2,off1,a,92,30,'#315276')
  m.box('glass',18,side+8,off1+30,a-12,80,1,'#21364e')
  m.ring('dial',a/2+12,d/2,off1+31,17,2,'#65c2ec',13,28)
  m.box('adapter',right+2,(d-Y)/2+2,off2,X-4,Y-4,32,bad?r:'#eff6f4')
  m.box('socket',right+X/2-8,d/2-3,off2+32,16,6,.6,'#394961')
  const rows=[['主槽',A+' × '+B+' mm'],['配件槽',X+' × '+Y+' mm'],['满足隔墙的最小盒长',20+A+X+8+' mm']]
  return {spin:true,visual:render(m,ctx.camera,{name:'双槽内托  /  装配',figure:'FIT   02',caption:`盒内 ${w} × ${d}     /     配件${dir}     /     槽间 ${gap} mm`,az:23,el:40}),bad,title:gap<0?'两槽重叠 '+(-gap)+' mm':'隔墙厚度 '+gap+' mm',
   detail:`内长 ${w} − 两边 20 − 主槽 ${A} − 配件槽 ${X}。${bad?'离目标差 '+(8-gap)+' mm，先换方向或加长盒内尺寸。':'比目标多 '+(gap-8)+' mm，取放空间留待白样复核。'}`,
   rows,files:[m.obj('insert-'+w+'-'+X),csv('insert-size',[['模拟内托',w,d],...rows,['槽间距离',gap],['状态',bad?'重排':'试装']])]}
 }
}
