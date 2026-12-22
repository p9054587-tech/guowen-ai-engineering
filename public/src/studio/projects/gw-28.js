import {fmt,number,range,pick,rect,circle,line,label,mid,right,grid,sheet,svgFile,csv} from '../kit.js'
const cat=['线对板','磁吸 / 探针','航空头']
export default {
 kind:'工程图台',title:'连接器两排针脚对齐尺',role:'来样比对',craft:'几何偏差分析',
 lead:'第一针能对上，最后一针却错开。把样品和候选排在同一条基线上，量出针距差是怎么累积的。',
 action:'从左端对齐切换到中心对齐，拖动针数，比较两端最大的横向偏移。',output:'针距叠图与逐针坐标表',
 story:[
 ['选型登记','先核对系列。练习限定单排线对板样品；换为磁吸或航空头时锁定判断，要求补专用外形图。'],
 ['样品测绘','按孔心距画两排点，先用首针对齐，再按中心重合。两种基准算出的最大偏移不同，原始累计差保留不变。'],
 ['采购复查','把逐针坐标交给供应商，另核壳体、锁扣方向、配对端和公差。几何重合不自动推导原料号可替换。']
 ],
 boundary:'仅演示假设直线阵列。浮点计算按毫米显示，不做公差评定和电气选型。示例针距未绑定供应商具体料号。',
 fields:[pick('type','连接类型',cat),range('n','针数',12,3,24),number('a','样品针距 / mm',2,1,3,.01),number('b','候选针距 / mm',2,1,3,.01),pick('basis','对齐基准',['左端','中心'])],
 presets:[['两排重合',{}],['针距差 0.04',{b:2.04}],['重核候选',{a:2.54,b:2.54,basis:'中心',n:10}]],
 compute({type,n,a,b,basis}){
  const diff=(b-a)*(n-1),center=basis==='中心',delta=center?diff/2:0,max=Math.abs(diff)-Math.abs(delta),bad=type!==cat[0]||a!==b
  const mm=Math.max(a,b)*(n-1),s=716/mm,x0=92+(center?(mm-a*(n-1))*s/2:0),pts=Array.from({length:n},(_,i)=>[i+1,i*a,i*b-delta,i*(b-a)-delta])
  const ink='#d8f5ff',rose='#f4ad8b',sky='#73dfed',r=Math.min(15,Math.min(a,b)*s/3.1)
  const v=sheet('两排针脚中心对比',grid(22)+label(46,50,'PITCH   /   '+basis+'对齐',23,ink)+right(854,50,n+' PIN',20,ink)+
   label(53,124,'样品   '+a+' mm',22,sky,600)+label(53,410,'候选   '+b+' mm',22,rose,600)+
   rect(50,152,800,74,'#163752',6)+rect(50,298,800,74,'#3a3133',6)+pts.map(([k,A,B,t])=>line(x0+A*s,189,x0+B*s,335,'#a1bbca',1.5,'stroke-dasharray="6 4"')+circle(x0+A*s,189,r,sky)+circle(x0+B*s,335,r,rose)+mid(x0+A*s,272,k,14,ink,600)).join('')+
   mid(450,490,'累计差 '+fmt(diff)+' mm     /     单针最大偏移 '+fmt(max)+' mm',23,ink,600),'#081a2b')
  return {visual:v,bad,title:type!==cat[0]?'请换用对应外形图':bad?'最大错开 '+fmt(max)+' mm':'示例针心逐一对齐',
   detail:`${n} 针有 ${n-1} 段间隔。${n-1} × (${b} − ${a}) = ${fmt(diff)} mm。${center?'中心对齐后两端各分一半。':'左端对齐时偏移集中到末针。'}`,
   rows:[['样品跨距',fmt((n-1)*a)+' mm'],['候选跨距',fmt((n-1)*b)+' mm'],['基准',basis]],
   files:[svgFile('pitch-overlay',v),csv('pin-offset',[[type,basis,'几何演示'],['针号','样品 X','候选 X','横向偏移'],...pts.map(row=>row.map(x=>+x.toFixed(4)))])]}
 }
}
